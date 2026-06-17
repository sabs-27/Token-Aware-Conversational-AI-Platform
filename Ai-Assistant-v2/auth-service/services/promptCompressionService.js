const tokenCounter = require('./tokenCounterService');

class PromptCompressionService {
    normalizeWhitespace(text = '') {
        return String(text || '').replace(/\s+/g, ' ').trim();
    }

    dedupeMemories(memories = []) {
        const seen = new Set();
        const deduped = [];

        for (const memory of memories) {
            const fact = this.normalizeWhitespace(memory.fact || memory.content || '');
            const key = fact.toLowerCase();
            if (!fact || seen.has(key)) continue;
            seen.add(key);
            deduped.push({ ...memory, fact });
        }

        return deduped;
    }

    compressText(text = '', maxTokens = 80) {
        const normalized = this.normalizeWhitespace(text);
        if (!normalized) return '';
        if (tokenCounter.estimateTextTokens(normalized) <= maxTokens) return normalized;

        const sentences = normalized.match(/[^.!?]+[.!?]*/g) || [normalized];
        const selected = [];
        let used = 0;

        for (const sentence of sentences) {
            const cleanSentence = this.normalizeWhitespace(sentence);
            const sentenceTokens = tokenCounter.estimateTextTokens(cleanSentence);
            if (used + sentenceTokens > maxTokens) break;
            selected.push(cleanSentence);
            used += sentenceTokens;
        }

        if (selected.length > 0) return selected.join(' ');

        const words = normalized.split(' ');
        const approximateWords = Math.max(8, Math.floor(maxTokens * 0.75));
        return `${words.slice(0, approximateWords).join(' ')}...`;
    }

    compressMemory(memory, maxTokens = 60) {
        return {
            ...memory,
            fact: this.compressText(memory.fact || memory.content || '', maxTokens)
        };
    }

    compressOlderMessages(messages = [], maxTokens = 220) {
        if (!messages.length || maxTokens <= 0) return null;

        const compactFacts = messages
            .map(msg => {
                const role = msg.role || 'user';
                const text = this.compressText(msg.text || msg.message || msg.content || '', 40);
                return text ? `${role}: ${text}` : '';
            })
            .filter(Boolean);

        const summaryText = this.compressText(compactFacts.join(' | '), maxTokens);
        if (!summaryText) return null;

        return {
            role: 'user',
            text: `Conversation summary for context: ${summaryText}`
        };
    }
}

module.exports = new PromptCompressionService();

