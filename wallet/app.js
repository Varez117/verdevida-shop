/* ================= IMPORTACIONES DE FIREBASE (Módulos) ================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.5.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.5.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
} from "https://www.gstatic.com/firebasejs/10.5.0/firebase-firestore.js";

/* ================= CONFIGURACIÓN DE FIREBASE ================= */
const firebaseConfig = {
  apiKey: "AIzaSyAqwt7dm2ivriUuvSLVkjxFEfrTVkptWmg",
  authDomain: "verdevida-4def9.firebaseapp.com",
  projectId: "verdevida-4def9",
  storageBucket: "verdevida-4def9.firebasestorage.app",
  messagingSenderId: "940441742587",
  appId: "1:940441742587:web:6ec69cfad69974a479d45e",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

/* ================= VARIABLES GLOBALES ================= */
const cart = document.getElementById("carrito");
const cartIcon = document.getElementById("cart-icon");
const closeCartBtn = document.getElementById("close-cart");
const cartItemsContainer = document.querySelector(".carrito-items");
const productosContainer = document.getElementById("contenedor-productos");
const puntosHeader = document.getElementById("puntos-totales-header");

let todosLosProductos = [];
let totalPuntosUsuario =
  parseInt(localStorage.getItem("totalPuntosVerdeVida")) || 0;
let pedidoTemporal = null;
let currentUser = null;

/* ================= INICIALIZACIÓN ================= */
if (document.readyState == "loading") {
  document.addEventListener("DOMContentLoaded", ready);
} else {
  ready();
}

function ready() {
  const navMenu = document.getElementById("nav-menu");
  const navToggle = document.getElementById("nav-toggle");
  const navClose = document.getElementById("nav-close");

  if (navToggle)
    navToggle.addEventListener("click", () =>
      navMenu.classList.add("show-menu"),
    );
  if (navClose)
    navClose.addEventListener("click", () =>
      navMenu.classList.remove("show-menu"),
    );

  document
    .querySelectorAll(".nav__link")
    .forEach((n) =>
      n.addEventListener("click", () => navMenu.classList.remove("show-menu")),
    );

  const carritoGuardado = localStorage.getItem("carritoBackup");
  if (carritoGuardado && cartItemsContainer) {
    cartItemsContainer.innerHTML = carritoGuardado;
    localStorage.removeItem("carritoBackup");
  }

  actualizarUIHeader();
  cargarProductosIniciales();
  iniciarRecordatoriosCarrito();
  iniciarContador();

  if (cartItemsContainer && carritoGuardado) {
    window.actualizarTotalCarrito();
  }

  if (cartIcon)
    cartIcon.addEventListener("click", () => cart.classList.add("active-cart"));
  if (closeCartBtn)
    closeCartBtn.addEventListener("click", () =>
      cart.classList.remove("active-cart"),
    );

  const btnPagar = document.querySelector(".btn-pagar");
  if (btnPagar) btnPagar.addEventListener("click", pagarClicked);

  onAuthStateChanged(auth, async (user) => {
    if (user) {
      currentUser = user;
      document.getElementById("auth-section").classList.add("hidden");
      document.getElementById("profile-section").classList.remove("hidden");

      const primerNombre = user.displayName
        ? user.displayName.split(" ")[0]
        : "Cliente";
      document.getElementById("user-display-name").innerText =
        user.displayName || "Cliente VerdeVida";
      document.getElementById("user-display-email").innerText = user.email;

      if (user.photoURL) {
        const avatar = document.getElementById("user-avatar");
        avatar.src = user.photoURL;
        avatar.style.display = "block";
      }

      await sincronizarDatosUsuario(user);

      // Verificamos la bandera para mostrar la bienvenida
      if (sessionStorage.getItem("justLoggedIn") === "true") {
        mostrarToast(
          `<i class='ri-user-smile-line'></i> ¡Hola, ${primerNombre}! Has iniciado sesión.`,
        );
        sessionStorage.removeItem("justLoggedIn"); // Limpiamos la bandera
      }
    } else {
      currentUser = null;
      document.getElementById("auth-section").classList.remove("hidden");
      document.getElementById("profile-section").classList.add("hidden");
      document.getElementById("user-avatar").style.display = "none";

      totalPuntosUsuario = 0;
      localStorage.removeItem("totalPuntosVerdeVida");

      actualizarUIHeader();
      window.actualizarTotalCarrito();
    }
  });
}

/* ================= AUTENTICACIÓN Y PERSISTENCIA ================= */

async function sincronizarDatosUsuario(user) {
  try {
    const userRef = doc(db, "usuarios", user.uid);
    const docSnap = await getDoc(userRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      totalPuntosUsuario = data.puntos || 0;
      if (data.direccion) {
        document.getElementById("perf-direccion").value = data.direccion;
      }
    } else {
      await setDoc(userRef, {
        nombre: user.displayName || "Sin nombre",
        email: user.email,
        puntos: totalPuntosUsuario,
        direccion: "",
      });
    }
    localStorage.setItem("totalPuntosVerdeVida", totalPuntosUsuario);
    actualizarUIHeader();
    window.actualizarTotalCarrito();
  } catch (error) {
    console.error("Error sincronizando:", error);
  }
}

window.guardarDatosEnvio = async function (e) {
  e.preventDefault();
  const direccion = document.getElementById("perf-direccion").value;

  if (currentUser) {
    try {
      const userRef = doc(db, "usuarios", currentUser.uid);
      await setDoc(userRef, { direccion: direccion }, { merge: true });
      mostrarToast(
        "<i class='ri-map-pin-line'></i> Dirección guardada correctamente",
      );
    } catch (error) {
      if (error.code === "permission-denied") {
        mostrarToast(
          "<i class='ri-error-warning-line'></i> Error: Permisos de base de datos denegados",
        );
      } else {
        mostrarToast(
          "<i class='ri-error-warning-line'></i> Error interno al guardar",
        );
      }
    }
  } else {
    mostrarToast("Debes iniciar sesión para guardar.");
  }
};

window.handleGoogleLogin = async function () {
  try {
    await signInWithPopup(auth, provider);

    if (cartItemsContainer && cartItemsContainer.innerHTML.trim() !== "") {
      localStorage.setItem("carritoBackup", cartItemsContainer.innerHTML);
    }

    // Levantamos la bandera de inicio de sesión reciente
    sessionStorage.setItem("justLoggedIn", "true");

    window.location.reload();
  } catch (error) {
    console.error("Error con Google Auth:", error);
    mostrarToast("<i class='ri-error-warning-line'></i> Error con Google Auth");
  }
};

window.handleLogout = async function () {
  try {
    await signOut(auth);
    localStorage.removeItem("totalPuntosVerdeVida");
    localStorage.removeItem("carritoBackup");
    window.location.reload();
  } catch (error) {
    console.error(error);
  }
};

/* ================= UI, PRODUCTOS Y CARRITO ================= */

function mostrarToast(mensaje) {
  const toast = document.createElement("div");
  toast.className = "toast-centered";
  toast.innerHTML = mensaje;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add("show"), 10);
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 1800);
}

