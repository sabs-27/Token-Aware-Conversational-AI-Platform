import pyttsx3
from utils.logger import log_info, log_error

class TextToSpeech:
    def __init__(self):
        try:
            self.engine = pyttsx3.init()
            self._configure_engine()
        except Exception as e:
            log_error(f"Failed to initialize TTS engine: {e}")
            self.engine = None
    
    def _configure_engine(self):
        """Configure TTS engine settings"""
        if self.engine:
            # Set properties
            self.engine.setProperty('rate', 150)  # Speed of speech
            self.engine.setProperty('volume', 0.9)  # Volume (0.0 to 1.0)
            
            # Get available voices
            voices = self.engine.getProperty('voices')
            if voices:
                # Use first available voice (can be customized)
                self.engine.setProperty('voice', voices[0].id)
    
    def speak(self, text, save_to_file=None):
        """
        Convert text to speech
        
        Args:
            text (str): Text to speak
            save_to_file (str): Optional path to save audio file
            
        Returns:
            dict: Result of speech synthesis
        """
        if not self.engine:
            return {
                'success': False,
                'error': 'TTS engine not initialized'
            }
        
        try:
            if not text:
                return {
                    'success': False,
                    'error': 'Text cannot be empty'
                }
            
            log_info(f"Speaking: {text[:50]}...")
            
            if save_to_file:
                # Save to file
                self.engine.save_to_file(text, save_to_file)
                self.engine.runAndWait()
                
                return {
                    'success': True,
                    'text': text,
                    'file': save_to_file,
                    'error': None
                }
            else:
                # Speak directly
                self.engine.say(text)
                self.engine.runAndWait()
                
                return {
                    'success': True,
                    'text': text,
                    'error': None
                }
                
        except Exception as e:
            log_error(f"Error in text-to-speech: {e}")
            return {
                'success': False,
                'error': str(e)
            }
    
    def set_voice(self, voice_index=0):
        """
        Set voice by index
        
        Args:
            voice_index (int): Index of voice to use
            
        Returns:
            bool: Success status
        """
        if not self.engine:
            return False
        
        try:
            voices = self.engine.getProperty('voices')
            if voices and 0 <= voice_index < len(voices):
                self.engine.setProperty('voice', voices[voice_index].id)
                return True
            return False
        except Exception as e:
            log_error(f"Error setting voice: {e}")
            return False
    
    def set_rate(self, rate):
        """
        Set speech rate
        
        Args:
            rate (int): Speech rate (words per minute)
            
        Returns:
            bool: Success status
        """
        if not self.engine:
            return False
        
        try:
            self.engine.setProperty('rate', rate)
            return True
        except Exception as e:
            log_error(f"Error setting rate: {e}")
            return False
    
    def set_volume(self, volume):
        """
        Set speech volume
        
        Args:
            volume (float): Volume level (0.0 to 1.0)
            
        Returns:
            bool: Success status
        """
        if not self.engine:
            return False
        
        try:
            self.engine.setProperty('volume', max(0.0, min(1.0, volume)))
            return True
        except Exception as e:
            log_error(f"Error setting volume: {e}")
            return False
    
    def get_available_voices(self):
        """
        Get list of available voices
        
        Returns:
            list: Available voices
        """
        if not self.engine:
            return []
        
        try:
            voices = self.engine.getProperty('voices')
            return [
                {
                    'id': voice.id,
                    'name': voice.name,
                    'languages': voice.languages
                }
                for voice in voices
            ]
        except Exception as e:
            log_error(f"Error getting voices: {e}")
            return []
