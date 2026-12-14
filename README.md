# Reisbureau van de Toekomst — MBO College Airport

Een interactieve HTML5 duurzaamheids- en budgetgame voor **MBO College Airport** (ROC van Amsterdam), in de rode huisstijl, direct in te bedden in **Canvas LMS** (via GitHub Pages) voor zowel individuele studenten (Solo) als klassikale 2-Teams battles op het digibord.

## Functies
- **MBO College Airport-branding** met het college-logo en de rode huisstijl (`#ED1A3B` rood, `#1A1D23` antraciet, wit).
- **Instapvriendelijke uitleg & eerste-keer rondleiding:** Prominente **❓ Uitleg**-knop in de balk (ook bruikbaar als 1-minuut digibord-intro), een 3-stappen snelgids op het startscherm, duidelijke uitleg-tooltips op alle 4 meters en een niet-blokkerende rondleiding van 4 tips bij het eerste potje.
- **4 Live Meters met hover-preview:** Budget (€5.000), Aardes / CO₂ (4,0), Vakantiedagen / Dooms Clock (24 dagen) en Belevenis-punten. Zweef over een kaartje om direct te zien waar je meters op uitkomen (+ gevarenzone-waarschuwing en **← Stap terug**).
- **24 bestemmingen met filtertabs & stempelboek** — 🚲 *Dichtbij* (Texel, Maastricht, Ardennen, Londen, Berlijn), 🚆 *Europa* (Parijs, Barcelona, Rome, Praag, Wenen, Kopenhagen, Oostenrijkse Alpen, Noorse fjorden, IJsland) en ✈️ *Wereld* (Marrakesh, Dubai, Tanzania, Kaapstad, Bangkok, Bali, Tokio, Sydney, New York, Rio de Janeiro), plus een 🎲 *Verras me*-knop en een **Stempelboek** voor bezochte bestemmingen.
- **Echte kaarten (SVG, Natural Earth)** in drie zoomniveaus (Nederland & buren, Europa, wereld) met klikbare pins, geanimeerde routes en reizend vervoermiddel + hondje.
- De 6 originele bestemmingen gebruiken de exacte tabellen uit de spelopzet (`?set=classic` toont alleen deze 6); de 18 extra bestemmingen hebben **geschatte waarden** op basis van afstand en prijsniveau (vrij aan te passen in `js/data.js`).
- **Reis-cutscene:** Na je vervoerskeuze vliegt/rijdt/fietst je voertuig live over de kaart, met optellende kosten, CO₂ en reistijd (overslaan kan).
- **Klimaatquiz (26 vragen) + Rustige modus:** Kort startscherm vóór de vragen beginnen, met keuze tussen 12-seconden timer (+ snelheidsbonus) of **🐢 Rustige quiz zonder tijdsdruk** (ook via `?timer=off`).
- **17 badges + Hall of Fame + Stempelboek:** Verzamel badges (zoals *Spoorvreter*, *Spoor-Slimmerik*, *Top-Reisadviseur*, *Wereldverkenner*, *Planet Saver*) en strijd om de top-10 op het digibord.
- **Illustraties per bestemming**, optellende eindscore met rang-stempel en **sneltoetsen 1–9 (en 0)** (badges verschijnen pas bij toetsenbordgebruik, zodat muisklikkers niet afgeleid worden).
- **9 Missiekaarten & Balie-opdrachten:** 6 persoonlijke reisdoelen + 3 **Balie-opdrachten** waarbij studenten een klant aan het reisbureau adviseren (*Jong Gezin*, *Groene Zakenreiziger*, *Budget-Backpacker*).
- **Dilemma's & Contextbewuste Gamechangers (12 kaarten):** Inclusief het *Hondje-dilemma*, 3D-flip Gamechangers die passen bij jouw vervoer/bestemming én **🃏 Eigen kaarten** (Workshop) waarmee docenten eigen kaarten via een link kunnen delen in Canvas.
- **De RED Button:** Echte *push-your-luck* gok-mechaniek met draaischijf (gratis lokale gids vs. risico op beroving — veilig overslaan mag altijd).
- **Klimaatcoach, Reflectie & Docent Code-checker:** Op het **Reispaspoort** zie je direct je concrete CO₂-impact (kg CO₂, autokm, bomen/jaar), persoonlijke *Wat als…?*-tips, een optioneel **reflectievak** voor Canvas, een iframe-veilige kopieer-fallback, een **vernieuwd PNG-paspoort** én een **Code-checker** in *Canvas / Info* om ingeleverde rapporten te verifiëren.
- **Solo & 2-Teams Modus:** Beide teams kiezen hun eigen avatar, inclusief wisselscherm en kopieerbare klasuitslag.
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

> **Tip voor docenten:** Heb je via de knop **🃏 Eigen kaarten** klas-kaarten gemaakt? Klik in de Workshop op **🔗 Kopieer Canvas-link met eigen kaarten** en gebruik die URL als `src` in de iframe hierboven!

### Handige URL-parameters voor gerichte Canvas-opdrachten
Je kunt achter `https://meuwsene-rocva.github.io/Travelgame/` parameters meegeven om de game vooraf in te stellen:

| Parameter | Opties | Effect |
|---|---|---|
| `mode` | `solo`, `teams` | Startscherm direct op Solo of 2 Teams |
| `mission` | `influencer`, `eco_ninja`, `green_vip`, `culture_hunter`, `speedrunner`, `freeplay`, `client_family`, `client_business`, `client_backpacker` | Selecteert vooraf de gekozen missiekaart of Balie-opdracht |
| `zone` | `near`, `europe`, `world` | Opent stap 1 op de tab *Dichtbij*, *Europa* of *Wereld* |
| `timer` | `off` | Zet de 12-sec. quiztimer uit (*Rustige quiz* zonder tijdsdruk) |
| `set` | `classic` | Toont alleen de 6 originele bestemmingen uit *Keuzemogelijkheden DEF* |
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
