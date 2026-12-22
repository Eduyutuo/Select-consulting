// MENÚ MÓVIL
const menuToggle=document.querySelector('.menu-toggle');
const mainNav=document.querySelector('.main-nav');
function setMenu(open){document.body.classList.toggle('menu-open',open);if(menuToggle)menuToggle.setAttribute('aria-expanded',String(open))}
if(menuToggle){menuToggle.addEventListener('click',()=>setMenu(menuToggle.getAttribute('aria-expanded')!=='true'));document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});document.addEventListener('click',e=>{if(!document.body.classList.contains('menu-open'))return;if((mainNav&&mainNav.contains(e.target))||menuToggle.contains(e.target))return;setMenu(false)});window.addEventListener('resize',()=>{if(window.innerWidth>1100)setMenu(false)})}
document.querySelectorAll('.main-nav a').forEach(l=>{l.addEventListener('click',()=>setMenu(false))});document.querySelectorAll('.accordion-card').forEach(c=>{c.addEventListener('click',()=>{const open=c.getAttribute('aria-expanded')==='true';c.setAttribute('aria-expanded',String(!open));const item=c.closest('.accordion-item');if(item)item.classList.toggle('open',!open)})});const sections=document.querySelectorAll('section[id], header[id]');const navLinks=document.querySelectorAll('.main-nav a');const sectionObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(!entry.isIntersecting)return;const id=entry.target.getAttribute('id');navLinks.forEach(link=>{link.classList.toggle('active',link.getAttribute('href')===`#${id}`)})})},{threshold:.25});sections.forEach(s=>sectionObserver.observe(s));const revealItems=document.querySelectorAll('.reveal');const revealObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target)}})},{threshold:.12});revealItems.forEach(i=>revealObserver.observe(i));

// SPARES QUOTE V21
(function () {
  const componentButtons = document.querySelectorAll(".spares-component-card");
  const selectedLabel = document.getElementById("selectedComponentLabel");
  const selectedInput = document.getElementById("selectedComponentInput");
  const whatsappButton = document.getElementById("sendSpareWhatsappButton");
  const form = document.getElementById("sparesRequestForm");
  if (!form || !componentButtons.length) return;

  componentButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const component = button.dataset.component || button.textContent.trim();
      componentButtons.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      if (selectedLabel) selectedLabel.textContent = component;
      if (selectedInput) selectedInput.value = component;
      const formSection = document.getElementById("formulario-repuestos");
      if (formSection) formSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  function getField(id) { return document.getElementById(id)?.value?.trim() || ""; }

  function buildMessage() {
    return [
      "Hola Select Consulting, deseo cotizar un repuesto para servidor.",
      "",
      "Componente: " + (selectedInput?.value || "No seleccionado"),
      "Marca: " + getField("spareBrand"),
      "Modelo: " + getField("spareModel"),
      "Cantidad: " + getField("spareQty"),
      "Part Number: " + getField("sparePartNumber"),
      "",
      "Datos de contacto:",
      "Nombre: " + getField("spareName"),
      "Empresa: " + getField("spareCompany"),
      "Correo: " + getField("spareEmail"),
      "Celular: " + getField("sparePhone"),
      "",
      "Detalle adicional:",
      getField("spareDetail")
    ].join("\n");
  }

  function validateRequired() {
    const required = form.querySelectorAll("[required]");
    for (const field of required) {
      if (!field.value.trim()) {
        field.focus();
        field.reportValidity();
        return false;
      }
    }
    return true;
  }

  if (whatsappButton) whatsappButton.addEventListener("click", () => {
    if (!validateRequired()) return;
    window.location.href = "https://wa.me/51931503855?text=" + encodeURIComponent(buildMessage());
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (form.querySelector('input[name="bot-field"]')?.value?.trim()) return;
    if (!validateRequired()) return;
    window.location.href = "https://wa.me/51931503855?text=" + encodeURIComponent(buildMessage());
  });
})();