function actualizarUIHeader() {
  if (puntosHeader) puntosHeader.innerText = totalPuntosUsuario;
}

window.abrirModalPerfil = function () {
  const modal = document.getElementById("modal-perfil");
  if (modal) modal.style.display = "flex";
};

window.cerrarModalPerfil = function () {
  const modal = document.getElementById("modal-perfil");
  if (modal) modal.style.display = "none";
};

window.addEventListener("click", function (event) {
  const modalPerfil = document.getElementById("modal-perfil");
  const modalConf = document.getElementById("modal-confirmacion");
  if (event.target === modalPerfil) window.cerrarModalPerfil();
  if (event.target === modalConf) modalConf.style.display = "none";
});

async function cargarProductosIniciales() {
  try {
    const response = await fetch("productos.json");
    todosLosProductos = await response.json();
    window.filtrarProductos("all");
  } catch (error) {
    console.error("Error cargando productos:", error);
  }
}

window.filtrarProductos = function (categoria) {
  document.querySelectorAll(".filtro-btn").forEach((btn) => {
    if (
      btn.innerText.toLowerCase() === categoria.toLowerCase() ||
      (categoria === "all" && btn.innerText === "Todos")
    ) {
      btn.classList.add("active-filtro");
    } else {
      btn.classList.remove("active-filtro");
    }
  });
  renderizarProductos(
    categoria === "all"
      ? todosLosProductos
      : todosLosProductos.filter((p) => p.categoria === categoria),
  );
};

