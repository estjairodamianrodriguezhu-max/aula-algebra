const $ = (id) => document.getElementById(id),
  sub = (i) => "₁₂₃₄₅"[i],
  x = (i) => nombres[i] || "x" + sub(i),
  f = (i) => "F" + sub(i);
function fill(A, labels = []) {
  nombres = labels;
  $("editor").hidden = false;
  $("title").textContent = "Ver o editar matriz";
  $("size").value = A.length;
  $("edit").innerHTML =
    "<table><tr>" +
    A.map((_, i) => "<th>" + x(i) + "</th>").join("") +
    "<th>b</th></tr>" +
    A.map(
      (r, i) =>
        "<tr>" +
        r
          .map(
            (v, j) =>
              '<td><input aria-label="Fila ' +
              (i + 1) +
              " columna " +
              (j + 1) +
              '" maxlength="4000" value="' +
              v +
              '" oninput="preview()"></td>',
          )
          .join("") +
        "</tr>",
    ).join("") +
    "</table>";
  preview();
}
function example() {
  fill([
    [2, 1, 2, 1, 5],
    [4, 3, 7, 3, 8],
    [-8, -1, -1, -3, 4],
    [6, 1, 2, -1, 1],
  ]);
}
function preview() {
  steps = [];
  $("paper").innerHTML = "";
  $("log").innerHTML = "";
  $("out").innerHTML = "";
  $("eq").textContent = "";
  try {
    let A = Array.from($("edit").querySelectorAll("tr"))
      .slice(1)
      .map((r) =>
        Array.from(r.querySelectorAll("input"), (e) => {
          try {
            return read(e.value);
          } catch (err) {
            throw Error(
              e.getAttribute("aria-label") +
                " · " +
                err.message +
                " Usa 0 si falta la variable o una fracción como 1/2.",
            );
          }
        }),
      );
    $("eq").innerHTML = A.map(
      (r) =>
        (r.slice(0, -1).reduce((s, v, i) => {
          if (!v[0]) return s;
          let m = fmt(v[0] < 0 ? neg(v) : v);
          return (
            s +
            (v[0] < 0 ? " − " : s ? " + " : "") +
            (m === "1" ? "" : m) +
            x(i)
          );
        }, "") || "0") +
        " = " +
        fmt(r.at(-1)),
    ).join("<br>");
    return A;
  } catch (e) {
    $("eq").textContent = e.message;
  }
}
let steps = [],
  pos = 0,
  n,
  answer,
  original,
  score;
const col = (j) => (j === n ? "b" : x(j)),
  par = (a) => "(" + fmt(a) + ")";
