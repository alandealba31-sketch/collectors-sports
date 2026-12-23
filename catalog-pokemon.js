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
