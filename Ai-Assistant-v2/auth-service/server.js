const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const axios = require('axios');
const { authLimiter, chatLimiter, memoryLimiter } = require('./middleware/rateLimiter');

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key_here';
const PYTHON_AI_URL = process.env.PYTHON_AI_URL || 'http://localhost:5000';

// Middleware
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173', 'http://localhost:8000'],
    credentials: true
}));
app.use(cookieParser());
app.use(express.json());

// --- DATABASE MODEL ---
const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, unique: true, sparse: true },
    password: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    settings: {
        defaultModel: { type: String, enum: ['phi3', 'gemini'], default: 'phi3' },
        theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
        voiceEnabled: { type: Boolean, default: false },
        memoryEnabled: { type: Boolean, default: true }
    }
});

UserSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 10);
});

UserSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.models.User || mongoose.model('User', UserSchema);

// --- HELPER FUNCTIONS ---
const sendSuccess = (res, data = {}, code = 200) => {
    res.status(code).json({
        success: true,
        data: { ...data, version: '1.0' },
        error: null,
        code: null
    });
};

const sendError = (res, message, code = 'SERVER_ERROR', status = 500) => {
    res.status(status).json({
        success: false,
        data: null,
        error: message,
        code: code,
        version: '1.0'
    });
};

// Retry logic for Python service
const callPythonService = async (endpoint, payload, retries = 3) => {
    for (let i = 0; i < retries; i++) {
        try {
            console.log(`[Attempt ${i + 1}/${retries}] Calling ${PYTHON_AI_URL}${endpoint}`);
            const response = await axios.post(`${PYTHON_AI_URL}${endpoint}`, payload);
            console.log(`[Success] Python service responded`);
            return response;
        } catch (error) {
            console.error(`[Attempt ${i + 1}/${retries}] Error:`, {
                message: error.message,
                code: error.code,
                status: error.response?.status,
                data: error.response?.data
            });
            if (i === retries - 1) throw error;
            await new Promise(resolve => setTimeout(resolve, 500));
        }
    }
};

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ai-assistant-v2')
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// Import routes
const conversationsRouter = require('./routes/conversations');
const memoriesRouter = require('./routes/memories');
const analyticsRouter = require('./routes/analytics');
const authMiddleware = require('./middleware/auth');
const contextBudgetService = require('./services/contextBudgetService');
const tokenCounterService = require('./services/tokenCounterService');
const TokenUsage = require('./models/TokenUsage');

// --- API V1 ROUTES ---
const apiRouter = express.Router();

// Auth Routes
apiRouter.post('/auth/register', async (req, res) => {
    try {
        const { username, password, email } = req.body;
        if (!username || !password) return sendError(res, 'Missing fields', 'VALIDATION_ERROR', 400);
        if (username.length < 3) return sendError(res, 'Username too short', 'VALIDATION_ERROR', 400);
        if (password.length < 6) return sendError(res, 'Password too short', 'VALIDATION_ERROR', 400);

        const existingUser = await User.findOne({ username });
        if (existingUser) return sendError(res, 'Username taken', 'INVALID_CREDENTIALS', 400);

        const user = new User({ username, password, email });
        await user.save();

        sendSuccess(res, { message: 'User created' }, 201);
    } catch (error) {
        console.error('Register Error:', error);
        sendError(res, error.message);
    }
});

// Import rate limiters (Moved to top)

apiRouter.post('/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return sendError(res, 'Missing fields', 'VALIDATION_ERROR', 400);

        const user = await User.findOne({ username });
        if (!user || !(await user.comparePassword(password))) {
            return sendError(res, 'Invalid credentials', 'INVALID_CREDENTIALS', 401);
        }

        const token = jwt.sign({ userId: user._id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });

        // Set HTTP-only cookie
        const isProduction = process.env.NODE_ENV === 'production';
        res.cookie('token', token, {
            httpOnly: true,
            secure: isProduction, // false for localhost
            sameSite: isProduction ? 'none' : 'lax', // lax for localhost
            maxAge: 24 * 60 * 60 * 1000
        });

        console.log('✅ Login successful, cookie set for:', user.username);
        sendSuccess(res, { username: user.username, userId: user._id });
    } catch (error) {
        console.error('Login Error:', error);
        sendError(res, error.message);
    }
});


