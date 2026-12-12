// Внешние результаты существуют только в памяти до явного добавления.
let catalogLimit=24,catalogList=[]
const browsing={q:'',genre:'',vibe:'',length:'',sort:'taste'}
const remote=new Map()
let timer,request,onlineTerm='',provider='',statusText=''
const normalize=s=>String(s||'').toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9+]/g,'')
function catalogView(){
 const field=(k,label,options)=>`<label>${label}<select name="${k}">${Object.entries(options).map(([v,n])=>`<option value="${v}" ${v===browsing[k]?'selected':''}>${n}</option>`).join('')}</select></label>`
 main.innerHTML=`<div class="heading"><h2>Каталог</h2>${btn('add',icon('add')+'Свой фильм','link')}</div>
 <div class="finder">${icon('search')}<input type="search" maxlength="160" id="q" value="${esc(browsing.q)}" placeholder="Поиск по названию или режиссёру" aria-label="Поиск по каталогу"></div>
 <div class="criteria">${field('genre','Жанр',{'':'Все жанры',...Object.fromEntries(genres.map(g=>[g,g]))})}
 ${field('vibe','Настроение',{'':'Любое',...vibes})}
 ${field('length','Длительность',{'':'Любая',...Object.fromEntries(lengths.map((n,i)=>[i,n]).slice(1))})}
 ${field('sort','Сортировка',{taste:'Совпадение вкуса',rating:'Моя оценка ↓',year:'Сначала новые',old:'Сначала старые'})}</div>
 <div id="results"></div><section id="online" aria-live="polite"></section>`
 $('#q').oninput=e=>{catalogLimit=24;browsing.q=e.target.value;showCatalog();findMovies()}
 for(const s of main.querySelectorAll('select'))s.onchange=()=>{catalogLimit=24;browsing[s.name]=s.value;showCatalog()}
 showCatalog();findMovies()
}
function showCatalog(){
 const {q,genre,vibe,length,sort}=browsing
 const matches=f=>(!genre||f.g.includes(genre))&&f.v.includes(vibe)&&(!length||f.t&&+length===(f.t<=90?1:f.t<=120?2:f.t<=150?3:4))
 const h=historyList()
 let list=films().filter(f=>matches(f)&&normalize([f.n,f.alias,f.d,f.en,f.y,...f.g,...f.a].join(' ')).includes(normalize(q)))
 if(sort==='taste')list=rank(list,h)
 else if(sort==='rating')list.sort((a,b)=>(data.ratings[b.id]?.r||0)-(data.ratings[a.id]?.r||0))
 else list.sort((a,b)=>(a.y-b.y)*(sort==='year'?-1:1))
 catalogList=list
 $('#results').innerHTML='<div class="heading"><h3>В каталоге · '+list.length+'</h3>'+btn('clearFilters','Сбросить','link')+'</div>'+(list.length?grid(list.slice(0,catalogLimit))+'<div id="nextBatch"></div>':'<p>Совпадений в каталоге нет.</p>')
 moreButton()
}
function moreButton(){
 const next=$('#nextBatch')
 if(next)next.innerHTML=catalogLimit>=catalogList.length?'':`<div class="more">${btn('more','Показать ещё '+icon('down'),'glass')}<small>Показано ${catalogLimit} из ${catalogList.length}</small></div>`
}
function appendCatalog(){
 const start=catalogLimit
 catalogLimit+=24
 const batch=document.createElement('template')
 batch.innerHTML=grid(catalogList.slice(start,catalogLimit))
 $('#results .grid').append(...batch.content.firstElementChild.children)
 moreButton()
}
function duplicate(f){
 return films().find(p=>p.id===f.id||p.imdb===f.id||p.y===f.y&&[p.n,p.en].some(n=>normalize(n)===normalize(f.n)))
}
function showOnline(){
 if(!$('#online'))return
 const items=[...remote.values()].filter(f=>!duplicate(f))
 $('#online').innerHTML=!onlineTerm?'':`<h3>Поиск в интернете${provider?' · '+provider:''}</h3><small>По названию, без фильтров каталога</small>
 ${statusText?'<p>'+statusText+'</p>':items.length?'<div class="grid">'+items.map(f=>`<article><button class="card" data-act="preview:${f.id}"><div class="poster">${pic(f)}</div><strong>${esc(f.n)}</strong><small>${f.y||''}</small></button>${btn('import:'+f.id,icon('add')+'В каталог','glass')}</article>`).join('')+'</div>':'<p>Новых фильмов нет. Попробуйте другое название.</p>'}`
}
const genreRules=[
 [/animat|мульт|анимац/i,'Анимация','р','красочно'],[/horror|ужас/i,'Ужасы','а','мрачно'],
 [/sci-fi|science fiction|фантаст/i,'Фантастика','м','масштабно'],[/fantasy|фэнтез/i,'Фэнтези','р','атмосферно'],
 [/romanc|мелодрам/i,'Мелодрама','в','романтично'],[/thrill|триллер/i,'Триллер','а','напряжённо'],
 [/mystery|детектив/i,'Детектив','м','загадочно'],[/action|боевик/i,'Боевик','а','динамично'],
 [/comedy|комеди/i,'Комедия','р','иронично'],[/crime|кримин/i,'Криминал','а','напряжённо'],
 [/adventure|приключ/i,'Приключения','р','динамично'],[/music|музык/i,'Музыка','в','вдохновляюще'],
 [/history|истори/i,'История','м','атмосферно'],[/drama|драм/i,'Драма','м','трогательно']]
