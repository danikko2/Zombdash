@echo off
rem Zombdash map editor: double-click to play the game from this folder and edit, publish and push the official maps.
rem (tools/dev.js; the guide is docs/MAP-PUBLISHING.md). Close this window to stop it.
title Zombdash map editor
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS version from https://nodejs.org , then double-click this again.
  pause
  exit /b 1
)
node tools\dev.js --open
pause
