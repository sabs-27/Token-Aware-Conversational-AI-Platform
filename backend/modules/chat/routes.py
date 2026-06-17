from flask import Blueprint, request, jsonify
from shared import chat_service
from utils.helpers import validate_message, clean_text
from utils.logger import log_info, log_error

chat_bp = Blueprint('chat', __name__)


@chat_bp.route('/send', methods=['POST'])
def send_message():
    """
    Send a chat message
    
    Request JSON:
        {
            "message": "Hello, AI!",
            "user_id": 1  // optional
        }
    
    Returns:
        JSON response with message data and AI response
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        message = data.get('message', '')
        user_id = data.get('user_id')
        
        # Validate message
        is_valid, error_msg = validate_message(message)
        if not is_valid:
            return jsonify({'error': error_msg}), 400
        
        # Clean message
        message = clean_text(message)
        
        # Process user message
        user_msg_data = chat_service.process_user_message(message, user_id)
        
        # Get recent context
        context = chat_service.get_recent_context(limit=5)
        
        # Generate AI response
        ai_response = chat_service.generate_response(message, context)
        
        # Save AI response
        ai_msg = chat_service.save_message(ai_response, role='assistant', user_id=user_id)
        
        log_info(f"Message sent: {message[:50]}...")
        
        return jsonify({
            'status': 'success',
            'user_message': user_msg_data,
            'ai_response': {
                'id': ai_msg.id,
                'message': ai_response,
                'timestamp': ai_msg.timestamp.isoformat()
            }
        }), 200
        
    except Exception as e:
        log_error(f"Error in send_message: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@chat_bp.route('/history', methods=['GET'])
def get_history():
    """
    Get chat history
    
    Query Parameters:
        user_id (int): Optional user ID filter
        limit (int): Maximum number of messages (default: 50)
    
    Returns:
        JSON response with chat history
    """
    try:
        user_id = request.args.get('user_id', type=int)
        limit = request.args.get('limit', default=50, type=int)
        
        # Limit maximum
        if limit > 200:
            limit = 200
        
        history = chat_service.get_chat_history(user_id=user_id, limit=limit)
        
        return jsonify({
            'status': 'success',
            'count': len(history),
            'messages': history
        }), 200
        
    except Exception as e:
        log_error(f"Error in get_history: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@chat_bp.route('/context', methods=['GET'])
def get_context():
    """
    Get recent conversation context
    
    Query Parameters:
        limit (int): Number of recent messages (default: 10)
    
    Returns:
        JSON response with recent context
    """
    try:
        limit = request.args.get('limit', default=10, type=int)
        
        if limit > 50:
            limit = 50
        
        context = chat_service.get_recent_context(limit=limit)
        
        return jsonify({
            'status': 'success',
            'count': len(context),
            'context': context
        }), 200
        
    except Exception as e:
        log_error(f"Error in get_context: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@chat_bp.route('/history', methods=['DELETE'])
def clear_history():
    """
    Clear all chat history
    
    Returns:
        JSON response with deletion status
    """
    try:
        num_deleted = chat_service.clear_chat_history()
        
        log_info(f"Cleared chat history: {num_deleted} messages deleted")
        
        return jsonify({
            'status': 'success',
            'message': f'Successfully deleted {num_deleted} messages',
            'count': num_deleted
        }), 200
        
    except Exception as e:
        log_error(f"Error in clear_history: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@chat_bp.route('/model', methods=['GET'])
def get_model():
    """
    Get the currently selected AI model
    
    Returns:
        JSON response with current model name
    """
    try:
        current_model = chat_service.get_model()
        
        return jsonify({
            'status': 'success',
            'model': current_model
        }), 200
        
    except Exception as e:
        log_error(f"Error in get_model: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@chat_bp.route('/model', methods=['POST'])
def set_model():
    """
    Set the active AI model
    
    Request JSON:
        {
            "model": "phi3" or "gemini"
        }
    
    Returns:
        JSON response with status
    """
    try:
        data = request.get_json()
        
        if not data or 'model' not in data:
            return jsonify({'error': 'No model specified'}), 400
        
        model_name = data.get('model')
        
        if chat_service.set_model(model_name):
            log_info(f"Model switched to: {model_name}")
            return jsonify({
                'status': 'success',
                'model': model_name,
                'message': f'Switched to {model_name} model'
            }), 200
        else:
            return jsonify({'error': 'Invalid model name. Use "phi3" or "gemini"'}), 400
        
    except Exception as e:
        log_error(f"Error in set_model: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500
