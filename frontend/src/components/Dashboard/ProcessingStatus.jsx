import React from 'react';
import { AlertCircle, CheckCircle, Clock, Loader2 } from 'lucide-react';

const ProcessingStatus = ({ video, update }) => {
    const progress = update?.progress || video.processingProgress || 0;
    const status = update?.status || video.status;
    const message = update?.message || 'Processing...';
    const sensitivityStatus = update?.sensitivityStatus || video.sensitivityStatus;

    const getStatusIcon = () => {
        if (status === 'completed') return <CheckCircle className="h-5 w-5 text-emerald-400" />;
        if (status === 'failed') return <AlertCircle className="h-5 w-5 text-red-400" />;
        return <Loader2 className="h-5 w-5 text-indigo-400 animate-spin" />;
    };

    const getSensitivityBadge = () => {
        if (sensitivityStatus === 'safe') {
            return <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-medium rounded-lg">Safe</span>;
        }
        if (sensitivityStatus === 'flagged') {
            return <span className="px-2.5 py-1 bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-medium rounded-lg">Flagged</span>;
        }
        return <span className="px-2.5 py-1 bg-gray-500/10 text-gray-400 border border-gray-500/20 text-xs font-medium rounded-lg">Pending</span>;
    };

    return (
        <div className="glass-card flex flex-col gap-4">
            <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg bg-white/5`}>
                        {getStatusIcon()}
                    </div>
                    <div>
                        <h3 className="font-semibold text-white">{video.title}</h3>
                        <p className="text-sm text-gray-400">{message}</p>
                    </div>
                </div>
                {getSensitivityBadge()}
            </div>

            <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-400">
                    <span>Progress</span>
                    <span className="font-mono text-indigo-300">{progress}%</span>
                </div>
                <div className="w-full bg-gray-700/50 rounded-full h-2 overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-300 relative ${status === 'completed' ? 'bg-emerald-500' :
                                status === 'failed' ? 'bg-red-500' :
                                    'bg-indigo-500'
                            }`}
                        style={{ width: `${progress}%` }}
                    >
                        {/* Shine effect */}
                        {status === 'processing' && (
                            <div className="absolute inset-0 bg-white/30 animate-[shimmer_2s_infinite]" style={{
                                backgroundImage: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)',
                                transform: 'skewX(-20deg)',
                                width: '50%',
                                left: '-50%'
                            }} />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProcessingStatus;
