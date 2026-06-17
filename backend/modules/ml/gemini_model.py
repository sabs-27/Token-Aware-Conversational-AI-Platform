"""
Gemini Language Model Wrapper
Provides Google Gemini API integration for chat responses
"""
from typing import Optional, List, Dict
import google.generativeai as genai
from ml_config.model_config import GEMINI_CONFIG, SYSTEM_PROMPTS, FALLBACK_RESPONSES
from utils.logger import log_info, log_error

class GeminiModel:
    """
    Wrapper for Google Gemini API
    """
    
    def __init__(self):
        """Initialize Gemini model with API key"""
        self.model = None
        self.config = GEMINI_CONFIG
        self.is_loaded = False
        self._load_model()
    
    def _load_model(self):
        """Initialize the Gemini API client"""
        try:
            log_info("Initializing Gemini API...")
            
            # Configure API key
            genai.configure(api_key=self.config['api_key'])
            
            # Initialize model
            self.model = genai.GenerativeModel(
                model_name=self.config['model_name'],
                generation_config={
                    'temperature': self.config['temperature'],
                    'top_p': self.config['top_p'],
                    'max_output_tokens': self.config['max_tokens'],
                }
            )
            
            self.is_loaded = True
            log_info(f"Gemini API initialized successfully ({self.config['model_name']})")
            
        except Exception as e:
            log_error(f"Failed to initialize Gemini API: {str(e)}")
            self.is_loaded = False
    
    def generate(
        self, 
        prompt: str, 
        system_prompt: Optional[str] = None,
        max_tokens: Optional[int] = None,
        temperature: Optional[float] = None,
        context: Optional[List[Dict]] = None
    ) -> str:
        """
        Generate a response using Gemini
        
        Args:
            prompt: User's input message
            system_prompt: Optional system prompt (uses default if None)
            max_tokens: Maximum tokens to generate
            temperature: Sampling temperature
            context: Optional conversation context (list of message dicts)
            
        Returns:
            Generated response text
        """
        if not self.is_loaded:
            log_error("Gemini API not initialized, returning fallback response")
            return FALLBACK_RESPONSES['loading']
        
        try:
            # Use defaults if not specified
            if system_prompt is None:
                system_prompt = SYSTEM_PROMPTS['chat']
            
            # Build the full prompt with context
            full_prompt = self._build_prompt(prompt, system_prompt, context)
            
            # Generate response
            response = self.model.generate_content(full_prompt)
            
            # Extract generated text
            generated_text = response.text.strip()
            
            log_info(f"Generated Gemini response ({len(generated_text)} chars)")
            return generated_text
            
        except Exception as e:
            log_error(f"Error generating Gemini response: {str(e)}")
            return FALLBACK_RESPONSES['error']
    
    def _build_prompt(
        self, 
        user_message: str, 
        system_prompt: str,
        context: Optional[List[Dict]] = None
    ) -> str:
        """
        Build a formatted prompt for Gemini
        """
        # Start with system prompt
        prompt_parts = [f"System Instructions: {system_prompt}\n\n"]
        
        # Add conversation context if provided
        if context:
            # Keep only last 5 messages for context
            max_context_messages = 5
            recent_context = context[-max_context_messages:] if len(context) > max_context_messages else context
            
            prompt_parts.append("Conversation History:\n")
            for msg in recent_context:
                role = msg.get('role', 'user')
                content = msg.get('message', '')
                
                if role == 'user':
                    prompt_parts.append(f"User: {content}\n")
                elif role == 'assistant':
                    prompt_parts.append(f"Assistant: {content}\n")
            
            prompt_parts.append("\n")
        
        # Add current user message
        prompt_parts.append(f"User: {user_message}\n")
        prompt_parts.append("Assistant:")
        
        return "".join(prompt_parts)
    
    def chat(
        self,
        messages: List[Dict[str, str]],
        max_tokens: Optional[int] = None,
        temperature: Optional[float] = None
    ) -> str:
        """
        Chat completion interface (similar to OpenAI API)
        
        Args:
            messages: List of message dicts with 'role' and 'content'
            max_tokens: Maximum tokens to generate
            temperature: Sampling temperature
            
        Returns:
            Generated response text
        """
        if not messages:
            return FALLBACK_RESPONSES['error']
        
        # Extract system prompt and conversation
        system_prompt = SYSTEM_PROMPTS['chat']
        context = []
        user_message = ""
        
        for msg in messages:
            role = msg.get('role')
            content = msg.get('content', '')
            
            if role == 'system':
                system_prompt = content
            elif role == 'user':
                user_message = content
                context.append({'role': 'user', 'message': content})
            elif role == 'assistant':
                context.append({'role': 'assistant', 'message': content})
        
        # Remove the last user message from context (it's the current prompt)
        if context and context[-1]['role'] == 'user':
            context = context[:-1]
        
        return self.generate(
            prompt=user_message,
            system_prompt=system_prompt,
            max_tokens=max_tokens,
            temperature=temperature,
            context=context
        )
