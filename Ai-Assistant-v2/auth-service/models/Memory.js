const mongoose = require('mongoose');

const MemorySchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    fact: {
        type: String,
        required: true
    },
    sourceConversationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Conversation'
    },
    sourceMessageId: {
        type: String
    },
    importanceScore: {
        type: Number,
        min: 0,
        max: 1,
        default: 0.5
    },
    tags: [{
        type: String
    }],
    embedding: {
        type: [Number],
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for faster queries and sorting by importance
MemorySchema.index({ userId: 1, importanceScore: -1 });
MemorySchema.index({ userId: 1, createdAt: -1 });
MemorySchema.index({ userId: 1, embedding: 1 });

module.exports = mongoose.models.Memory || mongoose.model('Memory', MemorySchema);
