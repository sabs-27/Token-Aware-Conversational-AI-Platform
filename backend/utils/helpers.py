import re
from datetime import datetime

def clean_text(text):
    """
    Clean and normalize text input
    
    Args:
        text (str): Input text
        
    Returns:
        str: Cleaned text
    """
    if not text:
        return ""
    
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text)
    
    # Strip leading/trailing whitespace
    text = text.strip()
    
    return text

def extract_keywords(text, max_keywords=5):
    """
    Extract keywords from text (simple implementation)
    
    Args:
        text (str): Input text
        max_keywords (int): Maximum number of keywords
        
    Returns:
        list: List of keywords
    """
    # Remove common stop words
    stop_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'is', 'are', 'was', 'were'}
    
    # Split into words and clean
    words = re.findall(r'\b\w+\b', text.lower())
    
    # Filter stop words and get unique words
    keywords = [w for w in words if w not in stop_words and len(w) > 3]
    
    # Get most frequent words (simple frequency count)
    from collections import Counter
    word_freq = Counter(keywords)
    
    return [word for word, count in word_freq.most_common(max_keywords)]

def format_timestamp(dt=None):
    """
    Format datetime to ISO string
    
    Args:
        dt (datetime): Datetime object, defaults to now
        
    Returns:
        str: ISO formatted timestamp
    """
    if dt is None:
        dt = datetime.utcnow()
    
    return dt.isoformat()

def parse_tags(tags_string):
    """
    Parse comma-separated tags string into list
    
    Args:
        tags_string (str): Comma-separated tags
        
    Returns:
        list: List of tags
    """
    if not tags_string:
        return []
    
    return [tag.strip() for tag in tags_string.split(',') if tag.strip()]

def tags_to_string(tags_list):
    """
    Convert list of tags to comma-separated string
    
    Args:
        tags_list (list): List of tags
        
    Returns:
        str: Comma-separated tags
    """
    if not tags_list:
        return ""
    
    return ','.join(str(tag).strip() for tag in tags_list)

def truncate_text(text, max_length=100, suffix='...'):
    """
    Truncate text to maximum length
    
    Args:
        text (str): Input text
        max_length (int): Maximum length
        suffix (str): Suffix to add if truncated
        
    Returns:
        str: Truncated text
    """
    if not text or len(text) <= max_length:
        return text
    
    return text[:max_length - len(suffix)] + suffix

def validate_message(message):
    """
    Validate message content
    
    Args:
        message (str): Message to validate
        
    Returns:
        tuple: (is_valid, error_message)
    """
    if not message:
        return False, "Message cannot be empty"
    
    if len(message) > 5000:
        return False, "Message too long (max 5000 characters)"
    
    # Check for minimum length
    if len(message.strip()) < 1:
        return False, "Message too short"
    
    return True, None

def calculate_similarity(text1, text2):
    """
    Calculate simple similarity between two texts
    
    Args:
        text1 (str): First text
        text2 (str): Second text
        
    Returns:
        float: Similarity score (0-1)
    """
    # Simple word overlap similarity
    words1 = set(re.findall(r'\b\w+\b', text1.lower()))
    words2 = set(re.findall(r'\b\w+\b', text2.lower()))
    
    if not words1 or not words2:
        return 0.0
    
    intersection = words1.intersection(words2)
    union = words1.union(words2)
    
    return len(intersection) / len(union) if union else 0.0
