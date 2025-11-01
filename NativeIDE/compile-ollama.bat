@echo off
echo Compiling Ollama IDE...

REM Try different compilers
where cl >nul 2>&1 && (
    echo Using MSVC...
    cl /nologo /O2 src\ollama-ide.cpp /Fe:OllamaIDE.exe kernel32.lib user32.lib wininet.lib
    goto :check
)

where gcc >nul 2>&1 && (
    echo Using GCC...
    gcc -O2 src\ollama-ide.cpp -o OllamaIDE.exe -lkernel32 -luser32 -lwininet
    goto :check
)

where g++ >nul 2>&1 && (
    echo Using G++...
    g++ -O2 src\ollama-ide.cpp -o OllamaIDE.exe -lkernel32 -luser32 -lwininet
    goto :check
)

echo No compiler found! Install Visual Studio or MinGW
pause
exit /b 1

:check
if exist OllamaIDE.exe (
    echo SUCCESS: OllamaIDE.exe created!
    start OllamaIDE.exe
) else (
    echo Build failed
)
pause