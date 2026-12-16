# Aula de Álgebra

Para editar el proyecto en Visual Studio Code, abre la paleta de comandos (Ctrl + Shift + P), elige **Git: Clone** y pega `https://github.com/estjairodamianrodriguezhu-max/aula-algebra.git`. Selecciona una carpeta local y abre el repositorio clonado.

Para ejecutar la aplicación, abre `index.html` en Chrome o Firefox. Funciona sin servidor ni instalación de dependencias.

## Escribir un ejercicio

Se admiten sistemas lineales cuadrados de 2 a 5 ecuaciones. Escribe una por línea o sepáralas con punto y coma. La numeración inicial es opcional. Por ejemplo, prueba con estas dos líneas.

    1) 2(x + y) = 6
    x - y = -1

La solución es x = 1, y = 2. Usa el selector junto al desarrollo para comparar los métodos sin volver a escribir el ejercicio.

- Escribe x1, x_2 o x₃ para variables numeradas, o usa letras individuales. Las mayúsculas se normalizan a minúsculas. Escribe x1 explícitamente si combinas índices. Las variables ausentes en una fila tienen coeficiente cero.
- En modo normal, x + x equivale a 2x. Para escribir todas las variables como x, activa el modo por posición. En ese modo utiliza exactamente una x por columna a la izquierda, incluyendo 0x cuando falte un término.
- Puedes utilizar fracciones, decimales con punto o coma, paréntesis y constantes en ambos lados. Usa * para la multiplicación explícita. Los productos de variables y las potencias no son lineales.
- Revisar escritura señala el primer error detectable. Corrígelo y repite la revisión. El programa no puede saber si copiaste un coeficiente distinto del original cuando el resultado es sintácticamente válido. Convierte a matriz para revisar el orden.
- Guardar texto descarga el cuadro de ecuaciones. Las ediciones en la matriz se resuelven con Estudiar este sistema y no cambian el texto.

## Métodos

Gauss-Jordan reduce por filas. Gauss elimina bajo la diagonal y sustituye de abajo arriba. Cramer reemplaza columnas y calcula determinantes. La inversa utiliza la adjunta y los cofactores. Si no hay solución única, el programa muestra la reducción de Gauss-Jordan para clasificar el sistema. El tutor usa respuestas locales programadas.

## Archivos

- index.html y estilos.css definen la interfaz.
- entrada.js analiza expresiones sin ejecutar código del usuario.
- fracciones.js usa enteros grandes para conservar la precisión.
- aplicacion.js controla la matriz, Gauss-Jordan, la práctica y el tutor.
- metodos.js implementa las otras tres rutas y sus ejercicios.

## Pruebas

Abre cinco.txt y espera 1, 2, 3, 4 y 5. Cambia la última línea por x1=1 para obtener infinitas soluciones, o por x1=2 para ver una contradicción. Prueba x5^2=25 para ver un aviso sobre potencias.
