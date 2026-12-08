# Šangaj Street Food — demo sajt

Statički sajt za prezentaciju klijentu preko GitHub Pages. Nema build koraka.

## Objavljivanje na GitHub Pages
1. Napravi novi repozitorijum i ubaci **sadržaj ovog foldera** u root, tako da `index.html` i `.nojekyll` budu u rootu.
2. Otvori Settings → Pages → Source: **Deploy from a branch**, Branch: `main`, folder `/ (root)`.
3. Sajt će biti na `https://<korisnik>.github.io/<repo>/`.

## Struktura
- `index.html`: početna (Šangaj Street Food)
- `kuvanje-na-gajbi/index.html`: stranica Kuvanje na gajbi
- `hvala.html`: potvrda posle slanja forme
- `css/sangaj.css` + `js/sangaj.js`: početna strana (dizajn, animacije, trake, meni, status otvoreno/zatvoreno, mapa)
- `css/styles.css` + `css/gajba.css` + `js/script.js` + `js/gajba.js`: stranica Kuvanje na gajbi i hvala.html
- `js/gajba.js`: slanje forme za upit
- `assets/`: logo, slike jela (`assets/food/01–12`, redom kao u meniju), hero video i ostale slike
- `.nojekyll`: da GitHub Pages servira fajlove bez obrade

## Napomene
- Hero video: `assets/hero-loop.mp4`. Ako fali, umesto videa se prikazuje slika `assets/hero-banner.jpg`.
- Google mapa se učitava automatski na objavljenom sajtu.
- Forma za upit (Kuvanje na gajbi) radi tek na Netlify-ju (Netlify Forms). Na GitHub Pages služi samo za prikaz.

## Podaci
Kralja Petra I Karađorđevića 4, Inđija · +381 62 830 3866 · Instagram @sangajstreetfood · TikTok @sangaj.street.food · Dostava samo na teritoriji Inđije.
Radno vreme: pon–čet 09–23, pet–sub 09–00, ned 16–23.
