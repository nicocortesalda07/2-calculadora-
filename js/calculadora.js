const pantallaResultado = document.getElementById("resultado");
const pantallaOperacion = document.getElementById("operacion");
const listaHistorial = document.getElementById("lista-historial");
const statOps = document.getElementById("stat-ops");
const statHist = document.getElementById("stat-hist");
const statUltimo = document.getElementById("stat-ultimo");
const botonesOperador = document.querySelectorAll("[data-operador]");

const SIMBOLOS = { "+": "+", "-": "−", "*": "×", "/": "÷" };
const MAX_HISTORIAL = 8;

let actual = "0";        // número que se está escribiendo
let anterior = null;     // primer número de la operación
let operador = null;     // operación pendiente
let reiniciar = false;   // true cuando se acaba de mostrar un resultado
let historial = [];
let totalOperaciones = 0;

// ---------- Operaciones ----------
function operar(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/":
      if (b === 0) throw new Error("No se puede dividir entre cero");
      return a / b;
  }
}

function formatear(numero) {
  return String(parseFloat(numero.toFixed(10)));
}

// ---------- Pantalla ----------
function animarResultado() {
  pantallaResultado.classList.remove("pop");
  void pantallaResultado.offsetWidth; // reinicia la animación
  pantallaResultado.classList.add("pop");
}

function marcarOperador(op) {
  botonesOperador.forEach((b) => b.classList.toggle("activo", b.dataset.operador === op));
}

function actualizarPantalla() {
  pantallaResultado.textContent = actual;
  pantallaResultado.classList.remove("error");
  pantallaOperacion.textContent = operador !== null ? `${anterior} ${SIMBOLOS[operador]}` : "";
  marcarOperador(operador);
}

// ---------- Historial y estadísticas ----------
function renderHistorial() {
  listaHistorial.innerHTML = "";

  if (historial.length === 0) {
    const vacio = document.createElement("li");
    vacio.className = "vacio";
    vacio.textContent = "Aún no hay operaciones.";
    listaHistorial.appendChild(vacio);
    return;
  }

  historial.forEach((item) => {
    const li = document.createElement("li");
    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = `${item.texto} ${item.resultado}`;
    boton.addEventListener("click", () => {
      actual = item.resultado;
      anterior = null;
      operador = null;
      reiniciar = true;
      actualizarPantalla();
      animarResultado();
    });
    li.appendChild(boton);
    listaHistorial.appendChild(li);
  });
}

function actualizarEstadisticas() {
  window.Efectos.contar(statOps, totalOperaciones, 500);
  window.Efectos.contar(statHist, historial.length, 500);
  statUltimo.textContent = historial.length ? historial[0].resultado : "–";
}

function registrar(texto, resultado) {
  historial.unshift({ texto, resultado });
  historial = historial.slice(0, MAX_HISTORIAL);
  totalOperaciones++;
  renderHistorial();
  actualizarEstadisticas();
}

// ---------- Acciones ----------
function ingresarNumero(digito) {
  if (reiniciar || actual === "0") {
    actual = digito;
    reiniciar = false;
  } else if (actual.length < 15) {
    actual += digito;
  }
  actualizarPantalla();
}

function ingresarPunto() {
  if (reiniciar) {
    actual = "0";
    reiniciar = false;
  }
  if (!actual.includes(".")) actual += ".";
  actualizarPantalla();
}

function elegirOperador(op) {
  if (operador !== null && !reiniciar) calcular();
  anterior = actual;
  operador = op;
  reiniciar = true;
  actualizarPantalla();
}

function calcular() {
  if (operador === null) return;

  const texto = `${anterior} ${SIMBOLOS[operador]} ${actual} =`;
  try {
    const resultado = formatear(operar(parseFloat(anterior), parseFloat(actual), operador));
    registrar(texto, resultado);
    pantallaOperacion.textContent = texto;
    actual = resultado;
    pantallaResultado.textContent = actual;
    pantallaResultado.classList.remove("error");
    animarResultado();

    const caja = document.querySelector(".igual").getBoundingClientRect();
    window.Efectos.explosion(caja.left + caja.width / 2, caja.top + caja.height / 2, 10);
  } catch (error) {
    actual = "0";
    pantallaOperacion.textContent = "";
    pantallaResultado.textContent = error.message;
    pantallaResultado.classList.add("error");
  }

  anterior = null;
  operador = null;
  reiniciar = true;
  marcarOperador(null);
}

function porcentaje() {
  actual = formatear(parseFloat(actual) / 100);
  actualizarPantalla();
}

function borrarUno() {
  if (reiniciar) return;
  actual = actual.length > 1 ? actual.slice(0, -1) : "0";
  actualizarPantalla();
}

function limpiar() {
  actual = "0";
  anterior = null;
  operador = null;
  reiniciar = false;
  actualizarPantalla();
}

function borrarHistorial() {
  historial = [];
  renderHistorial();
  actualizarEstadisticas();
}

// ---------- Eventos ----------
document.querySelector(".teclas").addEventListener("click", (e) => {
  const boton = e.target.closest("button");
  if (!boton) return;

  if (boton.dataset.numero) return ingresarNumero(boton.dataset.numero);
  if (boton.dataset.operador) return elegirOperador(boton.dataset.operador);

  const acciones = { punto: ingresarPunto, igual: calcular, limpiar, borrar: borrarUno, porcentaje };
  acciones[boton.dataset.accion]?.();
});

document.getElementById("btn-borrar-historial").addEventListener("click", borrarHistorial);

// Soporte de teclado
document.addEventListener("keydown", (e) => {
  if (/^[0-9]$/.test(e.key)) ingresarNumero(e.key);
  else if (e.key === "." || e.key === ",") ingresarPunto();
  else if (["+", "-", "*", "/"].includes(e.key)) elegirOperador(e.key);
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); calcular(); }
  else if (e.key === "Backspace") borrarUno();
  else if (e.key === "Escape") limpiar();
});

renderHistorial();
