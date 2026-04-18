document.addEventListener("DOMContentLoaded", () => {
  // ----------------------------------------------------
  // INICIALIZACIÓN Y DATOS DEL PEDIDO
  // ----------------------------------------------------
  const pedido = JSON.parse(localStorage.getItem("pedidoVerdeVida"));
  if (!pedido) {
    window.location.href = "wallet.html";
    return;
  }

  const totalCompraNumerico = parseFloat(pedido.total);

  // Llenar resumen lateral
  document.getElementById("pago-subtotal").innerText = `$${pedido.subtotal}`;
  document.getElementById("pago-envio").innerText =
    pedido.envio == "0.00" ? "¡GRATIS!" : `$${pedido.envio}`;
  document.getElementById("pago-total").innerText = `$${pedido.total}`;

  // Llenar los botones de pago con el total
  document.getElementById("btn-total-text").innerText = `$${pedido.total}`;
  document.getElementById("btn-total-text-saved").innerText =
    `$${pedido.total}`;
  document.getElementById("btn-total-text-transfer").innerText =
    `$${pedido.total}`;
  document.getElementById("btn-total-text-cash").innerText = `$${pedido.total}`;

  if (parseFloat(pedido.descuento) > 0) {
    document.getElementById("fila-descuento").style.display = "flex";
    document.getElementById("pago-descuento").innerText =
      `-$${pedido.descuento}`;
  }

  const listaDiv = document.getElementById("resumen-lista");
  pedido.productos.forEach((prod) => {
    const item = document.createElement("div");
    item.className = "resumen-item";
    item.innerHTML = `<i class="ri-shopping-bag-3-line"></i> <span>${prod}</span>`;
    listaDiv.appendChild(item);
  });

  // ----------------------------------------------------
  // LÓGICA DEL SELECTOR DE MÉTODOS DE PAGO
  // ----------------------------------------------------
  const methodLabels = document.querySelectorAll(".method-label");
  const methodSections = document.querySelectorAll(".method-section");

  methodLabels.forEach((label) => {
    label.addEventListener("click", function () {
      methodLabels.forEach((l) => l.classList.remove("active"));
      methodSections.forEach((s) => (s.style.display = "none"));

      this.classList.add("active");
      const targetId = this.getAttribute("data-target");
      document.getElementById(targetId).style.display = "block";
    });
  });

  // ----------------------------------------------------
  // LÓGICA DE TARJETA GUARDADA Y NAVEGACIÓN
  // ----------------------------------------------------
  const savedCardContainer = document.getElementById("saved-card-container");
  const newCardContainer = document.getElementById("new-card-container");
  const btnUseNew = document.getElementById("btn-use-new");
  const btnPaySaved = document.getElementById("btn-pay-saved");
  const btnBackToSaved = document.getElementById("btn-back-to-saved");

  function verificarTarjetaGuardada() {
    const token = localStorage.getItem("VerdeVida_SavedCardToken");
    if (token) {
      const cardData = JSON.parse(token);

      document.getElementById("saved-card-brand").innerText = cardData.marca;
      document.getElementById("saved-card-last4").innerText = cardData.ultimos4;
      document.getElementById("saved-card-bankname").innerText =
        cardData.banco || "Mi Tarjeta";

      const iconEl = document.getElementById("saved-card-icon");
      if (cardData.marca === "Visa")
        iconEl.innerHTML = '<i class="ri-visa-line"></i>';
      else if (cardData.marca === "Mastercard")
        iconEl.innerHTML = '<i class="ri-mastercard-fill"></i>';
      else if (cardData.marca === "Amex")
        iconEl.innerHTML = "<strong>AMEX</strong>";

      savedCardContainer.style.display = "block";
      newCardContainer.style.display = "none";
      btnBackToSaved.style.display = "inline-flex";
    }
  }

  verificarTarjetaGuardada();

  btnUseNew.addEventListener("click", () => {
    savedCardContainer.style.display = "none";
    newCardContainer.style.display = "block";
  });

  btnBackToSaved.addEventListener("click", () => {
    newCardContainer.style.display = "none";
    savedCardContainer.style.display = "block";
  });

  btnPaySaved.addEventListener("click", () => {
    btnPaySaved.disabled = true;
    document.getElementById("btn-text-saved").innerText = "Procesando...";
    document.getElementById("btn-spinner-saved").style.display = "inline-block";

    setTimeout(() => {
      mostrarToast("¡Pago procesado con tarjeta guardada!", true);
      setTimeout(() => {
        window.location.href = "rastreo.html";
      }, 1500);
    }, 1500);
  });

  // ----------------------------------------------------
  // LÓGICA GENERACIÓN DE TRANSFERENCIA Y EFECTIVO
  // ----------------------------------------------------
  const btnTransfer = document.getElementById("btn-submit-transfer");
  const btnCash = document.getElementById("btn-submit-cash");

  const transferInfo = document.getElementById("transfer-info");
  const transferGenerated = document.getElementById("transfer-generated");
  const cashInfo = document.getElementById("cash-info");
  const cashGenerated = document.getElementById("cash-generated");

  btnTransfer.addEventListener("click", () => {
    btnTransfer.disabled = true;
    document.getElementById("btn-text-transfer").innerText =
      "Generando CLABE...";
    document.getElementById("btn-spinner-transfer").style.display =
      "inline-block";

    setTimeout(() => {
      mostrarToast("¡CLABE generada con éxito!", true);

      btnTransfer.style.display = "none";
      transferInfo.style.display = "none";

      const randomClabe =
        "6461 8011 " + Math.floor(1000000000 + Math.random() * 9000000000);
      document.getElementById("clabe-text").innerText = randomClabe;
      document.getElementById("transfer-amount-text").innerText =
        `$${pedido.total}`;

      transferGenerated.style.display = "block";
    }, 1500);
  });

  btnCash.addEventListener("click", () => {
    btnCash.disabled = true;
    document.getElementById("btn-text-cash").innerText = "Generando Ficha...";
    document.getElementById("btn-spinner-cash").style.display = "inline-block";

    setTimeout(() => {
      mostrarToast("¡Ficha de pago generada!", true);

      btnCash.style.display = "none";
      cashInfo.style.display = "none";

      // Obtener tienda seleccionada
      const selectedStore = document.getElementById("cash-store-select").value;
      document.getElementById("generated-store-name").innerText = selectedStore;

      // Generar 14 dígitos aleatorios
      let rawBarcodeNum = "";
      for (let i = 0; i < 14; i++) {
        rawBarcodeNum += Math.floor(Math.random() * 10);
      }

      // Renderizar código de barras usando JsBarcode
      JsBarcode("#real-barcode", rawBarcodeNum, {
        format: "CODE128",
        lineColor: "#111827",
        width: 2.5,
        height: 60,
        displayValue: true,
        fontSize: 16,
        margin: 10,
        textMargin: 6,
      });

      document.getElementById("cash-amount-text").innerText =
        `$${pedido.total}`;
      cashGenerated.style.display = "block";
    }, 1500);
  });

  // ----------------------------------------------------
  // REFERENCIAS AL DOM (FORMULARIO NUEVO TARJETA)
  // ----------------------------------------------------
  const form = document.getElementById("form-tarjeta");
  const inputCardName = document.getElementById("card-name");
  const inputCardNumber = document.getElementById("card-number");
  const inputCardExpiry = document.getElementById("card-expiry");
  const inputCardCvv = document.getElementById("card-cvv");
  const saveCardCheckbox = document.getElementById("save-card-check");
  const btnSubmit = document.getElementById("btn-submit");

  const card3dInner = document.getElementById("card-3d-inner");
  const displayLogo = document.getElementById("card-logo-3d");
  const displayNumber = document.getElementById("display-number");
  const displayName = document.getElementById("display-name");
  const displayExpiry = document.getElementById("display-expiry");
  const displayCvv = document.getElementById("display-cvv");

  const binInfoContainer = document.getElementById("bin-info-container");
  const binBank = document.getElementById("bin-bank");
  const binLevel = document.getElementById("bin-level");

  const binDatabase = {
    415231: { bank: "BBVA", level: "Platinum" },
    491566: { bank: "Banorte", level: "Clásica" },
    549138: { bank: "Santander", level: "Oro" },
    400375: { bank: "NuBank", level: "Gold" },
    376699: { bank: "American Express", level: "Platinum" },
  };

  let bancoActualDetectado = "";

  function checkBIN(number) {
    const binStr = number.replace(/\s/g, "").substring(0, 6);
    if (binStr.length === 6 && binDatabase[binStr]) {
      bancoActualDetectado = binDatabase[binStr].bank;
      binBank.innerText = binDatabase[binStr].bank;
      binLevel.innerText = binDatabase[binStr].level;
      binInfoContainer.style.display = "block";
    } else {
      bancoActualDetectado = "";
      binInfoContainer.style.display = "none";
    }
  }

  // ----------------------------------------------------
  // EVENTOS Y ANIMACIONES 3D
  // ----------------------------------------------------
  inputCardCvv.addEventListener("focus", () =>
    card3dInner.classList.add("is-flipped"),
  );
  inputCardCvv.addEventListener("blur", () =>
    card3dInner.classList.remove("is-flipped"),
  );

  inputCardName.addEventListener("input", (e) => {
    displayName.innerText = e.target.value.toUpperCase() || "TU NOMBRE";
  });

  inputCardCvv.addEventListener("input", function (e) {
    e.target.value = e.target.value.replace(/\D/g, "");
    displayCvv.innerText = e.target.value || "***";
    quitarError(this);
  });

  inputCardExpiry.addEventListener("input", function (e) {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length >= 2)
      value = value.substring(0, 2) + "/" + value.substring(2, 4);
    e.target.value = value;
    displayExpiry.innerText = value || "MM/AA";
    quitarError(this);
  });

  inputCardNumber.addEventListener("input", function (e) {
    let value = e.target.value.replace(/\D/g, "");

    let formattedValue = "";
    for (let i = 0; i < value.length; i++) {
      if (i > 0 && i % 4 === 0) formattedValue += " ";
      formattedValue += value[i];
    }
    e.target.value = formattedValue;
    displayNumber.innerText = formattedValue || "#### #### #### ####";
    quitarError(this);

    const brandIcon = document.getElementById("card-brand-icon");
    if (/^4/.test(value)) {
      brandIcon.innerHTML = `<i class="ri-visa-line"></i>`;
      displayLogo.innerHTML = `<i class="ri-visa-line"></i>`;
      inputCardCvv.maxLength = 3;
    } else if (/^5[1-5]/.test(value)) {
      brandIcon.innerHTML = `<i class="ri-mastercard-fill"></i>`;
      displayLogo.innerHTML = `<i class="ri-mastercard-fill"></i>`;
      inputCardCvv.maxLength = 3;
    } else if (/^3[47]/.test(value)) {
      brandIcon.innerHTML = `<strong>AMEX</strong>`;
      displayLogo.innerHTML = `<strong>AMEX</strong>`;
      inputCardCvv.maxLength = 4;
    } else {
      brandIcon.innerHTML = `<i class="ri-bank-card-line"></i>`;
      displayLogo.innerHTML = `<i class="ri-bank-card-line"></i>`;
      inputCardCvv.maxLength = 3;
    }

    checkBIN(value);

    if (value.length >= 15) {
      evaluarMSI(luhnCheck(value));
    } else {
      evaluarMSI(false);
    }
  });

  // ----------------------------------------------------
  // VALIDACIÓN LUHN Y FECHA
  // ----------------------------------------------------
  function luhnCheck(num) {
    let arr = (num + "")
      .split("")
      .reverse()
      .map((x) => parseInt(x));
    let lastDigit = arr.splice(0, 1)[0];
    let sum = arr.reduce(
      (acc, val, i) => (i % 2 !== 0 ? acc + val : acc + ((val * 2) % 9) || 9),
      0,
    );
    sum += lastDigit;
    return sum % 10 === 0;
  }

  function validarFechaVencimiento(fechaStr) {
    if (fechaStr.length !== 5) return false;
    const [mes, anio] = fechaStr.split("/");
    const mesInt = parseInt(mes, 10);
    const anioInt = parseInt("20" + anio, 10);
    if (mesInt < 1 || mesInt > 12) return false;
    const hoy = new Date();
    const fechaVencimiento = new Date(anioInt, mesInt, 0);
    return fechaVencimiento >= hoy;
  }

  function quitarError(inputElement) {
    inputElement.parentElement.parentElement.classList.remove("input-invalid");
  }

  const msiContainer = document.getElementById("msi-container");
  const msiSelector = document.getElementById("msi-selector");

  function evaluarMSI(esValida) {
    if (esValida && totalCompraNumerico >= 300) {
      msiSelector.innerHTML = `
                <option value="1">1 pago de $${totalCompraNumerico.toFixed(2)}</option>
                <option value="3">3 MSI de $${(totalCompraNumerico / 3).toFixed(2)}</option>
                <option value="6">6 MSI de $${(totalCompraNumerico / 6).toFixed(2)}</option>
            `;
      msiContainer.style.display = "block";
    } else {
      msiContainer.style.display = "none";
    }
  }

  function mostrarToast(mensaje, esExito = false) {
    const toast = document.getElementById("toast-pago");
    toast.innerText = mensaje;
    toast.style.background = esExito ? "#10b981" : "#ef4444";
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3500);
  }

  // ----------------------------------------------------
  // SUBMIT DEL FORMULARIO NUEVO (TARJETA)
  // ----------------------------------------------------
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let isValid = true;

    const numeroLimpio = inputCardNumber.value.replace(/\s/g, "");
    if (numeroLimpio.length < 15 || !luhnCheck(numeroLimpio)) {
      inputCardNumber.parentElement.parentElement.classList.add(
        "input-invalid",
      );
      isValid = false;
    }

    if (!validarFechaVencimiento(inputCardExpiry.value)) {
      inputCardExpiry.parentElement.classList.add("input-invalid");
      isValid = false;
    }

    if (inputCardCvv.value.length < inputCardCvv.maxLength) {
      inputCardCvv.parentElement.classList.add("input-invalid");
      isValid = false;
    }

    if (!isValid) {
      mostrarToast("Por favor, revisa los datos de tu tarjeta.");
      return;
    }

    // GUARDADO DE TARJETA EN LOCALSTORAGE
    if (saveCardCheckbox.checked) {
      const savedCardToken = {
        titular: inputCardName.value,
        ultimos4: numeroLimpio.slice(-4),
        marca: /^4/.test(numeroLimpio)
          ? "Visa"
          : /^5/.test(numeroLimpio)
            ? "Mastercard"
            : /^3/.test(numeroLimpio)
              ? "Amex"
              : "Tarjeta",
        banco: bancoActualDetectado,
        fechaGuardado: new Date().toISOString(),
      };
      localStorage.setItem(
        "VerdeVida_SavedCardToken",
        JSON.stringify(savedCardToken),
      );
    }

    const msiSeleccionado =
      msiContainer.style.display === "block" ? msiSelector.value : "1";

    btnSubmit.disabled = true;
    document.getElementById("btn-total-text").innerText = "Procesando...";
    document.getElementById("btn-spinner").style.display = "inline-block";

    setTimeout(() => {
      mostrarToast(
        `¡Pago procesado con éxito! (${msiSeleccionado} pago/s)`,
        true,
      );
      setTimeout(() => {
        window.location.href = "rastreo.html";
      }, 1500);
    }, 2000);
  });
});
x  