function generarEstrellas(rating) {
  let estrellas = "";
  const entero = Math.floor(rating);
  for (let i = 1; i <= 5; i++) {
    estrellas +=
      i <= entero
        ? '<i class="ri-star-fill" style="color: #f1c40f;"></i>'
        : '<i class="ri-star-line" style="color: #ccc;"></i>';
  }
  return estrellas;
}

function renderizarProductos(listaProductos) {
  if (!productosContainer) return;
  productosContainer.innerHTML = "";
  listaProductos.forEach((prod) => {
    let stockHTML =
      prod.stock === 0
        ? `<div class="stock-badge stock-danger">¡Agotado!</div>`
        : prod.stock < 5
          ? `<div class="stock-badge stock-warning">¡Solo quedan ${prod.stock}!</div>`
          : `<div class="stock-spacer"></div>`;
    let precioHTML = prod.precio_original
      ? `<span class="precio-original">$${prod.precio_original.toFixed(2)}</span><span class="precio-item" style="color: #e74c3c;">$${prod.precio.toFixed(2)}</span>`
      : `<span class="precio-item">$${prod.precio.toFixed(2)}</span>`;

    const div = document.createElement("div");
    div.classList.add("item");
    div.innerHTML = `
            <div class="card-inner" id="card-${prod.id}">
                <div class="card-front">
                    ${prod.descuento_porcentaje ? `<div class="descuento-badge">-${prod.descuento_porcentaje}%</div>` : ""}
                    <div class="img-placeholder" onclick="voltearTarjeta('${prod.id}')"><i class="${prod.icono}"></i></div>
                    <span class="titulo-item">${prod.nombre}</span>
                    <div class="rating-box">${generarEstrellas(prod.rating)} <small>(${prod.reviews})</small></div>
                    <div style="text-align:center; min-height: 90px; margin-bottom: 10px;">
                        ${stockHTML}
                        <div style="margin-bottom: 5px;">${precioHTML}</div>
                        ${prod.stock_oferta ? `<span class="oferta-urgencia">¡Quedan ${prod.stock_oferta} a precio especial!</span>` : ""}
                    </div>
                    <button class="boton-item ${prod.stock === 0 ? "boton-disabled" : ""}" 
                        ${prod.stock === 0 ? "disabled" : `onclick="agregarAlCarritoClicked('${prod.nombre}', '${prod.precio}', '${prod.id}', '${prod.peso_gr}', '${prod.dias_entrega}', '${prod.puntos}')"`}>
                        ${prod.stock === 0 ? "Sin Stock" : "Agregar"}
                    </button>
                </div>
                <div class="card-back" onclick="voltearTarjeta('${prod.id}')">
                    <h3>${prod.nombre}</h3>
                    <p>${prod.descripcion || "Producto artesanal de VerdeVida."}</p>
                    <div style="margin-top:10px; font-size:0.75rem; color:var(--first-color);"><strong>+${prod.puntos} VerdePoints</strong></div>
                    <span class="volver-txt"><i class="ri-arrow-go-back-line"></i> Volver</span>
                </div>
            </div>`;
    productosContainer.append(div);
  });
}

window.voltearTarjeta = function (id) {
  const cardInner = document.getElementById(`card-${id}`);
  if (cardInner) cardInner.classList.toggle("is-flipped");
};

