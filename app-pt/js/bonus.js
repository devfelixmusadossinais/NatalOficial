window.Bonus = (()=>{
 'use strict';
 const E=Estado, esc=s=>Telas.esc(s);
 const names=['Catálogo de Escapulários Pronto para Clientes','Guia de Divulgação para Artesãs','Guia da Precificação Lucrativa','Folha de Controlo de Encomendas','Kit de Cartões de Agradecimento de Natal','40 Autocolantes de Natal para Embalagens'];
 const icons=['📖','📷','🧮','📋','💌','🎄'];
 const state=()=>E.get().bonus||{};
 const euro=n=>new Intl.NumberFormat('pt-PT',{style:'currency',currency:'EUR'}).format(n);
 const cover=i=>`<div class="bonus-cover bonus-tone-${i%4}" data-bonus-cover="${i}"><span aria-hidden="true">${icons[i]}</span></div>`;
 // O service worker verifica as capas opcionais sem pedidos 404 na consola da página.
 async function optionalCover(src){
  if(!('serviceWorker' in navigator))return false;
  const registration=await navigator.serviceWorker.ready;
  return new Promise(resolve=>{const channel=new MessageChannel();const timer=setTimeout(()=>{channel.port1.close();resolve(false);},5000);
   channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data===true);};
   registration.active.postMessage({type:'bonus-cover',src},[channel.port2]);
  });
 }
 async function covers(){await Promise.all([...document.querySelectorAll('[data-bonus-cover]')].map(async el=>{
  const src=`img/bonus-0${+el.dataset.bonusCover+1}.webp`;
  try{if(!await optionalCover(src))return;
   const img=new Image();img.alt='';img.onload=()=>{if(el.isConnected)el.replaceChildren(img);};img.src=src;
  }catch(_){}
 }));}
 const field=(label,name,value='',type='text',extra='')=>`<label class="field">${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
 const personal=(key,label)=>`<label class="field bonus-personal no-print">${label}<input data-bonus-personal="${key}" maxlength="100" value="${esc(state()[key]||'')}"></label>`;
 const printButton=()=>'<button class="btn block mt no-print" data-bonus-action="print">Imprimir / guardar PDF</button><p class="peq muted mt no-print" role="status" id="print-status"></p>';
 const pages=(items,size,fn,kind)=>Array.from({length:Math.ceil(items.length/size)},(_,i)=>`<section class="print-page ${kind}">${kind==='catalogue'?`<header class="catalogue-head"><h2>${names[0]}</h2><p data-personal-value="contacto">${esc(state().contacto||'Contacto: __________________________________')}</p></header>`:''}<div class="print-grid">${items.slice(i*size,(i+1)*size).map(fn).join('')}</div></section>`).join('');
 function catalogue(data){const items=data.modelos.items.filter(m=>!m.embreve);return personal('contacto','O teu contacto')+printButton()+`<div id="bonus-print">${pages(items,6,m=>`<article class="catalogue-model"><img src="${esc(m.detail?.photo||m.thumb)}" alt="${esc(m.title)}"><p><strong>${String(m.n).padStart(2,'0')}</strong> · ${esc(m.title)}</p></article>`,'catalogue')}</div>`;}
 const captions=[
  'Escapulário de Natal feito à mão com carinho. Envia-me uma mensagem para conheceres os modelos disponíveis.',
  'Um pormenor de Natal para a tua casa. Escolhe o teu modelo e fala comigo para saberes os tamanhos disponíveis.',
  'Hoje mostro-te os detalhes desta peça feita à mão. Qual é a tua combinação de cores preferida?',
  'À procura de um presente de Natal feito à mão? Envia-me uma mensagem para veres o catálogo e combinares a tua encomenda.',
  'Já estou a preparar encomendas de Natal. Fala comigo para confirmares os modelos, os preços e as datas de entrega.'
 ];
 function guide(){return `<section class="card"><h2>Fotografa com o telemóvel</h2><p>Limpa a lente e coloca a peça perto de uma janela, com luz natural de lado. Desliga o flash e evita o sol direto. Usa um fundo liso e claro, sem objetos a distrair.</p><p>Fotografa a peça inteira de frente, depois de lado e, por fim, os pormenores. Toca no ecrã sobre a peça para focar e mantém o telemóvel estável. Confere se as cores da fotografia correspondem às da peça.</p></section><section class="card"><h2>O que escrever no post e no estado do WhatsApp</h2><p>Escolhe uma legenda abaixo. Junta uma fotografia nítida, o código do modelo, o tamanho e o preço da peça. No estado do WhatsApp, usa uma fotografia por estado e indica como te podem contactar.</p>${captions.map((s,i)=>`<div class="caption"><p>${s}</p><button class="btn ghost mt" data-bonus-action="copy" data-caption="${i}">Copiar</button></div>`).join('')}<p id="copy-status" role="status"></p></section><section class="card"><h2>Quando publicar</h2><p>Publica quando conseguires responder às mensagens. Experimenta o fim da manhã ou o início da noite e observa em que horários recebes mais perguntas. Mantém uma frequência que consigas cumprir e confirma os prazos antes de aceitares encomendas.</p></section><section class="card"><h2>Como pedir fotos às clientes</h2><p>Depois da entrega, pergunta se a peça chegou bem e se a cliente gostaria de te enviar uma fotografia da peça em casa. Pede autorização antes de publicares a imagem. Respeita a resposta e não partilhes nomes, contactos ou moradas sem consentimento.</p></section>`;}
 const calcFields=[['Custo da fita (€/m)','fita'],['Metros de fita','metros'],['Enfeites (€)','enfeites'],['Arame / cola (€)','cola'],['Horas de trabalho','horas'],['Valor por hora (€)','hora'],['Margem (%)','margem']];
 function totals(v){const n=k=>Math.max(0,Number(v[k])||0),cost=n('fita')*n('metros')+n('enfeites')+n('cola')+n('horas')*n('hora'),price=cost/(1-Math.min(99.99,n('margem'))/100);return {cost,price,profit:price-cost};}
 function result(v){const t=totals(v);return `<div><dt>Custo total</dt><dd>${euro(t.cost)}</dd></div><div><dt>Preço sugerido</dt><dd>${euro(t.price)}</dd></div><div><dt>Lucro por peça</dt><dd>${euro(t.profit)}</dd></div>`;}
 function calculator(){const v=state().precos||{};return `<section class="card"><p>Soma os materiais e o teu tempo de trabalho. A margem é a parte do preço de venda que fica como lucro: preço sugerido = custo total ÷ (1 − margem / 100). Usa uma margem inferior a 100% e inclui nos custos os materiais que gastas por peça.</p><form id="bonus-calculator" class="form-grid">${calcFields.map(([l,k])=>field(l,k,v[k]??0,'number',`min="0" ${k==='margem'?'max="99.99"':''} step="0.01" required inputmode="decimal"`)).join('')}</form><dl id="price-result" class="fatos" aria-live="polite">${result(v)}</dl><p class="peq muted mt">Os valores ficam guardados neste aparelho.</p></section>`;}
 const orderFields=[['Cliente','cliente','text'],['Modelo / código','modelo','text'],['Tamanho','tamanho','text'],['Preço (€)','preco','number'],['Data de entrega','data','date']];
 function orders(){const list=[...(state().encomendas||[])].sort((a,b)=>a.data.localeCompare(b.data)||a.id.localeCompare(b.id));return `<form id="bonus-order" class="card"><h2 id="order-heading">Adicionar encomenda</h2><input type="hidden" name="orderId"><div class="form-grid">${orderFields.map(([l,k,t])=>field(l,k,'',t,`required ${t==='number'?'min="0" max="999999999" step="0.01" inputmode="decimal"':'maxlength="150"'}`)).join('')}<label><input type="checkbox" name="pago"> Pago</label><label><input type="checkbox" name="entregue"> Entregue</label></div><div class="btns"><button class="btn">Guardar encomenda</button><button type="button" class="btn ghost" data-bonus-action="cancel">Cancelar edição</button></div></form><dl class="fatos"><div><dt>A receber</dt><dd>${euro(list.filter(o=>!o.pago).reduce((s,o)=>s+o.preco,0))}</dd></div><div><dt>Recebido</dt><dd>${euro(list.filter(o=>o.pago).reduce((s,o)=>s+o.preco,0))}</dd></div></dl><button class="btn ghost block mt" data-bonus-action="csv" ${list.length?'':'disabled'}>Exportar CSV</button><div id="order-list">${list.map(o=>`<article class="card"><h2>${esc(o.cliente)}</h2><p>${esc(o.modelo)} · ${esc(o.tamanho)}</p><p>${euro(o.preco)} · <time datetime="${esc(o.data)}">${esc(o.data.split('-').reverse().join('/'))}</time></p><p>Pago: ${o.pago?'Sim':'Não'} · Entregue: ${o.entregue?'Sim':'Não'}</p><div class="btns"><button class="btn ghost" data-bonus-action="edit" data-id="${esc(o.id)}">Editar</button><button class="btn ghost perigo" data-bonus-action="delete" data-id="${esc(o.id)}">Apagar</button></div></article>`).join('')||'<p class="vazio">Ainda não tens encomendas guardadas.</p>'}</div><p class="peq muted mt">As encomendas ficam guardadas neste aparelho.</p>`;}
 const cardMessages=['Obrigada pela tua encomenda. Que esta peça leve carinho ao teu Natal.','Feito à mão com carinho para ti. Obrigada pela preferência.','Que o teu Natal seja cheio de paz, alegria e momentos especiais. Obrigada!','Obrigada por apoiares o meu trabalho artesanal. Feliz Natal!','Um presente feito com tempo, cuidado e carinho. Obrigada pela confiança.','Obrigada por escolheres uma peça feita à mão. Boas Festas!'];
 function cards(){return personal('artesa','O teu nome')+printButton()+`<div id="bonus-print">${pages(cardMessages,4,(s)=>`<article class="thanks-card"><div class="decoration" aria-hidden="true">${motif(cardMessages.indexOf(s))}</div><h2>Feliz Natal</h2><p>${s}</p><strong data-personal-value="artesa">${esc(state().artesa||'')}</strong></article>`,'thanks')}</div>`;}
 const phrases=['Feito à mão com carinho','Feliz Natal','Obrigada pela preferência','Boas Festas','Com carinho para ti','Um Natal cheio de paz','Feito especialmente para ti','Obrigada pela confiança','Um presente com amor','Magia de Natal'];
 function motif(i){const paths=[
  '<path d="M32 32C4 6 3 43 30 32M32 32C60 6 61 43 34 32M30 34 22 53l11-6 9 6-8-19"/><circle cx="32" cy="32" r="4"/>',
  '<path d="m32 8 7 16 18 2-14 12 4 18-15-9-15 9 4-18L7 26l18-2z"/>',
  '<path d="M30 34 9 15l1 11-6 3 11 4-1 9 16-8M34 34l21-19-1 11 6 3-11 4 1 9-16-8"/><circle cx="29" cy="37" r="5"/><circle cx="38" cy="37" r="5"/><circle cx="33" cy="45" r="5"/>',
  '<path d="M32 7c-22 15-22 38 0 50 22-12 22-35 0-50zM21 22l11 7 11-7M18 33l14 8 14-8M22 45l10 5 10-5M32 7v50"/>',
  '<path d="m32 6-17 21h9L10 43h16v13h12V43h16L40 27h9z"/>'
 ];return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round">${paths[i%paths.length]}</g></svg>`;}
 function stickers(){const items=Array.from({length:40},(_,i)=>i);return personal('marca','Nome da tua marca (opcional)')+printButton()+`<div id="bonus-print">${pages(items,40,i=>`<article class="sticker sticker-${Math.floor(i/10)} tone-${i%4}">${motif(i+Math.floor(i/10))}<p>${phrases[i%10]}</p><small data-personal-value="marca">${esc(state().marca||'')}</small></article>`,'stickers')}</div>`;}
 function render(i,data){if(!Number.isInteger(i)||!names[i])return Telas.top()+'<a class="voltar" href="#bonus">← Voltar</a>';return Telas.top()+`<a class="voltar no-print" href="#bonus">← Voltar</a><h1 class="reader-title no-print">${names[i]}</h1><div class="bonus-content">${[catalogue,guide,calculator,orders,cards,stickers][i](data)}</div>`;}
 function refreshOrders(){document.querySelector('.bonus-content').innerHTML=orders();}
 document.addEventListener('input',e=>{
  if(!E.premium())return;
  const el=e.target;
  if(el.dataset.bonusPersonal){const k=el.dataset.bonusPersonal;E.guardarBonus({[k]:el.value});document.querySelectorAll(`[data-personal-value="${k}"]`).forEach(n=>n.textContent=el.value||(k==='contacto'?'Contacto: __________________________________':''));}
  if(el.closest('#bonus-calculator')){const form=el.form;const v=Object.fromEntries(new FormData(form));E.guardarBonus({precos:v});document.getElementById('price-result').innerHTML=form.checkValidity()?result(v):'<div><dd>Introduz valores válidos e uma margem inferior a 100%.</dd></div>';}
 });
 document.addEventListener('submit',e=>{
  if(e.target.id==='bonus-calculator'){e.preventDefault();return;}
  if(e.target.id!=='bonus-order')return;e.preventDefault();if(!E.premium()||!e.target.reportValidity())return;
  const f=e.target,v=Object.fromEntries(new FormData(f)),list=[...(state().encomendas||[])];const o={id:v.orderId||crypto.randomUUID(),cliente:v.cliente.trim(),modelo:v.modelo.trim(),tamanho:v.tamanho.trim(),preco:Number(v.preco),data:v.data,pago:f.elements.pago.checked,entregue:f.elements.entregue.checked};
  if(!o.cliente||!o.modelo||!o.tamanho)return;
  const index=list.findIndex(x=>x.id===o.id);if(index<0)list.push(o);else list[index]=o;E.guardarBonus({encomendas:list});refreshOrders();
 });
 document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-bonus-action]');if(!b||!E.premium())return;
  const action=b.dataset.bonusAction,list=state().encomendas||[];
  if(action==='print'){
   b.disabled=true;const status=document.getElementById('print-status');status.textContent='A preparar impressão…';
   try{await Promise.all([...document.querySelectorAll('#bonus-print img')].map(im=>im.decode()));await document.fonts.ready;status.textContent='';window.print();}catch(_){status.textContent='Não foi possível carregar as imagens. Tenta novamente antes de imprimir.';}finally{b.disabled=false;}
  }
  if(action==='copy'){try{await navigator.clipboard.writeText(captions[+b.dataset.caption]);document.getElementById('copy-status').textContent='Legenda copiada.';}catch(_){document.getElementById('copy-status').textContent='Seleciona a legenda e copia o texto no menu do navegador.';}}
  if(action==='cancel'){document.getElementById('bonus-order').reset();document.getElementById('bonus-order').elements.orderId.value='';document.getElementById('order-heading').textContent='Adicionar encomenda';}
  if(action==='edit'){const o=list.find(x=>x.id===b.dataset.id),f=document.getElementById('bonus-order');if(!o)return;f.elements.orderId.value=o.id;for(const [k,v] of Object.entries(o)){if(f.elements[k]){if(typeof v==='boolean')f.elements[k].checked=v;else f.elements[k].value=v;}}document.getElementById('order-heading').textContent='Editar encomenda';f.scrollIntoView({block:'start'});f.elements.cliente.focus({preventScroll:true});}
  if(action==='delete'){const modal=document.getElementById('modal');modal.innerHTML=`<h2 id="modal-titulo">Apagar encomenda?</h2><div class="btns"><button class="btn" data-bonus-action="confirm-delete" data-id="${esc(b.dataset.id)}">Apagar</button><button class="btn ghost" data-action="close">Cancelar</button></div>`;modal.showModal();}
  if(action==='confirm-delete'){E.guardarBonus({encomendas:list.filter(x=>x.id!==b.dataset.id)});document.getElementById('modal').close();refreshOrders();}
  if(action==='csv'){
   const cell=s=>'"'+String(s??'').replace(/^[=+@\-\t\r\n]/,"'$&").replace(/"/g,'""')+'"';
   const rows=[['Cliente','Modelo / código','Tamanho','Preço (€)','Data de entrega','Pago','Entregue'],...[...list].sort((a,b)=>a.data.localeCompare(b.data)).map(o=>[o.cliente,o.modelo,o.tamanho,o.preco.toFixed(2).replace('.',','),o.data,o.pago?'Sim':'Não',o.entregue?'Sim':'Não'])];
   const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(cell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8;'})),a=document.createElement('a');a.href=url;a.download='encomendas.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
 });
 return {names,cover,covers,render};
})();
