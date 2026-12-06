@echo off
echo ===================================================
echo Pushing Fasal AI to GitHub (arghajyotimalakar/fasal-ai)
echo ===================================================
"C:\Users\Administrator\.gemini\antigravity\scratch\mingit\cmd\git.exe" -c http.sslBackend=openssl -c "http.sslCAInfo=C:/Users/Administrator/.gemini/antigravity/scratch/mingit/mingw64/etc/ssl/certs/ca-bundle.crt" push -u origin main
echo ===================================================
pause
