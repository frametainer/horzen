const $=id=>document.getElementById(id)
const icons={
 upload:'M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6',
 close:'M6 6l12 12M18 6 6 18',expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',
 next:'M9 5l7 7-7 7',terminal:'M4 5l6 6-6 6M12 18h9',doc:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h5',copy:'M9 9h12v12H9zM5 15H3V3h12v2',check:'M4 12l5 5L20 6',replay:'M3 4v6h6M3 10a9 9 0 1 1 1 7',activity:'M2 12h5l3-8 4 16 3-8h5',

 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 down:'m6 9 6 6 6-6',up:'M5 19 19 5M6 5h13v13',arrow:'M3 12h17m-7-7 7 7-7 7',menu:'M3 8h18M3 16h18',
 spark:'M9 5Q10 12 17 13Q10 14 9 21Q8 14 1 13Q8 12 9 5ZM19 1V8M15.5 4.5h7',
 play:'M6 4L20 12L6 20Z',web:'M2 4H22V18H2ZM12 18V21M8 21H16',phone:'M6 2H18V22H6ZM11 19H13',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
 book:'M4 3h16v18H4zM8 3v18',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'
}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[k]}" fill="${k==='play'?'currentColor':'none'}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const root=document.documentElement
function toggle(el,cls,invert=false){
 const active=root.classList.toggle(cls)
 el.setAttribute('aria-pressed',invert?!active:active)
}
$('theme').onclick=()=>toggle($('theme'),'light')
$('motion').onclick=()=>toggle($('motion'),'still',true)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function motionPreference(){
 root.classList.toggle('still',reduced.matches)
 $('motion').setAttribute('aria-pressed',!reduced.matches)
}
reduced.onchange=motionPreference
motionPreference()
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('links').classList.toggle('open'))
$('links').onclick=()=>{$('links').classList.remove('open');$('menu').setAttribute('aria-expanded',false)}
const titles=[
 ["Checkout fails while reading the cart total","Ошибка при чтении суммы корзины"],
 ["Upload rejects a 21 MB file","Не загружается файл размером 21 МБ"],
 ["Catalog returns 503 after deployment","После релиза каталог возвращает 503"]
]
let ru=false,index=0
const tr=(en,r)=>ru?r:en
const email='nikolay@hor-zen.com'
$('email').href='mailto:'+email
$('email').textContent=email
$('mail').href='mailto:'+email+'?subject='+encodeURIComponent('Horzen early access')+'&body='+encodeURIComponent('Hi Horzen, I would like to join the early access list.')
const group=(id,idx)=>Array.from($(id).children,(el,i)=>el.setAttribute('aria-pressed',idx===i))
Array.from($('device').children,(el,i)=>el.onclick=()=>{
 group('device',i);const shell=document.querySelector('.shell')
 const rect=shell.getBoundingClientRect()
 shell.classList.toggle('mobile',!!i)
 const after=shell.getBoundingClientRect()
 animate(shell,[{transform:'scaleX('+rect.width/after.width+')',opacity:.45},{transform:'none',opacity:1}],440)
})
const scrub=text=>text.replace(/(Bearer|Basic)\s+\S+/gi,'$1 [redacted]').replace(/[\w.+-]+@[\w.-]+\.[a-z]+/gi,'[email]').replace(/((?:password|secret|api[_-]?key|token)["']?\s*[:=]\s*)\S+/gi,'$1[redacted]')
function draft(raw){
 const text=scrub(raw.trim())
 if(!text)return ''
 const sample=samples.find(s=>s[0]===text)
 const code=text.match(/\b(?:[A-Za-z]+Error|E[A-Z]{3,}|[45]\d\d|SQLSTATE \d+)\b/)?.[0]||''
 const location=text.match(/[\w./-]+\.[a-z]+:\d+(?::\d+)?/i)?.[0]
 const title=sample?sample[ru?2:1]:text.split('\n')[0].slice(0,95)
 return ['# '+title,code&&'**'+tr('Signal','Сигнал')+'** '+code,location&&'**'+tr('Location','Место')+'** '+location,'## '+tr('Observed','Наблюдение'),text.split('\n').map(l=>'> '+l).join('\n'),'## '+tr('What to check','Что проверить'),suggestion(text),'## '+tr('Complete before filing','Заполнить перед отправкой'),tr('- [ ] Steps to reproduce\n- [ ] Expected behavior\n- [ ] Environment and version','- [ ] Шаги воспроизведения\n- [ ] Ожидаемое поведение\n- [ ] Среда и версия')].filter(Boolean).join('\n\n')
}
function suggestion(text){
 const checks=[
 [/typeerror/i,'Check which value was undefined at the failing line.','Проверьте, какое значение было undefined в строке сбоя.'],
 [/\b413\b/,'Compare the upload size with the proxy and application limits.','Сверьте размер файла с лимитами прокси и приложения.'],
 [/\b503\b/,'Check service health and deployment logs around the failure.','Проверьте состояние сервиса и логи релиза в момент сбоя.'],
 [/ETIMEDOUT|ECONNRESET/i,'Compare request timing with upstream logs.','Сопоставьте время запроса с логами сервера.']
 ]
 const check=checks.find(row=>row[0].test(text))
 return check?check[ru?2:1]:tr('Collect logs immediately before the failure and verify the affected build.','Соберите логи перед сбоем и уточните версию сборки.')
}
function paintLog(){
 const lines=$('input').value.split('\n')
 $('lines').textContent=tr('Lines','Строки')+'  '+lines.length
 const paint=$('paint')
 if(lines.length>200){
  paint.textContent=$('input').value+'\u200b'
  $('input').onscroll()
  return
 }
 const fragment=document.createDocumentFragment()
 lines.forEach((line,i)=>{
  const row=document.createElement('span')
  row.className=i===0?'fault':/^\s+at /.test(line)?'frame':''
  line.split(/(\b[45]\d\d\b|[\w.-]+:\d+:\d+|\bPOST\b|\bGET\b)/g).forEach((part,n)=>{
   const piece=document.createElement(n%2?'mark':'span')
   piece.textContent=part
   row.append(piece)
  })
  fragment.append(row)
  if(i<lines.length-1)fragment.append('\n')
 })
 paint.replaceChildren(fragment,'\u200b')
 $('input').onscroll()
}
$('input').onscroll=()=>{$('paint').scrollTop=$('input').scrollTop}
function preview(){
 const doc=$('rendered')
 doc.replaceChildren()
 const text=$('output').value.trim()
 if(!text){
  doc.innerHTML=icon('doc')
  doc.append(tr('Build a report to preview it here.','Создайте отчёт для просмотра.'))
  return
 }
 if(text.length>24000||text.split('\n',501).length>500){
  const plain=document.createElement('code')
  plain.textContent=text
  doc.append(plain)
  return
 }
 for(const line of text.split('\n')){
  if(!line.trim())continue
  const tag=line.startsWith('# ')?'h3':line.startsWith('## ')?'h4':line.startsWith('>')?'code':line.startsWith('**')?'aside':'p'
  const node=document.createElement(tag)
  node.textContent=line.replace(/^(?:#{1,2} |> ?)/,'').replace(/^\*\*(.+?)\*\* /,'$1 · ').replace(/^- \[ \] /,'☐  ')
  doc.append(node)
 }
}
function setMode(i){
 group('mode',i)
 $('rendered').hidden=!!i
 $('output').hidden=!i
 if(!i)preview()
 const target=i?$('output'):$('rendered')
 animate(target,[{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],260)
}
Array.from($('mode').children,(b,i)=>b.onclick=()=>setMode(i))
function refreshEditor(){
 paintLog()
 preview()
 $('copy').disabled=$('editorExport').disabled=!$('output').value.trim()
}
$('output').oninput=()=>{$('copy').disabled=$('editorExport').disabled=!$('output').value.trim()}
function build(){
 if($('output').value.trim()&&$('output').value!==draft($('input').value)&&!confirm(tr('Replace your edited draft?','Заменить отредактированный отчёт?')))return
  $('output').value=draft($('input').value)
 refreshEditor()
 setMode(0)
 $('rendered').scrollTop=0
 animate($('build').lastElementChild,[{transform:'none'},{transform:'translateX(8px)'},{transform:'none'}],400)
 animate($('rendered'),[{clipPath:'inset(0 0 100%)'},{clipPath:'inset(0)'}],440)
 $('status').textContent=$('output').value?tr('Draft ready. Review the details before sharing.','Черновик готов. Проверьте данные перед отправкой.'):tr('Paste an error first.','Сначала вставьте ошибку.')
}
$('build').onclick=build
$('input').oninput=()=>{$('output').value='';$('status').textContent='';refreshEditor()}
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 if(file.size>12000){$('status').textContent=tr('Choose a text file up to 12 KB.','Выберите файл до 12 КБ.');return}
 try{$('input').value=await file.text();build()}catch{$('status').textContent=tr('Cannot read file.','Ошибка чтения файла.')}
}
$('copy').onclick=async()=>{
 if(!$('output').value.trim())return build()
 try{await navigator.clipboard.writeText($('output').value);$('copy').firstElementChild.innerHTML=icon('check');setTimeout(()=>$('copy').firstElementChild.innerHTML=icon('copy'),1600);$('status').textContent=tr('Copied.','Скопировано.')}
 catch{setMode(1);$('output').select();$('status').textContent=tr('Press Ctrl+C or ⌘C to copy.','Нажмите Ctrl+C или ⌘C.')}
}
document.querySelectorAll('.export').forEach(btn=>btn.onclick=()=>{
 const content=btn.closest('.shell')?draft(samples[index][0]):$('output').value
 if(!content.trim())return build()
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/markdown'}));a.download='horzen-report.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
})
const traces=[
 ["TypeError: Cannot read properties of","undefined (reading 'total')","","  at getTotal (cart.ts:47:12)","  at Checkout (Checkout.tsx:82:9)","  at renderWithHooks (react-dom.js:16305)","","POST /checkout    500    184 ms"],
 ["HTTP 413 Payload Too Large","POST /uploads","","  Content-Type: image/png","  Content-Length: 21000000","","  21 MB    413    rejected","   1 MB    201    created"],
 ["HTTP 503 Service Unavailable","GET /catalog","","  timestamp: 09:01:27 UTC","  event: deployment completed","  upstream: unknown","","GET /catalog    503    317 ms"]
]
const samples=traces.map((lines,i)=>[lines.join('\n'),...titles[i]])
const observed=[
 ['Checkout fails when getTotal reads total from an undefined value in cart.ts at line 47.','При оформлении заказа getTotal читает total у значения undefined в строке 47 файла cart.ts.'],
 ['The upload accepts a 1 MB file but rejects a 21 MB file with HTTP 413.','Файл 1 МБ загружается, а при загрузке 21 МБ сервер возвращает HTTP 413.'],
 ['GET /catalog returns HTTP 503 after deployment. The upstream service is unknown.','После релиза GET /catalog возвращает HTTP 503. Источник сбоя неизвестен.']
]
const animate=(el,frames,duration=550,delay=0)=>{
 if(!root.classList.contains('still'))return el.animate(frames,{duration,delay,easing:'cubic-bezier(.2,.72,.22,1)',fill:'backwards'})
}
function play(){
 document.querySelectorAll('.shell *').forEach(node=>node.getAnimations().forEach(a=>a.cancel()))
 Array.from($('source').children,(node,i)=>animate(node,[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],380,i*54))
 animate(document.querySelector('.bridge img'),[{transform:'scale(.8)'},{transform:'scale(1.22)',filter:'brightness(2)'},{transform:'scale(1)'}],640,310)
 Array.from($('report').children,(node,i)=>animate(node,[{opacity:0,transform:'translateX(-10px)'},{opacity:1,transform:'none'}],470,500+i*86))
}
function select(i,load=true){
 index=i
 $('symbol').textContent=i?'{}':'JS'
 $('source').replaceChildren(...traces[i].map((line,n)=>{
  const el=document.createElement('div')
  el.className='line'+(n===[3,6,7][i]?' hit':'')
  el.dataset.line=n+1
  const item=document.createElement('span')
  line.split(/(\w+\.\w+:\d+(?::\d+)?|HTTP \d+|POST|GET)/g).forEach((part,k)=>{
   const frag=document.createElement(k%2?'mark':'span');frag.textContent=part;item.append(frag)
  })
  el.append(item);return el
 }))
 const raw=samples[i][0]
 const check=suggestion(raw)
 $('report').innerHTML=`<div class="tags"><span>${['TypeError','HTTP 413','HTTP 503'][i]}</span> HZ-10${i+4}</div><h3>${samples[i][ru?2:1]}</h3><b>${tr('Observed behavior','Наблюдение')}</b><p>${observed[i][+ru]}</p><b>${tr('What to check','Что проверить')}</b><p>${check}</p>`
 if(load){$('input').value=raw;$('output').value=draft(raw);$('status').textContent='';refreshEditor();setMode(0);$('rendered').scrollTop=0}
}
function modified(){
 const raw=$('input').value
 return (raw && !samples.some(s=>s[0]===raw)) || ($('output').value && $('output').value!==draft(raw))
}
function loadExample(i){
 if(modified()&&!confirm(tr('Replace your current log and draft with this example?','Заменить текущий лог и черновик примером?')))return false
 $('cases').selectedIndex=i
 select(i)
 return true
}
$('cases').onchange=e=>{select(e.target.selectedIndex,!modified());play()}
$('replay').onclick=play
$('edit').onclick=()=>loadExample(index)
$('copySample').onclick=async()=>{
 try{
  await navigator.clipboard.writeText(draft(samples[index][0]))
  $('copySample').innerHTML=icon('check')
  setTimeout(()=>$('copySample').innerHTML=icon('copy'),1600)
 }catch{if(!loadExample(index))return;location.hash='assistant';setMode(1);$('output').select()}
}
const reveal=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){
  animate(e.target,[{opacity:.45,transform:'translateY(12px)'},{opacity:1,transform:'none'}],440)
  reveal.unobserve(e.target)
 }
},{threshold:0,rootMargin:"90px"})
document.querySelectorAll('.space,#waitlist').forEach(s=>reveal.observe(s))
$('questions').addEventListener('click',e=>{
 const d=e.target.closest('details')
 if(!d||e.target.tagName!=='SUMMARY'||root.classList.contains('still'))return
 e.preventDefault()
 const p=d.querySelector('p')
 if(p.getAnimations().length)return
 const close=d.open
 d.open=true
 const frames=[{height:'0',opacity:0},{height:p.offsetHeight+'px',opacity:1}]
 const animation=animate(p,close?frames.reverse():frames,340)
 animation.onfinish=()=>{d.open=!close}
})
const steps=[
 ['Paste the error','Start with a log line, stack trace or failed request.','Вставьте ошибку','Начните со строки лога, стека вызовов или сбойного запроса.'],
 ['Check the evidence','Review the error code and source location. Verify the suggested checks.','Сверьте факты','Проверьте код ошибки, строку в файле и предложенные проверки.'],
 ['File the issue','Add reproduction steps and paste the Markdown into your issue tracker.','Создайте задачу','Дополните шаги воспроизведения и перенесите Markdown в трекер задач.']
]
const faq=[
 ['Does the demo send my logs anywhere?','No. Processing happens in this tab. Remove private data before importing logs or sharing a draft.','Куда отправляются логи?','Обработка идёт в этой вкладке. Удалите личные данные и ключи до импорта и публикации.'],
 ['Where does AI come in?','The preview uses pattern matching. We plan to use Claude on Amazon Bedrock to summarize longer traces and flag gaps in the evidence.','Где используется ИИ?','В демо работают локальные правила. Для разбора длинных логов и поиска недостающих деталей планируем использовать Claude в Amazon Bedrock.'],
 ['Can I send reports to GitHub or Jira?','Copy or export the draft, then create an issue in your tracker. Horzen never files a ticket automatically.','Можно создать задачу в GitHub или Jira?','Скопируйте или скачайте черновик и вставьте его в новую задачу. Horzen не отправляет отчёты автоматически.']
]
function searchExamples(){
 const term=$('search').value.toLowerCase().trim()
 $('matches').replaceChildren()
 if(!term)return
 samples.forEach(([raw,en,r],i)=>{
  if(!(raw+en+r).toLowerCase().includes(term))return
  const b=document.createElement('button')
  b.textContent=tr(en,r)
  b.onclick=()=>{if(loadExample(i)){$('search').value='';searchExamples();$('input').focus()}}
  $('matches').append(b)
 })
 if(!$('matches').childElementCount)$('matches').textContent=tr('No matching examples','Примеры не найдены')
}
$('search').oninput=searchExamples
const screens=[
 ['inbox','Error inbox','Список ошибок','Spot the spike in checkout errors and open HZ-104 to investigate.','На графике виден всплеск ошибок. Открываем HZ-104, чтобы разобраться в сбое.'],
 ['trace','Trace explorer','Стек вызовов','Jump from the failed checkout to getTotal in cart.ts, line 47.','Находим место сбоя в функции getTotal — строка 47 файла cart.ts.'],
 ['report','Report editor','Редактор отчёта','Add verified reproduction steps and expected behavior before copying the report.','Добавляем проверенные шаги и ожидаемое поведение перед копированием отчёта.']
]
const warmGallery=new IntersectionObserver(([entry],observer)=>{
 if(!entry.isIntersecting)return
 observer.disconnect()
 for(const [file] of screens.slice(1)){
  const img=new Image()
  img.src=file+'.png?v=79605eb-1'
  img.decode().catch(()=>{})
 }
},{rootMargin:'500px'})
warmGallery.observe($('tour'))
let view=0
function showScreen(i){
 view=i
 const [file,en,r,caption,description]=screens[i]
 group('views',i)
 $('views').style.setProperty('--page',i)
 $('photoTitle').textContent=tr(en,r)
 $('count').textContent=(i+1)+' / '+screens.length
 $('shot').alt=tr(en,r)
 $('shot').src=file+'.png?v=79605eb-1'
 $('screen').ariaLabel=tr('Enlarge ','Увеличить — ')+tr(en,r)
 $('caption').textContent=tr(caption,description)
 $('shot').getAnimations().forEach(a=>a.cancel())
 animate($('shot'),[{opacity:.76,transform:'translateY(4px)'},{opacity:1,transform:'none'}],430)
}
function syncZoom(){
 $('large').src=$('shot').src
 $('large').alt=$('shot').alt
 $('zoom').ariaLabel=$('shot').alt
 $('large').parentElement.scrollTo(0,0)
 $('large').getAnimations().forEach(a=>a.cancel())
 animate($('large'),[{opacity:.75},{opacity:1}],280)
}
$('screen').onclick=()=>{syncZoom();$('zoom').showModal()}
$('zoom').onclick=e=>{if(e.target===$('zoom'))$('zoom').close()}
function cycle(delta){
 showScreen((view+delta+screens.length)%screens.length)
 if($('zoom').open)syncZoom()
 else $('views').children[view].focus({preventScroll:true})
}
$('prevShot').onclick=()=>cycle(-1)
$('nextShot').onclick=()=>cycle(1)
$('views').onkeydown=$('zoom').onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault()
  cycle(e.key==='ArrowRight'?1:-1)
 }
}
const excerpt=['POST /checkout    500','duration=184ms','user=demo@example.com','token=example_only','source=cart.ts:47:12']
function maskExample(active){
 $('redact').hidden=false
 $('redact').setAttribute('aria-checked',active)
 let changed=0
 $('excerpt').replaceChildren(...excerpt.map((line,i)=>{
  const row=document.createElement('span')
  row.dataset.num=i+1
  const masked=scrub(line)
  const first=line.indexOf('=')+1
  const value=document.createElement('mark')
  value.textContent=(active?masked:line).slice(first)
  if(masked!==line){
   changed++
   value.className=active?'safe':'exposed'
   animate(value,[{opacity:.2,filter:'blur(5px)'},{opacity:1,filter:'none'}],320)
  }
  row.append(line.slice(0,first),value)
  return row
 }))
 $('maskStatus').innerHTML=icon(active?'lock':'activity')+(active?tr(changed+' fields masked','Скрыто полей — '+changed):tr('Original sample','Исходный пример'))
}
$('redact').onclick=()=>maskExample($('redact').getAttribute('aria-checked')!=='true')
// Sample event counts per minute, 08:30–09:30 UTC (inclusive).
const signals=['TypeError','HTTP 413','HTTP 503']
const counts=[
 [4,3,5,4,3,5,6,5,5,9,14,42,60,38,18,13,12,10,7,6,5,3,3,5,6,4,6,7,10,18,38,46,29,14,9,7,7,6,4,4,5,7,6,4,6,8,9,17,14,9,6,5,6,8,9,14,31,23,10,6,5],
 [2,3,2,2,4,4,3,3,4,4,6,13,21,16,11,7,6,4,4,3,3,2,3,5,4,3,4,5,6,8,13,23,20,16,14,9,6,4,3,3,4,5,6,14,35,51,33,25,23,16,10,8,5,6,4,9,16,10,5,3,2],
 [7,5,4,5,8,6,4,6,7,7,9,22,37,28,13,10,8,7,7,5,4,6,8,10,7,7,9,12,19,30,63,74,48,29,25,18,12,10,12,9,7,6,6,8,12,25,18,13,10,7,9,7,6,9,12,26,49,54,26,16,13]
]
const peaks=counts.map(series=>series.indexOf(Math.max(...series)))
const minuteLabel=i=>new Date((510+i)*60000).toISOString().slice(11,16)
const signalPaths=counts.map(series=>{
  const y=i=>240-3*series[i]
  let d='M0 '+y(0)
  for(let i=1;i<series.length;i++){
   const mid=i*16-8
   const slope=j=>(series[j+1]-series[j])*(series[j]-series[j-1])>0?(y(j+1)-y(j-1))/5:0
   d+=' C'+(mid-2)+' '+(y(i-1)+slope(i-1))+' '+(mid+2)+' '+(y(i)-slope(i))+' '+i*16+' '+y(i)
  }
  return d
})
function eventGraph(){
 const defs=[],paths=[]
 signalPaths.forEach((d,k)=>{
  defs.push('<linearGradient id="fade'+k+'" x2="0" y2="1"><stop stop-color="var(--s'+k+')" stop-opacity=".38"/><stop offset="1" stop-color="var(--s'+k+')" stop-opacity=".015"/></linearGradient>')
  paths.push('<path d="'+d+' V240 H0Z" fill="url(#fade'+k+')" stroke="none"/><path d="'+d+'" stroke="var(--s'+k+')" vector-effect="non-scaling-stroke" stroke-width="2.7"/>')
 })
 return '<svg class="eventGraph" viewBox="0 0 960 240" preserveAspectRatio="none" aria-hidden="true"><defs>'+defs.join('')+'</defs>'+paths.join('')+'</svg>'
}
let pinned=peaks[2],inspected
$('inspect').innerHTML='<b></b>'+signals.map((s,n)=>'<span style="--accent:var(--s'+n+')">'+s+'<strong></strong></span>').join('')
const values=$('inspect').querySelectorAll('strong')
function inspectMinute(i){
 if(inspected===i)return
 inspected=i
 const x=i/60*100
 $('plot').style.setProperty('--point',x+'%')
 $('inspect').style.left='clamp(0px,calc('+x+'% + 14px),100% - 142px)'
 if(x>54)$('inspect').style.left='max(0px,calc('+x+'% - 156px))'
 $('inspect').firstElementChild.textContent=minuteLabel(i)+' UTC'
 values.forEach((el,n)=>el.textContent=counts[n][i])
 Array.from($('cursor').children,(dot,n)=>dot.style.bottom=counts[n][i]*1.25+'%')
}
function pinMinute(i){
 pinned=i
 $('seek').value=i
 $('seek').setAttribute('aria-valuetext',minuteLabel(i)+' UTC, '+signals.map((s,n)=>s+' '+counts[n][i]).join(', '))
 inspectMinute(i)
 group('peaks',peaks.indexOf(i))
}
$('curves').innerHTML=eventGraph()
$('seek').oninput=e=>pinMinute(+e.target.value)
$('seek').onpointermove=e=>{
 if(e.pointerType!=='mouse'||e.buttons)return
 const rect=e.currentTarget.getBoundingClientRect()
 inspectMinute(Math.round(Math.min(1,Math.max(0,(e.clientX-rect.left)/rect.width))*60))
}
$('seek').onpointerleave=()=>inspectMinute(pinned)
$('seek').onfocus=()=>inspectMinute(pinned)
function chartLabels(){
 $('seek').ariaLabel=tr('Errors per minute','Ошибок в минуту')
 $('peaks').replaceChildren(...signals.map((signal,n)=>{
  const b=document.createElement('button')
  b.style.setProperty('--accent','var(--s'+n+')')
  const peak=counts[n][peaks[n]]
  b.innerHTML='<svg viewBox="0 -8 960 264" preserveAspectRatio="none" aria-hidden="true"><path d="'+signalPaths[n]+'" vector-effect="non-scaling-stroke"/></svg><span>'+signal+'</span><strong>'+peak+'</strong>'
  b.title=tr('Jump to peak','К пику ошибок')+' · '+minuteLabel(peaks[n])+' UTC'
  b.ariaLabel=signal+' '+peak+' · '+b.title
  b.onclick=()=>pinMinute(peaks[n])
  return b
 }))
 pinMinute(pinned)
}

