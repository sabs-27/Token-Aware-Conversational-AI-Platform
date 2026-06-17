from modules.ml.intent import IntentDetector
from modules.ml.sentiment import SentimentAnalyzer
from modules.ml.summarizer import TextSummarizer

class MLService:
    def __init__(self):
        self.intent_detector = IntentDetector()
        self.sentiment_analyzer = SentimentAnalyzer()
        self.summarizer = TextSummarizer()
    
    def detect_intent(self, text):
        """
        Detect the intent of a text message
        
        Args:
            text (str): Input text
            
        Returns:
            dict: Intent classification result
        """
        intent = self.intent_detector.predict(text)
        confidence = self.intent_detector.get_confidence(text)
        
        return {
            'intent': intent,
            'confidence': confidence,
            'text': text
        }
    
    def analyze_sentiment(self, text):
        """
        Analyze sentiment of text
        
        Args:
            text (str): Input text
            
        Returns:
            dict: Sentiment analysis result
        """
        # Analyzer returns dict with 'label' and 'confidence'
        result = self.sentiment_analyzer.analyze(text)
        
        return {
            'sentiment': result['label'],
            'score': result['confidence'],
            'text': text
        }
    
    def summarize_text(self, text, max_sentences=3):
        """
        Summarize text content
        
        Args:
            text (str): Input text to summarize
            max_sentences (int): Maximum sentences in summary
            
        Returns:
            dict: Summarization result
        """
        summary = self.summarizer.summarize(text, num_sentences=max_sentences)
        
        return {
            'original_text': text,
            'summary': summary,
            'compression_ratio': len(summary) / len(text) if text else 0
        }
    
    def analyze_conversation(self, messages):
        """
        Analyze a conversation thread
        
        Args:
            messages (list): List of message strings
            
        Returns:
            dict: Comprehensive analysis
        """
        if not messages:
            return {
                'error': 'No messages provided'
            }
        
        # Combine messages
        combined_text = ' '.join(messages)
        
        # Perform analysis
        intent = self.detect_intent(combined_text)
        sentiment = self.analyze_sentiment(combined_text)
        summary = self.summarize_text(combined_text)
        
        return {
            'intent': intent,
            'sentiment': sentiment,
            'summary': summary,
            'message_count': len(messages)
        }
    
    def batch_analyze(self, texts):
        """
        Perform batch analysis on multiple texts
        
        Args:
            texts (list): List of text strings
            
        Returns:
            list: Analysis results for each text
        """
        results = []
        
        for text in texts:
            result = {
                'text': text,
                'intent': self.detect_intent(text),
                'sentiment': self.analyze_sentiment(text)
            }
            results.append(result)
        
        return results
