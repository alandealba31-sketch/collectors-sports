// English MEW checklist. Keep the expansion number distinct from the print run.
(() => {
  const names = `Bulbasaur Ivysaur Venusaur_ex Charmander Charmeleon Charizard_ex Squirtle Wartortle Blastoise_ex Caterpie Metapod Butterfree Weedle Kakuna Beedrill Pidgey Pidgeotto Pidgeot Rattata Raticate Spearow Fearow Ekans Arbok_ex Pikachu Raichu Sandshrew Sandslash Nidoran♀ Nidorina Nidoqueen Nidoran♂ Nidorino Nidoking Clefairy Clefable Vulpix Ninetales_ex Jigglypuff Wigglytuff_ex Zubat Golbat Oddish Gloom Vileplume Paras Parasect Venonat Venomoth Diglett Dugtrio Meowth Persian Psyduck Golduck Mankey Primeape Growlithe Arcanine Poliwag Poliwhirl Poliwrath Abra Kadabra Alakazam_ex Machop Machoke Machamp Bellsprout Weepinbell Victreebel Tentacool Tentacruel Geodude Graveler Golem_ex Ponyta Rapidash Slowpoke Slowbro Magnemite Magneton Farfetch’d Doduo Dodrio Seel Dewgong Grimer Muk Shellder Cloyster Gastly Haunter Gengar Onix Drowzee Hypno Krabby Kingler Voltorb Electrode Exeggcute Exeggutor Cubone Marowak Hitmonlee Hitmonchan Lickitung Koffing Weezing Rhyhorn Rhydon Chansey Tangela Kangaskhan_ex Horsea Seadra Goldeen Seaking Staryu Starmie Mr._Mime Scyther Jynx_ex Electabuzz Magmar Pinsir Tauros Magikarp Gyarados Lapras Ditto Eevee Vaporeon Jolteon Flareon Porygon Omanyte Omastar Kabuto Kabutops Aerodactyl Snorlax Articuno Zapdos_ex Moltres Dratini Dragonair Dragonite Mewtwo Mew_ex
  Antique_Dome_Fossil Antique_Helix_Fossil Antique_Old_Amber Big_Air_Balloon Bill’s_Transfer Cycling_Road Daisy’s_Help Energy_Sticker Erika’s_Invitation Giovanni’s_Charisma Grabber Leftovers Protective_Goggles Rigid_Band
  Bulbasaur Ivysaur Charmander Charmeleon Squirtle Wartortle Caterpie Pikachu Nidoking Psyduck Poliwhirl Machoke Tangela Mr._Mime Omanyte Dragonair
  Venusaur_ex Charizard_ex Blastoise_ex Arbok_ex Ninetales_ex Wigglytuff_ex Alakazam_ex Golem_ex Kangaskhan_ex Jynx_ex Zapdos_ex Mew_ex Bill’s_Transfer Daisy’s_Help Erika’s_Invitation Giovanni’s_Charisma
  Venusaur_ex Charizard_ex Blastoise_ex Alakazam_ex Zapdos_ex Erika’s_Invitation Giovanni’s_Charisma Mew_ex Switch Basic_Psychic_Energy`.split(/\s+/);
  const id = 'pokemon-mew-en';
  const catalog = window.CS_CATALOG;
  catalog.collections.push({id, sport:'Pokémon', manufacturer:'Pokémon', year:'2023',
    name:'Scarlet & Violet — 151 (EN)', shortName:'Pokémon 151 · EN', baseCount:165,
    coverage:'base-complete', sourceUrl:'https://tcg.pokemon.com/en-us/expansions/151/'});
  catalog.checklists[id] = names.map((name,i) => [
    String(i+1).padStart(3,'0'), name.replaceAll('_',' '), 'MEW', false,
    i<165?'Base':i<181?'Illustration Rare':i<197?'Ultra Rare':i<204?'Special Illustration Rare':'Hyper Rare',
    'base','',id+'-'+(i+1)
  ]);
})();
// MEW fronts by English checklist number.
(() => {
  const root=window.CS_IMAGE_CATALOG ||= {};
  const cards=root.cards ||= {};
  const sources={
  "14": "https://images.pokemontcg.io/sv3pt5/14_hires.png",
  "15": "https://images.pokemontcg.io/sv3pt5/15_hires.png",
  "18": "https://images.pokemontcg.io/sv3pt5/18_hires.png",
  "20": "https://assets.tcgdex.net/en/sv/sv03.5/020/low.webp",
  "22": "https://images.pokemontcg.io/sv3pt5/22_hires.png",
  "26": "https://images.pokemontcg.io/sv3pt5/26_hires.png",
  "27": "https://images.pokemontcg.io/sv3pt5/27_hires.png",
  "28": "https://images.pokemontcg.io/sv3pt5/28_hires.png",
  "30": "https://images.pokemontcg.io/sv3pt5/30_hires.png",
  "31": "https://assets.tcgdex.net/en/sv/sv03.5/031/low.webp",
  "33": "https://images.pokemontcg.io/sv3pt5/33_hires.png",
  "35": "https://images.pokemontcg.io/sv3pt5/35_hires.png",
  "36": "https://images.pokemontcg.io/sv3pt5/36_hires.png",
  "37": "https://images.pokemontcg.io/sv3pt5/37_hires.png",
  "38": "https://assets.tcgdex.net/en/sv/sv03.5/038/high.webp",
  "42": "https://images.pokemontcg.io/sv3pt5/42_hires.png",
  "43": "https://images.pokemontcg.io/sv3pt5/43_hires.png",
  "44": "https://images.pokemontcg.io/sv3pt5/44_hires.png",
  "47": "https://images.pokemontcg.io/sv3pt5/47_hires.png",
  "48": "https://images.pokemontcg.io/sv3pt5/48_hires.png",
  "55": "https://images.pokemontcg.io/sv3pt5/55_hires.png",
  "57": "https://images.pokemontcg.io/sv3pt5/57_hires.png",
  "58": "https://images.pokemontcg.io/sv3pt5/58_hires.png",
  "60": "https://images.pokemontcg.io/sv3pt5/60_hires.png",
  "62": "https://images.pokemontcg.io/sv3pt5/62_hires.png",
  "66": "https://images.pokemontcg.io/sv3pt5/66_hires.png",
  "67": "https://assets.tcgdex.net/en/sv/sv03.5/067/low.webp",
  "72": "https://images.pokemontcg.io/sv3pt5/72_hires.png",
  "75": "https://images.pokemontcg.io/sv3pt5/75_hires.png",
  "76": "https://images.pokemontcg.io/sv3pt5/76_hires.png",
  "77": "https://images.pokemontcg.io/sv3pt5/77_hires.png",
  "78": "https://images.pokemontcg.io/sv3pt5/78_hires.png",
  "79": "https://assets.tcgdex.net/en/sv/sv03.5/079/high.webp",
  "80": "https://images.pokemontcg.io/sv3pt5/80_hires.png",
  "83": "https://assets.tcgdex.net/en/sv/sv03.5/083/high.webp",
  "84": "https://images.pokemontcg.io/sv3pt5/84_hires.png",
  "87": "https://assets.tcgdex.net/en/sv/sv03.5/087/low.webp",
  "88": "https://images.pokemontcg.io/sv3pt5/88_hires.png",
  "89": "https://images.pokemontcg.io/sv3pt5/89_hires.png",
  "90": "https://images.pokemontcg.io/sv3pt5/90_hires.png",
  "91": "https://images.pokemontcg.io/sv3pt5/91_hires.png",
  "92": "https://images.pokemontcg.io/sv3pt5/92_hires.png",
  "96": "https://images.pokemontcg.io/sv3pt5/96_hires.png",
  "97": "https://images.pokemontcg.io/sv3pt5/97_hires.png",
  "98": "https://images.pokemontcg.io/sv3pt5/98_hires.png",
  "99": "https://images.pokemontcg.io/sv3pt5/99_hires.png",
  "100": "https://images.pokemontcg.io/sv3pt5/100_hires.png",
  "101": "https://images.pokemontcg.io/sv3pt5/101_hires.png",
  "102": "https://images.pokemontcg.io/sv3pt5/102_hires.png",
  "103": "https://images.pokemontcg.io/sv3pt5/103_hires.png",
  "106": "https://assets.tcgdex.net/en/sv/sv03.5/106/low.webp",
  "107": "https://images.pokemontcg.io/sv3pt5/107_hires.png",
  "108": "https://images.pokemontcg.io/sv3pt5/108_hires.png",
  "109": "https://images.pokemontcg.io/sv3pt5/109_hires.png",
  "110": "https://images.pokemontcg.io/sv3pt5/110_hires.png",
  "111": "https://images.pokemontcg.io/sv3pt5/111_hires.png",
  "114": "https://images.pokemontcg.io/sv3pt5/114_hires.png",
  "115": "https://images.pokemontcg.io/sv3pt5/115_hires.png",
  "117": "https://images.pokemontcg.io/sv3pt5/117_hires.png",
  "119": "https://images.pokemontcg.io/sv3pt5/119_hires.png",
  "120": "https://images.pokemontcg.io/sv3pt5/120_hires.png",
  "121": "https://images.pokemontcg.io/sv3pt5/121_hires.png",
  "122": "https://images.pokemontcg.io/sv3pt5/122_hires.png",
  "123": "https://images.pokemontcg.io/sv3pt5/123_hires.png",
  "124": "https://images.pokemontcg.io/sv3pt5/124_hires.png",
  "125": "https://images.pokemontcg.io/sv3pt5/125_hires.png",
  "126": "https://images.pokemontcg.io/sv3pt5/126_hires.png",
  "127": "https://images.pokemontcg.io/sv3pt5/127_hires.png",
  "128": "https://images.pokemontcg.io/sv3pt5/128_hires.png",
  "133": "https://images.pokemontcg.io/sv3pt5/133_hires.png",
  "135": "https://assets.tcgdex.net/en/sv/sv03.5/135/low.webp",
  "142": "https://images.pokemontcg.io/sv3pt5/142_hires.png",
  "148": "https://images.pokemontcg.io/sv3pt5/148_hires.png",
  "152": "https://images.pokemontcg.io/sv3pt5/152_hires.png",
  "153": "https://images.pokemontcg.io/sv3pt5/153_hires.png",
  "154": "https://images.pokemontcg.io/sv3pt5/154_hires.png",
  "155": "https://images.pokemontcg.io/sv3pt5/155_hires.png",
  "156": "https://images.pokemontcg.io/sv3pt5/156_hires.png",
  "157": "https://images.pokemontcg.io/sv3pt5/157_hires.png",
  "158": "https://images.pokemontcg.io/sv3pt5/158_hires.png",
  "160": "https://images.pokemontcg.io/sv3pt5/160_hires.png",
  "161": "https://assets.tcgdex.net/en/sv/sv03.5/161/low.webp",
  "162": "https://images.pokemontcg.io/sv3pt5/162_hires.png",
  "163": "https://images.pokemontcg.io/sv3pt5/163_hires.png",
  "164": "https://images.pokemontcg.io/sv3pt5/164_hires.png",
  "165": "https://procardsmexico.com.mx/27665-large_default/rigid-band-uncommon.jpg",
  "169": "https://assets.tcgdex.net/en/sv/sv03.5/169/low.webp",
  "172": "https://images.pokemontcg.io/sv3pt5/172_hires.png",
  "174": "https://assets.tcgdex.net/en/sv/sv03.5/174/low.webp",
  "177": "https://images.pokemontcg.io/sv3pt5/177_hires.png",
  "178": "https://images.pokemontcg.io/sv3pt5/178_hires.png",
  "184": "https://images.pokemontcg.io/sv3pt5/184_hires.png",
  "187": "https://images.pokemontcg.io/sv3pt5/187_hires.png",
  "189": "https://images.pokemontcg.io/sv3pt5/189_hires.png",
  "190": "https://images.pokemontcg.io/sv3pt5/190_hires.png",
  "194": "https://images.pokemontcg.io/sv3pt5/194_hires.png",
  "197": "https://assets.tcgdex.net/en/sv/sv03.5/197/low.webp",
  "198": "https://assets.tcgdex.net/en/sv/sv03.5/198/low.webp",
  "203": "https://images.pokemontcg.io/sv3pt5/203_hires.png",
  "204": "https://static.wixstatic.com/media/d6578e_1aeb213d1efe426584196fdfe0ecc7f4~mv2.jpg/v1/fit/w_500%2Ch_500%2Cq_90/file.jpg"
};
  const id='pokemon-mew-en';
  for(const [number,player] of window.CS_CATALOG.checklists[id]){
    const n=Number(number);
    const url=sources[n]||'https://images.pokemontcg.io/sv3pt5/'+n+'.png';
    cards[id+'|'+number] ||= {front:url,kind:'exact',exactVerified:true,variant:'Base',
      label:player+' · MEW EN #'+number, source:'MEW EN', sourcePage:url};
  }
})();


