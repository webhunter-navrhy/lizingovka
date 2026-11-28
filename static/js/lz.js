(() => {
  const fmt = n => Math.round(n).toLocaleString('cs-CZ').replace(/\s/g, ' ');
  const setP = r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');

  document.querySelectorAll('[data-kalk]').forEach(f => {
    const pos = k => f.querySelector(`[data-posuvnik="${k}"]`);
    const cenaIn = f.querySelector('[data-cislo="cena"]');
    const out = k => f.querySelector(`[data-vystup="${k}"]`);
    const vys = k => f.querySelector(`[data-vysledek="${k}"]`);
    const pomer = f.querySelector('[data-pomer]');
    const cenaR = pos('cena'), akR = pos('akontace'), dobaR = pos('doba');

    const prepocet = () => {
      [cenaR, akR, dobaR].forEach(setP);
      const cena = +cenaR.value, ak = +akR.value, doba = +dobaR.value;
      const akontace = cena * ak / 100, fin = cena - akontace;
      if (document.activeElement !== cenaIn) cenaIn.value = fmt(cena);
      if (out('akontace')) out('akontace').textContent = ak;
      if (out('doba')) out('doba').textContent = doba;
      vys('splatka').textContent = fmt(fin / doba);
      vys('akontace').textContent = fmt(akontace) + ' Kč';
      vys('financovano').textContent = fmt(fin) + ' Kč';
      if (pomer) pomer.style.width = Math.max(ak, 1.5) + '%';
    };

    [cenaR, akR, dobaR].forEach(r => r.addEventListener('input', prepocet));
    cenaIn.addEventListener('input', () => {
      const n = parseInt(cenaIn.value.replace(/\D/g, ''), 10);
      if (!isNaN(n)) { cenaR.value = Math.min(Math.max(n, +cenaR.min), +cenaR.max); prepocet(); }
    });
    cenaIn.addEventListener('blur', () => { cenaIn.value = fmt(+cenaR.value); });
    f.addEventListener('submit', e => e.preventDefault());
    prepocet();
  });

  const b = document.querySelector('.burger'), m = document.getElementById('mobilmenu');
  if (b && m) {
    const prepni = o => { b.setAttribute('aria-expanded', o); m.hidden = !o; document.body.classList.toggle('menu-otevrene', o); };
    b.addEventListener('click', () => prepni(b.getAttribute('aria-expanded') !== 'true'));
    m.querySelectorAll('a').forEach(a => a.addEventListener('click', () => prepni(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') prepni(false); });
  }

  const h = document.querySelector('[data-hlava]');
  if (h) {
    const s = () => h.classList.toggle('je-dole', scrollY > 50);
    addEventListener('scroll', s, { passive: true }); s();
  }
})();
