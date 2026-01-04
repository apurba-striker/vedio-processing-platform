import Video from '../models/Video.js';
import { analyzeSensitivity } from './sensitivityAnalyzer.js';

export const processVideo = async (videoId, userId, io) => {
    try {
        const video = await Video.findById(videoId);

        if (!video) {
            console.error('Video not found');
            return;
        }

        // Emit initial progress
        io.to(userId).emit('video-progress', {
            videoId,
            progress: 0,
            status: 'processing',
            message: 'Starting video processing...'
        });

        // Step 1: Simulate metadata extraction (25% progress)
        await simulateMetadataExtraction(video, userId, io);

        // Step 2: Perform sensitivity analysis (50% progress)
        io.to(userId).emit('video-progress', {
            videoId,
            progress: 50,
            status: 'processing',
            message: 'Analyzing content sensitivity...'
        });

        const sensitivityResult = await analyzeSensitivity(video.filePath);

        // Update video with sensitivity results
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

        // Step 3: Complete processing
        await new Promise(resolve => setTimeout(resolve, 1000));

        video.status = 'completed';
        video.processingProgress = 100;
        video.processedAt = new Date();
        // Set a default duration (in real apps, you'd extract this properly)
        video.duration = Math.floor(Math.random() * 300) + 60; // 60-360 seconds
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

// Simulate metadata extraction without FFmpeg
const simulateMetadataExtraction = async (video, userId, io) => {
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Set a mock duration based on file size (rough estimate: ~1MB per 10 seconds)
    const estimatedDuration = Math.floor((video.fileSize / (1024 * 1024)) * 10);
    video.duration = Math.min(estimatedDuration, 3600); // Cap at 1 hour
    video.processingProgress = 25;
    await video.save();

    io.to(userId).emit('video-progress', {
        videoId: video._id,
        progress: 25,
        status: 'processing',
        message: 'Extracting video metadata...'
    });
};
