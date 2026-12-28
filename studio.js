(() => {
  const $ = s => document.querySelector(s);
  const key = 'cs-portfolio-daily-v1';
  const normalize = x => String(x??'').trim().toLowerCase();
  function portfolio(){
    const hero = $('.card.hero');
    if (!hero) return;
    const today = new Date().toLocaleDateString('sv-SE',{timeZone:'America/Cancun'});
    const value = totalValue();
    let history = [], warning = '';
    try {
      history = JSON.parse(localStorage.getItem(key)||'[]')
        .filter(p=>typeof p.date==='string' && p.date<today && Number.isFinite(p.value)).slice(-364);
      history.push({date:today,value});
      localStorage.setItem(key,JSON.stringify(history));
    } catch { warning='No se pudo guardar el historial local.'; }
    const points = history.slice(-30);
    const max = Math.max(1,...points.map(p=>p.value));
    const id='pokemon-mew-en';
    const owned = checklistFor(id).filter(row=>findOwnedCatalogCard(id,row)).length;
    const matched = state.cards.filter(c=>num(c.purchasePrice)>0 && toMXN(c)>0);
    const gain = matched.reduce((a,c)=>a+toMXN(c)-toMXN(c,'purchasePrice'),0);
    const box=document.createElement('section');
    box.className='card';
    box.id='portfolio';
    box.innerHTML=`<div class="eyebrow">PATRIMONIO · MXN</div>
      <h3>Variación estimada · ${money(gain)}</h3>
      <p class="muted">Solo ${matched.length} de ${state.cards.length} cartas tienen costo y valor positivos.</p>
      <details><summary>Historial del valor total</summary>
      <p class="muted">Últimos 30 días con registro en este navegador. Incluye altas y bajas. USD a ${FX_USD_MXN} MXN. ${warning}</p>
      <div style="height:70px;display:flex;align-items:end;gap:3px">${points.map(p=>`<i style="flex:1;max-width:24px;background:#52d8bd;border-radius:4px;height:${Math.max(2,p.value/max*100)}%"></i>`).join('')}</div>
      ${points.slice().reverse().map(p=>`<div class="meta-row">${esc(p.date)} <strong>${money(p.value)}</strong></div>`).join('')}</details>
      <button class="btn" style="margin-top:14px;width:100%">Pokémon 151 · ${owned}/207 →</button>`;
    box.querySelector('button').onclick=()=>{
      state.catalogSelectedId=id;state.catalogCardQuery='';state.view='catalog-detail';render();
    };
    hero.after(box);
  }

  function scanCandidates(query,catalog,searchMatches){
    const fold = value => normalize(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .replace(/[^a-z0-9]+/g,' ').trim();
    const results = [];
    const seen = new Set();
    function add(match){
      const key = match.collection.id+':'+match.index;
      if(!seen.has(key)){seen.add(key);results.push(match);}
    }

    const mew = catalog.collections.find(collection=>collection.id==='pokemon-mew-en');
    const checklist = mew ? catalog.checklists[mew.id]||[] : [];
    const evidence = ' '+fold(query)+' ';
    const explicitSet = /\bmew[ -]*en\b/i.test(query)||/\bpok[eé]mon\s+151\b/i.test(query);
    const fractions = [...query.matchAll(/(?<![\w/])(\d{1,3})\s*\/\s*165\b/gi)];
    for(const [,number] of fractions){
      const n = Number(number);
      if(n<1 || n>207)continue;
      const index = checklist.findIndex(row=>Number(row[0])===n);
      if(index<0)continue;
      const name = fold(checklist[index][1]);
      if(explicitSet || name && evidence.includes(' '+name+' '))add({collection:mew,index});
    }

    // Printed serials identify an individual copy, not its catalog entry.
    const lines = query.split(/\r?\n/)
      .map(line=>line.replace(/(?<![\w/])\d+\s*\/\s*\d+\b/g,' ').trim())
      .filter(line=>line.length>=3).slice(0,8);
    for(const line of lines){
      for(const match of searchMatches(line,8)) add(match);
    }
    return results;
  }

  function scanner(form){
    const panel=document.createElement('details');
    panel.className='field wide card';
    panel.id='scanner';
    panel.innerHTML=`<summary>Identificar carta por foto o texto</summary>
      <p class="muted">Agrega fotos en «Fotos de tu ejemplar». El lector descarga Tesseract desde una CDN y procesa las imágenes en tu dispositivo. También puedes pegar texto de la cámara.</p>
      <button class="btn" type="button">Leer fotos</button>
      <label for="scanText">Nombre y número o código de colección</label>
      <textarea id="scanText" maxlength="5000" placeholder="Charizard ex 199/165 o MEW EN 199/165"></textarea>
      <button class="btn" type="button">Buscar coincidencias</button>
      <div role="status"></div><div class="scanHits"></div>`;
    form.prepend(panel);
    const [read,search]=panel.querySelectorAll('button');
    const status=panel.querySelector('[role=status]'), hits=panel.querySelector('.scanHits');
    const field=panel.querySelector('textarea');
    read.onclick=async()=>{
      const files=['front','back'].map(side=>$('#'+side+'PhotoFile')?.files[0]).filter(Boolean);
      if(!files.length){status.textContent='Selecciona al menos una foto abajo.';return;}
      read.disabled=true;status.textContent='Leyendo fotos…';
      let worker;
      try {
        if(!window.Tesseract) await new Promise((resolve,reject)=>{
          const script=document.createElement('script');
          script.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
          script.onload=resolve;script.onerror=reject;document.head.append(script);
        });
        worker=await Tesseract.createWorker('eng');
        const texts=[];
        for(const file of files) texts.push((await worker.recognize(await compressImage(file))).data.text);
        field.value=texts.join('\n').slice(0,5000);
        search.click();
      } catch { status.textContent='No se pudo leer la foto. Pega el nombre y número para buscar.'; }
      finally {read.disabled=false;worker?.terminate();}
    };
    search.onclick=()=>{
      hits.replaceChildren();
      const query=field.value.trim();
      const results=scanCandidates(query,CATALOG,(line,limit)=>CSCatalogSearch.findMatches(line,limit));
      status.textContent=results.length?'Confirma la edición y revisa el paralelo antes de guardar.':'Prueba con el nombre y número de carta.';
      for(const r of results.slice(0,12)){
        const seed=seedFromCatalogCard(r.collection.id,r.index);
        const b=document.createElement('button');
        b.type='button';b.className='item';
        b.textContent=[seed.player,'#'+seed.cardNumber,seed.product,seed.catalogSubset].filter(Boolean).join(' · ');
        b.onclick=()=>{
          for(const k of ['player','sport','year','team','manufacturer','product','cardNumber','catalogCollectionId','catalogSubset','catalogEntryKey','sourceUrl','parallel']){
            if(form.elements[k]) form.elements[k].value=seed[k]||'';
          }
          for(const k of ['auto','rc','insert','sp','ssp','relic']) form.elements[k].checked=!!seed[k];
          for(const input of form.querySelectorAll('input[type="hidden"][name^="referenceImage"]'))input.remove();
          for(const notice of document.querySelectorAll('.visual-confirm,.card-image-missing'))notice.remove();
          $('#catalogCollectionSelect').value=r.collection.id;
          $('#catalogCardSelect')?.closest('.field')?.remove();
          $('.catalog-picker-meta')?.remove();
          hits.replaceChildren();status.textContent='Seleccionada · '+b.textContent;
        };
        hits.append(b);
      }
    };
    form.addEventListener('submit',e=>{
      const fd=new FormData(form);
      const duplicate=state.cards.find(c=>c.id!==state.editId &&
        ['sport','year','product','player','cardNumber','parallel','serial'].every(k=>normalize(c[k])===normalize(fd.get(k))));
      if(duplicate&&!confirm('Ya hay un ejemplar similar en '+(duplicate.location||'tu inventario')+'. ¿Guardar otra copia?')){
        e.preventDefault();e.stopImmediatePropagation();
      }
    },true);
  }
  function parsePastedSales(input, original, today, pricing){
    const seen=new Set(pricing.validSoldSales(original,today).map(record=>pricing.saleKey(record.url)));
    const records=[];
    let duplicates=0;
    let first=true;
    for(const [index,line] of input.split(/\r?\n/).entries()){
      if(!line.trim())continue;
      const tabSeparated=line.includes('\t');
      const parts=line.split(tabSeparated?'\t':',').map(cell=>cell.trim());
      const header=parts.map(normalize).join('|');
      if(first && ['fecha|moneda|precio|enlace','date|currency|price|url'].includes(header)){
        first=false;
        continue;
      }
      first=false;
      if(parts.length!==4)return {error:index+1};
      const [dateText,currencyText,priceText,url]=parts;
      const mexicanDate=dateText.match(/^(\d{1,2})\/(\d{1,2})\/(20\d{2})$/);
      const date=mexicanDate
        ? [mexicanDate[3],mexicanDate[2].padStart(2,'0'),mexicanDate[1].padStart(2,'0')].join('-')
        : dateText;
      const currency=currencyText.toUpperCase();
      const decimal=tabSeparated ? priceText.replace(',','.') : priceText;
      const price=Number(decimal);
      const d=new Date(date);
      const key=pricing.saleKey(url);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(+d) ||
        d.toISOString().slice(0,10)!==date || date>today || !['USD','MXN'].includes(currency) ||
        !/^\d+(\.\d{1,2})?$/.test(decimal) || !(price>0 && price<1e12) || !key){
        return {error:index+1};
      }
      if(seen.has(key)){duplicates++;continue;}
      seen.add(key);
      records.push({date,currency,price,url});
    }
    return {records,duplicates};
  }

  function sales(){
    const card=state.cards.find(c=>c.id===state.selectedId);
    if(!card || !$('.detail-title')) return;
    const panel=document.createElement('details');
    panel.className='card';
    panel.id='sales';
    panel.innerHTML=`<summary>Importar ventas comparables</summary>
      <p class="muted">Pega ventas cerradas de la misma edición, variante y grado. Copia cuatro columnas de Excel en este orden: fecha, moneda, precio y enlace. Puedes usar coma decimal al pegar columnas. Para CSV usa punto decimal. Fechas en AAAA-MM-DD o DD/MM/AAAA.</p>
      <label for="salesRows">Fecha, moneda, precio, enlace</label>
      <textarea id="salesRows" style="width:100%" placeholder="2026-10-01,USD,40.50,https://…"></textarea>
      <button class="btn" type="button">Revisar ventas</button><p role="status"></p>`;
    $('.detail-title').after(panel);
    panel.querySelector('button').onclick=()=>{
      const msg=panel.querySelector('p[role]');
      const original=Array.isArray(card.marketComps)?card.marketComps:[];
      const today=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Cancun'});
      const parsed=parsePastedSales($('#salesRows').value,original,today,window.CS_PRICING);
      if(parsed.error){msg.textContent='Revisa la fila '+parsed.error+'. No se importó ninguna venta.';return;}
      if(!parsed.records.length){
        msg.textContent=parsed.duplicates?'Estos enlaces ya están registrados.':'Pega al menos una venta.';
        return;
      }
      const cardKey=window.CS_PRICING.comparableCardKey(card);
      const batch=parsed.records.map(record=>({
        ...record,id:uuid(),source:'Importación',quality:'exact',evidenceType:'sold',cardKey,addedAt:new Date().toISOString()
      }));
      const next={...card,marketComps:[...original,...batch],marketUpdatedAt:new Date().toISOString()};
      if(!confirm('Agregar '+batch.length+' ventas a '+card.player+' #'+card.cardNumber+' · '+(card.parallel||'Base')+' · '+(card.condition||'sin grado')+'? Duplicados omitidos: '+parsed.duplicates+'. Valor estimado resultante: '+money(toMXN(next))+' MXN')) return;
      const idx=state.cards.indexOf(card);
      state.cards[idx]=next;
      try {saveCards();} catch {state.cards[idx]=card;msg.textContent='Sin espacio para guardar las ventas.';return;}
      render();
    };
  }
  const previous=render;
  render=function(){
    previous();
    if(state.view==='home') portfolio();
    if(state.view==='detail') sales();
    if(state.view==='add' && $('#cardForm')) scanner($('#cardForm'));
  };
  render();
})();
