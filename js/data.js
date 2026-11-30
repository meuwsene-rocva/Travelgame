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
    maxFunDisplay: 100
  },

  avatars: [
    { id: 'backpacker', emoji: '🎒', label: 'Backpacker' },
    { id: 'explorer', emoji: '🧭', label: 'Ontdekker' },
    { id: 'creator', emoji: '📸', label: 'Creator' },
    { id: 'eco', emoji: '🌱', label: 'Eco-Hero' },
    { id: 'vip', emoji: '🕶️', label: 'Citytripper' },
    { id: 'cyclist', emoji: '🚴', label: 'Avonturier' }
  ],

  /* 6 Bestemmingen met kaartcoördinaten (SVG viewBox 900x430), regio & exacte tabellen */
  destinations: [
    {
      id: 'texel',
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
    }
  ],

  /* Standaard Gamechangers (positief & negatief, aangevuld met custom kaarten uit Workshop) */
  defaultGamechangers: [
    {
      id: 'gc_strike',
      icon: '🚨',
      title: 'Vervoersstaking!',
      desc: 'Onverwachte staking onderweg! Je moet omboeken en verliest kostbare vakantietijd.',
      money: -250,
      co2: -0.25,
      days: -2,
      fun: -5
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
      fun: -5
    },
    {
      id: 'gc_luggage',
      icon: '🧳',
      title: 'Koffer Kwijt!',
      desc: 'Je bagage is per ongeluk op een ander continent geland. Je moet snel nieuwe kleding kopen.',
      money: -300,
      co2: -0.25,
      days: -1,
      fun: -5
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
        subtitle: '3 weken in de trein gezeten en tóch overleefd! Respect voor je geduld en lage uitstoot.',
        bg: '#0E3A2F',
        accent: '#00A66C',
        topText: 'ANDERE STUDENTEN: VLIEGEN',
        bottomText: 'IK: 21 DAGEN MET DE NS',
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
   KLIMAATQUIZ — per reis worden 2 willekeurige vragen getrokken.
   answer = index van het juiste antwoord (opties worden in de game geschud).
   ========================================================= */
window.GAME_DATA.quiz = [
  {
    q: 'Welk vervoermiddel stoot per persoon per kilometer het minst CO₂ uit (naast fietsen en lopen)?',
    options: ['De trein', 'Alleen in een benzineauto', 'Het vliegtuig'],
    answer: 0,
    explain: 'Een elektrische trein in Europa stoot per km tot wel 80–90% minder CO₂ uit dan een vliegtuig.'
  },
  {
    q: 'Waarom is een vlucht mét tussenstop vaak slechter voor het klimaat dan een directe vlucht?',
    options: ['Extra opstijgen en landen kost heel veel brandstof', 'Het vliegtuig vliegt dan hoger', 'Er zitten meer passagiers in'],
    answer: 0,
    explain: 'Opstijgen is het meest brandstofslurpende deel van een vlucht. Twee keer opstijgen = extra uitstoot.'
  },
  {
    q: 'Wat betekent het Green Key-keurmerk bij een hotel?',
    options: ['Het hotel werkt aantoonbaar duurzaam (energie, water, afval)', 'Je krijgt een groene sleutelkaart', 'Het hotel ligt midden in een park'],
    answer: 0,
    explain: 'Green Key is een internationaal keurmerk voor duurzame accommodaties. Daarom stoot het Luxe Eco-Hotel in de game weinig CO₂ uit.'
  },
  {
    q: 'Waarom helpt een homestay of lokale gids de bestemming?',
    options: ['Het geld blijft in de lokale economie', 'Het is altijd gratis', 'Je hoeft dan geen taal te spreken'],
    answer: 0,
    explain: 'Bij grote ketens verdwijnt veel geld naar het buitenland. Bij lokale ondernemers profiteren de bewoners zelf.'
  },
  {
    q: 'Hoeveel procent van de wereldwijde CO₂-uitstoot komt ongeveer van de luchtvaart?',
    options: ['Ongeveer 2,5%', 'Ongeveer 25%', 'Ongeveer 50%'],
    answer: 0,
    explain: 'Zo’n 2,5% van de CO₂ — maar door condensstrepen en andere effecten is de totale klimaatimpact van vliegen nog groter.'
  },
  {
    q: 'Wat is “overtoerisme”?',
    options: ['Zóveel toeristen op één plek dat bewoners en natuur er last van krijgen', 'Toeristen die langer blijven dan gepland', 'Reizen buiten het hoogseizoen'],
    answer: 0,
    explain: 'Denk aan Amsterdam, Venetië of Barcelona: drukte, hoge huren en vervuiling. Buiten het seizoen reizen helpt juist!'
  },
  {
    q: 'Wat is beter voor het klimaat?',
    options: ['Uitstoot vermijden (bijv. trein i.p.v. vliegen)', 'Uitstoot compenseren door bomen te laten planten', 'Ze zijn precies even goed'],
    answer: 0,
    explain: 'Compenseren is beter dan niets, maar een boom doet er jaren over om CO₂ op te nemen. Vermijden werkt direct.'
  },
  {
    q: 'Welke kleine keuze bespaart op reis het meeste plastic afval?',
    options: ['Een navulbare waterfles meenemen', 'Elke dag een nieuw flesje water kopen', 'Overal een rietje bij vragen'],
    answer: 0,
    explain: 'Een reiziger gebruikt al snel 2 flesjes per dag. In 2 weken scheelt een navulbare fles zo’n 28 plastic flessen!'
  },
  {
    q: 'Wat is een groot voordeel van de nachttrein?',
    options: ['Je reist én slaapt tegelijk: dat scheelt een hotelnacht en tijd', 'Hij is altijd sneller dan vliegen', 'Je mag geen bagage meenemen'],
    answer: 0,
    explain: 'Slapend reizen = geen verloren vakantiedag én geen hotelkosten. Nachttreinen rijden o.a. naar Berlijn, Wenen en Praag.'
  },
  {
    q: 'Wat veroorzaakt bij een verre vakantie meestal de meeste CO₂-uitstoot?',
    options: ['De vliegreis heen en terug', 'Het eten op de bestemming', 'De souvenirs'],
    answer: 0,
    explain: 'Bij verre reizen is de vlucht vaak meer dan 75% van de totale uitstoot van je vakantie.'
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
  { id: 'globetrotter', emoji: '🌏', title: 'Globetrotter', desc: 'Maak een geldige reis buiten Europa.', check: s => s.valid && s.destRegion === 'WORLD' },
  { id: 'dog_friend', emoji: '🐶', title: 'Beste Maatje', desc: 'Neem je hondje mee op reis.', check: s => s.dogWithMe },
  { id: 'gambler', emoji: '🎲', title: 'Durfal', desc: 'Druk op de RED Button.', check: s => s.redType && s.redType !== 'skip' },
  { id: 'jackpot', emoji: '🏆', title: 'Jackpot!', desc: 'Win de jackpot met de RED Button.', check: s => s.redType === 'win' },
  { id: 'robbed', emoji: '🦹', title: 'Beroofd…', desc: 'Word beroofd door de “gratis” gids. Auw.', check: s => s.redType === 'lose' },
  { id: 'budget_boss', emoji: '💶', title: 'Budget Boss', desc: 'Eindig een geldige reis met ≥ €2.000 over.', check: s => s.valid && s.budget >= 2000 },
  { id: 'planet_saver', emoji: '🌍', title: 'Planet Saver', desc: 'Eindig met ≥ 3,0 aardes over.', check: s => s.earths >= 3.0 },
  { id: 'quiz_master', emoji: '🧠', title: 'Quizmaster', desc: 'Beantwoord alle quizvragen goed.', check: s => s.quizTotal > 0 && s.quizCorrect === s.quizTotal },
  { id: 'speedy', emoji: '⚡', title: 'Snelle Denker', desc: 'Geef binnen 4 seconden een goed quizantwoord.', check: s => s.quizFast > 0 },
  { id: 'mission_done', emoji: '🎯', title: 'Missie Geslaagd', desc: 'Haal een missiekaart (niet Vrij Spel).', check: s => s.valid && s.missionDone && s.missionId !== 'freeplay' },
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