function fresh() {
  let l = $("level").selectedIndex,
    m = +$("size").value,
    r = () => Math.floor(Math.random() * 5) - 2,
    S = Array.from({ length: m }, r);
  let A = S.map((_, i) => {
    let row = S.map((_, j) => (i === j ? 1 : j > i ? r() : 0));
    return [...row, row.reduce((s, v, j) => s + v * S[j], 0)];
  });
  if (l !== 0)
    for (let i = 1; i < m; i++) A[i] = A[i].map((v, j) => v + 2 * A[i - 1][j]);
  if (l === 2) {
    A[0][0] = "3/2";
    A[0][m] = "1/7";
  }
  if (l === 3) {
    A[1] = A[1].map((v, j) => v - 2 * A[0][j]);
    [A[0], A[1]] = [A[1], A[0]];
  }
  if (l >= 4) {
    A[m - 1] = A[0].map((v) => 2 * v);
    if (l === 5) A[m - 1][m]++;
  }
  fill(A);
  solve($("level").value);
}
function photo() {
  $("level").selectedIndex = 1;
  example();
  solve("Ejemplo de tu cuaderno");
}
// Cada operación conserva una copia de las filas antes y después.
function solve(name = "Sistema personalizado") {
  let A = preview();
  if (!A) return;
  n = A.length;
  original = A.slice();
  score = new Set();
  $("editor").open = false;
  $("title").textContent = name + " · Ver o editar ecuaciones";
  let k = 0,
    pivs = [];
  function record(i, j, h, op, why, calc, update) {
    let before = A.slice();
    update();
    steps.push({ i, j, h, op, why, calc, before, after: A.slice() });
  }
  for (let j = 0; j < n; j++) {
    let p = A.findIndex((r, i) => i >= k && r[j][0]);
    if (p < 0) continue;
    let h = k++;
    pivs.push(j);
    let moved = A[p];
    if (p !== h)
      record(
        h,
        j,
        p,
        f(h) + " ↔ " + f(p),
        "En " +
          f(h) +
          " hay un cero en " +
          x(j) +
          ". No podemos dividir entre cero. Subimos " +
          f(p) +
          " porque tiene un valor distinto de cero en esa columna.",
        (l) => "Copia " + fmt(moved[l]) + " de " + f(p),
        () => {
          [A[h], A[p]] = [A[p], A[h]];
        },
      );
    let R = A[h],
      v = R[j];
    if (fmt(v) !== "1")
      record(
        h,
        j,
        h,
        f(h) + " ← " + f(h) + " ÷ " + par(v),
        "Queremos que el pivote de " +
          x(j) +
          " valga 1. Dividimos toda " +
          f(h) +
          " entre " +
          fmt(v) +
          " porque cualquier número distinto de cero dividido entre sí mismo da 1.",
        (l) => par(R[l]) + " ÷ " + par(v),
        () => (A[h] = R.map((a) => mul(a, q(v[1], v[0])))),
      );
    let P = A[h];
    for (let i = 0; i < n; i++)
      if (i !== h && A[i][j][0]) {
        let T = A[i],
          c = T[j],
          sign = c[0] < 0 ? " + " : " − ",
          d = c[0] < 0 ? neg(c) : c;
        record(
          i,
          j,
          h,
          f(i) + " ← " + f(i) + sign + fmt(d) + " · " + f(h),
          "Eliminamos " +
            x(j) +
            " de " +
            f(i) +
            ". El pivote vale 1, así que " +
            fmt(c) +
            sign +
            fmt(d) +
            " × 1 = 0. Aplicamos la misma operación a cada columna para conservar la igualdad.",
          (l) => par(T[l]) + sign + fmt(d) + " × " + par(P[l]),
          () => (A[i] = T.map((a, l) => add(a, mul(neg(c), P[l])))),
        );
      }
  }
  let bad = A.findIndex((r) => r[n][0] && r.slice(0, n).every((v) => !v[0]));
  let free = A.map((_, i) => i).filter((i) => !pivs.includes(i));
  if (bad >= 0)
    answer =
      "<h2>Sin solución</h2>" +
      f(bad) +
      " exige que 0 = " +
      fmt(A[bad][n]) +
      ". Es imposible satisfacer todas las ecuaciones.";
  else if (free.length)
    answer =
      "<h2>Infinitas soluciones</h2>Elige cualquier valor real para " +
      free.map(x).join(", ") +
      ". Las demás variables se obtienen así<br>" +
      pivs
        .map(
          (j, i) =>
            x(j) +
            " = " +
            fmt(A[i][n]) +
            free
              .filter((l) => A[i][l][0])
              .map((l) => " − " + par(A[i][l]) + " · " + x(l))
              .join(""),
        )
        .join("<br>");
  else
    answer =
      "<h2>Solución única</h2>La diagonal tiene unos y las demás entradas de la izquierda son cero. Lee b de arriba abajo.<p>" +
      A.map((r, i) => "<strong>" + x(i) + " = " + fmt(r[n]) + "</strong>").join(
        "",
      ) +
      "</p><b>Comprobación en las ecuaciones originales</b>" +
      original
        .map((r, i) => {
          let sum = r
            .slice(0, n)
            .reduce((s, v, j) => add(s, mul(v, A[j][n])), q(0n));
          return (
            "<p>" +
            f(i) +
            " &nbsp; " +
            r
              .slice(0, n)
              .map((v, j) => par(v) + " · " + par(A[j][n]))
              .join(" + ") +
            " = " +
            fmt(sum) +
            (fmt(sum) === fmt(r[n]) ? " ✓" : " Error") +
            "</p>"
          );
        })
        .join("");
  $("paper").innerHTML =
    "<h1>Gauss-Jordan</h1>" +
    $("eq").innerHTML +
    matrix(original) +
    steps
      .map(
        (s, i) =>
          "<article><b>" +
          (i + 1) +
          ". " +
          s.op +
          "</b><p>" +
          s.why +
          "</p>" +
          math(s) +
          matrix(s.after) +
          "</article>",
      )
      .join("") +
    answer;
  $("escoger").selectedIndex = $("metodo").selectedIndex;
  cambiarMetodo();
}
function matrix(A, s) {
  return (
    '<div class="scroll"><table><tr><th></th>' +
    A[0].map((_, j) => "<th>" + col(j) + "</th>").join("") +
    "</tr>" +
    A.map(
      (r, i) =>
        "<tr><th>" +
        f(i) +
        "</th>" +
        r
          .map(
            (a, j) =>
              '<td class="' +
              (s && i === s.h && j === s.j
                ? "pivot"
                : s && i === s.i
                  ? "target"
                  : s && i === s.h
                    ? "line"
                    : "") +
              '">' +
              fmt(a) +
              "</td>",
          )
          .join("") +
        "</tr>",
    ).join("") +
    "</table></div>"
  );
}
function calc(s, l) {
  return col(l) + " → " + s.calc(l) + " = " + fmt(s.after[s.i][l]);
}
function math(s) {
  return s.after[0].map((_, l) => calc(s, l)).join("<br>");
}
function goTo(t) {
  pos = t;
  let s = steps[t],
    end = t === steps.length;
  let nav =
    '<div class="row"><button onclick="goTo(-1)">Inicio</button><button onclick="goTo(pos-1)" ' +
    (t < 0 ? "disabled" : "") +
    ">← Atrás</button>" +
    (end
      ? ""
      : '<button class="primary" onclick="goTo(pos+1)">' +
        (t < 0
          ? "Empezar →"
          : t === steps.length - 1
            ? "Ver resultado →"
            : "Siguiente →") +
        "</button>") +
    "</div>";
  $("out").innerHTML =
    '<article><div class="row"><small>' +
    (end
      ? "RESULTADO"
      : t < 0
        ? "PUNTO DE PARTIDA"
        : "OPERACIÓN " + (t + 1) + " DE " + steps.length) +
    '</small><select aria-label="Ir al paso" onchange="goTo(+this.value)">' +
    ["Introducción", ...steps.map((_, i) => "Paso " + (i + 1)), "Resultado"]
      .map(
        (v, i) =>
          '<option value="' +
          (i - 1) +
          '" ' +
          (i - 1 === t ? "selected" : "") +
          ">" +
          v +
          "</option>",
      )
      .join("") +
    '</select></div><progress max="' +
    (steps.length + 1) +
    '" value="' +
    (t + 1) +
    '"></progress>' +
    (t < 0
      ? '<h2>De ecuaciones a filas</h2><div id="eqView">' +
        $("eq").innerHTML +
        "</div><p>Copia los coeficientes en orden y coloca el resultado después de la línea. Cada fila equivale a una ecuación.</p>" +
        matrix(original) +
        "<p>Vamos a aislar una incógnita por fila. Sigue las operaciones o intenta calcularlas antes de abrir el desarrollo.</p>"
      : end
        ? matrix(steps.at(-1)?.after || original) + answer
        : "<h2>" +
          (s.i !== s.h && s.before[s.i][s.j][0]
            ? "Haz un cero en " + f(s.i)
            : s.i === s.h
              ? "Convierte el pivote en 1"
              : "Intercambia filas") +
          '</h2><div class="math">' +
          s.op +
          "</div><p>" +
          s.why +
          "</p>" +
          matrix(s.before, s) +
          '<p class="hint">El azul marca el pivote elegido. El amarillo indica la fila que vas a actualizar.</p><form id="practice" onsubmit="event.preventDefault();check()"><b>Tu turno · Calcula ' +
          f(s.i) +
          '</b><br><select aria-label="Columna" id="pick" onchange="hint(false)">' +
          s.before[0]
            .map(
              (_, j) =>
                "<option " +
                (j === n ? "selected" : "") +
                ' value="' +
                j +
                '">' +
                col(j) +
                "</option>",
            )
            .join("") +
          '</select> <input id="try" aria-label="Tu respuesta" placeholder="¿Cuánto da?" maxlength="120"> <button class="primary">Comprobar</button> <button type="button" onclick="hint(true)">Pista</button><div id="feedback" role="status"></div></form><details><summary>Ver cálculo por columna y matriz resultante</summary><p>' +
          math(s) +
          "</p>" +
          matrix(s.after, s) +
          "</details>") +
    nav +
    '<p class="hint" id="score"></p></article>';
  points();
}
function points() {
  $("score").textContent =
    "Casillas resueltas correctamente en este ejercicio · " +
    score.size +
    " / " +
    steps.length * (n + 1);
}
function hint(show) {
  $("try").value = "";
  $("feedback").textContent = show
    ? "Calcula " + steps[pos].calc(+$("pick").value)
    : "";
}
function check() {
  let s = steps[pos],
    l = +$("pick").value;
  try {
    let ok = fmt(read($("try").value)) === fmt(s.after[s.i][l]);
    if (ok) score.add(pos + "-" + l);
    points();
    $("feedback").textContent = ok
      ? "¡Correcto! " + calc(s, l) + ". Prueba otra columna."
      : "Revisa los signos y el orden de las operaciones. Intenta de nuevo con " +
        s.calc(l) +
        ". Usa una fracción exacta si hace falta.";
  } catch (e) {
    $("feedback").textContent = e.message;
  }
}
function reply(t) {
  if (alterno) return ayudaExtra(t);
  let s = steps[pos],
    u = t
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, ""),
    m = u.match(/(?:columna|col|x)\s*(\d+)/),
    l = m ? Number(m[1]) - 1 : /\bb\b|independiente|ultima/.test(u) ? n : null;
  if (!$("out").innerHTML)
    return "Primero completa la matriz y pulsa Estudiar este sistema.";
  let here = s
    ? s.why
    : pos < 0
      ? "La primera fila contiene " +
        original[0].map(fmt).join(", ") +
        ". El último número es b. Pulsa Empezar para trabajar la primera operación."
      : answer.split("<p>")[0].replace(/<[^>]*>/g, " ");
  if (l !== null) {
    if (l < 0 || l > n)
      return "Hay " + n + " columnas de incógnitas y una columna b.";
    return (
      (l === n
        ? "b es el término independiente. Se transforma junto con la fila. "
        : "La columna de " + x(l) + " contiene sus coeficientes. ") +
      (s
        ? "En " + f(s.i) + " calculamos " + calc(s, l)
        : "Sus valores actuales son " +
          (pos < 0 ? original : steps.at(-1)?.after || original)
            .map((r) => fmt(r[l]))
            .join(", "))
    );
  }
  if (/pivot/.test(u))
    return (
      "Un pivote es el número no nulo que elegimos para despejar una variable. Lo convertimos en 1 y anulamos los demás números de su columna. " +
      (s
        ? "Aquí está en " +
          f(s.h) +
          ", columna " +
          x(s.j) +
          " y vale " +
          fmt(s.before[s.h][s.j]) +
          "."
        : here)
    );
  if (/fracc|decimal/.test(u))
    return "Para dividir por una fracción multiplica por su inversa. Por ejemplo, 3 ÷ (2/5) = 3 × 5/2 = 15/2. Para sumar usa denominador común, como 1/2 + 1/3 = 5/6. Escribe 1/3 en lugar de redondear a 0,33.";
  if (/signo|negativ/.test(u))
    return (
      "Restar un negativo equivale a sumar. Por ejemplo, −8 − (−8) × 1 = −8 + 8 = 0. En una multiplicación, signos iguales dan positivo y signos distintos dan negativo." +
      (s ? " Aquí tienes un cálculo del paso actual. " + calc(s, n) : "")
    );
  if (/infinit|libre/.test(u))
    return "Si no hay contradicción y alguna variable no tiene pivote, puedes elegir su valor libremente. Por ejemplo, en x + y = 3 puedes poner y = t y entonces x = 3 − t.";
  if (/contradic|sin solucion|incompatible/.test(u))
    return "Una fila con ceros a la izquierda y b distinto de cero significa que el sistema es imposible. Una fila completa de ceros solo dice 0 = 0.";
  if (/intercamb|cambiar filas/.test(u))
    return "Cambiar el orden de dos ecuaciones conserva sus soluciones. Si el pivote sería cero, busca debajo una entrada distinta de cero en esa columna y sube esa fila.";
  if (/comprob|verific/.test(u))
    return "Sustituye los valores de las incógnitas en cada ecuación original. La suma de los productos debe coincidir con b en todas. Puedes revisar la comprobación en Resultado cuando la solución sea única.";
  if (/matriz|aumentada|coeficiente/.test(u))
    return "La matriz aumentada reúne los coeficientes y los términos independientes. Cada fila representa una ecuación. Si falta una variable, se escribe 0 en su lugar. La línea separa b.";
  if (/identidad|gauss|objetivo/.test(u))
    return "Gauss-Jordan busca dejar un 1 en cada pivote y ceros en el resto de su columna. Cuando se obtiene la identidad a la izquierda, cada fila ya despeja una incógnita.";
  if (/fila|calculo|desarrollo|sale|operacion/.test(u) && s)
    return (
      s.op +
      "\n" +
      here +
      "\n" +
      s.before[0].map((_, i) => calc(s, i)).join("\n")
    );
  if (
    /por que|porque|paso|hacer|hago|ayuda|entiendo|divid|multiplic|rest|sum|cero|empie|sigue|pista/.test(
      u,
    )
  )
    return here;
  return "No reconocí esa duda. Puedo explicar el paso actual, el pivote, las filas, los signos, las fracciones o una columna concreta. Prueba «¿Cómo calculo la columna 2?».";
}
function ask(t) {
  if (!t.trim()) return;
  for (let [c, v] of [
    [
      "user",
      (alterno
        ? "Paso " + (indice + 1)
        : pos < 0
          ? "Inicio"
          : pos === steps.length
            ? "Resultado"
            : "Paso " + (pos + 1)) +
        " · " +
        t,
    ],
    ["", reply(t)],
  ]) {
    let p = document.createElement("p");
    p.className = c;
    p.textContent = v;
    $("log").append(p);
  }
  $("question").value = "";
  $("log").scrollTop = $("log").scrollHeight;
}
for (let label of [
  "¿Por qué este paso?",
  "¿Qué es el pivote?",
  "¿Cómo sale b?",
  "Signos",
  "Fracciones",
  "¿Cómo compruebo?",
]) {
  let btn = document.createElement("button");
  btn.textContent = label;
  btn.onclick = () => ask(label);
  $("chips").append(btn, " ");
}
$("texto").oninput = () => {
  $("aviso").textContent = "";
  $("editor").hidden = true;
  preview();
};
$("archivo").onchange = async (e) => {
  let file = e.target.files[0];
  if (file) {
    $("texto").value = await file.text();
    $("texto").oninput();
    e.target.value = "";
  }
};
