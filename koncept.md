# Lízingovka – koncept návrhu (27. 11. 2026)

## Tři koncepty (metafora z oboru)

1. **Čárka za čárkou** *(vybráno)* – středová čára silnice. Každá přerušovaná čárka = jedna měsíční splátka.
   Akontace je nájezd na silnici, financovaná částka je cesta, konec čáry = auto je vaše / konec leasingu.
   Kalkulačka kreslí silnici s přesným počtem čárek (12–96), navigace je trasa se zastávkami.
2. **SPZ** – každý výsledek a nadpis jako registrační značka (bílý pruh s modrým CZ). Silné, ale vizuálně levné
   a hrozí vtip na jedno použití; nese špatně dlouhé texty. Zamítnuto.
3. **Cedulka za sklem** – cenovka, jakou mají auta v autobazaru za předním sklem. Pěkný detail, ale slabý na
   celý web → převzato jako **dílčí prvek**: v hlavičce „cedulka“ s vaší spočítanou splátkou.
   (Tachometr/palubní deska zamítnuto – vede k tmavé „finanční“ estetice.)

## Proč „čárka za čárkou“
Leasing i úvěr jsou doslova cesta po měsících. Lidé chtějí vidět, *kolik* měsíců a *kolik* za měsíc –
čárky to ukážou bez grafu. Metafora je poctivá: nic nepřidává (žádné úroky), jen rozdělí financovanou částku
na čárky – stejně jako jejich kalkulačka („orientační měsíční základ“).

## Signature moment
Fialový blok (jedno ze dvou míst se sytou brand barvou) = silnice shora. Posuvníky cena / akontace / doba.
- akontace = nájezd (světlý úsek na začátku, délka podle %),
- N limetkových čárek = N měsíců, nájezdem na čárku se ukáže „měsíc X · Y Kč“,
- velké číslo „orientační měsíční základ“, akontace, financovaná částka,
- poctivé upozornění převzaté z jejich webu, CTA „Chci přesnou nabídku“ (předvyplní parametry do poptávky).
Výsledek se uloží (localStorage) a objeví se v hlavičce na všech stránkách jako cedulka za sklem.

## Navigace nesená nápadem
- hlavička: logo vlevo, odkazy, vpravo cedulka „Vaše splátka 6 750 Kč“ / „Spočítat splátku“,
- podstránky: v hero pás trasy „Úvod – Leasing – Autoúvěr – Pojištění – Kalkulačka – FAQ – Kontakt“
  se čárkami mezi zastávkami, aktuální zastávka zvýrazněná,
- mobilní menu a patička = trasa se zastávkami.

## Vzhled
- Pozadí teplý krém #F6F1EA, inkoust #1C1C1C (z loga), fialová #9B00FF jen ve 2 blocích (kalkulačka, závěrečné CTA),
  limetka #C4F432 (jejich sekundární) jen jako čárky a drobné akcenty, #743AF5 pro odkazy/hover.
- Písmo: **Funnel Display 500** (display; zaoblené geometrické tvary ladí s logem, háčky ověřeny) + **Funnel Sans** (text).
- Fotky: velké letní aleje (CC0, Poly Haven / Commons) – česká krajina, žádné značky ani nápisy; řidička, předání klíčů (CC0);
  maskot GIGI klienta (vystřižený PNG, jen ve 2 místech, ne jako hlavní vizuál).

## Skladba úvodu
1. Hero – H1 „Financování auta, které dává smysl.“, lead, CTA; vpravo velká fotka aleje (≥45 % plochy) s cedulkou za sklem; 3 fakta.
2. Kalkulačka – silnice s čárkami (signature, fialový blok).
3. Tři cesty – Auto na splátky / Leasing / Autoúvěr jako redakční řádky (ne karty) s fotkou předání klíčů.
4. Pro koho – přepínač Zaměstnanec / OSVČ / Firma, co budete potřebovat, odkaz na stránku segmentu.
5. Jak to probíhá – 3 zastávky na trase + fotka řidičky.
6. Proč Lízingovka – „Jedno zadání. Více možností.“ srovnání dvou sloupců.
7. Pojištění – POV / Havarijní / GAP jako řádky + VIN formulář.
8. Recenze – 3 citace (zdroj lizingovka.cz).
9. Časté otázky – výběr 5.
10. Závěrečné CTA (fialová) s GIGI u auta.

## Podstránky
auto-na-splatky, leasing-na-auto, autouver, pojisteni-auta, kalkulacka (plná kalkulačka + vícekrokový formulář),
leasing-pro-zamestnance, leasing-pro-osvc, financovani-auta-pro-firmy, caste-otazky (14 otázek, FAQPage JSON-LD), kontakt.
Modelové příklady na stránkách přesně podle originálu (např. 750 000 / 150 000 / 600 000 / 60 m).

## Použité „rizikové“ vzory a proč
- Velká čísla (splátka, 30 min, 0 Kč) – jsou to skutečná fakta z webu a jádro služby, na světlém pozadí, ne tmavé počítadlo.
- Srovnání dvou sloupců (S Lízingovkou / Sami) – je to jejich vlastní obsah, ne vymyšlený marketing.
