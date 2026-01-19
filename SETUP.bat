@echo off
echo ========================================
echo  ORACL Trencher - Setup Helper
echo ========================================
echo.
echo This will help you set up before deploying to GitHub!
echo.
echo STEP 1: Set Your Admin Password
echo ================================
echo.
echo Your current password file is:
echo   app\password-protect.js
echo.
echo You MUST change the password before deploying!
echo.
echo Current line says:
echo   const ADMIN_PASSWORD = 'your-secret-password-here';
echo.
echo Open app\password-protect.js and change this password!
echo.
pause
echo.
echo.
echo STEP 2: Review Security Warnings
echo ==================================
echo.
echo IMPORTANT SECURITY NOTES:
echo   - NEVER put real private keys in this public site
echo   - Password protection is client-side only (not secure for real keys)
echo   - Use this as a monitoring dashboard only
echo   - Keep actual trading keys on your local machine
echo.
pause
echo.
echo.
echo STEP 3: Test Locally First
echo ============================
echo.
echo Before deploying, test locally:
echo   1. Run RUN.bat
echo   2. Try accessing Settings (should ask for password)
echo   3. Make sure everything works
echo.
pause
echo.
echo.
echo STEP 4: Ready to Deploy!
echo =========================
echo.
echo Once you've set your password:
echo.
echo   1. Create GitHub repository
echo   2. Upload ALL these files
echo   3. Enable GitHub Pages in repo settings
echo   4. Your site will be at:
echo      https://YOUR-USERNAME.github.io/REPO-NAME/
echo.
echo See GITHUB_DEPLOYMENT.md for detailed instructions!
echo.
pause
echo.
echo ========================================
echo  Setup complete! Ready to deploy.
echo ========================================
pause
