// Local transfers only. Merge by stable identifiers and flag possible manual copies.
(() => {
  const sides=['front','back'];
  async function download(){
    const cards=structuredClone(state.cards);
    const photos={};
    for(const card of cards){
      for(const side of sides){
        const blob=await getPhoto(card.id,side);
        if(!blob)continue;
        photos[card.id+':'+side]=await new Promise((resolve,reject)=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result);
          reader.onerror=()=>reject(reader.error);
          reader.readAsDataURL(blob);
        });
      }
    }
    const data={app:'Collectors Sports',version:12,cards,photos};
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
    link.download='Collectors-Sports-'+new Date().toISOString().slice(0,10)+'.json';
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  const canon=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
  function similar(a,b){
    if(canon(a.sport)!==canon(b.sport)||canon(a.player)!==canon(b.player))return false;
    const aCode=canon(a.cardNumber).replace(/^#/,'');
    const bCode=canon(b.cardNumber).replace(/^#/,'');
    const serial=canon(a.serial);
    if(serial!==canon(b.serial)||serial.includes('?'))return false;
    if(a.catalogCollectionId && b.catalogCollectionId && a.catalogCollectionId!==b.catalogCollectionId)return false;
    if(a.catalogEntryKey && b.catalogEntryKey && a.catalogEntryKey!==b.catalogEntryKey)return false;
    if(a.year && b.year && canon(a.year).replace(/[-–]/g,'/')!==canon(b.year).replace(/[-–]/g,'/'))return false;
    const sameCatalog=a.catalogCollectionId && a.catalogCollectionId===b.catalogCollectionId;
    const sameProduct=canon(a.product) && canon(a.product)===canon(b.product);
    return Boolean((sameCatalog||sameProduct) && aCode && aCode===bCode && canon(a.parallel)===canon(b.parallel));
  }
  function planMerge(current,incoming){
    const ids=new Set(current.map(card=>card.id));
    const excelIds=new Set(current.map(card=>canon(card.excelId)).filter(Boolean));
    const extra=[];
    let possible=0, existing=0;
    for(const card of incoming){
      if(!card || !/^[\w-]{1,120}$/.test(card.id)||typeof card.player!=='string'||typeof card.sport!=='string')throw Error();
      const excelId=canon(card.excelId);
      if(ids.has(card.id)||(excelId && excelIds.has(excelId))){existing++;continue;}
      if(current.some(other=>similar(other,card))||extra.some(other=>similar(other,card))){possible++;continue;}
      ids.add(card.id);
      if(excelId)excelIds.add(excelId);
      extra.push(card);
    }
    return {extra,possible,existing};
  }
  async function merge(file){
    const data=JSON.parse(await file.text());
    if(data.app!=='Collectors Sports'||!Array.isArray(data.cards))throw Error();
    const {extra,possible,existing}=planMerge(state.cards,data.cards);
    for(const card of extra){
      for(const key of ['sourceUrl','referenceImageUrl','referenceImageSourcePage']){
        if(card[key]&&!/^https:\/\//.test(card[key]))delete card[key];
      }
      if(!Array.isArray(card.marketComps))delete card.marketComps;
      for(const sale of card.marketComps||[])if(sale.url&&!/^https:\/\//.test(sale.url))delete sale.url;
    }
    const report=extra.length+' nuevas · '+possible+' posibles duplicados omitidos · '+existing+' ID existentes (app o Excel).';
    if(!extra.length){alert(report);return;}
    if(!confirm(report+' Se conservarán tus cartas actuales. ¿Agregar las nuevas?'))return;
    const before=JSON.stringify(state.cards);
    const saved=localStorage.getItem(STORAGE_KEY);
    for(const card of extra){
      for(const side of sides){
        const url=data.photos?.[card.id+':'+side];
        if(!url || await getPhoto(card.id,side))continue;
        if(typeof url!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(url))throw Error();
        const bytes=Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0));
        await putPhoto(card.id,side,new Blob([bytes],{type:url.slice(5,url.indexOf(';'))}));
      }
    }
    if(JSON.stringify(state.cards)!==before||localStorage.getItem(STORAGE_KEY)!==saved)throw Error();
    const next=state.cards.concat(extra);
    localStorage.setItem(STORAGE_KEY,JSON.stringify(next));
    state.cards=next;state.view='collection';state.sport='Todos';state.query='';render();
  }
  exportBackup=()=>download().catch(()=>alert('No se pudo crear el respaldo con fotos.'));
  importBackup=file=>merge(file).catch(()=>alert('No pude completar la importación. Revisa el archivo, el espacio disponible y que no haya cambios en otra pestaña.'));
  // Search the whole checklist before applying the text search's display limit.
  function excelCandidates(card,catalog){
    const words=s=>canon(s).replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
    const person=s=>words(s).join(' ');
    const code=s=>canon(s).replace(/^#/,'');
    const number=code(card.excelNumber??card.cardNumber);
    const product=new Set(words(card.product));
    const player=person(card.player);
    if(!player)return [];
    const matches=[];
    for(const collection of catalog.collections){
      if(collection.sport!==card.sport)continue;
      const tokens=new Set(words([collection.id,collection.name,collection.year].join(' ')));
      const year=String(card.year||'').match(/^\d{4}/)?.[0];
      if(year && /^\d{4}/.test(collection.year) && !tokens.has(year))continue;
      const overlap=[...product].filter(w=>tokens.has(w)).length;
      if(!number && overlap<2)continue;
      for(const [index,row] of (catalog.checklists[collection.id]||[]).entries()){
        if(number && code(row[0])!==number)continue;
        if(person(row[1])!==player)continue;
        matches.push({collection,index,row,number:row[0],player:row[1],subset:row[4],overlap});
      }
    }
    return matches.sort((a,b)=>b.overlap-a.overlap);
  }
  function linkPanel(){
    const card=state.cards.find(c=>c.id===state.selectedId);
    const title=document.querySelector('.detail-title');
    if(!card?.excelId || !title)return;
    const panel=document.createElement('details');
    panel.className='card';
    panel.id='catalogLink';
    const linked=collectionById(card.catalogCollectionId);
    panel.innerHTML=`<summary>${linked?'Vinculada · '+esc(linked.shortName||linked.name):'Vincular con el catálogo'}</summary>
      <p class="muted">${esc(card.excelId)} · ${esc(card.product)} · ${esc(card.parallel)} · ${esc(card.serial||'')}</p>
      <p>Confirma colección, año y número. Se conservarán tus fotos, precio y variante.</p>
      <input class="search" aria-label="Buscar en el catálogo" value="${esc(card.player)}">
      <button class="btn" type="button">Buscar</button>
      <div role="status"></div>`;
    title.after(panel);
    const results=panel.querySelector('[role=status]');
    function update(changes){
      const previous={...card};
      Object.assign(card,changes);
      try{saveCards();}catch{state.cards[state.cards.indexOf(card)]=previous;alert('No se pudo guardar.');render();return;}
      render();
    }
    if(linked){
      const unlink=document.createElement('button');
      unlink.className='btn secondary';unlink.textContent='Quitar vínculo';
      unlink.onclick=()=>update({catalogCollectionId:'',catalogEntryKey:'',catalogSubset:'',cardNumber:card.excelNumber??card.cardNumber});
      panel.append(unlink);
    }
    panel.querySelector('button').onclick=()=>{
      const query=panel.querySelector('input').value;
      const exact=canon(query)===canon(card.player)?excelCandidates(card,CATALOG):[];
      const found=exact.length?exact:CSCatalogSearch.findMatches(query,25,card.sport);
      results.textContent=found.length?(exact.length?'Candidatas por jugador y datos disponibles. Verifica la variante.':'Búsqueda amplia. Puede haber diferencias de nombre o número.'):'Sin resultados. Conserva la ficha del Excel hasta confirmar la edición.';
      for(const hit of found){
        const button=document.createElement('button');
        button.className='item';
        button.textContent=[hit.player,hit.collection.shortName||hit.collection.name,hit.collection.year,'#'+hit.number,hit.subset,hit.row[6]].filter(Boolean).join(' · ');
        button.onclick=()=>{
          const original=card.excelNumber??card.cardNumber;
          if(original && canon(original).replace(/^#/,'')!==canon(hit.number).replace(/^#/,'')){
            alert('El número del Excel ('+original+') difiere del catálogo ('+hit.number+'). Conservamos la ficha original.');
            return;
          }
          if(!confirm('¿Vincular '+card.player+' con '+button.textContent+'?'))return;
          update({excelNumber:card.excelNumber??card.cardNumber,catalogCollectionId:hit.collection.id,catalogEntryKey:hit.row[7]||'',catalogSubset:hit.subset||'',cardNumber:String(hit.number)});
        };
        results.append(button);
      }
    };
  }
  const prior=render;
  render=function(){
    prior();
    if(state.view==='detail')linkPanel();
    const title=document.querySelector('.brand .muted');
    if(title)title.textContent='Colección privada · 12.2';
    const summary=document.querySelector('.collection-title');
    if(summary){
      const box=document.createElement('div');
      box.className='filters';
      const registered=state.cards.filter(c=>c.excelId);
      if(!registered.length)return;
      const linked=registered.filter(c=>c.catalogCollectionId);
      for(const [label,group] of [['Excel',registered],['Vinculadas',linked],['Por vincular',registered.filter(c=>!c.catalogCollectionId)]]){
        const btn=document.createElement('button');
        btn.className='chip'+(state.archiveFilter===label?' active':'');
        btn.textContent=label+' · '+group.length;
        btn.onclick=()=>{state.archiveFilter=state.archiveFilter===label?'':label;state.sport='Todos';state.query='';render();};
        box.append(btn);
      }
      summary.after(box);
    }else state.archiveFilter='';
  };
  const all=filteredCards;
  filteredCards=function(){
    const cards=all();
    const f=state.archiveFilter;
    return !f?cards:cards.filter(c=>c.excelId&&(f==='Excel'||(f==='Vinculadas')===!!c.catalogCollectionId));
  };
  render();
})();
