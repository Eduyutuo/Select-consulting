(function(){
  const cfg=window.SELECT_ANALYTICS||{};
  const id=cfg.ga4MeasurementId||"";
  const enabled=/^G-[A-Z0-9]+$/i.test(id)&&id!=="G-XXXXXXXXXX";
  const CONSENT_KEY="cookie-consent";

  function getConsent(){try{return localStorage.getItem(CONSENT_KEY)}catch(e){return null}}
  function setConsent(value){try{localStorage.setItem(CONSENT_KEY,value)}catch(e){}}

  function loadGA(){
    if(!enabled||typeof window.gtag==="function")return;
    const s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(id);document.head.appendChild(s);
    window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};window.gtag("js",new Date());window.gtag("config",id,{anonymize_ip:true});
  }

  function event(name,params){if(typeof window.gtag==="function")window.gtag("event",name,params||{})}

  if(getConsent()==="accepted")loadGA();

  // Banner de consentimiento: una sola decisión por visitante, presente en todas las páginas.
  function showConsentBanner(){
    if(getConsent()||document.getElementById("cookie-consent")||!document.body)return;
    const privacyHref=location.pathname.indexOf("/paginas/")!==-1?"privacidad.html":"paginas/privacidad.html";
    const banner=document.createElement("div");
    banner.id="cookie-consent";
    banner.setAttribute("role","dialog");
    banner.setAttribute("aria-label","Preferencias de cookies");
    banner.innerHTML='<p>Usamos cookies de medición para mejorar el sitio. Puedes aceptarlas o rechazarlas. <a href="'+privacyHref+'">Más información</a>.</p>'+
      '<div><button type="button" id="cookie-accept">Aceptar</button><button type="button" id="cookie-reject">Rechazar</button></div>';
    document.body.appendChild(banner);
    banner.querySelector("#cookie-accept").addEventListener("click",function(){setConsent("accepted");banner.remove();loadGA()});
    banner.querySelector("#cookie-reject").addEventListener("click",function(){setConsent("rejected");banner.remove()});
  }

  showConsentBanner();

  document.addEventListener("click",function(e){
    const a=e.target.closest("a"); if(!a)return; const href=a.getAttribute("href")||""; const label=(a.textContent||a.getAttribute("aria-label")||"").trim().slice(0,100);
    if(href.includes("wa.me/")) event("click_whatsapp",{link_text:label,page_location:location.href});
    else if(href.startsWith("mailto:")) event("click_email",{link_text:label,page_location:location.href});
    if(href.includes("cotizar-repuestos")) event("click_cotizador_repuestos",{link_text:label,page_location:location.href});
  });
  document.addEventListener("submit",function(e){const f=e.target;if(f&&f.matches("form"))event("form_submit",{form_name:f.getAttribute("name")||f.id||"formulario",page_location:location.href});},true);

  // Vista local: permite probar el flujo sin un backend. En producción el POST se procesa normalmente.
  const local=location.protocol==="file:"||location.hostname==="localhost"||location.hostname==="127.0.0.1";
  if(local){
    document.querySelectorAll('form[data-netlify="true"]').forEach(function(f){
      if(f.id==="claimForm") return;
      f.addEventListener("submit",function(e){
        if(!f.checkValidity()){e.preventDefault();f.reportValidity();return;}
        e.preventDefault();
        const action=f.getAttribute("action")||"/paginas/gracias.html";
        const target=action.startsWith("/")?location.origin+action:new URL(action,location.href).href;
        location.href=target+(target.includes("?")?"&":"?")+"preview=1&form="+encodeURIComponent(f.getAttribute("name")||"");
      });
    });
  }
})();