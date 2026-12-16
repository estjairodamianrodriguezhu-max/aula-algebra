// Conserva únicamente la preferencia de color en este navegador.
try {
  document.documentElement.classList.toggle("oscuro", localStorage.getItem("aula-tema") === "oscuro");
} catch {}
function cambiarTema() {
  const oscuro = document.documentElement.classList.toggle("oscuro");
  try { localStorage.setItem("aula-tema", oscuro ? "oscuro" : "claro"); } catch {}
}