// English Destined Rivals numbered checklist. Parallel finishes are tracked separately.
(() => {
  const id = 'pokemon-dri-en';
  const catalog = window.CS_CATALOG;
  if (catalog.collections.some(collection => collection.id === id)) return;
  const entries = [
    ["Ethan's Pinsir","Uncommon"],
    ["Yanma","Common"],
    ["Yanmega ex","Double Rare"],
    ["Pineco","Common"],
    ["Shroomish","Common"],
    ["Breloom","Common"],
    ["Cynthia's Roselia","Common"],
    ["Cynthia's Roserade","Rare"],
    ["Mow Rotom","Common"],
    ["Shaymin","Uncommon"],
    ["Dwebble","Common"],
    ["Crustle","Rare"],
    ["Fomantis","Common"],
    ["Lurantis","Uncommon"],
    ["Team Rocket's Blipbug","Common"],
    ["Applin","Common"],
    ["Dipplin","Common"],
    ["Hydrapple","Rare"],
    ["Team Rocket's Tarountula","Common"],
    ["Team Rocket's Spidops","Rare"],
    ["Smoliv","Common"],
    ["Dolliv","Common"],
    ["Arboliva ex","Double Rare"],
    ["Rellor","Common"],
    ["Rabsca ex","Double Rare"],
    ["Teal Mask Ogerpon","Uncommon"],
    ["Growlithe","Common"],
    ["Arcanine","Uncommon"],
    ["Ponyta","Common"],
    ["Rapidash","Uncommon"],
    ["Team Rocket's Moltres ex","Double Rare"],
    ["Ethan's Cyndaquil","Common"],
    ["Ethan's Quilava","Common"],
    ["Ethan's Typhlosion","Rare"],
    ["Ethan's Slugma","Common"],
    ["Ethan's Magcargo","Rare"],
    ["Team Rocket's Houndour","Common"],
    ["Team Rocket's Houndoom","Uncommon"],
    ["Ethan's Ho-Oh ex","Double Rare"],
    ["Torchic","Common"],
    ["Combusken","Common"],
    ["Blaziken","Rare"],
    ["Heat Rotom","Common"],
    ["Hearthflame Mask Ogerpon","Uncommon"],
    ["Misty's Psyduck","Uncommon"],
    ["Misty's Staryu","Common"],
    ["Misty's Starmie","Uncommon"],
    ["Misty's Magikarp","Common"],
    ["Misty's Gyarados","Rare"],
    ["Misty's Lapras","Common"],
    ["Team Rocket's Articuno","Rare"],
    ["Cynthia's Feebas","Common"],
    ["Cynthia's Milotic","Uncommon"],
    ["Clamperl","Common"],
    ["Huntail","Uncommon"],
    ["Gorebyss","Rare"],
    ["Buizel","Common"],
    ["Floatzel","Uncommon"],
    ["Snover","Common"],
    ["Abomasnow","Uncommon"],
    ["Wash Rotom","Common"],
    ["Arrokuda","Common"],
    ["Barraskewda","Uncommon"],
    ["Cetoddle","Common"],
    ["Cetitan ex","Double Rare"],
    ["Dondozo ex","Double Rare"],
    ["Wellspring Mask Ogerpon","Uncommon"],
    ["Electabuzz","Common"],
    ["Electivire ex","Double Rare"],
    ["Team Rocket's Zapdos","Rare"],
    ["Ethan's Pichu","Common"],
    ["Team Rocket's Mareep","Common"],
    ["Team Rocket's Flaaffy","Common"],
    ["Team Rocket's Ampharos","Uncommon"],
    ["Electrike","Common"],
    ["Manectric","Uncommon"],
    ["Rotom","Common"],
    ["Zeraora","Rare"],
    ["Team Rocket's Drowzee","Common"],
    ["Team Rocket's Hypno","Uncommon"],
    ["Team Rocket's Mewtwo ex","Double Rare"],
    ["Team Rocket's Wobbuffet","Rare"],
    ["Steven's Baltoy","Common"],
    ["Steven's Claydol","Uncommon"],
    ["Team Rocket's Chingling","Common"],
    ["Steven's Carbink","Common"],
    ["Team Rocket's Mimikyu","Uncommon"],
    ["Team Rocket's Dottler","Common"],
    ["Team Rocket's Orbeetle","Uncommon"],
    ["Mankey","Common"],
    ["Primeape","Common"],
    ["Annihilape","Rare"],
    ["Ethan's Sudowoodo","Common"],
    ["Team Rocket's Larvitar","Common"],
    ["Team Rocket's Pupitar","Common"],
    ["Team Rocket's Tyranitar","Rare"],
    ["Nosepass","Common"],
    ["Probopass","Uncommon"],
    ["Meditite","Common"],
    ["Medicham","Uncommon"],
    ["Regirock ex","Double Rare"],
    ["Cynthia's Gible","Common"],
    ["Cynthia's Gabite","Common"],
    ["Cynthia's Garchomp ex","Double Rare"],
    ["Hippopotas","Common"],
    ["Hippowdon","Uncommon"],
    ["Mudbray","Common"],
    ["Mudsdale","Uncommon"],
    ["Arven's Toedscool","Common"],
    ["Arven's Toedscruel","Uncommon"],
    ["Cornerstone Mask Ogerpon","Uncommon"],
    ["Team Rocket's Ekans","Common"],
    ["Team Rocket's Arbok","Uncommon"],
    ["Team Rocket's Nidoran♀","Common"],
    ["Team Rocket's Nidorina","Common"],
    ["Team Rocket's Nidoqueen","Uncommon"],
    ["Team Rocket's Nidoran♂","Common"],
    ["Team Rocket's Nidorino","Common"],
    ["Team Rocket's Nidoking ex","Double Rare"],
    ["Team Rocket's Zubat","Common"],
    ["Team Rocket's Golbat","Uncommon"],
    ["Team Rocket's Crobat ex","Double Rare"],
    ["Team Rocket's Grimer","Common"],
    ["Team Rocket's Muk","Uncommon"],
    ["Team Rocket's Koffing","Common"],
    ["Team Rocket's Weezing","Uncommon"],
    ["Team Rocket's Murkrow","Uncommon"],
    ["Team Rocket's Sneasel","Rare"],
    ["Cynthia's Spiritomb","Uncommon"],
    ["Marnie's Purrloin","Common"],
    ["Marnie's Liepard","Uncommon"],
    ["Marnie's Scraggy","Common"],
    ["Marnie's Scrafty","Uncommon"],
    ["Marnie's Impidimp","Common"],
    ["Marnie's Morgrem","Uncommon"],
    ["Marnie's Grimmsnarl ex","Double Rare"],
    ["Marnie's Morpeko","Common"],
    ["Arven's Maschiff","Common"],
    ["Arven's Mabosstiff ex","Double Rare"],
    ["Forretress","Uncommon"],
    ["Skarmory","Common"],
    ["Steven's Skarmory","Common"],
    ["Steven's Beldum","Common"],
    ["Steven's Metang","Uncommon"],
    ["Steven's Metagross ex","Double Rare"],
    ["Zamazenta","Rare"],
    ["Team Rocket's Rattata","Common"],
    ["Team Rocket's Raticate","Common"],
    ["Team Rocket's Meowth","Common"],
    ["Team Rocket's Persian ex","Double Rare"],
    ["Kangaskhan","Common"],
    ["Tauros","Common"],
    ["Team Rocket's Porygon","Common"],
    ["Team Rocket's Porygon2","Common"],
    ["Team Rocket's Porygon-Z","Uncommon"],
    ["Taillow","Common"],
    ["Swellow","Common"],
    ["Arven's Skwovet","Common"],
    ["Arven's Greedent","Rare"],
    ["Squawkabilly","Common"],
    ["Arven's Sandwich","Uncommon"],
    ["Cynthia's Power Weight","Uncommon"],
    ["Emcee's Hype","Common"],
    ["Energy Recycler","Uncommon"],
    ["Ethan's Adventure","Uncommon"],
    ["Granite Cave","Uncommon"],
    ["Judge","Uncommon"],
    ["Sacred Ash","Uncommon"],
    ["Spikemuth Gym","Uncommon"],
    ["Team Rocket's Archer","Uncommon"],
    ["Team Rocket's Ariana","Uncommon"],
    ["Team Rocket's Bother-Bot","Uncommon"],
    ["Team Rocket's Factory","Uncommon"],
    ["Team Rocket's Giovanni","Uncommon"],
    ["Team Rocket's Great Ball","Uncommon"],
    ["Team Rocket's Petrel","Uncommon"],
    ["Team Rocket's Proton","Uncommon"],
    ["Team Rocket's Transceiver","Uncommon"],
    ["Team Rocket's Venture Bomb","Uncommon"],
    ["Team Rocket's Watchtower","Uncommon"],
    ["TM Machine","Uncommon"],
    ["Team Rocket's Energy","Uncommon"],
    ["Yanma","Illustration Rare"],
    ["Cynthia's Roserade","Illustration Rare"],
    ["Shaymin","Illustration Rare"],
    ["Crustle","Illustration Rare"],
    ["Team Rocket's Spidops","Illustration Rare"],
    ["Hydrapple","Illustration Rare"],
    ["Rapidash","Illustration Rare"],
    ["Ethan's Typhlosion","Illustration Rare"],
    ["Team Rocket's Houndoom","Illustration Rare"],
    ["Blaziken","Illustration Rare"],
    ["Misty's Psyduck","Illustration Rare"],
    ["Misty's Lapras","Illustration Rare"],
    ["Clamperl","Illustration Rare"],
    ["Electrike","Illustration Rare"],
    ["Rotom","Illustration Rare"],
    ["Team Rocket's Orbeetle","Illustration Rare"],
    ["Team Rocket's Weezing","Illustration Rare"],
    ["Team Rocket's Murkrow","Illustration Rare"],
    ["Zamazenta","Illustration Rare"],
    ["Team Rocket's Raticate","Illustration Rare"],
    ["Team Rocket's Meowth","Illustration Rare"],
    ["Kangaskhan","Illustration Rare"],
    ["Arven's Greedent","Illustration Rare"],
    ["Yanmega ex","Ultra Rare"],
    ["Arboliva ex","Ultra Rare"],
    ["Team Rocket's Moltres ex","Ultra Rare"],
    ["Ethan's Ho-Oh ex","Ultra Rare"],
    ["Cetitan ex","Ultra Rare"],
    ["Dondozo ex","Ultra Rare"],
    ["Electivire ex","Ultra Rare"],
    ["Team Rocket's Mewtwo ex","Ultra Rare"],
    ["Regirock ex","Ultra Rare"],
    ["Cynthia's Garchomp ex","Ultra Rare"],
    ["Team Rocket's Nidoking ex","Ultra Rare"],
    ["Team Rocket's Crobat ex","Ultra Rare"],
    ["Arven's Mabosstiff ex","Ultra Rare"],
    ["Team Rocket's Persian ex","Ultra Rare"],
    ["Emcee's Hype","Ultra Rare"],
    ["Ethan's Adventure","Ultra Rare"],
    ["Judge","Ultra Rare"],
    ["Team Rocket's Archer","Ultra Rare"],
    ["Team Rocket's Ariana","Ultra Rare"],
    ["Team Rocket's Giovanni","Ultra Rare"],
    ["Team Rocket's Petrel","Ultra Rare"],
    ["Team Rocket's Proton","Ultra Rare"],
    ["Yanmega ex","Special Illustration Rare"],
    ["Team Rocket's Moltres ex","Special Illustration Rare"],
    ["Ethan's Ho-Oh ex","Special Illustration Rare"],
    ["Team Rocket's Mewtwo ex","Special Illustration Rare"],
    ["Cynthia's Garchomp ex","Special Illustration Rare"],
    ["Team Rocket's Nidoking ex","Special Illustration Rare"],
    ["Team Rocket's Crobat ex","Special Illustration Rare"],
    ["Arven's Mabosstiff ex","Special Illustration Rare"],
    ["Ethan's Adventure","Special Illustration Rare"],
    ["Team Rocket's Ariana","Special Illustration Rare"],
    ["Team Rocket's Giovanni","Special Illustration Rare"],
    ["Ethan's Ho-Oh ex","Hyper Rare"],
    ["Team Rocket's Mewtwo ex","Hyper Rare"],
    ["Cynthia's Garchomp ex","Hyper Rare"],
    ["Team Rocket's Crobat ex","Hyper Rare"],
    ["Jamming Tower","Hyper Rare"],
    ["Levincia","Hyper Rare"]
  ];
  catalog.collections.push({id, sport:'Pokémon', manufacturer:'Pokémon', year:'2025',
    name:'Scarlet & Violet — Destined Rivals (EN)', shortName:'Destined Rivals · EN', baseCount:182,
    coverage:'base-complete',
    sourceUrl:'https://www.pokemon.com/static-assets/content-assets/cms2/pdf/trading-card-game/checklist/dri_web_cardlist_en.pdf'});
  catalog.checklists[id] = entries.map(([name, rarity], index) => {
    const number = String(index + 1).padStart(3, '0');
    return [number, name, 'DRI', false, index < 182 ? 'Base' : rarity, 'base', '', id + '-' + number];
  });
  // Reverse Holo applies to main-set Common, Uncommon and Rare entries.
  const numbered = catalog.checklists[id];
  const reverse = numbered.slice(0, 182).flatMap((row, index) => {
    if (!['Common', 'Uncommon', 'Rare'].includes(entries[index][1])) return [];
    return [[row[0], row[1], row[2], false, row[4], 'parallel', 'Reverse Holo', row[7] + '-reverse-holo']];
  });
  catalog.checklists[id] = numbered.concat(reverse);
})();

