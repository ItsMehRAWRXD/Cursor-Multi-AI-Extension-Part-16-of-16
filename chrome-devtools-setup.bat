@echo off
echo ===============================================
echo 🔧 Chrome DevTools MCP Setup
echo Browser IDE Debugging & Automation
echo ===============================================

REM Install Chrome DevTools MCP
echo [INSTALL] Installing chrome-devtools-mcp...
npm install -g chrome-devtools-mcp

REM Create MCP config
echo [CONFIG] Creating MCP configuration...
mkdir .mcp 2>nul
echo { > .mcp\config.json
echo   "mcpServers": { >> .mcp\config.json
echo     "chrome-devtools": { >> .mcp\config.json
echo       "command": "npx", >> .mcp\config.json
echo       "args": ["chrome-devtools-mcp"] >> .mcp\config.json
echo     } >> .mcp\config.json
echo   } >> .mcp\config.json
echo } >> .mcp\config.json

echo [SUCCESS] Chrome DevTools MCP installed!
echo.
echo Usage:
echo   1. Start Chrome with debugging: chrome --remote-debugging-port=9222
echo   2. Run MCP server: npx chrome-devtools-mcp
echo   3. Connect your AI assistant to debug browser IDEs
echo.
pause