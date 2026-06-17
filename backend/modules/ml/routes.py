from flask import Blueprint, request, jsonify
from services.ml_service import MLService
from utils.logger import log_info, log_error

ml_bp = Blueprint('ml', __name__)
ml_service = MLService()

@ml_bp.route('/intent', methods=['POST'])
def detect_intent():
    """
    Detect intent of text
    
    Request JSON:
        {
            "text": "Set a reminder for tomorrow"
        }
    
    Returns:
        JSON response with intent classification
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        text = data.get('text', '')
        
        if not text:
            return jsonify({'error': 'Text cannot be empty'}), 400
        
        result = ml_service.detect_intent(text)
        
        log_info(f"Intent detection: {result['intent']}")
        
        return jsonify({
            'status': 'success',
            'result': result
        }), 200
        
    except Exception as e:
        log_error(f"Error in detect_intent: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@ml_bp.route('/sentiment', methods=['POST'])
def analyze_sentiment():
    """
    Analyze sentiment of text
    
    Request JSON:
        {
            "text": "I love this application!"
        }
    
    Returns:
        JSON response with sentiment analysis
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        text = data.get('text', '')
        
        if not text:
            return jsonify({'error': 'Text cannot be empty'}), 400
        
        result = ml_service.analyze_sentiment(text)
        
        log_info(f"Sentiment analysis: {result['sentiment']}")
        
        return jsonify({
            'status': 'success',
            'result': result
        }), 200
        
    except Exception as e:
        log_error(f"Error in analyze_sentiment: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@ml_bp.route('/summarize', methods=['POST'])
def summarize_text():
    """
    Summarize text content
    
    Request JSON:
        {
            "text": "Long text to summarize...",
            "max_sentences": 3
        }
    
    Returns:
        JSON response with summary
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        text = data.get('text', '')
        max_sentences = data.get('max_sentences', 3)
        
        if not text:
            return jsonify({'error': 'Text cannot be empty'}), 400
        
        result = ml_service.summarize_text(text, max_sentences)
        
        log_info(f"Text summarization completed")
        
        return jsonify({
            'status': 'success',
            'result': result
        }), 200
        
    except Exception as e:
        log_error(f"Error in summarize_text: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@ml_bp.route('/analyze', methods=['POST'])
def analyze_conversation():
    """
    Comprehensive analysis of conversation
    
    Request JSON:
        {
            "messages": ["Hello", "How are you?", "I'm doing great!"]
        }
    
    Returns:
        JSON response with comprehensive analysis
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        messages = data.get('messages', [])
        
        if not messages:
            return jsonify({'error': 'Messages cannot be empty'}), 400
        
        result = ml_service.analyze_conversation(messages)
        
        log_info(f"Conversation analysis completed for {len(messages)} messages")
        
        return jsonify({
            'status': 'success',
            'result': result
        }), 200
        
    except Exception as e:
        log_error(f"Error in analyze_conversation: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@ml_bp.route('/batch', methods=['POST'])
def batch_analyze():
    """
    Batch analysis of multiple texts
    
    Request JSON:
        {
            "texts": ["Text 1", "Text 2", "Text 3"]
        }
    
    Returns:
        JSON response with batch analysis results
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        texts = data.get('texts', [])
        
        if not texts:
            return jsonify({'error': 'Texts cannot be empty'}), 400
        
        results = ml_service.batch_analyze(texts)
        
        log_info(f"Batch analysis completed for {len(texts)} texts")
        
        return jsonify({
            'status': 'success',
            'count': len(results),
            'results': results
        }), 200
        
    except Exception as e:
        log_error(f"Error in batch_analyze: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500
