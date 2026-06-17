from datetime import datetime
from database.models import db, ChatHistory, User
from modules.ml.intent import IntentDetector
from modules.ml.sentiment import SentimentAnalyzer
from modules.ml.phi3_model import Phi3Model
from modules.ml.gemini_model import GeminiModel
from services.memory_service import MemoryService
from utils.logger import log_info, log_error
from ml_config.model_config import SYSTEM_PROMPTS

class ChatService:
    def __init__(self):
        self.intent_detector = IntentDetector()
        self.sentiment_analyzer = SentimentAnalyzer()
        self.phi3_model = Phi3Model()
        self.gemini_model = GeminiModel()
        self.memory_service = MemoryService()
        self.selected_model = 'phi3'  # Default model
        log_info("ChatService initialized with Phi-3 and Gemini models")
    
    def save_message(self, message, role='user', user_id=None):
        """
        Save a chat message to the database with ML analysis
        
        Args:
            message (str): The message content
            role (str): Role of the sender (user, assistant, system)
            user_id (int): Optional user ID
            
        Returns:
            ChatHistory: The saved chat history object
        """
        # Analyze message
        intent = None
        sentiment = None
        
        if role == 'user':
            intent = self.intent_detector.predict(message)
            # Store polarity (float) to match DB schema
            sentiment = self.sentiment_analyzer.get_polarity(message)
        
        # Create chat history entry
        chat_entry = ChatHistory(
            user_id=user_id,
            role=role,
            message=message,
            timestamp=datetime.utcnow(),
            intent=intent,
            sentiment=sentiment
        )
        
        db.session.add(chat_entry)
        db.session.commit()
        
        return chat_entry
    
    def get_chat_history(self, user_id=None, limit=50):
        """
        Retrieve chat history
        
        Args:
            user_id (int): Optional user ID to filter by
            limit (int): Maximum number of messages to retrieve
            
        Returns:
            list: List of chat history entries
        """
        query = ChatHistory.query
        
        if user_id:
            query = query.filter_by(user_id=user_id)
        
        messages = query.order_by(ChatHistory.timestamp.desc()).limit(limit).all()
        return [msg.to_dict() for msg in reversed(messages)]
    
    def get_recent_context(self, limit=10):
        """
        Get recent conversation context for memory/reasoning
        
        Args:
            limit (int): Number of recent messages
            
        Returns:
            list: Recent messages
        """
        messages = ChatHistory.query.order_by(
            ChatHistory.timestamp.desc()
        ).limit(limit).all()
        
        return [msg.to_dict() for msg in reversed(messages)]
    
    def process_user_message(self, message, user_id=None):
        """
        Process a user message: save it, analyze it, and prepare response
        
        Args:
            message (str): User message
            user_id (int): Optional user ID
            
        Returns:
            dict: Processed message data with analysis
        """
        # Save user message
        chat_entry = self.save_message(message, role='user', user_id=user_id)
        
        return {
            'id': chat_entry.id,
            'message': message,
            'intent': chat_entry.intent,
            'sentiment': chat_entry.sentiment,
            'timestamp': chat_entry.timestamp.isoformat()
        }
    
    def set_model(self, model_name):
        """
        Set the active model for chat responses
        
        Args:
            model_name (str): 'phi3' or 'gemini'
        """
        if model_name in ['phi3', 'gemini']:
            self.selected_model = model_name
            log_info(f"Switched to {model_name} model")
            return True
        return False
    
    def get_model(self):
        """
        Get the currently selected model
        
        Returns:
            str: Current model name
        """
        return self.selected_model
    
    def generate_response(self, user_message, context=None):
        """
        Generate a response using the selected language model
        
        Args:
            user_message (str): The user's message
            context (list): Recent conversation context
            
        Returns:
            str: Generated response from selected model
        """
        try:
            # Retrieve relevant memories
            memories = self.memory_service.retrieve_memories(user_message, top_k=3)
            
            # Format memories for context
            memory_context = ""
            if memories:
                memory_text = "\n".join([f"- {m['content']}" for m in memories])
                memory_context = f"\nRelevant Memories:\n{memory_text}\n"
                log_info(f"Injected {len(memories)} memories into context")
            
            # Update system prompt with memories
            system_prompt = SYSTEM_PROMPTS['chat']
            if memory_context:
                system_prompt += memory_context
            
            # Use selected model to generate response
            if self.selected_model == 'gemini':
                response = self.gemini_model.generate(
                    prompt=user_message,
                    system_prompt=system_prompt,
                    context=context
                )
                log_info(f"Generated Gemini response for: {user_message[:50]}...")
            else:  # Default to phi3
                response = self.phi3_model.generate(
                    prompt=user_message,
                    system_prompt=system_prompt,
                    context=context
                )
                log_info(f"Generated Phi-3 response for: {user_message[:50]}...")
            
            return response
            
        except Exception as e:
            log_error(f"Error generating response: {str(e)}")
            # Fallback to simple response
            return "I apologize, but I'm having trouble generating a response right now. Please try again."

    def clear_chat_history(self):
        """
        Clear all chat history from the database
        
        Returns:
            int: Number of messages deleted
        """
        try:
            num_deleted = db.session.query(ChatHistory).delete()
            db.session.commit()
            return num_deleted
        except Exception as e:
            db.session.rollback()
            log_error(f"Error clearing chat history: {str(e)}")
            return 0
