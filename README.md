# Šangaj Street Food — demo sajt

Statički sajt za prezentaciju klijentu preko GitHub Pages. Nema build koraka.

## Objavljivanje na GitHub Pages
1. Napravi repozitorijum i ubaci **sadržaj ovog foldera** u root (`index.html` i `.nojekyll` u rootu).
2. Settings → Pages → Source: **Deploy from a branch**, Branch: `main`, folder `/ (root)`.
3. Sajt je na `https://<korisnik>.github.io/<repo>/`.

## Struktura
- `index.html` + `css/sangaj.css` + `js/sangaj.js`: početna (hero sa burger animacijom, meni, Baza, Novi Sad, Kuvanje na gajbi promo, kontakt, footer)
- `kuvanje-na-gajbi/index.html` + `css/styles.css` + `css/gajba.css` + `js/script.js` + `js/gajba.js`: stranica Kuvanje na gajbi
- `hvala.html`: potvrda posle slanja forme
- `assets/food/`: slike jela 01–12 (WebP, 600 i 1000 px)
- `assets/hero/`: burger za glavnu animaciju (WebP desktop/mobilni)
- `.nojekyll`: da GitHub Pages servira fajlove bez obrade

## Napomene
- Google mapa se učitava automatski na objavljenom sajtu.
- Forma za upit (Kuvanje na gajbi) radi tek na Netlify-ju (Netlify Forms); na GitHub Pages služi samo za prikaz.

## Podaci
Kralja Petra I Karađorđevića 4, Inđija · +381 62 830 3866 · Instagram @sangajstreetfood · @kuvanjenagajbi · TikTok @sangaj.street.food · Dostava samo na teritoriji Inđije.
Radno vreme: pon–čet 09–23, pet–sub 09–00, ned 16–23.
