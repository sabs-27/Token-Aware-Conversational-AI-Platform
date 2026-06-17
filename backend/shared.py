from services.chat_service import ChatService

# Singleton instance of ChatService
# This ensures that both the REST API (routes.py) and SocketIO (handlers.py)
# interact with the same state (e.g., selected model).
chat_service = ChatService()