function tourLabels(){
 chartLabels()
 $('prevShot').ariaLabel=tr('Previous screen','Предыдущий экран')
 $('nextShot').ariaLabel=tr('Next screen','Следующий экран')
 $('closeShot').ariaLabel=tr('Close','Закрыть')
 $('views').replaceChildren(...screens.map(([,en,r],i)=>{
  const button=document.createElement('button')
  button.innerHTML='<span>0'+(i+1)+'</span>'+tr(en,r)
  button.onclick=()=>showScreen(i)
  return button
 }))
 showScreen(view)
 maskExample($('redact').getAttribute('aria-checked')==='true')
 $('scenarios').replaceChildren(...titles.map(([en,r],i)=>{
  const button=document.createElement('button')
  button.style.setProperty('--accent','var(--s'+i+')')
  button.innerHTML='<time>'+minuteLabel(peaks[i])+'</time><span>'+signals[i]+'</span><strong>'+tr(en,r)+'</strong><b>'+tr('Open log','Открыть лог')+icon('arrow')+'</b>'
  button.onclick=()=>{
   if(!loadExample(i))return
   pinMinute(peaks[i])
   $('assistant').scrollIntoView()
   $('input').focus({preventScroll:true})
  }
  return button
 }))
}

function translate(){
 tourLabels()
 $('search').placeholder=tr('Search sample logs','Поиск по примерам')
 searchExamples()
 root.lang=ru?'ru':'en';$('lang').firstElementChild.textContent=ru?'RU':'EN'
 document.querySelectorAll('[data-ru]').forEach(el=>{el.dataset.en??=el.innerHTML;el.innerHTML=ru?el.dataset.ru:el.dataset.en})

 const k=ru?2:0
 $('steps').innerHTML=steps.map((s,i)=>`<article><b>0${i+1}</b><div class="mini" aria-hidden="true">${icon(['terminal','search','doc'][i])}<div>${['TypeError','cart.ts:47:12','HZ-104.md'][i]}<div class="streak"></div></div></div><h3>${s[k]}</h3><p>${s[k+1]}</p></article>`).join('')
 $('questions').innerHTML=faq.map(s=>`<details><summary>${s[k]}</summary><p>${s[k+1]}</p></details>`).join('')
}
$('lang').onclick=()=>{const unchanged=$('output').value===draft($('input').value);ru=!ru;translate();select(index,false);if(unchanged)$('output').value=draft($('input').value);refreshEditor();$('status').textContent=''}
translate();select(0)
