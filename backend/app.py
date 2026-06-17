from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv

# Load environment variables FIRST
load_dotenv()

from services.ai_service import AIService
from services.memory_extraction_service import MemoryExtractionService
from services.embedding_service import EmbeddingService

app = Flask(__name__)
CORS(app)

PORT = int(os.getenv('PORT', 5000))

# Initialize Services
ai_service = AIService()
memory_service = MemoryExtractionService()
embedding_service = EmbeddingService()

# --- HELPER FUNCTIONS ---
def send_success(data={}):
    return jsonify({
        "success": True,
        "data": {**data, "version": "1.0"},
        "error": None,
        "code": None
    }), 200

def send_error(message, code="SERVER_ERROR", status=500):
    return jsonify({
        "success": False,
        "data": None,
        "error": message,
        "code": code,
        "version": "1.0"
    }), status

# --- ROUTES ---

@app.route('/health', methods=['GET'])
def health_check():
    return send_success({"status": "ok", "model": "phi3"})

@app.route('/generate', methods=['POST'])
def generate_response():
    try:
        data = request.json
        if not data:
            return send_error("Missing request body", "VALIDATION_ERROR", 400)
            
        prompt = data.get('prompt')
        model = data.get('model', 'phi3')
        context = data.get('context', []) # Expecting list of dicts or string
        memories = data.get('memories', [])
        
        if not prompt:
            return send_error("Prompt is required", "VALIDATION_ERROR", 400)

        # Prepare messages format for AIService
        # If context is a string, wrap it. If list, use as is.
        messages = []
        if isinstance(context, list):
            messages = context
        
        # Add current user message
        messages.append({"role": "user", "text": prompt})

        # Generate real response
        result = ai_service.generate(
            messages=messages,
            memories=memories,
            model=model
        )
        
        if isinstance(result, dict):
            return send_success({
                "response": result['response'],
                "intent": result['intent'],
                "sentiment": result['sentiment']
            })
        else:
            return send_success({"response": result})

    except Exception as e:
        print(f"Generation Error: {str(e)}")
        return send_error(str(e))

@app.route('/extract-memory', methods=['POST'])
def extract_memory():
    try:
        data = request.json
        text = data.get('text')
        
        if not text:
            return send_error("Text is required", "VALIDATION_ERROR", 400)

        # Extract real memory candidates
        # Wrap text in a message structure as expected by service
        messages = [{"role": "user", "text": text}]
        facts = memory_service.extract_from_messages(messages)
            
        return send_success({"facts": facts})

    except Exception as e:
        print(f"Extraction Error: {str(e)}")
        return send_error(str(e))

@app.route('/embed', methods=['POST'])
def generate_embedding():
    try:
        data = request.json
        text = data.get('text')
        
        if not text:
            return send_error("Text is required", "VALIDATION_ERROR", 400)
            
        embedding = embedding_service.generate_embedding(text)
        
        if embedding is None:
            return send_error("Failed to generate embedding", "EMBEDDING_ERROR", 500)
            
        return send_success({'embedding': embedding, 'dimension': 384})
    except Exception as e:
        print(f"Embedding Error: {str(e)}")
        return send_error(str(e))

@app.route('/similarity', methods=['POST'])
def compute_similarity():
    try:
        data = request.json
        emb1 = data.get('embedding1')
        emb2 = data.get('embedding2')
        
        if not emb1 or not emb2:
            return send_error("Two embeddings required", "VALIDATION_ERROR", 400)
            
        similarity = embedding_service.compute_similarity(emb1, emb2)
        return send_success({'similarity': similarity})
    except Exception as e:
        print(f"Similarity Error: {str(e)}")
        return send_error(str(e))

if __name__ == '__main__':
    print(f"🚀 Python AI Service running on http://localhost:{PORT}")
    app.run(host='0.0.0.0', port=PORT, debug=True)

