import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import api from '../../services/api';
import { Users, Video, Shield, BarChart3, Trash2, RefreshCw, AlertCircle, CheckCircle, Globe, Lock } from 'lucide-react';

const AdminPanel = () => {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('stats');
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [statsRes, usersRes, videosRes] = await Promise.all([
                adminAPI.getStats(),
                adminAPI.getUsers(),
                adminAPI.getAllVideos()
            ]);

            setStats(statsRes.data.stats);
            setUsers(usersRes.data.users);
            setVideos(videosRes.data.videos);
        } catch (error) {
            console.error('Failed to fetch admin data:', error);
            alert('Failed to load admin data');
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (userId, newRole) => {
        if (!window.confirm(`Change user role to ${newRole}?`)) return;

        setUpdating(true);
        try {
            await adminAPI.updateUserRole(userId, newRole);
            alert('User role updated successfully');
            fetchData();
        } catch (error) {
            alert('Failed to update role: ' + error.response?.data?.message);
        } finally {
            setUpdating(false);
        }
    };

    const handleDeleteVideo = async (videoId) => {
        if (!window.confirm('Are you sure you want to delete this video? This action cannot be undone.')) return;

        setUpdating(true);
        try {
            await adminAPI.deleteVideo(videoId);
            alert('Video deleted successfully');
            fetchData();
        } catch (error) {
            alert('Failed to delete video: ' + error.response?.data?.message);
        } finally {
            setUpdating(false);
        }
    };
    const handleToggleVisibility = async (videoId, currentStatus) => {
        // Handle undefined/null currentStatus
        const isCurrentlyPublic = currentStatus === true;
        const newStatus = !isCurrentlyPublic;
        const statusText = newStatus ? 'public' : 'private';

        if (!window.confirm(`Make this video ${statusText}?`)) return;

        setUpdating(true);
        try {
            const response = await api.patch(`/admin/videos/${videoId}/visibility`, {
                isPublic: newStatus
            });

            console.log('Visibility update response:', response.data);
            alert(`Video is now ${statusText}`);
            fetchData();
        } catch (error) {
            console.error('Visibility update error:', error);
            console.error('Error response:', error.response?.data);
            alert('Failed to update visibility: ' + (error.response?.data?.message || error.message));
        } finally {
            setUpdating(false);
        }
    };




    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0f] py-8 px-4 text-gray-100">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center space-x-2">
                            <Shield className="h-8 w-8 text-indigo-500" />
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                                Admin Panel
                            </span>
                        </h1>
                        <p className="text-gray-400 mt-2">Manage users, videos, and platform statistics</p>
                    </div>
                    <button
                        onClick={fetchData}
                        disabled={updating}
                        className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg border border-white/20 flex items-center space-x-2 disabled:opacity-50 transition-all"
                    >
                        <RefreshCw className={`h-5 w-5 ${updating ? 'animate-spin' : ''}`} />
                        <span>Refresh</span>
                    </button>
                </div>

                {/* Tab Navigation */}
                <div className="glass-panel mb-6 p-1">
                    <div className="flex space-x-1">
                        <button
                            onClick={() => setActiveTab('stats')}
                            className={`flex-1 px-6 py-3 font-medium transition-all rounded-xl flex items-center justify-center space-x-2 ${activeTab === 'stats'
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <BarChart3 className="h-5 w-5" />
                            <span>Statistics</span>
                        </button>
                        <button
                            onClick={() => setActiveTab('users')}
                            className={`flex-1 px-6 py-3 font-medium transition-all rounded-xl flex items-center justify-center space-x-2 ${activeTab === 'users'
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <Users className="h-5 w-5" />
                            <span>Users ({users.length})</span>
                        </button>
                        <button
                            onClick={() => setActiveTab('videos')}
                            className={`flex-1 px-6 py-3 font-medium transition-all rounded-xl flex items-center justify-center space-x-2 ${activeTab === 'videos'
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <Video className="h-5 w-5" />
                            <span>Videos ({videos.length})</span>
                        </button>
                    </div>
                </div>

                {/* Statistics Tab */}
                {activeTab === 'stats' && stats && (
                    <div>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                            <div className="glass-card">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-400">Total Users</p>
                                        <p className="text-3xl font-bold text-white mt-1">{stats.totalUsers}</p>
                                    </div>
                                    <Users className="h-10 w-10 text-indigo-500" />
                                </div>
                            </div>

                            <div className="glass-card">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-400">Total Videos</p>
                                        <p className="text-3xl font-bold text-white mt-1">{stats.totalVideos}</p>
                                    </div>
                                    <Video className="h-10 w-10 text-green-500" />
                                </div>
                            </div>

                            <div className="glass-card">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-400">Processing</p>
                                        <p className="text-3xl font-bold text-yellow-500 mt-1">{stats.processingVideos}</p>
                                    </div>
                                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500"></div>
                                </div>
                            </div>

                            <div className="glass-card">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-400">Flagged Videos</p>
                                        <p className="text-3xl font-bold text-red-500 mt-1">{stats.flaggedVideos}</p>
                                    </div>
                                    <AlertCircle className="h-10 w-10 text-red-500" />
                                </div>
                            </div>
                        </div>

                        {/* Role Distribution */}
                        <div className="glass-card">
                            <h3 className="text-lg font-semibold text-white mb-4">User Role Distribution</h3>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="p-4 bg-red-500/10 rounded-xl border border-red-500/20">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-red-400 font-medium">Admins</span>
                                        <span className="text-2xl font-bold text-red-400">
                                            {users.filter(u => u.role === 'admin').length}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-4 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-indigo-400 font-medium">Editors</span>
                                        <span className="text-2xl font-bold text-indigo-400">
                                            {users.filter(u => u.role === 'editor').length}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-4 bg-gray-700/30 rounded-xl border border-gray-600/30">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-300 font-medium">Viewers</span>
                                        <span className="text-2xl font-bold text-gray-300">
                                            {users.filter(u => u.role === 'viewer').length}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Users Tab */}
                {activeTab === 'users' && (
                    <div className="glass-panel overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-700">
                                        <th className="text-left py-4 px-6 font-semibold text-gray-300">Username</th>
                                        <th className="text-left py-4 px-6 font-semibold text-gray-300">Email</th>
                                        <th className="text-left py-4 px-6 font-semibold text-gray-300">Current Role</th>
                                        <th className="text-left py-4 px-6 font-semibold text-gray-300">Joined</th>
                                        <th className="text-left py-4 px-6 font-semibold text-gray-300">Change Role</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800">
                                    {users.map((user) => (
                                        <tr key={user._id} className="hover:bg-white/5 transition-colors">
                                            <td className="py-4 px-6">
                                                <div className="flex items-center space-x-3">
                                                    <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-medium">
                                                        {user.username.charAt(0).toUpperCase()}
                                                    </div>
                                                    <span className="font-medium text-white">{user.username}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6 text-gray-400">{user.email}</td>
                                            <td className="py-4 px-6">
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${user.role === 'admin' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                                    user.role === 'editor' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                                                        'bg-gray-700/50 text-gray-400 border border-gray-600/30'
                                                    }`}>
                                                    {user.role.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-gray-400 text-sm">
                                                {new Date(user.createdAt).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </td>
                                            <td className="py-4 px-6">
                                                <select
                                                    value={user.role}
                                                    onChange={(e) => handleRoleChange(user._id, e.target.value)}
                                                    disabled={updating}
                                                    className="px-3 py-1.5 bg-[#1c1c2e] border border-gray-700 rounded-lg text-sm text-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                                                >
                                                    <option value="viewer">Viewer</option>
                                                    <option value="editor">Editor</option>
                                                    <option value="admin">Admin</option>
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Videos Tab - UPDATED WITH VISIBILITY TOGGLE */}
                {activeTab === 'videos' && (
                    <div className="glass-panel overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-700">
                                        <th className="text-left py-4 px-6 font-semibold text-gray-300">Title</th>
                                        <th className="text-left py-4 px-6 font-semibold text-gray-300">Owner</th>
                                        <th className="text-left py-4 px-6 font-semibold text-gray-300">Status</th>
                                        <th className="text-left py-4 px-6 font-semibold text-gray-300">Sensitivity</th>
                                        <th className="text-left py-4 px-6 font-semibold text-gray-300">Visibility</th>
                                        <th className="text-left py-4 px-6 font-semibold text-gray-300">Size</th>
                                        <th className="text-left py-4 px-6 font-semibold text-gray-300">Uploaded</th>
                                        <th className="text-left py-4 px-6 font-semibold text-gray-300">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800">
                                    {videos.map((video) => (
                                        <tr key={video._id} className="hover:bg-white/5 transition-colors">
                                            <td className="py-4 px-6">
                                                <div className="font-medium text-white max-w-xs truncate">
                                                    {video.title}
                                                </div>
                                            </td>
                                            <td className="py-4 px-6 text-gray-400">
                                                {video.userId?.username || 'Unknown'}
                                            </td>
                                            <td className="py-4 px-6">
                                                <span className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-medium w-fit border ${video.status === 'completed' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                                    video.status === 'processing' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                                                        'bg-red-500/10 text-red-500 border-red-500/20'
                                                    }`}>
                                                    {video.status === 'completed' && <CheckCircle className="h-3 w-3" />}
                                                    {video.status === 'processing' && <div className="h-3 w-3 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />}
                                                    {video.status === 'failed' && <AlertCircle className="h-3 w-3" />}
                                                    <span>{video.status}</span>
                                                </span>
                                            </td>
                                            <td className="py-4 px-6">
                                                <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${video.sensitivityStatus === 'safe' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                                    video.sensitivityStatus === 'flagged' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                                        'bg-gray-700/50 text-gray-400 border-gray-600/30'
                                                    }`}>
                                                    {video.sensitivityStatus === 'safe' ? '✓ Safe' :
                                                        video.sensitivityStatus === 'flagged' ? '⚠ Flagged' :
                                                            'Pending'}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6">
                                                <button
                                                    onClick={() => handleToggleVisibility(video._id, video.isPublic)}
                                                    disabled={updating}
                                                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex items-center space-x-1 transition-all hover:scale-105 disabled:opacity-50 ${video.isPublic
                                                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20'
                                                        : 'bg-gray-700/50 text-gray-400 border-gray-600/30 hover:bg-gray-700'
                                                        }`}
                                                    title="Click to toggle visibility"
                                                >
                                                    {video.isPublic ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                                                    <span>{video.isPublic ? 'Public' : 'Private'}</span>
                                                </button>
                                            </td>
                                            <td className="py-4 px-6 text-gray-400 text-sm">
                                                {(video.fileSize / (1024 * 1024)).toFixed(2)} MB
                                            </td>
                                            <td className="py-4 px-6 text-gray-400 text-sm">
                                                {new Date(video.uploadedAt).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </td>
                                            <td className="py-4 px-6">
                                                <button
                                                    onClick={() => handleDeleteVideo(video._id)}
                                                    disabled={updating}
                                                    className="px-3 py-1.5 bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500/20 rounded-lg text-xs font-medium flex items-center space-x-1 disabled:opacity-50 transition-all"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                    <span>Delete</span>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminPanel;
