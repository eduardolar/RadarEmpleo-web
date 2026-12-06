// RadarEmpleo · página de presentación
// 1) Cada vídeo del mosaico se reproduce una sola vez, la primera vez que se ve, y se queda en
//    su último fotograma: sin bucle no hace falta botón de pausa. Con «reducir movimiento» o el
//    ahorro de datos no arranca ninguno solo. El póster se pone al acercarse a la pantalla.
// 2) Cada tarjeta con .abrir se amplía en un <dialog> con su .detalle. Se pasa de una a otra
//    con las flechas (botones o teclado) o deslizando el dedo, y se cierra con Esc, la X, un
//    toque fuera o el botón «atrás» del navegador.
(() => {
  const reducir = matchMedia('(prefers-reduced-motion: reduce)');
  const ahorroDatos = Boolean(navigator.connection && navigator.connection.saveData);
  const visor = document.querySelector('.visor');
  const cuerpo = visor.querySelector('.visor-cuerpo');
  const contador = visor.querySelector('.visor-contador');

  // ---------- Vídeos del mosaico ----------
  const videos = [...document.querySelectorAll('.mosaico .media video, .mosaico .telefono video')];
  const visibles = new Set();
  const vistos = new WeakSet(); // ya se reprodujeron enteros: no vuelven a empezar
  const quieto = () => reducir.matches || ahorroDatos;

  const actualizar = () => {
    for (const v of videos) {
      if (!quieto() && !visor.open && visibles.has(v) && !vistos.has(v)) v.play().catch(() => {});
      else v.pause();
    }
  };

  videos.forEach((v) => {
    v.loop = false;
    v.addEventListener('ended', () => vistos.add(v));
  });

  const ponerPoster = (v) => {
    if (v.dataset.poster) { v.poster = v.dataset.poster; delete v.dataset.poster; }
  };

  if ('IntersectionObserver' in window) {
    const cerca = new IntersectionObserver((entradas) => {
      for (const e of entradas) if (e.isIntersecting) { ponerPoster(e.target); cerca.unobserve(e.target); }
    }, { rootMargin: '600px 0px' });
    const vista = new IntersectionObserver((entradas) => {
      for (const e of entradas) e.isIntersecting ? visibles.add(e.target) : visibles.delete(e.target);
      actualizar();
    }, { threshold: 0.2 });
    videos.forEach((v) => { cerca.observe(v); vista.observe(v); });
  } else {
    videos.forEach(ponerPoster);
  }

  reducir.addEventListener('change', actualizar);

  // ---------- Visor ----------
  const teselas = [...document.querySelectorAll('.tesela')].filter((t) => t.querySelector(':scope > .abrir'));
  let actual = -1;
  let conHistorial = false; // hay una entrada nuestra en el historial que hay que quitar al cerrar

  const abrir = (i) => {
    actual = (i + teselas.length) % teselas.length;
    const detalle = teselas[actual].querySelector(':scope > .detalle');
    cuerpo.replaceChildren(...[...detalle.children].map((n) => n.cloneNode(true)));
    const titulo = cuerpo.querySelector('h2');
    if (titulo) titulo.id = 'visor-titulo';
    contador.textContent = `${String(actual + 1).padStart(2, '0')} / ${teselas.length}`;
    cuerpo.scrollTop = 0;
    if (!visor.open) {
      visor.showModal();
      // «Atrás» cierra el visor en vez de salir de la página
      history.pushState({ visor: true }, '');
      conHistorial = true;
    }
    actualizar();
    for (const v of cuerpo.querySelectorAll('video')) {
      v.preload = 'metadata';
      if (!quieto()) v.play().catch(() => {});
    }
  };

  teselas.forEach((t, i) => {
    const boton = t.querySelector(':scope > .abrir');
    boton.hidden = false;
    boton.addEventListener('click', () => abrir(i));
  });
  visor.querySelector('.v-ant').addEventListener('click', () => abrir(actual - 1));
  visor.querySelector('.v-sig').addEventListener('click', () => abrir(actual + 1));
  visor.querySelector('.v-cerrar').addEventListener('click', () => visor.close());

  // Un toque en el fondo (fuera de la caja) cierra
  visor.addEventListener('click', (e) => { if (e.target === visor) visor.close(); });

  visor.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLVideoElement) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); abrir(actual + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); abrir(actual - 1); }
  });

  // Deslizar en horizontal pasa de tarjeta
  let x0 = null;
  let y0 = null;
  cuerpo.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  cuerpo.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    const dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) abrir(actual + (dx < 0 ? 1 : -1));
  });

  window.addEventListener('popstate', () => {
    if (!visor.open) return;
    conHistorial = false;
    visor.close();
  });

  visor.addEventListener('close', () => {
    cuerpo.querySelectorAll('video').forEach((v) => v.pause());
    cuerpo.replaceChildren();
    if (conHistorial) { conHistorial = false; history.back(); }
    teselas[actual]?.querySelector(':scope > .abrir').focus();
    actualizar();
  });
})();
