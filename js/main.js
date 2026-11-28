// Lízingovka – hlavička, menu, kalkulačka „čárka za čárkou“, záložky, průvodce poptávkou, formuláře.
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var KLIC = 'lizingovka-splatka';
  var fmt = function (n) { return Math.round(n).toLocaleString('cs-CZ').replace(/ |,/g, ' '); };
  var kc = function (n) { return fmt(n) + ' Kč'; };
  var mesicu = function (n) { return n + ' ' + (n === 1 ? 'měsíc' : (n >= 2 && n <= 4 ? 'měsíce' : 'měsíců')); };

  /* ---------- hlavička ---------- */
  var hl = document.querySelector('.hlavicka');
  if (hl) {
    var pos = function () { hl.classList.toggle('je-posunuto', window.scrollY > 8); };
    pos(); window.addEventListener('scroll', pos, { passive: true });
  }

  /* ---------- mobilní menu ---------- */
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('menu');
  if (burger && menu) {
    var otevri = function (ano) {
      burger.setAttribute('aria-expanded', ano ? 'true' : 'false');
      menu.hidden = !ano;
      document.body.classList.toggle('menu-otevreno', ano);
      var t = burger.querySelector('.burger-t'); if (t) t.textContent = ano ? 'Zavřít' : 'Menu';
      if (ano) { var a = menu.querySelector('a'); if (a) a.focus(); }
    };
    burger.addEventListener('click', function () { otevri(burger.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { otevri(false); burger.focus(); } });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) otevri(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1180 && !menu.hidden) otevri(false); });
  }

  /* ---------- cedulka za sklem (uložená splátka) ---------- */
  function cedulka() {
    var c = document.querySelector('[data-cedulka]'); if (!c) return;
    var d = null; try { d = JSON.parse(localStorage.getItem(KLIC) || 'null'); } catch (e) {}
    if (!d || !d.m) return;
    c.classList.add('ma-splatku');
    c.querySelector('[data-cedulka-k]').textContent = 'Vaše splátka';
    c.querySelector('[data-cedulka-v]').textContent = fmt(d.m) + ' Kč/měs.';
    c.href = c.href.split('?')[0].split('#')[0] + '?cena=' + d.cena + '&akontace=' + d.ak + '&doba=' + d.doba;
    c.setAttribute('aria-label', 'Vaše orientační splátka ' + fmt(d.m) + ' Kč měsíčně – upravit v kalkulačce');
  }
  cedulka();

  /* ---------- kalkulačka ---------- */
  var MIN = 25000, MAX = 6000000, ROZSAH = MAX / MIN;
  var zaokr = function (p) { return p < 200000 ? Math.round(p / 5000) * 5000 : Math.round(p / 10000) * 10000; };
  var zPos = function (t) { return Math.min(MAX, Math.max(MIN, zaokr(MIN * Math.pow(ROZSAH, t / 1000)))); };
  var naPos = function (p) { return Math.round(1000 * Math.log(p / MIN) / Math.log(ROZSAH)); };
  var params = new URLSearchParams(location.search);

  document.querySelectorAll('[data-kalk]').forEach(function (k) {
    var el = function (s) { return k.querySelector(s); };
    var vCena = el('[data-cena]'), rCena = el('[data-cena-r]'), rAk = el('[data-ak]'), rDoba = el('[data-doba]');
    var oAk = el('[data-ak-v]'), oDoba = el('[data-doba-v]'), oM = el('[data-splatka]'), oAkc = el('[data-akc]'), oFin = el('[data-fin]');
    var cta = el('[data-kalk-cta]'), silnice = el('[data-silnice]'), najezd = el('[data-najezd]'), cara = el('[data-cara]'), cteni = el('[data-cteni]');
    var plna = k.classList.contains('kalk-plna');
    var cteniVychozi = cteni ? cteni.innerHTML : '';
    var cena = 450000, aktivni = 0, stav = {};

    // předvyplnění z odkazu (?cena=&akontace=&doba=) nebo z uložené cedulky (jen plná kalkulačka)
    if (plna) {
      var ulozeno = null; try { ulozeno = JSON.parse(localStorage.getItem(KLIC) || 'null'); } catch (e) {}
      var pc = +params.get('cena') || (ulozeno && ulozeno.cena), pa = params.get('akontace'), pd = +params.get('doba');
      if (pa === null && ulozeno) pa = ulozeno.ak;
      if (!pd && ulozeno) pd = ulozeno.doba;
      if (pc) cena = Math.min(MAX, Math.max(MIN, pc));
      if (pa !== null && pa !== undefined && !isNaN(+pa)) rAk.value = Math.round(+pa / +rAk.step) * +rAk.step;
      if (pd) rDoba.value = Math.round(pd / 12) * 12;
    }

    function vypln(r) { r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); }

    function postavCarky(doba) {
      if (cara.children.length && +cara.dataset.doba === doba) return;
      cara.dataset.doba = doba;
      var h = '';
      for (var r = 0; r * 12 < doba; r++) {
        h += '<span class="rok" data-rok="' + (r + 1) + '">';
        for (var m = 0; m < Math.min(12, doba - r * 12); m++) h += '<i></i>';
        h += '</span>';
      }
      cara.innerHTML = h;
      silnice.setAttribute('aria-valuemax', doba);
      if (aktivni > doba) aktivni = 0;
    }

    function ukaz(n) {
      var carky = cara.querySelectorAll('i');
      carky.forEach(function (c, i) { c.classList.toggle('zaplaceno', i < n - 1); c.classList.toggle('aktivni', i === n - 1); });
      silnice.classList.toggle('prochazi', n > 0);
      if (!n) { cteni.innerHTML = cteniVychozi; silnice.setAttribute('aria-valuenow', 1); silnice.removeAttribute('aria-valuetext'); return; }
      var zbyva = Math.max(0, stav.fin - stav.m * n);
      if (n === stav.doba) zbyva = 0;
      var text = 'Měsíc <strong>' + n + '</strong> z ' + stav.doba + ' · splátka ' + kc(stav.m) + ' · zbývá ' + kc(zbyva) + ' <span>(bez úroku)</span>';
      if (n === stav.doba) text = 'Měsíc <strong>' + n + '</strong> z ' + stav.doba + ' · poslední splátka. Konec cesty – auto je vaše (u leasingu podle smlouvy).';
      cteni.innerHTML = text;
      silnice.setAttribute('aria-valuenow', n);
      silnice.setAttribute('aria-valuetext', 'Měsíc ' + n + ' z ' + stav.doba + ', zbývá ' + fmt(zbyva) + ' korun');
    }

    function prepocet(ulozit) {
      var ak = +rAk.value, doba = +rDoba.value;
      var akc = Math.round(cena * ak / 100), fin = cena - akc, m = Math.round(fin / doba);
      stav = { cena: cena, ak: ak, doba: doba, akc: akc, fin: fin, m: m };
      if (document.activeElement !== vCena) vCena.value = fmt(cena);
      rCena.value = naPos(cena); rCena.setAttribute('aria-valuetext', kc(cena));
      oAk.textContent = ak + ' %'; rAk.setAttribute('aria-valuetext', ak + ' %, ' + kc(akc));
      oDoba.textContent = mesicu(doba); rDoba.setAttribute('aria-valuetext', mesicu(doba));
      [rCena, rAk, rDoba].forEach(vypln);
      oM.textContent = fmt(m); oAkc.textContent = kc(akc); oFin.textContent = kc(fin);
      najezd.style.setProperty('--ak', ak);
      najezd.setAttribute('style', '--ak:' + ak + (ak === 0 ? ';' : ''));
      najezd.classList.toggle('uzky', ak < 10);
      postavCarky(doba);
      ukaz(aktivni && aktivni <= doba ? aktivni : 0);
      var q = '?cena=' + cena + '&akontace=' + ak + '&doba=' + doba;
      if (cta) {
        if (plna) cta.setAttribute('href', '#poptavka');
        else cta.setAttribute('href', cta.getAttribute('href').split('?')[0].split('#')[0] + q + '#poptavka');
      }
      if (ulozit) {
        try { localStorage.setItem(KLIC, JSON.stringify({ m: m, cena: cena, ak: ak, doba: doba })); } catch (e) {}
        cedulka();
      }
      if (plna) {
        var typ = k.querySelector('[data-typ]:checked');
        document.querySelectorAll('[data-skryte]').forEach(function (s) {
          s.value = { cena: cena, ak: ak, doba: doba, m: m, typ: typ ? typ.value : '' }[s.dataset.skryte];
        });
        var sv = document.querySelector('[data-shrnuti-v]'), sm = document.querySelector('[data-shrnuti-m]');
        if (sv) sv.textContent = (typ ? typ.value + ' vozidlo · ' : '') + kc(cena) + ' · akontace ' + ak + ' % · ' + mesicu(doba);
        if (sm) sm.textContent = kc(m);
      }
    }

    rCena.addEventListener('input', function () { cena = zPos(+rCena.value); prepocet(true); });
    [rAk, rDoba].forEach(function (r) { r.addEventListener('input', function () { prepocet(true); }); });
    k.querySelectorAll('[data-typ]').forEach(function (t) { t.addEventListener('change', function () { prepocet(false); }); });
    vCena.addEventListener('input', function () {
      var c = parseInt(vCena.value.replace(/\D/g, ''), 10);
      if (c >= MIN && c <= MAX) { cena = c; prepocet(true); }
    });
    vCena.addEventListener('blur', function () {
      var c = parseInt(vCena.value.replace(/\D/g, ''), 10);
      cena = isNaN(c) ? cena : Math.min(MAX, Math.max(MIN, c));
      vCena.value = fmt(cena); prepocet(true);
    });
    vCena.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); vCena.blur(); } });

    // procházení silnice myší, dotykem a šipkami
    var zCarky = function (t) { var i = Array.prototype.indexOf.call(cara.querySelectorAll('i'), t); return i + 1; };
    cara.addEventListener('pointerover', function (e) { if (e.target.tagName === 'I') { aktivni = zCarky(e.target); ukaz(aktivni); } });
    cara.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') return;
      var t = document.elementFromPoint(e.clientX, e.clientY);
      if (t && t.tagName === 'I' && cara.contains(t)) { aktivni = zCarky(t); ukaz(aktivni); }
    });
    cara.addEventListener('click', function (e) {
      var r = e.target.closest('.rok'); if (!r) return;
      var t = e.target.tagName === 'I' ? e.target : r.querySelector('i');
      aktivni = zCarky(t); ukaz(aktivni);
    });
    silnice.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { aktivni = 0; ukaz(0); } });
    silnice.addEventListener('keydown', function (e) {
      var n = aktivni || 0, d = stav.doba;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') n = Math.min(d, n + 1);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') n = Math.max(1, n - 1);
      else if (e.key === 'PageUp') n = Math.min(d, n + 12);
      else if (e.key === 'PageDown') n = Math.max(1, n - 12);
      else if (e.key === 'Home') n = 1;
      else if (e.key === 'End') n = d;
      else return;
      e.preventDefault(); aktivni = n; ukaz(n);
    });
    silnice.addEventListener('blur', function () { aktivni = 0; ukaz(0); });

    prepocet(false);
  });

  /* ---------- záložky Pro koho ---------- */
  document.querySelectorAll('[data-zalozky]').forEach(function (z) {
    var tabs = Array.prototype.slice.call(z.querySelectorAll('[role="tab"]'));
    var vyber = function (t, fokus) {
      tabs.forEach(function (x) {
        var ano = x === t;
        x.setAttribute('aria-selected', ano ? 'true' : 'false');
        x.tabIndex = ano ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !ano;
      });
      if (fokus) t.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { vyber(t); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); vyber(n, true); }
      });
    });
  });

  /* ---------- FAQ: zvýraznění skupiny v postranní trase ---------- */
  var faqOdkazy = document.querySelectorAll('.faq-zastavky a');
  if (faqOdkazy.length && 'IntersectionObserver' in window) {
    var podle = {};
    faqOdkazy.forEach(function (a) { podle[a.getAttribute('href').split('#')[1]] = a.parentNode; });
    var io = new IntersectionObserver(function (zaznamy) {
      zaznamy.forEach(function (z) {
        if (z.isIntersecting && podle[z.target.id]) {
          faqOdkazy.forEach(function (a) { a.parentNode.classList.remove('je-tu'); });
          podle[z.target.id].classList.add('je-tu');
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(podle).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- průvodce poptávkou (kalkulačka) ---------- */
  var pr = document.querySelector('[data-pruvodce]');
  if (pr) {
    var kroky = Array.prototype.slice.call(pr.querySelectorAll('[data-krok]'));
    var stavText = pr.querySelector('[data-pruvodce-text]'), stavCara = pr.querySelector('[data-pruvodce-cara]');
    var zpravy = pr.querySelector('[data-stav]');
    var i = 0;
    var hodnota = function (n) { var x = pr.querySelector('input[name="' + n + '"]:checked:not(:disabled)'); return x ? x.value : ''; };
    var platne = function () {
      var prace = hodnota('prace');
      return kroky.filter(function (k) { return k.dataset.krok !== 'ico' || prace === 'OSVČ' || prace === 'Firma s.r.o.'; });
    };
    var nastavDelku = function () {
      var prace = hodnota('prace') || 'Zaměstnaný';
      pr.querySelectorAll('[data-delka]').forEach(function (d) {
        var ano = d.dataset.delka === prace;
        d.hidden = !ano;
        d.querySelectorAll('input').forEach(function (x) { x.disabled = !ano; });
      });
      var leg = pr.querySelector('[data-legenda-delka]');
      leg.textContent = { 'Zaměstnaný': 'Jak dlouho jste zaměstnaný?', 'OSVČ': 'Jak dlouho jste OSVČ?', 'Firma s.r.o.': 'Jak dlouho máte s.r.o.?' }[prace];
      var ico = pr.querySelector('input[name="ico"]');
      ico.required = prace === 'OSVČ' || prace === 'Firma s.r.o.';
      ico.disabled = !ico.required;
    };
    var ukazKrok = function (fokus) {
      var p = platne();
      if (i >= p.length) i = p.length - 1;
      kroky.forEach(function (k) { k.classList.toggle('je-aktivni', k === p[i]); });
      pr.classList.toggle('prvni', i === 0);
      pr.classList.toggle('posledni', i === p.length - 1);
      stavText.textContent = 'Krok ' + (i + 1) + ' z ' + p.length;
      stavCara.style.setProperty('--p', ((i + 1) / p.length * 100) + '%');
      if (fokus) {
        var leg = p[i].querySelector('legend');
        leg.setAttribute('tabindex', '-1'); leg.focus({ preventScroll: true });
        var r = pr.getBoundingClientRect();
        if (r.top < 70) window.scrollBy({ top: r.top - 100, behavior: 'smooth' });
      }
    };
    var platnyKrok = function () {
      var k = platne()[i];
      var pole = k.querySelectorAll('input:not([type="hidden"]):not(:disabled), textarea:not(:disabled)');
      for (var j = 0; j < pole.length; j++) {
        if (pole[j].closest('[hidden]') || pole[j].closest('.past')) continue;
        if (!pole[j].checkValidity()) {
          if (pole[j].type === 'radio') zpravy.textContent = 'Vyberte prosím jednu z možností.';
          pole[j].reportValidity(); return false;
        }
      }
      zpravy.textContent = '';
      return true;
    };
    pr.addEventListener('change', function (e) {
      if (e.target.name === 'prace') nastavDelku();
      if (e.target.name === 'bankrot') {
        var det = pr.querySelector('[data-pri-ano]');
        det.hidden = e.target.value !== 'Ano';
        det.querySelector('textarea').required = e.target.value === 'Ano';
      }
      if (e.target.type === 'radio') zpravy.textContent = '';
      ukazKrok(false);
    });
    pr.querySelector('[data-dal]').addEventListener('click', function () { if (platnyKrok()) { i++; ukazKrok(true); } });
    pr.querySelector('[data-zpet]').addEventListener('click', function () { if (i > 0) { i--; zpravy.textContent = ''; ukazKrok(true); } });
    pr.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !pr.classList.contains('posledni')) {
        e.preventDefault(); pr.querySelector('[data-dal]').click();
      }
    });
    pr.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!platnyKrok()) return;
      if (pr.querySelector('input[name="_gotcha"]').value) return;
      var endpoint = pr.getAttribute('data-endpoint'), demo = pr.getAttribute('data-demo') === '1';
      if (demo || !endpoint) {
        zpravy.textContent = 'Ukázka formuláře: nic se neodesílá. Po spuštění webu bude zpráva doručena na e-mail firmy.';
        return;
      }
      zpravy.textContent = 'Odesílám…';
      fetch(endpoint, { method: 'POST', body: new FormData(pr), headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); pr.reset(); i = 0; nastavDelku(); ukazKrok(false); zpravy.textContent = 'Děkujeme, poptávka byla odeslána. Ozveme se obvykle do 30 minut během pracovní doby.'; })
        .catch(function () { zpravy.textContent = 'Odeslání se nepodařilo. Napište nám prosím e-mailem.'; });
    });
    nastavDelku();
    ukazKrok(false);
  }

  /* ---------- běžné formuláře: demo režim neodesílá nic, ostrý režim posílá na endpoint ---------- */
  document.querySelectorAll('form.formular').forEach(function (f) {
    var stav = f.querySelector('.formular-stav');
    f.addEventListener('submit', function (e) {
      var endpoint = f.getAttribute('data-endpoint');
      var demo = f.getAttribute('data-demo') === '1';
      if (f.querySelector('.past input').value) { e.preventDefault(); return; }   // robot
      if (demo || !endpoint) {
        e.preventDefault();
        stav.textContent = 'Ukázka formuláře: nic se neodesílá. Po spuštění webu bude zpráva doručena na e-mail firmy.';
        return;
      }
      e.preventDefault();
      stav.textContent = 'Odesílám…';
      fetch(endpoint, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); f.reset(); stav.textContent = 'Děkujeme, zpráva byla odeslána.'; })
        .catch(function () { stav.textContent = 'Odeslání se nepodařilo. Napište nám prosím e-mailem.'; });
    });
  });
})();
