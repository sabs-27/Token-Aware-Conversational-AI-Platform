import logging
from logging.handlers import RotatingFileHandler
from datetime import datetime
import os

# Create logs directory if it doesn't exist
log_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'logs')
os.makedirs(log_dir, exist_ok=True)

def setup_logger(name='ai_assistant', log_file='app.log', level=logging.INFO):
    """
    Setup application logger
    
    Args:
        name (str): Logger name
        log_file (str): Log file name
        level: Logging level
        
    Returns:
        Logger: Configured logger instance
    """
    logger = logging.getLogger(name)
    logger.setLevel(level)
    
    # Avoid duplicate handlers
    if logger.handlers:
        return logger
    
    # File handler with rotation
    log_path = os.path.join(log_dir, log_file)
    file_handler = RotatingFileHandler(
        log_path,
        maxBytes=10*1024*1024,  # 10MB
        backupCount=5
    )
    file_handler.setLevel(level)
    
    # Console handler
    console_handler = logging.StreamHandler()
    console_handler.setLevel(level)
    
    # Formatter
    formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        datefmt='%Y-%m-%d %H:%M:%S'
    )
    
    file_handler.setFormatter(formatter)
    console_handler.setFormatter(formatter)
    
    logger.addHandler(file_handler)
    logger.addHandler(console_handler)
    
    return logger

# Create default logger
logger = setup_logger()

def log_info(message):
    """Log info message"""
    logger.info(message)

def log_warning(message):
    """Log warning message"""
    logger.warning(message)

def log_error(message):
    """Log error message"""
    logger.error(message)

def log_debug(message):
    """Log debug message"""
    logger.debug(message)
