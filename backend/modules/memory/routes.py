from flask import Blueprint, request, jsonify
from services.memory_service import MemoryService
from utils.logger import log_info, log_error

memory_bp = Blueprint('memory', __name__)
memory_service = MemoryService()

@memory_bp.route('/retrieve', methods=['POST'])
def retrieve_memories():
    """
    Retrieve relevant memories based on query
    
    Request JSON:
        {
            "query": "What did we discuss about AI?",
            "top_k": 5  // optional, default 5
        }
    
    Returns:
        JSON response with relevant memories
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        query = data.get('query', '')
        top_k = data.get('top_k', 5)
        
        if not query:
            return jsonify({'error': 'Query cannot be empty'}), 400
        
        # Retrieve memories
        memories = memory_service.retrieve_memories(query, top_k=top_k)
        
        log_info(f"Memory retrieval: {len(memories)} memories found for query")
        
        return jsonify({
            'status': 'success',
            'query': query,
            'count': len(memories),
            'memories': memories
        }), 200
        
    except Exception as e:
        log_error(f"Error in retrieve_memories: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@memory_bp.route('/train', methods=['POST'])
def train_memory():
    """
    Train the memory system by extracting memories from conversation history
    
    Returns:
        JSON response with training results
    """
    try:
        result = memory_service.train_memory_system()
        
        log_info(f"Memory training completed: {result['memories_stored']} memories stored")
        
        return jsonify(result), 200
        
    except Exception as e:
        log_error(f"Error in train_memory: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@memory_bp.route('/store', methods=['POST'])
def store_memory():
    """
    Manually store a memory
    
    Request JSON:
        {
            "content": "User prefers dark mode",
            "tags": "preference,ui",
            "relevance_score": 0.8
        }
    
    Returns:
        JSON response with stored memory
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        content = data.get('content', '')
        tags = data.get('tags', '')
        relevance_score = data.get('relevance_score', 0.5)
        
        if not content:
            return jsonify({'error': 'Content cannot be empty'}), 400
        
        # Store memory
        memory = memory_service.store_memory(content, tags, relevance_score)
        
        log_info(f"Memory stored: {content[:50]}...")
        
        return jsonify({
            'status': 'success',
            'memory': memory.to_dict()
        }), 201
        
    except Exception as e:
        log_error(f"Error in store_memory: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@memory_bp.route('/all', methods=['GET'])
def get_all_memories():
    """
    Get all stored memories
    
    Query Parameters:
        limit (int): Maximum number of memories (default: 100)
    
    Returns:
        JSON response with all memories
    """
    try:
        limit = request.args.get('limit', default=100, type=int)
        
        if limit > 500:
            limit = 500
        
        memories = memory_service.get_all_memories(limit=limit)
        
        return jsonify({
            'status': 'success',
            'count': len(memories),
            'memories': memories
        }), 200
        
    except Exception as e:
        log_error(f"Error in get_all_memories: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@memory_bp.route('/update/<int:memory_id>', methods=['PUT'])
def update_memory(memory_id):
    """
    Update memory relevance score
    
    Request JSON:
        {
            "relevance_score": 0.9
        }
    
    Returns:
        JSON response with update status
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        new_score = data.get('relevance_score')
        
        if new_score is None:
            return jsonify({'error': 'Relevance score required'}), 400
        
        success = memory_service.update_memory_relevance(memory_id, new_score)
        
        if success:
            log_info(f"Memory {memory_id} updated")
            return jsonify({'status': 'success', 'message': 'Memory updated'}), 200
        else:
            return jsonify({'error': 'Memory not found'}), 404
        
    except Exception as e:
        log_error(f"Error in update_memory: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@memory_bp.route('/all', methods=['DELETE'])
def clear_all_memories():
    """
    Clear all stored memories
    
    Returns:
        JSON response with deletion status
    """
    try:
        num_deleted = memory_service.clear_all_memories()
        
        log_info(f"Cleared all memories: {num_deleted} deleted")
        
        return jsonify({
            'status': 'success',
            'message': f'Successfully deleted {num_deleted} memories',
            'count': num_deleted
        }), 200
        
    except Exception as e:
        log_error(f"Error in clear_all_memories: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500
