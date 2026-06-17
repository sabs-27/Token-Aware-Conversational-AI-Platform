"""
Model Configuration for Personal AI Assistant
Manages paths and settings for Phi-3 and sentiment analysis models
"""
import os

# Base paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, 'models')

# Phi-3 Configuration
PHI3_CONFIG = {
    'model_path': os.path.join(MODELS_DIR, 'phi3', 'Phi-3-mini-4k-instruct-q4.gguf'),
    'use_gpu': False,  # Disabled GPU due to DirectML instability
    'n_gpu_layers': 0,  # Run fully on CPU
    'n_ctx': 2048,  # Increased context since CPU RAM is plentiful
    'n_threads': 8,  # Optimized threads
    'temperature': 0.3,  # Balanced
    'max_tokens': 500,  # Standard
    'top_p': 0.9,  # Standard
    'repeat_penalty': 1.1,  # Prevent repetition
    'verbose': True,  # Enable verbose logging for debugging
}

# Gemini Configuration
# Gemini Configuration
GEMINI_CONFIG = {
    'api_key': os.getenv('GEMINI_API_KEY'),
    'model_name': 'gemini-flash-latest',
    'temperature': 0.7,
    'max_tokens': 500,
    'top_p': 0.95,
}

# Twitter Sentiment Configuration
SENTIMENT_CONFIG = {
    'model_path': os.path.join(MODELS_DIR, 'sentiment'),
    'model_name': 'cardiffnlp/twitter-roberta-base-sentiment-latest',
    'use_gpu': False,  # Keep on CPU (lightweight model)
    'max_length': 512,  # Maximum input length
    'labels': ['negative', 'neutral', 'positive'],
}

# System prompts for Phi-3
SYSTEM_PROMPTS = {
    'default': """You are a helpful AI assistant. You provide clear, concise, and accurate responses. 
You are friendly and professional. Keep your responses focused and relevant to the user's questions.""",
    
    'chat': """You are a friendly and helpful AI assistant.
Answer the user's questions naturally and directly. Be concise but polite.
You are allowed to use the provided context to answer questions about the user or their personal details.
If you have context from previous memories, use it to answer directly.
""",
}

# Fallback responses if model fails
FALLBACK_RESPONSES = {
    'error': "I apologize, but I'm having trouble processing your request right now. Please try again.",
    'loading': "I'm still loading. Please wait a moment and try again.",
}