apiRouter.post('/auth/logout', (req, res) => {
    const isProduction = process.env.NODE_ENV === 'production';
    res.clearCookie('token', {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax'
    });
    sendSuccess(res, { message: 'Logged out' });
});

apiRouter.get('/auth/check', authMiddleware, (req, res) => {
    sendSuccess(res, { authenticated: true, username: req.user.username, userId: req.user.userId });
});

// Settings Routes
apiRouter.get('/settings', authMiddleware, async (req, res) => {
    try {
        // Handle demo user
        if (req.user.username === 'demo') {
            return sendSuccess(res, { defaultModel: 'phi3', theme: 'dark' });
        }

        const user = await User.findById(req.user.userId);
        if (!user) return sendError(res, 'User not found', 'USER_NOT_FOUND', 404);

        sendSuccess(res, user.settings);
    } catch (error) {
        sendError(res, 'Failed to fetch settings');
    }
});

apiRouter.put('/settings', authMiddleware, async (req, res) => {
    try {
        if (req.user.username === 'demo') return sendSuccess(res, req.body);

        const { defaultModel, theme, voiceEnabled, memoryEnabled } = req.body;
        const user = await User.findById(req.user.userId);
        if (!user) return sendError(res, 'User not found', 'USER_NOT_FOUND', 404);

        if (defaultModel) {
            if (!['phi3', 'gemini'].includes(defaultModel)) return sendError(res, 'Invalid model', 'VALIDATION_ERROR', 400);
            user.settings.defaultModel = defaultModel;
        }
        if (theme) user.settings.theme = theme;
        if (voiceEnabled !== undefined) user.settings.voiceEnabled = voiceEnabled;
        if (memoryEnabled !== undefined) user.settings.memoryEnabled = memoryEnabled;

        await user.save();
        sendSuccess(res, { updatedSettings: user.settings });
    } catch (error) {
        sendError(res, 'Failed to update settings');
    }
});

apiRouter.post('/settings/model', authMiddleware, async (req, res) => {
    try {
        const { model } = req.body;
        if (!['phi3', 'gemini'].includes(model)) return sendError(res, 'Invalid model', 'VALIDATION_ERROR', 400);

        if (req.user.username === 'demo') {
            return sendSuccess(res, { model, persisted: false });
        }

        const user = await User.findById(req.user.userId);
        if (!user) return sendError(res, 'User not found', 'USER_NOT_FOUND', 404);

        user.settings.defaultModel = model;
        await user.save();

        sendSuccess(res, { model: user.settings.defaultModel, persisted: true });
    } catch (error) {
        sendError(res, 'Failed to switch model');
    }
});

// Mount API v1
app.use('/api/v1/conversations', conversationsRouter);
app.use('/api/v1/memories', memoriesRouter);
app.use('/api/v1/analytics', analyticsRouter);
app.use('/api/v1', apiRouter);

