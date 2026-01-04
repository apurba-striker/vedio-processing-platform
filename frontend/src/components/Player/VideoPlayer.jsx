import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { videoAPI } from '../../services/api';
import { ArrowLeft, AlertCircle, Calendar, Clock, HardDrive, Shield, Loader2 } from 'lucide-react';

const VideoPlayer = () => {
    const { id } = useParams();
    const [video, setVideo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchVideo();
    }, [id]);

    const fetchVideo = async () => {
        try {
            const { data } = await videoAPI.getOne(id);
            setVideo(data.video);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load video');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    if (error || !video) {
        return (
            <div className="glass-card p-12 text-center max-w-2xl mx-auto mt-10">
                <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">Video not found</h3>
                <p className="text-gray-400 mb-6">{error}</p>
                <Link to="/library" className="btn-primary inline-flex items-center space-x-2">
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Library</span>
                </Link>
            </div>
        );
    }

    if (video.status !== 'completed') {
        return (
            <div className="glass-card p-12 text-center max-w-2xl mx-auto mt-10">
                <Loader2 className="h-16 w-16 text-yellow-500 animate-spin mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">Video is processing</h3>
                <p className="text-gray-400 mb-6">This video is currently being analyzed and processed. Please check back shortly.</p>
                <Link to="/dashboard" className="btn-primary inline-flex items-center space-x-2">
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Dashboard</span>
                </Link>
            </div>
        );
    }

    const streamUrl = videoAPI.getStreamUrl(id);
    const token = localStorage.getItem('token');

    return (
        <div className="max-w-6xl mx-auto p-4">
            <Link to="/library" className="inline-flex items-center space-x-2 text-gray-400 hover:text-white transition-colors mb-6 group">
                <div className="p-2 rounded-lg bg-white/5 group-hover:bg-indigo-500/20 transition-all">
                    <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                </div>
                <span>Back to Library</span>
            </Link>

            <div className="glass-card overflow-hidden">
                {/* Video Player Wrapper */}
                <div className="aspect-video bg-black relative group">
                    <video
                        controls
                        className="w-full h-full"
                        src={`${streamUrl}?token=${token}`}
                        poster={video.thumbnailUrl} // Assuming you might have a thumbnail later
                    >
                        Your browser does not support the video tag.
                    </video>
                </div>

                <div className="p-8 space-y-8">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-white mb-3">{video.title}</h1>
                            {video.description && (
                                <p className="text-gray-400 leading-relaxed max-w-3xl">{video.description}</p>
                            )}
                        </div>

                        <div className={`px-4 py-2 rounded-full border flex items-center space-x-2 ${video.sensitivityStatus === 'safe'
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                : video.sensitivityStatus === 'flagged'
                                    ? 'bg-red-500/10 border-red-500/20 text-red-400'
                                    : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400'
                            }`}>
                            <Shield className="h-4 w-4" />
                            <span className="font-medium text-sm">
                                {video.sensitivityStatus === 'safe' ? 'Content Safe' :
                                    video.sensitivityStatus === 'flagged' ? 'Content Flagged' :
                                        'Analysis Pending'}
                            </span>
                        </div>
                    </div>

                    <div className="h-px bg-white/5" />

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                            <div className="flex items-center space-x-3 mb-2">
                                <Clock className="h-4 w-4 text-indigo-400" />
                                <span className="text-xs text-indigo-200 uppercase tracking-wider">Duration</span>
                            </div>
                            <p className="text-lg font-semibold text-white">
                                {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')} <span className="text-xs text-gray-500 font-normal">min</span>
                            </p>
                        </div>
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                            <div className="flex items-center space-x-3 mb-2">
                                <HardDrive className="h-4 w-4 text-purple-400" />
                                <span className="text-xs text-purple-200 uppercase tracking-wider">File Size</span>
                            </div>
                            <p className="text-lg font-semibold text-white">
                                {(video.fileSize / (1024 * 1024)).toFixed(2)} <span className="text-xs text-gray-500 font-normal">MB</span>
                            </p>
                        </div>
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                            <div className="flex items-center space-x-3 mb-2">
                                <Calendar className="h-4 w-4 text-pink-400" />
                                <span className="text-xs text-pink-200 uppercase tracking-wider">Uploaded</span>
                            </div>
                            <p className="text-lg font-semibold text-white">
                                {new Date(video.uploadedAt).toLocaleDateString()}
                            </p>
                        </div>
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                            <div className="flex items-center space-x-3 mb-2">
                                <Shield className="h-4 w-4 text-emerald-400" />
                                <span className="text-xs text-emerald-200 uppercase tracking-wider">Safety Score</span>
                            </div>
                            <p className="text-lg font-semibold text-white">
                                {video.sensitivityScore || 'N/A'}<span className="text-xs text-gray-500 font-normal">/100</span>
                            </p>
                        </div>
                    </div>

                    {/* AI Analysis Section */}
                    {video.sensitivityDetails && (
                        <div className="glass-panel p-6 rounded-2xl">
                            <h3 className="text-lg font-semibold text-white mb-6 flex items-center">
                                <span className="bg-indigo-500/20 text-indigo-400 p-2 rounded-lg mr-3">
                                    <Activity className="h-5 w-5" />
                                </span>
                                AI Content Analysis
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div>
                                    <div className="flex justify-between items-end mb-2">
                                        <span className="text-sm text-gray-400">Violence</span>
                                        <span className={`text-sm font-medium ${video.sensitivityDetails.violence > 50 ? 'text-red-400' : 'text-emerald-400'}`}>
                                            {video.sensitivityDetails.violence}%
                                        </span>
                                    </div>
                                    <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-1000 ${video.sensitivityDetails.violence > 50 ? 'bg-red-500' : 'bg-emerald-500'}`}
                                            style={{ width: `${video.sensitivityDetails.violence}%` }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between items-end mb-2">
                                        <span className="text-sm text-gray-400">Adult Content</span>
                                        <span className={`text-sm font-medium ${video.sensitivityDetails.adult > 50 ? 'text-red-400' : 'text-emerald-400'}`}>
                                            {video.sensitivityDetails.adult}%
                                        </span>
                                    </div>
                                    <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-1000 ${video.sensitivityDetails.adult > 50 ? 'bg-orange-500' : 'bg-emerald-500'}`}
                                            style={{ width: `${video.sensitivityDetails.adult}%` }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between items-end mb-2">
                                        <span className="text-sm text-gray-400">Offensive</span>
                                        <span className={`text-sm font-medium ${video.sensitivityDetails.offensive > 50 ? 'text-red-400' : 'text-emerald-400'}`}>
                                            {video.sensitivityDetails.offensive}%
                                        </span>
                                    </div>
                                    <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-1000 ${video.sensitivityDetails.offensive > 50 ? 'bg-yellow-500' : 'bg-emerald-500'}`}
                                            style={{ width: `${video.sensitivityDetails.offensive}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Add missing icon
import { Activity } from 'lucide-react';

export default VideoPlayer;
