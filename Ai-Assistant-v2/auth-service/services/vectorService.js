const axios = require('axios');
const PYTHON_AI_URL = process.env.PYTHON_AI_URL || 'http://localhost:5000';

class VectorService {
    /**
     * Generate embedding for a text string
     * @param {string} text 
     * @returns {Promise<number[]>} Embedding vector
     */
    async generateEmbedding(text) {
        try {
            const response = await axios.post(`${PYTHON_AI_URL}/embed`, { text });
            if (response.data.success) {
                return response.data.data.embedding;
            }
            return null;
        } catch (error) {
            console.error('Error generating embedding:', error.message);
            return null;
        }
    }

    /**
     * Find most similar memories using cosine similarity
     * @param {number[]} queryEmbedding 
     * @param {Array} memories 
     * @param {number} topK 
     * @returns {Array} Top K similar memories
     */
    async findSimilarMemories(queryEmbedding, memories, topK = 5) {
        if (!memories || memories.length === 0) {
            return [];
        }

        if (!queryEmbedding) {
            return memories
                .map(memory => ({
                    ...memory.toObject(),
                    similarity: 0
                }))
                .sort((a, b) => (b.importanceScore || 0) - (a.importanceScore || 0))
                .slice(0, topK);
        }

        // Compute similarity for each memory
        const memoriesWithScores = memories
            .filter(m => m.embedding && m.embedding.length > 0)
            .map(memory => {
                const similarity = this.cosineSimilarity(queryEmbedding, memory.embedding);
                return {
                    ...(typeof memory.toObject === 'function' ? memory.toObject() : memory),
                    similarity
                };
            });

        const memoriesWithoutEmbeddings = memories
            .filter(m => !m.embedding || m.embedding.length === 0)
            .map(memory => ({
                ...(typeof memory.toObject === 'function' ? memory.toObject() : memory),
                similarity: 0
            }));

        // Sort by similarity (descending)
        memoriesWithScores.sort((a, b) => b.similarity - a.similarity);

        // Return top K
        return [...memoriesWithScores, ...memoriesWithoutEmbeddings].slice(0, topK);
    }

    /**
     * Compute cosine similarity between two vectors
     * @param {number[]} vec1 
     * @param {number[]} vec2 
     * @returns {number} Similarity score (-1 to 1)
     */
    cosineSimilarity(vec1, vec2) {
        if (!vec1 || !vec2 || vec1.length !== vec2.length) return 0;

        let dotProduct = 0;
        let mag1 = 0;
        let mag2 = 0;

        for (let i = 0; i < vec1.length; i++) {
            dotProduct += vec1[i] * vec2[i];
            mag1 += vec1[i] * vec1[i];
            mag2 += vec2[i] * vec2[i];
        }

        mag1 = Math.sqrt(mag1);
        mag2 = Math.sqrt(mag2);

        if (mag1 === 0 || mag2 === 0) return 0;

        return dotProduct / (mag1 * mag2);
    }
}

module.exports = new VectorService();
