"""
Phi-3 Language Model Wrapper
Provides GPU-accelerated inference using llama-cpp-python with DirectML
"""
import os
from typing import Optional, List, Dict
from llama_cpp import Llama
from ml_config.model_config import PHI3_CONFIG, SYSTEM_PROMPTS, FALLBACK_RESPONSES
from utils.logger import log_info, log_error

class Phi3Model:
    """
    Wrapper for Phi-3 language model with GPU acceleration
    """
    
    def __init__(self):
        """Initialize Phi-3 model with GPU support"""
        self.model = None
        self.config = PHI3_CONFIG
        self.is_loaded = False
        self._load_model()
    
    def _load_model(self):
        """Load the Phi-3 GGUF model with GPU acceleration"""
        try:
            log_info("Loading Phi-3 model...")
            
            # Check if model file exists
            if not os.path.exists(self.config['model_path']):
                log_error(f"Model file not found: {self.config['model_path']}")
                return
            
            # Initialize model with GPU support
            self.model = Llama(
                model_path=self.config['model_path'],
                n_gpu_layers=self.config['n_gpu_layers'] if self.config['use_gpu'] else 0,
                n_ctx=self.config['n_ctx'],
                n_threads=self.config['n_threads'],
                verbose=self.config['verbose']
            )
            
            self.is_loaded = True
            gpu_status = "GPU" if self.config['use_gpu'] else "CPU"
            log_info(f"Phi-3 model loaded successfully on {gpu_status}")
            
        except Exception as e:
            log_error(f"Failed to load Phi-3 model: {str(e)}")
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
        Generate a response using Phi-3
        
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
            log_error("Phi-3 model not loaded, returning fallback response")
            return FALLBACK_RESPONSES['loading']
        
        try:
            # Use defaults if not specified
            if system_prompt is None:
                system_prompt = SYSTEM_PROMPTS['chat']
            if max_tokens is None:
                max_tokens = self.config['max_tokens']
            if temperature is None:
                temperature = self.config['temperature']
            
            # Build the full prompt with context
            full_prompt = self._build_prompt(prompt, system_prompt, context)
            
            # Generate response
            response = self.model(
                full_prompt,
                max_tokens=max_tokens,
                temperature=temperature,
                top_p=self.config['top_p'],
                repeat_penalty=self.config['repeat_penalty'],
                stop=["<|end|>", "<|user|>"]  # Stop tokens for ChatML
            )
            
            # Extract generated text
            generated_text = response['choices'][0]['text'].strip()
            
            log_info(f"Generated response ({len(generated_text)} chars)")
            return generated_text
            
        except Exception as e:
            log_error(f"Error generating response: {str(e)}")
            return FALLBACK_RESPONSES['error']
    
    def _build_prompt(
        self, 
        user_message: str, 
        system_prompt: str,
        context: Optional[List[Dict]] = None
    ) -> str:
        """
        Build a formatted prompt for Phi-3 using ChatML format
        <|system|>...<|end|><|user|>...<|end|><|assistant|>
        """
        # Start with system prompt
        prompt_parts = [f"<|system|>\n{system_prompt}<|end|>\n"]
        
        # Add conversation context if provided
        if context:
            # Keep only last 2 messages for speed - rely on MEMORY SYSTEM for long-term recall
            max_context_messages = 2
            recent_context = context[-max_context_messages:] if len(context) > max_context_messages else context
            
            for msg in recent_context:
                role = msg.get('role', 'user')
                content = msg.get('message', '')
                
                if role == 'user':
                    prompt_parts.append(f"<|user|>\n{content}<|end|>\n")
                elif role == 'assistant':
                    prompt_parts.append(f"<|assistant|>\n{content}<|end|>\n")
        
        # Add current user message
        prompt_parts.append(f"<|user|>\n{user_message}<|end|>\n")
        prompt_parts.append("<|assistant|>\n")
        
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
    
    def unload(self):
        """Unload the model to free memory"""
        if self.model:
            del self.model
            self.model = None
            self.is_loaded = False
            log_info("Phi-3 model unloaded")
