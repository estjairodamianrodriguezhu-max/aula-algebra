// Métodos alternativos. Cada paso incluye una pregunta numérica y su cálculo.
let alterno = false,
  lecciones = [],
  indice = 0,
  impreso = "",
  aciertos = new Set();
const dividir = (a, b) => mul(a, q(b[1], b[0])),
  total = (a) => a.reduce(add, q(0n));
const menor = (A, i, j) =>
  A.filter((_, k) => i !== k).map((r) => r.filter((_, l) => j !== l));
function cofactor(A, i, j) {
  let m = det(menor(A, i, j));
  return (i + j) % 2 ? neg(m) : m;
}
function det(A) {
  if (A.length === 1) return A[0][0];
  return total(A[0].map((v, j) => mul(v, cofactor(A, 0, j))));
}
function tabla(A) {
  return (
    '<div class="scroll"><table class="simple">' +
    A.map(
      (r) =>
        "<tr>" + r.map((v) => "<td>" + fmt(v) + "</td>").join("") + "</tr>",
    ).join("") +
    "</table></div>"
  );
}
function expansion(A) {
  if (A.length === 1) return fmt(A[0][0]);
  return (
    A[0].map((v, j) => par(v) + " × " + par(cofactor(A, 0, j))).join(" + ") +
    " = " +
    fmt(det(A)) +
    "<details><summary>Ver menores y signos de la primera fila</summary>" +
    A[0]
      .map(
        (v, j) =>
          "Quita la fila 1 y la columna " +
          (j + 1) +
          ". Signo " +
          (j % 2 ? "−" : "+") +
          tabla(menor(A, 0, j)) +
          expansion(menor(A, 0, j)),
      )
      .join("<hr>") +
    "</details>"
  );
}
function paso(titulo, porque, datos, pregunta, valor, desarrollo) {
  lecciones.push({ titulo, porque, datos, pregunta, valor, desarrollo });
}
function gauss() {
  let A = original.slice(),
    k = 0,
    sol = [];
  for (let j = 0; j < n; j++) {
    let p = A.findIndex((r, i) => i >= k && r[j][0]);
    if (p < 0) continue;
    if (p !== k) {
      let antes = matrix(A);
      [A[p], A[k]] = [A[k], A[p]];
      paso(
        f(k) + " ↔ " + f(p),
        "Para evitar dividir entre cero, intercambia estas dos filas.",
        antes,
        "¿Cuál será el nuevo pivote?",
        A[k][j],
        matrix(A),
      );
    }
    for (let i = k + 1; i < n; i++)
      if (A[i][j][0]) {
        let m = dividir(A[i][j], A[k][j]),
          antes = matrix(A),
          R = A[i],
          P = A[k];
        A[i] = R.map((v, l) => add(v, neg(mul(m, P[l]))));
        paso(
          f(i) + " ← " + f(i) + " − " + par(m) + " · " + f(k),
          "Divide " +
            fmt(R[j]) +
            " entre el pivote " +
            fmt(P[j]) +
            " para hallar el multiplicador " +
            fmt(m) +
            ". Anula solo los valores debajo del pivote de " +
            x(j) +
            ".",
          antes,
          "¿Cuánto vale ahora b en " + f(i) + "?",
          A[i][n],
          R.map(
            (v, l) =>
              col(l) +
              " → " +
              par(v) +
              " − " +
              par(m) +
              " × " +
              par(P[l]) +
              " = " +
              fmt(A[i][l]),
          ).join("<br>") + matrix(A),
        );
      }
    k++;
  }
  if (k < n) return null;
  for (let i = n - 1; i >= 0; i--) {
    let R = A[i],
      v = R[n],
      formula = par(v);
    for (let j = i + 1; j < n; j++) {
      v = add(v, neg(mul(R[j], sol[j])));
      formula += " − " + par(R[j]) + " × " + par(sol[j]);
    }
    sol[i] = dividir(v, R[i]);
    paso(
      "Despeja " + x(i),
      "Sustituye los valores ya obtenidos desde la última fila hacia arriba. Resta los términos conocidos y divide entre el coeficiente de " +
        x(i) +
        ".",
      matrix(A) +
        "<p>" +
        sol.map((v, j) => x(j) + " = " + fmt(v)).join(" ") +
        "</p>",
      "¿Cuánto vale " + x(i) + "?",
      sol[i],
      x(i) + " = (" + formula + ") ÷ " + par(R[i]) + " = " + fmt(sol[i]),
    );
  }
  return sol;
}
function determinantes(inversa) {
  let A = original.map((r) => r.slice(0, n)),
    b = original.map((r) => r[n]),
    D = det(A);
  paso(
    "Calcula det(A)",
    "Expande por la primera fila. Multiplica cada entrada por su menor con signos alternos +, −, +… y suma los productos.",
    tabla(A),
    "¿Cuánto vale el determinante?",
    D,
    expansion(A),
  );
  if (!D[0]) return null;
  if (!inversa)
    return A.map((_, j) => {
      let B = A.map((r, i) => r.map((v, l) => (l === j ? b[i] : v))),
        num = det(B),
        v = dividir(num, D);
      paso(
        "Cramer · " + x(j),
        "Reemplaza la columna de " +
          x(j) +
          " por los términos independientes. Divide el nuevo determinante entre " +
          fmt(D) +
          ".",
        tabla(B),
        "¿Cuánto vale " + x(j) + "?",
        v,
        expansion(B) +
          "<p>" +
          x(j) +
          " = " +
          par(num) +
          " ÷ " +
          par(D) +
          " = " +
          fmt(v) +
          "</p>",
      );
      return v;
    });
  let C = A.map((r, i) => r.map((_, j) => cofactor(A, i, j)));
  let adj = A.map((r, i) => r.map((_, j) => C[j][i])),
    inv = adj.map((r) => r.map((v) => dividir(v, D)));
  paso(
    "Matriz de cofactores",
    "Para cada posición elimina su fila y columna. Calcula el determinante restante y aplica el signo alterno de la posición.",
    tabla(A),
    "¿Cuál es el primer cofactor?",
    C[0][0],
    tabla(C) +
      C.map((r, i) =>
        r
          .map(
            (v, j) =>
              "<details><summary>C(" +
              (i + 1) +
              ", " +
              (j + 1) +
              ") = " +
              fmt(v) +
              "</summary>Signo " +
              ((i + j) % 2 ? "−" : "+") +
              tabla(menor(A, i, j)) +
              expansion(menor(A, i, j)) +
              "</details>",
          )
          .join(""),
      ).join(""),
  );
  paso(
    "De la adjunta a la inversa",
    "Transpón los cofactores intercambiando filas por columnas. Divide cada entrada de la adjunta entre det(A) = " +
      fmt(D) +
      ".",
    "Adjunta" + tabla(adj),
    "¿Cuánto vale la primera entrada de la inversa?",
    inv[0][0],
    "A⁻¹" + tabla(inv),
  );
  return inv.map((r, i) => {
    let v = total(r.map((a, j) => mul(a, b[j])));
    paso(
      "Producto A⁻¹b · " + x(i),
      "Multiplica cada entrada de la fila " +
        (i + 1) +
        " de la inversa por el valor correspondiente de b y suma.",
      tabla([r]) + "b = " + b.map(fmt).join(", "),
      "¿Cuánto vale " + x(i) + "?",
      v,
      r.map((a, j) => par(a) + " × " + par(b[j])).join(" + ") + " = " + fmt(v),
    );
    return v;
  });
}
function cambiarMetodo() {
  impreso = $("paper").innerHTML;
  let metodo = $("metodo").selectedIndex;
  alterno = metodo !== 0;
  if (!alterno) {
    goTo(-1);
    return;
  }
  lecciones = [];
  aciertos.clear();
  let sol = metodo === 1 ? gauss() : determinantes(metodo === 3);
  let final;
  if (sol) {
    let checks = original
      .map((r, i) => {
        let val = total(sol.map((v, j) => mul(v, r[j])));
        return (
          "<p>" +
          f(i) +
          " · " +
          sol.map((v, j) => par(r[j]) + " × " + par(v)).join(" + ") +
          " = " +
          fmt(val) +
          (fmt(val) === fmt(r[n]) ? " ✓" : " ≠ " + fmt(r[n])) +
          "</p>"
        );
      })
      .join("");
    final =
      "<h2>Solución única</h2>" +
      sol
        .map((v, j) => "<strong>" + x(j) + " = " + fmt(v) + "</strong>")
        .join("") +
      "<h3>Comprobación</h3>" +
      checks;
  } else
    final =
      "<h2>" +
      (metodo === 1 ? "Faltan pivotes" : "det(A) = 0") +
      "</h2><p>No hay solución única. Para clasificar el sistema continuamos con Gauss-Jordan.</p>" +
      answer +
      "<details><summary>Ver reducción completa</summary>" +
      impreso +
      "</details>";
  lecciones.push({ titulo: "Resultado", porque: "", datos: final });
  $("paper").innerHTML =
    "<h1>" +
    $("metodo").value +
    "</h1>" +
    $("eq").innerHTML +
    lecciones
      .map(
        (l) =>
          "<article><h2>" +
          l.titulo +
          "</h2>" +
          l.porque +
          l.datos +
          (l.desarrollo || "") +
          "</article>",
      )
      .join("");
  mostrar(0);
}
function mostrar(i) {
  indice = i;
  let l = lecciones[i],
    ultimo = lecciones.length - 1;
  $("out").innerHTML =
    "<article><small>" +
    $("metodo").value +
    " · " +
    (i + 1) +
    " / " +
    lecciones.length +
    '</small> <select aria-label="Ir al paso" onchange="mostrar(+this.value)">' +
    lecciones
      .map(
        (a, j) =>
          '<option value="' +
          j +
          '" ' +
          (j === i ? "selected" : "") +
          ">" +
          (j === ultimo ? "Resultado" : "Paso " + (j + 1)) +
          "</option>",
      )
      .join("") +
    '</select><progress value="' +
    (i + 1) +
    '" max="' +
    lecciones.length +
    '"></progress><h2>' +
    l.titulo +
    "</h2>" +
    l.porque +
    l.datos +
    (l.valor
      ? '<form id="practice" onsubmit="event.preventDefault();probar()"><b>' +
        l.pregunta +
        '</b><br><input id="intento" aria-label="Respuesta" placeholder="Tu respuesta"><button>Comprobar</button><div id="feedback" role="status"></div></form><details><summary>Ver desarrollo</summary>' +
        l.desarrollo +
        "</details>"
      : "") +
    '<div class="row"><button onclick="mostrar(indice-1)" ' +
    (!i ? "disabled" : "") +
    '>← Atrás</button><button class="primary" onclick="mostrar(indice+1)" ' +
    (i === ultimo ? "disabled" : "") +
    '>Siguiente →</button></div><small id="cuenta">Aciertos · ' +
    aciertos.size +
    " / " +
    ultimo +
    "</small></article>";
}
function probar() {
  let l = lecciones[indice];
  try {
    let ok = fmt(read($("intento").value)) === fmt(l.valor);
    if (ok) aciertos.add(indice);
    $("feedback").textContent = ok
      ? "¡Correcto!"
      : "Revisa este paso. " + l.porque + " Abre el desarrollo para comparar.";
    $("cuenta").textContent =
      "Aciertos · " + aciertos.size + " / " + (lecciones.length - 1);
  } catch (e) {
    $("feedback").textContent = e.message;
  }
}
function ayudaExtra(t) {
  let l = lecciones[indice];
  if (/determin|cramer/i.test(t))
    return "El determinante indica si existe solución única. Si es distinto de cero, Cramer divide cada determinante con columna reemplazada por el original.";
  if (/inversa|adjunta/i.test(t))
    return "La inversa deshace la multiplicación por A. Se obtiene al dividir la transpuesta de los cofactores por el determinante de A, si es distinto de cero.";
  if (/pivote/i.test(t))
    return "El pivote es el coeficiente que usamos para eliminar una incógnita en otras filas. Nunca dividimos por cero.";
  return (
    l.titulo +
    " · " +
    (l.porque || "Comprueba el resultado en las ecuaciones iniciales.") +
    (l.valor
      ? " " +
        l.pregunta +
        " El valor esperado es " +
        fmt(l.valor) +
        ". Abre Ver desarrollo para seguir los cálculos."
      : "")
  );
}
function elegir() {
  $("guia").textContent = [
    "Convierte los pivotes en unos y haz ceros arriba y abajo.",
    "Forma una matriz triangular y despeja desde la última fila.",
    "Reemplaza una columna por b y divide los determinantes. Requiere det(A) ≠ 0.",
    "Calcula la inversa por cofactores y multiplícala por b. Requiere det(A) ≠ 0.",
  ][$("metodo").selectedIndex];
  if ($("out").innerHTML) solve();
}
