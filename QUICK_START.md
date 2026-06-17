# 🚀 Quick Start Guide

## First Time Setup (After Computer Restart)

### Option 1: Automatic (Recommended)
1. Double-click `start_app.bat`
2. Click "Yes" when asked for Admin (to start MongoDB)
3. Wait 20 seconds for all services to load
4. Browser will open automatically

### Option 2: Manual
If automatic doesn't work:
1. Run `START_MONGODB.bat` (click Yes for Admin)
2. Run `start_app.bat`

## What Gets Started
- **MongoDB** (Database) - Port 27017
- **Python AI** (ML Models) - Port 5000  
- **Node.js API** (Auth & Chat) - Port 5001
- **React Frontend** (UI) - Port 3000

## Common Issues

### "AI Service Unavailable"
**Cause:** Python service crashed (out of memory)
**Fix:** 
1. Close all command windows
2. Run `start_app.bat` again
3. If still fails, run `FIX_MEMORY.bat` and restart computer

### "Login Stuck on 'Signing in...'"
**Cause:** MongoDB not running
**Fix:** Run `START_MONGODB.bat` then `start_app.bat`

### Slow Performance
**Cause:** Multiple duplicate processes running
**Fix:**
1. Close all command windows
2. Open Task Manager (Ctrl+Shift+Esc)
3. End all `python.exe` and `node.exe` processes
4. Run `start_app.bat` again

## Stopping the App
Close all the black command windows that opened, or press Ctrl+C in each one.

## Login Credentials
- Username: `sabs`
- Password: `sabs`

(Or create a new account via Register)
