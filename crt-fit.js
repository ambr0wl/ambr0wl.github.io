/** magt.css viewport fitter: scale the full CRT composition as one unit. */
(function () {
  "use strict";
  const SELECTOR = "[data-magt-fit-viewport]";

  function install(scene) {
    if (scene.dataset.magtFitReady === "true") return;
    scene.dataset.magtFitReady = "true";

    const stage = document.createElement("div");
    stage.className = "magt-fit-stage";
    scene.parentNode.insertBefore(stage, scene);
    stage.appendChild(scene);

    let naturalWidth = 0;
    let naturalHeight = 0;
    let frame = 0;

    function measureNaturalSize() {
      scene.style.setProperty("--magt-fit-scale", "1");
      naturalWidth = scene.offsetWidth;
      naturalHeight = scene.offsetHeight;
    }

    function fit() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!naturalWidth || !naturalHeight) measureNaturalSize();
        const viewport = window.visualViewport;
        const viewportWidth = viewport ? viewport.width : document.documentElement.clientWidth;
        const viewportHeight = viewport ? viewport.height : document.documentElement.clientHeight;
        const cs = getComputedStyle(document.body);
        const roomW = Math.max(1, viewportWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0));
        const roomH = Math.max(1, viewportHeight - parseFloat(cs.paddingTop || 0) - parseFloat(cs.paddingBottom || 0));
        const scale = Math.max(0.1, Math.min(1, roomW / naturalWidth, roomH / naturalHeight));
        scene.style.setProperty("--magt-fit-scale", scale.toFixed(5));
        stage.style.width = `${naturalWidth * scale}px`;
        stage.style.height = `${naturalHeight * scale}px`;
      });
    }

    const ready = document.fonts?.ready || Promise.resolve();
    ready.then(() => { measureNaturalSize(); fit(); });

    const observer = new ResizeObserver(() => {
      const width = scene.offsetWidth;
      const height = scene.offsetHeight;
      if (width !== naturalWidth || height !== naturalHeight) {
        naturalWidth = width;
        naturalHeight = height;
      }
      fit();
    });
    observer.observe(scene);

    window.addEventListener("resize", fit, { passive: true });
    window.visualViewport?.addEventListener("resize", fit, { passive: true });
  }

  function init() { document.querySelectorAll(SELECTOR).forEach(install); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
