(() => {
  const fmt = n => Math.round(n).toLocaleString('cs-CZ').replace(/\s/g, ' ');
  const setP = r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');

  const kc = n => fmt(n) + ' Kč';
  const mesicu = n => n + ' měsíců';
  document.querySelectorAll('[data-kalk]').forEach(f => {
    const pos = k => f.querySelector(`[data-posuvnik="${k}"]`);
    const cenaIn = f.querySelector('[data-cislo="cena"]');
    const out = k => f.querySelector(`[data-vystup="${k}"]`);
    const vys = k => f.querySelector(`[data-vysledek="${k}"]`);
    const pomer = f.querySelector('[data-pomer]');
    const cenaR = pos('cena'), akR = pos('akontace'), dobaR = pos('doba');
    const predat = f.querySelectorAll('a[data-predat]');

    if (f.hasAttribute('data-z-url')) {
      const q = new URLSearchParams(location.search);
      const nast = (r, v) => { const n = parseInt(v, 10); if (!isNaN(n)) r.value = Math.min(Math.max(n, +r.min), +r.max); };
      nast(cenaR, q.get('cena')); nast(akR, q.get('akontace')); nast(dobaR, q.get('doba'));
    }

    const prepocet = () => {
      [cenaR, akR, dobaR].forEach(setP);
      const cena = +cenaR.value, ak = +akR.value, doba = +dobaR.value;
      const akontace = cena * ak / 100, fin = cena - akontace, m = Math.round(fin / doba);
      if (document.activeElement !== cenaIn) cenaIn.value = fmt(cena);
      if (out('akontace')) out('akontace').textContent = ak;
      if (out('doba')) out('doba').textContent = doba;
      vys('splatka').textContent = fmt(m);
      vys('akontace').textContent = kc(akontace);
      vys('financovano').textContent = kc(fin);
      if (pomer) pomer.style.width = Math.max(ak, 1.5) + '%';
      const q = '?cena=' + cena + '&akontace=' + ak + '&doba=' + doba;
      predat.forEach(a => { a.href = a.getAttribute('href').split('?')[0].split('#')[0] + q + '#poptavka'; });
      if (f.classList.contains('kalk-plna')) {
        const typ = f.querySelector('[data-typ]:checked'), tv = typ ? typ.value : '';
        document.querySelectorAll('[data-skryte]').forEach(s => { s.value = { cena, ak, doba, m, typ: tv }[s.dataset.skryte]; });
        const sv = document.querySelector('[data-shrnuti-v]'), sm = document.querySelector('[data-shrnuti-m]');
        if (sv) sv.textContent = (tv ? (tv === 'Motocykl' ? tv : tv + ' vozidlo') + ' · ' : '') + kc(cena) + ' · akontace ' + ak + ' % · ' + mesicu(doba);
        if (sm) sm.textContent = kc(m);
      }
    };

    [cenaR, akR, dobaR].forEach(r => r.addEventListener('input', prepocet));
    f.querySelectorAll('[data-typ]').forEach(r => r.addEventListener('change', prepocet));
    cenaIn.addEventListener('input', () => {
      const n = parseInt(cenaIn.value.replace(/\D/g, ''), 10);
      if (!isNaN(n)) { cenaR.value = Math.min(Math.max(n, +cenaR.min), +cenaR.max); prepocet(); }
    });
    cenaIn.addEventListener('blur', () => { cenaIn.value = fmt(+cenaR.value); });
    cenaIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); cenaIn.blur(); } });
    f.addEventListener('submit', e => e.preventDefault());
    prepocet();
  });

  /* průvodce poptávkou */
  const pr = document.querySelector('[data-pruvodce]');
  if (pr) {
    const kroky = [...pr.querySelectorAll('[data-krok]')];
    const stavText = pr.querySelector('[data-pruvodce-text]'), stavCara = pr.querySelector('[data-pruvodce-cara]');
    const zpravy = pr.querySelector('[data-stav]'), hotovo = pr.querySelector('[data-hotovo]');
    let i = 0;
    const hodnota = n => { const x = pr.querySelector(`input[name="${n}"]:checked:not(:disabled)`); return x ? x.value : ''; };
    const podnika = () => ['OSVČ', 'Firma s.r.o.'].includes(hodnota('prace'));
    const platne = () => kroky.filter(k => k.dataset.krok !== 'ico' || podnika());
    const nastavDelku = () => {
      const prace = hodnota('prace') || 'Zaměstnaný';
      pr.querySelectorAll('[data-delka]').forEach(d => {
        const ano = d.dataset.delka === prace;
        d.hidden = !ano; d.querySelectorAll('input').forEach(x => { x.disabled = !ano; });
      });
      pr.querySelector('[data-legenda-delka]').textContent = { 'Zaměstnaný': 'Jak dlouho jste zaměstnaný?', 'OSVČ': 'Jak dlouho jste OSVČ?', 'Firma s.r.o.': 'Jak dlouho máte s.r.o.?' }[prace];
      const ico = pr.querySelector('input[name="ico"]');
      ico.required = podnika(); ico.disabled = !ico.required;
    };
    const ukazKrok = fokus => {
      const p = platne();
      if (i >= p.length) i = p.length - 1;
      kroky.forEach(k => k.classList.toggle('je-aktivni', k === p[i]));
      pr.classList.toggle('prvni', i === 0);
      pr.classList.toggle('posledni', i === p.length - 1);
      stavText.textContent = 'Krok ' + (i + 1) + ' z ' + p.length;
      stavCara.style.width = ((i + 1) / p.length * 100) + '%';
      if (fokus) {
        const leg = p[i].querySelector('legend');
        leg.setAttribute('tabindex', '-1'); leg.focus({ preventScroll: true });
        const r = pr.getBoundingClientRect();
        if (r.top < 80) scrollBy({ top: r.top - 110, behavior: 'smooth' });
      }
    };
    const platnyKrok = () => {
      const pole = platne()[i].querySelectorAll('input:not([type="hidden"]):not(:disabled), textarea:not(:disabled)');
      for (const x of pole) {
        if (x.closest('[hidden]') || x.closest('.past')) continue;
        if (!x.checkValidity()) {
          zpravy.textContent = x.type === 'radio' ? 'Vyberte prosím jednu z možností.' : 'Zkontrolujte prosím povinná pole.';
          if (x.type !== 'radio') x.reportValidity();
          return false;
        }
      }
      zpravy.textContent = '';
      return true;
    };
    pr.addEventListener('change', e => {
      if (e.target.name === 'prace') nastavDelku();
      if (e.target.name === 'bankrot') {
        const det = pr.querySelector('[data-pri-ano]');
        det.hidden = e.target.value !== 'Ano';
        det.querySelector('textarea').required = e.target.value === 'Ano';
      }
      if (e.target.type === 'radio') zpravy.textContent = '';
      ukazKrok(false);
    });
    pr.querySelector('[data-dal]').addEventListener('click', () => { if (platnyKrok()) { i++; ukazKrok(true); } });
    pr.querySelector('[data-zpet]').addEventListener('click', () => { if (i > 0) { i--; zpravy.textContent = ''; ukazKrok(true); } });
    pr.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !pr.classList.contains('posledni')) { e.preventDefault(); pr.querySelector('[data-dal]').click(); }
    });
    const hotovoUkaz = demo => {
      pr.classList.add('je-hotovo'); hotovo.hidden = false;
      pr.querySelector('[data-demo-pozn]').hidden = !demo;
      hotovo.focus({ preventScroll: true });
    };
    pr.addEventListener('submit', e => {
      e.preventDefault();
      if (!platnyKrok()) return;
      if (pr.querySelector('input[name="_gotcha"]').value) return;
      const endpoint = pr.dataset.endpoint, demo = pr.dataset.demo === '1';
      if (demo || !endpoint) { hotovoUkaz(true); return; }
      zpravy.textContent = 'Odesílám…';
      fetch(endpoint, { method: 'POST', body: new FormData(pr), headers: { Accept: 'application/json' } })
        .then(r => { if (!r.ok) throw new Error(r.status); zpravy.textContent = ''; hotovoUkaz(false); })
        .catch(() => { zpravy.textContent = 'Jejda… Něco se pokazilo. Zkuste to prosím znovu a zkontrolujte povinná pole.'; });
    });
    nastavDelku(); ukazKrok(false);
  }

  /* běžné formuláře */
  document.querySelectorAll('form.formular').forEach(f => {
    const stav = f.querySelector('.formular-stav');
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (f.querySelector('.past input').value) return;
      if (!f.checkValidity()) { f.reportValidity(); return; }
      const endpoint = f.dataset.endpoint, demo = f.dataset.demo === '1';
      if (demo || !endpoint) { stav.textContent = 'Úspěšně odesláno! (Ukázka návrhu: nic se neodesílá.)'; return; }
      stav.textContent = 'Odesílám…';
      fetch(endpoint, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })
        .then(r => { if (!r.ok) throw new Error(r.status); f.reset(); stav.textContent = 'Úspěšně odesláno!'; })
        .catch(() => { stav.textContent = 'Jejda… Něco se pokazilo. Zkuste to prosím znovu a zkontrolujte povinná pole.'; });
    });
  });

  /* FAQ postranní navigace */
  const faqOdkazy = document.querySelectorAll('[data-faq-nav] a');
  if (faqOdkazy.length && 'IntersectionObserver' in window) {
    const podle = {};
    faqOdkazy.forEach(a => { podle[a.getAttribute('href').split('#')[1]] = a; });
    const io = new IntersectionObserver(z => z.forEach(x => {
      if (x.isIntersecting && podle[x.target.id]) { faqOdkazy.forEach(a => a.classList.remove('je-tu')); podle[x.target.id].classList.add('je-tu'); }
    }), { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(podle).forEach(id => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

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

  /* Kalkulačka pro makléře */
  document.querySelectorAll('[data-mk-kalk]').forEach(k => {
    const v = n => parseFloat((k.querySelector(`[data-mk="${n}"]`).value || '').replace(',', '.')) || 0;
    const o = n => k.querySelector(`[data-mk-out="${n}"]`);
    const kc = x => Math.round(x).toLocaleString('cs-CZ').replace(/\u00a0|\s/g, '\u00a0') + '\u00a0Kč / hod.';
    const spocti = () => {
      const cas = v('cas'), min = v('min');
      const a = cas > 0 ? v('provize') / cas : 0, b = min > 0 ? v('odmena') / (min / 60) : 0;
      const usetreno = Math.max(0, Math.round(cas * 60 - min));
      o('a').textContent = kc(a); o('b').textContent = kc(b);
      o('cas').textContent = `${Math.floor(usetreno / 60)} h ${usetreno % 60} min.`;
      o('pomer').textContent = a > 0 ? (b / a).toLocaleString('cs-CZ', { maximumFractionDigits: 1 }) + '×' : '–';
    };
    k.querySelectorAll('[data-mk]').forEach(i => i.addEventListener('input', spocti));
    spocti();
  });

  /* Doplnění dokladů: upozornění jen bez parametrů z e-mailu */
  const neuplny = document.querySelector('[data-dd-neuplny]');
  if (neuplny) neuplny.hidden = !!location.search;
})();
