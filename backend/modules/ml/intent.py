import re

class IntentDetector:
    def __init__(self):
        self.commands = [
            r'turn on', r'turn off', r'set', r'remind', r'create', r'delete', 
            r'update', r'open', r'close', r'play', r'stop', r'start', r'make',
            r'add', r'remove', r'schedule', r'change'
        ]
        self.questions = [
            r'what', r'where', r'when', r'who', r'why', r'how', r'\?',
            r'can', r'could', r'would', r'should', r'is', r'are', r'do', r'does'
        ]
        self.notes = [
            r'remember', r'note', r'save', r'keep', r'store'
        ]
        self.greetings = [
            r'hello', r'hi', r'hey', r'greetings', r'goodbye', r'bye',
            r'thanks', r'thank you'
        ]

    def predict(self, text):
        text = text.lower()
        
        # Check for greetings
        for pattern in self.greetings:
            if re.search(pattern, text):
                return 'greeting'
        
        # Check for commands
        for pattern in self.commands:
            if re.search(pattern, text):
                return 'command'
        
        # Check for questions
        for pattern in self.questions:
            if re.search(pattern, text):
                return 'question'
        
        # Check for notes
        for pattern in self.notes:
            if re.search(pattern, text):
                return 'note'
        
        # Default to other
        return 'other'
    
    def get_confidence(self, text):
        """Return confidence score for the prediction"""
        # Simple confidence based on keyword matches
        text = text.lower()
        matches = 0
        total_keywords = len(self.commands) + len(self.questions) + len(self.notes) + len(self.greetings)
        
        for pattern in self.commands + self.questions + self.notes + self.greetings:
            if re.search(pattern, text):
                matches += 1
        
        return min(0.9, max(0.3, matches / 5))  # Return between 0.3 and 0.9