// DRI fronts identified by their labels in the visual checklist.
(() => {
  const id = 'pokemon-dri-en';
  const sourcePage = 'https://carddogtcg.com/pages/pokemon-scarlet-violet-destined-rivals-set-list';
  const root = window.CS_IMAGE_CATALOG ||= {};
  const cards = root.cards ||= {};
  const fronts = {
    "217": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-217-team-rockets-crobat-ex.png?width=300",
    "218": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-218-arvens-mabosstiff-ex.png?width=300",
    "219": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-219-team-rockets-persian-ex.png?width=300",
    "220": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-220-emcees-hype.png?width=300",
    "221": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-221-ethans-adventure.png?width=300",
    "222": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-222-judge.png?width=300",
    "223": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-223-team-rockets-archer.png?width=300",
    "224": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-224-team-rockets-ariana.png?width=300",
    "225": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-225-team-rockets-giovanni.png?width=300",
    "226": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-226-team-rockets-petrel.png?width=300",
    "227": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-227-team-rockets-proton.png?width=300",
    "228": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-228-yanmega-ex.png?width=300",
    "229": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-229-team-rockets-moltres-ex.png?width=300",
    "230": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-230-ethans-ho-oh-ex.png?width=300",
    "231": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-231-team-rockets-mewtwo-ex.png?width=300",
    "232": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-232-cynthias-garchomp-ex.png?width=300",
    "233": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-233-team-rockets-nidoking-ex.png?width=300",
    "234": "https://cdn.shopify.com/s/files/1/0774/6109/4696/files/pokemon-scarlet-violet-destined-rivals-234-team-rockets-crobat-ex.png?width=300"
  };
  for (const [number, name, , , rarity, kind] of window.CS_CATALOG.checklists[id]) {
    if (kind !== 'base') continue;
    const front = fronts[number];
    if (!front) continue;
    cards[id + '|' + number] ||= {
      front, kind:'exact', exactVerified:true, variant:'Base',
      label:name + ' · ' + number + '/182 · ' + rarity, source:'CardDogTCG', sourcePage
    };
  }
})();

