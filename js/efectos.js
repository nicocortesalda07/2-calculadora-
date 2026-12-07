// Efectos visuales: luces, nieve, estrellas, revelado al hacer scroll,
// inclinación 3D de tarjetas y confeti. Se usa con: window.Efectos
(function () {
  "use strict";

  const COLORES = ["#ff5a36", "#ffc233", "#3ddc84", "#22e5ff"];
  const movil = window.matchMedia("(max-width: 700px)").matches;
  const puntero = window.matchMedia("(hover: hover)").matches;

  const azar = (min, max) => Math.random() * (max - min) + min;
  function crear(etiqueta, clase, padre = document.body) {
    const nodo = document.createElement(etiqueta);
    if (clase) nodo.className = clase;
    padre.appendChild(nodo);
    return nodo;
  }

  // ----- Luces navideñas en la parte superior -----
  const luces = crear("div", "luces");
  luces.setAttribute("aria-hidden", "true");
  function dibujarLuces() {
    luces.innerHTML = "";
    const total = Math.max(12, Math.floor(window.innerWidth / 26));
    for (let i = 0; i < total; i++) {
      const luz = crear("i", "", luces);
      luz.style.setProperty("--c", COLORES[i % COLORES.length]);
      luz.style.animationDelay = `${(i % 8) * 0.25}s`;
    }
  }
  dibujarLuces();
  let temporizador;
  window.addEventListener("resize", () => {
    clearTimeout(temporizador);
    temporizador = setTimeout(dibujarLuces, 200);
  });

  // ----- Nieve -----
  const nieve = crear("div", "nieve");
  nieve.setAttribute("aria-hidden", "true");
  for (let i = 0; i < (movil ? 14 : 28); i++) {
    const copo = crear("span", "copo", nieve);
    copo.textContent = "❄";
    copo.style.cssText =
      `left:${azar(0, 100)}%;font-size:${azar(10, 22)}px;opacity:${azar(0.3, 0.8)};` +
      `animation-duration:${azar(9, 20)}s;animation-delay:-${azar(0, 20)}s;--dx:${azar(-60, 60)}px`;
  }

  // ----- Estrellas que giran -----
  const estrellas = crear("div", "estrellas");
  estrellas.setAttribute("aria-hidden", "true");
  for (let i = 0; i < (movil ? 6 : 12); i++) {
    const estrella = crear("span", "estrella", estrellas);
    estrella.textContent = "✦";
    estrella.style.cssText =
      `left:${azar(2, 96)}%;top:${azar(6, 94)}%;font-size:${azar(14, 30)}px;` +
      `animation-duration:${azar(3, 7)}s;animation-delay:-${azar(0, 6)}s`;
  }

  // ----- Aparecer al hacer scroll -----
  const observador =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entradas) =>
            entradas.forEach((e) => {
              if (e.isIntersecting) {
                e.target.classList.add("visible");
                observador.unobserve(e.target);
              }
            }),
          { threshold: 0.12 }
        )
      : null;

  function observar(nodo) {
    if (observador) observador.observe(nodo);
    else nodo.classList.add("visible");
  }
  document.querySelectorAll(".revelar").forEach(observar);

  // ----- Inclinación 3D de las tarjetas con [data-tilt] -----
  let activa = null;
  function reiniciar(nodo) {
    nodo.style.setProperty("--rx", "0deg");
    nodo.style.setProperty("--ry", "0deg");
  }
  if (puntero) {
    document.addEventListener("pointermove", (e) => {
      const tarjeta = e.target.closest ? e.target.closest("[data-tilt]") : null;
      if (activa && activa !== tarjeta) reiniciar(activa);
      activa = tarjeta;
      if (!tarjeta) return;
      const caja = tarjeta.getBoundingClientRect();
      const x = (e.clientX - caja.left) / caja.width - 0.5;
      const y = (e.clientY - caja.top) / caja.height - 0.5;
      tarjeta.style.setProperty("--ry", `${x * 10}deg`);
      tarjeta.style.setProperty("--rx", `${-y * 10}deg`);
    });
    document.addEventListener("pointerleave", () => activa && reiniciar(activa));
  }

  // ----- Confeti -----
  function explosion(x, y, cantidad = 18) {
    for (let i = 0; i < cantidad; i++) {
      const pieza = crear("span", "confeti");
      const angulo = azar(0, Math.PI * 2);
      const distancia = azar(50, 130);
      pieza.style.left = `${x}px`;
      pieza.style.top = `${y}px`;
      pieza.style.background = COLORES[i % COLORES.length];
      pieza.style.setProperty("--dx", `${Math.cos(angulo) * distancia}px`);
      pieza.style.setProperty("--dy", `${Math.sin(angulo) * distancia}px`);
      pieza.addEventListener("animationend", () => pieza.remove());
    }
  }

  // ----- Números que suben animados -----
  function contar(nodo, objetivo, duracion = 800) {
    const inicio = parseFloat(nodo.textContent) || 0;
    const t0 = performance.now();
    function paso(ahora) {
      const avance = Math.min((ahora - t0) / duracion, 1);
      nodo.textContent = Math.round(inicio + (objetivo - inicio) * avance);
      if (avance < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }
  document.querySelectorAll("[data-contar]").forEach((n) => contar(n, Number(n.dataset.contar), 1200));

  // ----- Botón para activar o quitar los efectos -----
  const boton = crear("button", "toggle-efectos");
  boton.type = "button";
  boton.textContent = "✨ Efectos: sí";
  boton.addEventListener("click", () => {
    const apagado = document.body.classList.toggle("sin-efectos");
    boton.textContent = apagado ? "✨ Efectos: no" : "✨ Efectos: sí";
  });

  window.Efectos = { observar, explosion, contar };
})();
