from datetime import datetime
from database.models import db, ReasoningMemory, ChatHistory
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

from utils.logger import log_info

class MemoryService:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(max_features=100, stop_words='english')
        self.memory_vectors = None
        self.memories = []
    
    def store_memory(self, content, tags=None, relevance_score=0.0):
        """
        Store a new memory in the database
        
        Args:
            content (str): Memory content
            tags (str): Comma-separated tags
            relevance_score (float): Initial relevance score
            
        Returns:
            ReasoningMemory: The stored memory object
        """
        memory = ReasoningMemory(
            content=content,
            tags=tags,
            relevance_score=relevance_score,
            created_at=datetime.utcnow()
        )
        
        db.session.add(memory)
        db.session.commit()
        
        return memory
    
    def retrieve_memories(self, query, top_k=5):
        """
        Retrieve relevant memories based on similarity to query
        
        Args:
            query (str): Search query
            top_k (int): Number of top memories to retrieve
            
        Returns:
            list: List of relevant memories with scores
        """
        # Get all memories from database
        all_memories = ReasoningMemory.query.all()
        
        if not all_memories:
            return []
        
        # Extract memory contents
        memory_contents = [m.content for m in all_memories]
        all_texts = memory_contents + [query]
        
        try:
            # Vectorize all texts (remove stop_words to capture more matches)
            self.vectorizer = TfidfVectorizer(max_features=500, analyzer='word')
            vectors = self.vectorizer.fit_transform(all_texts)
            
            # Query vector is the last one
            query_vector = vectors[-1]
            memory_vectors = vectors[:-1]
            
            # Calculate cosine similarity
            similarities = cosine_similarity(query_vector, memory_vectors).flatten()
            
            # Prepare results with keyword fallback
            results = []
            log_info(f"Searching memories for: {query}")
            
            # Keyword fallback: simple word overlap check
            query_words = set(query.lower().split())
            
            for idx in range(len(all_memories)):
                memory = all_memories[idx]
                score = similarities[idx]
                
                # Check for direct keyword overlap (fallback for low TF-IDF)
                mem_words = set(memory.content.lower().split())
                overlap = len(query_words.intersection(mem_words))
                
                # Boost score if there's significant overlap
                if overlap >= 2 and score < 0.1:
                    score = 0.5  # Artificial boost for keyword match
                    log_info(f"Keyword match boosted score for: {memory.content}")

                if score > 0.01:  # Very low threshold
                    results.append({
                        'id': memory.id,
                        'content': memory.content,
                        'tags': memory.tags,
                        'score': float(score)
                    })
            
            # Sort by score
            results.sort(key=lambda x: x['score'], reverse=True)
            results = results[:top_k]
            
            log_info(f"Retrieved {len(results)} relevant memories")
            return results
            
        except Exception as e:
            print(f"Error retrieving memories: {e}")
            return []
    
    def extract_memories_from_conversation(self, limit=20):
        """
        Extract important memories from recent conversations
        
        Args:
            limit (int): Number of recent messages to analyze
            
        Returns:
            list: Extracted memories
        """
        # Get recent chat history
        recent_chats = ChatHistory.query.order_by(
            ChatHistory.timestamp.desc()
        ).limit(limit).all()
        
        memories = []
        
        # Simple extraction: store user messages with high sentiment or specific intents
        for chat in recent_chats:
            if chat.role == 'user':
                # Store messages with strong sentiment
                if chat.sentiment and abs(chat.sentiment) > 0.5:
                    memory_content = f"User expressed: {chat.message}"
                    tags = f"{chat.intent},{chat.role}"
                    memories.append({
                        'content': memory_content,
                        'tags': tags,
                        'relevance_score': abs(chat.sentiment)
                    })
                
                # Store command intents
                elif chat.intent == 'command':
                    memory_content = f"User command: {chat.message}"
                    tags = f"{chat.intent},{chat.role}"
                    memories.append({
                        'content': memory_content,
                        'tags': tags,
                        'relevance_score': 0.7
                    })

                # Store potential facts (simple heuristic for "is" statements or possession)
                elif " is " in chat.message.lower() or " my " in chat.message.lower():
                    memory_content = f"User fact: {chat.message}"
                    tags = "fact,user"
                    memories.append({
                        'content': memory_content,
                        'tags': tags,
                        'relevance_score': 0.6
                    })
        
        return memories
    
    def train_memory_system(self):
        """
        Train the memory system by extracting memories from conversation history
        
        Returns:
            dict: Training results
        """
        # Extract memories from conversations
        extracted_memories = self.extract_memories_from_conversation(limit=50)
        
        # Store new memories
        stored_count = 0
        for mem in extracted_memories:
            self.store_memory(
                content=mem['content'],
                tags=mem['tags'],
                relevance_score=mem['relevance_score']
            )
            stored_count += 1
        
        return {
            'status': 'success',
            'memories_stored': stored_count,
            'total_memories': ReasoningMemory.query.count()
        }
    
    def get_all_memories(self, limit=100):
        """
        Get all stored memories
        
        Args:
            limit (int): Maximum number of memories to retrieve
            
        Returns:
            list: List of memories
        """
        memories = ReasoningMemory.query.order_by(
            ReasoningMemory.relevance_score.desc()
        ).limit(limit).all()
        
        return [m.to_dict() for m in memories]
    
    def update_memory_relevance(self, memory_id, new_score):
        """
        Update the relevance score of a memory
        
        Args:
            memory_id (int): Memory ID
            new_score (float): New relevance score
            
        Returns:
            bool: Success status
        """
        memory = ReasoningMemory.query.get(memory_id)
        if memory:
            memory.relevance_score = new_score
            db.session.commit()
            return True
        return False

    def clear_all_memories(self):
        """
        Clear all stored memories from the database
        
        Returns:
            int: Number of memories deleted
        """
        try:
            num_deleted = db.session.query(ReasoningMemory).delete()
            db.session.commit()
            return num_deleted
        except Exception as e:
            db.session.rollback()
            print(f"Error clearing memories: {e}")
            return 0