window.agregarAlCarritoClicked = function (
  titulo,
  precio,
  id,
  peso,
  dias,
  puntos,
) {
  var nombresItemsCarrito = cartItemsContainer.getElementsByClassName(
    "carrito-item-titulo",
  );
  for (var i = 0; i < nombresItemsCarrito.length; i++) {
    if (nombresItemsCarrito[i].innerText === titulo) {
      mostrarToast(
        "<i class='ri-error-warning-line'></i> Ya está en el carrito",
      );
      return;
    }
  }

  var item = document.createElement("div");
  item.classList.add("carrito-item");
  item.dataset.peso = peso;
  item.dataset.dias = dias;
  item.dataset.puntos = puntos;

  item.innerHTML = `
        <i class="ri-shopping-bag-3-fill" style="font-size: 2rem; color: var(--first-color); margin-right: 10px;"></i>
        <div class="carrito-item-detalles">
            <span class="carrito-item-titulo">${titulo}</span>
            <div class="selector-cantidad">
                <i class="fa-solid fa-minus restar-cantidad" onclick="cambiarCantidad(event, -1)"></i>
                <input type="text" value="1" class="carrito-item-cantidad" disabled>
                <i class="fa-solid fa-plus sumar-cantidad" onclick="cambiarCantidad(event, 1)"></i>
            </div>
            <span class="carrito-item-precio">$${parseFloat(precio).toFixed(2)}</span>
        </div>
        <button class="btn-eliminar" onclick="eliminarItemCarrito(event)"><i class="fa-solid fa-trash"></i></button>
    `;
  cartItemsContainer.append(item);
  window.actualizarTotalCarrito();
  mostrarToast("<i class='ri-shopping-cart-2-line'></i> Agregado");
};

window.cambiarCantidad = function (event, cambio) {
  const input = event.target.parentElement.querySelector(
    ".carrito-item-cantidad",
  );
  let nuevaVal = parseInt(input.value) + cambio;
  if (nuevaVal >= 1) {
    input.value = nuevaVal;
    window.actualizarTotalCarrito();
  }
};

window.eliminarItemCarrito = function (event) {
  event.target.closest(".carrito-item").remove();
  window.actualizarTotalCarrito();
};

window.actualizarTotalCarrito = function () {
  var carritoItems = document.getElementsByClassName("carrito-item");
  var subtotal = 0,
    pesoTotal = 0,
    puntosARecibir = 0,
    totalCantidad = 0;

  for (let item of carritoItems) {
    let precio = parseFloat(
      item.querySelector(".carrito-item-precio").innerText.replace("$", ""),
    );
    let cant = parseInt(item.querySelector(".carrito-item-cantidad").value);
    subtotal += precio * cant;
    pesoTotal += parseFloat(item.dataset.peso) * cant;
    puntosARecibir += parseInt(item.dataset.puntos) * cant;
    totalCantidad += cant;
  }

  const cartBadge = document.getElementById("cart-badge");
  if (cartBadge) {
    cartBadge.innerText = totalCantidad;
    cartBadge.style.display = totalCantidad > 0 ? "flex" : "none";
  }

  let costoEnvio =
    subtotal > 999 ? 0 : subtotal > 0 ? (pesoTotal > 1000 ? 150 : 85) : 0;
  let descuentoPuntos = 0;

  const usarPuntosCheckbox = document.getElementById("usar-puntos-checkbox");

  if (subtotal > 0 && totalPuntosUsuario > 0 && currentUser) {
    document.getElementById("seccion-canje").style.display = "block";
    document.getElementById("puntos-disponibles-txt").innerText =
      totalPuntosUsuario;
    if (usarPuntosCheckbox && usarPuntosCheckbox.checked) {
      document.getElementById("fila-descuento-puntos").style.display = "flex";
      descuentoPuntos = Math.min(
        totalPuntosUsuario / 10,
        subtotal + costoEnvio,
      );
      document.getElementById("carrito-descuento-puntos").innerText =
        `-$${descuentoPuntos.toFixed(2)}`;
    } else {
      document.getElementById("fila-descuento-puntos").style.display = "none";
    }
  } else {
    document.getElementById("seccion-canje").style.display = "none";
    document.getElementById("fila-descuento-puntos").style.display = "none";
    if (usarPuntosCheckbox) usarPuntosCheckbox.checked = false;
  }

  document.getElementsByClassName("carrito-precio-subtotal")[0].innerText =
    "$" + subtotal.toFixed(2);
  document.getElementsByClassName("carrito-precio-envio")[0].innerText =
    subtotal > 999 ? "¡GRATIS!" : `$${costoEnvio.toFixed(2)}`;
  document.getElementById("peso-total-display").innerText = pesoTotal;
  document.getElementById("puntos-carrito-ganar").innerText = puntosARecibir;
  document.getElementsByClassName("carrito-precio-total")[0].innerText =
    "$" + (subtotal + costoEnvio - descuentoPuntos).toFixed(2);
};

