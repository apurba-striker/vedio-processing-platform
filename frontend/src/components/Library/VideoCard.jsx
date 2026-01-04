import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Trash2, Clock, CheckCircle, AlertCircle, Globe, Lock, Calendar, File } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const VideoCard = ({ video, onDelete, onRefresh }) => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);

    const isOwner = video.userId?._id === user?.id || video.userId === user?.id;
    const canEdit = (user?.role === 'editor' || user?.role === 'admin') && isOwner;

    const toggleVisibility = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.patch(`/videos/${video._id}/visibility`, {
                isPublic: !video.isPublic
            });
            onRefresh();
        } catch (error) {
            alert('Failed to update visibility');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = () => {
        switch (video.status) {
            case 'processing':
                return (
                    <span className="flex items-center space-x-1 px-2 py-0.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-xs font-medium rounded-full">
                        <Clock className="h-3 w-3" />
                        <span>Processing</span>
                    </span>
                );
            case 'completed':
                return (
                    <span className="flex items-center space-x-1 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium rounded-full">
                        <CheckCircle className="h-3 w-3" />
                        <span>Ready</span>
                    </span>
                );
            case 'failed':
                return (
                    <span className="flex items-center space-x-1 px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium rounded-full">
                        <AlertCircle className="h-3 w-3" />
                        <span>Failed</span>
                    </span>
                );
            default:
                return null;
        }
    };

    const getSensitivityBadge = () => {
        if (video.sensitivityStatus === 'safe') {
            return <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium rounded-full">Safe</span>;
        }
        if (video.sensitivityStatus === 'flagged') {
            return <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium rounded-full">Flagged</span>;
        }
        return <span className="px-2 py-0.5 bg-gray-500/10 border border-gray-500/20 text-gray-400 text-xs font-medium rounded-full">Pending</span>;
    };

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const formatFileSize = (bytes) => {
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    return (
        <div className="glass-card group hover:border-indigo-500/30 transition-all duration-300">
            <div className="aspect-video bg-[#13131f] rounded-t-xl relative overflow-hidden group">
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-500/10 to-purple-500/10 group-hover:from-indigo-900/40 group-hover:to-purple-900/40 transition-all duration-500">
                    <div className="h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20 group-hover:scale-110 transition-transform duration-300">
                        <Play className="h-5 w-5 text-white ml-0.5" />
                    </div>
                </div>

                <div className="absolute top-3 left-3 flex gap-2">
                    {video.isPublic ? (
                        <div className="flex items-center space-x-1 px-2 py-0.5 bg-blue-500/20 border border-blue-500/30 text-blue-300 text-[10px] uppercase tracking-wider font-bold rounded-full backdrop-blur-md">
                            <Globe className="h-3 w-3" />
                            <span>Public</span>
                        </div>
                    ) : (
                        <div className="flex items-center space-x-1 px-2 py-0.5 bg-gray-500/20 border border-gray-500/30 text-gray-300 text-[10px] uppercase tracking-wider font-bold rounded-full backdrop-blur-md">
                            <Lock className="h-3 w-3" />
                            <span>Private</span>
                        </div>
                    )}
                </div>

                <div className="absolute top-3 right-3 flex flex-col items-end gap-2">
                    {getStatusBadge()}
                    {getSensitivityBadge()}
                </div>

                {/* Duration Label */}
                {video.duration > 0 && (
                    <div className="absolute bottom-3 right-3 px-1.5 py-0.5 bg-black/60 backdrop-blur-md rounded text-xs text-white font-medium">
                        {formatDuration(video.duration)}
                    </div>
                )}

                {video.status === 'completed' && (
                    <Link
                        to={`/player/${video._id}`}
                        className="absolute inset-0 z-10"
                    />
                )}
            </div>

            {/* Content Area */}
            <div className="p-4">
                <div className="mb-4">
                    <div className="flex justify-between items-start mb-1">
                        <h3 className="font-semibold text-white line-clamp-1 group-hover:text-indigo-400 transition-colors">
                            {video.title}
                        </h3>
                        {/* Owner Badge if not current user */}
                        {!isOwner && video.userId?.username && (
                            <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded text-gray-400 border border-white/5 ml-2 whitespace-nowrap">
                                by {video.userId.username}
                            </span>
                        )}
                    </div>

                    {video.description && (
                        <p className="text-xs text-gray-500 line-clamp-1">{video.description}</p>
                    )}
                </div>

                {/* Metadata Row */}
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4 pb-4 border-b border-white/5">
                    <div className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>{new Date(video.uploadedAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <File className="h-3 w-3" />
                        <span>{formatFileSize(video.fileSize)}</span>
                    </div>
                </div>

                {/* Action Row */}
                <div className="flex items-center justify-between">
                    {video.sensitivityScore !== undefined ? (
                        <div className="flex items-center space-x-2">
                            <div className={`h-1.5 w-16 rounded-full bg-white/5 overflow-hidden`}>
                                <div
                                    className={`h-full rounded-full ${video.sensitivityScore > 50 ? 'bg-red-500' : 'bg-emerald-500'}`}
                                    style={{ width: `${video.sensitivityScore}%` }}
                                />
                            </div>
                            <span className="text-[10px] text-gray-500">{video.sensitivityScore}% Risk</span>
                        </div>
                    ) : (
                        <div className="text-xs text-gray-600">Pending Analysis</div>
                    )}

                    <div className="flex items-center space-x-1 ml-auto z-20 relative">
                        {canEdit && (
                            <button
                                onClick={toggleVisibility}
                                disabled={loading}
                                className={`p-2 rounded-lg transition-colors ${loading ? 'opacity-50 cursor-not-allowed' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}
                                title={video.isPublic ? 'Make Private' : 'Make Public'}
                            >
                                {video.isPublic ? <Globe className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                            </button>
                        )}

                        {(user?.role === 'editor' || user?.role === 'admin') && (
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    onDelete(video._id);
                                }}
                                className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                title="Delete Video"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        )}

                        {video.status === 'completed' && (
                            <Link
                                to={`/player/${video._id}`}
                                className="p-2 text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors"
                                title="Play"
                            >
                                <Play className="h-4 w-4" />
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VideoCard;
