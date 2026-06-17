from sklearn.feature_extraction.text import TfidfVectorizer
from utils.logger import log_info

class MemoryExtractionService:
    """
    Stateless memory extraction service
    Extracts important facts from conversation messages
    No database access
    """
    
    def __init__(self):
        self.vectorizer = TfidfVectorizer(max_features=100, stop_words='english')
        log_info("MemoryExtractionService initialized (stateless)")
    
    def extract_from_messages(self, messages):
        """
        Extract memory candidates from conversation messages
        
        Args:
            messages (list): Conversation messages [{"role": "user", "text": "..."}]
            
        Returns:
            list: Memory candidates with importance scores
                [{"fact": "...", "importanceScore": 0.8, "tags": ["preference"]}]
        """
        memory_candidates = []
        
        for msg in messages:
            if msg.get('role') != 'user':
                continue
            
            text = msg.get('text', '')
            
            # Extract facts using heuristics
            candidates = self._extract_facts(text, msg.get('sentiment'), msg.get('intent'))
            memory_candidates.extend(candidates)
        
        log_info(f"Extracted {len(memory_candidates)} memory candidates")
        return memory_candidates
    
    def _extract_facts(self, text, sentiment=None, intent=None):
        """
        Extract facts from text using heuristics
        
        Args:
            text (str): Message text
            sentiment (float): Sentiment score (-1 to 1)
            intent (str): Intent classification
            
        Returns:
            list: Memory candidates
        """
        candidates = []
        text_lower = text.lower()
        
        # High importance: Strong sentiment
        if sentiment and abs(sentiment) > 0.5:
            candidates.append({
                'fact': f"User expressed: {text}",
                'importanceScore': min(abs(sentiment), 1.0),
                'tags': ['sentiment', intent or 'general']
            })
        
        # High importance: Personal information
        if any(keyword in text_lower for keyword in ['my name is', 'i am', "i'm"]):
            candidates.append({
                'fact': text,
                'importanceScore': 0.9,
                'tags': ['profile', 'personal']
            })
        
        # Medium importance: Preferences
        if any(keyword in text_lower for keyword in ['i like', 'i love', 'i prefer', 'i enjoy']):
            candidates.append({
                'fact': text,
                'importanceScore': 0.7,
                'tags': ['preference']
            })
        
        # Medium importance: Dislikes
        if any(keyword in text_lower for keyword in ['i hate', 'i dislike', "i don't like"]):
            candidates.append({
                'fact': text,
                'importanceScore': 0.7,
                'tags': ['preference', 'dislike']
            })
        
        # Medium importance: Facts with "is" or possession
        if ' is ' in text_lower or ' my ' in text_lower or ' have ' in text_lower:
            candidates.append({
                'fact': text,
                'importanceScore': 0.6,
                'tags': ['fact']
            })
        
        # High importance: Commands
        if intent == 'command':
            candidates.append({
                'fact': f"User command: {text}",
                'importanceScore': 0.8,
                'tags': ['command', 'action']
            })
        
        return candidates
