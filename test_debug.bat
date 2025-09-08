@echo off
echo ========================================
echo    SafeTour Debug Test
echo ========================================
echo.
echo Opening debug test page...
echo.
echo This will help identify the issue with navigation
echo.
echo Instructions:
echo 1. Test basic JavaScript functionality
echo 2. Test navigation between sections
echo 3. Check browser console for errors (F12)
echo.
echo ========================================

start "" "debug_test.html"

echo.
echo Debug test opened in browser!
echo.
echo If the debug test works but main app doesn't:
echo - Check browser console for errors (F12)
echo - Make sure server is running (npm start)
echo - Try hard refresh (Ctrl+Shift+R)
echo.
pause