// English BLK numbered checklist.
(() => {
  const id = 'pokemon-blk-en';
  const catalog = window.CS_CATALOG;
  if (catalog.collections.some(collection => collection.id === id)) return;
  const names = [
    "Snivy|Servine|Serperior ex|Pansage|Simisage|Petilil|Lilligant|Maractus",
    "Karrablast|Foongus|Amoonguss|Victini|Darumaka|Darmanitan|Larvesta|Volcarona",
    "Panpour|Simipour|Tympole|Palpitoad|Seismitoad|Tirtouga|Carracosta|Alomomola",
    "Cubchoo|Beartic|Cryogonal|Kyurem ex|Emolga|Tynamo|Eelektrik|Eelektross",
    "Thundurus|Zekrom ex|Munna|Musharna|Solosis|Duosion|Reuniclus|Elgyem",
    "Beheeyem|Golett|Golurk|Meloetta ex|Drilbur|Excadrill ex|Timburr|Gurdurr",
    "Conkeldurr|Throh|Dwebble|Crustle|Landorus|Venipede|Whirlipede|Scolipede",
    "Sandile|Krokorok|Krookodile|Escavalier|Klink|Klang|Klinklang|Pawniard",
    "Bisharp|Cobalion|Genesect ex|Axew|Fraxure|Haxorus|Pidove|Tranquill",
    "Unfezant|Audino|Minccino|Cinccino|Rufflet|Braviary|Air Balloon|Antique Cover Fossil",
    "Energy Coin|Fennel|N's Plan|Pokégear 3.0|Professor's Research|Prism Energy|Snivy|Servine",
    "Pansage|Simisage|Petilil|Lilligant|Maractus|Karrablast|Foongus|Amoonguss",
    "Darumaka|Darmanitan|Larvesta|Volcarona|Panpour|Simipour|Tympole|Palpitoad",
    "Seismitoad|Tirtouga|Carracosta|Alomomola|Cubchoo|Beartic|Cryogonal|Emolga",
    "Tynamo|Eelektrik|Eelektross|Munna|Musharna|Solosis|Duosion|Elgyem",
    "Beheeyem|Golett|Golurk|Drilbur|Timburr|Gurdurr|Conkeldurr|Throh",
    "Dwebble|Crustle|Landorus|Venipede|Whirlipede|Scolipede|Sandile|Krokorok",
    "Krookodile|Escavalier|Klink|Klang|Klinklang|Pawniard|Bisharp|Cobalion",
    "Axew|Fraxure|Haxorus|Pidove|Tranquill|Unfezant|Audino|Minccino",
    "Cinccino|Rufflet|Braviary|Serperior ex|Kyurem ex|Zekrom ex|Meloetta ex|Excadrill ex",
    "Genesect ex|Fennel|N's Plan|Serperior ex|Kyurem ex|Zekrom ex|Meloetta ex|Excadrill ex",
    "Genesect ex|N's Plan|Victini|Zekrom ex"
  ].join('|').split('|');
  catalog.collections.push({id, sport:'Pokémon', manufacturer:'Pokémon', year:'2025',
    name:'Scarlet & Violet — Black Bolt (EN)', shortName:'Black Bolt · EN', baseCount:86,
    coverage:'base-complete', sourceUrl:'https://pktcg.app/series/black-bolt/'});
  catalog.checklists[id] = names.map((name,index) => {
    const number = String(index + 1).padStart(3,'0');
    const subset = index < 86 ? 'Base' : index < 155 ? 'Illustration Rare'
      : index < 163 ? 'Ultra Rare' : index < 170 ? 'Special Illustration Rare' : 'Black White Rare';
    return [number,name,'BLK',false,subset,'base','',id+'-'+number];
  });
})();

