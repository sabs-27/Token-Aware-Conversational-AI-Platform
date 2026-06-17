const express = require('express');
const router = express.Router();
const Conversation = require('../models/Conversation');
const authMiddleware = require('../middleware/auth');

// Get all conversations for a user
router.get('/', authMiddleware, async (req, res) => {
    try {
        const conversations = await Conversation.find({ userId: req.user.userId })
            .sort({ updatedAt: -1 })
            .select('_id model createdAt updatedAt messages')
            .limit(50);

        res.json({
            status: 'success',
            count: conversations.length,
            conversations: conversations.map(conv => ({
                id: conv._id,
                model: conv.model,
                messageCount: conv.messages.length,
                lastMessage: conv.messages[conv.messages.length - 1]?.text.substring(0, 50) + '...',
                createdAt: conv.createdAt,
                updatedAt: conv.updatedAt
            }))
        });
    } catch (error) {
        console.error('Error fetching conversations:', error);
        res.status(500).json({ error: 'Failed to fetch conversations' });
    }
});

// Get specific conversation
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const conversation = await Conversation.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!conversation) {
            return res.status(404).json({ error: 'Conversation not found' });
        }

        res.json({
            status: 'success',
            conversation: {
                id: conversation._id,
                model: conversation.model,
                messages: conversation.messages,
                createdAt: conversation.createdAt,
                updatedAt: conversation.updatedAt
            }
        });
    } catch (error) {
        console.error('Error fetching conversation:', error);
        res.status(500).json({ error: 'Failed to fetch conversation' });
    }
});

// Create new conversation
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { model = 'phi3' } = req.body;

        const conversation = new Conversation({
            userId: req.user.userId,
            model,
            messages: []
        });

        await conversation.save();

        res.status(201).json({
            status: 'success',
            conversation: {
                id: conversation._id,
                model: conversation.model,
                createdAt: conversation.createdAt
            }
        });
    } catch (error) {
        console.error('Error creating conversation:', error);
        res.status(500).json({ error: 'Failed to create conversation' });
    }
});

// Delete conversation
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const result = await Conversation.deleteOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Conversation not found' });
        }

        res.json({
            status: 'success',
            message: 'Conversation deleted'
        });
    } catch (error) {
        console.error('Error deleting conversation:', error);
        res.status(500).json({ error: 'Failed to delete conversation' });
    }
});

// Clear all conversations for user
router.delete('/', authMiddleware, async (req, res) => {
    try {
        const result = await Conversation.deleteMany({ userId: req.user.userId });

        res.json({
            success: true,
            data: {
                message: `Deleted ${result.deletedCount} conversations`,
                count: result.deletedCount
            },
            error: null,
            code: null
        });
    } catch (error) {
        console.error('Error clearing conversations:', error);
        res.status(500).json({
            success: false,
            data: null,
            error: 'Failed to clear conversations',
            code: 'CLEAR_ERROR'
        });
    }
});

module.exports = router;
