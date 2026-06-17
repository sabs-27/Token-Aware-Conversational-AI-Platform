const express = require('express');
const router = express.Router();
const Memory = require('../models/Memory');
const authMiddleware = require('../middleware/auth');

// Get all memories for a user
router.get('/', authMiddleware, async (req, res) => {
    try {
        const { limit = 100, minScore = 0 } = req.query;

        const memories = await Memory.find({
            userId: req.user.userId,
            importanceScore: { $gte: parseFloat(minScore) }
        })
            .sort({ importanceScore: -1, createdAt: -1 })
            .limit(parseInt(limit));

        res.json({
            success: true,
            data: {
                count: memories.length,
                memories: memories.map(mem => ({
                    id: mem._id,
                    fact: mem.fact,
                    importanceScore: mem.importanceScore,
                    tags: mem.tags,
                    createdAt: mem.createdAt
                }))
            },
            error: null,
            code: null
        });
    } catch (error) {
        console.error('Error fetching memories:', error);
        res.status(500).json({
            success: false,
            data: null,
            error: 'Failed to fetch memories',
            code: 'FETCH_ERROR'
        });
    }
});

// Store new memory
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { fact, importanceScore = 0.5, tags = [], sourceConversationId, sourceMessageId } = req.body;

        if (!fact) {
            return res.status(400).json({ error: 'Fact is required' });
        }

        const vectorService = require('../services/vectorService');
        const embedding = await vectorService.generateEmbedding(fact);

        const memory = new Memory({
            userId: req.user.userId,
            fact,
            importanceScore,
            tags,
            sourceConversationId,
            sourceMessageId,
            embedding
        });

        await memory.save();

        res.status(201).json({
            status: 'success',
            memory: {
                id: memory._id,
                fact: memory.fact,
                importanceScore: memory.importanceScore,
                tags: memory.tags,
                createdAt: memory.createdAt
            }
        });
    } catch (error) {
        console.error('Error storing memory:', error);
        res.status(500).json({ error: 'Failed to store memory' });
    }
});

const { memoryLimiter } = require('../middleware/rateLimiter');

// Train memory from recent conversations
router.post('/train', authMiddleware, memoryLimiter, async (req, res) => {
    try {
        const Conversation = require('../models/Conversation');
        const axios = require('axios');
        const PYTHON_AI_URL = process.env.PYTHON_AI_URL || 'http://localhost:5000';

        // 1. Fetch recent conversations
        const conversations = await Conversation.find({ userId: req.user.userId })
            .sort({ updatedAt: -1 })
            .limit(5);

        if (!conversations || conversations.length === 0) {
            return res.json({ status: 'success', memoriesStored: 0, message: 'No conversations to train on' });
        }

        // 2. Extract messages
        let allMessages = [];
        conversations.forEach(conv => {
            conv.messages.forEach(msg => {
                if (msg.role === 'user') {
                    allMessages.push({ role: 'user', text: msg.text });
                }
            });
        });

        if (allMessages.length === 0) {
            return res.json({ status: 'success', memoriesStored: 0, message: 'No user messages found' });
        }

        // 3. Call Python Service to extract memories
        const pythonRes = await axios.post(`${PYTHON_AI_URL}/extract-memory`, {
            text: allMessages.map(m => m.text).join('\n') // Simple concatenation for now
        });

        const candidates = pythonRes.data.data.facts || [];
        let storedCount = 0;

        // 4. Save new memories
        for (const candidate of candidates) {
            // Check if similar memory exists
            const existing = await Memory.findOne({
                userId: req.user.userId,
                fact: candidate.content || candidate.fact
            });

            if (!existing) {
                // Generate embedding for the new memory
                const vectorService = require('../services/vectorService');
                const embedding = await vectorService.generateEmbedding(candidate.content || candidate.fact);

                await new Memory({
                    userId: req.user.userId,
                    fact: candidate.content || candidate.fact,
                    importanceScore: candidate.confidence || 0.5,
                    tags: ['extracted'],
                    embedding: embedding
                }).save();
                storedCount++;
            }
        }

        res.json({
            success: true,
            data: {
                memoriesStored: storedCount,
                message: `Successfully trained and stored ${storedCount} new memories`
            },
            error: null,
            code: null
        });

    } catch (error) {
        console.error('Error training memory:', error);
        res.status(500).json({
            success: false,
            data: null,
            error: 'Failed to train memory',
            code: 'TRAINING_ERROR'
        });
    }
});

// Update memory importance score
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { importanceScore } = req.body;

        if (importanceScore === undefined) {
            return res.status(400).json({ error: 'Importance score is required' });
        }

        const memory = await Memory.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.userId },
            { importanceScore },
            { new: true }
        );

        if (!memory) {
            return res.status(404).json({ error: 'Memory not found' });
        }

        res.json({
            status: 'success',
            memory: {
                id: memory._id,
                fact: memory.fact,
                importanceScore: memory.importanceScore
            }
        });
    } catch (error) {
        console.error('Error updating memory:', error);
        res.status(500).json({ error: 'Failed to update memory' });
    }
});

// Delete specific memory
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const result = await Memory.deleteOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Memory not found' });
        }

        res.json({
            status: 'success',
            message: 'Memory deleted'
        });
    } catch (error) {
        console.error('Error deleting memory:', error);
        res.status(500).json({ error: 'Failed to delete memory' });
    }
});

// Clear all memories for user
router.delete('/', authMiddleware, async (req, res) => {
    try {
        const result = await Memory.deleteMany({ userId: req.user.userId });

        res.json({
            success: true,
            data: {
                message: `Deleted ${result.deletedCount} memories`,
                count: result.deletedCount
            },
            error: null,
            code: null
        });
    } catch (error) {
        console.error('Error clearing memories:', error);
        res.status(500).json({
            success: false,
            data: null,
            error: 'Failed to clear memories',
            code: 'CLEAR_ERROR'
        });
    }
});

// Get memory count
router.get('/count', authMiddleware, async (req, res) => {
    try {
        const count = await Memory.countDocuments({ userId: req.user.userId });

        res.json({
            success: true,
            data: { count },
            error: null,
            code: null
        });
    } catch (error) {
        console.error('Error counting memories:', error);
        res.status(500).json({
            success: false,
            data: null,
            error: 'Failed to count memories',
            code: 'COUNT_ERROR'
        });
    }
});

module.exports = router;
