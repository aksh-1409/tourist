@echo off
echo ========================================
echo    SafeTour Dashboard Starting...
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js version:
node --version
echo.

REM Check if package.json exists
if not exist package.json (
    echo ERROR: package.json not found
    echo Please make sure you're in the correct directory
    pause
    exit /b 1
)

REM Install dependencies if node_modules doesn't exist
if not exist node_modules (
    echo Installing dependencies...
    npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
    echo.
)

echo Starting SafeTour Dashboard Server...
echo.
echo Dashboard will be available at: http://localhost:3000
echo.
echo Login Credentials:
echo Tourist Department - Username: tourist_admin, Password: admin123
echo Police Department  - Username: police_admin, Password: admin123
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

REM Start the server
npm start

pause