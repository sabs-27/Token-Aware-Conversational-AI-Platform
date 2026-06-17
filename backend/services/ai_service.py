from modules.ml.phi3_model import Phi3Model
from modules.ml.gemini_model import GeminiModel
from ml_config.model_config import SYSTEM_PROMPTS
from utils.logger import log_info, log_error
from services.ml_service import MLService

class AIService:
    """
    Stateless AI service for generating responses
    No database access - purely AI inference
    """
    
    def __init__(self):
        self.phi3_model = Phi3Model()
        self.gemini_model = GeminiModel()
        self.ml_service = MLService()
        log_info("AIService initialized (stateless, AI-only)")
    
    def generate(self, messages, memories=None, model='phi3'):
        """
        Generate AI response using selected model
        
        Args:
            messages (list): Conversation messages [{"role": "user", "text": "..."}]
            memories (list): Relevant memories [{"fact": "...", "importanceScore": 0.8}]
            model (str): 'phi3' or 'gemini'
            
        Returns:
            str: Generated response
        """
        try:
            # Build system prompt with memories
            system_prompt = SYSTEM_PROMPTS.get('chat', 'You are a helpful AI assistant.')
            
            if memories:
                memory_text = "\n".join([f"- {m['fact']}" for m in memories])
                system_prompt += f"\n\nRelevant Memories:\n{memory_text}\n"
                log_info(f"Injected {len(memories)} memories into context")
            
            # Extract user message
            user_message = messages[-1]['text'] if messages else ""
            
            # Format context from previous messages
            context = []
            for msg in messages[:-1]:  # Exclude last message (current user message)
                context.append({
                    'role': msg['role'],
                    'message': msg['text']
                })
            
            # Generate response using selected model
            if model == 'gemini':
                response = self.gemini_model.generate(
                    prompt=user_message,
                    system_prompt=system_prompt,
                    context=context
                )
                log_info(f"Generated Gemini response")
            else:  # Default to phi3
                response = self.phi3_model.generate(
                    prompt=user_message,
                    system_prompt=system_prompt,
                    context=context
                )
                log_info(f"Generated Phi-3 response")
            
            # Analyze intent and sentiment
            intent_res = self.ml_service.detect_intent(user_message)
            sentiment_res = self.ml_service.analyze_sentiment(user_message)

            return {
                'response': response,
                'intent': intent_res.get('intent', 'unknown'),
                'sentiment': sentiment_res.get('sentiment', 'neutral')
            }
            
        except Exception as e:
            log_error(f"Error generating response: {str(e)}")
            return "I apologize, but I'm having trouble generating a response right now. Please try again."
