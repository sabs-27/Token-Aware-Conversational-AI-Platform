const axios = require('axios');

const PYTHON_AI_URL = process.env.PYTHON_AI_URL || 'http://localhost:5000';
const MEMORY_IMPORTANCE_THRESHOLD = parseFloat(process.env.MEMORY_IMPORTANCE_THRESHOLD) || 0.6;

/**
 * Service for communicating with Python AI backend
 */
class AIService {
    /**
     * Generate AI response
     * @param {Object} params - Generation parameters
     * @param {string} params.userId - User ID
     * @param {Array} params.messages - Conversation messages
     * @param {Array} params.memories - Relevant memories
     * @param {string} params.model - AI model to use ('phi3' or 'gemini')
     * @returns {Promise<Object>} AI response with memory candidates
     */
    async generate({ userId, messages, memories = [], model = 'phi3' }) {
        try {
            const response = await axios.post(`${PYTHON_AI_URL}/ai/generate`, {
                userId,
                messages,
                memories,
                model
            }, {
                timeout: 30000 // 30 second timeout
            });

            return response.data;
        } catch (error) {
            console.error('Error calling Python AI service:', error.message);
            throw new Error('AI service unavailable');
        }
    }

    /**
     * Extract memory candidates from conversation
     * @param {Array} messages - Conversation messages
     * @returns {Promise<Array>} Memory candidates with importance scores
     */
    async extractMemories(messages) {
        try {
            const response = await axios.post(`${PYTHON_AI_URL}/ai/extract-memories`, {
                messages
            }, {
                timeout: 10000 // 10 second timeout
            });

            return response.data.memoryCandidates || [];
        } catch (error) {
            console.error('Error extracting memories:', error.message);
            return []; // Return empty array on error, don't fail the request
        }
    }

    /**
     * Filter memory candidates by importance threshold
     * @param {Array} candidates - Memory candidates
     * @returns {Array} Filtered candidates above threshold
     */
    filterMemoryCandidates(candidates) {
        return candidates.filter(candidate =>
            candidate.importanceScore >= MEMORY_IMPORTANCE_THRESHOLD
        );
    }
}

module.exports = new AIService();