// AI Chat Route (Updated with Context)
apiRouter.post('/ai/chat', authMiddleware, chatLimiter, async (req, res) => {
    const requestStartedAt = Date.now();
    try {
        const { message, model, conversationId } = req.body;
        if (!message) return sendError(res, 'Message required', 'VALIDATION_ERROR', 400);

        const Conversation = require('./models/Conversation');
        const Memory = require('./models/Memory');
        const selectedModel = model || 'phi3';

        // 1. Get or Create Conversation
        let conversation;
        if (conversationId) {
            // Load specific conversation
            conversation = await Conversation.findOne({
                _id: conversationId,
                userId: req.user.userId
            });
            if (!conversation) {
                return sendError(res, 'Conversation not found', 'NOT_FOUND', 404);
            }
        } else {
            // Create new conversation (conversationId = null means "New Chat")
            conversation = new Conversation({
                userId: req.user.userId,
                model: selectedModel,
                messages: []
            });
        }

        const modelForRequest = model || conversation.model || 'phi3';

        // 2. Fetch Relevant Memories
        // 2. Fetch Relevant Memories (Vector Search)
        const vectorService = require('./services/vectorService');

        // Generate embedding for user message
        const queryEmbedding = await vectorService.generateEmbedding(message);

        // Get all memories for user (needed for in-memory vector search)
        // In production with thousands of memories, use a real Vector DB
        const allMemories = await Memory.find({ userId: req.user.userId });

        // Find a wider candidate set, then let the token budgeter prune/rank it.
        const memoryCandidates = await vectorService.findSimilarMemories(
            queryEmbedding,
            allMemories,
            25
        );

        // 3. Build token-budgeted context instead of blindly sending fixed last-N history.
        const optimizedContext = contextBudgetService.buildOptimizedContext({
            userMessage: message,
            conversationMessages: conversation.messages,
            memories: memoryCandidates,
            model: modelForRequest
        });

        // 4. Call Python Service
        let aiResponse, intent, sentiment;
        try {
            const pythonRes = await callPythonService('/generate', {
                prompt: message,
                model: modelForRequest,
                context: optimizedContext.context,
                memories: optimizedContext.memories.map(m => ({
                    fact: m.fact,
                    importanceScore: m.importanceScore,
                    similarity: m.similarity,
                    contextScore: m.contextScore
                }))
            });
            aiResponse = pythonRes.data.data.response;
            intent = pythonRes.data.data.intent;
            sentiment = pythonRes.data.data.sentiment;
        } catch (pyError) {
            console.error('Python Service Error:', pyError.message);
            return sendError(res, 'AI Service Unavailable', 'PYTHON_UNAVAILABLE', 503);
        }

        // 5. Save to Database
        try {
            conversation.messages.push({
                role: 'user',
                text: message,
                intent: intent || null,
                sentiment: sentiment || null
            });
            conversation.messages.push({ role: 'assistant', text: aiResponse });
            conversation.model = modelForRequest;
            conversation.updatedAt = Date.now();
            await conversation.save();
        } catch (dbError) {
            console.error('Database Save Error:', dbError);
        }

        const outputTokens = tokenCounterService.estimateTextTokens(aiResponse);
        const inputTokens = optimizedContext.optimizedInputTokens;
        const totalTokens = inputTokens + outputTokens;
        const latencyMs = Date.now() - requestStartedAt;
        const estimatedCost = tokenCounterService.estimateCost({
            model: modelForRequest,
            inputTokens,
            outputTokens
        });

        const usage = {
            model: modelForRequest,
            inputTokens,
            outputTokens,
            totalTokens,
            baselineInputTokens: optimizedContext.baselineInputTokens,
            optimizedInputTokens: optimizedContext.optimizedInputTokens,
            tokensSaved: optimizedContext.tokensSaved,
            savingsPercent: optimizedContext.savingsPercent,
            estimatedCost,
            latencyMs,
            memoryCount: optimizedContext.memoryCount,
            contextMessageCount: optimizedContext.contextMessageCount,
            compressionMode: optimizedContext.compressionMode
        };

        try {
            await TokenUsage.create({
                userId: req.user.userId,
                conversationId: conversation._id,
                ...usage
            });
        } catch (analyticsError) {
            console.error('Token analytics save error:', analyticsError);
        }

        sendSuccess(res, {
            message: aiResponse,
            intent,
            sentiment,
            memoriesStored: 0,
            conversationId: conversation._id,
            usage
        });

    } catch (error) {
        console.error('Chat Error:', error);
        sendError(res, 'Chat processing failed');
    }
});

// Health Check
apiRouter.get('/health', async (req, res) => {
    let pythonStatus = 'disconnected';
    try {
        await axios.get(`${PYTHON_AI_URL}/health`, { timeout: 1000 });
        pythonStatus = 'connected';
    } catch (e) { pythonStatus = 'disconnected'; }

    sendSuccess(res, {
        status: 'ok',
        db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        python: pythonStatus
    });
});

// Legacy Routes (Redirect or Error)
app.use('/api', (req, res) => {
    sendError(res, 'Endpoint not found. Use /api/v1/...', 'NOT_FOUND', 404);
});

// Error handling
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    sendError(res, 'Internal server error');
});

app.listen(PORT, () => {
    console.log(`🚀 AI Assistant Backend running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/v1/health`);
});
