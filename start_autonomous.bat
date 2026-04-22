@echo off
echo ===================================================
echo   PROSPECT OS ELITE - AUTONOMOUS SYSTEM STARTING
echo ===================================================
echo.

echo [1/3] Demarrage de Redis (requis pour BullMQ)...
docker run --name redis-prospectos -p 6379:6379 -d redis:alpine 2>nul || docker start redis-prospectos 2>nul
if %errorlevel% neq 0 (
    echo [ATTENTION] Redis n'a pas pu etre demarre via Docker. Assurez-vous qu'il tourne manuellement sur le port 6379.
)

echo [2/3] Installation des dependances et demarrage du Backend...
start cmd /k "cd backend && npm install && npm run start:dev"

echo [3/3] Demarrage du Dashboard Frontend...
start cmd /k "cd frontend && npm install && npm run dev"

echo.
echo ===================================================
echo   SYSTEME AGI ACTIF. 
echo   Deposez vos fichiers JSON dans backend/imports/
echo   Accedez au Dashboard: http://localhost:3000
echo ===================================================
pause
