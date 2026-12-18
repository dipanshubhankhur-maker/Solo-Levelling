@echo off
cd /d "C:\Users\GC\.gemini\antigravity\scratch\solo-leveling-system"
start "" /B node server.js
timeout /t 2 /nobreak >nul
start "" msedge --app=http://localhost:4173 2>nul || start "" chrome --app=http://localhost:4173 2>nul || start "" http://localhost:4173
