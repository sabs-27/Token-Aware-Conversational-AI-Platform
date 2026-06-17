from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from database.models import ChatHistory, ReasoningMemory
import numpy as np

class MemoryRetriever:
    def retrieve_relevant_chat(self, query, limit=5):
        # Fetch all chat history (optimize later for scale)
        history = ChatHistory.query.all()
        if not history:
            return []
        
        documents = [h.message for h in history]
        
        if not documents:
            return []

        # Add query to documents to vectorize together (simple approach)
        documents.append(query)
        
        tfidf = TfidfVectorizer().fit_transform(documents)
        cosine_similarities = cosine_similarity(tfidf[-1], tfidf[:-1]).flatten()
        
        # Get top indices
        related_docs_indices = cosine_similarities.argsort()[:-limit-1:-1]
        
        results = []
        for i in related_docs_indices:
            if cosine_similarities[i] > 0.1: # Threshold
                results.append(history[i])
                
        return results

    def retrieve_relevant_memory(self, query, limit=3):
        memories = ReasoningMemory.query.all()
        if not memories:
            return []
            
        documents = [m.content for m in memories]
        if not documents:
            return []
            
        documents.append(query)
        
        tfidf = TfidfVectorizer().fit_transform(documents)
        cosine_similarities = cosine_similarity(tfidf[-1], tfidf[:-1]).flatten()
        
        related_docs_indices = cosine_similarities.argsort()[:-limit-1:-1]
        
        results = []
        for i in related_docs_indices:
            if cosine_similarities[i] > 0.1:
                results.append(memories[i])
                
        return results
