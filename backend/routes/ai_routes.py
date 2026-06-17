from flask import Blueprint, request, jsonify
from services.ai_service import AIService
from services.memory_extraction_service import MemoryExtractionService
from utils.logger import log_info, log_error

ai_bp = Blueprint('ai', __name__)
ai_service = AIService()
memory_service = MemoryExtractionService()

@ai_bp.route('/generate', methods=['POST'])
def generate_response():
    """
    Generate AI response (AI-only, no database access)
    
    Request JSON:
        {
            "userId": "user_id",
            "messages": [{"role": "user", "text": "Hello"}],
            "memories": [{"fact": "User likes pizza", "importanceScore": 0.8}],
            "model": "phi3" or "gemini"
        }
    
    Returns:
        {
            "response": "AI generated response",
            "memoryCandidates": [
                {"fact": "...", "importanceScore": 0.7, "tags": ["preference"]}
            ]
        }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        user_id = data.get('userId')
        messages = data.get('messages', [])
        memories = data.get('memories', [])
        model = data.get('model', 'phi3')
        
        if not messages:
            return jsonify({'error': 'Messages are required'}), 400
        
        # Generate AI response
        response = ai_service.generate(
            messages=messages,
            memories=memories,
            model=model
        )
        
        # Extract memory candidates from conversation
        memory_candidates = memory_service.extract_from_messages(messages)
        
        log_info(f"Generated response for user {user_id} using {model}")
        
        return jsonify({
            'status': 'success',
            'response': response,
            'memoryCandidates': memory_candidates
        }), 200
        
    except Exception as e:
        log_error(f"Error in generate_response: {str(e)}")
        return jsonify({'error': 'Failed to generate response', 'details': str(e)}), 500


@ai_bp.route('/extract-memories', methods=['POST'])
def extract_memories():
    """
    Extract memory candidates from conversation messages
    
    Request JSON:
        {
            "messages": [{"role": "user", "text": "My name is John"}]
        }
    
    Returns:
        {
            "memoryCandidates": [
                {"fact": "User's name is John", "importanceScore": 0.8, "tags": ["profile"]}
            ]
        }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        messages = data.get('messages', [])
        
        if not messages:
            return jsonify({'error': 'Messages are required'}), 400
        
        # Extract memory candidates
        memory_candidates = memory_service.extract_from_messages(messages)
        
        log_info(f"Extracted {len(memory_candidates)} memory candidates")
        
        return jsonify({
            'status': 'success',
            'memoryCandidates': memory_candidates
        }), 200
        
    except Exception as e:
        log_error(f"Error in extract_memories: {str(e)}")
        return jsonify({'error': 'Failed to extract memories', 'details': str(e)}), 500
