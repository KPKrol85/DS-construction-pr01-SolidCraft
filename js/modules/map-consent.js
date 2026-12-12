"use strict";

function initMapConsent() {
  const mapContainer = document.querySelector("[data-map-src]");
  if (!mapContainer) return;

  const mapSrc = mapContainer.dataset.mapSrc;
  const placeholder = mapContainer.querySelector(".map-placeholder");
  if (!mapSrc || !placeholder) return;
  const storageKey = "consent.maps";

  const loadMap = () => {
    if (mapContainer.querySelector("iframe")) return;

    const iframe = document.createElement("iframe");
    iframe.title =
      "Mapa Google — Tarnów, miejscowość autora projektu KP_Code Digital Studio";
    iframe.setAttribute("loading", "lazy");
    iframe.setAttribute("referrerpolicy", "no-referrer-when-downgrade");
    iframe.setAttribute("allowfullscreen", "");
    iframe.src = mapSrc;

    mapContainer.appendChild(iframe);
    placeholder.remove();
  };

  try {
    if (localStorage.getItem(storageKey) === "true") {
      loadMap();
      return;
    }
  } catch {}

  const controls = placeholder.querySelector("template")?.content;
  const loadBtn = controls?.querySelector(".map-load-btn");
  if (!loadBtn) return;

  loadBtn.addEventListener("click", () => {
    try {
      localStorage.setItem(storageKey, "true");
    } catch {}
    loadMap();
  });
  placeholder.replaceChildren(controls);
}

export { initMapConsent };
