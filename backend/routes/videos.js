import express from 'express';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';
import upload from '../config/multer.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import Video from '../models/Video.js';
import User from '../models/User.js';
import { processVideo } from '../services/videoProcessor.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Upload video (editor and admin only)
// Upload video (editor and admin only)
router.post('/upload', authenticate, authorize('editor', 'admin'), upload.single('video'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No video file uploaded' });
        }

        const { title, description, isPublic } = req.body;

        // Parse isPublic from string to boolean
        let isPublicValue = true; // Default to public
        if (isPublic !== undefined) {
            isPublicValue = isPublic === 'true' || isPublic === true;
        }

        const video = await Video.create({
            title: title || req.file.originalname,
            description: description || '',
            filename: req.file.filename,
            originalName: req.file.originalname,
            filePath: req.file.path,
            fileSize: req.file.size,
            mimeType: req.file.mimetype,
            userId: req.user._id,
            status: 'processing',
            isPublic: isPublicValue,  // Use the parsed boolean value
            sharedWith: []  // Initialize empty array
        });

        // Start processing asynchronously
        const io = req.app.get('io');
        processVideo(video._id, req.user._id.toString(), io);

        res.status(201).json({
            success: true,
            message: 'Video uploaded successfully',
            video: {
                id: video._id,
                title: video.title,
                status: video.status,
                isPublic: video.isPublic
            }
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});


// Get all videos for current user
// Get all videos for current user (RBAC-aware)
router.get('/', authenticate, async (req, res) => {
    try {
        const { status, sensitivityStatus, search, sortBy = 'uploadedAt', order = 'desc' } = req.query;

        let query;

        // RBAC Logic
        if (req.user.role === 'admin') {
            // Admin sees ALL videos
            query = {};
        } else if (req.user.role === 'viewer') {
            // Viewer sees: public videos OR videos shared with them
            query = {
                $or: [
                    { isPublic: true },
                    { sharedWith: req.user._id }
                ]
            };
        } else {
            // Editor sees: their own videos + public videos + shared videos
            query = {
                $or: [
                    { userId: req.user._id },
                    { isPublic: true },
                    { sharedWith: req.user._id }
                ]
            };
        }

        // Apply additional filters
        if (status) query.status = status;
        if (sensitivityStatus) query.sensitivityStatus = sensitivityStatus;
        if (search) {
            query.$and = query.$and || [];
            query.$and.push({
                $or: [
                    { title: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } }
                ]
            });
        }

        const sortOrder = order === 'asc' ? 1 : -1;
        const videos = await Video.find(query)
            .populate('userId', 'username email')
            .sort({ [sortBy]: sortOrder })
            .select('-filePath');

        res.json({
            success: true,
            count: videos.length,
            videos
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});


// Get single video
// Get single video (RBAC-aware)
router.get('/:id', authenticate, async (req, res) => {
    try {
        const video = await Video.findById(req.params.id).populate('userId', 'username email');

        if (!video) {
            return res.status(404).json({
                success: false,
                message: 'Video not found'
            });
        }

        // RBAC Access Check
        const isOwner = video.userId._id.toString() === req.user._id.toString();
        const isAdmin = req.user.role === 'admin';
        const isPublic = video.isPublic;
        const isSharedWithUser = video.sharedWith.some(id => id.toString() === req.user._id.toString());

        const hasAccess = isOwner || isAdmin || isPublic || isSharedWithUser;

        if (!hasAccess) {
            return res.status(403).json({
                success: false,
                message: 'You do not have permission to view this video'
            });
        }

        res.json({ success: true, video });
    } catch (error) {
        console.error('Get video error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});


router.get('/stream/:id', async (req, res) => {
    try {
        const token = req.query.token || req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        let userId, userRole;
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            userId = decoded.id;
            const user = await User.findById(userId);
            userRole = user.role;
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired token'
            });
        }

        const video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({
                success: false,
                message: 'Video not found'
            });
        }

        // RBAC Access Check
        const hasAccess =
            userRole === 'admin' || // Admin can access all
            video.userId.toString() === userId || // Owner can access
            video.isPublic || // Public videos
            video.sharedWith.some(id => id.toString() === userId); // Shared videos

        if (!hasAccess) {
            return res.status(403).json({
                success: false,
                message: 'You do not have access to this video'
            });
        }

        if (video.status !== 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Video is still processing'
            });
        }

        const videoPath = video.filePath;

        if (!fs.existsSync(videoPath)) {
            return res.status(404).json({
                success: false,
                message: 'Video file not found on server'
            });
        }

        const stat = fs.statSync(videoPath);
        const fileSize = stat.size;
        const range = req.headers.range;

        if (range) {
            const parts = range.replace(/bytes=/, "").split("-");
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
            const chunksize = (end - start) + 1;
            const file = fs.createReadStream(videoPath, { start, end });
            const head = {
                'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunksize,
                'Content-Type': video.mimeType || 'video/mp4',
            };

            res.writeHead(206, head);
            file.pipe(res);
        } else {
            const head = {
                'Content-Length': fileSize,
                'Content-Type': video.mimeType || 'video/mp4',
            };
            res.writeHead(200, head);
            fs.createReadStream(videoPath).pipe(res);
        }
    } catch (error) {
        console.error('Streaming error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});



// Delete video (editor and admin only)
router.delete('/:id', authenticate, authorize('editor', 'admin'), async (req, res) => {
    try {
        const video = await Video.findOne({
            _id: req.params.id,
            userId: req.user._id
        });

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
// Make video public/private (editor and admin only)
router.patch('/:id/visibility', authenticate, authorize('editor', 'admin'), async (req, res) => {
    try {
        const { isPublic } = req.body;

        // Validate isPublic is a boolean
        if (typeof isPublic !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'isPublic must be a boolean value'
            });
        }

        const video = await Video.findOne({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!video) {
            return res.status(404).json({
                success: false,
                message: 'Video not found or you do not have permission to modify it'
            });
        }

        video.isPublic = isPublic;
        await video.save();

        res.json({
            success: true,
            message: `Video is now ${isPublic ? 'public' : 'private'}`,
            video
        });
    } catch (error) {
        console.error('Visibility update error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});


// Share video with specific users (editor and admin only)
router.post('/:id/share', authenticate, authorize('editor', 'admin'), async (req, res) => {
    try {
        const { userIds } = req.body; // Array of user IDs

        const video = await Video.findOne({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!video) {
            return res.status(404).json({
                success: false,
                message: 'Video not found'
            });
        }

        // Add users to sharedWith array (avoid duplicates)
        video.sharedWith = [...new Set([...video.sharedWith, ...userIds])];
        await video.save();

        res.json({
            success: true,
            message: 'Video shared successfully',
            video
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});


// Update video metadata (editor and admin only)
router.put('/:id', authenticate, authorize('editor', 'admin'), async (req, res) => {
    try {
        const { title, description } = req.body;

        const video = await Video.findOneAndUpdate(
            { _id: req.params.id, userId: req.user._id },
            { title, description },
            { new: true, runValidators: true }
        );

        if (!video) {
            return res.status(404).json({
                success: false,
                message: 'Video not found'
            });
        }

        res.json({ success: true, video });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

export default router;
