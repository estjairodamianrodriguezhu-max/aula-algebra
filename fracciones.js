// Aritmética exacta con pares de enteros grandes [numerador, denominador].
function gcd(a, b) {
  return b ? gcd(b, a % b) : a;
}
function q(a, b = 1n) {
  if (!b) throw Error("El denominador debe ser distinto de cero.");
  let d = gcd(a < 0n ? -a : a, b < 0n ? -b : b) * (b < 0n ? -1n : 1n);
  return [a / d, b / d];
}
function read(s) {
  s = s.trim().replace(",", ".").replace("−", "-");
  if (/^[+-]?\d+\/\d+$/.test(s)) return q(...s.split("/").map(BigInt));
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(s))
    throw Error("Completa todas las casillas con números válidos.");
  return q(
    BigInt(s.replace(".", "")),
    10n ** BigInt((s.split(".")[1] || "").length),
  );
}
const fmt = ([a, b]) => a + (b === 1n ? "" : "/" + b),
  mul = ([a, b], [c, d]) => q(a * c, b * d),
  add = ([a, b], [c, d]) => q(a * d + b * c, b * d),
  neg = ([a, b]) => [-a, b];
