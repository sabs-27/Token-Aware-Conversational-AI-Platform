import speech_recognition as sr
from utils.logger import log_info, log_error

class SpeechToText:
    def __init__(self):
        self.recognizer = sr.Recognizer()
        self.microphone = None
    
    def listen(self, timeout=5, phrase_time_limit=10):
        """
        Listen to microphone and convert speech to text
        
        Args:
            timeout (int): Seconds to wait for speech to start
            phrase_time_limit (int): Maximum seconds for phrase
            
        Returns:
            dict: Recognition result with text and confidence
        """
        try:
            # Initialize microphone if not already done
            if self.microphone is None:
                self.microphone = sr.Microphone()
            
            with self.microphone as source:
                log_info("Listening for speech...")
                
                # Adjust for ambient noise
                self.recognizer.adjust_for_ambient_noise(source, duration=1)
                
                # Listen for audio
                audio = self.recognizer.listen(
                    source,
                    timeout=timeout,
                    phrase_time_limit=phrase_time_limit
                )
                
                log_info("Processing speech...")
                
                # Recognize speech using Google Speech Recognition
                text = self.recognizer.recognize_google(audio)
                
                log_info(f"Recognized: {text}")
                
                return {
                    'success': True,
                    'text': text,
                    'error': None
                }
                
        except sr.WaitTimeoutError:
            log_error("Listening timed out - no speech detected")
            return {
                'success': False,
                'text': None,
                'error': 'No speech detected within timeout period'
            }
        
        except sr.UnknownValueError:
            log_error("Could not understand audio")
            return {
                'success': False,
                'text': None,
                'error': 'Could not understand the audio'
            }
        
        except sr.RequestError as e:
            log_error(f"Speech recognition service error: {e}")
            return {
                'success': False,
                'text': None,
                'error': f'Speech recognition service error: {str(e)}'
            }
        
        except Exception as e:
            log_error(f"Unexpected error in speech recognition: {e}")
            return {
                'success': False,
                'text': None,
                'error': f'Unexpected error: {str(e)}'
            }
    
    def recognize_from_file(self, audio_file_path):
        """
        Recognize speech from an audio file
        
        Args:
            audio_file_path (str): Path to audio file
            
        Returns:
            dict: Recognition result
        """
        try:
            with sr.AudioFile(audio_file_path) as source:
                audio = self.recognizer.record(source)
                
                text = self.recognizer.recognize_google(audio)
                
                return {
                    'success': True,
                    'text': text,
                    'error': None
                }
                
        except Exception as e:
            log_error(f"Error recognizing from file: {e}")
            return {
                'success': False,
                'text': None,
                'error': str(e)
            }
