let nombres = [];
// Cada término lineal contiene un coeficiente por variable y una constante.
function interpretar(texto) {
  const rows = [...texto.matchAll(/[^;\n]+/g)].filter((m) => m[0].trim());
  const d = rows.length;
  if (d < 2 || d > 5)
    throw Error(
      "Se encontraron " +
        d +
        " ecuaciones. Escribe de 2 a 5, separadas por saltos de línea o por ;",
    );
  let vars = [],
    posicional = $("modo").checked;
  const usaIndices = /x_?[0-9₀-₉]/i.test(texto);
  let filas = rows.map((row, r) => {
    let raw = row[0],
      linea = texto.slice(0, row.index).split("\n").length;
    function fallo(p, m, len = 1) {
      let columna = row.index - texto.lastIndexOf("\n", row.index - 1) + p;
      let e = Error(
        "Ecuación " +
          (r + 1) +
          " · línea " +
          linea +
          ", columna " +
          columna +
          " — " +
          m,
      );
      e.inicio = row.index + p;
      e.fin = e.inicio + len;
      throw e;
    }
    let s = raw
      .toLowerCase()
      .replace(/[₀-₉]/g, (c) => "₀₁₂₃₄₅₆₇₈₉".indexOf(c))
      .replace(/[−–]/g, "-")
      .replace(/[×·]/g, "*")
      .replace(/÷/g, "/")
      .replace(/,/g, ".");
    let pref =
      s.match(
        /^\s*(?:\(\d+\)(?=\s)|(?:f|ec\.?)?\s*\d+[:)]|\d+\.\s+|[-•]\s*•|•)\s*/,
      )?.[0] || "";
    let ts = [
      ...s
        .slice(pref.length)
        .matchAll(/\d+(?:\.\d*)?|\.\d+|[a-z](?:_?\d+)?|\S/g),
    ].map((t) => ({ v: t[0], p: t.index + pref.length }));
    let eq = ts.filter((t) => t.v === "=");
    if (eq.length > 1)
      fallo(
        eq[1].p,
        "Sobra un signo =. Separa las dos ecuaciones con un salto de línea o elimina el signo repetido.",
      );
    if (!eq.length)
      fallo(
        s.length,
        "Falta el signo =. Añade el segundo miembro, por ejemplo = 7.",
        0,
      );
    let z = () => Array.from({ length: d + 1 }, () => q(0n)),
      j = 0,
      count = 0;
    const peek = () => ts[j]?.v || "",
      at = () => ts[j]?.p ?? s.length;
    const escala = (a, k) => a.map((v) => mul(v, k)),
      suma = (a, b) => a.map((v, i) => add(v, b[i])),
      variable = (a) => a.slice(0, d).some((v) => v[0]);
    function atom(depth) {
      let v = peek(),
        p = at(),
        a = z();
      if (depth > 40) fallo(p, "Reduce el número de paréntesis anidados.");
      if (v === "(") {
        j++;
        let b = expr(depth + 1);
        if (peek() !== ")")
          fallo(p, "Cierra este paréntesis con ) antes de continuar.");
        j++;
        return b;
      }
      if (/^\d|^\.\d/.test(v)) {
        a[d] = read(v);
        j++;
        return a;
      }
      if (/^[a-z]/.test(v)) {
        let id = v.replace("_", "");
        if (!posicional && usaIndices && id === "x")
          fallo(
            p,
            "Esta x no tiene índice y hay otras x numeradas. Escribe x1, x2, etc., según la columna que corresponda.",
          );
        if (
          !posicional &&
          /^x[0-9]+$/.test(id) &&
          (+id.slice(1) > d || +id.slice(1) < 1)
        )
          fallo(
            p,
            "Índice fuera de rango. Usa x1 hasta x" +
              d +
              " o agrega las ecuaciones que falten.",
            v.length,
          );
        if (posicional) {
          if (id !== "x")
            fallo(
              p,
              "En modo por posición usa solo x sin índices o desactiva el modo.",
            );
          id = "x" + ++count;
        }
        if (!vars.includes(id)) vars.push(id);
        if (vars.length > d)
          fallo(
            p,
            "Aparece otra incógnita (" +
              id +
              "). Revisa su letra o índice. Para " +
              d +
              " ecuaciones se esperan " +
              d +
              " variables.",
            v.length,
          );
        a[vars.indexOf(id)] = q(1n);
        j++;
        return a;
      }
      fallo(
        p,
        "Falta un término. Escribe un número o una incógnita y revisa los signos, por ejemplo 2x + y = 3.",
      );
    }
    function producto(depth) {
      let a = atom(depth);
      while (peek()) {
        let op = peek(),
          p = at(),
          prev = ts[j - 1].v;
        if (op === "*" || op === "/") j++;
        else if ((op === "(" || /^[a-z]/.test(op)) && /^[\d.]/.test(prev))
          op = "*";
        else break;
        let sign = peek() === "-" ? (j++, -1n) : 1n,
          b = escala(atom(depth), q(sign));
        if (op === "/") {
          if (variable(b))
            fallo(
              p,
              "El divisor debe ser un número. Escribe, por ejemplo, x/2.",
            );
          if (!b[d][0])
            fallo(
              p,
              "División entre cero. Cambia el denominador por un número distinto de cero.",
              at() - p,
            );
          a = escala(a, q(b[d][1], b[d][0]));
        } else {
          if (variable(a) && variable(b))
            fallo(
              p,
              "El producto de variables no es lineal. Usa una suma como x + y si era lo que querías escribir.",
            );
          a = variable(b) ? escala(b, a[d]) : escala(a, b[d]);
        }
      }
      return a;
    }
    function expr(depth) {
      let sign = peek() === "-" ? (j++, -1n) : 1n;
      if (sign === 1n && peek() === "+") j++;
      let a = escala(producto(depth), q(sign));
      while (["+", "-"].includes(peek())) {
        let minus = ts[j++].v === "-";
        a = suma(a, escala(producto(depth), q(minus ? -1n : 1n)));
      }
      return a;
    }
    function sobra() {
      fallo(
        at(),
        ["^", "²", "³"].includes(peek())
          ? "Hay una potencia. Este método admite solo variables de grado 1. Si era un índice, escribe x2 o x₂."
          : "Revisa «" +
              peek() +
              "». Puede faltar + o − entre términos, o sobrar un paréntesis.",
      );
    }
    let a = expr(0);
    if (peek() !== "=") sobra();
    j++;
    if (!peek())
      fallo(s.length, "Falta el lado derecho. Añade un valor después de =.", 0);
    let b = expr(0);
    if (peek()) sobra();
    if (posicional && (count !== d || /[a-z]/.test(s.slice(eq[0].p + 1))))
      fallo(
        pref.length,
        "Usa exactamente " +
          d +
          " términos con x a la izquierda, en orden. Incluye 0x para cada posición ausente.",
      );
    let result = suma(a, escala(b, q(-1n)));
    result[d] = neg(result[d]);
    return result;
  });
  if (vars.every((v) => /^x[1-5]$/.test(v) && +v[1] <= d))
    for (let k = 1; k <= d; k++) {
      if (!vars.includes("x" + k)) vars.push("x" + k);
    }
  if (vars.length !== d)
    throw Error(
      "Detecté " +
        d +
        " ecuaciones y " +
        vars.length +
        " variables (" +
        vars.join(", ") +
        "). Si falta una letra en todo el sistema, escríbela con coeficiente 0. Si todas se llaman x, activa el modo por posición.",
    );
  let orden = vars
    .slice()
    .sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
  if (vars.every((v) => "xyzwv".split("").includes(v)))
    orden.sort((a, b) => "xyzwv".indexOf(a) - "xyzwv".indexOf(b));
  return {
    matriz: filas.map((row) =>
      [...orden.map((v) => row[vars.indexOf(v)]), row[d]].map(fmt),
    ),
    orden,
  };
}
function revisar() {
  try {
    let data = interpretar($("texto").value);
    $("aviso").textContent =
      "✓ Sistema válido · Columnas en orden " + data.orden.join(" · ");
    $("aviso").style.color = "#087469";
    return data;
  } catch (e) {
    $("aviso").style.color = "#a32a37";
    $("aviso").textContent = e.message;
    if (e.inicio !== undefined) {
      $("texto").focus();
      $("texto").setSelectionRange(e.inicio, e.fin);
    }
  }
}
function cargarTexto(resolver) {
  try {
    const data = revisar();
    if (!data) return;
    fill(data.matriz, data.orden);
    $("editor").open = true;
    if (resolver) {
      solve();
      $("out").scrollIntoView({ block: "start" });
    } else $("editor").scrollIntoView();
  } catch (e) {
    $("aviso").textContent = e.message;
  }
}
function nuevaMatriz() {
  const m = Number($("size").value);
  fill(Array.from({ length: m }, () => Array(m + 1).fill("")));
  $("editor").open = true;
  $("eq").textContent = "";
  $("title").textContent = "Mi matriz de " + m + " ecuaciones";
  $("edit").querySelector("input").focus();
}
function guardar() {
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(
    new Blob([$("texto").value], { type: "text/plain;charset=utf-8" }),
  );
  enlace.download = "ejercicio.txt";
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
}
