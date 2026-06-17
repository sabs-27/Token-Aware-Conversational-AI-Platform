from modules.memory.retriever import MemoryRetriever

class ReasoningEngine:
    def __init__(self):
        self.retriever = MemoryRetriever()

    def infer_context(self, query):
        # Retrieve relevant past chats and memories
        relevant_chats = self.retriever.retrieve_relevant_chat(query)
        relevant_memories = self.retriever.retrieve_relevant_memory(query)
        
        context = "Context from past conversations:\n"
        for chat in relevant_chats:
            context += f"- {chat.role}: {chat.message}\n"
            
        context += "\nContext from reasoning memory:\n"
        for mem in relevant_memories:
            context += f"- {mem.content}\n"
            
        return context

    def generate_response_logic(self, query, context, intent):
        # Simple rule-based reasoning for now
        if intent == 'question':
            return f"Based on my memory, here is what I found: {context}"
        elif intent == 'command':
            return "I will execute that command."
        else:
            return "I noted that down."
