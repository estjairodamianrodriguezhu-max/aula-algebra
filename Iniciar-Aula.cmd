@echo off
setlocal
pushd "%~dp0" || exit /b 1
set "AULA_ABRIR=1"
echo Iniciando Aula de Algebra. Deja esta ventana abierta.
echo Cuando arranque el servidor, abre http://localhost:5178 si no se abre automaticamente.
dotnet run --project Aula/Aula.csproj --no-launch-profile -- --urls http://localhost:5178
if errorlevel 1 (
  echo Comprueba que tienes el SDK de .NET 10 y que no hay otra copia en el puerto 5178.
  pause
)
popd
