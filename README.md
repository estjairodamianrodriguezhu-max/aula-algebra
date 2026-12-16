# Aula de Álgebra

[**Abrir Aula de Álgebra en línea**](https://aula-algebra-jairo.zestyskunk2048.chatgpt.site)

Aplicación en C# y .NET 10 para estudiar sistemas lineales 4×4 y 5×5. El enlace público usa Blazor WebAssembly y realiza los cálculos en el navegador. La solución de Visual Studio sigue utilizando Blazor de servidor en tu equipo.

Para generar la versión estática, ejecuta `dotnet publish Web -c Release` desde la raíz y publica el contenido de `Web/bin/Release/net10.0/publish/wwwroot` en un servidor compatible con WebAssembly. El proyecto Web reutiliza el código de Aula. Los cambios en GitHub requieren una nueva publicación para aparecer en Sites.

![Resolver sistemas en Aula de Álgebra](docs/aula.png)

[Ver el tema oscuro](docs/nocturno.png) · El botón de la esquina superior derecha cambia el tema y guarda la preferencia en este navegador.

## Visual Studio Insiders en Windows

1. En Visual Studio Installer, instala **Desarrollo de ASP.NET y web** y el SDK de .NET 10. Usa Visual Studio 2026 Insiders o posterior compatible.
2. En **Git → Clonar repositorio**, pega `https://github.com/estjairodamianrodriguezhu-max/aula-algebra.git`. Si ya lo clonaste, guarda tus cambios y usa **Git → Pull**.
3. Abre **AulaAlgebra.sln** en la raíz. Si la barra verde dice «Seleccionar elemento de inicio», haz clic derecho sobre el proyecto **Aula** y elige **Establecer como proyecto de inicio**.
4. Selecciona el perfil **Aula** y pulsa F5. Se abrirá http://localhost:5178 en el navegador. Mantén la aplicación en ejecución. Para detenerla usa Mayús + F5.

Si Visual Studio muestra «Browser refresh server config provider must be exported», detén la depuración y haz doble clic en **Iniciar-Aula.cmd** desde el Explorador de archivos. Mantén la consola abierta. Esta ruta evita el depurador de Visual Studio. Para detener el servidor pulsa Ctrl + C.

Desde una terminal en la raíz puedes usar `dotnet run --project Aula/Aula.csproj --no-launch-profile -- --urls http://localhost:5178` y abrir http://localhost:5178 manualmente. La primera restauración puede requerir internet. El perfil Aula desactiva la recarga en caliente. Reinicia la aplicación para ver cambios en el código.

## Resolver

Prueba el ejemplo del cuaderno con Gauss-Jordan. Usa Siguiente, Atrás o el selector de pasos. El resultado esperado es (−5/2, 37, −12, −3). Al cambiar de método se conserva tu ejercicio.

```text
2x1 + x2 + 2x3 + x4 = 5
4x1 + 3x2 + 7x3 + 3x4 = 8
-8x1 - x2 - x3 - 3x4 = 4
6x1 + x2 + 2x3 - x4 = 1
```

Usa una ecuación por renglón. La numeración inicial como 1) es opcional. Puedes usar letras individuales o índices, paréntesis, números decimales y fracciones. Los términos ausentes tienen coeficiente cero. En modo por posición usa x sin índices en cada columna y escribe 0x si falta una. Sin ese modo, x + x equivale a 2x. Solo se aceptan ecuaciones lineales.

| Método | Qué observar |
|---|---|
| Gauss-Jordan | Pivotes unitarios y ceros arriba y abajo |
| Gauss | Triangularización y sustitución hacia atrás |
| Sustitución | Despeje y reemplazo expresados también como operaciones de fila |
| Igualación | Dos despejes de la misma variable |
| Reducción | Multiplicación cruzada para eliminar un término |
| Cramer | Determinantes con una columna reemplazada |
| Matriz inversa | Cofactores, transposición y producto por b |
| LU | Permutaciones y factores triangulares |
| Jacobi | Uso de los valores de la iteración anterior |
| Gauss-Seidel | Uso inmediato de cada valor actualizado |

El motor directo utiliza fracciones exactas. Cuando un método requiere una matriz invertible y no se cumple, el programa explica el cambio a Gauss-Jordan. Los dos métodos iterativos parten de cero, usan hasta 35 vueltas y muestran el residuo máximo con tolerancia 0,000001. Pueden no converger. Al final se incluye una reducción exacta independiente.

## Contrarreloj y tutor

Elige tamaño y dificultad, inicia el reloj y completa los valores enteros. Un intento incorrecto suma cinco segundos. Puedes abandonar para estudiar el ejercicio. Las mejores marcas son por tamaño y nivel y se pierden al recargar la página.

El tutor utiliza reglas locales y los datos de la resolución actual. Prueba «explica el paso 4», «fila 2», «¿qué es un pivote?» o «¿cómo compruebo?». No usa un servicio de IA. No interpreta preguntas arbitrarias.

## Pruebas

En la raíz ejecuta `dotnet run --project Pruebas`. El proyecto de comprobación se conserva aparte de la solución para que F5 inicie solo la aplicación. Verifica los diez métodos con cinco casos de referencia, incluidos sistemas incompatibles e indeterminados.