function classify(s){
 const rules=genreRules.filter(([re])=>re.test(s))
 if(!rules.length)return {g:['Другое'],a:['атмосферно'],v:'м'}
 return {g:rules.slice(0,2).map(row=>row[1]),a:[rules[0][3]],v:rules[0][2]}
}
function appleMovie(m){
 if(!Number.isSafeInteger(m.trackId)||!m.trackName||!m.releaseDate)return
 const poster=/^https:\/\/[\w.-]+\.mzstatic\.com\//.test(m.artworkUrl100)?m.artworkUrl100.replace(/100x100/,'600x600'):''
 return {id:'i'+m.trackId,n:m.trackName.slice(0,100),y:parseInt(m.releaseDate),t:Math.round(m.trackTimeMillis/60000)||0,d:(m.artistName||'').slice(0,90),s:(m.longDescription||m.shortDescription||'').slice(0,2400),poster,...classify(m.primaryGenreName)}
}
async function loadJSON(url,parent){
 const controller=new AbortController(),cancel=()=>controller.abort()
 parent?.addEventListener('abort',cancel,{once:true})
 const timeout=setTimeout(cancel,9000)
 try{
 const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'})
 if(!response.ok)throw Error()
 return await response.json()
 }finally{clearTimeout(timeout);parent?.removeEventListener('abort',cancel)}
}
function findMovies(){
 const term=browsing.q.trim()
 if(term===onlineTerm&&onlineTerm){showOnline();return}
 clearTimeout(timer);request?.abort();remote.clear();provider=''
 onlineTerm=term.length>=2?term:''
 statusText='Ищем в iTunes…';showOnline()
 if(!onlineTerm)return
 const signal=(request=new AbortController()).signal
 timer=setTimeout(async()=>{
 let items=[],source='iTunes'
 const q=encodeURIComponent(term)
 try{
 const result=await loadJSON('https://itunes.apple.com/search?term='+q+'&media=movie&entity=movie&lang=ru_ru&limit=10',signal)
 items=result.results.map(appleMovie).filter(Boolean)
 }catch{}
 if(signal.aborted)return
 if(!items.length){
 source='Cinemeta'
 statusText='Проверяем резервный каталог…';showOnline()
 try{
 const result=await loadJSON('https://v3-cinemeta.strem.io/catalog/movie/top/search='+q+'.json',signal)
 items=result.metas.filter(m=>/^tt\d+$/.test(m.id)&&m.name&&parseInt(m.releaseInfo)).slice(0,10).map(m=>({id:m.id,n:m.name.slice(0,100),y:parseInt(m.releaseInfo),poster:'https://images.metahub.space/poster/small/'+m.id+'/img',pending:true}))
 }catch{
 if(!signal.aborted){statusText='Сеть или сервис поиска недоступны. Локальный каталог работает. '+btn('retry','Повторить','link');showOnline()}
 return
 }
 }
 if(signal.aborted)return
 for(const f of items){f.alias=term.slice(0,100);remote.set(f.id,f)}
 provider=source;statusText='';showOnline()
 },450)
}
async function openRemote(id,addNow,button){
 const f=remote.get(id)
 if(!f)return
 button.disabled=true
 if(f.pending){
 notify('Загружаем данные фильма…')
 try{
 const {meta:m}=await loadJSON('https://v3-cinemeta.strem.io/meta/movie/'+id+'.json')
 Object.assign(f,{t:parseInt(m.runtime)||0,s:String(m.description||'').slice(0,2400),d:[m.director].flat().filter(Boolean).join(', ').slice(0,90),...classify(m.genre),pending:false})
 }catch{notify('Не удалось получить описание. Попробуйте снова.');button.disabled=false;return}
 }
 button.disabled=false
 if(remote.get(id)!==f||page!=='catalog'||modal.open)return
 const existing=duplicate(f)
 if(existing){detail(existing.id);return}
 if(addNow){data.custom.unshift(f);save('Фильм добавлен');showCatalog();showOnline()}
 detail(id)
}
function templateOK(s){
 try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&s.includes('{title}')&&!u.host.includes('{')&&!u.host.includes('%')}catch{return false}
}
function settings(returnTo){
 const prev=returnTo?{id:active,selection,tags}:null
 openBox(`<h2>Настройки</h2><h3>Моя площадка</h3><p>Укажите HTTPS-адрес поиска. Вместо {title} подставится название фильма. Можно также использовать {year}.</p>
 <form><label>Шаблон ссылки<input name="url" maxlength="1600" value="${esc(data.template||'')}" placeholder="https://example.com/search?q={title}"></label>
 <div id="error" role="alert"></div><div class="row"><button class="primary">Сохранить</button>${btn('blank','Очистить','glass')}</div></form>`)
 $('form').onsubmit=e=>{
 e.preventDefault();const url=e.target.elements.url.value.trim()
 if(url&&!templateOK(url)){$('#error').textContent='Нужна ссылка https:// с меткой {title} в пути или запросе.';return}
 data.template=url;save('Настройки сохранены')
 if(prev){detail(prev.id);selection=prev.selection;tags=prev.tags;markSelection();$('details').open=true}
 else modal.close()
 }
}
function watch(f){
 const q=encodeURIComponent(f.n+' '+f.y)
 const links=[['Кинопоиск','https://www.kinopoisk.ru/index.php?kp_query='+q],['VK Видео','https://vkvideo.ru/search?q='+q],['Rutube','https://rutube.ru/search/?query='+q]]
 if(templateOK(data.template))links.unshift(['Моя площадка',data.template.replaceAll('{title}',encodeURIComponent(f.n)).replaceAll('{year}',String(f.y))])
 const external=(url,title,c='')=>`<a class="${c}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${title}</a>`
 return `<div class="watch"><details><summary class="primary">${icon('play')}Смотреть ${icon('down')}</summary>
 <div class="platforms">${links.map(([name,url])=>external(url,name)).join('')}${btn('configure',icon('settings')+'Настроить','link')}</div></details>
 ${external('https://www.youtube.com/results?search_query='+q+encodeURIComponent(' официальный трейлер на русском'),icon('video')+'Трейлер','trailer')}</div>`
}

