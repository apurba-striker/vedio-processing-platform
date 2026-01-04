import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { videoAPI } from '../../services/api';
import { getSocket } from '../../services/socket';
import ProcessingStatus from './ProcessingStatus';
import { Upload, Video, Activity, CheckCircle, Eye, Globe } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Dashboard = () => {
    const { user } = useAuth();
    const [videos, setVideos] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        processing: 0,
        completed: 0,
        flagged: 0,
        myVideos: 0,
        publicVideos: 0
    });
    const [loading, setLoading] = useState(true);
    const [processingUpdates, setProcessingUpdates] = useState({});

    useEffect(() => {
        fetchVideos();

        const socket = getSocket();
        if (socket) {
            socket.on('video-progress', (data) => {
                setProcessingUpdates(prev => ({ ...prev, [data.videoId]: data }));

                if (data.status === 'completed' || data.status === 'failed') {
                    setTimeout(() => {
                        fetchVideos();
                    }, 1000);
                }
            });
        }

        return () => {
            if (socket) {
                socket.off('video-progress');
            }
        };
    }, []);

    const fetchVideos = async () => {
        try {
            const { data } = await videoAPI.getAll();
            setVideos(data.videos);

            const myVideos = data.videos.filter(v =>
                v.userId?._id === user?.id || v.userId === user?.id
            );

            const stats = {
                total: data.videos.length,
                processing: data.videos.filter(v => v.status === 'processing').length,
                completed: data.videos.filter(v => v.status === 'completed').length,
                flagged: data.videos.filter(v => v.sensitivityStatus === 'flagged').length,
                myVideos: myVideos.length,
                publicVideos: data.videos.filter(v => v.isPublic).length
            };
            setStats(stats);
        } catch (error) {
            console.error('Failed to fetch videos:', error);
        } finally {
            setLoading(false);
        }
    };

    const processingVideos = videos.filter(v => v.status === 'processing');
    const completedVideos = videos.filter(v => v.status === 'completed');

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-950/40 via-[#13131f] to-[#13131f] border border-white/5 p-8 group">
                <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all duration-700"></div>

                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-3xl font-bold text-white">
                                Hello, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">{user?.username}</span>
                            </h1>
                            <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/10 text-xs font-medium text-indigo-300 capitalize">
                                {user?.role}
                            </span>
                        </div>

                        <p className="text-gray-400 max-w-md">
                            Your creative studio is ready. You have <span className="text-white font-medium">{stats.processing}</span> videos processing right now.
                        </p>
                    </div>


                    <div className="flex flex-wrap items-center gap-4 md:gap-6 bg-white/5 p-4 rounded-2xl border border-white/5 backdrop-blur-sm shadow-xl">
                        <div className="text-center px-2 md:px-4">
                            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-1">Total</p>
                            <p className="text-2xl font-bold text-white">{stats.total}</p>
                        </div>
                        <div className="w-px h-10 bg-white/10"></div>

                        {user?.role !== 'viewer' && (
                            <>
                                <div className="text-center px-2 md:px-4">
                                    <p className="text-[10px] text-indigo-400 uppercase tracking-widest font-semibold mb-1">Mine</p>
                                    <p className="text-2xl font-bold text-indigo-400">{stats.myVideos}</p>
                                </div>
                                <div className="w-px h-10 bg-white/10"></div>
                            </>
                        )}

                        <div className="text-center px-2 md:px-4">
                            <p className="text-[10px] text-emerald-400 uppercase tracking-widest font-semibold mb-1">Available</p>
                            <p className="text-2xl font-bold text-emerald-400">{stats.publicVideos}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">

                    {processingVideos.length > 0 && (
                        <div>
                            <h2 className="text-lg font-semibold text-white mb-4 flex items-center">
                                <Activity className="h-5 w-5 mr-2 text-indigo-400" />
                                Processing Queue
                                <span className="ml-2 px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 text-xs shadow-none">
                                    {processingVideos.length}
                                </span>
                            </h2>
                            <div className="space-y-3">
                                {processingVideos.map(video => (
                                    <ProcessingStatus
                                        key={video._id}
                                        video={video}
                                        update={processingUpdates[video._id]}
                                    />
                                ))}
                            </div>
                        </div>
                    )}


                    {completedVideos.length > 0 && (
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-semibold text-white flex items-center">
                                    <CheckCircle className="h-5 w-5 mr-2 text-emerald-400" />
                                    Recent Uploads
                                </h2>
                                <Link to="/library" className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors">
                                    View All
                                </Link>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {completedVideos.slice(0, 4).map(video => (
                                    <div key={video._id} className="glass-card p-4 group hover:bg-white/5 transition-all cursor-pointer border border-white/5 hover:border-indigo-500/30">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center space-x-3">
                                                <div className="h-10 w-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                                                    <Video className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <h3 className="text-sm font-medium text-white line-clamp-1" title={video.title}>
                                                        {video.title}
                                                    </h3>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className="text-xs text-gray-500">{new Date(video.uploadedAt).toLocaleDateString()}</span>
                                                        {video.isPublic && <Globe className="h-3 w-3 text-emerald-500/70" />}
                                                    </div>
                                                </div>
                                            </div>
                                            <Link to={`/player/${video._id}`} className="opacity-0 group-hover:opacity-100 p-2 text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-all">
                                                <Eye className="h-4 w-4" />
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}


                    {videos.length === 0 && (
                        <div className="glass-card text-center py-16 border-dashed border-2 border-white/5 bg-transparent shadow-none hover:shadow-none hover:bg-white/[0.02]">
                            <div className="h-16 w-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Video className="h-8 w-8 text-gray-500 ml-1" />
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">No videos yet</h3>
                            <p className="text-gray-400 mb-6 max-w-sm mx-auto">
                                {user?.role === 'viewer'
                                    ? 'No public videos have been shared with you yet.'
                                    : 'Upload your first video to get started with your creative studio.'}
                            </p>
                            {(user?.role === 'editor' || user?.role === 'admin') && (
                                <Link to="/upload" className="btn-primary inline-flex items-center space-x-2">
                                    <Upload className="h-4 w-4" />
                                    <span>Upload Video</span>
                                </Link>
                            )}
                        </div>
                    )}
                </div>


                <div className="space-y-6">
                    {(user?.role === 'editor' || user?.role === 'admin') && (
                        <div className="glass-card">
                            <h2 className="text-base font-semibold text-white mb-4">Quick Actions</h2>
                            <div className="space-y-3">
                                <Link to="/upload" className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group">
                                    <span className="flex items-center space-x-3 text-gray-300 group-hover:text-white">
                                        <Upload className="h-5 w-5" />
                                        <span>Upload Video</span>
                                    </span>
                                </Link>
                                <Link to="/library" className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group">
                                    <span className="flex items-center space-x-3 text-gray-300 group-hover:text-white">
                                        <Video className="h-5 w-5" />
                                        <span>View Library</span>
                                    </span>
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
