const express = require('express');
const router = express.Router();
const Conversation = require('../models/Conversation');
const Memory = require('../models/Memory');
const authMiddleware = require('../middleware/auth');
const aiService = require('../services/aiService');

/**
 * Main chat endpoint - orchestrates the full flow:
 * 1. Verify JWT
 * 2. Load conversation context from MongoDB
 * 3. Load relevant memories from MongoDB
 * 4. Call Python AI service
 * 5. Save response to MongoDB
 * 6. Store memory candidates if importance > threshold
 */
router.post('/chat', authMiddleware, async (req, res) => {
    try {
        const { message, conversationId, model = 'phi3' } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        // Get or create conversation
        let conversation;
        if (conversationId) {
            conversation = await Conversation.findOne({
                _id: conversationId,
                userId: req.user.userId
            });
            if (!conversation) {
                return res.status(404).json({ error: 'Conversation not found' });
            }
        } else {
            // Create new conversation
            conversation = new Conversation({
                userId: req.user.userId,
                model,
                messages: []
            });
        }

        // Add user message to conversation
        conversation.messages.push({
            role: 'user',
            text: message,
            timestamp: new Date()
        });

        // Get recent context (last 10 messages)
        const contextMessages = conversation.messages.slice(-10);

        // Load relevant memories
        const userMemories = await Memory.find({ userId: req.user.userId })
            .sort({ importanceScore: -1 })
            .limit(5);

        const memories = userMemories.map(mem => ({
            fact: mem.fact,
            importanceScore: mem.importanceScore,
            tags: mem.tags
        }));

        // Call Python AI service
        const aiResponse = await aiService.generate({
            userId: req.user.userId.toString(),
            messages: contextMessages.map(msg => ({
                role: msg.role,
                text: msg.text
            })),
            memories,
            model: conversation.model
        });

        // Add AI response to conversation
        conversation.messages.push({
            role: 'assistant',
            text: aiResponse.response,
            timestamp: new Date()
        });

        // Save conversation
        await conversation.save();

        // Process memory candidates
        if (aiResponse.memoryCandidates && aiResponse.memoryCandidates.length > 0) {
            const filteredCandidates = aiService.filterMemoryCandidates(aiResponse.memoryCandidates);

            // Store high-importance memories
            for (const candidate of filteredCandidates) {
                const memory = new Memory({
                    userId: req.user.userId,
                    fact: candidate.fact,
                    importanceScore: candidate.importanceScore,
                    tags: candidate.tags || [],
                    sourceConversationId: conversation._id,
                    sourceMessageId: conversation.messages[conversation.messages.length - 2]._id
                });
                await memory.save();
            }

            console.log(`✅ Stored ${filteredCandidates.length} new memories for user ${req.user.username}`);
        }

        // Return response
        res.json({
            status: 'success',
            conversationId: conversation._id,
            message: aiResponse.response,
            memoriesStored: aiResponse.memoryCandidates ?
                aiService.filterMemoryCandidates(aiResponse.memoryCandidates).length : 0
        });

    } catch (error) {
        console.error('Error in chat endpoint:', error);
        res.status(500).json({
            error: 'Failed to process chat message',
            details: error.message
        });
    }
});

/**
 * Get current model for user's active conversation
 */
router.get('/model', authMiddleware, async (req, res) => {
    try {
        // Get most recent conversation
        const conversation = await Conversation.findOne({ userId: req.user.userId })
            .sort({ updatedAt: -1 });

        const model = conversation ? conversation.model : 'phi3';

        res.json({
            status: 'success',
            model
        });
    } catch (error) {
        console.error('Error getting model:', error);
        res.status(500).json({ error: 'Failed to get model' });
    }
});

/**
 * Set model for future conversations
 */
router.post('/model', authMiddleware, async (req, res) => {
    try {
        const { model } = req.body;

        if (!model || !['phi3', 'gemini'].includes(model)) {
            return res.status(400).json({ error: 'Invalid model. Use "phi3" or "gemini"' });
        }

        // Update user's most recent conversation model
        const conversation = await Conversation.findOne({ userId: req.user.userId })
            .sort({ updatedAt: -1 });

        if (conversation) {
            conversation.model = model;
            await conversation.save();
        }

        res.json({
            status: 'success',
            model,
            message: `Switched to ${model} model`
        });
    } catch (error) {
        console.error('Error setting model:', error);
        res.status(500).json({ error: 'Failed to set model' });
    }
});

/**
 * Train memory system - extract memories from recent conversations
 */
router.post('/train-memory', authMiddleware, async (req, res) => {
    try {
        // Get recent conversations
        const conversations = await Conversation.find({ userId: req.user.userId })
            .sort({ updatedAt: -1 })
            .limit(5);

        let totalMemoriesStored = 0;

        // Extract memories from each conversation
        for (const conversation of conversations) {
            const messages = conversation.messages.map(msg => ({
                role: msg.role,
                text: msg.text
            }));

            const memoryCandidates = await aiService.extractMemories(messages);
            const filteredCandidates = aiService.filterMemoryCandidates(memoryCandidates);

            // Store memories
            for (const candidate of filteredCandidates) {
                // Check if similar memory already exists
                const existingMemory = await Memory.findOne({
                    userId: req.user.userId,
                    fact: { $regex: new RegExp(candidate.fact.substring(0, 20), 'i') }
                });

                if (!existingMemory) {
                    const memory = new Memory({
                        userId: req.user.userId,
                        fact: candidate.fact,
                        importanceScore: candidate.importanceScore,
                        tags: candidate.tags || [],
                        sourceConversationId: conversation._id
                    });
                    await memory.save();
                    totalMemoriesStored++;
                }
            }
        }

        const totalMemories = await Memory.countDocuments({ userId: req.user.userId });

        res.json({
            status: 'success',
            memories_stored: totalMemoriesStored,
            total_memories: totalMemories
        });

    } catch (error) {
        console.error('Error training memory:', error);
        res.status(500).json({ error: 'Failed to train memory' });
    }
});

module.exports = router;