function pagarClicked() {
  const items = document.getElementsByClassName("carrito-item");
  if (items.length === 0) {
    mostrarToast("Carrito vacío");
    return;
  }
  if (!currentUser) {
    mostrarToast("Inicia sesión para comprar");
    window.abrirModalPerfil();
    return;
  }

  cart.classList.remove("active-cart");
  let subtotal = 0,
    peso = 0,
    puntosG = 0,
    nombres = [];

  for (let item of items) {
    let p = parseFloat(
      item.querySelector(".carrito-item-precio").innerText.replace("$", ""),
    );
    let c = parseInt(item.querySelector(".carrito-item-cantidad").value);
    subtotal += p * c;
    peso += parseFloat(item.dataset.peso) * c;
    puntosG += parseInt(item.dataset.puntos) * c;
    nombres.push(
      `${c}x ${item.querySelector(".carrito-item-titulo").innerText}`,
    );
  }

  let envio = subtotal > 999 ? 0 : peso > 1000 ? 150 : 85;
  const checkboxPuntos = document.getElementById("usar-puntos-checkbox");
  let desc =
    checkboxPuntos && checkboxPuntos.checked
      ? Math.min(totalPuntosUsuario / 10, subtotal + envio)
      : 0;

  pedidoTemporal = {
    id: "VERDE-" + Math.floor(Math.random() * 10000) + "-MX",
    uid: currentUser.uid,
    subtotal: subtotal.toFixed(2),
    envio: envio.toFixed(2),
    total: (subtotal + envio - desc).toFixed(2),
    puntosGanados: puntosG,
    puntosUsados: Math.floor(desc * 10),
    productos: nombres,
    cliente: currentUser.displayName || currentUser.email,
  };

  document.getElementById("conf-subtotal").innerText =
    `$${pedidoTemporal.subtotal}`;
  document.getElementById("conf-envio").innerText =
    envio === 0 ? "¡GRATIS!" : `$${pedidoTemporal.envio}`;
  document.getElementById("conf-total").innerText = `$${pedidoTemporal.total}`;
  document.getElementById("conf-fila-desc").style.display =
    desc > 0 ? "flex" : "none";
  if (desc > 0)
    document.getElementById("conf-descuento").innerText =
      `-$${desc.toFixed(2)}`;

  document.getElementById("modal-confirmacion").style.display = "flex";
}

window.confirmarPedidoFinal = async function () {
  if (!pedidoTemporal) return;
  totalPuntosUsuario =
    totalPuntosUsuario -
    pedidoTemporal.puntosUsados +
    pedidoTemporal.puntosGanados;
  localStorage.setItem("totalPuntosVerdeVida", totalPuntosUsuario);
  localStorage.setItem("pedidoVerdeVida", JSON.stringify(pedidoTemporal));
  if (currentUser) {
    await setDoc(
      doc(db, "usuarios", currentUser.uid),
      { puntos: totalPuntosUsuario },
      { merge: true },
    );
  }
  window.location.href = "pago.html";
};

function iniciarRecordatoriosCarrito() {
  setInterval(() => {
    if (cartItemsContainer.getElementsByClassName("carrito-item").length > 0) {
      mostrarToast(
        "<i class='ri-shopping-bag-3-line'></i> ¡Tus plantas te esperan!",
      );
    }
  }, 50000);
}

function iniciarContador() {
  const display = document.getElementById("contador-minutos");
  if (!display) return;
  let end =
    sessionStorage.getItem("ofertaVerdeVidaEndTime") || Date.now() + 600000;
  sessionStorage.setItem("ofertaVerdeVidaEndTime", end);
  setInterval(() => {
    let t = Math.max(0, Math.floor((end - Date.now()) / 1000));
    display.textContent = `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  }, 1000);
}
