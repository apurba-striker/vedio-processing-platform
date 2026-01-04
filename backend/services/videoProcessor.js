import Video from '../models/Video.js';
import { analyzeSensitivity } from './sensitivityAnalyzer.js';

export const processVideo = async (videoId, userId, io) => {
    try {
        const video = await Video.findById(videoId);

        if (!video) {
            console.error('Video not found');
            return;
        }

        io.to(userId).emit('video-progress', {
            videoId,
            progress: 0,
            status: 'processing',
            message: 'Starting video processing...'
        });

        await simulateMetadataExtraction(video, userId, io);

        io.to(userId).emit('video-progress', {
            videoId,
            progress: 50,
            status: 'processing',
            message: 'Analyzing content sensitivity...'
        });

        const sensitivityResult = await analyzeSensitivity(video.filePath);

        video.sensitivityStatus = sensitivityResult.status;
        video.sensitivityScore = sensitivityResult.score;
        video.sensitivityDetails = sensitivityResult.details;
        video.processingProgress = 75;
        await video.save();

        io.to(userId).emit('video-progress', {
            videoId,
            progress: 75,
            status: 'processing',
            message: 'Finalizing...',
            sensitivityStatus: sensitivityResult.status
        });

        await new Promise(resolve => setTimeout(resolve, 1000));

        video.status = 'completed';
        video.processingProgress = 100;
        video.processedAt = new Date();
        video.duration = Math.floor(Math.random() * 300) + 60;
        await video.save();

        io.to(userId).emit('video-progress', {
            videoId,
            progress: 100,
            status: 'completed',
            message: 'Processing complete!',
            sensitivityStatus: video.sensitivityStatus,
            video: {
                id: video._id,
                title: video.title,
                duration: video.duration,
                sensitivityStatus: video.sensitivityStatus,
                sensitivityScore: video.sensitivityScore
            }
        });

    } catch (error) {
        console.error('Video processing error:', error);

        await Video.findByIdAndUpdate(videoId, {
            status: 'failed',
            processingProgress: 0
        });

        io.to(userId).emit('video-progress', {
            videoId,
            progress: 0,
            status: 'failed',
            message: 'Processing failed: ' + error.message
        });
    }
};

const simulateMetadataExtraction = async (video, userId, io) => {
    await new Promise(resolve => setTimeout(resolve, 2000));

    const estimatedDuration = Math.floor((video.fileSize / (1024 * 1024)) * 10);
    video.duration = Math.min(estimatedDuration, 3600);
    video.processingProgress = 25;
    await video.save();

    io.to(userId).emit('video-progress', {
        videoId: video._id,
        progress: 25,
        status: 'processing',
        message: 'Extracting video metadata...'
    });
};
