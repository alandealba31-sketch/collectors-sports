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
