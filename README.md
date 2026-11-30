# Reisbureau van de Toekomst — MBO College Airport

Een interactieve HTML5 duurzaamheids- en budgetgame voor **MBO College Airport** (ROC van Amsterdam), in de rode huisstijl, direct in te bedden in **Canvas LMS** (via GitHub Pages) voor zowel individuele studenten (Solo) als klassikale 2-Teams battles op het digibord.

## Functies
- **MBO College Airport-branding** met het college-logo en de rode huisstijl (`#ED1A3B` rood, `#1A1D23` antraciet, wit).
- **4 Live Meters:** Budget (€5.000), Aardes / CO₂ (4,0), Dooms Clock (24 vakantiedagen) en Belevenis-punten.
- **24 bestemmingen met filtertabs** — 🚲 *Dichtbij* (Texel, Maastricht, Ardennen, Londen, Berlijn), 🚆 *Europa* (Parijs, Barcelona, Rome, Praag, Wenen, Kopenhagen, Oostenrijkse Alpen, Noorse fjorden, IJsland) en ✈️ *Wereld* (Marrakesh, Dubai, Tanzania, Kaapstad, Bangkok, Bali, Tokio, Sydney, New York, Rio de Janeiro), plus een 🎲 *Verras me*-knop.
- **Echte kaarten (SVG, Natural Earth)** in drie zoomniveaus (Nederland & buren, Europa, wereld) met klikbare pins, geanimeerde routes en reizend vervoermiddel + hondje.
- De 6 originele bestemmingen gebruiken de exacte tabellen uit de spelopzet; de 18 extra bestemmingen hebben **geschatte waarden** op basis van afstand en prijsniveau (vrij aan te passen in `js/data.js`).
- **Reis-cutscene:** Na je vervoerskeuze vliegt/rijdt/fietst je voertuig live over de kaart, met optellende kosten, CO₂ en reistijd (overslaan kan).
- **Klimaatquiz:** 2 snelle vragen per reis met timer, snelheidsbonus en korte uitleg (vragen aanpasbaar in `js/data.js`).
- **14 badges + Hall of Fame:** Verzamel badges (zoals *Spoorvreter*, *Planet Saver*, *Beroofd…*) en strijd om de top-10 op het digibord.
- **Illustraties per bestemming**, optellende eindscore met rang-stempel en **sneltoetsen 1–9 (en 0)** voor keuzekaarten.
- **Missiekaarten / Persona's:** 6 reisdoelen (incl. Klassieke Vrije Reis) die strategie en herspeelbaarheid toevoegen.
- **Dilemma's & Fase 3 Gamechangers:** Inclusief het *Hondje-dilemma*, 3D-flip Gamechanger-kaarten én een **Gamechanger Workshop** waarmee studenten/docenten eigen kaarten toevoegen en via een link kunnen delen in Canvas.
- **De RED Button:** Echte *push-your-luck* gok-mechaniek met draaischijf (gratis lokale gids vs. risico op beroving).
- **Solo & 2-Teams Modus:** Met uitgebreid **Reispaspoort**, eindrang (`S`/`A`/`B`/`C`/`F`), op maat gemaakte SVG-memes, **kopieerbaar Canvas-inleverrapport** met verificatiecode én **PNG-download**.
- **100% offline/schoolnetwerk-proof:** Geen externe frameworks of geblokkeerde CDN-assets; geluidseffecten worden lokaal gegenereerd via de Web Audio API (met mute-knop).

---

## Embedden in Canvas LMS (2 stappen)

### Stap 1: Zet GitHub Pages aan
1. Ga in GitHub naar deze repository: **Settings → Pages**.
2. Kies bij **Source**: `Deploy from a branch`.
3. Selecteer branch `main` en map `/ (root)`, en klik op **Save**.
4. Na ~1 minuut is de game live op:
   `https://meuwsene-rocva.github.io/Travelgame/`

### Stap 2: Plak de `<iframe>`-code in Canvas
Open een Canvas-pagina of opdracht, klik rechtsonder op de HTML-editor (`</>`), en plak:

```html
<iframe
  src="https://meuwsene-rocva.github.io/Travelgame/"
  title="Reisbureau van de Toekomst — MBO College Airport"
  width="100%"
  height="820"
  style="border: 1px solid #e2e5ea; border-radius: 14px; background: #f4f5f7;"
  allow="fullscreen"
  allowfullscreen>
</iframe>
```

> **Tip voor docenten:** Heb je via de knop **🃏 Gamechangers** eigen klas-kaarten gemaakt? Klik in de Workshop op **🔗 Kopieer Canvas-link met eigen kaarten** en gebruik die URL als `src` in de iframe hierboven!

### Handige URL-parameters voor gerichte Canvas-opdrachten
Je kunt achter `https://meuwsene-rocva.github.io/Travelgame/` parameters meegeven om de game vooraf in te stellen:

| Parameter | Opties | Effect |
|---|---|---|
| `mode` | `solo`, `teams` | Startscherm direct op Solo of 2 Teams |
| `mission` | `influencer`, `eco_ninja`, `green_vip`, `culture_hunter`, `speedrunner`, `freeplay` | Selecteert vooraf de gekozen missiekaart |
| `zone` | `near`, `europe`, `world` | Opent stap 1 op de tab *Dichtbij*, *Europa* of *Wereld* |
| `autostart` | `1` | Slaat het startscherm over en opent direct de kaart |

---

## Prijzen, CO₂ of teksten aanpassen
Alle tabellen uit `Keuzemogelijkheden DEF.docx`, missiekaarten, standaard Gamechangers, quizvragen (`quiz`) en badges (`achievements`) staan overzichtelijk in [`js/data.js`](js/data.js). Aanpassingen worden na een commit direct zichtbaar op GitHub Pages en in Canvas.

## Projectstructuur
| Pad | Inhoud |
|---|---|
| `index.html` | Pagina, HUD en modals |
| `css/style.css` | Huisstijl en alle componenten |
| `js/data.js` | Alle spelinhoud (bestemmingen, prijzen, missies, quiz, badges) |
| `js/game.js` | Spelverloop, schermen, scores, badges en Hall of Fame |
| `js/map.js` + `js/world-path.js` | Kaarten in 3 weergaven: dichtbij / Europa / wereld (landvormen: Natural Earth, publiek domein) |
| `js/audio.js` | Geluidseffecten (Web Audio, geen bestanden nodig) |
| `assets/img/` | Bestemmingsillustraties (WebP) en MBO College Airport-logo |

> Badges en de Hall of Fame worden per browser opgeslagen (`localStorage`). Docenten kunnen ze wissen via **🎓 Canvas / Info → Spelregels**.
