const claimForm = document.getElementById("claimForm");

if (claimForm) {
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];
  const claimDate = document.getElementById("fechaReclamacion");
  const registrationNumber = document.getElementById("numeroRegistro");
  const registrationDate = document.getElementById("fechaRegistro");
  const status = document.getElementById("claimFormStatus");
  const confirmation = document.getElementById("claimConfirmation");
  const confirmationNumber = document.getElementById("confirmationNumber");
  let currentClaimNumber = "";

  claimDate.value = localDate;
  claimDate.max = localDate;

  function createClaimNumber() {
    const stamp = new Date();
    const date = [
      stamp.getFullYear(),
      String(stamp.getMonth() + 1).padStart(2, "0"),
      String(stamp.getDate()).padStart(2, "0")
    ].join("");
    const random = Math.floor(1000 + Math.random() * 9000);
    return `SC-LR-${date}-${random}`;
  }

  function getClaimSummary() {
    const data = new FormData(claimForm);
    const fullName = [
      data.get("nombre"),
      data.get("primer-apellido"),
      data.get("segundo-apellido")
    ].filter(Boolean).join(" ");

    return [
      "LIBRO DE RECLAMACIONES - SELECT CONSULTING S.A.C.",
      `Número de registro: ${currentClaimNumber}`,
      `Fecha de registro: ${registrationDate.value}`,
      "",
      `Reclamante: ${fullName}`,
      `Documento: ${data.get("tipo-documento")} ${data.get("numero-documento")}`,
      `Celular: ${data.get("celular")}`,
      `Correo: ${data.get("correo")}`,
      `Medio preferido de respuesta: ${data.get("medio-respuesta")}`,
      `Dirección: ${data.get("direccion")}, ${data.get("distrito")}, ${data.get("provincia")}, ${data.get("departamento")}`,
      "",
      `Tipo: ${data.get("tipo-reclamo")}`,
      `Consumo: ${data.get("tipo-consumo")}`,
      `Pedido: ${data.get("numero-pedido") || "No indicado"}`,
      `Monto reclamado: S/ ${data.get("monto-reclamado") || "No indicado"}`,
      `Producto o servicio: ${data.get("descripcion-producto-servicio")}`,
      "",
      `Detalle: ${data.get("detalle-reclamacion")}`,
      "",
      `Pedido del cliente: ${data.get("pedido-cliente")}`,
      "",
      "El proveedor debe responder en un plazo máximo de 15 días hábiles, no prorrogables."
    ].join("\n");
  }

  claimForm.addEventListener("submit", (event) => {
    status.textContent = "";
    if (!claimForm.checkValidity()) {
      event.preventDefault();
      claimForm.reportValidity();
      status.textContent = "Revise los campos obligatorios antes de continuar.";
      status.className = "claim-form-status error";
      return;
    }
    currentClaimNumber = createClaimNumber();
    registrationNumber.value = currentClaimNumber;
    registrationDate.value = new Date().toLocaleString("es-PE");
    confirmationNumber.textContent = currentClaimNumber;
    try { localStorage.setItem("selectClaimNumber", currentClaimNumber); } catch (e) {}
    const localPreview = location.protocol === "file:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
    if (localPreview) {
      event.preventDefault();
      status.textContent = "Vista local: formulario validado. En hosting compatible se enviará automáticamente.";
      status.className = "claim-form-status success";
      confirmation.hidden = false;
      document.body.classList.add("claim-dialog-open");
    } else {
      status.textContent = "Enviando registro...";
      status.className = "claim-form-status success";
    }
  });

  document.getElementById("closeConfirmation").addEventListener("click", () => {
    confirmation.hidden = true;
    document.body.classList.remove("claim-dialog-open");
  });

  document.getElementById("printClaim").addEventListener("click", () => {
    window.print();
  });

  document.getElementById("emailClaim").addEventListener("click", () => {
    const subject = encodeURIComponent(`Libro de Reclamaciones - ${currentClaimNumber}`);
    const body = encodeURIComponent(getClaimSummary());
    window.location.href = `mailto:proyectos@selectconsulting.pe?subject=${subject}&body=${body}`;
  });

  claimForm.addEventListener("reset", () => {
    setTimeout(() => {
      claimDate.value = localDate;
      status.textContent = "";
      status.className = "claim-form-status";
    }, 0);
  });
}
