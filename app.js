const el=id=>document.getElementById(id)
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
function link(url,label){
 return /^https?:\/\//i.test(url)?`<a class="link" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`:''
}
const icons=[
'<path d="M6 26 16 6 34 12 40 32 20 40Z M6 26 34 12 20 40 16 6 40 32Z"/>',
'<path d="M6 17 17 11 28 17V30L17 37 6 30ZM28 17 39 11M28 30 39 37M10 20V28M17 15 24 19"/>',
'<path d="M4 24H13L19 10 26 38 32 24H44 M7 15V8H15 M33 8H41V15 M7 33V40H15 M33 40H41V33"/>']
const pages={index:['首页','Home'],research:['研究方向','Research'],team:['团队介绍','People'],publications:['研究成果','Publications'],activities:['团队活动','Activities'],data:['数据共享','Data Sharing'],contact:['联系团队','Contact']}
const offline=!!window.snapshot
const href=(id,anchor='')=>offline?'#'+id+'/'+anchor:id+'.html'+(anchor?'#'+anchor:'')
const go=(id,title,anchor='')=>`<a class="link" href="${href(id,anchor)}">${esc(title)} →</a>`
const badge=x=>x.demo?'<span class="badge">示例</span>':''
function photoSrc(path){
 const src=String(path).replace(/^\/?images\//,'images/')
 return esc(window.embeddedPhotos?.[src]||src)
}
function portrait(x){
 return x.photo?`<figure class="portrait"><img src="${photoSrc(x.photo)}" alt="${esc(x.title)}${x.demo?'示例':''}照片">${x.demo?'<figcaption>示例配图</figcaption>':''}</figure>`:''
}
function gallery(x){
 return (x.gallery||[]).filter(g=>g.image).map(g=>`<figure class="eventPhoto"><img src="${photoSrc(g.image)}" alt="${esc(g.caption||x.title)}"><figcaption>${x.demo?'示例配图 · ':''}${esc(g.caption||x.title)}</figcaption></figure>`).join('')
}
function render(d){
 const [route,target]=offline?location.hash.slice(1).split('/'):[document.querySelector('main').dataset.page,location.hash.slice(1)]
 const types={news:['index','新闻详情','News'],activities:['activities','活动详情','Activities'],datasets:['data','数据详情','Datasets'],people:['team','个人主页','Profile']}
 const detail=route==='detail'
 const params=new URLSearchParams(offline?target:location.search)
 const type=params.get('type')
 const info=Object.hasOwn(types,type)?types[type]:null
 const page=detail?(info?.[0]||'index'):Object.hasOwn(pages,route)?route:'index'
 function item(k,x,label){
  const query=new URLSearchParams({type:k,id:x.slug||x.title})
  const url=offline?'#detail/'+query:'detail.html?'+query
  return `<a class="${label?'link':'entry'}" href="${esc(url)}">${esc(label||x.title)}</a>`
 }
 const home=page==='index'
 document.title=d.lab+' · '+(home?d.name:pages[page][0])
 el('brand').alt=d.lab+' · '+d.english+' · '+d.name
 document.querySelector('.brand').href=href('index')
 const nav=document.querySelector('nav')
 nav.innerHTML=Object.entries(pages).map(([k,[name]])=>`<a href="${href(k)}" ${page===k?'aria-current="page"':''}>${name}</a>`).join('')
 nav.classList.remove('open')
 el('menu').setAttribute('aria-expanded','false')
 el('menu').onclick=()=>el('menu').setAttribute('aria-expanded',nav.classList.toggle('open'))
 document.querySelector('.hero').classList.toggle('compact',!home)
 el('lead').innerHTML=home?`<div class="tag">${esc(d.lab)}　 /　 AI FOR SCIENCE</div><h1>${esc(d.name).replace(/研究团队$/,'<br>研究团队')}</h1><div class="en">${esc(d.english)}</div><p>${esc(d.intro)}</p><a class="cta" href="${href('research')}">探索研究方向　→</a><a class="more" href="${href('team')}">了解团队　→</a>`:`<div class="tag">${esc(d.lab)}　 /　 ${pages[page][1]}</div><h1>${pages[page][0]}</h1>`
 el('sections').innerHTML=''
 function block(title,en,body,id=''){
 el('sections').insertAdjacentHTML('beforeend',`<section id="${id}"><h2>${esc(title)}<small>${esc(en)}</small></h2>${body}</section>`)
 }
 function rows(items,k){return items.map(x=>`<div class="row"><strong>${esc(x.label)}${badge(x)}</strong><div><h3>${k?item(k,x):esc(x.title)}</h3><p>${esc(x.text)}</p>${link(x.url,'查看原文')}</div></div>`).join('')}
 const papers=d.papers||[],patents=d.patents||[],all=papers.concat(patents),people=d.people||[],research=d.research||[]
 const news=[...(d.news||[])].sort((a,b)=>String(b.label).localeCompare(String(a.label),'zh',{numeric:true}))
 if(detail){
  const x=info&&(d[type]||[]).find(v=>(v.slug||v.title)===params.get('id'))
  document.querySelector('.hero').classList.add('compact')
  document.title=(x?.title||'内容未找到')+' · '+d.lab
  el('lead').innerHTML=`<div class="tag">${esc(d.lab)}　 /　 ${esc(info?.[2])}</div><h1>${esc(info?.[1]||'内容未找到')}</h1>`
  const back=go(page,'返回'+(type==='news'?'团队新闻':pages[page][0]),type==='news'?'latest':'')
  if(!x)block('内容已移除或链接无效','',back)
  else{
   const extra=type==='datasets'?`<h3>基本示例 · CSV</h3><pre>${esc(x.sample)}</pre><a class="link" download="sample.csv" href="data:text/csv;charset=utf-8,%EF%BB%BF${encodeURIComponent(x.sample||'')}">下载示例 CSV ↓</a><h3>已有成果${x.demo?'（示例）':''}</h3><p>${esc(x.output||'暂无公开成果')}</p>`:''
   const labels={news:'原文链接',activities:'活动相关链接',people:'访问外部个人主页',datasets:'访问完整数据资源'}
   block(x.title,'',`${type==='people'?portrait(x):''}<div class="kind">${esc([x.label,x.category,x.group].filter(Boolean).join(' · '))}${badge(x)}</div><p>${esc(x.text)}</p><p>${esc(x.body)}</p>${type==='activities'?gallery(x):''}${extra}${link(x.url,labels[type])}<div class="back">${back}</div>`,'record')
  }
 }else{
 if(page==='activities'){
  const events=[...(d.activities||[])].sort((a,b)=>String(b.label).localeCompare(String(a.label),'zh',{numeric:true}))
  block('活动纪实','Lab life & exchange',events.map(x=>`<div class="row"><strong>${esc(x.label)}</strong><div><span class="kind">${esc(x.category)}</span>${badge(x)}<h3>${item('activities',x)}</h3><p>${esc(x.text)}</p>${item('activities',x,'活动详情 →')}</div></div>`).join('')||'暂无活动','events')
 }
 if(page==='data'){
  const resources=d.datasets||[]
  block('共享资源','Datasets',resources.map((x,i)=>`<article class="dataset"><div><span class="kind">DATASET 0${i+1}</span>${badge(x)}<h3>${item('datasets',x)}</h3><p>${esc(x.text)}</p><h4>已有成果${x.demo?'（示例）':''}</h4><p>${esc(x.output||'暂无公开成果')}</p>${item('datasets',x,'数据详情 →')}</div><div><h4>基本示例 · CSV</h4><pre>${esc(x.sample)}</pre><a class="link" download="sample-${i+1}.csv" href="data:text/csv;charset=utf-8,%EF%BB%BF${encodeURIComponent(x.sample||'')}">下载示例 CSV ↓</a></div></article>`).join('')||'暂无共享资源')
 }
 if(home){
 block('研究方向','Research',`<div class="grid">${research.map((r,i)=>`<article><svg width="44" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2">${icons[i%3]}</svg><b>0${i+1}</b><h3>${esc(r.title)}</h3><div class="sub">${esc(r.en)}</div><p>${esc(r.text)}</p>${go('research','详细介绍', 'topic'+i)}</article>`).join('')}</div>`)
 if(news.length)block('团队新闻','News',rows(news.slice(0,3),'news')+(news.length>3?`<details><summary><span>更多新闻 ↓</span><span>收起新闻 ↑</span></summary>${rows(news.slice(3),'news')}</details>`:''),'latest')
 const picks=all.filter(x=>x.featured)
 block('精选成果','Highlights',rows((picks.length?picks:all).slice(0,4))+go('publications','全部论文与专利'))
 block('招生说明','Join us','<p>'+esc(d.admit)+'</p>'+go('contact','联系团队'))
 }
 if(page==='research')research.forEach((r,i)=>{
 const works=all.filter(x=>x.key&&x.key===r.key)
 block(r.title,r.en,`<p>${esc(r.text)}</p><h3>研究重点</h3><p>${esc(r.detail)}</p><h3>研究方法与评估</h3><p>${esc(r.method)}</p>${works.length?'<h3>代表性成果</h3>'+rows(works):''}${go('publications','浏览全部成果')}`,'topic'+i)
 })
 if(page==='team'){
 block('关于我们','About us','<p>'+esc(d.about)+'</p>')
 for(const group of new Set(people.map(x=>x.group)))block(group,'','<div class="grid">'+people.filter(x=>x.group===group).map(x=>`<article class="person">${portrait(x)}<h3>${item('people',x)} ${badge(x)}</h3><p>${esc(x.text)}</p>${item('people',x,'个人主页 →')}</article>`).join('')+'</div>')
 }
 if(page==='publications'){
 const topics=new Map(research.map(r=>[r.key,r.title]))
 const year=p=>String(p.label??'').trim()||'年份待定'
 const topic=p=>topics.get(p.key)||p.key||'未分类'
 const years=[...new Set(papers.map(year))].sort((a,b)=>b.localeCompare(a,'zh',{numeric:true}))
 const subjects=[...new Set(papers.map(topic))]
 function group(title,key,values){
   return `<div role="group" aria-label="${title}"><strong>${title}</strong>${['',...values].map(v=>`<button data-field="${key}" value="${esc(v)}">${esc(v||'全部')}</button>`).join('')}</div>`
 }
 block('学术论文','Papers',`<div id="filters">${group('发表年份','year',years)}${group('研究主题','topic',subjects)}</div>
 <div class="counts"><span id="count" role="status"></span><button id="clear">清除筛选</button></div><div id="results"></div>`+link(d.scholar,'Google Scholar 学术主页'))
 const selected={year:'',topic:''}
 function update(){
   const matches=papers.filter(p=>(!selected.year||year(p)===selected.year)&&(!selected.topic||topic(p)===selected.topic))
   el('filters').querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',selected[btn.dataset.field]===btn.value))
   el('count').textContent='显示 '+matches.length+' 篇，共 '+papers.length+' 篇'
   el('clear').disabled=!selected.year&&!selected.topic
   el('results').innerHTML=rows(matches)||'<p>暂无符合条件的论文，请更换年份或研究主题。</p>'
 }
 el('filters').onclick=e=>{
   const btn=e.target.closest('button')
   if(btn){selected[btn.dataset.field]=btn.value;update()}
 }
 el('clear').onclick=()=>{selected.year=selected.topic='';update()}
 update()
 block('专利','Patents',rows(patents)||'暂无公开专利')
 }
 if(page==='contact'){
 block('学术交流','Get in touch',`<h3>${esc(d.center)}</h3><p>${esc(d.join)}</p><p>${esc(d.address)}</p>${d.email?`<a class="link" href="mailto:${esc(d.email)}">${esc(d.email)}</a>`:'团队邮箱待公布'}`)
 block('招生说明','Join us','<p>'+esc(d.admit)+'</p>'+go('research','了解研究方向'))
 }
 }
 el('foot').innerHTML=`© ${esc(d.lab)}　 ·　${esc(d.center)}　 ${go('index','返回首页')}`
 if(target&&el(target))el(target).scrollIntoView()
 else if(offline)window.scrollTo(0,0)
}
if(offline){render(window.snapshot);window.onhashchange=()=>render(window.snapshot)}
else fetch('content.json').then(r=>r.json()).then(render).catch(()=>el('lead').textContent='无法读取网站内容，请通过 HTTP 服务访问。')
