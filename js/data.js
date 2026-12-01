/* =========================================================
   ROC van Amsterdam — Reisbureau van de Toekomst
   Speldata (gebaseerd op Keuzemogelijkheden DEF.docx & Spelopzet.docx)
   Docenten kunnen prijzen, CO2-waarden en teksten hier direct aanpassen.
   ========================================================= */

window.GAME_DATA = {
  config: {
    startBudget: 5000,      // €5.000 startbudget
    startEarths: 4.0,       // 4,0 aardes (CO2-ruimte)
    startDays: 24.0,        // 24 vakantiedagen op de Dooms Clock
    maxFunDisplay: 100,
    classicIds: ['texel', 'berlijn', 'bangkok', 'tanzania', 'rio', 'dubai']
  },

  avatars: [
    { id: 'backpacker', emoji: '🎒', label: 'Backpacker' },
    { id: 'explorer', emoji: '🧭', label: 'Ontdekker' },
    { id: 'creator', emoji: '📸', label: 'Creator' },
    { id: 'eco', emoji: '🌱', label: 'Eco-Hero' },
    { id: 'vip', emoji: '🕶️', label: 'Citytripper' },
    { id: 'cyclist', emoji: '🚴', label: 'Avonturier' }
  ],

  /* 24 Bestemmingen: de eerste 6 met exacte tabellen uit de spelopzet, daarna 18 extra (geschatte waarden).
     zone = filtertab/kaart ('near' | 'europe' | 'world'); region = NL / EU / WORLD (voor missies & hondendilemma).
     mapPos is alleen een reserve-positie voor als js/world-path.js ontbreekt. */
  destinations: [
    {
      id: 'texel',
      zone: 'near',
      image: 'assets/img/dest-texel.webp',
      name: 'Texel',
      country: 'Nederland',
      region: 'NL',
      emoji: '🐑',
      tagline: 'Wadden, strand, schapen & vuurtoren op eigen bodem.',
      landmarks: ['Vuurtoren Eierland', 'Ecomare', 'Nationaal Park Duinen'],
      mapPos: { x: 432, y: 122 },
      baseFun: 20,
      dogExtraCost: 40,
      dogExtraCo2: 0,
      transport: [
        {
          id: 'fiets',
          name: 'Fiets',
          emoji: '🚲',
          desc: 'Trappen door Noord-Holland en met de veerboot over. Nul uitstoot!',
          co2: 0,
          cost: 0,
          days: 0.25,
          timeLabel: '6 uur',
          fun: 12,
          tag: 'Meest duurzaam',
          tagType: 'eco'
        },
        {
          id: 'trein',
          name: 'Trein + Veerboot',
          emoji: '🚆',
          desc: 'Relaxt met de NS naar Den Helder en zo de boot op.',
          co2: 0.25,
          cost: 40,
          days: 0.1,
          timeLabel: '2 uur',
          fun: 10,
          tag: 'Slim & groen',
          tagType: 'eco'
        },
        {
          id: 'deelauto',
          name: 'Deelauto',
          emoji: '🚗',
          desc: 'Flexibel eigen vervoer op het hele eiland.',
          co2: 0.5,
          cost: 75,
          days: 0.1,
          timeLabel: '2 uur',
          fun: 12,
          tag: 'Flexibel',
          tagType: 'blue'
        }
      ],
      stay: {
        camping:  { cost: 1500, co2: 0.25, fun: 15 },
        homestay: { cost: 1900, co2: 0.50, fun: 20 },
        local:    { cost: 2250, co2: 0.75, fun: 22 },
        luxe:     { cost: 3750, co2: 0.25, fun: 32 }
      },
      entertainment: {
        cultuur:  { cost: 75,  co2: 0.25, fun: 18, detail: 'Ecomare, Kaap Skil & Texelse geschiedenis' },
        fun:      { cost: 300, co2: 0.50, fun: 28, detail: 'Strandpaviljoens, shoppen & eilandfeestjes' },
        avontuur: { cost: 25,  co2: 0.00, fun: 20, detail: 'Wadlopen, duinwandeling & mountainbiken' }
      }
    },
    {
      id: 'berlijn',
      zone: 'near',
      image: 'assets/img/dest-berlijn.webp',
      name: 'Berlijn',
      country: 'Duitsland',
      region: 'EU',
      emoji: '🐻',
      tagline: 'Street art, geschiedenis, nachtleven & creatieve hotspots.',
      landmarks: ['Brandenburger Tor', 'East Side Gallery', 'Fernsehturm'],
      mapPos: { x: 468, y: 126 },
      baseFun: 30,
      dogExtraCost: 110,
      dogExtraCo2: 0.1,
      transport: [
        {
          id: 'fiets',
          name: 'Fiets (7 dagen)',
          emoji: '🚲',
          desc: 'Bikepacking naar Berlijn! Kost 7 dagen, maar scheelt flink in verblijfskosten.',
          co2: 0,
          cost: 700,
          days: 7.0,
          timeLabel: '7 dagen',
          fun: 22,
          tag: 'Verblijfskorting!',
          tagType: 'eco',
          berlinBikeDiscount: true
        },
        {
          id: 'trein',
          name: 'Intercity Trein',
          emoji: '🚆',
          desc: 'Direct vanaf Amsterdam Centraal naar Berlin Hbf.',
          co2: 0.25,
          cost: 150,
          days: 0.35,
          timeLabel: '8 uur',
          fun: 15,
          tag: 'Topkeuze EU',
          tagType: 'eco'
        },
        {
          id: 'deelauto',
          name: 'Deelauto',
          emoji: '🚗',
          desc: 'Roadtrip over de Autobahn met eigen playlist.',
          co2: 0.75,
          cost: 250,
          days: 0.5,
          timeLabel: '0,5 dag',
          fun: 14,
          tag: 'Roadtrip',
          tagType: 'blue'
        },
        {
          id: 'vliegtuig_direct',
          name: 'Vliegtuig (direct)',
          emoji: '✈️',
          desc: 'Supersnel in 2 uur, maar hogere uitstoot dan de trein.',
          co2: 0.5,
          cost: 225,
          days: 0.1,
          timeLabel: '2 uur',
          fun: 14,
          tag: 'Snelste optie',
          tagType: 'warn'
        }
      ],
      stay: {
        camping:  { cost: 1500, bikeCost: 350,  co2: 0.25, fun: 16 },
        homestay: { cost: 2100, bikeCost: 700,  co2: 0.50, fun: 22 },
        local:    { cost: 2625, bikeCost: 975,  co2: 0.75, fun: 24 },
        luxe:     { cost: 4200, bikeCost: 4200, co2: 0.25, fun: 34 }
      },
      entertainment: {
        cultuur:  { cost: 100, co2: 0.25, fun: 22, detail: 'Museumsinsel, Berlijnse Muur & street-art tour' },
        fun:      { cost: 400, co2: 0.50, fun: 30, detail: 'Kreuzberg clubs, vintage shoppen & rooftop bars' },
        avontuur: { cost: 50,  co2: 0.00, fun: 20, detail: 'Urban fietsen door Tempelhofer Feld & Spree' }
      }
    },
    {
      id: 'bangkok',
      zone: 'world',
      image: 'assets/img/dest-bangkok.webp',
      name: 'Bangkok',
      country: 'Thailand',
      region: 'WORLD',
      emoji: '🛕',
      tagline: 'Gouden tempels, bruisende night markets & streetfood.',
      landmarks: ['Grand Palace', 'Wat Arun', 'Chatuchak Market'],
      mapPos: { x: 696, y: 235 },
      baseFun: 40,
      dogExtraCost: 380,
      dogExtraCo2: 0.25,
      transport: [
        {
          id: 'trein',
          name: 'Overland Trein',
          emoji: '🚆',
          desc: 'Legendarische 3-weekse treinreis dwars door Eurazië. Kost bijna je hele klok!',
          co2: 1.0,
          cost: 2500,
          days: 21.0,
          timeLabel: '3 weken',
          fun: 26,
          tag: 'Extreem lang',
          tagType: 'warn'
        },
        {
          id: 'vliegtuig_direct',
          name: 'Vliegtuig (direct)',
          emoji: '✈️',
          desc: 'Rechtstreeks vanaf Schiphol. Duurder, maar scheelt 1,0 aarde t.o.v. overstap.',
          co2: 2.0,
          cost: 1250,
          days: 0.5,
          timeLabel: '11 uur',
          fun: 18,
          tag: 'Directe vlucht',
          tagType: 'blue'
        },
        {
          id: 'vliegtuig_stop',
          name: 'Vliegtuig (tussenstop)',
          emoji: '🛫',
          desc: 'Goedkoopste ticket, maar een zware CO₂-klap van 3,0 aardes!',
          co2: 3.0,
          cost: 850,
          days: 1.0,
          timeLabel: '24 uur',
          fun: 12,
          tag: 'Hoge CO₂!',
          tagType: 'warn'
        }
      ],
      stay: {
        camping:  { cost: 750,  co2: 0.25, fun: 18 },
        homestay: { cost: 1000, co2: 0.50, fun: 24 },
        local:    { cost: 1250, co2: 0.75, fun: 25 },
        luxe:     { cost: 2000, co2: 0.25, fun: 35 }
      },
      entertainment: {
        cultuur:  { cost: 50,  co2: 0.25, fun: 24, detail: 'Tempels, drijvende markten & Thaise kookles' },
        fun:      { cost: 150, co2: 0.50, fun: 32, detail: 'Khao San Road, rooftop skybars & night markets' },
        avontuur: { cost: 20,  co2: 0.00, fun: 22, detail: 'Fietsen door Bang Kachao (de groene long)' }
      }
    },
    {
      id: 'tanzania',
      zone: 'world',
      image: 'assets/img/dest-tanzania.webp',
      name: 'Tanzania',
      country: 'Oost-Afrika',
      region: 'WORLD',
      emoji: '🦁',
      tagline: 'Serengeti safari, Kilimanjaro & witte stranden van Zanzibar.',
      landmarks: ['Serengeti', 'Kilimanjaro', 'Zanzibar'],
      mapPos: { x: 525, y: 292 },
      baseFun: 42,
      dogExtraCost: 400,
      dogExtraCo2: 0.25,
      transport: [
        {
          id: 'trein',
          name: 'Overland Trein / Boot',
          emoji: '🚆',
          desc: '3 weken overland reizen. Minder CO₂ dan vliegen, maar extreem lange reistijd.',
          co2: 1.0,
          cost: 2500,
          days: 21.0,
          timeLabel: '3 weken',
          fun: 24,
          tag: 'Extreem lang',
          tagType: 'warn'
        },
        {
          id: 'vliegtuig_direct',
          name: 'Vliegtuig (direct)',
          emoji: '✈️',
          desc: 'In 8 uur direct op Kilimanjaro Airport.',
          co2: 1.5,
          cost: 1000,
          days: 0.35,
          timeLabel: '8 uur',
          fun: 18,
          tag: 'Directe vlucht',
          tagType: 'blue'
        },
        {
          id: 'vliegtuig_stop',
          name: 'Vliegtuig (tussenstop)',
          emoji: '🛫',
          desc: '€300 goedkoper dan direct, maar +0,5 aarde extra uitstoot en dubbele reistijd.',
          co2: 2.0,
          cost: 700,
          days: 0.7,
          timeLabel: '16 uur',
          fun: 13,
          tag: 'Budget vlucht',
          tagType: 'warn'
        }
      ],
      stay: {
        camping:  { cost: 750,  co2: 0.25, fun: 22 },
        homestay: { cost: 1000, co2: 0.50, fun: 25 },
        local:    { cost: 1250, co2: 0.75, fun: 25 },
        luxe:     { cost: 2000, co2: 0.25, fun: 36 }
      },
      entertainment: {
        cultuur:  { cost: 50,  co2: 0.25, fun: 25, detail: 'Bezoek Masai-dorp, Stone Town & kruidenplantage' },
        fun:      { cost: 150, co2: 0.50, fun: 30, detail: 'Beach clubs op Zanzibar & zonsondergang-cruise' },
        avontuur: { cost: 20,  co2: 0.00, fun: 26, detail: 'Wandelsafari & hike rond voet van de Kilimanjaro' }
      }
    },
    {
      id: 'rio',
      zone: 'world',
      image: 'assets/img/dest-rio.webp',
      name: 'Rio de Janeiro',
      country: 'Brazilië',
      region: 'WORLD',
      emoji: '🥁',
      tagline: 'Samba, Copacabana, regenwoud & Christus de Verlosser.',
      landmarks: ['Christus de Verlosser', 'Copacabana', 'Suikerbroodberg'],
      mapPos: { x: 294, y: 332 },
      baseFun: 40,
      dogExtraCost: 420,
      dogExtraCo2: 0.25,
      transport: [
        {
          id: 'trein',
          name: 'Overland + Vrachtschip',
          emoji: '🚆',
          desc: '3 weken avontuurlijk reizen zonder vliegtuig. Zware aanslag op tijd & budget.',
          co2: 1.0,
          cost: 2500,
          days: 21.0,
          timeLabel: '3 weken',
          fun: 25,
          tag: 'Extreem lang',
          tagType: 'warn'
        },
        {
          id: 'vliegtuig_direct',
          name: 'Vliegtuig (direct)',
          emoji: '✈️',
          desc: 'Directe vlucht in 11 uur. Bespaart een volle aarde t.o.v. overstappen.',
          co2: 2.0,
          cost: 1250,
          days: 0.5,
          timeLabel: '11 uur',
          fun: 18,
          tag: 'Directe vlucht',
          tagType: 'blue'
        },
        {
          id: 'vliegtuig_stop',
          name: 'Vliegtuig (tussenstop)',
          emoji: '🛫',
          desc: 'Bespaart €400, maar kost direct 3,0 aardes van je 4,0!',
          co2: 3.0,
          cost: 850,
          days: 1.0,
          timeLabel: '24 uur',
          fun: 12,
          tag: 'Hoge CO₂!',
          tagType: 'warn'
        }
      ],
      stay: {
        camping:  { cost: 750,  co2: 0.25, fun: 18 },
        homestay: { cost: 1000, co2: 0.50, fun: 25 },
        local:    { cost: 1250, co2: 0.75, fun: 25 },
        luxe:     { cost: 2000, co2: 0.25, fun: 35 }
      },
      entertainment: {
        cultuur:  { cost: 50,  co2: 0.25, fun: 24, detail: 'Sambaschool, Santa Teresa & Escadaria Selarón' },
        fun:      { cost: 150, co2: 0.50, fun: 34, detail: 'Copacabana beachparty, Lapa & shoppen' },
        avontuur: { cost: 20,  co2: 0.00, fun: 24, detail: 'Hiken door Tijuca Regenwoud naar Pedra da Gávea' }
      }
    },
    {
      id: 'dubai',
      zone: 'world',
      image: 'assets/img/dest-dubai.webp',
      name: 'Dubai',
      country: 'V.A.E.',
      region: 'WORLD',
      emoji: '🏙️',
      tagline: 'Wolkenkrabbers, woestijn, luxe malls & futuristische vibes.',
      landmarks: ['Burj Khalifa', 'Palm Jumeirah', 'Dubai Desert'],
      mapPos: { x: 586, y: 208 },
      baseFun: 36,
      dogExtraCost: 450,
      dogExtraCo2: 0.25,
      transport: [
        {
          id: 'trein',
          name: 'Overland Trein',
          emoji: '🚆',
          desc: '3 weken sporen richting het Midden-Oosten. Duurzamer, maar extreem traag.',
          co2: 1.0,
          cost: 2500,
          days: 21.0,
          timeLabel: '3 weken',
          fun: 20,
          tag: 'Extreem lang',
          tagType: 'warn'
        },
        {
          id: 'vliegtuig_direct',
          name: 'Vliegtuig (direct)',
          emoji: '✈️',
          desc: 'In 7 uur rechtstreeks naar Dubai.',
          co2: 1.5,
          cost: 900,
          days: 0.3,
          timeLabel: '7 uur',
          fun: 18,
          tag: 'Directe vlucht',
          tagType: 'blue'
        },
        {
          id: 'vliegtuig_stop',
          name: 'Vliegtuig (tussenstop)',
          emoji: '🛫',
          desc: 'Goedkoopste vlucht (€600), 14 uur onderweg en 2,0 aardes uitstoot.',
          co2: 2.0,
          cost: 600,
          days: 0.6,
          timeLabel: '14 uur',
          fun: 14,
          tag: 'Budget vlucht',
          tagType: 'warn'
        }
      ],
      stay: {
        camping:  { cost: 1500, co2: 0.25, fun: 16 },
        homestay: { cost: 3000, co2: 0.50, fun: 22 },
        local:    { cost: 3750, co2: 0.75, fun: 25 },
        luxe:     { cost: 4500, co2: 0.25, fun: 38 }
      },
      entertainment: {
        cultuur:  { cost: 400, co2: 0.25, fun: 22, detail: 'Al Fahidi historisch district & Museum of the Future' },
        fun:      { cost: 800, co2: 0.50, fun: 35, detail: 'Dubai Mall, sky-pool & beachclubs' },
        avontuur: { cost: 200, co2: 0.00, fun: 22, detail: 'Woestijn-wandeling & sterrenkijken in de duinen' }
      }
    },

    /* =====================================================================
       18 EXTRA BESTEMMINGEN
       Let op: deze waarden staan NIET in de originele spelopzet. Ze zijn
       geschat op basis van afstand vanaf Amsterdam en het prijsniveau ter
       plekke, in dezelfde verhoudingen als de 6 originele bestemmingen:
       - trein/fiets ≈ 0–0,5 aarde, auto ≈ 0,5–1,25, korte vlucht 0,5–1,0,
         langeafstandsvlucht 1,5–3,5 (tussenstop = extra uitstoot);
       - verblijf in dure landen (Londen, Scandinavië, IJsland, VS) hoger,
         in goedkope landen (Marokko, Bali, Zuid-Afrika) lager.
       Docenten kunnen alles hieronder vrij aanpassen.
       zone: 'near' (Dichtbij), 'europe' (Europa) of 'world' (Wereld) = filtertab + kaart.
       ===================================================================== */

    /* ---------- DICHTBIJ ---------- */
    {
      id: 'maastricht', zone: 'near',
      image: 'assets/img/dest-maastricht.webp',
      name: 'Maastricht', country: 'Nederland', region: 'NL', emoji: '🥐',
      tagline: 'Bourgondisch genieten, mergelgrotten & heuvels in Zuid-Limburg.',
      landmarks: ['Vrijthof', 'Sint-Servaasbrug', 'Grotten Sint-Pietersberg'],
      baseFun: 22, dogExtraCost: 40, dogExtraCo2: 0,
      transport: [
        { id: 'fiets', name: 'Fiets (2 dagen)', emoji: '🚲', desc: 'Via de LF-routes langs de Maas naar het zuiden. 215 km trappen, nul uitstoot.', co2: 0, cost: 50, days: 1.0, timeLabel: '2 dagen', fun: 16, tag: 'Meest duurzaam', tagType: 'eco' },
        { id: 'trein', name: 'Intercity', emoji: '🚆', desc: 'In 2,5 uur zonder overstappen van Amsterdam naar Maastricht.', co2: 0.25, cost: 50, days: 0.15, timeLabel: '2,5 uur', fun: 10, tag: 'Slim & groen', tagType: 'eco' },
        { id: 'deelauto', name: 'Deelauto', emoji: '🚗', desc: 'Over de A2 naar het zuiden, handig voor tripjes het Heuvelland in.', co2: 0.5, cost: 90, days: 0.12, timeLabel: '2,5 uur', fun: 11, tag: 'Flexibel', tagType: 'blue' }
      ],
      stay: {
        camping:  { cost: 1400, co2: 0.25, fun: 15 },
        homestay: { cost: 1800, co2: 0.50, fun: 20 },
        local:    { cost: 2250, co2: 0.75, fun: 22 },
        luxe:     { cost: 3600, co2: 0.25, fun: 32 }
      },
      entertainment: {
        cultuur:  { cost: 80,  co2: 0.25, fun: 18, detail: 'Mergelgrotten, Bonnefanten & boekhandel in een kerk' },
        fun:      { cost: 300, co2: 0.50, fun: 27, detail: 'Terrassen op het Vrijthof, vlaai & shoppen' },
        avontuur: { cost: 30,  co2: 0.00, fun: 21, detail: 'Fietsen & wandelen door het Limburgse Heuvelland' }
      }
    },
    {
      id: 'ardennen', zone: 'near',
      image: 'assets/img/dest-ardennen.webp',
      name: 'Ardennen', country: 'België', region: 'EU', emoji: '🌲',
      tagline: 'Bossen, kastelen, kajakken & mountainbiken net over de grens.',
      landmarks: ['Durbuy', 'Kasteel van Bouillon', 'Ourthe'],
      baseFun: 24, dogExtraCost: 50, dogExtraCo2: 0,
      transport: [
        { id: 'fiets', name: 'Fiets (3 dagen)', emoji: '🚲', desc: 'Bikepacking door Brabant en Limburg de heuvels in. Zwaar, maar episch.', co2: 0, cost: 75, days: 1.5, timeLabel: '3 dagen', fun: 20, tag: 'Meest duurzaam', tagType: 'eco' },
        { id: 'trein', name: 'Trein + Bus', emoji: '🚆', desc: 'Via Luik met de trein, laatste stukje met de streekbus.', co2: 0.25, cost: 70, days: 0.25, timeLabel: '4,5 uur', fun: 11, tag: 'Groen', tagType: 'eco' },
        { id: 'deelauto', name: 'Deelauto', emoji: '🚗', desc: 'In 3,5 uur in de bossen; handig met kajak- en fietsspullen.', co2: 0.5, cost: 110, days: 0.15, timeLabel: '3,5 uur', fun: 13, tag: 'Flexibel', tagType: 'blue' }
      ],
      stay: {
        camping:  { cost: 1200, co2: 0.25, fun: 18 },
        homestay: { cost: 1600, co2: 0.50, fun: 21 },
        local:    { cost: 2000, co2: 0.75, fun: 22 },
        luxe:     { cost: 3300, co2: 0.25, fun: 32 }
      },
      entertainment: {
        cultuur:  { cost: 60,  co2: 0.25, fun: 18, detail: 'Kasteel van Bouillon & het mini-stadje Durbuy' },
        fun:      { cost: 250, co2: 0.50, fun: 26, detail: 'Avonturenpark, Spa-thermen & Belgische frietjes' },
        avontuur: { cost: 40,  co2: 0.00, fun: 26, detail: 'Kajakken op de Ourthe & mountainbiken' }
      }
    },
    {
      id: 'londen', zone: 'near',
      image: 'assets/img/dest-londen.webp',
      name: 'Londen', country: 'Verenigd Koninkrijk', region: 'EU', emoji: '💂',
      tagline: 'Musicals, markten, gratis musea & dubbeldekkers.',
      landmarks: ['Big Ben', 'Tower Bridge', 'Camden Market'],
      baseFun: 32, dogExtraCost: 150, dogExtraCo2: 0.1,
      transport: [
        { id: 'fiets', name: 'Fiets + Nachtboot', emoji: '🚲', desc: 'Fietsen naar Hoek van Holland, nachtboot naar Harwich en door naar Londen.', co2: 0, cost: 150, days: 2.0, timeLabel: '2 dagen', fun: 20, tag: 'Avontuur', tagType: 'eco' },
        { id: 'trein', name: 'Eurostar', emoji: '🚆', desc: 'Direct van Amsterdam Centraal onder de Noordzee door naar St Pancras.', co2: 0.25, cost: 180, days: 0.2, timeLabel: '4 uur', fun: 14, tag: 'Topkeuze', tagType: 'eco' },
        { id: 'deelauto', name: 'Deelauto + Tunnel', emoji: '🚗', desc: 'Via de Kanaaltunnel — en daarna links rijden!', co2: 0.75, cost: 280, days: 0.4, timeLabel: '7 uur', fun: 12, tag: 'Roadtrip', tagType: 'blue' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig (direct)', emoji: '✈️', desc: 'Maar 1 uur vliegen, maar met inchecken en vervoer ben je nauwelijks sneller dan de trein.', co2: 0.5, cost: 150, days: 0.1, timeLabel: '1 uur', fun: 11, tag: 'Korte vlucht', tagType: 'warn' }
      ],
      stay: {
        camping:  { cost: 1900, co2: 0.25, fun: 15 },
        homestay: { cost: 2600, co2: 0.50, fun: 21 },
        local:    { cost: 3300, co2: 0.75, fun: 24 },
        luxe:     { cost: 4600, co2: 0.25, fun: 34 }
      },
      entertainment: {
        cultuur:  { cost: 50,  co2: 0.25, fun: 22, detail: 'British Museum (gratis!), Tower of London & Westminster' },
        fun:      { cost: 450, co2: 0.50, fun: 32, detail: 'West End-musical, Camden Market & Harry Potter Studio' },
        avontuur: { cost: 30,  co2: 0.00, fun: 20, detail: 'Fietsen langs de Thames & door Hyde Park' }
      }
    },

    /* ---------- EUROPA ---------- */
    {
      id: 'parijs', zone: 'europe',
      image: 'assets/img/dest-parijs.webp',
      name: 'Parijs', country: 'Frankrijk', region: 'EU', emoji: '🥖',
      tagline: 'Eiffeltoren, croissants, kunst & de lichtstad bij nacht.',
      landmarks: ['Eiffeltoren', 'Louvre', 'Montmartre'],
      baseFun: 32, dogExtraCost: 110, dogExtraCo2: 0.1,
      transport: [
        { id: 'fiets', name: 'Fiets (5 dagen)', emoji: '🚲', desc: '500 km via de Avenue Verte. Kost 5 vakantiedagen.', co2: 0, cost: 500, days: 5.0, timeLabel: '5 dagen', fun: 21, tag: 'Meest duurzaam', tagType: 'eco' },
        { id: 'trein', name: 'Hogesnelheidstrein', emoji: '🚆', desc: 'Met de Eurostar in 3,5 uur van centrum naar centrum.', co2: 0.25, cost: 120, days: 0.15, timeLabel: '3,5 uur', fun: 14, tag: 'Topkeuze EU', tagType: 'eco' },
        { id: 'deelauto', name: 'Deelauto', emoji: '🚗', desc: 'Roadtrip via België; parkeren in Parijs is wel duur.', co2: 0.75, cost: 220, days: 0.25, timeLabel: '5,5 uur', fun: 12, tag: 'Roadtrip', tagType: 'blue' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig (direct)', emoji: '✈️', desc: 'Korte vlucht van 1 uur 15, maar dubbel zoveel uitstoot als de trein.', co2: 0.5, cost: 180, days: 0.1, timeLabel: '1,25 uur', fun: 11, tag: 'Korte vlucht', tagType: 'warn' }
      ],
      stay: {
        camping:  { cost: 1700, co2: 0.25, fun: 15 },
        homestay: { cost: 2400, co2: 0.50, fun: 22 },
        local:    { cost: 3000, co2: 0.75, fun: 24 },
        luxe:     { cost: 4500, co2: 0.25, fun: 35 }
      },
      entertainment: {
        cultuur:  { cost: 120, co2: 0.25, fun: 23, detail: 'Louvre, Musée d’Orsay & Montmartre' },
        fun:      { cost: 500, co2: 0.50, fun: 33, detail: 'Disneyland Paris & shoppen op de Champs-Élysées' },
        avontuur: { cost: 30,  co2: 0.00, fun: 19, detail: 'Vélib-fietstocht langs de Seine & picknick' }
      }
    },
    {
      id: 'barcelona', zone: 'europe',
      image: 'assets/img/dest-barcelona.webp',
      name: 'Barcelona', country: 'Spanje', region: 'EU', emoji: '🏖️',
      tagline: 'Gaudí, stadsstrand, tapas & Camp Nou.',
      landmarks: ['Sagrada Família', 'Park Güell', 'Barceloneta'],
      baseFun: 34, dogExtraCost: 160, dogExtraCo2: 0.1,
      transport: [
        { id: 'trein', name: 'Trein (via Parijs)', emoji: '🚆', desc: 'Eurostar naar Parijs, daarna de TGV naar Barcelona. Een dag lang uitzicht.', co2: 0.25, cost: 260, days: 1.0, timeLabel: '1 dag', fun: 18, tag: 'Duurzaam', tagType: 'eco' },
        { id: 'deelauto', name: 'Deelauto', emoji: '🚗', desc: '1.550 km rijden, met een overnachting onderweg in Frankrijk.', co2: 1.25, cost: 450, days: 1.5, timeLabel: '2 dagen', fun: 15, tag: 'Lange rit', tagType: 'warn' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig (direct)', emoji: '✈️', desc: 'In 2 uur aan het strand, maar 3× zoveel uitstoot als de trein.', co2: 0.75, cost: 200, days: 0.15, timeLabel: '2 uur', fun: 13, tag: 'Snelste optie', tagType: 'warn' }
      ],
      stay: {
        camping:  { cost: 1400, co2: 0.25, fun: 16 },
        homestay: { cost: 2000, co2: 0.50, fun: 22 },
        local:    { cost: 2600, co2: 0.75, fun: 24 },
        luxe:     { cost: 4000, co2: 0.25, fun: 34 }
      },
      entertainment: {
        cultuur:  { cost: 90,  co2: 0.25, fun: 22, detail: 'Sagrada Família, Park Güell & Gotische wijk' },
        fun:      { cost: 350, co2: 0.50, fun: 32, detail: 'Strandclubs, Camp Nou-tour & tapasavond' },
        avontuur: { cost: 25,  co2: 0.00, fun: 21, detail: 'Hiken op Montjuïc & suppen in de Middellandse Zee' }
      }
    },
    {
      id: 'rome', zone: 'europe',
      image: 'assets/img/dest-rome.webp',
      name: 'Rome', country: 'Italië', region: 'EU', emoji: '🍕',
      tagline: 'Colosseum, pizza, gelato & 2.000 jaar geschiedenis.',
      landmarks: ['Colosseum', 'Vaticaan', 'Trevi-fontein'],
      baseFun: 34, dogExtraCost: 160, dogExtraCo2: 0.1,
      transport: [
        { id: 'trein', name: 'Nachttrein (via München)', emoji: '🚆', desc: 'Slapend door de Alpen: ’s avonds weg, de volgende middag in Rome.', co2: 0.25, cost: 280, days: 1.0, timeLabel: '1 dag + nacht', fun: 19, tag: 'Nachttrein!', tagType: 'eco' },
        { id: 'deelauto', name: 'Deelauto', emoji: '🚗', desc: '1.650 km over de Alpen, met tol en een overnachting onderweg.', co2: 1.25, cost: 480, days: 1.5, timeLabel: '2 dagen', fun: 15, tag: 'Lange rit', tagType: 'warn' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig (direct)', emoji: '✈️', desc: 'In 2,5 uur bij het Colosseum, maar flink meer CO₂ dan de trein.', co2: 0.75, cost: 190, days: 0.15, timeLabel: '2,5 uur', fun: 13, tag: 'Snelste optie', tagType: 'warn' }
      ],
      stay: {
        camping:  { cost: 1400, co2: 0.25, fun: 16 },
        homestay: { cost: 2000, co2: 0.50, fun: 23 },
        local:    { cost: 2600, co2: 0.75, fun: 24 },
        luxe:     { cost: 4000, co2: 0.25, fun: 34 }
      },
      entertainment: {
        cultuur:  { cost: 110, co2: 0.25, fun: 24, detail: 'Colosseum, Forum Romanum & Vaticaanse Musea' },
        fun:      { cost: 350, co2: 0.50, fun: 31, detail: 'Trastevere, gelato-tour & shoppen' },
        avontuur: { cost: 25,  co2: 0.00, fun: 21, detail: 'Fietsen over de oude Via Appia Antica' }
      }
    },
    {
      id: 'praag', zone: 'europe',
      image: 'assets/img/dest-praag.webp',
      name: 'Praag', country: 'Tsjechië', region: 'EU', emoji: '🏰',
      tagline: 'Sprookjesstad met kastelen, bruggen & betaalbaar nachtleven.',
      landmarks: ['Karelsbrug', 'Praagse Burcht', 'Astronomische klok'],
      baseFun: 30, dogExtraCost: 110, dogExtraCo2: 0.1,
      transport: [
        { id: 'fiets', name: 'Fiets (7 dagen)', emoji: '🚲', desc: 'Langs de Elbe-fietsroute naar Praag. Prachtig, maar kost een week.', co2: 0, cost: 650, days: 7.0, timeLabel: '7 dagen', fun: 22, tag: 'Meest duurzaam', tagType: 'eco' },
        { id: 'trein', name: 'Nachttrein', emoji: '🚆', desc: 'Instappen in Amsterdam, wakker worden in Praag. Scheelt een hotelnacht.', co2: 0.25, cost: 160, days: 0.45, timeLabel: '14 uur (nacht)', fun: 17, tag: 'Nachttrein!', tagType: 'eco' },
        { id: 'deelauto', name: 'Deelauto', emoji: '🚗', desc: '900 km via Duitsland, ongeveer 9 uur rijden.', co2: 0.75, cost: 260, days: 0.5, timeLabel: '9 uur', fun: 13, tag: 'Roadtrip', tagType: 'blue' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig (direct)', emoji: '✈️', desc: 'In 1,5 uur in Praag, maar dubbel zoveel uitstoot als de trein.', co2: 0.5, cost: 170, days: 0.1, timeLabel: '1,5 uur', fun: 12, tag: 'Snelste optie', tagType: 'warn' }
      ],
      stay: {
        camping:  { cost: 1100, co2: 0.25, fun: 16 },
        homestay: { cost: 1500, co2: 0.50, fun: 22 },
        local:    { cost: 1900, co2: 0.75, fun: 24 },
        luxe:     { cost: 3200, co2: 0.25, fun: 34 }
      },
      entertainment: {
        cultuur:  { cost: 60,  co2: 0.25, fun: 22, detail: 'Praagse Burcht, Joodse wijk & Karelsbrug' },
        fun:      { cost: 250, co2: 0.50, fun: 30, detail: 'Escape rooms, rooftop bars & nachtleven' },
        avontuur: { cost: 20,  co2: 0.00, fun: 20, detail: 'Suppen op de Moldau & wandelen naar Petřín' }
      }
    },
    {
      id: 'wenen', zone: 'europe',
      image: 'assets/img/dest-wenen.webp',
      name: 'Wenen', country: 'Oostenrijk', region: 'EU', emoji: '🎡',
      tagline: 'Paleizen, reuzenrad, Sachertorte & klassieke muziek.',
      landmarks: ['Schönbrunn', 'Prater-reuzenrad', 'Stephansdom'],
      baseFun: 30, dogExtraCost: 130, dogExtraCo2: 0.1,
      transport: [
        { id: 'trein', name: 'Nightjet (nachttrein)', emoji: '🚆', desc: 'De ÖBB Nightjet rijdt rechtstreeks: slapen in je couchette, ontbijt in Wenen.', co2: 0.25, cost: 180, days: 0.5, timeLabel: '14 uur (nacht)', fun: 18, tag: 'Nachttrein!', tagType: 'eco' },
        { id: 'deelauto', name: 'Deelauto', emoji: '🚗', desc: '1.150 km over de Autobahn. Reken op een lange dag rijden.', co2: 1.0, cost: 340, days: 0.75, timeLabel: '12 uur', fun: 13, tag: 'Lange rit', tagType: 'warn' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig (direct)', emoji: '✈️', desc: 'In 1 uur 45 in Wenen, maar 2× zoveel CO₂ als de Nightjet.', co2: 0.5, cost: 190, days: 0.1, timeLabel: '1,75 uur', fun: 12, tag: 'Snelste optie', tagType: 'warn' }
      ],
      stay: {
        camping:  { cost: 1300, co2: 0.25, fun: 15 },
        homestay: { cost: 1800, co2: 0.50, fun: 21 },
        local:    { cost: 2300, co2: 0.75, fun: 24 },
        luxe:     { cost: 3900, co2: 0.25, fun: 35 }
      },
      entertainment: {
        cultuur:  { cost: 100, co2: 0.25, fun: 23, detail: 'Schönbrunn, Hofburg & Belvedere' },
        fun:      { cost: 300, co2: 0.50, fun: 30, detail: 'Prater-pretpark, Naschmarkt & koffiehuizen' },
        avontuur: { cost: 20,  co2: 0.00, fun: 20, detail: 'Fietsen langs de Donau & wandelen in het Wienerwald' }
      }
    },
    {
      id: 'kopenhagen', zone: 'europe',
      image: 'assets/img/dest-kopenhagen.webp',
      name: 'Kopenhagen', country: 'Denemarken', region: 'EU', emoji: '🧜',
      tagline: 'Fietsstad, Nyhavn, Tivoli & Deens design.',
      landmarks: ['Nyhavn', 'Tivoli Gardens', 'De Kleine Zeemeermin'],
      baseFun: 30, dogExtraCost: 130, dogExtraCo2: 0.1,
      transport: [
        { id: 'fiets', name: 'Fiets (6 dagen)', emoji: '🚲', desc: '780 km over de Noordzeeroute naar de fietshoofdstad van de wereld.', co2: 0, cost: 600, days: 6.0, timeLabel: '6 dagen', fun: 22, tag: 'Meest duurzaam', tagType: 'eco' },
        { id: 'trein', name: 'Trein (via Hamburg)', emoji: '🚆', desc: 'Overstappen in Hamburg en door naar Kopenhagen. Een dag relaxen.', co2: 0.25, cost: 150, days: 0.4, timeLabel: '11 uur', fun: 15, tag: 'Groen', tagType: 'eco' },
        { id: 'deelauto', name: 'Deelauto', emoji: '🚗', desc: 'Via Hamburg en over de Storebæltbrug (tol!).', co2: 0.75, cost: 280, days: 0.5, timeLabel: '9,5 uur', fun: 13, tag: 'Roadtrip', tagType: 'blue' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig (direct)', emoji: '✈️', desc: 'In 1 uur 20 in Kopenhagen. Snel, maar meer uitstoot.', co2: 0.5, cost: 170, days: 0.1, timeLabel: '1,25 uur', fun: 12, tag: 'Snelste optie', tagType: 'warn' }
      ],
      stay: {
        camping:  { cost: 1900, co2: 0.25, fun: 15 },
        homestay: { cost: 2600, co2: 0.50, fun: 21 },
        local:    { cost: 3300, co2: 0.75, fun: 23 },
        luxe:     { cost: 4600, co2: 0.25, fun: 34 }
      },
      entertainment: {
        cultuur:  { cost: 90,  co2: 0.25, fun: 21, detail: 'Christiania, Designmuseum & Rosenborg' },
        fun:      { cost: 350, co2: 0.50, fun: 31, detail: 'Tivoli Gardens & streetfood op Reffen' },
        avontuur: { cost: 20,  co2: 0.00, fun: 22, detail: 'Kajakken door de grachten & fietsen als een Deen' }
      }
    },
    {
      id: 'alpen', zone: 'europe',
      image: 'assets/img/dest-alpen.webp',
      name: 'Oostenrijkse Alpen', country: 'Tirol, Oostenrijk', region: 'EU', emoji: '🎿',
      tagline: 'Skiën, snowboarden, après-ski & sneeuwwandelingen.',
      landmarks: ['Innsbruck', 'Stubaier Gletscher', 'Zillertal'],
      baseFun: 34, dogExtraCost: 120, dogExtraCo2: 0.1,
      transport: [
        { id: 'trein', name: 'Nachttrein / Skitrein', emoji: '🚆', desc: 'Met de nachttrein naar Innsbruck: uitgerust op de piste, en ski’s mogen mee.', co2: 0.25, cost: 170, days: 0.5, timeLabel: '12 uur (nacht)', fun: 18, tag: 'Nachttrein!', tagType: 'eco' },
        { id: 'deelauto', name: 'Deelauto', emoji: '🚗', desc: '1.000 km naar Tirol. Sneeuwkettingen niet vergeten!', co2: 1.0, cost: 320, days: 0.6, timeLabel: '10 uur', fun: 14, tag: 'Roadtrip', tagType: 'blue' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig + Transfer', emoji: '✈️', desc: 'Vliegen naar Innsbruck en met de transferbus naar het skidorp.', co2: 0.5, cost: 210, days: 0.15, timeLabel: '1,5 uur + bus', fun: 12, tag: 'Snelste optie', tagType: 'warn' }
      ],
      stay: {
        camping:  { cost: 1500, co2: 0.25, fun: 16 },
        homestay: { cost: 2100, co2: 0.50, fun: 22 },
        local:    { cost: 2700, co2: 0.75, fun: 24 },
        luxe:     { cost: 4300, co2: 0.25, fun: 35 }
      },
      entertainment: {
        cultuur:  { cost: 80,  co2: 0.25, fun: 20, detail: 'Oude stad van Innsbruck & Swarovski Kristallwelten' },
        fun:      { cost: 600, co2: 0.50, fun: 36, detail: 'Skipas voor een week + après-ski' },
        avontuur: { cost: 60,  co2: 0.00, fun: 24, detail: 'Sneeuwschoenwandelen & langlaufen' }
      }
    },
    {
      id: 'noorwegen', zone: 'europe',
      image: 'assets/img/dest-noorwegen.webp',
      name: 'Noorse fjorden', country: 'Noorwegen', region: 'EU', emoji: '🏔️',
      tagline: 'Ruige fjorden, watervallen, hikes & middernachtzon.',
      landmarks: ['Bergen', 'Geirangerfjord', 'Preikestolen'],
      baseFun: 36, dogExtraCost: 160, dogExtraCo2: 0.1,
      transport: [
        { id: 'trein', name: 'Trein + Veerboot', emoji: '⛴️', desc: 'Trein naar Denemarken en de nachtboot naar Bergen. Uitzicht gegarandeerd.', co2: 0.5, cost: 320, days: 1.5, timeLabel: '1,5 dag', fun: 22, tag: 'Avontuurlijk', tagType: 'eco' },
        { id: 'deelauto', name: 'Deelauto + Veerboot', emoji: '🚗', desc: 'Rijden naar Hirtshals en met de auto op de boot. Duur en veel uitstoot.', co2: 1.25, cost: 480, days: 1.5, timeLabel: '1,5 dag', fun: 16, tag: 'Roadtrip', tagType: 'warn' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig (direct)', emoji: '✈️', desc: 'In 1 uur 40 naar Bergen. Snel, maar 1,5× zoveel CO₂ als trein + boot.', co2: 0.75, cost: 230, days: 0.1, timeLabel: '1,75 uur', fun: 12, tag: 'Snelste optie', tagType: 'warn' }
      ],
      stay: {
        camping:  { cost: 2000, co2: 0.25, fun: 20 },
        homestay: { cost: 2800, co2: 0.50, fun: 23 },
        local:    { cost: 3500, co2: 0.75, fun: 24 },
        luxe:     { cost: 4800, co2: 0.25, fun: 35 }
      },
      entertainment: {
        cultuur:  { cost: 120, co2: 0.25, fun: 20, detail: 'Hanzewijk Bryggen & Vikingmuseum' },
        fun:      { cost: 400, co2: 0.50, fun: 31, detail: 'Fjordcruise & de Fløibanen-kabelbaan' },
        avontuur: { cost: 30,  co2: 0.00, fun: 28, detail: 'Hiken naar Preikestolen & wildkamperen' }
      }
    },
    {
      id: 'ijsland', zone: 'europe',
      image: 'assets/img/dest-ijsland.webp',
      name: 'IJsland', country: 'IJsland', region: 'EU', emoji: '🌋',
      tagline: 'Noorderlicht, vulkanen, geisers & gletsjers.',
      landmarks: ['Reykjavik', 'Gullfoss', 'Blue Lagoon'],
      baseFun: 38, dogExtraCost: 400, dogExtraCo2: 0.25,
      transport: [
        { id: 'trein', name: 'Trein + Veerboot', emoji: '⛴️', desc: 'Trein naar Denemarken en dan 2 nachten met de Smyril Line-ferry via de Faeröer.', co2: 1.0, cost: 900, days: 4.0, timeLabel: '4 dagen', fun: 24, tag: 'Episch lang', tagType: 'warn' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig (direct)', emoji: '✈️', desc: 'In 3 uur naar Keflavík. Er rijdt geen trein naar IJsland.', co2: 1.0, cost: 320, days: 0.15, timeLabel: '3 uur', fun: 14, tag: 'Directe vlucht', tagType: 'blue' }
      ],
      stay: {
        camping:  { cost: 2200, co2: 0.25, fun: 20 },
        homestay: { cost: 3000, co2: 0.50, fun: 24 },
        local:    { cost: 3800, co2: 0.75, fun: 25 },
        luxe:     { cost: 4900, co2: 0.25, fun: 36 }
      },
      entertainment: {
        cultuur:  { cost: 120, co2: 0.25, fun: 21, detail: 'Reykjavik, Harpa & sagamuseum' },
        fun:      { cost: 450, co2: 0.50, fun: 33, detail: 'Blue Lagoon & walvissafari' },
        avontuur: { cost: 40,  co2: 0.00, fun: 30, detail: 'Gletsjerwandeling & noorderlicht spotten' }
      }
    },

    /* ---------- WERELD ---------- */
    {
      id: 'marrakesh', zone: 'world',
      image: 'assets/img/dest-marrakesh.webp',
      name: 'Marrakesh', country: 'Marokko', region: 'WORLD', emoji: '🕌',
      tagline: 'Souks, specerijen, riads & het Atlasgebergte.',
      landmarks: ['Djemaa el-Fna', 'Jardin Majorelle', 'Atlasgebergte'],
      baseFun: 36, dogExtraCost: 250, dogExtraCo2: 0.2,
      transport: [
        { id: 'trein', name: 'Trein + Veerboot', emoji: '🚆', desc: 'Via Parijs en Madrid naar Algeciras, boot naar Tanger en de trein naar Marrakesh.', co2: 0.5, cost: 450, days: 3.0, timeLabel: '3 dagen', fun: 26, tag: 'Avontuurlijk', tagType: 'eco' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig (direct)', emoji: '✈️', desc: 'In 3,5 uur naar Marrakesh.', co2: 1.0, cost: 280, days: 0.15, timeLabel: '3,5 uur', fun: 14, tag: 'Directe vlucht', tagType: 'blue' },
        { id: 'vliegtuig_stop', name: 'Vliegtuig (tussenstop)', emoji: '🛫', desc: 'Budgetticket met overstap: goedkoper, maar meer uitstoot en een halve dag kwijt.', co2: 1.25, cost: 180, days: 0.4, timeLabel: '9 uur', fun: 11, tag: 'Budget vlucht', tagType: 'warn' }
      ],
      stay: {
        camping:  { cost: 700,  co2: 0.25, fun: 18 },
        homestay: { cost: 950,  co2: 0.50, fun: 25 },
        local:    { cost: 1200, co2: 0.75, fun: 24 },
        luxe:     { cost: 2200, co2: 0.25, fun: 36 }
      },
      entertainment: {
        cultuur:  { cost: 40,  co2: 0.25, fun: 24, detail: 'Medina, Bahia-paleis & Jardin Majorelle' },
        fun:      { cost: 150, co2: 0.50, fun: 31, detail: 'Avondmarkt op Djemaa el-Fna & hamam' },
        avontuur: { cost: 30,  co2: 0.00, fun: 26, detail: 'Trektocht door het Atlasgebergte' }
      }
    },
    {
      id: 'newyork', zone: 'world',
      image: 'assets/img/dest-newyork.webp',
      name: 'New York', country: 'Verenigde Staten', region: 'WORLD', emoji: '🗽',
      tagline: 'Wolkenkrabbers, Broadway, Central Park & pizza slices.',
      landmarks: ['Vrijheidsbeeld', 'Times Square', 'Central Park'],
      baseFun: 40, dogExtraCost: 450, dogExtraCo2: 0.25,
      transport: [
        { id: 'trein', name: 'Trein + Oceaanschip', emoji: '🚢', desc: 'Trein naar Engeland en een week over de Atlantische Oceaan, net als vroeger.', co2: 1.25, cost: 2200, days: 9.0, timeLabel: '9 dagen', fun: 26, tag: 'Extreem lang', tagType: 'warn' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig (direct)', emoji: '✈️', desc: 'Rechtstreeks naar JFK in 8 uur.', co2: 1.75, cost: 650, days: 0.35, timeLabel: '8 uur', fun: 18, tag: 'Directe vlucht', tagType: 'blue' },
        { id: 'vliegtuig_stop', name: 'Vliegtuig (tussenstop)', emoji: '🛫', desc: 'Overstappen in Reykjavik of Dublin: €170 goedkoper, maar +0,5 aarde.', co2: 2.25, cost: 480, days: 0.6, timeLabel: '14 uur', fun: 13, tag: 'Budget vlucht', tagType: 'warn' }
      ],
      stay: {
        camping:  { cost: 2200, co2: 0.25, fun: 15 },
        homestay: { cost: 3000, co2: 0.50, fun: 22 },
        local:    { cost: 3700, co2: 0.75, fun: 25 },
        luxe:     { cost: 4800, co2: 0.25, fun: 36 }
      },
      entertainment: {
        cultuur:  { cost: 80,  co2: 0.25, fun: 23, detail: 'Met Museum, Vrijheidsbeeld & 9/11 Memorial' },
        fun:      { cost: 500, co2: 0.50, fun: 35, detail: 'Broadway-show, Times Square & shoppen' },
        avontuur: { cost: 20,  co2: 0.00, fun: 21, detail: 'Fietsen door Central Park & over de Brooklyn Bridge' }
      }
    },
    {
      id: 'tokio', zone: 'world',
      image: 'assets/img/dest-tokio.webp',
      name: 'Tokio', country: 'Japan', region: 'WORLD', emoji: '🗼',
      tagline: 'Neon, anime, sushi, tempels & de shinkansen.',
      landmarks: ['Shibuya Crossing', 'Senso-ji', 'Mount Fuji'],
      baseFun: 42, dogExtraCost: 500, dogExtraCo2: 0.25,
      transport: [
        { id: 'trein', name: 'Overland Trein + Boot', emoji: '🚆', desc: 'Dwars door Azië per trein, laatste stuk per boot. Episch, maar je klok is bijna op.', co2: 1.0, cost: 2600, days: 21.0, timeLabel: '3 weken', fun: 27, tag: 'Extreem lang', tagType: 'warn' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig (direct)', emoji: '✈️', desc: 'Rechtstreeks naar Tokio in 14 uur (omvliegen om Rusland heen).', co2: 2.0, cost: 1100, days: 0.6, timeLabel: '14 uur', fun: 18, tag: 'Directe vlucht', tagType: 'blue' },
        { id: 'vliegtuig_stop', name: 'Vliegtuig (tussenstop)', emoji: '🛫', desc: 'Budgetticket met overstap: €300 goedkoper, maar 3,0 aardes uitstoot!', co2: 3.0, cost: 800, days: 1.0, timeLabel: '24 uur', fun: 12, tag: 'Hoge CO₂!', tagType: 'warn' }
      ],
      stay: {
        camping:  { cost: 1300, co2: 0.25, fun: 18 },
        homestay: { cost: 1800, co2: 0.50, fun: 24 },
        local:    { cost: 2300, co2: 0.75, fun: 25 },
        luxe:     { cost: 3800, co2: 0.25, fun: 36 }
      },
      entertainment: {
        cultuur:  { cost: 80,  co2: 0.25, fun: 25, detail: 'Senso-ji, Meiji-schrijn & theeceremonie' },
        fun:      { cost: 300, co2: 0.50, fun: 35, detail: 'Shibuya, Akihabara, karaoke & sushi' },
        avontuur: { cost: 30,  co2: 0.00, fun: 23, detail: 'Hike op Mount Takao & onsen' }
      }
    },
    {
      id: 'bali', zone: 'world',
      image: 'assets/img/dest-bali.webp',
      name: 'Bali', country: 'Indonesië', region: 'WORLD', emoji: '🌺',
      tagline: 'Rijstterrassen, tempels, surfen & vulkanen.',
      landmarks: ['Ubud', 'Uluwatu', 'Mount Batur'],
      baseFun: 42, dogExtraCost: 450, dogExtraCo2: 0.25,
      transport: [
        { id: 'trein', name: 'Overland + Boten', emoji: '🚆', desc: 'Trein door Azië en eilandhoppen per boot. Meer dan 3 weken onderweg!', co2: 1.25, cost: 2800, days: 22.0, timeLabel: '3+ weken', fun: 26, tag: 'Bijna onmogelijk', tagType: 'warn' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig (snelste route)', emoji: '✈️', desc: 'Er is geen echte directe vlucht: met één korte overstap ben je er in 17 uur.', co2: 2.5, cost: 1100, days: 0.75, timeLabel: '17 uur', fun: 17, tag: '1 overstap', tagType: 'blue' },
        { id: 'vliegtuig_stop', name: 'Vliegtuig (2 tussenstops)', emoji: '🛫', desc: 'Goedkoopste ticket, maar 30 uur onderweg en 3,25 aardes!', co2: 3.25, cost: 750, days: 1.5, timeLabel: '30 uur', fun: 10, tag: 'Hoge CO₂!', tagType: 'warn' }
      ],
      stay: {
        camping:  { cost: 600,  co2: 0.25, fun: 20 },
        homestay: { cost: 850,  co2: 0.50, fun: 26 },
        local:    { cost: 1100, co2: 0.75, fun: 25 },
        luxe:     { cost: 2000, co2: 0.25, fun: 37 }
      },
      entertainment: {
        cultuur:  { cost: 40,  co2: 0.25, fun: 24, detail: 'Tempels van Ubud & Uluwatu, Balinese dans' },
        fun:      { cost: 150, co2: 0.50, fun: 32, detail: 'Beachclubs in Canggu & surfles' },
        avontuur: { cost: 20,  co2: 0.00, fun: 26, detail: 'Zonsopgang-hike op vulkaan Mount Batur' }
      }
    },
    {
      id: 'kaapstad', zone: 'world',
      image: 'assets/img/dest-kaapstad.webp',
      name: 'Kaapstad', country: 'Zuid-Afrika', region: 'WORLD', emoji: '🐧',
      tagline: 'Tafelberg, pinguïns, wijnland & de Kaap de Goede Hoop.',
      landmarks: ['Tafelberg', 'Boulders Beach', 'Robbeneiland'],
      baseFun: 42, dogExtraCost: 420, dogExtraCo2: 0.25,
      transport: [
        { id: 'trein', name: 'Overland Trein / Bus / Boot', emoji: '🚆', desc: 'Dwars door Afrika zonder te vliegen. Zwaar avontuur van 3 weken.', co2: 1.0, cost: 2700, days: 21.0, timeLabel: '3 weken', fun: 26, tag: 'Extreem lang', tagType: 'warn' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig (direct)', emoji: '✈️', desc: 'Rechtstreeks naar Kaapstad in 11,5 uur — zelfde tijdzone, geen jetlag!', co2: 2.0, cost: 1050, days: 0.5, timeLabel: '11,5 uur', fun: 18, tag: 'Directe vlucht', tagType: 'blue' },
        { id: 'vliegtuig_stop', name: 'Vliegtuig (tussenstop)', emoji: '🛫', desc: 'Goedkoper via het Midden-Oosten, maar 3,0 aardes uitstoot.', co2: 3.0, cost: 750, days: 1.0, timeLabel: '22 uur', fun: 12, tag: 'Hoge CO₂!', tagType: 'warn' }
      ],
      stay: {
        camping:  { cost: 800,  co2: 0.25, fun: 20 },
        homestay: { cost: 1100, co2: 0.50, fun: 25 },
        local:    { cost: 1400, co2: 0.75, fun: 25 },
        luxe:     { cost: 2400, co2: 0.25, fun: 36 }
      },
      entertainment: {
        cultuur:  { cost: 50,  co2: 0.25, fun: 25, detail: 'Robbeneiland, Bo-Kaap & District Six Museum' },
        fun:      { cost: 200, co2: 0.50, fun: 32, detail: 'V&A Waterfront & wijnproeverij in Stellenbosch' },
        avontuur: { cost: 20,  co2: 0.00, fun: 27, detail: 'Tafelberg beklimmen & pinguïns bij Boulders Beach' }
      }
    },
    {
      id: 'sydney', zone: 'world',
      image: 'assets/img/dest-sydney.webp',
      name: 'Sydney', country: 'Australië', region: 'WORLD', emoji: '🦘',
      tagline: 'Opera House, Bondi Beach, kangoeroes & surfen.',
      landmarks: ['Sydney Opera House', 'Harbour Bridge', 'Bondi Beach'],
      baseFun: 44, dogExtraCost: 600, dogExtraCo2: 0.3,
      transport: [
        { id: 'trein', name: 'Overland + Vrachtschip', emoji: '🚢', desc: '16.600 km zonder vliegtuig: treinen door Azië en een vrachtschip. Vrijwel je hele vakantie!', co2: 1.5, cost: 2900, days: 23.0, timeLabel: '3+ weken', fun: 26, tag: 'Bijna onmogelijk', tagType: 'warn' },
        { id: 'vliegtuig_direct', name: 'Vliegtuig (snelste route)', emoji: '✈️', desc: 'Met één overstap in 22 uur aan de andere kant van de wereld.', co2: 3.0, cost: 1500, days: 1.0, timeLabel: '22 uur', fun: 16, tag: '1 overstap', tagType: 'blue' },
        { id: 'vliegtuig_stop', name: 'Vliegtuig (2 tussenstops)', emoji: '🛫', desc: 'Goedkoopste ticket, maar 36 uur onderweg en 3,5 aardes uitstoot!', co2: 3.5, cost: 1100, days: 1.75, timeLabel: '36 uur', fun: 10, tag: 'Hoge CO₂!', tagType: 'warn' }
      ],
      stay: {
        camping:  { cost: 1600, co2: 0.25, fun: 20 },
        homestay: { cost: 2200, co2: 0.50, fun: 24 },
        local:    { cost: 2800, co2: 0.75, fun: 25 },
        luxe:     { cost: 4200, co2: 0.25, fun: 37 }
      },
      entertainment: {
        cultuur:  { cost: 70,  co2: 0.25, fun: 24, detail: 'Opera House-tour & Aboriginal kunst' },
        fun:      { cost: 300, co2: 0.50, fun: 34, detail: 'Harbour-cruise, Taronga Zoo & Bondi Beach' },
        avontuur: { cost: 20,  co2: 0.00, fun: 27, detail: 'Kustwandeling Bondi–Coogee & surfen' }
      }
    }
  ],

  stayMeta: [
    {
      id: 'camping',
      name: 'Camping / Backpack',
      emoji: '⛺',
      desc: 'Back to basics in een tent of backpackershostel. Laagste kosten én lage CO₂.',
      tag: 'Low-impact',
      tagType: 'eco'
    },
    {
      id: 'homestay',
      name: 'Homestay / B&B',
      emoji: '🏡',
      desc: 'Slapen bij locals. Goed voor de lokale economie en extra gezellig.',
      tag: 'Lokaal',
      tagType: 'blue'
    },
    {
      id: 'local',
      name: 'Hotel Local',
      emoji: '🏨',
      desc: 'Comfortabel 3-4 sterren hotel zonder duurzaamheidskeurmerk (hogere CO₂).',
      tag: 'Hogere CO₂',
      tagType: 'warn'
    },
    {
      id: 'luxe',
      name: 'Luxe Eco-Hotel (Greenkey)',
      emoji: '🌿',
      desc: 'Top-luxe met 100% groene stroom & Greenkey-keurmerk. Duur, maar supergroen!',
      tag: 'Greenkey Eco',
      tagType: 'eco'
    }
  ],

  entertainmentMeta: [
    {
      id: 'cultuur',
      name: 'Cultuur',
      emoji: '🏛️',
      desc: 'Musea, lokale geschiedenis, erfgoed en tradities ontdekken.',
      tag: 'Cultuurscore',
      tagType: 'blue'
    },
    {
      id: 'fun',
      name: 'Fun (Chillen & Feesten)',
      emoji: '🎉',
      desc: 'Shoppen, uitgaan, rooftop bars en maximale belevenis (kost extra CO₂).',
      tag: 'Max Fun',
      tagType: 'warn'
    },
    {
      id: 'avontuur',
      name: 'Avontuur (Natuur)',
      emoji: '🥾',
      desc: 'Wandelen, fietsen en de natuur in. 0,0 aardes uitstoot!',
      tag: '0 CO₂!',
      tagType: 'eco'
    }
  ],

  /* Missiekaarten: voorkomt dat iedereen Texel + Fiets kiest voor gratis winst */
  missions: [
    {
      id: 'influencer',
      emoji: '📸',
      title: 'De Wereld-Influencer',
      difficulty: 'Uitdagend',
      desc: 'Je volgers willen content buiten Europa! Scoor minimaal 75 Belevenis-punten en blijf groen.',
      reqs: [
        { id: 'world', label: 'Buiten Europa', check: s => s.destination && s.destination.region === 'WORLD' },
        { id: 'fun75', label: '≥ 75 Belevenis', check: s => s.fun >= 75 },
        { id: 'eco05', label: '≥ 0,5 Aarde over', check: s => s.earths >= 0.5 }
      ]
    },
    {
      id: 'eco_ninja',
      emoji: '🌱',
      title: 'De Klimaat-Kampioen',
      difficulty: 'Strategisch',
      desc: 'Bewijs dat je vet kunt reizen met bijna nul impact: houd ≥ 2,5 aardes over én scoor ≥ 55 Belevenis.',
      reqs: [
        { id: 'eco25', label: '≥ 2,5 Aardes over', check: s => s.earths >= 2.5 },
        { id: 'fun55', label: '≥ 55 Belevenis', check: s => s.fun >= 55 },
        { id: 'budget1500', label: '≥ €1.500 over', check: s => s.budget >= 1500 }
      ]
    },
    {
      id: 'green_vip',
      emoji: '🌿',
      title: 'Luxe maar Groen',
      difficulty: 'Pittig',
      desc: 'Slaap in een Luxe Greenkey-hotel óf Homestay buiten Nederland, met ≥ 1,0 aarde over.',
      reqs: [
        { id: 'abroad', label: 'Buiten Nederland', check: s => s.destination && s.destination.region !== 'NL' },
        { id: 'stay', label: 'Greenkey of Homestay', check: s => s.stay && (s.stay.id === 'luxe' || s.stay.id === 'homestay') },
        { id: 'eco10', label: '≥ 1,0 Aarde over', check: s => s.earths >= 1.0 }
      ]
    },
    {
      id: 'culture_hunter',
      emoji: '🏛️',
      title: 'De Cultuur-Snuiver',
      difficulty: 'Gemiddeld',
      desc: 'Reis naar het buitenland, kies Cultuur als vermaak en houd ≥ 15 dagen over op de Dooms Clock.',
      reqs: [
        { id: 'abroad', label: 'Buiten Nederland', check: s => s.destination && s.destination.region !== 'NL' },
        { id: 'cultuur', label: 'Vermaak = Cultuur', check: s => s.entertainment && s.entertainment.id === 'cultuur' },
        { id: 'days15', label: '≥ 15 dagen over', check: s => s.days >= 15 }
      ]
    },
    {
      id: 'speedrunner',
      emoji: '⚡',
      title: 'De Last-Minute Sprint',
      difficulty: 'Snel',
      desc: 'Geen tijd te verliezen! Reis buiten Nederland met ≤ 1 dag reistijd en houd ≥ €1.000 over.',
      reqs: [
        { id: 'abroad', label: 'Buiten Nederland', check: s => s.destination && s.destination.region !== 'NL' },
        { id: 'fast', label: 'Reistijd ≤ 1 dag', check: s => s.transport && s.transport.days <= 1.0 },
        { id: 'budget1000', label: '≥ €1.000 over', check: s => s.budget >= 1000 }
      ]
    },
    {
      id: 'freeplay',
      emoji: '🗺️',
      title: 'Vrije Reis (Klassiek)',
      difficulty: 'Vrij',
      desc: 'Klassieke spelmodus zonder vaste eisen: houd geld, aardes en tijd positief voor de hoogste score!',
      reqs: [
        { id: 'posBudget', label: 'Budget ≥ €0', check: s => s.budget >= 0 },
        { id: 'posEarth', label: 'Aardes > 0', check: s => s.earths > 0 },
        { id: 'posTime', label: 'Tijd > 0 dagen', check: s => s.days > 0 }
      ]
    },
    {
      id: 'client_family',
      isClient: true,
      emoji: '👨‍👩‍👧‍👦',
      title: 'Balie: Jong Gezin',
      difficulty: 'Balie-opdracht',
      desc: 'Klant aan de balie: “We willen niet vliegen, niet in een tent en dichtbij of in Europa blijven. Houd ≥ €1.200 over!”',
      reqs: [
        { id: 'eu_near', label: 'Dichtbij / Europa', check: s => s.destination && s.destination.region !== 'WORLD' },
        { id: 'nofly', label: 'Niet vliegen', check: s => s.transport && !s.transport.id.startsWith('vliegtuig') },
        { id: 'nocamp', label: 'Geen camping', check: s => s.stay && s.stay.id !== 'camping' },
        { id: 'budget1200', label: '≥ €1.200 over', check: s => s.budget >= 1200 }
      ]
    },
    {
      id: 'client_business',
      isClient: true,
      emoji: '💼',
      title: 'Balie: Groene Zakenreiziger',
      difficulty: 'Balie-opdracht',
      desc: 'Klant aan de balie: “Ik moet buiten Nederland zijn binnen 1 dag reistijd, geen camping én ≥ 2,0 aardes over!”',
      reqs: [
        { id: 'abroad', label: 'Buiten Nederland', check: s => s.destination && s.destination.region !== 'NL' },
        { id: 'fast', label: 'Reistijd ≤ 1 dag', check: s => s.transport && s.transport.days <= 1.0 },
        { id: 'nocamp', label: 'Geen camping', check: s => s.stay && s.stay.id !== 'camping' },
        { id: 'eco20', label: '≥ 2,0 Aardes over', check: s => s.earths >= 2.0 }
      ]
    },
    {
      id: 'client_backpacker',
      isClient: true,
      emoji: '🎒',
      title: 'Balie: Budget-Backpacker',
      difficulty: 'Balie-opdracht',
      desc: 'Klant aan de balie: “Ik wil ver weg buiten Europa voor zo min mogelijk geld! Houd ≥ €2.200 over én ≥ 70 Belevenis.”',
      reqs: [
        { id: 'world', label: 'Buiten Europa', check: s => s.destination && s.destination.region === 'WORLD' },
        { id: 'budget2200', label: '≥ €2.200 over', check: s => s.budget >= 2200 },
        { id: 'fun70', label: '≥ 70 Belevenis', check: s => s.fun >= 70 }
      ]
    }
  ],

  /* Standaard Gamechangers (positief & negatief, aangevuld met custom kaarten uit Workshop).
     Optioneel veld when(run): kaart valt alleen als hij past bij het vervoer of de bestemming. */
  defaultGamechangers: [
    {
      id: 'gc_strike',
      icon: '🚨',
      title: 'Vervoersstaking!',
      desc: 'Onverwachte staking onderweg! Je moet omboeken en verliest kostbare vakantietijd.',
      money: -250,
      co2: -0.25,
      days: -2,
      fun: -5,
      when: r => !r.transport || r.transport.id !== 'fiets'
    },
    {
      id: 'gc_roc_grant',
      icon: '🌱',
      title: 'College Airport Duurzaamheidsbonus',
      desc: 'Jouw bewuste reisplan valt op! Je krijgt een groene stimuleringskorting én extra inspiratie.',
      money: 350,
      co2: 0.25,
      days: 1,
      fun: 10
    },
    {
      id: 'gc_streetfood',
      icon: '🍜',
      title: 'Verborgen Local Hotspot',
      desc: 'Een local tipt het beste duurzame eetplekje van de stad. Spotgoedkoop en onvergetelijk!',
      money: 200,
      co2: 0.25,
      days: 0.5,
      fun: 15
    },
    {
      id: 'gc_heatwave',
      icon: '🔥',
      title: 'Extreme Hittegolf',
      desc: 'Airco op volle toeren en activiteiten afgelast. Extra kosten én slecht voor de planeet.',
      money: -200,
      co2: -0.5,
      days: -1.5,
      fun: -5,
      when: r => !r.destination || !['alpen', 'ijsland', 'noorwegen'].includes(r.destination.id)
    },
    {
      id: 'gc_luggage',
      icon: '🧳',
      title: 'Koffer Kwijt!',
      desc: 'Je ruimbagage is per ongeluk met een andere vlucht meegegaan. Je moet snel noodkleding kopen.',
      money: -300,
      co2: -0.25,
      days: -1,
      fun: -5,
      when: r => r.transport && r.transport.id.startsWith('vliegtuig')
    },
    {
      id: 'gc_viral',
      icon: '📱',
      title: 'Reis-TikTok Gaat Viral!',
      desc: 'Een eco-reismerk sponsort een deel van je verblijf na jouw virale video!',
      money: 400,
      co2: 0,
      days: 1,
      fun: 18
    },
    {
      id: 'gc_eco_upgrade',
      icon: '⚡',
      title: 'Gratis Groene Upgrade',
      desc: 'Je accommodatie draait nieuw op 100% zonne-energie en je krijgt een gratis e-bike te leen.',
      money: 150,
      co2: 0.5,
      days: 1,
      fun: 12
    },
    {
      id: 'gc_tourist_tax',
      icon: '💸',
      title: 'Toeristenbelasting & Klimaatheffing',
      desc: 'De stad heft plotseling extra klimaatbelasting voor toeristen. Portemonnee open!',
      money: -350,
      co2: 0,
      days: -0.5,
      fun: 0
    },
    {
      id: 'gc_schiphol_peak',
      icon: '🛫',
      title: 'Topdrukte op de Luchthaven',
      desc: 'Rijen van 2 uur bij security! Je boekt last-minute fast-track om je vlucht te halen.',
      money: -150,
      co2: 0,
      days: -0.5,
      fun: -5,
      when: r => r.transport && r.transport.id.startsWith('vliegtuig')
    },
    {
      id: 'gc_train_delay',
      icon: '🚂',
      title: 'Internationale Aansluiting Gemist',
      desc: 'Vertraging bij de grens, maar dankzij Europese treinrechten krijg je een deel terug én gratis koffie!',
      money: 50,
      co2: 0,
      days: -1,
      fun: -4,
      when: r => r.transport && r.transport.id === 'trein'
    },
    {
      id: 'gc_tailwind',
      icon: '🚲',
      title: 'Wind Mee & Gratis Fiets-check!',
      desc: 'De wind staat vol in de rug en een vriendelijke fietsenmaker pompt je banden gratis op.',
      money: 150,
      co2: 0.25,
      days: 1,
      fun: 15,
      when: r => r.transport && r.transport.id === 'fiets'
    },
    {
      id: 'gc_winter_magic',
      icon: '❄️',
      title: 'Magisch Droomweer!',
      desc: 'Verse poedersneeuw of een kraakheldere sterrenhemel — de mooiste vakantiedag van het jaar!',
      money: 0,
      co2: 0,
      days: 0.5,
      fun: 20,
      when: r => r.destination && ['alpen', 'ijsland', 'noorwegen'].includes(r.destination.id)
    }
  ],

  /* Custom geïllustreerde SVG Memes (100% offline/firewall-proof!) */
  getMemeForResult(summary) {
    const { valid, rank, budget, earths, days, transportId, missionDone } = summary;

    if (earths <= 0) {
      return {
        title: 'Kerosine-Koning(in) 🛢️',
        subtitle: 'Je hebt meer aardes verbruikt dan we hebben. Zelfs Mars belt om te zeggen dat het vol is.',
        bg: '#1A1D23',
        accent: '#ED1A3B',
        topText: 'MIJN CO₂-VOETAFDRUK:',
        bottomText: 'JA. GEWOON ALLES.',
        emoji: '🔥🌍💨'
      };
    }
    if (budget < 0) {
      return {
        title: 'Blut op Schiphol 💸',
        subtitle: 'Je staat in het rood! Hopelijk kun je afwassen bij het vliegveld om thuis te komen.',
        bg: '#1E2430',
        accent: '#ED1A3B',
        topText: 'BANKREKENING NA VAKANTIE:',
        bottomText: 'TIKKIE VOOR DE TERUGREIS?',
        emoji: '😭💳📉'
      };
    }
    if (days <= 0) {
      return {
        title: 'Te Laat voor College ⏰',
        subtitle: 'De Dooms Clock staat op nul! Je vakantie is voorbij voordat je goed en wel op het strand lag.',
        bg: '#1C2536',
        accent: '#EA580C',
        topText: 'DOCENT: WAAR BEN JE?',
        bottomText: 'IK ZIT NOG IN DE TREIN...',
        emoji: '⏳🚆😅'
      };
    }
    if (transportId === 'trein' && summary.destRegion === 'WORLD') {
      return {
        title: 'De Legendarische Trein-Nomade 🚆',
        subtitle: 'Buiten Europa gereisd zonder vliegtuig en tóch overleefd! Respect voor je geduld en lage uitstoot.',
        bg: '#0E3A2F',
        accent: '#00A66C',
        topText: 'ANDERE STUDENTEN: VLIEGEN',
        bottomText: 'IK: OVERLAND, ZONDER VLIEGTUIG',
        emoji: '🚆🌍😎'
      };
    }
    if (rank === 'S') {
      return {
        title: missionDone ? 'Certified Eco-Legend 🏆' : 'Stonks! Planeet & Budget Gered 📈',
        subtitle: 'Topscore! Duurzaam, slim met geld én een onvergetelijke reis. MBO College Airport is trots!',
        bg: '#0B3B2C',
        accent: '#00A66C',
        topText: 'GELD OVER + AARDE GERED:',
        bottomText: 'PURE STONKS 📈🌍',
        emoji: '🏆🌱✨'
      };
    }
    if (rank === 'A') {
      return {
        title: 'Slimme Wereldreiziger 🧭',
        subtitle: 'Sterke balans tussen plezier, kosten en klimaat. Nog één slimme zet voor Rang S!',
        bg: '#0B2F52',
        accent: '#0066B3',
        topText: 'VAKANTIE GEPLAND ALS EEN PRO:',
        bottomText: 'CHILLEN ZONDER SCHULDGEVOEL',
        emoji: '🕶️✈️🌿'
      };
    }
    return {
      title: 'Overleefd… Net Aan! 😅',
      subtitle: 'Je bent veilig teruggekeerd, maar met een paar slimmere keuzes scoor je nog veel hoger!',
      bg: '#2A2520',
      accent: '#E59400',
      topText: 'WAS HET DUURZAAM?',
      bottomText: 'WE PRATEN ER NIET OVER...',
      emoji: '😬🧳🌤️'
    };
  }
};

/* =========================================================
   KLIMAATQUIZ — per reis worden 2 vragen getrokken (liefst passend bij jouw reis).
   answer = index van het juiste antwoord (opties worden in de game geschud).
   tags = optionele labels (flight, train, car, bike, world, europe, near, stay, city, nature)
   ========================================================= */
window.GAME_DATA.quiz = [
  {
    q: 'Welk vervoermiddel stoot per persoon per kilometer het minst CO₂ uit (naast fietsen en lopen)?',
    options: ['De trein', 'Alleen in een benzineauto', 'Het vliegtuig'],
    answer: 0,
    tags: ['train', 'europe', 'near'],
    explain: 'Een elektrische trein in Europa stoot per km tot wel 80–90% minder CO₂ uit dan een vliegtuig.'
  },
  {
    q: 'Waarom is een vlucht mét tussenstop vaak slechter voor het klimaat dan een directe vlucht?',
    options: ['Extra opstijgen en landen kost heel veel brandstof', 'Het vliegtuig vliegt dan hoger', 'Er zitten meer passagiers in'],
    answer: 0,
    tags: ['flight', 'world'],
    explain: 'Opstijgen is het meest brandstofslurpende deel van een vlucht. Twee keer opstijgen = extra uitstoot.'
  },
  {
    q: 'Wat betekent het Green Key-keurmerk bij een hotel?',
    options: ['Het hotel werkt aantoonbaar duurzaam (energie, water, afval)', 'Je krijgt een groene sleutelkaart', 'Het hotel ligt midden in een park'],
    answer: 0,
    tags: ['stay'],
    explain: 'Green Key is een internationaal keurmerk voor duurzame accommodaties. Daarom stoot het Luxe Eco-Hotel in de game weinig CO₂ uit.'
  },
  {
    q: 'Waarom helpt een homestay of lokale gids de bestemming?',
    options: ['Het geld blijft in de lokale economie', 'Het is altijd gratis', 'Je hoeft dan geen taal te spreken'],
    answer: 0,
    tags: ['stay', 'world'],
    explain: 'Bij grote ketens verdwijnt veel geld naar het buitenland. Bij lokale ondernemers profiteren de bewoners zelf.'
  },
  {
    q: 'Hoeveel procent van de wereldwijde CO₂-uitstoot komt ongeveer van de luchtvaart?',
    options: ['Ongeveer 2,5%', 'Ongeveer 25%', 'Ongeveer 50%'],
    answer: 0,
    tags: ['flight'],
    explain: 'Zo’n 2,5% van de CO₂ — maar door condensstrepen en andere effecten is de totale klimaatimpact van vliegen nog groter.'
  },
  {
    q: 'Wat is “overtoerisme”?',
    options: ['Zóveel toeristen op één plek dat bewoners en natuur er last van krijgen', 'Toeristen die langer blijven dan gepland', 'Reizen buiten het hoogseizoen'],
    answer: 0,
    tags: ['city', 'europe'],
    explain: 'Denk aan Amsterdam, Venetië of Barcelona: drukte, hoge huren en vervuiling. Buiten het seizoen reizen helpt juist!'
  },
  {
    q: 'Wat is beter voor het klimaat?',
    options: ['Uitstoot vermijden (bijv. trein i.p.v. vliegen)', 'Uitstoot compenseren door bomen te laten planten', 'Ze zijn precies even goed'],
    answer: 0,
    tags: ['flight', 'train'],
    explain: 'Compenseren is beter dan niets, maar een boom doet er jaren over om CO₂ op te nemen. Vermijden werkt direct.'
  },
  {
    q: 'Welke kleine keuze bespaart op reis het meeste plastic afval?',
    options: ['Een navulbare waterfles meenemen', 'Elke dag een nieuw flesje water kopen', 'Overal een rietje bij vragen'],
    answer: 0,
    tags: ['nature', 'world'],
    explain: 'Een reiziger gebruikt al snel 2 flesjes per dag. In 2 weken scheelt een navulbare fles zo’n 28 plastic flessen!'
  },
  {
    q: 'Wat is een groot voordeel van de nachttrein?',
    options: ['Je reist én slaapt tegelijk: dat scheelt een hotelnacht en tijd', 'Hij is altijd sneller dan vliegen', 'Je mag geen bagage meenemen'],
    answer: 0,
    tags: ['train', 'europe'],
    explain: 'Slapend reizen = geen verloren vakantiedag én geen hotelkosten. Nachttreinen rijden o.a. naar Berlijn, Wenen en Praag.'
  },
  {
    q: 'Wat veroorzaakt bij een verre vakantie meestal de meeste CO₂-uitstoot?',
    options: ['De vliegreis heen en terug', 'Het eten op de bestemming', 'De souvenirs'],
    answer: 0,
    tags: ['flight', 'world'],
    explain: 'Bij verre reizen is de vlucht vaak meer dan 75% van de totale uitstoot van je vakantie.'
  },
  {
    q: 'Waar staat SAF voor in de luchtvaart?',
    options: ['Sustainable Aviation Fuel (duurzame vliegtuigbrandstof)', 'Super Airline Flight', 'Safety Airport Fee'],
    answer: 0,
    tags: ['flight'],
    explain: 'SAF wordt gemaakt uit o.a. gebruikt frituurvet of restafval en stoot over de hele keten tot 80% minder CO₂ uit dan gewone kerosine.'
  },
  {
    q: 'Waarom is lichter inpakken (alleen handbagage) slimmer bij een vliegreis?',
    options: ['Minder gewicht betekent minder kerosineverbruik én lagere uitstoot', 'Je vliegt dan sneller door de wolken', 'Koffers worden niet meegewogen'],
    answer: 0,
    tags: ['flight'],
    explain: 'Elke kilo bagage kost extra brandstof. Als alle passagiers 5 kg lichter pakken, scheelt dat per vlucht honderden kilo’s CO₂.'
  },
  {
    q: 'Tot welke afstand vanaf Amsterdam is de trein bijna altijd het slimste alternatief voor vliegen?',
    options: ['Tot ongeveer 700–800 km (zoals Londen, Parijs en Berlijn)', 'Alleen binnen 50 km', 'Alleen boven 5.000 km'],
    answer: 0,
    tags: ['train', 'near', 'europe'],
    explain: 'Inclusief inchecken en vervoer naar de luchthaven ben je met de Eurostar naar Londen of Parijs vaak net zo snel én 90% groener.'
  },
  {
    q: 'Waarom zorgt een volle deelauto (4 personen) voor veel minder uitstoot per persoon?',
    options: ['Je deelt dezelfde uitstoot door 4 reizigers', 'Een volle auto rijdt automatisch op stroom', 'Je betaalt geen tol'],
    answer: 0,
    tags: ['car', 'near'],
    explain: 'In je eentje autorijden is relatief vervuilend, maar samen rijden (carpoolen/deelauto) verlaagt de CO₂ per persoon drastisch.'
  },
  {
    q: 'Wat wordt bedoeld met “schouderseizoen” in de reisbranche?',
    options: ['De rustigere maanden net vóór of ná het hoogseizoen (bijv. mei of september)', 'Alleen vakanties in de winter', 'Reizen met een rugzak op je schouders'],
    answer: 0,
    tags: ['city', 'europe'],
    explain: 'Reizen in het schouderseizoen is goedkoper, aangenamer qua temperatuur en spreidt toeristen beter over het jaar.'
  },
  {
    q: 'Waarom zijn condensstrepen (contrails) van vliegtuigen een probleem voor het klimaat?',
    options: ['Ze houden warmte in de atmosfeer vast als een soort deken', 'Ze veroorzaken regenbuien boven steden', 'Ze maken vliegtuigen zwaarder'],
    answer: 0,
    tags: ['flight'],
    explain: 'Condensstrepen kunnen uitgroeien tot sluierbewolking die warmte vasthoudt. Luchtvaartmaatschappijen testen nu routes om ze te vermijden.'
  },
  {
    q: 'Welke maaltijdkeuze op bestemming verlaagt je voetafdruk het meest?',
    options: ['Lokaal en vaker plantaardig/vegetarisch eten', 'Elke dag ingevlogen biefstuk bij een all-inclusive buffet', 'Alleen snacks uit plastic verpakkingen'],
    answer: 0,
    tags: ['stay', 'world'],
    explain: 'Lokaal eten scheelt voedselkilometers, steunt boeren ter plekke en voorkomt de enorme voedselverspilling van grote buffetten.'
  },
  {
    q: 'Hoeveel CO₂ mag één wereldburger per jaar ongeveer uitstoten om klimaatdoelen te halen?',
    options: ['Rond de 2 tot 2,5 ton CO₂ (voor wonen, eten én reizen samen)', 'Ongeveer 50 ton CO₂', 'Onbeperkt, zolang je recycleert'],
    answer: 0,
    tags: ['world', 'flight'],
    explain: 'Eén verre retourvlucht kan al goed zijn voor bijna een heel jaarbudget! Daarom telt vervoer zo zwaar in deze game.'
  },
  {
    q: 'Waarom is “slow travel” (langer op één plek blijven) duurzamer dan stedentrips hoppen?',
    options: ['Je maakt minder vervuilende verplaatsingen en beleeft de plek intenser', 'Slow travel betekent alleen lopend reizen', 'Hotels zijn dan verplicht gratis'],
    answer: 0,
    tags: ['europe', 'world', 'nature'],
    explain: 'Liever één keer 2 weken op reis dan 4 keer per jaar een kort weekendje vliegen: dat scheelt enorm veel uitstoot.'
  },
  {
    q: 'Wat is het voordeel van elektrisch aangedreven hogesnelheidstreinen zoals de Eurostar?',
    options: ['Ze rijden op groene stroom en direct van stadscentrum naar stadscentrum', 'Ze gebruiken kerosine maar vliegen lager', 'Ze hebben geen rails nodig'],
    answer: 0,
    tags: ['train', 'near', 'europe'],
    explain: 'De treinen van NS en Eurostar rijden grotendeels op hernieuwbare elektriciteit en besparen ook nog eens luchthaventransfers.'
  },
  {
    q: 'Waarom gebruiken veel duurzame hotels een sleutelkaart-schakelaar bij de deur?',
    options: ['Zodat licht en airco automatisch uitgaan als je de kamer verlaat', 'Om de deur extra op slot te doen', 'Om de wifi aan te zetten'],
    answer: 0,
    tags: ['stay'],
    explain: 'Airco en verwarming zijn grote energievreters in hotels. Automatisch uitschakelen voorkomt verspilling als gasten weg zijn.'
  },
  {
    q: 'Wat is een goed duurzaam advies aan een klant die per se naar de sneeuw wil?',
    options: ['Kies de nachttrein/skitrein naar Oostenrijk i.p.v. vliegen of alleen rijden', 'Boek drie korte skivluchten in één maand', 'Vlieg met twee overstappen'],
    answer: 0,
    tags: ['nature', 'train', 'europe'],
    explain: 'De Nightjet en wintersporttreinen rijden direct naar Tirol — je slaapt onderweg en bespaart flink CO₂.'
  },
  {
    q: 'Wat doet een cruiseschip meestal met de CO₂-uitstoot van een vakantie?',
    options: ['Een groot cruiseschip stoot per persoon vaak zelfs méér uit dan vliegen + hotel', 'Een cruiseschip is altijd CO₂-neutraal', 'Cruiseschepen varen op wind'],
    answer: 0,
    tags: ['world', 'nature'],
    explain: 'Grote cruiseschepen zijn varende steden die veel stookolie verbruiken. Kleinschalige veerboten of treinen zijn veel zuiniger.'
  },
  {
    q: 'Hoe kun je als reiziger de natuur op bestemming het best beschermen?',
    options: ['Blijf op de paden, neem afval mee en verstoor geen wilde dieren', 'Voer wilde dieren voor een leuke foto', 'Neem koraal of schelpen mee als souvenir'],
    answer: 0,
    tags: ['nature', 'bike'],
    explain: 'Leave No Trace: kwetsbare natuur (zoals duinen op Texel, koraal op Bali of nationale parken) herstelt heel langzaam van schade.'
  },
  {
    q: 'Waarom kost een vliegticket soms minder dan een treinticket, terwijl vliegen meer vervuilt?',
    options: ['Op kerosine zit geen accijns en op internationale vliegtickets geen btw', 'Treinen gebruiken veel meer brandstof', 'Vliegtuigen hebben geen personeel nodig'],
    answer: 0,
    tags: ['flight', 'train'],
    explain: 'Door internationale verdragen is vliegtuigbrandstof vrijgesteld van belasting, terwijl spoorbedrijven stroom en spoorgebruik wel betalen.'
  },
  {
    q: 'Wat is een slimme tip van een reisadviseur tegen een jetlag én voor duurzaamheid bij verre reizen?',
    options: ['Kies een directe vlucht en blijf langer op één bestemming', 'Vlieg met drie tussenstops voor een weekendje weg', 'Boek elk nacht een ander vliegtuig'],
    answer: 0,
    tags: ['flight', 'world'],
    explain: 'Minder overstappen betekent minder uitstoot én uitgeruster aankomen. Langer blijven haalt bovendien meer waarde uit je reis.'
  }
];

window.GAME_DATA.quizConfig = {
  perRun: 2,          // aantal vragen per reis
  seconds: 12,        // bedenktijd per vraag
  fastSeconds: 4,     // binnen deze tijd = snelheidsbonus
  rewardMoney: 100,
  rewardFun: 8,
  fastBonusFun: 4
};

/* =========================================================
   BADGES / ACHIEVEMENTS — worden per browser opgeslagen (localStorage).
   check(s) krijgt de eindsamenvatting van een reis.
   ========================================================= */
window.GAME_DATA.achievements = [
  { id: 'train_lover', emoji: '🚆', title: 'Spoorvreter', desc: 'Reis met de trein naar je bestemming.', check: s => s.transportId === 'trein' },
  { id: 'pedal_power', emoji: '🚲', title: 'Pedal Power', desc: 'Fiets naar je bestemming.', check: s => s.transportId === 'fiets' },
  { id: 'night_owl', emoji: '🌙', title: 'Spoor-Slimmerik', desc: 'Reis met een nachttrein, skitrein of Eurostar.', check: s => s.transportId === 'trein' && /nacht|nightjet|eurostar|skitrein/i.test(s.transport || '') },
  { id: 'globetrotter', emoji: '🌏', title: 'Globetrotter', desc: 'Maak een geldige reis buiten Europa.', check: s => s.valid && s.destRegion === 'WORLD' },
  { id: 'explorer_5', emoji: '🗺️', title: 'Wereldverkenner', desc: 'Bezoek 5 verschillende bestemmingen (geldige reizen).', check: s => (s.visitedCount || 0) >= 5 },
  { id: 'dog_friend', emoji: '🐶', title: 'Beste Maatje', desc: 'Neem je hondje mee op reis.', check: s => s.dogWithMe },
  { id: 'gambler', emoji: '🎲', title: 'Durfal', desc: 'Druk op de RED Button.', check: s => s.redType && s.redType !== 'skip' },
  { id: 'jackpot', emoji: '🏆', title: 'Jackpot!', desc: 'Win de jackpot met de RED Button.', check: s => s.redType === 'win' },
  { id: 'robbed', emoji: '🦹', title: 'Beroofd…', desc: 'Word beroofd door de “gratis” gids. Auw.', check: s => s.redType === 'lose' },
  { id: 'budget_boss', emoji: '💶', title: 'Budget Boss', desc: 'Eindig een geldige reis met ≥ €2.000 over.', check: s => s.valid && s.budget >= 2000 },
  { id: 'planet_saver', emoji: '🌍', title: 'Planet Saver', desc: 'Eindig met ≥ 3,0 aardes over.', check: s => s.earths >= 3.0 },
  { id: 'quiz_master', emoji: '🧠', title: 'Quizmaster', desc: 'Beantwoord alle quizvragen goed.', check: s => s.quizTotal > 0 && s.quizCorrect === s.quizTotal },
  { id: 'speedy', emoji: '⚡', title: 'Snelle Denker', desc: 'Geef binnen 4 seconden een goed quizantwoord.', check: s => s.quizFast > 0 },
  { id: 'mission_done', emoji: '🎯', title: 'Missie Geslaagd', desc: 'Haal een missiekaart (niet Vrij Spel).', check: s => s.valid && s.missionDone && s.missionId !== 'freeplay' },
  { id: 'desk_pro', emoji: '💼', title: 'Top-Reisadviseur', desc: 'Voltooi een Balie-opdracht voor een klant.', check: s => s.valid && s.missionDone && s.isClientMission },
  { id: 'rank_s', emoji: '👑', title: 'Legende', desc: 'Haal rang S.', check: s => s.rank === 'S' },
  { id: 'game_over', emoji: '💀', title: 'Lesje Geleerd', desc: 'Ga een keer Game Over. Hoort erbij!', check: s => !s.valid }
];

/* Korte sfeerteksten tijdens de reis-cutscene, per vervoermiddel */
window.GAME_DATA.travelFlavor = {
  fiets: ['Kuiten branden, planeet juicht! 🦵🌍', 'Tegenwind? Gratis training!', 'Nul uitstoot, 100% uitzicht.'],
  trein: ['Snacks, uitzicht en wifi 🚆', 'Even relaxen terwijl het landschap voorbij vliegt.', 'Groene kilometers maken!'],
  deelauto: ['Roadtrip-playlist aan! 🎶', 'Samen rijden = uitstoot delen.', 'Even tanken… of laden?'],
  vliegtuig_direct: ['Boarding completed ✈️', 'Turbulentie! Riemen vast…', 'Wolken onder je, CO₂ achter je.'],
  vliegtuig_stop: ['Overstappen in een megavliegveld 🛬', 'Extra landing = extra uitstoot…', 'Rennen naar je aansluiting!']
};
