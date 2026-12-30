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
      if(!card || typeof card.id!=='string' || !/^[\w-]{1,120}$/.test(card.id)||typeof card.player!=='string'||typeof card.sport!=='string')throw Error();
      const excelId=canon(card.excelId);
      if(ids.has(card.id)||(excelId && excelIds.has(excelId))){existing++;continue;}
      if(current.some(other=>similar(other,card))||extra.some(other=>similar(other,card))){possible++;continue;}
      ids.add(card.id);
      if(excelId)excelIds.add(excelId);
      extra.push(card);
    }
    return {extra,possible,existing};
  }
  function planBackupPhotos(current, incoming, extra, photos){
    const writes=[];
    let invalid=0;
    const matches=(a,b)=>a.id===b.id || Boolean(canon(a.excelId) && canon(a.excelId)===canon(b.excelId));
    for(const source of incoming){
      if(!sides.some(side=>photos?.[source.id+':'+side]))continue;
      if(incoming.filter(other=>matches(other,source)).length!==1)continue;
      const targets=current.filter(card=>matches(card,source));
      const target=targets.length===0 ? extra.find(card=>card===source) : targets.length===1 ? targets[0] : null;
      if(!target)continue;
      if(incoming.filter(other=>matches(other,target)).length!==1)continue;
      if(canon(source.excelId) && canon(target.excelId) && canon(source.excelId)!==canon(target.excelId))continue;
      for(const side of sides){
        const url=photos[source.id+':'+side];
        if(!url)continue;
        const blob=backupPhoto(url);
        if(blob)writes.push({key:target.id+':'+side,blob});
        else invalid++;
      }
    }
    return {writes,invalid};
  }
  function backupPhoto(url){
    const image=typeof url==='string' && url.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
    if(!image)return null;
    let data;
    try{data=atob(image[2]);}catch{return null;}
    const valid={
      'image/jpeg':data.startsWith('\xff\xd8\xff'),
      'image/png':data.startsWith('\x89PNG\r\n\x1a\n'),
      'image/webp':data.startsWith('RIFF') && data.slice(8,12)==='WEBP'
    };
    if(!valid[image[1]])return null;
    return new Blob([Uint8Array.from(data,c=>c.charCodeAt(0))],{type:image[1]});
  }
  async function fillBackupPhotos(writes){
    if(!writes.length)return 0;
    const db=await openMediaDb();
    try{
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction(MEDIA_STORE,'readwrite');
        const store=tx.objectStore(MEDIA_STORE);
        let filled=0;
        tx.oncomplete=()=>resolve(filled);
        tx.onabort=()=>reject(tx.error);
        for(const {key,blob} of writes){
          const lookup=store.get(key);
          lookup.onsuccess=()=>{
            if(lookup.result!==undefined)return;
            store.add(blob,key).onsuccess=()=>filled++;
          };
        }
      });
    }finally{db.close();}
  }
  async function merge(file){
    const data=JSON.parse(await file.text());
    if(data.app!=='Collectors Sports'||!Array.isArray(data.cards))throw Error();
    const current=JSON.stringify(state.cards);
    const unchanged=()=>JSON.stringify(state.cards)===current && JSON.stringify(loadCards())===current;
    const reloadMessage='El inventario cambió en otra pestaña. Recarga la app antes de importar el respaldo.';
    if(!unchanged()){alert(reloadMessage);return;}
    const {extra,possible,existing}=planMerge(state.cards,data.cards);
    for(const card of extra){
      for(const key of ['sourceUrl','referenceImageUrl','referenceImageSourcePage']){
        if(card[key]&&!/^https:\/\//.test(card[key]))delete card[key];
      }
      if(!Array.isArray(card.marketComps))delete card.marketComps;
      for(const sale of card.marketComps||[])if(sale?.url&&!/^https:\/\//.test(sale.url))delete sale.url;
    }
    const {writes,invalid}=planBackupPhotos(state.cards,data.cards,extra,data.photos);
    const report=extra.length+' nuevas · '+possible+' posibles duplicados omitidos · '+existing+' ID existentes (app o Excel).'+
      (invalid?' Se omitieron '+invalid+' fotos con formato inválido.':'');
    if(!extra.length&&!writes.length){alert(report);return;}
    const photoPreview=writes.length
      ? ' Hasta '+writes.length+' fotos del respaldo pueden recuperarse. Las fotos que ya tienes se conservan.'
      : ' No hay fotos recuperables en esta importación.';
    if(!confirm(report+photoPreview+' ¿Continuar con la importación?'))return;
    if(!unchanged()){alert(reloadMessage);return;}
    const next=state.cards.concat(extra);
    if(extra.length){
      localStorage.setItem(STORAGE_KEY,JSON.stringify(next));
      state.cards=next;
    }
    state.view='collection';state.sport='Todos';state.query='';
    try{
      const filled=await fillBackupPhotos(writes);
      const kept=writes.length-filled;
      alert(report+' '+filled+' fotos recuperadas.'+(kept?' '+kept+' fotos locales conservadas.':''));
    }catch{
      alert(report+' Las fotos no se pudieron guardar. Puedes volver a importar el mismo respaldo para recuperarlas.');
    }
    render();
  }
  exportBackup=()=>download().catch(()=>alert('No se pudo crear el respaldo con fotos.'));
  importBackup=file=>merge(file).catch(()=>alert('No pude completar la importación. Revisa el archivo, el espacio disponible y que no haya cambios en otra pestaña.'));
  const words = value => canon(value).replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
  const personKey = value => words(value).join(' ');
  const numberKey = value => canon(value).replace(/^#\s*/,'');
  function seasonRange(value){
    const range=String(value??'').match(/\b(20\d{2}|\d{2})\s*[-/–—]\s*(20\d{2}|\d{2})\b/);
    if(!range)return null;
    const start=Number(range[1])+(range[1].length===2?2000:0);
    const end=Number(range[2])+(range[2].length===2?2000:0);
    return end===start+1 ? {start,end} : null;
  }
  function edition(year,product){
    const explicit=seasonRange(year)||seasonRange(product);
    if(explicit)return explicit;
    const productYears=String(product??'').match(/\b20\d{2}\b/g) || [];
    const calendar=String(year??'').trim().match(/^20\d{2}$/)?.[0] ||
      (productYears.length===1 ? productYears[0] : '');
    return calendar ? {start:Number(calendar),end:null} : null;
  }
  function editionsConflict(saved,candidate){
    if(!saved||!candidate)return false;
    if(saved.end&&candidate.end)return saved.start!==candidate.start;
    if(!saved.end&&!candidate.end)return saved.start!==candidate.start;
    const range=saved.end?saved:candidate;
    const year=(saved.end?candidate:saved).start;
    return year<range.start||year>range.end;
  }
  function futeraSeriesConflict(card,collection){
    if(canon(collection.manufacturer)!=='futera')return false;
    const series=value=>canon(value).match(/\bseri(?:es|e)\s+(\d+)\b/)?.[1];
    const saved=series(card.product);
    const candidate=series(collection.name);
    return Boolean(saved && candidate && Number(saved)!==Number(candidate));
  }
  function indexCatalogPlayers(catalog){
    const players=new Map();
    for(const collection of catalog.collections){
      const tokens=new Set(words([collection.id,collection.name,collection.year].join(' ')));
      const season=edition(collection.year,collection.name);
      for(const [index,row] of (catalog.checklists[collection.id]||[]).entries()){
        const player=personKey(row[1]);
        if(!player)continue;
        const key=collection.sport+'|'+player;
        if(!players.has(key))players.set(key,[]);
        players.get(key).push({collection,index,row,tokens,season,number:row[0],player:row[1],subset:row[4]});
      }
    }
    return players;
  }
  function pokemonFinishConflict(card, collection, row){
    if(collection.id!=='pokemon-dri-en')return false;
    const finish=words(card.parallel).join(' ');
    const reverse=['reverse','reverse holo','holo inversa','holo inverso'].includes(finish);
    const standard=['base','standard','estandar'].includes(finish);
    const reverseRow=row[5]==='parallel' && personKey(row[6])==='reverse holo';
    return (reverse && !reverseRow) || (standard && reverseRow);
  }
  // Search the whole checklist before applying the text search's display limit.
  function excelCandidates(card,catalog,players=indexCatalogPlayers(catalog)){
    const number=numberKey(card.excelNumber??card.cardNumber);
    const product=new Set(words(card.product));
    const savedEdition=edition(card.year,card.product);
    const generic=new Set(['topps','panini','bowman','pokemon','upper','deck','base','set','cards','trading',...words(card.manufacturer)]);
    const productTerms=[...product].filter(word=>!generic.has(word) && !/^\d+$/.test(word));
    const matches=[];
    for(const entry of players.get(card.sport+'|'+personKey(card.player))||[]){
      const {collection,tokens,season,...match}=entry;
      if(number && numberKey(match.number)!==number)continue;
      if(editionsConflict(savedEdition,season))continue;
      if(futeraSeriesConflict(card,collection))continue;
      if(pokemonFinishConflict(card,collection,match.row))continue;
      const overlap=[...product].filter(w=>tokens.has(w)).length;
      if(!number){
        const brand=new Set(words(collection.manufacturer));
        if(productTerms.filter(word=>tokens.has(word) && !brand.has(word)).length<2)continue;
      }
      matches.push({collection,...match,overlap});
    }
    return matches.sort((a,b)=>b.overlap-a.overlap);
  }
  function hasCatalogLink(card,catalog){
    const rows=catalog.checklists[card.catalogCollectionId];
    const collection=catalog.collections.find(c=>c.id===card.catalogCollectionId);
    if(!collection || !rows || editionsConflict(edition(card.year,card.product),edition(collection.year,collection.name)))return false;
    if(futeraSeriesConflict(card,collection))return false;
    const number=numberKey(card.cardNumber);
    if(!number)return false;
    const player=personKey(card.player);
    const confirmed=card.catalogLinkIdentity;
    if(confirmed && player!==confirmed.ownedPlayer)return false;
    const catalogPlayer=confirmed?.catalogPlayer||player;
    if(!catalogPlayer)return false;
    const matches=rows.filter(row=>{
      if(numberKey(row[0])!==number || personKey(row[1])!==catalogPlayer)return false;
      if(card.catalogEntryKey && row[7]!==card.catalogEntryKey)return false;
      if(!card.catalogEntryKey && card.catalogSubset && canon(row[4])!==canon(card.catalogSubset))return false;
      if(confirmed && (canon(row[6])!==confirmed.catalogParallel ||
        (confirmed.catalogParallel && canon(card.parallel)!==confirmed.ownedParallel)))return false;
      return true;
    });
    return matches.length===1;
  }
  function reviewGroups(cards,catalog){
    const pending=cards.filter(card=>card.excelId&&!hasCatalogLink(card,catalog));
    const groups={one:new Set(),multiple:new Set(),none:new Set()};
    if(!pending.length)return groups;
    const players=indexCatalogPlayers(catalog);
    for(const card of pending){
      const count=excelCandidates(card,catalog,players).length;
      groups[count===0?'none':count===1?'one':'multiple'].add(card.id);
    }
    return groups;
  }
  function reviewCsv(cards, groups){
    const cell=value=>{
      const text=String(value??'');
      const safe=/^\s*[=+\-@]|^[\t\r\n]/.test(text) ? "'"+text : text;
      return '"'+safe.replaceAll('"','""')+'"';
    };
    const rows=[['ID Excel','Deporte','Jugador','Colección','Número','Variante','Revisión']];
    for(const card of cards){
      const status=groups.one.has(card.id)?'Una candidata':groups.multiple.has(card.id)?'Varias candidatas':
        groups.none.has(card.id)?'Sin candidatas':'';
      if(status)rows.push([card.excelId,card.sport,card.player,card.product,card.excelNumber??card.cardNumber,card.parallel,status]);
    }
    return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n');
  }
  function linkPanel(){
    const card=state.cards.find(c=>c.id===state.selectedId);
    const title=document.querySelector('.detail-title');
    if(!card?.excelId || !title)return;
    const panel=document.createElement('details');
    panel.className='card';
    panel.id='catalogLink';
    const linked=hasCatalogLink(card,CATALOG) ? collectionById(card.catalogCollectionId) : null;
    const stale=Boolean(card.catalogCollectionId && !linked);
    panel.innerHTML=`<summary>${linked?'Vinculada · '+esc(linked.shortName||linked.name):stale?'Vínculo por revisar':'Vincular con el catálogo'}</summary>
      ${stale?'<p class="muted">La entrada guardada ya no se puede confirmar en el catálogo actual. Revisa las candidatas o quita el vínculo.</p>':''}
      <p class="muted">${esc(card.excelId)} · ${esc(card.product)} · ${esc(card.parallel)} · ${esc(card.serial||'')}</p>
      ${numberKey(card.excelNumber??card.cardNumber)?'':'<p class="muted">La ficha del Excel no tiene número de catálogo. Confirma el número impreso en la carta antes de vincularla.</p>'}
      <p>Confirma colección, año y número. Se conservarán tus fotos, precio y variante.</p>
      <input class="search" aria-label="Buscar en el catálogo" value="${esc(card.player)}">
      <button class="btn" type="button">Buscar</button>
      <div role="status"></div>`;
    title.after(panel);
    const results=panel.querySelector('[role=status]');
    function update(changes){
      const index=state.cards.indexOf(card);
      if(index<0)return;
      state.cards[index]={...card,...changes};
      try{saveCards();}catch{state.cards[index]=card;alert('No se pudo guardar.');render();return;}
      render();
    }
    if(card.catalogCollectionId){
      const unlink=document.createElement('button');
      unlink.className='btn secondary';unlink.textContent='Quitar vínculo';
      unlink.onclick=()=>update({catalogCollectionId:'',catalogEntryKey:'',catalogSubset:'',catalogLinkIdentity:null,cardNumber:card.excelNumber??card.cardNumber});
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
          if(original && numberKey(original)!==numberKey(hit.number)){
            alert('El número del Excel ('+original+') difiere del catálogo ('+hit.number+'). Conservamos la ficha original.');
            return;
          }
          if(editionsConflict(edition(card.year,card.product),edition(hit.collection.year,hit.collection.name))){
            alert('La temporada del catálogo difiere de la ficha del Excel. El vínculo no se guardó.');
            return;
          }
          if(pokemonFinishConflict(card,hit.collection,hit.row)){
            alert('El acabado del catálogo difiere del registrado para la carta. El vínculo no se guardó.');
            return;
          }
          if(futeraSeriesConflict(card,hit.collection)){
            alert('La ficha del Excel indica otra serie de Futera. El vínculo no se guardó.');
            return;
          }
          const ownedPlayer=personKey(card.player);
          const catalogPlayer=personKey(hit.row[1]);
          const differentName=ownedPlayer!==catalogPlayer
            ? ' Los nombres difieren. Confirma solo si se trata del mismo jugador.' : '';
          if(!confirm('¿Vincular '+card.player+' con '+button.textContent+'?'+differentName))return;
          update({
            excelNumber:card.excelNumber??card.cardNumber,
            catalogCollectionId:hit.collection.id,
            catalogEntryKey:hit.row[7]||'',
            catalogSubset:hit.subset||'',
            cardNumber:String(hit.number),
            catalogLinkIdentity:{ownedPlayer,catalogPlayer,ownedParallel:canon(card.parallel),catalogParallel:canon(hit.row[6])}
          });
        };
        results.append(button);
      }
    };
  }
  let currentReview;
  const prior=render;
  render=function(){
    currentReview=state.view==='collection' && state.archiveFilter==='Por vincular'
      ? reviewGroups(state.cards,CATALOG) : null;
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
      const linked=registered.filter(c=>hasCatalogLink(c,CATALOG));
      for(const [label,group] of [['Excel',registered],['Vinculadas',linked],['Por vincular',registered.filter(c=>!hasCatalogLink(c,CATALOG))]]){
        const btn=document.createElement('button');
        btn.className='chip'+(state.archiveFilter===label?' active':'');
        btn.textContent=label+' · '+group.length;
        btn.onclick=()=>{state.archiveFilter=state.archiveFilter===label?'':label;state.archiveReviewFilter='';state.sport='Todos';state.query='';render();};
        box.append(btn);
      }
      summary.after(box);
      if(currentReview){
        const controls=document.createElement('div');
        controls.className='filters';
        controls.setAttribute('aria-label','Candidatas del catálogo');
        const labels={one:'Una candidata',multiple:'Varias candidatas',none:'Sin candidatas'};
        for(const [key,label] of Object.entries(labels)){
          const btn=document.createElement('button');
          btn.type='button';
          const active=state.archiveReviewFilter===key;
          btn.className='chip'+(active?' active':'');
          btn.setAttribute('aria-pressed',String(active));
          btn.textContent=label+' · '+currentReview[key].size;
          btn.onclick=()=>{
            state.archiveReviewFilter=active?'':key;
            render();
            document.querySelector('[data-review-filter="'+key+'"]')?.focus();
          };
          btn.dataset.reviewFilter=key;
          controls.append(btn);
        }
        const exportButton=document.createElement('button');
        exportButton.type='button';
        exportButton.className='chip';
        exportButton.textContent='Descargar pendientes CSV';
        exportButton.disabled=!Object.values(currentReview).some(group=>group.size);
        exportButton.onclick=()=>{
          const link=document.createElement('a');
          link.href=URL.createObjectURL(new Blob([reviewCsv(state.cards,currentReview)],{type:'text/csv;charset=utf-8'}));
          link.download='Collectors-Sports-pendientes.csv';
          link.click();
          setTimeout(()=>URL.revokeObjectURL(link.href),30000);
        };
        controls.append(exportButton);
        box.after(controls);
      }
    }else if(state.view!=='detail'){state.archiveFilter='';state.archiveReviewFilter='';}
  };
  const all=filteredCards;
  filteredCards=function(){
    const cards=all();
    const f=state.archiveFilter;
    if(!f)return cards;
    const candidates=currentReview?.[state.archiveReviewFilter];
    return cards.filter(c=>c.excelId && (f==='Excel'||(f==='Vinculadas')===hasCatalogLink(c,CATALOG))
      && (!candidates||candidates.has(c.id)));
  };
  render();
})();
