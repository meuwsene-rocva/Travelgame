# Reisbureau van de Toekomst — ROC van Amsterdam

Een interactieve HTML5 duurzaamheids- en budgetgame in de huisstijl van het **ROC van Amsterdam**, direct in te bedden in **Canvas LMS** (via GitHub Pages) voor zowel individuele studenten (Solo) als klassikale 2-Teams battles op het digibord.

## Functies
- **ROC van Amsterdam huisstijl** (`#ED1A3B` rood, `#1A1D23` antraciet, helder wit & Amsterdamse `×××`-signatuur).
- **4 Live Meters:** Budget (€5.000), Aardes / CO₂ (4,0), Dooms Clock (24 vakantiedagen) en Belevenis-punten.
- **Interactieve Wereldkaart (SVG):** Klikbare bestemmingen (**Texel, Berlijn, Bangkok, Tanzania, Rio de Janeiro, Dubai**) met geanimeerde routes en reizend vervoermiddel + hondje.
- **Missiekaarten / Persona's:** 6 reisdoelen (incl. Klassieke Vrije Reis) die strategie en herspeelbaarheid toevoegen.
- **Dilemma's & Fase 3 Gamechangers:** Inclusief het *Hondje-dilemma*, 3D-flip Gamechanger-kaarten én een **Gamechanger Workshop** waarmee studenten/docenten eigen kaarten toevoegen en via een link kunnen delen in Canvas.
- **De RED Button:** Echte *push-your-luck* gok-mechaniek met draaischijf (gratis lokale gids vs. risico op beroving).
- **Solo & 2-Teams Modus:** Met uitgebreid **ROCvA Reispaspoort**, eindrang (`S`/`A`/`B`/`C`/`F`), op maat gemaakte SVG-memes, **kopieerbaar Canvas-inleverrapport** met verificatiecode én **PNG-download**.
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
  title="Reisbureau van de Toekomst — ROC van Amsterdam"
  width="100%"
  height="820"
  style="border: 1px solid #e2e5ea; border-radius: 14px; background: #f4f5f7;"
  allow="fullscreen"
  allowfullscreen>
</iframe>
```

> **Tip voor docenten:** Heb je via de knop **🃏 Gamechangers** eigen klas-kaarten gemaakt? Klik in de Workshop op **🔗 Kopieer Canvas-link met eigen kaarten** en gebruik die URL als `src` in de iframe hierboven!

---

## Prijzen, CO₂ of teksten aanpassen
Alle tabellen uit `Keuzemogelijkheden DEF.docx`, missiekaarten en standaard Gamechangers staan overzichtelijk in [`js/data.js`](js/data.js). Aanpassingen worden na een commit direct zichtbaar op GitHub Pages en in Canvas.
