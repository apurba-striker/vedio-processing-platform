import React, { useState, useEffect } from 'react';
import { videoAPI } from '../../services/api';
import VideoCard from './VideoCard';
import { Search, Filter, RefreshCw } from 'lucide-react';

const VideoLibrary = () => {
    const [videos, setVideos] = useState([]);
    const [filteredVideos, setFilteredVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        search: '',
        status: '',
        sensitivityStatus: ''
    });

    useEffect(() => {
        fetchVideos();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [filters, videos]);

    const fetchVideos = async () => {
        try {
            const { data } = await videoAPI.getAll();
            setVideos(data.videos);
            setFilteredVideos(data.videos);
        } catch (error) {
            console.error('Failed to fetch videos:', error);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...videos];

        if (filters.search) {
            filtered = filtered.filter(v =>
                v.title.toLowerCase().includes(filters.search.toLowerCase()) ||
                v.description?.toLowerCase().includes(filters.search.toLowerCase())
            );
        }

        if (filters.status) {
            filtered = filtered.filter(v => v.status === filters.status);
        }

        if (filters.sensitivityStatus) {
            filtered = filtered.filter(v => v.sensitivityStatus === filters.sensitivityStatus);
        }

        setFilteredVideos(filtered);
    };

    const handleDelete = async (videoId) => {
        if (!window.confirm('Are you sure you want to delete this video?')) return;

        try {
            await videoAPI.delete(videoId);
            setVideos(videos.filter(v => v._id !== videoId));
        } catch (error) {
            alert('Failed to delete video');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Video Library</h1>
                    <p className="text-gray-400">Browse and manage your video collection</p>
                </div>
                {/* Stats / Info could go here */}
                <div className="text-right hidden md:block">
                    <p className="text-sm text-gray-500">Total Videos</p>
                    <p className="text-2xl font-bold text-white">{filteredVideos.length}</p>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="glass-panel p-1 rounded-2xl flex flex-col md:flex-row items-center gap-2">
                <div className="relative flex-grow w-full md:w-auto">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search videos by title..."
                        className="w-full bg-transparent border-none text-white placeholder-gray-500 focus:ring-0 px-4 pl-12 py-3"
                        value={filters.search}
                        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    />
                </div>

                <div className="h-8 w-px bg-white/10 hidden md:block"></div>

                <div className="flex w-full md:w-auto gap-2 p-1">
                    <select
                        className="bg-white/5 border border-white/10 text-gray-300 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 hover:bg-white/10 transition-colors cursor-pointer"
                        value={filters.status}
                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    >
                        <option value="" className="bg-[#13131f]">All Status</option>
                        <option value="processing" className="bg-[#13131f]">Processing</option>
                        <option value="completed" className="bg-[#13131f]">Completed</option>
                        <option value="failed" className="bg-[#13131f]">Failed</option>
                    </select>

                    <select
                        className="bg-white/5 border border-white/10 text-gray-300 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 hover:bg-white/10 transition-colors cursor-pointer"
                        value={filters.sensitivityStatus}
                        onChange={(e) => setFilters({ ...filters, sensitivityStatus: e.target.value })}
                    >
                        <option value="" className="bg-[#13131f]">All Content</option>
                        <option value="safe" className="bg-[#13131f]">Safe</option>
                        <option value="flagged" className="bg-[#13131f]">Flagged</option>
                        <option value="pending" className="bg-[#13131f]">Pending</option>
                    </select>

                    <button
                        onClick={fetchVideos}
                        className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                        title="Refresh Library"
                    >
                        <RefreshCw className="h-5 w-5" />
                    </button>
                </div>
            </div>

            {/* Video Grid */}
            {filteredVideos.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredVideos.map(video => (
                        <VideoCard
                            key={video._id}
                            video={video}
                            onDelete={handleDelete}
                            onRefresh={fetchVideos}
                        />
                    ))}
                </div>
            ) : (
                <div className="glass-card text-center py-20 border-dashed border-2 border-white/5 bg-transparent shadow-none">
                    <div className="h-16 w-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <Filter className="h-8 w-8 text-gray-500" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">No videos found</h3>
                    <p className="text-gray-400 max-w-sm mx-auto">
                        We couldn't find any videos matching your current filters. Try adjusting them or upload a new video.
                    </p>
                </div>
            )}
        </div>
    );
};

export default VideoLibrary;
