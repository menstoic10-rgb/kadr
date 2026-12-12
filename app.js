const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const paths={
 catalog:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 settings:'M9 3l.6-1h4.8l.6 2 2 1.2 2.2-.4 2.4 4.1-1.6 1.6v3l1.6 1.6-2.4 4.1-2.2-.4-2 1.2-.6 2H9.6L9 20l-2-1.2-2.2.4-2.4-4.1L4 13.5v-3L2.4 9l2.4-4.2L7 5.2 9 4zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 play:'M6 4v16l13-8z',video:'M3 5h18v14H3zM3 9h18M7 5l2 4m4-4 2 4',
 chain:'M10 14l4-4M7 11l-2 2a4 4 0 0 0 6 6l2-2m-2-10 2-2a4 4 0 0 1 6 6l-2 2',
 home:'M3 10 12 3l9 7v10H15v-7H9v7H3z',
 diary:'M5 3h15v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M7 3v18m4-13h5m-5 4h4',
 taste:'M3 18v-5m6 5V6m6 12V9m6 9V3',
 duo:'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4a3.5 3.5 0 0 1 0 7m2 3a5 5 0 0 1 4 5v2',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 add:'M12 4v16M4 12h16',close:'M5 5l14 14M19 5 5 19',
 star:'m12 2 3.1 6.4 7 1-5.1 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5.1-5 7-1z',
 book:'M6 3H18a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1z',
 spark:'M10 4Q11 12 18 13Q11 14 10 22Q9 14 2 13Q9 12 10 4ZM19 2v6m-3-3h6',
 left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 м:'M12 6a3 3 0 0 0-6 0Q2 7 4 11Q0 15 5 18Q6 23 12 20Q18 23 19 18Q24 15 20 11Q22 7 18 6a3 3 0 0 0-6 0v14M4 11h3m10 0h3m-8 5-3-2m3-4 3-2',
 р:'M3 9h14v4a7 7 0 0 1-7 7 7 7 0 0 1-7-7zM17 9h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2',
 а:'M14 2 4 14h7l-1 8 10-12h-7z',в:'M12 21 3 12C-2 4 8 0 12 7 16 0 26 4 21 12Z',
 all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 check:'m4 12 5 5L20 6',info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.5'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,label,c='',title='')=>`<button data-act="${a}" class="${c}" ${title?'aria-label="'+title+'" title="'+title+'"':''}>${label}</button>`
const pages={home:'Главная',catalog:'Каталог',diary:'Дневник',taste:'Мой вкус',duo:'Вдвоём'}
const key='kadr.v1'
let data={custom:[],ratings:{},saved:[]},page='home',mood='',duration=0,slide=0,tab='rated',partner=null,toastTimer,query='',active,selection,tags
function notify(msg){$('#toast').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',2900)}
try{data=JSON.parse(localStorage.getItem(key))||data}catch{notify('Хранилище браузера недоступно')}
function save(msg){try{localStorage.setItem(key,JSON.stringify(data));notify(msg)}catch{notify('Не удалось сохранить данные в браузере')}}
const films=()=>[...data.custom,...catalog],get=id=>films().find(f=>f.id===id)
const historyList=()=>Object.entries(data.ratings).map(([id,x])=>({...x,film:get(id)})).filter(x=>x.film).sort((a,b)=>b.date-a.date)
const time=t=>(t>=60?Math.floor(t/60)+' ч ':'')+(t%60?t%60+' мин':'')
const meta=f=>[f.y,...f.g,f.t?time(f.t):'Длительность неизвестна'].join(' <i>•</i> ')
const pic=f=>`<div class="art" aria-hidden="true" data-title="${esc(f.n)}" data-year="${f.y}" data-src="${esc(f.poster||'')}" data-imdb="${esc(f.imdb||'')}"><div class="lettering">${esc(f.n)}<small>${f.y}</small></div></div>`
const bookmark=(f,big=false)=>{const on=data.saved.includes(f.id),label=on?'В списке':'В список';return btn('book:'+f.id,icon('book')+(big?label:''),(big?'glass':'mark')+(on?' marked':''),on?'Убрать из списка':'Добавить в список')}
function grid(list,mode=''){
 return list.length?'<div class="grid">'+list.map(f=>{
 const x=data.ratings[f.id]
 return `<article><button class="card" data-act="film:${f.id}"><div class="poster">${pic(f)}${x?'<b>'+icon('star')+x.r+'</b>':''}</div><strong>${esc(f.n)}</strong><small>${f.y} · ${f.g[0]}</small></button>${bookmark(f)}
 ${mode==='rated'?'<small>'+new Date(x.date).toLocaleDateString('ru')+'</small>':''}
 ${mode==='pair'?'<p>' +esc(f.why||f.second?.replace('Твоя оценка','Оценка второго зрителя')||'Компромисс по общему профилю жанров и атмосферы.')+'</p>':''}</article>`
 }).join('')+'</div>':'<div class="empty">Здесь пока нет фильмов</div>'
}
function hero(){
 const choices=[1,0,5,4,3].map(i=>catalog[i]),available=choices.filter(f=>!data.ratings[f.id])
 const list=available.length?available:choices
 const f=list[slide%list.length]
 return `<section class="hero h${f.id}"><div class="scene" style="background-image:url(img/${f.id}b.webp)"></div>
 <div class="copy"><div class="eyebrow">${icon('spark')}${available.length?'Фильм вечера':'Смотреть снова'}</div>
 <h1><button data-act="film:${f.id}">${f.n}</button></h1><div class="meta">${meta(f)}</div>
 <p>${esc(f.s.split(". ")[0])}.</p><div class="row">${btn('rate:'+f.id,icon('star')+(data.ratings[f.id]?'Моя оценка':'Оценить'),'primary')}${bookmark(f,true)}</div></div>
 ${list.length>1?`<div class="control"><div class="dots">${list.map((_,i)=>btn('slide:'+i,'',i===slide%list.length?'on':'','Слайд '+(i+1))).join('')}</div>${btn('slide:'+((slide+list.length-1)%list.length),icon('left'),'round','Предыдущий фильм')}${btn('slide:'+((slide+1)%list.length),icon('right'),'round','Следующий фильм')}</div>`:''}</section>`
}
const lengths=['Длительность','До 90 мин','91–120 мин','121–150 мин','Более 150 мин']
function home(){
 const offset=$('.shelf .filters')?.scrollLeft||0
 const h=historyList(),pool=films().filter(f=>!data.ratings[f.id]&&f.v.includes(mood)&&(!duration||duration===(f.t<=90?1:f.t<=120?2:f.t<=150?3:4)))
 const order=['0','3','2','4','5','6','7','1']
 const priority=f=>order.includes(f.id)?order.indexOf(f.id):99
 const list=rank(pool.sort((a,b)=>priority(a)-priority(b)),h)
 main.innerHTML=hero()+`<section class="shelf"><div class="heading"><h2>Под настроение</h2><label class="length">${icon('clock')}${lengths[duration]}${icon('down')}<select aria-label="Длительность">${lengths.map((l,i)=>'<option value="'+i+'" '+(i===duration?'selected':'')+'>'+(i?l:'Любая длительность')+'</option>').join('')}</select></label></div>
 <div class="filters">${Object.entries({'':'Все',...vibes}).map(([k,v])=>btn('mood:'+k,icon(k||'all')+v,mood===k?'chosen':'')).join('')}</div></section>
 <div class="heading"><h2>${h.length?'Рекомендации для вас':'Выбор редакции'}</h2>${btn('search','Все фильмы '+icon('right'),'link')}</div>
 ${list.length?grid(list):'<div class="empty">Нет непросмотренных фильмов с такими условиями.<br>'+btn('reset','Сбросить фильтры','link')+'</div>'}`
 $('.shelf .filters').scrollLeft=offset
 $('select').onchange=e=>{duration=+e.target.value;home()}
}
function diary(){
 const h=historyList()
 main.innerHTML='<h2>Дневник</h2><div class="filters">'+btn('tab:rated','Просмотрено · '+h.length,tab==='rated'?'chosen':'')+btn('tab:saved','В списке · '+data.saved.length,tab==='saved'?'chosen':'')+'</div>'
 const list=tab==='rated'?h.map(x=>x.film):data.saved.map(get)
 main.innerHTML+=list.length?grid(list,tab):'<div class="empty">'+(tab==='rated'?'Оцените первый фильм, чтобы начать дневник.':'Добавляйте фильмы в список с помощью закладки.')+'<br>'+btn('search','Найти фильм','primary')+'</div>'
}
function taste(){
 const h=historyList(),gs=stats(h,f=>f.g),ds=stats(h,f=>[f.d]),flags=stats(h,features).filter(x=>x.low>=2&&x.value<=5).reverse()
 const panel=(name,l,empty)=>`<section class="panel"><h3>${name}</h3>${l.slice(0,6).map(x=>`<div class="metric">${esc(x.key)} (×${x.count}) <b>${x.value.toFixed(1)}</b></div><div class="bar"><span style="width:${x.value*10}%"></span></div>`).join('')||'<p>'+empty+'</p>'}</section>`
 main.innerHTML='<h2>Мой вкус</h2><div class="panels">'+[['Просмотрено',h.length],['Средняя оценка',h.length?mean(h.map(x=>x.r)).toFixed(1)+' / 10':'—'],['Время в кино',time(h.reduce((s,x)=>s+x.film.t,0))||'0 мин']].map(([n,v])=>'<section class="panel">'+n+'<h2>'+v+'</h2></section>').join('')+panel('Любимые жанры',gs.filter(x=>x.value>=6),'Появятся после оценок от 6 баллов.')+panel('Любимые режиссёры',ds.filter(x=>x.value>=6),'Пока нет фаворитов.')+panel('Красные флаги',flags,'Здесь появятся общие черты фильмов, которым вы минимум дважды поставили 5 или меньше при среднем балле до 5.')+'</div>'+btn('search','Оценить фильм','primary')
}
function render(){
 $('nav').innerHTML=Object.entries(pages).map(([k,n])=>btn(k,icon(k)+n,k===page?'active':'')).join('')
 ;({home,catalog:catalogView,diary,taste,duo})[page]()
}
function openBox(html,c=''){
 modal.className=c
 modal.innerHTML=btn('close',icon('close'),'round close','Закрыть')+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function search(){
 page='catalog';render();scrollTo(0,0);$('#q').focus();$('#q').select()
}
function detail(id){
 const f=get(id)||remote.get(id),x=data.ratings[id],h=historyList(),why=affinity(f,h).reason||moodAdvice(f,page==='catalog'?browsing.vibe:page==='home'?mood:page==='duo'?'в':'')
 active=id;selection=x?.r||0;tags=[...(x?.tags||[])]
 openBox(`<div class="detail"><div class="poster">${pic(f)}</div><div><h2>${esc(f.n)}</h2><small>${meta(f)}</small>
 <p>${f.d?'Режиссёр · '+esc(f.d):'Режиссёр не указан'}</p><small>${f.a.join(' · ')}</small></div>
 ${watch(f)}</div>
 <p class="synopsis">${esc(f.s||'Описание пока недоступно.')}</p>
 <div class="why"><b>${icon('spark')}Почему тебе зайдёт</b>${esc(why)}
 ${f.pitchPoints?.length?'<ul>'+f.pitchPoints.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ul>':''}</div>
 <h3>Ваша оценка</h3><div class="scores">${Array.from({length:10},(_,i)=>btn('score:'+(i+1),i+1)).join('')}</div>
 <div class="tags">${impressions.map((s,i)=>btn('tag:'+i,s)).join('')}</div>
 <div class="row">${btn('save',get(id)?'Сохранить':'Добавить и оценить','primary')}${get(id)?bookmark(f,true):btn('include','В каталог','glass')}</div>${x?btn('remove','Удалить оценку','link remove'):''}`,'movie')
 markSelection()
}
function markSelection(){
 for(const b of modal.querySelectorAll('.scores button,.tags button')){
 const [k,i]=b.dataset.act.split(':');b.classList.toggle('chosen',k==='score'?selection===+i:tags.includes(+i))
 }
 $('[data-act="save"]').disabled=!selection
}
const unique=k=>[...new Set(catalog.flatMap(f=>f[k]))].sort()
const genres=[...unique('g'),'Другое'],tones=unique('a')
function add(){
 const select=(name,options)=>'<select name="'+name+'">'+options.map(x=>'<option>'+x+'</option>').join('')+'</select>'
 openBox(`<h2>Свой фильм</h2><form>
 <label>Название<input name="n" required pattern=".*\\S.*" maxlength="100" value="${esc(query)}"></label>
 <div class="row"><label>Год<input type="number" name="y" required min="1888" max="2100" value="${new Date().getFullYear()}"></label><label>Минуты<input type="number" name="t" required min="1" max="9999" value="100"></label></div>
 <label>Режиссёр<input name="d" maxlength="90" list="directors"></label><datalist id="directors">${unique('d').map(x=>'<option>'+x+'</option>').join('')}</datalist>
 <div class="row"><label>Жанр${select('g',genres)}</label><label>Атмосфера${select('a',tones)}</label></div>
 <label>Настроение${select('v',Object.values(vibes))}</label>
 <label>Описание<textarea name="s" maxlength="600"></textarea></label>
 <button class="primary">Добавить в каталог</button></form>`)
 $('form').onsubmit=e=>{
 e.preventDefault()
 const o=Object.fromEntries(new FormData(e.target)),id='u'+Date.now()
 const existing=films().find(f=>f.n.toLowerCase()===o.n.trim().toLowerCase()&&f.y===+o.y)
 if(existing){detail(existing.id);notify('Уже есть в каталоге');return}
 data.custom.unshift({id,n:o.n.trim(),y:+o.y,d:o.d.trim(),g:[o.g],a:[o.a],v:Object.keys(vibes).find(k=>vibes[k]===o.v),s:o.s,t:+o.t})
 save('Добавлено в каталог');render();detail(id)
 }
}
function exportCode(){
 return JSON.stringify({v:1,r:historyList().map(({film:f,r,tags})=>[f.en?+f.id:[f.n,f.y,f.g[0],f.a[0],f.v,f.d],r,tags])})
}
function parseCode(str){
 if(str.length>1000000)throw Error()
 const p=JSON.parse(str),used=new Set()
 if(p.v!==1||!Array.isArray(p.r)||!p.r.length||p.r.length>5000)throw Error()
 return p.r.map(([ref,r,tags],i)=>{
 if(!Number.isInteger(r)||r<1||r>10||!Array.isArray(tags)||tags.length>5||!tags.every(t=>Number.isInteger(t)&&impressions[t]))throw Error()
 let film
 if(Number.isInteger(ref))film=catalog[ref]
 else if(Array.isArray(ref)){
 const [n,y,g,a,v,d]=ref
 if(typeof n!=='string'||!n.trim()||n.length>100||!Number.isInteger(y)||!genres.includes(g)||!tones.includes(a)||!Object.keys(vibes).includes(v)||typeof d!=='string'||d.length>90)throw Error()
 film=films().find(f=>f.n.toLowerCase()===n.toLowerCase()&&f.y===y)||{n,y,g:[g],a:[a],v,d,id:'p'+i}
 }
 if(!film||used.has(film.id))throw Error()
 used.add(film.id);return {film,r,tags}
 })
}
function duo(){
 const h=historyList()
 main.innerHTML='<h2>Что посмотреть вдвоём</h2>'+invitation(h)
 if(h.length&&partner){
 const {percent,count}=compatibility(h,partner),seen=new Set([...h,...partner].map(x=>x.film.id))
 const list=rank(films().filter(f=>!seen.has(f.id)),h,partner).slice(0,5)
 main.innerHTML+=`<section class="panel"><h2>${percent}% совпадения</h2><p>Общих фильмов — ${count}. ${count?'Сравнили оценки, жанры и атмосферу.':'Оценка только по жанрам и атмосфере.'} ${count<3?'Пока это предварительная оценка.':''}</p>${btn('clear','Сменить профиль','glass')}</section>${favorites(h)}<h3>Для вас двоих · ${list.length}</h3>${list.length?grid(list,'pair'):'Все фильмы уже просмотрены.'}`
 }
 main.innerHTML+=`<div class="panels two"><section class="panel"><h3>Ваш профиль</h3>${h.length?'<p>Оценок — '+h.length+'. В файле будут оценки, впечатления и данные добавленных вами оценённых фильмов.</p><textarea id="code" aria-label="Ваш код" readonly>'+esc(exportCode())+'</textarea><div class="row">'+btn('copy','Копировать','primary')+btn('download','Скачать JSON','glass')+'</div>':'<p>Для сравнения оцените хотя бы один фильм.</p>'+btn('search','К фильмам','primary')}</section>
 <section class="panel"><h3>Второй профиль</h3><p>Вставьте код или выберите файл JSON.</p><textarea id="other" placeholder="Код профиля" aria-label="Второй профиль"></textarea><input type="file" id="file" accept=".json,application/json" hidden><div class="row">${btn('compare','Сравнить','primary')}${btn('file','Загрузить JSON','glass')}</div><p id="error" role="alert"></p></section></div>`
 $('#file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{if(file.size>1000000)throw Error();$('#other').value=await file.text();compare()}catch{$('#error').textContent='Не удалось прочитать файл до 1 МБ.'}
 }
}
function compare(){
 try{partner=parseCode($('#other').value)}
 catch{$('#error').textContent='Проверьте код. Нужен профиль «Кадра» с оценками.';return}
 if(!historyList().length){$('#error').textContent='Профиль загружен. Сначала оцените фильм в своём дневнике.';return}
 duo();scrollTo(0,0)
}
function toggle(a,k){if(a.includes(k))a.splice(a.indexOf(k),1);else a.push(k)}
function finish(msg){save(msg);modal.close();render()}
document.addEventListener('click',async e=>{
 if(e.target===modal){
 const box=modal.getBoundingClientRect()
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close()
 }
 if(modal.open&&!e.target.closest('details')&&modal.querySelector('details'))modal.querySelector('details').open=false
 const el=e.target.closest('[data-act]');if(!el)return
 const [action,id]=el.dataset.act.split(':')
 if(Object.hasOwn(pages,action)){page=action;render();scrollTo(0,0);return}
 switch(action){
 case 'search':search();break
 case 'settings':settings(false);break
 case 'blank':e.preventDefault();$('form').elements.url.value='';break
 case 'configure':settings(true);break
 case 'share':await copyMatch();break
 case 'retry':onlineTerm='';findMovies();break
 case 'more':appendCatalog();break
 case 'clearFilters':catalogLimit=24;Object.assign(browsing,{q:'',genre:'',vibe:'',length:'',sort:'taste'});catalogView();break
 case 'import':case 'preview':await openRemote(id,action==='import',el);break
 case 'include':data.custom.unshift(remote.get(active));finish('Фильм добавлен');break
 case 'add':query=page==='catalog'?browsing.q:'';add();break
 case 'close':modal.close();break
 case 'slide':slide=+id;home();break
 case 'mood':mood=id;home();break
 case 'reset':mood='';duration=0;home();break
 case 'tab':tab=id;diary();break
 case 'film':case 'rate':detail(id,action==='rate');break
 case 'score':selection=+id;markSelection();break
 case 'tag':toggle(tags,+id);markSelection();break
 case 'save':
 if(!selection)return
 if(!get(active))data.custom.unshift(remote.get(active))
 data.ratings[active]={r:selection,tags,date:data.ratings[active]?.date||Date.now()}
 data.saved=data.saved.filter(id=>id!==active)
 finish('Оценка сохранена');break
 case 'remove':el.dataset.act='confirm';el.textContent='Подтвердить удаление';break
 case 'confirm':delete data.ratings[active];finish('Оценка удалена');break
 case 'book':
 toggle(data.saved,id);save(data.saved.includes(id)?'Добавлено в список':'Убрано из списка')
 if(modal.open)el.outerHTML=bookmark(get(id),el.classList.contains('glass'))
 render();break
 case 'copy':
 $('#code').select()
 try{await navigator.clipboard.writeText(exportCode());notify('Код скопирован')}catch{notify('Скопируйте выделенный код вручную')}break
 case 'download':{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([exportCode()],{type:'application/json'}));a.download='kadr.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);break}
 case 'compare':compare();break
 case 'file':$('#file').click();break
 case 'clear':partner=null;duo();break
 }
})
document.addEventListener('keydown',e=>{if(!modal.open&&e.key==='/'&&!e.target.matches('textarea,input,select')){e.preventDefault();query='';search()}})
$('#search').innerHTML=icon('search')+'<span>Поиск фильмов</span><kbd>/</kbd>'
$('.gear').innerHTML=icon('settings')
$('.add').innerHTML=icon('add')
receiveMatch()
render()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>notify('Офлайн-кэш недоступен'))
