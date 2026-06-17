class TokenCounterService {
    constructor() {
        this.modelPricing = {
            phi3: {
                inputPerMillion: 0,
                outputPerMillion: 0
            },
            gemini: {
                inputPerMillion: Number(process.env.GEMINI_INPUT_PRICE_PER_1M || 0.35),
                outputPerMillion: Number(process.env.GEMINI_OUTPUT_PRICE_PER_1M || 1.05)
            }
        };
    }

    estimateTextTokens(text = '') {
        const normalized = String(text || '').trim();
        if (!normalized) return 0;

        const characterEstimate = Math.ceil(normalized.length / 4);
        const tokenLikeParts = normalized.match(/[A-Za-z0-9_]+|[^\sA-Za-z0-9_]/g) || [];
        const lexicalEstimate = Math.ceil(tokenLikeParts.length * 1.15);

        return Math.max(1, characterEstimate, lexicalEstimate);
    }

    countMessageTokens(messages = []) {
        return messages.reduce((total, msg) => {
            const role = msg.role || 'user';
            const text = msg.text || msg.message || msg.content || '';
            return total + this.estimateTextTokens(`${role}: ${text}`);
        }, 0);
    }

    countMemoryTokens(memories = []) {
        return memories.reduce((total, memory) => {
            const fact = memory.fact || memory.content || '';
            return total + this.estimateTextTokens(`Memory: ${fact}`);
        }, 0);
    }

    estimatePromptTokens({ prompt = '', context = [], memories = [], systemPrompt = '' } = {}) {
        return (
            this.estimateTextTokens(systemPrompt) +
            this.estimateTextTokens(prompt) +
            this.countMessageTokens(context) +
            this.countMemoryTokens(memories)
        );
    }

    estimateCost({ model = 'phi3', inputTokens = 0, outputTokens = 0 } = {}) {
        const pricing = this.modelPricing[model] || this.modelPricing.phi3;
        const inputCost = (inputTokens / 1_000_000) * pricing.inputPerMillion;
        const outputCost = (outputTokens / 1_000_000) * pricing.outputPerMillion;
        return Number((inputCost + outputCost).toFixed(6));
    }
}

module.exports = new TokenCounterService();

