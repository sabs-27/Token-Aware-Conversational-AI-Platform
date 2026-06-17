const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const TokenUsage = require('../models/TokenUsage');
const authMiddleware = require('../middleware/auth');

router.get('/tokens', authMiddleware, async (req, res) => {
    try {
        const { limit = 25 } = req.query;
        const userId = req.user.userId;
        const userMatchId = mongoose.Types.ObjectId.isValid(userId)
            ? new mongoose.Types.ObjectId(userId)
            : userId;

        const [summary] = await TokenUsage.aggregate([
            { $match: { userId: userMatchId } },
            {
                $group: {
                    _id: null,
                    totalRequests: { $sum: 1 },
                    totalInputTokens: { $sum: '$inputTokens' },
                    totalOutputTokens: { $sum: '$outputTokens' },
                    totalTokens: { $sum: '$totalTokens' },
                    totalTokensSaved: { $sum: '$tokensSaved' },
                    averageSavingsPercent: { $avg: '$savingsPercent' },
                    averageLatencyMs: { $avg: '$latencyMs' },
                    estimatedTotalCost: { $sum: '$estimatedCost' }
                }
            }
        ]);

        const recent = await TokenUsage.find({ userId: userMatchId })
            .sort({ createdAt: -1 })
            .limit(Math.min(parseInt(limit, 10) || 25, 100))
            .lean();

        res.json({
            success: true,
            data: {
                summary: summary ? {
                    totalRequests: summary.totalRequests,
                    totalInputTokens: summary.totalInputTokens,
                    totalOutputTokens: summary.totalOutputTokens,
                    totalTokens: summary.totalTokens,
                    totalTokensSaved: summary.totalTokensSaved,
                    averageSavingsPercent: Number((summary.averageSavingsPercent || 0).toFixed(2)),
                    averageLatencyMs: Math.round(summary.averageLatencyMs || 0),
                    estimatedTotalCost: Number((summary.estimatedTotalCost || 0).toFixed(6))
                } : {
                    totalRequests: 0,
                    totalInputTokens: 0,
                    totalOutputTokens: 0,
                    totalTokens: 0,
                    totalTokensSaved: 0,
                    averageSavingsPercent: 0,
                    averageLatencyMs: 0,
                    estimatedTotalCost: 0
                },
                recent
            },
            error: null,
            code: null
        });
    } catch (error) {
        console.error('Token analytics error:', error);
        res.status(500).json({
            success: false,
            data: null,
            error: 'Failed to load token analytics',
            code: 'ANALYTICS_ERROR'
        });
    }
});

router.get('/conversations/:id', authMiddleware, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                data: null,
                error: 'Invalid conversation id',
                code: 'VALIDATION_ERROR'
            });
        }

        const records = await TokenUsage.find({
            userId: mongoose.Types.ObjectId.isValid(req.user.userId)
                ? new mongoose.Types.ObjectId(req.user.userId)
                : req.user.userId,
            conversationId: req.params.id
        })
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        res.json({
            success: true,
            data: {
                count: records.length,
                records
            },
            error: null,
            code: null
        });
    } catch (error) {
        console.error('Conversation analytics error:', error);
        res.status(500).json({
            success: false,
            data: null,
            error: 'Failed to load conversation analytics',
            code: 'ANALYTICS_ERROR'
        });
    }
});

module.exports = router;
