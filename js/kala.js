(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const H = document.documentElement;
  const heroSel = `.hero${H.dataset.hero.toUpperCase()}`;

  /* ---------- entradas con la brocha ---------- */
  const io = new IntersectionObserver((es) => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
  }), { threshold: .18 });
  const observar = () => {
    $$('.rv').forEach(el => {
      if (el.closest('.heroA,.heroB') && !el.closest(heroSel)) return;
      if (el.closest(heroSel)) return; // el hero entra con la intro
      io.observe(el);
    });
    let d = 0; $$(`${heroSel} .rv`).forEach(el => { el.style.setProperty('--d', d++); });
  };
  const abrirHero = () => { $(heroSel)?.classList.add('entra'); setTimeout(() => $$(`${heroSel} .rv`).forEach(el => el.classList.add('visto')), 550); };
  observar();

  /* ---------- intro ---------- */
  if (H.classList.contains('con-intro')) {
    const celu = innerWidth < 768;
    const t0 = performance.now();
    const minimo = celu ? 1250 : 1650;
    const fotos = ['img/k025-640.webp', 'img/k043-800.webp', 'img/k069-800.webp', 'img/k053-640.webp'].map(s => { const im = new Image(); im.src = s; return im; });
    const listo = Promise.all([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      ...fotos.map(im => im.complete ? Promise.resolve() : new Promise(r => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); })),
    ]);
    const tope = new Promise(r => setTimeout(r, celu ? 1700 : 2400));
    Promise.race([listo, tope]).then(() => {
      const falta = Math.max(0, minimo - (performance.now() - t0));
      setTimeout(() => {
        H.classList.add('intro-sale');
        setTimeout(abrirHero, 260);
        setTimeout(() => { H.classList.add('intro-fin'); $('#intro')?.remove(); }, 950);
      }, falta);
    });
  } else abrirHero();

  /* ---------- hero B: las fotos dentro de las letras siguen al mouse ---------- */
  if (H.dataset.hero === 'b' && matchMedia('(hover:hover)').matches) {
    const ims = $$('.hb-img'); let raf = 0;
    addEventListener('pointermove', (e) => {
      if (raf) return; raf = requestAnimationFrame(() => {
        raf = 0; const x = (e.clientX / innerWidth - .5), y = (e.clientY / innerHeight - .5);
        ims.forEach((im, k) => { im.style.transform = `translate(${-x * (8 + k * 2)}px, ${-y * 8}px)`; });
      });
    }, { passive: true });
  }

  /* ---------- WOW: la pileta ---------- */
  const HABS = {
    doble:   { art: 'la', nombre: 'Doble Superior', foto: 'img/k068-800.webp', precio: 133, detalle: '1 cama king · balcón terraza' },
    suite:   { art: 'la', nombre: 'Suite Superior', foto: 'img/k075-800.webp', precio: 168, detalle: 'super king + individual · balcón' },
    estudio: { art: 'el', nombre: 'Estudio al jardín', foto: 'img/k035-800.webp', precio: 152, detalle: 'con cocina · vista al jardín' },
  };
  const MIN_NOCHES = 2, WA = '59894901100'; // WhatsApp publicado en kalahotel.com/hab
  const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const DS = ['dom','lun','mar','mié','jue','vie','sáb'];
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const deIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const masDias = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
  const hoy = iso(new Date());
  const dinero = n => 'US$ ' + n.toLocaleString('es-UY');

  // ocupación de ejemplo, fija por habitación (relativa al 1 de diciembre)
  const OCC = {
    doble:   [['12-05','12-08'],['12-18','12-22'],['12-27','01-04'],['01-10','01-13'],['01-24','01-31'],['02-12','02-18']],
    suite:   [['12-01','12-04'],['12-12','12-15'],['12-24','01-06'],['01-15','01-20'],['02-07','02-11']],
    estudio: [['12-10','12-13'],['12-20','12-26'],['12-30','01-08'],['01-17','01-22'],['02-14','02-17']],
  };
  const ocupadas = {};
  Object.entries(OCC).forEach(([k, rs]) => {
    const s = new Set();
    rs.forEach(([a, b]) => {
      const ya = a.startsWith('12') ? 2026 : 2027, yb = b.startsWith('12') ? 2026 : 2027;
      for (let f = `${ya}-${a}`; f < `${yb}-${b}`; f = masDias(f, 1)) s.add(f);
    });
    ocupadas[k] = s;
  });

  const pileta = $('#pileta');
  if (pileta) {
    const grilla = $('[data-grilla]', pileta), titulo = $('[data-mes-titulo]', pileta), agua = $('.pileta__agua', pileta);
    const flota = $('[data-flota]', pileta), flotaIn = $('[data-flota-in]', pileta), ondas = $('[data-ondas]', pileta);
    const guia = $('[data-guia]', pileta), num = $('[data-num]', pileta), sub = $('[data-sub]', pileta);
    const st = { hab: 'doble', mes: '2026-12', ini: null, sal: null, vista: null };
    const MES_MIN = '2026-12', MES_MAX = '2027-03';

    function pintar() {
      const [y, m] = st.mes.split('-').map(Number);
      titulo.textContent = `${MESES[m - 1]} ${y}`;
      $('[data-mes="-1"]', pileta).disabled = st.mes <= MES_MIN;
      $('[data-mes="1"]', pileta).disabled = st.mes >= MES_MAX;
      const primero = new Date(y, m - 1, 1), dias = new Date(y, m, 0).getDate();
      const off = (primero.getDay() + 6) % 7;
      const occ = ocupadas[st.hab], P = HABS[st.hab].precio;
      let html = '';
      for (let k = 0; k < off; k++) html += '<span class="dia vacio"></span>';
      for (let d = 1; d <= dias; d++) {
        const f = `${y}-${pad(m)}-${pad(d)}`;
        const c = ['dia'];
        if (f < hoy) c.push('pasado'); else if (occ.has(f)) c.push('occ');
        const hasta = st.sal || st.vista;
        if (st.ini && f >= st.ini && (hasta ? f < hasta : f === st.ini)) c.push('sel');
        if (st.vista && !st.sal && f >= st.ini && f < st.vista) c.push('previa');
        if (f === st.ini) c.push('ini');
        if (hasta && f === hasta) c.push('fin', 'salida-marca');
        html += `<span class="${c.join(' ')}" data-f="${f}"><b>${d}</b><small>${occ.has(f) ? '' : P}</small></span>`;
      }
      const tot = off + dias; for (let k = tot; k < 42; k++) html += '<span class="dia vacio"></span>';
      grilla.innerHTML = html;
    }
    const valido = f => f && f >= hoy && !ocupadas[st.hab].has(f);
    let ultOnda = 0;
    function onda(x, y, fuerza) {
      const now = performance.now(); if (!fuerza && now - ultOnda < 90) return; ultOnda = now;
      const r = agua.getBoundingClientRect();
      const o = document.createElement('i'); o.className = 'onda'; o.style.left = (x - r.left) + 'px'; o.style.top = (y - r.top) + 'px';
      ondas.appendChild(o); setTimeout(() => o.remove(), 900);
      if (ondas.children.length > 8) ondas.firstChild.remove();
    }

    const paso = $('[data-paso]', pileta);
    const PASOS = { 1: ['1', 'Tocá el día que llegás', 'Después, el día que te vas'], 2: ['2', 'Ahora, el día que te vas', 'La noche de la salida no se cuenta'] };
    const decir = (p, aviso) => {
      const [n, t, s] = typeof p === 'number' ? PASOS[p] : ['!', p, aviso];
      num.textContent = n; paso.textContent = t; sub.textContent = s;
      guia.classList.toggle('aviso', typeof p !== 'number');
      if (typeof p !== 'number') { paso.style.animation = 'none'; void paso.offsetWidth; paso.style.animation = ''; }
    };
    // noches libres entre llegada y salida (la salida puede estar ocupada: esa noche no se duerme)
    const libres = (a, b) => { for (let f = a; f < b; f = masDias(f, 1)) if (!valido(f)) return false; return true; };
    const noches = (a, b) => Math.round((deIso(b) - deIso(a)) / 864e5);

    grilla.addEventListener('click', (e) => {
      const el = e.target.closest('.dia[data-f]'); if (!el || el.classList.contains('vacio')) return;
      const f = el.dataset.f;
      onda(e.clientX, e.clientY, true);
      // paso 1: llegada
      if (!st.ini || st.sal) {
        if (!valido(f)) { decir('Esa noche ya está tomada', 'Elegí otro día de llegada'); return; }
        cerrarFlota(true); st.ini = f; st.sal = null; st.vista = null; decir(2); pintar(); return;
      }
      // paso 2: salida
      if (f <= st.ini) { if (valido(f)) { st.ini = f; st.vista = null; decir(2); pintar(); } return; }
      if (!libres(st.ini, f)) {
        if (valido(f)) { st.ini = f; st.vista = null; pintar(); decir('Había noches ocupadas', `Nueva llegada: ${fCorta(f)}. Tocá tu salida`); }
        else decir('Hay noches ocupadas en el medio', 'Elegí una salida antes de la lona a rayas');
        return;
      }
      if (noches(st.ini, f) < MIN_NOCHES) { decir(`Mínimo ${MIN_NOCHES} noches`, 'Elegí una salida un poco más adelante'); return; }
      st.sal = f; st.vista = null; pintar(); mostrarFlota();
    });
    // con mouse: mientras elegís la salida, se pintan las noches
    if (matchMedia('(hover:hover)').matches) {
      grilla.addEventListener('pointerover', (e) => {
        if (!st.ini || st.sal) return;
        const el = e.target.closest('.dia[data-f]'); if (!el) return;
        const f = el.dataset.f;
        const v = f > st.ini && libres(st.ini, f) ? f : null;
        if (v !== st.vista) { st.vista = v; pintar(); }
      });
      grilla.addEventListener('pointerleave', () => { if (st.vista) { st.vista = null; pintar(); } });
    }

    function fCorta(f) { const d = deIso(f); return `${DS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`; }
    function mostrarFlota() {
      const H0 = HABS[st.hab], n = noches(st.ini, st.sal), total = n * H0.precio;
      const txt = `Hola Kalá! Quería reservar ${H0.art} ${H0.nombre} del ${fCorta(st.ini)} al ${fCorta(st.sal)} (${n} noches). ¿Está disponible?`;
      flotaIn.innerHTML = `
        <img class="flota__foto" src="${H0.foto}" alt="" width="84" height="84">
        <p class="flota__hab">${H0.nombre}</p>
        <p class="flota__fechas">${n} noches · ${fCorta(st.ini)} → ${fCorta(st.sal)}<br>${H0.detalle}</p>
        <div class="flota__pie">
          <p class="flota__total">${dinero(total)}<small>${dinero(H0.precio)} la noche</small></p>
          <a class="persiana" href="https://wa.me/${WA}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener"><span class="largo">Reservar por WhatsApp</span><span class="corto">Por WhatsApp</span></a>
        </div>`;
      flotaIn.querySelector('.flota__foto')?.addEventListener('load', (e) => { e.target.style.animation = 'none'; }, { once: true });
      flota.hidden = false; guia.hidden = true;
      requestAnimationFrame(() => { const r = flota.getBoundingClientRect(); if (r.bottom > innerHeight - 8) flota.closest('.muelle').scrollIntoView({ block: 'end', behavior: 'smooth' }); });
      flota.style.animation = 'none'; void flota.offsetWidth; flota.style.animation = '';
    }
    function cerrarFlota(silencio) { flota.hidden = true; guia.hidden = false; if (!silencio) { st.ini = st.sal = st.vista = null; decir(1); pintar(); } }

    flota.addEventListener('click', (e) => { if (e.target.closest('[data-cerrar]')) cerrarFlota(); });
    $$('[data-mes]', pileta).forEach(b => b.addEventListener('click', () => {
      const [y, m] = st.mes.split('-').map(Number); const d = new Date(y, m - 1 + Number(b.dataset.mes), 1);
      st.mes = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; pintar();
    }));
    $$('.toalla').forEach(b => b.addEventListener('click', () => {
      $$('.toalla').forEach(x => x.setAttribute('aria-checked', String(x === b)));
      st.hab = b.dataset.hab; cerrarFlota();
    }));
    
    document.addEventListener('pointerdown', (e) => { if (!flota.hidden && !e.target.closest('.pileta')) cerrarFlota(); });
    pintar();
    window.KALA_pileta = { elegir(h) { const b = $(`.toalla[data-hab="${h}"]`, pileta); if (b && st.hab !== h) b.click(); } };
  }

  /* ---------- arrastre con mouse para pistas con scroll-snap (con el dedo ya es nativo) ---------- */
  const finoMouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
  function arrastre(pista, cont) {
    if (!finoMouse) return;
    let id = null, x0 = 0, s0 = 0, mov = false;
    pista.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      id = e.pointerId; x0 = e.clientX; s0 = pista.scrollLeft; mov = false;
    });
    addEventListener('pointermove', (e) => {
      if (id === null || e.pointerId !== id) return;
      const dx = e.clientX - x0;
      if (!mov && Math.abs(dx) > 6) { mov = true; cont.classList.add('arrastra'); }
      if (mov) { e.preventDefault(); pista.scrollLeft = s0 - dx; }
    });
    addEventListener('pointerup', (e) => {
      if (id === null || e.pointerId !== id) return; id = null;
      if (!mov) return;
      const w = pista.clientWidth, dx = e.clientX - x0;
      const i = Math.max(0, Math.round(s0 / w) + (dx < -40 ? 1 : dx > 40 ? -1 : 0));
      const izq = pista.scrollLeft;
      cont.classList.remove('arrastra');
      pista.scrollLeft = izq; pista.scrollTo({ left: i * w, behavior: 'smooth' });
      setTimeout(() => { mov = false; }, 0);
    });
    pista.addEventListener('click', (e) => { if (mov) { e.preventDefault(); e.stopPropagation(); } }, true);
    pista.addEventListener('dragstart', (e) => e.preventDefault());
  }
  const indice = (pista) => Math.round(pista.scrollLeft / Math.max(1, pista.clientWidth));

  /* ---------- popups (dialog) ---------- */
  const abrir = (d) => { if (!d.open) { d.showModal(); H.classList.add('dialogo'); } };
  $$('dialog').forEach(d => {
    d.addEventListener('close', () => { if (!$$('dialog').some(x => x.open)) H.classList.remove('dialogo'); });
    d.addEventListener('click', (e) => {
      if (e.target.closest('[data-cerrar-dialogo]')) { d.close(); return; }
      if (e.target === d && d.classList.contains('fechas')) { // clic en el fondo
        const r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
      }
    });
  });

  /* ---------- visor de fotos (compartido) ---------- */
  const visor = $('#visor');
  const vPista = $('[data-visor-pista]', visor), vTit = $('[data-visor-tit]', visor), vN = $('[data-visor-n]', visor);
  let vTotal = 0;
  function verFotos(fotos, i, titulo) {
    vTotal = fotos.length; vTit.textContent = titulo;
    vPista.innerHTML = fotos.map((f, k) => `<figure><img src="${f.grande}" alt="${f.alt}" width="${f.w}" height="${f.h}" ${Math.abs(k - i) > 1 ? 'loading="lazy"' : ''} decoding="async" draggable="false"></figure>`).join('');
    abrir(visor);
    vPista.style.scrollBehavior = 'auto';
    requestAnimationFrame(() => { vPista.scrollLeft = i * vPista.clientWidth; vPista.style.scrollBehavior = ''; marcarVisor(); vPista.focus({ preventScroll: true }); });
  }
  function marcarVisor() {
    const i = indice(vPista); vN.textContent = `${i + 1} / ${vTotal}`;
    $('[data-visor-paso="-1"]', visor).disabled = i <= 0;
    $('[data-visor-paso="1"]', visor).disabled = i >= vTotal - 1;
  }
  vPista.addEventListener('scroll', () => requestAnimationFrame(marcarVisor), { passive: true });
  $$('[data-visor-paso]', visor).forEach(b => b.addEventListener('click', () => {
    vPista.scrollTo({ left: (indice(vPista) + Number(b.dataset.visorPaso)) * vPista.clientWidth, behavior: 'smooth' });
  }));
  visor.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      vPista.scrollTo({ left: (indice(vPista) + (e.key === 'ArrowRight' ? 1 : -1)) * vPista.clientWidth, behavior: 'smooth' });
    }
  });
  arrastre(vPista, visor);

  /* ---------- habitaciones: carrusel tipo Booking ---------- */
  $$('[data-car]').forEach(car => {
    const pista = $('[data-pista]', car), total = Number(car.dataset.total);
    const dots = $$('.car__dots i', car), num = $('[data-i]', car);
    const fl = $$('.car__fl', car);
    const marcar = () => {
      const i = Math.min(total - 1, indice(pista));
      num.textContent = i + 1;
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
      fl[0].disabled = i <= 0; fl[1].disabled = i >= total - 1;
    };
    pista.addEventListener('scroll', () => requestAnimationFrame(marcar), { passive: true });
    fl.forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      pista.scrollTo({ left: (indice(pista) + Number(b.dataset.paso)) * pista.clientWidth, behavior: 'smooth' });
    }));
    pista.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pista.scrollTo({ left: (indice(pista) + (e.key === 'ArrowRight' ? 1 : -1)) * pista.clientWidth, behavior: 'smooth' }); }
      if (e.key === 'Enter') abrirVisorHab(indice(pista));
    });
    arrastre(pista, car);
    const fotos = $$('img', pista).map(im => ({ grande: im.getAttribute('src').replace('-800.webp', '-1400.webp'), alt: im.alt, w: im.width, h: im.height }));
    const abrirVisorHab = (i) => verFotos(fotos, i, car.dataset.nombre);
    pista.addEventListener('click', () => abrirVisorHab(indice(pista)));
    $$('[data-grande]', car.closest('.hab')).forEach(b => b.addEventListener('click', () => abrirVisorHab(b.classList.contains('hab__fotos') ? 0 : indice(pista))));
    marcar();
  });

  /* ¿Cuántos son? */
  $$('[data-cuantos]').forEach(b => b.addEventListener('click', () => {
    const ya = b.getAttribute('aria-pressed') === 'true';
    $$('[data-cuantos]').forEach(x => x.setAttribute('aria-pressed', 'false'));
    const n = ya ? 0 : Number(b.dataset.cuantos);
    if (n) b.setAttribute('aria-pressed', 'true');
    $$('.hab').forEach(h => h.classList.toggle('no-entra', n > Number(h.dataset.cap)));
  }));

  /* Ver fechas → la pileta en un popup */
  const fechas = $('#fechas');
  $$('[data-fechas]').forEach(b => b.addEventListener('click', () => {
    window.KALA_pileta?.elegir(b.dataset.fechas);
    abrir(fechas);
    fechas.scrollTop = 0;
  }));

  /* ---------- WOW: un día en Kalá ---------- */
  const MOM = [
    { fin: 'IMÉRA', hora: '8:00 · Buenos días', gr: 'Καλημέρα', txt: 'Desayuno buffet de 8:00 a 11:00 hs: jugo exprimido, frutas, croissants y huevos, adentro o afuera frente al jardín.' },
    { fin: 'Ó BÁNIO', hora: '11:00 · Buen baño', gr: 'Καλό μπάνιο', txt: 'La pileta entre palmeras y buganvilias, con reposeras al sol y el jardín alrededor.' },
    { fin: 'Ó DRÓMO', hora: '14:00 · Buen camino', gr: 'Καλό δρόμο', txt: 'Bicis sin cargo para bajar a playa Montoya o seguir hasta el puente de La Barra.' },
    { fin: 'ISPÉRA', hora: '19:00 · Buenas tardes', gr: 'Καλησπέρα', txt: 'El sol cae detrás de los pinos de Altos de Montoya. Sauna, y después a cenar a La Barra.' },
    { fin: 'INÍJTA', hora: '22:00 · Buenas noches', gr: 'Καληνύχτα', txt: 'La pileta se ilumina y la casa blanca se apaga despacio. Mañana, otra vez kaliméra.' },
  ];
  const escena = $('[data-escena]');
  if (escena) {
    const fotosE = $$('.escena__foto', escena), botones = $$('[data-momento]', escena), sol = $('[data-sol]', escena);
    const fin = $('[data-fin]', escena), hora = $('[data-hora]', escena), gr = $('[data-gr]', escena), txt = $('[data-txt]', escena);
    let act = 0, auto = null, quieto = false;
    const ponerSol = () => {
      const b = botones[act], lr = b.parentElement.getBoundingClientRect(), br = b.getBoundingClientRect();
      sol.style.left = (br.left - lr.left + br.width / 2) + 'px';
      sol.classList.toggle('tarde', act === 3); sol.classList.toggle('noche', act === 4);
    };
    const reanim = (el) => { el.classList.remove('cambia'); void el.offsetWidth; el.classList.add('cambia'); };
    function ir(n) {
      n = (n + MOM.length) % MOM.length; if (n === act) return;
      const m = MOM[n];
      fotosE.forEach(f => f.classList.remove('entra'));
      const nueva = fotosE[n];
      nueva.classList.add('entra');
      nueva.addEventListener('animationend', function fin_() {
        nueva.removeEventListener('animationend', fin_);
        fotosE.forEach(f => f.classList.toggle('on', f === nueva)); nueva.classList.remove('entra');
      });
      act = n;
      fin.innerHTML = [...m.fin].map((c, k) => c === ' ' ? ' ' : `<i style="--k:${k}">${c}</i>`).join('');
      hora.textContent = m.hora; gr.textContent = m.gr; txt.textContent = m.txt;
      reanim(hora); reanim(gr); reanim(txt);
      botones.forEach((b, k) => b.setAttribute('aria-selected', String(k === n)));
      escena.classList.toggle('noche', n === 4);
      ponerSol();
    }
    const parar = () => { quieto = true; clearInterval(auto); auto = null; };
    botones.forEach((b, k) => b.addEventListener('click', () => { parar(); ir(k); }));
    // arrastrar o deslizar de costado
    let x0 = null, y0 = 0;
    escena.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; x0 = e.clientX; y0 = e.clientY; if (e.pointerType === 'mouse') escena.classList.add('arrastra'); });
    const soltar = (e) => {
      escena.classList.remove('arrastra');
      if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { parar(); ir(act + (dx < 0 ? 1 : -1)); }
    };
    escena.addEventListener('pointerup', soltar);
    escena.addEventListener('pointercancel', () => { x0 = null; escena.classList.remove('arrastra'); });
    escena.addEventListener('dragstart', (e) => e.preventDefault());
    escena.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { parar(); ir(act + (e.key === 'ArrowRight' ? 1 : -1)); botones[act].focus(); } });
    // pasa solo mientras se ve, hasta que la persona la toca
    const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !quieto && !calma && !auto) auto = setInterval(() => ir(act + 1), 5200);
      else if (!e.isIntersecting && auto) { clearInterval(auto); auto = null; }
    }, { threshold: .55 }).observe(escena);
    addEventListener('resize', ponerSol); ponerSol();
    document.fonts?.ready.then(ponerSol);
  }

  /* ---------- la casa, rincón por rincón ---------- */
  const mos = $('[data-mos]'), CASA = window.CASA || {};
  function lugar(k) {
    const L = CASA[k]; if (!L || !mos) return;
    const n = L.fotos.length;
    mos.classList.toggle('mos--4', n === 4);
    const vis = Math.min(5, n);
    mos.innerHTML = L.fotos.map(([w, h], i) => {
      const s = `img/c/${k}-${String(i + 1).padStart(2, '0')}`;
      return `<button type="button" class="mos__f" style="--k:${Math.min(i, 5)}" data-i="${i}" aria-label="${L.nombre}, foto ${i + 1} de ${n}: ver en grande">
        <img src="${s}-800.webp" alt="" width="${w}" height="${h}" loading="lazy" decoding="async" draggable="false">
        ${i === vis - 1 && n > 1 ? `<span class="mos__ver">Ver las ${n} fotos</span>` : ''}<span class="mos__n">${i + 1} / ${n}</span></button>`;
    }).join('');
    mos.scrollLeft = 0;
  }
  if (mos) {
    const css = document.createElement('style');
    css.textContent = '@media (min-width:768px){.mos__f:nth-child(n+6){display:none}}';
    document.head.appendChild(css);
    let actual = 'pileta';
    $$('[data-lugar]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.lugar === actual) return; actual = b.dataset.lugar;
      $$('[data-lugar]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
      lugar(actual);
      if (innerWidth < 768) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    }));
    mos.addEventListener('click', (e) => {
      const f = e.target.closest('.mos__f'); if (!f) return;
      const L = CASA[actual];
      const fotos = L.fotos.map(([w, h], i) => ({ grande: `img/c/${actual}-${String(i + 1).padStart(2, '0')}-1400.webp`, alt: `${L.nombre}, foto ${i + 1}`, w, h }));
      verFotos(fotos, Number(f.dataset.i), L.nombre);
    });
    // la casa entra cuando se ve (así la brocha se luce)
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { lugar(actual); o.disconnect(); } }, { rootMargin: '0px 0px -15% 0px' }).observe(mos);
  }

  /* ---------- cómo llegar: mapa con el pin de Kalá ---------- */
  const mapa = $('[data-mapa]');
  if (mapa) {
    const cargar = () => new Promise((ok, mal) => {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(l);
      const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; s.onload = ok; s.onerror = mal; document.head.appendChild(s);
    });
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return; o.disconnect();
      cargar().then(() => {
        const L = window.L, P = [-34.909875, -54.852147];
        const m = L.map($('[data-lienzo]', mapa), { center: [-34.9108, -54.8505], zoom: 15, scrollWheelZoom: false, dragging: !L.Browser.mobile, tap: false, zoomControl: true, attributionControl: true });
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(m);
        const icono = L.divIcon({ className: '', html: '<div class="pin"><span class="pin__onda"></span><span class="pin__placa">K</span><span class="pin__flor"></span></div>', iconSize: [56, 70], iconAnchor: [28, 70] });
        L.marker(P, { icon: icono, title: 'Kalá Hotel Boutique', keyboard: false }).addTo(m);
      }).catch(() => { mapa.innerHTML = '<a class="link" style="position:absolute;inset:0;display:grid;place-items:center" href="https://www.google.com/maps/search/?api=1&query=-34.909875%2C-54.852147" target="_blank" rel="noopener">Ver el mapa en Google Maps</a>'; });
    }, { rootMargin: '400px 0px' }).observe(mapa);
  }

})();
