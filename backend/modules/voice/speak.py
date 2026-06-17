import pyttsx3

class TextToSpeech:
    def __init__(self):
        self.engine = pyttsx3.init()
        # Set properties
        self.engine.setProperty('rate', 150)  # Speed of speech
        self.engine.setProperty('volume', 0.9)  # Volume (0.0 to 1.0)

    def speak(self, text):
        """
        Convert text to speech
        """
        try:
            self.engine.say(text)
            self.engine.runAndWait()
            return {"success": True, "message": "Speech completed"}
        except Exception as e:
            return {"success": False, "error": str(e)}

    def set_voice(self, voice_index=0):
        """
        Set voice (0 for male, 1 for female typically)
        """
        voices = self.engine.getProperty('voices')
        if voice_index < len(voices):
            self.engine.setProperty('voice', voices[voice_index].id)
