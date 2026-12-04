@echo off
echo ================================================
echo   Starting VisionSpeak AI (100%% Offline Mode)
echo ================================================
start cmd /k "python -m visionspeak.api.app"
cd frontend
npm run dev
