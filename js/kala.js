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
    doble:   { nombre: 'Doble Superior', foto: 'img/k068-800.webp', precio: 133, detalle: '1 cama king · balcón terraza' },
    suite:   { nombre: 'Suite Superior', foto: 'img/k075-800.webp', precio: 168, detalle: 'super king + individual · balcón' },
    estudio: { nombre: 'Estudio al jardín', foto: 'img/k035-800.webp', precio: 152, detalle: 'con cocina · vista al jardín' },
  };
  const MIN_NOCHES = 2, MAIL = 'reservas@kalahotel.com'; // hoy reservan por mail (no publican WhatsApp)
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
      const asunto = `Reserva ${H0.nombre} · ${fCorta(st.ini)} al ${fCorta(st.sal)}`;
      const txt = `Hola Kalá! Quería reservar la ${H0.nombre} del ${fCorta(st.ini)} al ${fCorta(st.sal)} (${n} noches). ¿Está disponible?`;
      flotaIn.innerHTML = `
        <img class="flota__foto" src="${H0.foto}" alt="" width="84" height="84">
        <p class="flota__hab">${H0.nombre}</p>
        <p class="flota__fechas">${n} noches · ${fCorta(st.ini)} → ${fCorta(st.sal)}<br>${H0.detalle}</p>
        <div class="flota__pie">
          <p class="flota__total">${dinero(total)}<small>${dinero(H0.precio)} la noche</small></p>
          <a class="persiana" href="mailto:${MAIL}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(txt)}"><span>Pedir la reserva</span></a>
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
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !flota.hidden) cerrarFlota(); });
    document.addEventListener('pointerdown', (e) => { if (!flota.hidden && !e.target.closest('.pileta')) cerrarFlota(); });
    pintar();
  }

})();
