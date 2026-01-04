import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import User from '../models/User.js';
import Video from '../models/Video.js';
import fs from 'fs';

const router = express.Router();

// Get all users (admin only)
router.get('/users', authenticate, authorize('admin'), async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json({ success: true, users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Update user role (admin only)
router.put('/users/:id/role', authenticate, authorize('admin'), async (req, res) => {
    try {
        const { role } = req.body;

        if (!['viewer', 'editor', 'admin'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid role. Must be viewer, editor, or admin'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: `User role updated to ${role}`,
            user
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get all videos (admin only)
router.get('/videos', authenticate, authorize('admin'), async (req, res) => {
    try {
        const videos = await Video.find()
            .populate('userId', 'username email')
            .sort({ uploadedAt: -1 });
        res.json({ success: true, videos });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// THIS IS THE CRITICAL ROUTE - MAKE SURE IT EXISTS
router.patch('/videos/:id/visibility', authenticate, authorize('admin'), async (req, res) => {
    try {
        console.log('=== Admin Visibility Change ===');
        console.log('Video ID:', req.params.id);
        console.log('Request body:', req.body);

        const { isPublic } = req.body;

        if (isPublic === undefined || isPublic === null) {
            return res.status(400).json({
                success: false,
                message: 'isPublic field is required'
            });
        }

        const video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({
                success: false,
                message: 'Video not found'
            });
        }

        video.isPublic = Boolean(isPublic);
        await video.save();

        console.log('Video updated successfully:', {
            id: video._id,
            title: video.title,
            isPublic: video.isPublic
        });

        res.json({
            success: true,
            message: `Video is now ${video.isPublic ? 'public' : 'private'}`,
            video: {
                id: video._id,
                title: video.title,
                isPublic: video.isPublic
            }
        });
    } catch (error) {
        console.error('Admin visibility update error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Delete any video (admin only)
router.delete('/videos/:id', authenticate, authorize('admin'), async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({
                success: false,
                message: 'Video not found'
            });
        }

        // Delete file from disk
        if (fs.existsSync(video.filePath)) {
            fs.unlinkSync(video.filePath);
        }

        await Video.deleteOne({ _id: req.params.id });

        res.json({
            success: true,
            message: 'Video deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get platform statistics (admin only)
router.get('/stats', authenticate, authorize('admin'), async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalVideos = await Video.countDocuments();
        const processingVideos = await Video.countDocuments({ status: 'processing' });
        const flaggedVideos = await Video.countDocuments({ sensitivityStatus: 'flagged' });

        res.json({
            success: true,
            stats: {
                totalUsers,
                totalVideos,
                processingVideos,
                flaggedVideos
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

export default router;
