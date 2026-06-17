const tokenCounter = require('./tokenCounterService');
const promptCompressor = require('./promptCompressionService');

const DEFAULT_CONTEXT_LIMIT = Number(process.env.LLM_CONTEXT_TOKEN_LIMIT || 4096);
const DEFAULT_OUTPUT_RESERVE = Number(process.env.LLM_OUTPUT_TOKEN_RESERVE || 800);
const DEFAULT_MEMORY_RATIO = Number(process.env.LLM_MEMORY_BUDGET_RATIO || 0.35);
const DEFAULT_HISTORY_RATIO = Number(process.env.LLM_HISTORY_BUDGET_RATIO || 0.50);
const DEFAULT_MEMORY_LIMIT = Number(process.env.LLM_MAX_MEMORY_CANDIDATES || 12);

class ContextBudgetService {
    buildOptimizedContext({
        userMessage,
        conversationMessages = [],
        memories = [],
        model = 'phi3',
        contextLimit = DEFAULT_CONTEXT_LIMIT,
        outputReserve = DEFAULT_OUTPUT_RESERVE
    }) {
        const baselineMessages = conversationMessages.map(this.toMessage);
        const baselineMemories = memories.map(this.toMemory);
        const baselineInputTokens = tokenCounter.estimatePromptTokens({
            prompt: userMessage,
            context: baselineMessages,
            memories: baselineMemories
        });

        const inputBudget = Math.max(512, contextLimit - outputReserve);
        const requiredTokens = tokenCounter.estimateTextTokens(userMessage);
        const remainingBudget = Math.max(0, inputBudget - requiredTokens);
        const memoryBudget = Math.floor(remainingBudget * DEFAULT_MEMORY_RATIO);
        const historyBudget = Math.floor(remainingBudget * DEFAULT_HISTORY_RATIO);
        const summaryBudget = Math.max(0, remainingBudget - memoryBudget - historyBudget);

        const rankedMemories = this.rankMemories(memories)
            .slice(0, DEFAULT_MEMORY_LIMIT)
            .map(memory => promptCompressor.compressMemory(memory, 70));

        const selectedMemories = this.selectWithinBudget(
            rankedMemories,
            memoryBudget,
            memory => tokenCounter.countMemoryTokens([memory])
        );

        const recentMessages = conversationMessages.slice(-10).map(this.toMessage);
        const selectedHistory = this.selectRecentMessagesWithinBudget(recentMessages, historyBudget);
        const olderMessages = conversationMessages.slice(0, Math.max(0, conversationMessages.length - selectedHistory.length));
        const summaryMessage = promptCompressor.compressOlderMessages(olderMessages, Math.min(summaryBudget, 240));

        const context = summaryMessage ? [summaryMessage, ...selectedHistory] : selectedHistory;
        const optimizedInputTokens = tokenCounter.estimatePromptTokens({
            prompt: userMessage,
            context,
            memories: selectedMemories
        });

        const tokensSaved = Math.max(0, baselineInputTokens - optimizedInputTokens);
        const savingsPercent = baselineInputTokens > 0
            ? Number(((tokensSaved / baselineInputTokens) * 100).toFixed(2))
            : 0;

        return {
            model,
            context,
            memories: selectedMemories,
            baselineInputTokens,
            optimizedInputTokens,
            tokensSaved,
            savingsPercent,
            budget: {
                contextLimit,
                outputReserve,
                inputBudget,
                memoryBudget,
                historyBudget,
                summaryBudget
            },
            compressionMode: summaryMessage || tokensSaved > 0 ? 'safe' : 'none',
            memoryCount: selectedMemories.length,
            contextMessageCount: context.length
        };
    }

    rankMemories(memories = []) {
        const now = Date.now();
        return promptCompressor.dedupeMemories(memories)
            .map(memory => {
                const createdAt = memory.createdAt ? new Date(memory.createdAt).getTime() : now;
                const ageDays = Math.max(0, (now - createdAt) / (1000 * 60 * 60 * 24));
                const recency = 1 / (1 + ageDays);
                const similarity = Number(memory.similarity || 0);
                const importance = Number(memory.importanceScore || 0.5);
                const tokenCount = tokenCounter.countMemoryTokens([memory]);
                const normalizedTokenCost = Math.min(1, tokenCount / 160);
                const score = (
                    (0.45 * similarity) +
                    (0.25 * importance) +
                    (0.20 * recency) -
                    (0.10 * normalizedTokenCost)
                );

                return {
                    ...memory,
                    tokenCount,
                    contextScore: Number(score.toFixed(4)),
                    valuePerToken: Number((score / Math.max(tokenCount, 1)).toFixed(6))
                };
            })
            .sort((a, b) => {
                if (b.contextScore !== a.contextScore) return b.contextScore - a.contextScore;
                return b.valuePerToken - a.valuePerToken;
            });
    }

    selectWithinBudget(items, budget, counter) {
        const selected = [];
        let used = 0;

        for (const item of items) {
            const cost = counter(item);
            if (cost <= 0) continue;
            if (used + cost > budget && selected.length > 0) continue;
            if (used + cost > budget && selected.length === 0 && budget > 0) {
                selected.push(item);
                break;
            }
            selected.push(item);
            used += cost;
        }

        return selected;
    }

    selectRecentMessagesWithinBudget(messages = [], budget = 0) {
        const selected = [];
        let used = 0;

        for (let i = messages.length - 1; i >= 0; i--) {
            const msg = messages[i];
            const cost = tokenCounter.countMessageTokens([msg]);
            if (used + cost > budget && selected.length > 0) continue;
            if (used + cost > budget && selected.length === 0 && budget > 0) {
                selected.unshift({
                    ...msg,
                    text: promptCompressor.compressText(msg.text, Math.max(40, budget))
                });
                break;
            }
            selected.unshift(msg);
            used += cost;
        }

        return selected;
    }

    toMessage(msg) {
        return {
            role: msg.role || 'user',
            text: msg.text || msg.message || msg.content || ''
        };
    }

    toMemory(memory) {
        return {
            fact: memory.fact || memory.content || '',
            importanceScore: memory.importanceScore || 0.5,
            similarity: memory.similarity,
            createdAt: memory.createdAt
        };
    }
}

module.exports = new ContextBudgetService();
