// RadarEmpleo · página de presentación
// Sin dependencias: menú, parallax del hero, apariciones al hacer scroll, cifras, pestañas y vídeos.
(() => {
  'use strict';

  const raiz = document.documentElement;
  const movReducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const punteroFino = window.matchMedia('(pointer: fine) and (min-width: 1024px)');

  /* ---------- Menú en el móvil ---------- */
  const nav = document.querySelector('.nav');
  const botonMenu = document.querySelector('.nav-menu');
  const cerrarMenu = () => {
    nav.classList.remove('abierta');
    botonMenu.setAttribute('aria-expanded', 'false');
  };
  botonMenu.addEventListener('click', () => {
    const abierta = nav.classList.toggle('abierta');
    botonMenu.setAttribute('aria-expanded', String(abierta));
  });
  nav.querySelectorAll('.nav-enlaces a').forEach((a) => a.addEventListener('click', cerrarMenu));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('abierta')) {
      cerrarMenu();
      botonMenu.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('abierta') && !nav.contains(e.target)) cerrarMenu();
  });

  /* ---------- Enlace activo según la sección ---------- */
  const enlacesNav = [...document.querySelectorAll('.nav-enlaces a')];
  if ('IntersectionObserver' in window) {
    const obsSecciones = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (!en.isIntersecting) return;
        enlacesNav.forEach((a) => {
          const activo = a.getAttribute('href') === '#' + en.target.id;
          a.classList.toggle('activo', activo);
          if (activo) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['inicio', 'que-hace', 'por-que', 'como', 'hablamos'].forEach((id) => {
      const s = document.getElementById(id);
      if (s) obsSecciones.observe(s);
    });
  }

  /* ---------- Parallax del hero ---------- */
  const hero = document.querySelector('.hero');
  // Solo el texto: el vídeo del hero no se mueve ni se funde
  const contenidoHero = document.querySelector('.hero-texto');
  const telefonoHero = document.querySelector('.hero-telefono');
  const capas = [...hero.querySelectorAll('[data-prof]')].map((el) => ({ el, prof: parseFloat(el.dataset.prof) || 0 }));
  const raton = { x: 0, y: 0, ax: 0, ay: 0 };
  let pendiente = false;

  const limpiar = () => {
    capas.forEach(({ el }) => {
      el.style.removeProperty('--py');
      el.style.removeProperty('--mx');
      el.style.removeProperty('--my');
    });
    contenidoHero.style.transform = '';
    contenidoHero.style.opacity = '';
  };

  const pintar = () => {
    pendiente = false;
    if (movReducido.matches) { limpiar(); return; }
    const y = window.scrollY;
    const alto = hero.offsetHeight;
    if (y > alto * 1.3) return; // fuera de la vista: no hace falta mover nada

    // El ratón se suaviza para que no dé tirones
    raton.ax += (raton.x - raton.ax) * 0.08;
    raton.ay += (raton.y - raton.ay) * 0.08;

    capas.forEach(({ el, prof }) => {
      el.style.setProperty('--py', (-y * prof).toFixed(1) + 'px');
      el.style.setProperty('--mx', (raton.ax * prof * 40).toFixed(1) + 'px');
      el.style.setProperty('--my', (raton.ay * prof * 40).toFixed(1) + 'px');
    });
    const avance = Math.min(y / alto, 1);
    // Con el teléfono debajo (móvil), el texto solo se funde: si bajara, se metería tras él
    const baja = telefonoHero && telefonoHero.offsetParent !== null ? 0 : 0.32;
    contenidoHero.style.transform = `translate3d(0, ${(y * baja).toFixed(1)}px, 0) scale(${(1 - avance * 0.06).toFixed(3)})`;
    contenidoHero.style.opacity = String(Math.max(0, 1 - avance * 1.25).toFixed(3));

    if (Math.abs(raton.x - raton.ax) > 0.002 || Math.abs(raton.y - raton.ay) > 0.002) pedir();
  };
  const pedir = () => {
    if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); }
  };

  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  hero.addEventListener('pointermove', (e) => {
    if (!punteroFino.matches) return;
    raton.x = e.clientX / window.innerWidth - 0.5;
    raton.y = e.clientY / window.innerHeight - 0.5;
    pedir();
  });
  hero.addEventListener('pointerleave', () => { raton.x = 0; raton.y = 0; pedir(); });
  movReducido.addEventListener('change', pedir);
  pedir();

  /* ---------- Pausar las animaciones en bucle ---------- */
  const botonPausa = document.querySelector('.pausar');
  const iconoPausa = botonPausa.querySelector('[aria-hidden]');
  const textoPausa = botonPausa.querySelector('.pausar-texto');
  const botonPausaCarrusel = document.querySelector('[data-pausa]');
  // Con «reducir movimiento» los vídeos no arrancan solos: el botón no los promete
  const rotularPausa = () => {
    const pausado = raiz.classList.contains('pausado');
    const texto = (pausado ? 'Reanudar animaciones' : 'Pausar animaciones') + (movReducido.matches ? '' : ' y vídeos');
    botonPausa.setAttribute('aria-label', texto);
    botonPausa.title = texto;
    iconoPausa.textContent = pausado ? '▶' : '❚❚';
    textoPausa.textContent = pausado ? 'Reanudar' : 'Pausar';
    // El de debajo del carrusel hace lo mismo; su nombre dice lo que para allí
    if (botonPausaCarrusel) {
      const textoCarrusel = (pausado ? 'Reanudar' : 'Pausar') + ' los vídeos y el paso automático de pantallas';
      botonPausaCarrusel.setAttribute('aria-label', textoCarrusel);
      botonPausaCarrusel.title = textoCarrusel;
      botonPausaCarrusel.querySelector('.pausar-icono').textContent = pausado ? '▶' : '❚❚';
      botonPausaCarrusel.querySelector('.pausar-texto-carrusel').textContent = pausado ? 'Reanudar' : 'Pausar';
    }
  };
  botonPausa.addEventListener('click', () => {
    raiz.classList.toggle('pausado');
    rotularPausa();
  });
  movReducido.addEventListener('change', rotularPausa);
  rotularPausa();

  /* ---------- Apariciones y cifras ---------- */
  const formatear = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const contar = (el) => {
    const fin = parseInt(el.dataset.cuenta, 10);
    const prefijo = el.dataset.prefijo || '';
    if (movReducido.matches || !fin) return;
    const duracion = 1300;
    const inicio = performance.now();
    const paso = (ahora) => {
      const t = Math.min((ahora - inicio) / duracion, 1);
      const suave = 1 - Math.pow(1 - t, 3);
      el.textContent = prefijo + formatear(Math.round(fin * suave));
      if (t < 1) requestAnimationFrame(paso);
      else el.textContent = prefijo + formatear(fin);
    };
    requestAnimationFrame(paso);
  };

  const revelables = [...document.querySelectorAll('.revela')];
  if ('IntersectionObserver' in window && !movReducido.matches) {
    // Lo que ya está en pantalla (recarga a mitad, entrar con #ancla) se queda quieto.
    // Se espera a «load» y dos fotogramas: entonces el navegador ya ha devuelto el
    // scroll a donde estaba; hasta ese momento todo se ve sin animar. El salto a un
    // #ancla es suave y empieza después, así que con ancla se fija todo lo que queda
    // por encima de ella o en su misma pantalla.
    const enPantalla = (el) => {
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    };
    const fijar = (el) => {
      el.classList.add('visible', 'ya-visible');
      el.querySelectorAll('[data-cuenta]').forEach((c) => {
        c.textContent = (c.dataset.prefijo || '') + formatear(parseInt(c.dataset.cuenta, 10));
      });
    };
    const empezar = () => {
      let id = '';
      try { id = decodeURIComponent(location.hash.slice(1)); } catch { /* ancla mal escrita */ }
      const ancla = id ? document.getElementById(id) : null;
      const limite = ancla ? ancla.getBoundingClientRect().top + window.innerHeight : -Infinity;
      const pendientes = revelables.filter((el) => {
        if (!enPantalla(el) && el.getBoundingClientRect().top >= limite) return true;
        fijar(el);
        return false;
      });
      // El contenido se ve sin esta clase; con ella, cada bloque entra animado al asomar
      raiz.classList.add('anima-revela');
      const obs = new IntersectionObserver((entradas) => {
        entradas.forEach((en) => {
          if (!en.isIntersecting) return;
          obs.unobserve(en.target);
          en.target.classList.add('visible');
          en.target.querySelectorAll('[data-cuenta]').forEach(contar);
        });
      }, { threshold: 0 });
      pendientes.forEach((el) => obs.observe(el));
    };
    const trasDosFotogramas = () => requestAnimationFrame(() => requestAnimationFrame(empezar));
    if (document.readyState === 'complete') trasDosFotogramas();
    else window.addEventListener('load', trasDosFotogramas, { once: true });
  } else {
    revelables.forEach((el) => el.classList.add('visible'));
  }

  /* ---------- Carrusel de «Qué hace» ----------
     Las seis pantallas en fila dentro de una pista con imán horizontal: se deslizan con el
     dedo, el ratón (arrastrando desde la imagen), las flechas, los botones de cada pantalla
     o el teclado. La tarjeta centrada es la «actual»: marca su botón y es la única cuyo
     vídeo se reproduce. Todo el desplazamiento es dentro de la pista: la página no salta. */
  const carrusel = document.getElementById('pantallas');
  const pista = document.getElementById('carrusel-pista');
  const estado = document.getElementById('carrusel-estado');
  const lista = carrusel.querySelector('.pestanas-lista');
  const botonesPantalla = [...lista.querySelectorAll('button')];
  const diapos = botonesPantalla.map((b) => document.getElementById(b.getAttribute('aria-controls')));
  const total = diapos.length;
  const nombreActual = carrusel.querySelector(".carrusel-nombre");
  raiz.classList.add('js-carrusel');
  let actual = 0;
  diapos[0].classList.add('actual');

  // Mientras la pista se mueve sola hacia una tarjeta, las que cruza por el camino no cuentan
  let destino = null;
  let finDestino = 0;
  const soltarDestino = () => { destino = null; clearTimeout(finDestino); };
  pista.addEventListener('scrollend', soltarDestino);

  const desplazar = (i, suave) => {
    const d = diapos[i];
    const izq = pista.scrollLeft + d.getBoundingClientRect().left - pista.getBoundingClientRect().left
      - (pista.clientWidth - d.offsetWidth) / 2;
    destino = i;
    clearTimeout(finDestino);
    finDestino = setTimeout(soltarDestino, 1200); // por si no llega «scrollend»
    pista.scrollTo({ left: izq, behavior: suave && !movReducido.matches ? 'smooth' : 'auto' });
  };

  let marcar = () => {}; // se completa abajo, cuando ya están los vídeos
  // origen: «mano» (lo ha movido la persona: se anuncia), «auto» o «foco»
  const ir = (i, origen, suave = true) => {
    const n = (i + total) % total;
    marcar(n, origen);
    desplazar(n, suave);
  };

  botonesPantalla.forEach((b, i) => b.addEventListener('click', () => ir(i, 'mano')));
  carrusel.querySelectorAll('[data-mover]').forEach((b) => {
    b.addEventListener('click', () => ir(actual + parseInt(b.dataset.mover, 10), 'mano'));
  });

  // Teclado: ← → (y Inicio/Fin en los botones) cambian de pantalla; en los botones, el foco
  // acompaña. Tab recorre todo y, al entrar en una tarjeta vecina, la centra.
  carrusel.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const enLista = botonesPantalla.includes(e.target);
    const enBarra = enLista || e.target.classList.contains('flecha');
    if (!enBarra && !pista.contains(e.target)) return;
    // En los botones se cuenta desde el que tiene el foco; dentro de la pista, desde la actual
    const base = enLista ? botonesPantalla.indexOf(e.target) : actual;
    const teclas = { ArrowRight: base + 1, ArrowLeft: base - 1 };
    if (enLista) Object.assign(teclas, { Home: 0, End: total - 1 });
    if (!(e.key in teclas)) return;
    e.preventDefault();
    const n = (teclas[e.key] + total) % total;
    ir(n, 'mano');
    if (enLista) botonesPantalla[n].focus({ preventScroll: true });
  });
  pista.addEventListener('focusin', (e) => {
    const i = diapos.findIndex((d) => d.contains(e.target));
    if (i >= 0 && i !== actual) ir(i, 'foco');
  });

  // Arrastrar con el ratón (con el dedo ya se desliza solo). En la tarjeta centrada, solo
  // desde la imagen, para poder seguir seleccionando el texto.
  let arrastre = null;
  let trasArrastre = false;
  pista.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('a, button')) return;
    const d = e.target.closest('.diapo');
    if (!d || (d.classList.contains('actual') && !e.target.closest('.portatil, .moviles'))) return;
    arrastre = { x: e.clientX, izq: pista.scrollLeft, id: e.pointerId, movido: false };
  });
  pista.addEventListener('pointermove', (e) => {
    if (!arrastre) return;
    const dx = e.clientX - arrastre.x;
    if (!arrastre.movido) {
      if (Math.abs(dx) < 6) return;
      arrastre.movido = true;
      pista.setPointerCapture(arrastre.id);
      pista.classList.add('arrastrando');
    }
    pista.scrollLeft = arrastre.izq - dx;
  });
  const soltar = (e) => {
    if (!arrastre) return;
    const a = arrastre;
    arrastre = null;
    if (!a.movido) return;
    pista.classList.remove('arrastrando');
    trasArrastre = true;
    setTimeout(() => { trasArrastre = false; }, 0);
    const dx = e.clientX - a.x;
    let n = actual;
    if (dx < -40) n = actual + 1;
    else if (dx > 40) n = actual - 1;
    ir(Math.min(Math.max(n, 0), total - 1), 'mano');
  };
  pista.addEventListener('pointerup', soltar);
  pista.addEventListener('pointercancel', soltar);
  pista.addEventListener('dragstart', (e) => e.preventDefault());
  // Pulsar una vecina (fuera de sus enlaces y botones) la trae al centro
  pista.addEventListener('click', (e) => {
    if (trasArrastre || e.target.closest('a, button')) return;
    const i = diapos.findIndex((d) => d.contains(e.target));
    if (i >= 0 && i !== actual) ir(i, 'mano');
  });

  // En una columna (móvil y tableta) cada tarjeta mide lo suyo: la pista toma la altura de
  // la que se ve, sin el hueco que dejaría la más alta. La transición la pone el CSS.
  const unaColumna = window.matchMedia('(max-width: 960px)');
  const ajustarAltura = () => {
    if (!unaColumna.matches) { pista.style.height = ''; return; }
    const s = getComputedStyle(pista);
    const alto = diapos[actual].offsetHeight + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom);
    pista.style.height = alto + 'px';
  };
  // Si la tarjeta actual cambia de tamaño (fuentes, giro de pantalla), la pista la sigue
  if ('ResizeObserver' in window) {
    const obsTamano = new ResizeObserver((entradas) => {
      if (entradas.some((en) => en.target === diapos[actual])) ajustarAltura();
    });
    diapos.forEach((d) => obsTamano.observe(d));
  }
  unaColumna.addEventListener('change', ajustarAltura);
  ajustarAltura();

  // Al cambiar el tamaño de la ventana, la actual sigue centrada
  window.addEventListener('resize', () => desplazar(actual, false));

  /* ---------- Vídeos de la app ----------
     El HTML no lleva «autoplay»: así nada se descarga antes de pintar la página y, con
     «reducir movimiento» o el ahorro de datos, ninguno arranca solo (se ve el póster
     con su botón ▶). Cada vídeo se reproduce mientras se ve al menos la mitad y se
     pausa al salir de la pantalla; en el carrusel, además, solo el de la tarjeta centrada. */
  const ahorroDatos = Boolean(navigator.connection && navigator.connection.saveData);
  const videos = [...document.querySelectorAll('.video-marco')].map((marco) => ({
    marco,
    v: marco.querySelector('video'),
    boton: marco.querySelector('.video-boton'),
    diapo: marco.closest('.diapo'), // null en el del hero
    visto: false, // al menos la mitad dentro de la ventana
    eleccion: '', // «ver» o «parar» si la persona lo ha elegido para ese vídeo
  }));
  // Pósteres del carrusel (data-poster): no se piden al cargar la página, sino cuando el
  // carrusel se acerca a la vista, y solo los de la pantalla actual y sus dos vecinas
  let carruselCerca = false;
  const ponerPoster = (o) => {
    const p = o.v.dataset.poster;
    if (!p) return;
    o.v.style.backgroundImage = `url('${p}')`;
    o.v.removeAttribute('data-poster');
  };
  const posteresCerca = () => {
    if (!carruselCerca) return;
    videos.forEach((o) => {
      if (!o.diapo) return;
      const dist = Math.abs(diapos.indexOf(o.diapo) - actual);
      if (Math.min(dist, total - dist) <= 1) ponerPoster(o);
    });
  };
  if ('IntersectionObserver' in window) {
    const obsCerca = new IntersectionObserver((entradas) => {
      if (!entradas.some((en) => en.isIntersecting)) return;
      obsCerca.disconnect();
      carruselCerca = true;
      posteresCerca();
    }, { rootMargin: '100% 0px' });
    obsCerca.observe(pista);
  } else {
    videos.forEach(ponerPoster);
  }

  const arrancaSolo = () => !movReducido.matches && !ahorroDatos && !raiz.classList.contains('pausado');
  // ¿Debe reproducirse cuando esté a la vista?
  const encendido = (o) => o.eleccion === 'ver' || (o.eleccion === '' && arrancaSolo());
  const aLaVista = (o) => o.visto && (!o.diapo || o.diapo === diapos[actual]);

  // El botón cuenta lo que pasa de verdad (v.paused); el ▶ grande, que no va a arrancar solo
  const pintarBoton = (o) => {
    const parado = o.v.paused;
    o.marco.classList.toggle('parado', !encendido(o));
    o.boton.setAttribute('aria-label', (parado ? 'Reproducir el vídeo ' : 'Pausar el vídeo ') + o.boton.dataset.nombre);
    o.boton.title = parado ? 'Reproducir este vídeo' : 'Pausar este vídeo';
    o.boton.firstElementChild.textContent = parado ? '▶' : '❚❚';
  };

  const aplicar = (o) => {
    if (encendido(o) && aLaVista(o)) {
      if (o.v.paused) {
        o.v.play().catch((e) => {
          // Si no se puede reproducir (ahorro de energía, formato…), queda el póster con ▶
          if (e.name !== 'AbortError') { o.eleccion = 'parar'; aplicar(o); }
        });
      }
    } else if (!o.v.paused) {
      o.v.pause();
    }
    pintarBoton(o);
  };

  /* ---------- Paso automático de pantallas ----------
     Al acabar el vídeo de la tarjeta centrada pasa a la siguiente (de la última, a la
     primera); las que no tienen vídeo, o cuyo vídeo no se reproduce, esperan 8 s. Se
     detiene con «Pausar», con «reducir movimiento», con la sección fuera de la pantalla y
     mientras el ratón o el foco del teclado están dentro del carrusel. */
  const ESPERA = 8000;
  let carruselEnPantalla = false;
  let ratonDentro = false;
  let tecladoDentro = false;
  let temporizador = 0;
  let enCompleta = false; // un vídeo a pantalla completa: no se cambia de pantalla por debajo
  const avanceActivo = () => !movReducido.matches && !raiz.classList.contains('pausado')
    && carruselEnPantalla && !ratonDentro && !tecladoDentro && !enCompleta;
  const videoActual = () => videos.find((o) => o.diapo && o.diapo === diapos[actual]);

  const programar = (recienAnunciado = false) => {
    clearTimeout(temporizador);
    const activo = avanceActivo();
    // Los cambios automáticos no se anuncian; tras uno a mano se deja leer el aviso
    if (!recienAnunciado) estado.setAttribute('aria-live', activo ? 'off' : 'polite');
    if (!activo) return;
    const o = videoActual();
    if (o && encendido(o) && o.visto) return; // espera a «ended»
    temporizador = setTimeout(() => {
      if (!avanceActivo()) return;
      estado.setAttribute('aria-live', 'off');
      ir(actual + 1, 'auto');
    }, ESPERA);
  };

  marcar = (n, origen) => {
    if (n === actual) { programar(); return; }
    const antes = actual;
    actual = n;
    diapos.forEach((d, j) => d.classList.toggle('actual', j === n));
    ajustarAltura();
    posteresCerca();
    botonesPantalla.forEach((b, j) => {
      if (j === n) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    if (nombreActual) nombreActual.textContent = String(n + 1).padStart(2, "0") + " · " + botonesPantalla[n].textContent;
    // Que el botón de la pantalla actual se vea dentro de la barra, sin mover la página
    const b = botonesPantalla[n];
    const izq = b.offsetLeft - lista.offsetLeft;
    if (izq < lista.scrollLeft || izq + b.offsetWidth > lista.scrollLeft + lista.clientWidth) {
      lista.scrollLeft = izq - (lista.clientWidth - b.offsetWidth) / 2;
    }
    // La que se va se para y vuelve al principio; la que llega arranca si toca
    videos.forEach((o) => {
      if (!o.diapo) return;
      if (o.diapo === diapos[antes] && o.v.currentTime > 0) {
        o.v.pause();
        o.v.currentTime = 0;
      }
      aplicar(o);
    });
    if (origen === 'mano') {
      estado.setAttribute('aria-live', 'polite');
      estado.textContent = `Pantalla ${diapos[n].getAttribute('aria-label')}`;
    }
    programar(origen === 'mano');
  };

  videos.forEach((o) => {
    o.boton.addEventListener('click', () => {
      o.eleccion = o.v.paused ? 'ver' : 'parar';
      aplicar(o);
      if (o.diapo) programar();
    });
    // Si se pausa o se reanuda desde fuera (el menú contextual del navegador), se respeta.
    // Las pausas propias llegan con el vídeo apagado o fuera de la vista, o al acabar: no cuentan.
    o.v.addEventListener('play', () => {
      if (!encendido(o)) o.eleccion = 'ver';
      pintarBoton(o);
    });
    o.v.addEventListener('pause', () => {
      if (!o.v.ended && aLaVista(o) && encendido(o)) o.eleccion = 'parar';
      pintarBoton(o);
    });
    // Los del carrusel no llevan «loop»: al acabar pasa a la siguiente pantalla o, si el
    // paso automático está detenido, vuelve a empezar
    if (o.diapo) {
      o.v.addEventListener('ended', () => {
        if (o.diapo !== diapos[actual]) return;
        if (avanceActivo()) {
          estado.setAttribute('aria-live', 'off');
          ir(actual + 1, 'auto');
        } else if (encendido(o) && aLaVista(o)) {
          o.v.currentTime = 0;
          o.v.play().catch(() => {});
        }
      });
    }
  });

  /* ---------- Vídeo a pantalla completa ----------
     Sin salir de la página: la Fullscreen API sobre el propio <video> (en el iPhone, su
     reproductor nativo). Mientras dura lleva los controles del navegador, que incluyen el
     de salir; también se sale con Esc o con «atrás». En el móvil intenta girar a horizontal. */
  const sabeCompleta = (v) => Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled
    || typeof v.webkitEnterFullscreen === 'function');
  const salirCompleta = () => {
    enCompleta = false;
    videos.forEach((o) => { o.v.controls = false; aplicar(o); });
    if (screen.orientation && screen.orientation.unlock) { try { screen.orientation.unlock(); } catch { /* no se puede */ } }
    programar();
  };
  const entrarCompleta = (o) => {
    // Desde una tarjeta vecina, primero se trae al centro
    if (o.diapo && o.diapo !== diapos[actual]) ir(diapos.indexOf(o.diapo), 'mano', false);
    const v = o.v;
    enCompleta = true;
    clearTimeout(temporizador);
    o.eleccion = 'ver';
    v.controls = true;
    let peticion;
    if (v.requestFullscreen) peticion = v.requestFullscreen();
    else if (v.webkitRequestFullscreen) peticion = v.webkitRequestFullscreen();
    else peticion = v.webkitEnterFullscreen(); // iPhone
    Promise.resolve(peticion).then(() => {
      v.play().catch(() => {});
      pintarBoton(o);
      // Los del portátil se ven mejor en horizontal; el del teléfono, en vertical
      if (!o.marco.classList.contains('movil') && screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
    }).catch(() => { v.controls = false; enCompleta = false; programar(); });
  };
  const alCambiarCompleta = () => {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) salirCompleta();
  };
  document.addEventListener('fullscreenchange', alCambiarCompleta);
  document.addEventListener('webkitfullscreenchange', alCambiarCompleta);
  videos.forEach((o) => {
    const boton = o.marco.querySelector('.video-completa');
    if (!boton || !sabeCompleta(o.v)) return;
    boton.hidden = false;
    boton.addEventListener('click', () => entrarCompleta(o));
    o.v.addEventListener('webkitendfullscreen', salirCompleta); // iPhone
  });

  // «Pausar animaciones» y «reducir movimiento» mandan sobre lo elegido en cada vídeo
  const reiniciarVideos = () => { videos.forEach((o) => { o.eleccion = ''; aplicar(o); }); programar(); };
  botonPausa.addEventListener('click', reiniciarVideos);
  movReducido.addEventListener('change', reiniciarVideos);

  // El «Pausar» del carrusel es el mismo que el del hero
  if (botonPausaCarrusel) {
    botonPausaCarrusel.hidden = false;
    botonPausaCarrusel.addEventListener('click', () => botonPausa.click());
  }

  // El ratón encima o el teclado dentro detienen el paso automático (un clic con el ratón, no)
  carrusel.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { ratonDentro = true; programar(); } });
  carrusel.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { ratonDentro = false; programar(); } });
  carrusel.addEventListener('focusin', (e) => {
    const conTeclado = e.target.matches(':focus-visible');
    if (conTeclado !== tecladoDentro) { tecladoDentro = conTeclado; programar(); }
  });
  carrusel.addEventListener('keydown', () => { if (!tecladoDentro) { tecladoDentro = true; programar(); } });
  carrusel.addEventListener('focusout', (e) => {
    if (!carrusel.contains(e.relatedTarget) && tecladoDentro) { tecladoDentro = false; programar(); }
  });

  // «Verla en 30 s»: lleva a la primera pantalla y arranca su vídeo. Con «reducir
  // movimiento» no lo arranca: lleva el foco a su botón ▶.
  const primerVideo = videos.find((o) => o.marco.closest('#panel-inicio'));
  const verla = document.querySelector('.hero-botones a[href="#pantallas"]');
  if (primerVideo && verla) {
    verla.addEventListener('click', () => {
      ir(0, 'programa', false);
      if (movReducido.matches) {
        requestAnimationFrame(() => primerVideo.boton.focus({ preventScroll: true }));
      } else {
        primerVideo.eleccion = 'ver';
        aplicar(primerVideo);
      }
    });
  }

  // Sin IntersectionObserver no se sabe qué se ve: los vídeos se quedan en el póster y sin
  // botón, y las pantallas no pasan solas
  if ('IntersectionObserver' in window) {
    // La tarjeta que ocupa el centro de la pista es la actual (también al deslizar a mano)
    const obsDiapos = new IntersectionObserver((entradas) => {
      if (destino !== null || (arrastre && arrastre.movido)) return;
      entradas.forEach((en) => {
        if (en.isIntersecting && en.intersectionRatio >= 0.6) marcar(diapos.indexOf(en.target), 'mano');
      });
    }, { root: pista, threshold: 0.6 });
    diapos.forEach((d) => obsDiapos.observe(d));

    const obsCarrusel = new IntersectionObserver((entradas) => {
      carruselEnPantalla = entradas[entradas.length - 1].isIntersecting;
      programar();
    }, { rootMargin: '-20% 0px -20% 0px' });
    obsCarrusel.observe(pista);

    videos.forEach((o) => { o.boton.hidden = false; pintarBoton(o); });
    let primeraRonda = true;
    const obsVideos = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        const o = videos.find((x) => x.v === en.target);
        o.visto = en.isIntersecting;
        // El que se ve al cargar pide ya sus datos básicos (duración y primer fotograma),
        // salvo con el ahorro de datos
        if (primeraRonda && aLaVista(o) && !ahorroDatos && o.v.preload === 'none') o.v.preload = 'metadata';
        aplicar(o);
        if (o === videoActual()) programar();
      });
      primeraRonda = false;
    }, { threshold: 0.5 });
    // Después de «load»: ningún vídeo compite con la primera pintada de la página
    const observarVideos = () => videos.forEach((o) => obsVideos.observe(o.v));
    if (document.readyState === 'complete') requestAnimationFrame(observarVideos);
    else window.addEventListener('load', () => requestAnimationFrame(observarVideos), { once: true });
  }
})();
