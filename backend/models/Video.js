import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    filename: {
        type: String,
        required: true
    },
    originalName: {
        type: String,
        required: true
    },
    filePath: {
        type: String,
        required: true
    },
    fileSize: {
        type: Number,
        required: true
    },
    duration: {
        type: Number,
        default: 0
    },
    mimeType: {
        type: String,
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    // NEW: Access control
    isPublic: {
        type: Boolean,
        default: false  // Private by default
    },
    sharedWith: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    status: {
        type: String,
        enum: ['uploading', 'processing', 'completed', 'failed'],
        default: 'uploading'
    },
    processingProgress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    sensitivityStatus: {
        type: String,
        enum: ['pending', 'safe', 'flagged'],
        default: 'pending'
    },
    sensitivityScore: {
        type: Number,
        min: 0,
        max: 100
    },
    sensitivityDetails: {
        violence: Number,
        adult: Number,
        offensive: Number
    },
    uploadedAt: {
        type: Date,
        default: Date.now
    },
    processedAt: {
        type: Date
    }
});

// Index for filtering
videoSchema.index({ userId: 1, status: 1 });
videoSchema.index({ userId: 1, sensitivityStatus: 1 });
videoSchema.index({ sharedWith: 1 });
videoSchema.index({ isPublic: 1 });

export default mongoose.model('Video', videoSchema);
