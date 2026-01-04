import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Video from '../models/Video.js';

dotenv.config();

const fixVisibility = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const result = await Video.updateMany(
            { $or: [{ isPublic: { $exists: false } }, { isPublic: null }] },
            { $set: { isPublic: true } }
        );

        console.log(`Updated ${result.modifiedCount} videos`);
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

fixVisibility();
