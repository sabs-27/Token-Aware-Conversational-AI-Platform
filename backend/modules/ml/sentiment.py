"""
Twitter RoBERTa Sentiment Analyzer
Uses cardiffnlp/twitter-roberta-base-sentiment-latest for accurate sentiment detection
"""
import os
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from scipy.special import softmax
from ml_config.model_config import SENTIMENT_CONFIG
from utils.logger import log_info, log_error

class SentimentAnalyzer:
    """
    Sentiment analyzer using Twitter RoBERTa model
    Returns sentiment label and confidence scores
    """
    
    def __init__(self):
        """Initialize the sentiment model"""
        self.model = None
        self.tokenizer = None
        self.config = SENTIMENT_CONFIG
        self.is_loaded = False
        self._load_model()
    
    def _load_model(self):
        """Load the Twitter RoBERTa sentiment model"""
        try:
            log_info("Loading Twitter sentiment model...")
            
            # Check if model directory exists
            if not os.path.exists(self.config['model_path']):
                log_error(f"Model directory not found: {self.config['model_path']}")
                return
            
            # Load tokenizer and model from local path
            log_info(f"Loading tokenizer from {self.config['model_path']}")
            self.tokenizer = AutoTokenizer.from_pretrained(self.config['model_path'])
            log_info("Tokenizer loaded")
            
            log_info("Loading model...")
            self.model = AutoModelForSequenceClassification.from_pretrained(
                self.config['model_path']
            )
            log_info("Model loaded")
            
            # Set to evaluation mode
            self.model.eval()
            
            # Move to GPU if configured (though we're using CPU for this model)
            if self.config['use_gpu'] and torch.cuda.is_available():
                self.model = self.model.cuda()
                log_info("Sentiment model loaded on GPU")
            else:
                log_info("Sentiment model loaded on CPU")
            
            self.is_loaded = True
            
        except Exception as e:
            log_error(f"Failed to load sentiment model: {str(e)}")
            self.is_loaded = False
    
    def analyze(self, text: str) -> dict:
        """
        Analyze sentiment of text
        
        Args:
            text: Input text to analyze
            
        Returns:
            dict: {
                'label': 'positive'|'neutral'|'negative',
                'scores': {'negative': float, 'neutral': float, 'positive': float},
                'confidence': float (score of predicted label)
            }
        """
        if not self.is_loaded:
            log_error("Sentiment model not loaded, returning neutral")
            return {
                'label': 'neutral',
                'scores': {'negative': 0.33, 'neutral': 0.34, 'positive': 0.33},
                'confidence': 0.34
            }
        
        try:
            # Tokenize input
            encoded_input = self.tokenizer(
                text,
                return_tensors='pt',
                truncation=True,
                max_length=self.config['max_length'],
                padding=True
            )
            
            # Get model predictions
            with torch.no_grad():
                output = self.model(**encoded_input)
            
            # Get probabilities
            scores = output.logits[0].cpu().numpy()
            scores = softmax(scores)
            
            # Map to labels
            labels = self.config['labels']
            sentiment_scores = {
                labels[i]: float(scores[i]) for i in range(len(labels))
            }
            
            # Get predicted label (highest score)
            predicted_idx = scores.argmax()
            predicted_label = labels[predicted_idx]
            confidence = float(scores[predicted_idx])
            
            return {
                'label': predicted_label,
                'scores': sentiment_scores,
                'confidence': confidence
            }
            
        except Exception as e:
            log_error(f"Error analyzing sentiment: {str(e)}")
            return {
                'label': 'neutral',
                'scores': {'negative': 0.33, 'neutral': 0.34, 'positive': 0.33},
                'confidence': 0.34
            }
    
    def get_polarity(self, text: str) -> float:
        """
        Get sentiment polarity score (for backward compatibility)
        
        Args:
            text: Input text
            
        Returns:
            float: Polarity score from -1 (negative) to 1 (positive)
        """
        result = self.analyze(text)
        scores = result['scores']
        
        # Calculate polarity: positive - negative
        polarity = scores['positive'] - scores['negative']
        return polarity