// SPECIALIZED SERVICES ACCORDION V23
(function () {
  const cards = document.querySelectorAll(".svc-accordion-card");
  if (!cards.length) return;

  cards.forEach((card) => {
    const button = card.querySelector(".svc-accordion-toggle");
    if (!button) return;

    button.addEventListener("click", () => {
      const isOpen = card.classList.contains("open");
      cards.forEach((item) => {
        item.classList.remove("open");
        const itemButton = item.querySelector(".svc-accordion-toggle");
        if (itemButton) itemButton.setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        card.classList.add("open");
        button.setAttribute("aria-expanded", "true");
      }
    });
  });
})();

// PORTADA EDITORIAL MULTICAPA: ANIMACIÓN POR LETRA, PERSONA Y ELEMENTO
(function () {
  const hero = document.querySelector(".hero-portada");
  if (!hero) return;

  const splitTargets = hero.querySelectorAll("[data-hp-split]");
  splitTargets.forEach((el) => {
    const text = el.textContent.trim();
    if (!text) return;

    const baseDelay = parseFloat(el.dataset.hpDelay || "0");
    const step = parseFloat(el.dataset.hpStep || "0.04");
    el.setAttribute("aria-label", text);
    el.textContent = "";

    const fragment = document.createDocumentFragment();
    let visibleIdx = 0;

    Array.from(text).forEach((ch) => {
      const span = document.createElement("span");
      span.setAttribute("aria-hidden", "true");
      if (ch === " ") {
        span.className = "hp-char hp-space";
        span.innerHTML = "&nbsp;";
      } else {
        span.className = "hp-char";
        span.textContent = ch;
        span.style.setProperty("--char-delay", `${(baseDelay + visibleIdx * step).toFixed(3)}s`);
        visibleIdx += 1;
      }
      fragment.appendChild(span);
    });

    el.appendChild(fragment);
    el.classList.add("hp-split");
  });

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      hero.classList.add("hp-ready");
    });
  });

  const canvas = hero.querySelector(".hero-canvas");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canvas && !reducedMotion) {
    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const commitParallax = () => {
      rafId = 0;
      canvas.style.setProperty("--mx", targetX.toFixed(3));
      canvas.style.setProperty("--my", targetY.toFixed(3));
    };

    const setFromPoint = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2));
      targetY = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height - 0.5) * 2));
      if (!rafId) rafId = requestAnimationFrame(commitParallax);
    };

    const resetParallax = () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = requestAnimationFrame(commitParallax);
    };

    canvas.addEventListener("mousemove", (event) => setFromPoint(event.clientX, event.clientY));
    canvas.addEventListener("mouseleave", resetParallax);

    canvas.addEventListener("touchstart", (event) => {
      if (event.touches.length) {
        setFromPoint(event.touches[0].clientX, event.touches[0].clientY);
      }
    }, { passive: true });

    canvas.addEventListener("touchmove", (event) => {
      if (event.touches.length) {
        setFromPoint(event.touches[0].clientX, event.touches[0].clientY);
      }
    }, { passive: true });

    canvas.addEventListener("touchend", resetParallax, { passive: true });
    canvas.addEventListener("touchcancel", resetParallax, { passive: true });
  }

  const plaques = hero.querySelectorAll(".hp-brand-plaque");
  plaques.forEach((plaque) => {
    plaque.addEventListener("click", () => {
      const wasActive = plaque.classList.contains("is-active");
      plaques.forEach((item) => item.classList.remove("is-active"));
      if (!wasActive) plaque.classList.add("is-active");
    });
  });

  const holo = hero.querySelector(".hp-holo-panel");
  if (holo) {
    let holoTimer = 0;
    holo.addEventListener("click", () => {
      holo.classList.remove("is-pulsing");
      void holo.offsetWidth;
      holo.classList.add("is-pulsing");
      clearTimeout(holoTimer);
      holoTimer = setTimeout(() => holo.classList.remove("is-pulsing"), 900);
    });
  }

  document.addEventListener("click", (event) => {
    const closeBtn = event.target.closest(".hp-action-close");
    if (closeBtn) {
      hero.classList.add("hp-bar-dismissed");
    }
  });
})();

// HEADER: CAMBIO A GAMA DE COLORES DEL LOGO AL HACER SCROLL
(function () {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const updateHeaderOnScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  };

  updateHeaderOnScroll();
  window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
})();

// FORMULARIOS DE CONTACTO Y COTIZACIÓN -> WHATSAPP
(function () {
  const WHATSAPP_NUMBER = "51931503855";
  const FORM_TITLES = {
    "contacto-select": "Hola Select Consulting, envío una consulta desde la web:",
    "consulta-servicios": "Hola Select Consulting, solicito evaluación de servicios especializados:",
    "cotizacion-energia": "Hola Select Consulting, solicito cotización de Soluciones Energéticas:"
  };
  const FIELD_LABELS = {
    nombre: "Nombre",
    empresa: "Empresa",
    correo: "Correo",
    telefono: "Teléfono",
    solucion: "Solución de interés",
    medio: "Medio preferido",
    interes: "Tipo de interés",
    mensaje: "Mensaje"
  };

  Object.keys(FORM_TITLES).forEach((formName) => {
    const form = document.querySelector(`form[name="${formName}"]`);
    if (!form) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (form.querySelector('input[name="bot-field"]')?.value?.trim()) return;
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const data = new FormData(form);
      const lines = [FORM_TITLES[formName], ""];
      data.forEach((value, key) => {
        if (key === "form-name" || key === "bot-field") return;
        const clean = String(value || "").trim();
        if (!clean) return;
        const label = FIELD_LABELS[key] || key;
        lines.push(`${label}: ${clean}`);
      });

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
      window.location.href = waUrl;
    });
  });
})();