// Verified English Black Bolt fronts, scoped to individual checklist numbers.
(() => {
  const id = 'pokemon-blk-en';
  const cards = (window.CS_IMAGE_CATALOG ||= {}).cards ||= {};
  const numbers = new Set(['034', '171', '172']);
  for (const [number, name, , , subset] of window.CS_CATALOG.checklists[id]) {
    if (!numbers.has(number)) continue;
    cards[id + '|' + number] ||= {
      front:'https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/tpci/BLK/BLK_' + number + '_R_EN.png',
      kind:'exact', exactVerified:true, variant:'Base',
      label:name + ' · ' + number + '/086 · ' + subset,
      source:'Limitless TCG', sourcePage:'https://limitlesstcg.com/cards/en/BLK/' + Number(number)
    };
  }
})();

// English White Flare numbered checklist.
(() => {
  const id = 'pokemon-wht-en';
  const catalog = window.CS_CATALOG;
  if (catalog.collections.some(collection => collection.id === id)) return;
  const names = [
    "Sewaddle|Swadloon|Leavanny|Cottonee|Whimsicott ex|Deerling|Sawsbuck|Shelmet",
    "Accelgor|Virizion|Tepig|Pignite|Emboar|Pansear|Simisear|Litwick",
    "Lampent|Chandelure|Heatmor|Reshiram ex|Oshawott|Dewott|Samurott|Basculin",
    "Ducklett|Swanna|Vanillite|Vanillish|Vanilluxe|Keldeo ex|Blitzle|Zebstrika",
    "Joltik|Galvantula|Stunfisk|Woobat|Swoobat|Sigilyph|Yamask|Cofagrigus",
    "Gothita|Gothorita|Gothitelle|Frillish|Jellicent ex|Roggenrola|Boldore|Gigalith",
    "Sawk|Archen|Archeops|Mienfoo|Mienshao|Terrakion|Purrloin|Liepard",
    "Scraggy|Scrafty|Trubbish|Garbodor|Zorua|Zoroark|Vullaby|Mandibuzz",
    "Deino|Zweilous|Hydreigon ex|Ferroseed|Ferrothorn|Durant|Druddigon|Patrat",
    "Watchog|Lillipup|Herdier|Stoutland|Bouffalant ex|Tornadus|Antique Plume Fossil|Brave Bangle",
    "Cheren|Energy Retrieval|Harlequin|Hilda|Tool Scrapper|Ignition Energy|Sewaddle|Swadloon",
    "Leavanny|Cottonee|Deerling|Sawsbuck|Shelmet|Accelgor|Virizion|Tepig",
    "Pignite|Emboar|Pansear|Simisear|Litwick|Lampent|Chandelure|Heatmor",
    "Oshawott|Dewott|Samurott|Basculin|Ducklett|Swanna|Vanillite|Vanillish",
    "Vanilluxe|Blitzle|Zebstrika|Joltik|Galvantula|Stunfisk|Woobat|Swoobat",
    "Sigilyph|Yamask|Cofagrigus|Gothita|Gothorita|Frillish|Roggenrola|Boldore",
    "Gigalith|Sawk|Archen|Archeops|Mienfoo|Mienshao|Terrakion|Purrloin",
    "Liepard|Scraggy|Scrafty|Trubbish|Garbodor|Zorua|Zoroark|Vullaby",
    "Mandibuzz|Deino|Zweilous|Ferroseed|Ferrothorn|Durant|Druddigon|Patrat",
    "Watchog|Lillipup|Herdier|Stoutland|Whimsicott ex|Reshiram ex|Keldeo ex|Jellicent ex",
    "Hydreigon ex|Bouffalant ex|Harlequin|Hilda|Whimsicott ex|Reshiram ex|Keldeo ex|Jellicent ex",
    "Hydreigon ex|Bouffalant ex|Hilda|Victini|Reshiram ex"
  ].join('|').split('|');
  catalog.collections.push({id, sport:'Pokémon', manufacturer:'Pokémon', year:'2025',
    name:'Scarlet & Violet — White Flare (EN)', shortName:'White Flare · EN', baseCount:86,
    coverage:'base-complete',
    sourceUrl:'https://www.pokemon.com/static-assets/content-assets/cms2/pdf/trading-card-game/checklist/wht_web_cardlist_en.pdf'});
  catalog.checklists[id] = names.map((name,index) => {
    const number = String(index + 1).padStart(3,'0');
    const subset = index < 86 ? 'Base' : index < 156 ? 'Illustration Rare'
      : index < 164 ? 'Ultra Rare' : index < 171 ? 'Special Illustration Rare' : 'Black White Rare';
    return [number,name,'WHT',false,subset,'base','',id+'-'+number];
  });
})();

// English White Flare fronts confirmed by their numbered Limitless listings.
(() => {
  const id = 'pokemon-wht-en';
  const cards = (window.CS_IMAGE_CATALOG ||= {}).cards ||= {};
  const numbers = new Set(['033', '171', '172', '173']);
  for (const [number, name, , , subset] of window.CS_CATALOG.checklists[id]) {
    if (!numbers.has(number)) continue;
    cards[id + '|' + number] ||= {
      front:'https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/tpci/WHT/WHT_' + number + '_R_EN.png',
      kind:'exact', exactVerified:true, variant:'Base',
      label:name + ' · ' + number + '/086 · ' + subset,
      source:'Limitless TCG', sourcePage:'https://limitlesstcg.com/cards/en/WHT/' + Number(number)
    };
  }
})();
