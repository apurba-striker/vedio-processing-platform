import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { videoAPI } from '../../services/api';
import { Upload, CheckCircle, Globe, Lock, FileVideo } from 'lucide-react';

const VideoUpload = () => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        isPublic: true
    });
    const [file, setFile] = useState(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploading, setUploading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            if (!formData.title) {
                setFormData({ ...formData, title: selectedFile.name });
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            setError('Please select a video file');
            return;
        }

        setUploading(true);
        setError('');
        setSuccess(false);

        const data = new FormData();
        data.append('video', file);
        data.append('title', formData.title);
        data.append('description', formData.description);
        data.append('isPublic', String(formData.isPublic));

        try {
            await videoAPI.upload(data, (progress) => {
                setUploadProgress(progress);
            });

            setSuccess(true);
            setTimeout(() => {
                navigate('/dashboard');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center md:text-left">
                <h1 className="text-3xl font-bold text-white mb-2">Upload Content</h1>
                <p className="text-gray-400">Add new videos to your creative studio</p>
            </div>

            <div className="glass-card p-6 md:p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-red-400" />
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-xl flex items-center space-x-2">
                            <CheckCircle className="h-5 w-5" />
                            <span>Video uploaded successfully! Redirecting...</span>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Video File
                            <span className="text-red-400 ml-1">*</span>
                        </label>
                        <div className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${file ? 'border-indigo-500/50 bg-indigo-500/5' : 'border-white/10 hover:border-indigo-500/30 hover:bg-white/5'
                            }`}>
                            <input
                                type="file"
                                accept="video/*"
                                onChange={handleFileChange}
                                className="hidden"
                                id="video-upload"
                                disabled={uploading}
                            />
                            <label
                                htmlFor="video-upload"
                                className="cursor-pointer flex flex-col items-center space-y-4"
                            >
                                <div className={`p-4 rounded-full transition-colors ${file ? 'bg-indigo-500/20 text-indigo-400' : 'bg-white/5 text-gray-400'}`}>
                                    {file ? <FileVideo className="h-8 w-8" /> : <Upload className="h-8 w-8" />}
                                </div>
                                <div className="space-y-1">
                                    <span className="text-base font-medium text-white block">
                                        {file ? file.name : 'Click to upload or drag and drop'}
                                    </span>
                                    {!file && (
                                        <span className="text-sm text-gray-500">
                                            MP4, WebM up to 100MB
                                        </span>
                                    )}
                                </div>
                                {file && (
                                    <span className="inline-block text-xs text-indigo-300 font-mono bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/10">
                                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                                    </span>
                                )}
                            </label>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Title
                            <span className="text-red-400 ml-1">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            className="input-field w-full"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            disabled={uploading}
                            placeholder="Give your video a clear title"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Description
                        </label>
                        <textarea
                            rows={3}
                            className="input-field w-full resize-none"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            disabled={uploading}
                            placeholder="What's this video about?"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-3">
                            Visibility
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, isPublic: true })}
                                disabled={uploading}
                                className={`flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 text-left ${formData.isPublic
                                    ? 'bg-indigo-500/10 border-indigo-500/50 text-white shadow-[0_0_15px_rgba(99,102,241,0.1)]'
                                    : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10 hover:border-white/10'
                                    }`}
                            >
                                <div className={`p-2 rounded-lg ${formData.isPublic ? 'bg-indigo-500/20 text-indigo-400' : 'bg-white/5 text-gray-500'}`}>
                                    <Globe className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="font-semibold text-sm">Public</div>
                                    <div className="text-xs opacity-70">Anyone can view</div>
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, isPublic: false })}
                                disabled={uploading}
                                className={`flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 text-left ${!formData.isPublic
                                    ? 'bg-indigo-500/10 border-indigo-500/50 text-white shadow-[0_0_15px_rgba(99,102,241,0.1)]'
                                    : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10 hover:border-white/10'
                                    }`}
                            >
                                <div className={`p-2 rounded-lg ${!formData.isPublic ? 'bg-indigo-500/20 text-indigo-400' : 'bg-white/5 text-gray-500'}`}>
                                    <Lock className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="font-semibold text-sm">Private</div>
                                    <div className="text-xs opacity-70">Only you can view</div>
                                </div>
                            </button>
                        </div>
                    </div>

                    {uploading && (
                        <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                            <div className="flex justify-between text-sm text-gray-300 mb-2">
                                <span className="flex items-center gap-2">
                                    <div className="animate-spin h-3 w-3 border-2 border-indigo-500 border-t-transparent rounded-full" />
                                    Uploading...
                                </span>
                                <span className="font-mono text-indigo-400">{uploadProgress}%</span>
                            </div>
                            <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                                <div
                                    className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-300"
                                    style={{ width: `${uploadProgress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    <div className="flex gap-4 pt-2">
                        <button
                            type="button"
                            onClick={() => navigate('/dashboard')}
                            disabled={uploading}
                            className="px-6 py-2.5 rounded-xl border border-white/10 text-gray-300 hover:text-white hover:bg-white/5 transition-colors text-sm font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={uploading || !file}
                            className="flex-1 btn-primary text-sm font-medium py-2.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/20"
                        >
                            {uploading ? 'Processing Video...' : 'Upload Video'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default VideoUpload;
