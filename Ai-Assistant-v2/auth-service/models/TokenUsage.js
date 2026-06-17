const mongoose = require('mongoose');

const TokenUsageSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    conversationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Conversation',
        required: true,
        index: true
    },
    model: {
        type: String,
        enum: ['phi3', 'gemini'],
        default: 'phi3',
        index: true
    },
    inputTokens: {
        type: Number,
        default: 0
    },
    outputTokens: {
        type: Number,
        default: 0
    },
    totalTokens: {
        type: Number,
        default: 0
    },
    baselineInputTokens: {
        type: Number,
        default: 0
    },
    optimizedInputTokens: {
        type: Number,
        default: 0
    },
    tokensSaved: {
        type: Number,
        default: 0
    },
    savingsPercent: {
        type: Number,
        default: 0
    },
    estimatedCost: {
        type: Number,
        default: 0
    },
    latencyMs: {
        type: Number,
        default: 0
    },
    memoryCount: {
        type: Number,
        default: 0
    },
    contextMessageCount: {
        type: Number,
        default: 0
    },
    compressionMode: {
        type: String,
        enum: ['none', 'safe', 'balanced', 'aggressive'],
        default: 'safe'
    },
    createdAt: {
        type: Date,
        default: Date.now,
        index: true
    }
});

TokenUsageSchema.index({ userId: 1, createdAt: -1 });
TokenUsageSchema.index({ conversationId: 1, createdAt: -1 });

module.exports = mongoose.models.TokenUsage || mongoose.model('TokenUsage', TokenUsageSchema);