// Старые ссылки используют base36, новые — алфавит base64url. Два символа на пару (индекс, оценка). Для дополнительных
// фильмов нужны метаданные, чтобы второй браузер мог восстановить профиль.
const alphabet='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'
function matchCode(){
 let pairs=''
 const extra=[]
 for(const {film:f,r} of historyList()){
 if(f.en){const value=+f.id*10+r-1;pairs+=alphabet[value>>6]+alphabet[value&63]}
 else extra.push([f.id,f.n,f.y,f.g[0],f.a[0],f.v,f.d,r])
 }
 if(!extra.length)return '2'+pairs
 const bytes=new TextEncoder().encode(JSON.stringify(extra))
 return '2'+pairs+'.'+btoa(Array.from(bytes,c=>String.fromCharCode(c)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function decodeMatch(code){
 if(code.length>64000||!/^[12](?:[a-zA-Z0-9_-]{2}){0,150}(?:\.[\w-]+)?$/.test(code))throw Error()
 const [pairs,tail]=code.slice(1).split('.'),rows=[]
 for(let i=0;i<pairs.length;i+=2){
 if(code[0]==='1'&&!/^[0-9a-z]{2}$/.test(pairs.slice(i,i+2)))throw Error()
 const n=code[0]==='1'?parseInt(pairs.slice(i,i+2),36):alphabet.indexOf(pairs[i])*64+alphabet.indexOf(pairs[i+1])
 if(n>=(code[0]==='1'?760:catalog.length*10))throw Error()
 rows.push([Math.floor(n/10),n%10+1,[]])
 }
 if(tail){
 const bytes=Uint8Array.from(atob(tail.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 const extras=JSON.parse(new TextDecoder().decode(bytes))
 if(!Array.isArray(extras))throw Error()
 for(const [id,n,y,g,a,v,d,r] of extras){
 if(typeof id!=='string'||!/^(?:tt|i|u)\d{1,20}$/.test(id))throw Error()
 const existing=/^(tt|i)/.test(id)&&get(id)
 const f=existing||{n,y,g:[g],a:[a],v,d}
 rows.push([[f.n,f.y,f.g[0],f.a[0],f.v,f.d],r,[]])
 }
 }
 return parseCode(JSON.stringify({v:1,r:rows}))
}
function receiveMatch(){
 const url=new URL(location.href)
 if(!url.searchParams.has('match'))return
 page='duo'
 try{partner=decodeMatch(url.searchParams.get('match'))}
 catch{notify('Ссылка повреждена. Попросите новую ссылку.')}
 url.searchParams.delete('match')
 try{history.replaceState(null,'',url.href)}catch{}
}
async function copyMatch(){
 const url=new URL(location.href)
 url.search='';url.hash=''
 url.searchParams.set('match',matchCode())
 if(url.protocol==='file:'){notify('Для ссылки на другое устройство откройте приложение на HTTPS-хостинге.');return}
 if(url.href.length>8000){notify('Профиль слишком большой для ссылки. Используйте JSON.');return}
 try{await navigator.clipboard.writeText(url.href);notify('Ссылка скопирована')}
 catch{const box=$('#shareURL');box.hidden=false;box.value=url.href;box.select();notify('Скопируйте выделенную ссылку')}
}
function invitation(h){
 return `<section class="share"><div><h3>${partner?'Профиль партнёра загружен':'Сравните вкусы по ссылке'}</h3>
 <small>${h.length?'Всем, у кого есть ссылка, доступны оценки и названия оценённых фильмов.':'Оцените хотя бы один фильм для сравнения.'}</small></div>
 ${h.length?btn('share',icon('chain')+'Скопировать ссылку моего вкуса','primary'):btn('catalog','Открыть каталог','primary')}</section><textarea hidden readonly id="shareURL" aria-label="Ссылка на профиль"></textarea>`
}
function favorites(h){
 const both=h.map(x=>({...x,other:partner.find(y=>y.film.id===x.film.id)?.r})).filter(x=>x.r>=8&&x.other>=8).sort((a,b)=>b.r+b.other-a.r-a.other)
 return '<h3>Общие фавориты</h3>'+(both.length?'<div class="favorites">'+both.map(x=>btn('film:'+x.film.id,esc(x.film.n)+' <b>'+x.r+' / '+x.other+'</b>','glass')).join('')+'</div>':'<p>Пока нет фильмов, которым вы оба поставили 8 или выше.</p>')
}
