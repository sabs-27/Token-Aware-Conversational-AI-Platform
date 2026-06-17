from flask import Blueprint, request, jsonify
from modules.voice.stt import SpeechToText
from modules.voice.tts import TextToSpeech
from utils.logger import log_info, log_error
import os

voice_bp = Blueprint('voice', __name__)
stt = SpeechToText()
tts = TextToSpeech()

@voice_bp.route('/listen', methods=['POST'])
def listen():
    """
    Listen to microphone and convert speech to text
    
    Request JSON:
        {
            "timeout": 5,  // optional
            "phrase_time_limit": 10  // optional
        }
    
    Returns:
        JSON response with recognized text
    """
    try:
        data = request.get_json() or {}
        
        timeout = data.get('timeout', 5)
        phrase_time_limit = data.get('phrase_time_limit', 10)
        
        result = stt.listen(timeout=timeout, phrase_time_limit=phrase_time_limit)
        
        if result['success']:
            log_info(f"Speech recognized: {result['text']}")
            return jsonify({
                'status': 'success',
                'text': result['text']
            }), 200
        else:
            return jsonify({
                'status': 'error',
                'error': result['error']
            }), 400
        
    except Exception as e:
        log_error(f"Error in listen endpoint: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@voice_bp.route('/speak', methods=['POST'])
def speak():
    """
    Convert text to speech
    
    Request JSON:
        {
            "text": "Hello, how can I help you?",
            "save_to_file": "output.mp3"  // optional
        }
    
    Returns:
        JSON response with speech synthesis result
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        text = data.get('text', '')
        save_to_file = data.get('save_to_file')
        
        if not text:
            return jsonify({'error': 'Text cannot be empty'}), 400
        
        result = tts.speak(text, save_to_file=save_to_file)
        
        if result['success']:
            log_info(f"Text spoken: {text[:50]}...")
            response_data = {
                'status': 'success',
                'text': text
            }
            if save_to_file:
                response_data['file'] = save_to_file
            
            return jsonify(response_data), 200
        else:
            return jsonify({
                'status': 'error',
                'error': result['error']
            }), 400
        
    except Exception as e:
        log_error(f"Error in speak endpoint: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@voice_bp.route('/voices', methods=['GET'])
def get_voices():
    """
    Get available TTS voices
    
    Returns:
        JSON response with available voices
    """
    try:
        voices = tts.get_available_voices()
        
        return jsonify({
            'status': 'success',
            'count': len(voices),
            'voices': voices
        }), 200
        
    except Exception as e:
        log_error(f"Error in get_voices: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@voice_bp.route('/configure', methods=['POST'])
def configure_voice():
    """
    Configure TTS settings
    
    Request JSON:
        {
            "voice_index": 0,  // optional
            "rate": 150,  // optional
            "volume": 0.9  // optional
        }
    
    Returns:
        JSON response with configuration result
    """
    try:
        data = request.get_json() or {}
        
        results = {}
        
        if 'voice_index' in data:
            results['voice_set'] = tts.set_voice(data['voice_index'])
        
        if 'rate' in data:
            results['rate_set'] = tts.set_rate(data['rate'])
        
        if 'volume' in data:
            results['volume_set'] = tts.set_volume(data['volume'])
        
        return jsonify({
            'status': 'success',
            'results': results
        }), 200
        
    except Exception as e:
        log_error(f"Error in configure_voice: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@voice_bp.route('/recognize_file', methods=['POST'])
def recognize_file():
    """
    Recognize speech from uploaded audio file
    
    Request: multipart/form-data with audio file
    
    Returns:
        JSON response with recognized text
    """
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Save temporarily
        temp_path = os.path.join('temp', file.filename)
        os.makedirs('temp', exist_ok=True)
        file.save(temp_path)
        
        # Recognize
        result = stt.recognize_from_file(temp_path)
        
        # Clean up
        os.remove(temp_path)
        
        if result['success']:
            return jsonify({
                'status': 'success',
                'text': result['text']
            }), 200
        else:
            return jsonify({
                'status': 'error',
                'error': result['error']
            }), 400
        
    except Exception as e:
        log_error(f"Error in recognize_file: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500
