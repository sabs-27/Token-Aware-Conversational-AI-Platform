from database.models import db, ChatHistory, ReasoningMemory

class MemoryRecorder:
    def save_chat(self, user_id, role, message, intent=None, sentiment=None):
        chat_entry = ChatHistory(
            user_id=user_id,
            role=role,
            message=message,
            intent=intent,
            sentiment=sentiment
        )
        db.session.add(chat_entry)
        db.session.commit()
        return chat_entry

    def save_reasoning(self, content, tags=None, relevance_score=0.0):
        memory_entry = ReasoningMemory(
            content=content,
            tags=tags,
            relevance_score=relevance_score
        )
        db.session.add(memory_entry)
        db.session.commit()
        return memory_entry
