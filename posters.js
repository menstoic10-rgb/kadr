// Показываем обложку только после успешной загрузки и декодирования.
const coverKey='kadr.posters.v1'
const pendingCovers=new Map()
const failedCovers=new Set()
function readCovers(){
 try{return JSON.parse(localStorage.getItem(coverKey))||{}}catch{return {}}
}
function cacheCover(key,url){
 try{
 const record=readCovers()
 if(url)record[key]=url
 else delete record[key]
 localStorage.setItem(coverKey,JSON.stringify(record))
 }catch{}
}
function lookupCover(title,year){
 const key=normalize(title)+'-'+year
 if(pendingCovers.has(key))return pendingCovers.get(key)
 if(failedCovers.has(key))return Promise.resolve('')
 const lookup=(async()=>{
 try{
 const params=new URLSearchParams({term:title+' '+year,media:'movie',entity:'movie',lang:'ru_ru',limit:'1'})
 const {results}=await loadJSON('https://itunes.apple.com/search?'+params)
 const m=results?.[0]
 if(m&&[m.trackName,m.trackCensoredName].some(x=>normalize(x)===normalize(title))&&parseInt(m.releaseDate)===year){
 const url=appleMovie(m)?.poster
 if(url)return url
 }
 }catch{}
 if(navigator.onLine)failedCovers.add(key)
 return ''
 })().finally(()=>pendingCovers.delete(key))
 pendingCovers.set(key,lookup)
 return lookup
}
async function loadCover(box){
 const {title,year,src,imdb}=box.dataset,key=normalize(title)+'-'+year
 const tried=new Set()
 async function display(url){
 if(!url||tried.has(url)||!box.isConnected)return false
 tried.add(url)
 const img=new Image()
 img.alt='';img.decoding='async';img.referrerPolicy='no-referrer'
 const ok=await new Promise(resolve=>{
 img.onload=()=>resolve(img.naturalWidth>0)
 img.onerror=()=>resolve(false)
 img.src=url
 })
 if(!ok)return false
 try{await img.decode()}catch{return false}
 if(box.isConnected)box.replaceChildren(img)
 return true
 }
 if(await display(src)||!box.isConnected)return
 const stored=readCovers()[key]
 if(stored&&/^https:\/\/[\w.-]+\.mzstatic\.com\//.test(stored)){
 if(await display(stored))return
 cacheCover(key,null)
 }
 if(!box.isConnected)return
 const url=await lookupCover(title,+year)
 if(await display(url)){cacheCover(key,url);return}
 if(/^tt\d+$/.test(imdb))await display('https://images.metahub.space/poster/small/'+imdb+'/img')
}
const coverObserver='IntersectionObserver' in window?new IntersectionObserver(entries=>{
 for(const item of entries)if(item.isIntersecting){
 coverObserver.unobserve(item.target)
 loadCover(item.target)
 }
},{rootMargin:'240px 0px'}):null
function scanCovers(root,remove=false){
 if(root.nodeType!==1)return
 for(const box of root.querySelectorAll('.art')){
 if(remove)coverObserver?.unobserve(box)
 else if(coverObserver)coverObserver.observe(box)
 else loadCover(box)
 }
}
new MutationObserver(records=>{
 for(const change of records){
 change.removedNodes.forEach(n=>scanCovers(n,true))
 change.addedNodes.forEach(n=>scanCovers(n))
 }
}).observe(document.body,{subtree:true,childList:true})
window.addEventListener('online',()=>{
 failedCovers.clear()
 document.querySelectorAll('.art .lettering').forEach(el=>coverObserver?.observe(el.parentElement))
})
