import speech_recognition as sr

class SpeechListener:
    def __init__(self):
        self.recognizer = sr.Recognizer()

    def listen(self, timeout=5):
        """
        Listen to microphone and convert speech to text
        """
        try:
            with sr.Microphone() as source:
                # Adjust for ambient noise
                self.recognizer.adjust_for_ambient_noise(source, duration=0.5)
                print("Listening...")
                audio = self.recognizer.listen(source, timeout=timeout)
                
                # Use Google Speech Recognition
                text = self.recognizer.recognize_google(audio)
                return {"success": True, "text": text}
        except sr.WaitTimeoutError:
            return {"success": False, "error": "Listening timed out"}
        except sr.UnknownValueError:
            return {"success": False, "error": "Could not understand audio"}
        except sr.RequestError as e:
            return {"success": False, "error": f"Could not request results; {e}"}
        except Exception as e:
            return {"success": False, "error": str(e)}
