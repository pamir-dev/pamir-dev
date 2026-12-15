import fs from 'node:fs'
fs.mkdirSync('assets',{recursive:true})
const user='pamir-dev', icons=JSON.parse(fs.readFileSync('icons.json'))

const logo=fs.readFileSync('pamir.png').toString('base64')
async function get(path){
 const r=await fetch('https://api.github.com/'+path,{headers:{'User-Agent':'pamir-profile',...(process.env.GITHUB_TOKEN?{Authorization:'Bearer '+process.env.GITHUB_TOKEN}:{})}})
 if(!r.ok)throw Error(path+' '+r.status)
 return r.json()
}
const html=await (await fetch('https://github.com/users/'+user+'/contributions')).text()
const tips=new Map([...html.matchAll(/for="(contribution-day-component-[^"]+)"[^>]*>(No|[\d,]+) contribution/g)].map(m=>[m[1],Number(m[2].replaceAll(',',''))||0]))
const days=[...html.matchAll(/data-date="([\d-]+)" id="([^"]+)" data-level="(\d)"/g)].map(([,date,id,l])=>({date,l:+l,n:tips.get(id)})).sort((a,b)=>a.date.localeCompare(b.date))
if(days.length<350||days.some(d=>d.n===undefined))throw Error('Calendar format changed')
const repos=(await get('users/'+user+'/repos?per_page=100')).filter(r=>!r.private&&!r.fork&&r.name!==user)
const languages={}
for(const r of repos)for(const [k,n] of Object.entries(await get('repos/'+r.full_name+'/languages')))languages[k]=(languages[k]||0)+n
let best=0,end=0,run=0,total=0,active=0,week=Array(7).fill(0)
days.forEach(({date,n},i)=>{
 total+=n;active+=Number(n>0);week[(new Date(date).getUTCDay()+6)%7]+=n
 run=n?run+1:0;if(run>best){best=run;end=i}
})
console.log(days.length,total,active,best,days.at(-1))
const projects=[
 ['SpiceOps','Üç sunucumdaki Docker servislerini','tek panelden izliyorum.'],
 ['Guildock','Discord rolleri, moderasyon ve destek','talepleri için yönetim paneli.'],
 ['Note2Flow','Hızlı notları görevlere dönüştürüp','cihazlar arasında eşitliyor.'],
 ['Queract','RSS yazılarını ve YouTube videolarını','aynı okuma akışında topluyor.']]
const links=[['GitHub','https://github.com/pamir-dev'],['LinkedIn','https://www.linkedin.com/in/pamirdemirtas/'],['Instagram','https://www.instagram.com/pamirdemirtas/'],['X','https://x.com/pamirdemirtas']]
const loop=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
for(const light of [false,true]){
 const [bg,line,fg,mut,accent,mid,low]=light?['#faf8ff','#e5def6','#211832','#605276','#6928c6','#9461df','#ccb5f5']:['#130e21','#2b213e','#f7f3ff','#b9a9d5','#c197ff','#9054ef','#55318a']
 const box=(x,y,w,h,c=line,r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const txt=(x,y,s,size=18,c=fg,b=500)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="${b}">${s}</text>`
 const anim=(s,t=0,a='pop')=>`<g style="animation:${a} 10s ${t.toFixed(2)}s infinite both">${s}</g>`
 let md='',preview=''
 function card(id,w,h,alt,body,width=100,url=''){
 const file='assets/'+id+(light?'-light':'')+'.svg'
 fs.writeFileSync(file,`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Segoe UI,Arial,sans-serif"><title>${alt}</title><style>
 g:not([transform]){transform-box:fill-box;transform-origin:center}
 @keyframes pop{0%,87%,100%{opacity:0;transform:scale(.2)}6%,79%{opacity:1;transform:scale(1)}}
 @keyframes drop{0%,87%,100%{opacity:0;transform:translateY(-14px)}6%,79%{opacity:1;transform:none}}
 @keyframes flip{0%,87%,100%{opacity:0;transform:scaleX(0)}6%,79%{opacity:1;transform:none}}
 @media(prefers-reduced-motion:reduce){g{animation:none!important}}
 </style>${box(0,0,w,h,bg,16)}${body}</svg>`)
 const image=`<picture><source media="(prefers-color-scheme: light)" srcset="assets/${id}-light.svg"><img width="${width}%" src="assets/${id}.svg" alt="${alt}"></picture>`
 if(!light)md+=(url?'<a href="'+url+'">'+image+'</a>':image)+(width===100?'\n\n':'\n')
 preview+=`<img width="${width}%" src="data:image/svg+xml;base64,${fs.readFileSync(file).toString('base64')}">`
 }
 const letters=['11110100011000111110100001000010000','01110100011000111111100011000110001','10001110111010110101100011000110001','11111001000010000100001000010011111','11110100011000111110101001001010001']
 let head=`<defs>
 <mask id="mark" maskUnits="userSpaceOnUse" x="0" y="0" width="1254" height="1254" style="mask-type:luminance">
 <image width="1254" height="1254" xlink:href="data:image/png;base64,${logo}"/></mask>
 <linearGradient id="chrome" x1="20%" y1="0%" x2="78%" y2="100%">
 ${(light?['#48158d','#9960eb','#4e18a9','#9861e6','#490ea7','#7635ce']:['#995aff','#eee1ff','#a96bff','#fcf9ff','#9252fa','#ddbaff']).map((c,i)=>`<stop offset="${[0,25,45,61,78,100][i]}%" stop-color="${c}"/>`).join('')}
 </linearGradient>
 <linearGradient id="beam"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <radialGradient id="mist"><stop stop-color="#883ffa" stop-opacity="${light?.13:.31}"/><stop offset="1" stop-color="#8238ff" stop-opacity="0"/></radialGradient>
 </defs><style>
 @keyframes shine{0%,12%{transform:translateX(0)}61%,100%{transform:translateX(1510px)}}
 @keyframes drift{0%,100%{transform:translateY(3px)}50%{transform:translateY(-4px)}}
 .float{animation:drift 5s ease-in-out infinite}
 .beam{animation:shine 5s ease-in-out infinite}
 </style>
 <circle cx="138" cy="130" r="130" fill="url(#mist)"/>
 <g class="float"><g transform="translate(3 9) scale(.206)">
 <g mask="url(#mark)"><rect width="1254" height="1254" fill="url(#chrome)"/>
 <g transform="skewX(-17)"><g class="beam"><rect x="-230" width="225" height="1254" fill="url(#beam)"/><rect x="8" width="38" height="1254" fill="url(#beam)" opacity=".65"/></g></g></g>`
 head+=`<defs>
 <radialGradient id="aura"><stop stop-color="#fff"/><stop offset=".16" stop-color="#dabcff" stop-opacity=".95"/><stop offset=".46" stop-color="#a365ff" stop-opacity=".52"/><stop offset="1" stop-color="#8736ff" stop-opacity="0"/></radialGradient>
 </defs><style>
 @keyframes glint{0%,60%,100%{opacity:.32;transform:scale(.68)}73%{opacity:1;transform:scale(1.17)}84%{opacity:.65;transform:scale(.95)}}
 @keyframes comet{0%{stroke-dashoffset:18;opacity:0}8%{opacity:1}58%{opacity:1}68%,100%{stroke-dashoffset:-102;opacity:0}}
 .spark{animation:glint 5s ease-in-out infinite}
 .trail{animation:comet 5s linear infinite}
 @media(prefers-reduced-motion:reduce){.trail{animation:none;opacity:0}.spark{opacity:.4}}
 </style>
 
 <g class="spark"><circle cx="632" cy="204" r="142" fill="url(#aura)"/><path fill="#fff" d="M632 93 Q636 199 724 204 Q636 209 632 315 Q628 209 540 204 Q628 199 632 93"/></g>
 <g class="spark" style="animation-delay:-2.4s"><circle cx="603" cy="644" r="105" fill="url(#aura)"/></g>
 ${[[65,15,'#792bff',.18],[36,11,'#9b54ff',.48],[19,8,'#c89aff',.92],[8,5,'#fff',1]].map(([w,len,c,o])=>`<path class="trail" d="M441 742 C238 709 366 546 760 470" pathLength="100" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${len} 140" style="animation-delay:${(15-len)*.0288}s"/>`).join('')}
 </g></g>`
 head+=txt(284,49,'@pamir-dev',18,accent,700)+txt(696,49,'İZMİR   /   TR',15,mut)
 head+=loop(29*7,i=>{
 const x=i%29,y=Math.floor(i/29),on=letters[Math.floor(x/6)][y*5+x%6]==='1'&&x%6<5
 return box(284+x*18,72+y*18,15,15,[line,line,line,low,line,low,mid][(i*31+x*y)%7])+anim(box(284+x*18,72+y*18,15,15,on?(y<4?fg:accent):line),x*.04+y*.025)
 })
 card('header',860,260,'Pamir Demirtaş · IT Operations · İzmir',head+txt(284,229,'Pamir Demirtaş   /   IT Operations &amp; Software',20,fg,600))
 const title=(n,s)=>txt(30,36,n,15,accent,700)+txt(73,37,s,19,fg,700)
 card('about',860,187,'Hakkımda',title('01','git log  —  hakkımda')+loop(3,i=>anim((i<2?box(39,74+i*39,2,39,mid):'')+box(34,68+i*39,12,12,accent)+txt(70,80+i*39,['Turknet’te servisleri izliyor, kesintilerin kaynağını araştırıyorum.','Evdeki üç sunucumda 26 container çalıştırıyorum.','Celeron ve Orange Pi’nin yanına 16 GB RAM’li güçlü bir Intel sunucu ekledim.'][i],19),i*.35,'flip')))
 card('stack',860,162,'Docker, Grafana, Datadog, New Relic, Jira, Git',title('02','Araçlar')+Object.entries(icons).map(([k,d],i)=>anim(box(30+i*135,57,124,84,line,10)+`<path fill="${accent}" transform="translate(${77+i*135} 69) scale(1.25)" d="${d}"/><text x="${92+i*135}" y="125" text-anchor="middle" fill="${fg}" font-size="16">${['Docker','Grafana','Datadog','New Relic','Jira','Git'][i]}</text>`,i*.17,'flip')).join(''))
 const stats=[total,active,best,repos.length,repos.reduce((s,r)=>s+r.stargazers_count,0)]
 card('stats',860,216,'GitHub katkıları ve açık depolar',title('03','GitHub')+txt(548,36,days[0].date+'  —  '+days.at(-1).date,16,mut)+loop(5,i=>{
 const x=32+i*163
 return loop(6,j=>loop(5,k=>anim(box(x+k*16,119-j*12,13,9,j<Math.round(6*Math.log1p(stats[i])/Math.log1p(Math.max(1,...stats)))?(j>3?accent:mid):line,2),i*.12+j*.08,'drop')))+txt(x,164,stats[i],28,fg,700)+txt(x,191,['Katkı','Aktif gün','Seri (gün)','Açık depo','Yıldız'][i],16,mut)
 }))
 const lang=Object.keys(languages).length>0
 const entries=lang?Object.entries(languages).sort((a,b)=>b[1]-a[1]):week.map((n,i)=>[['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'][i],n])
 if(entries.length>7)entries.splice(6,Infinity,['Diğer',entries.slice(6).reduce((s,e)=>s+e[1],0)])
 const sum=entries.reduce((s,e)=>s+e[1],0),colors=[accent,mid,'#7775ed','#e1baff','#b45cdb','#f59eea','#9386b8']
 let blocks='',p=0
 entries.forEach(([k,n],i)=>{const a=Math.round(100*p/(sum||1));p+=n;const b=Math.round(100*p/(sum||1));blocks+=loop(b-a,j=>anim(box(31+((a+j)%50)*16,60+Math.floor((a+j)/50)*16,13,13,colors[i]),(a+j)*.014))+box(31+i*115,113,10,10,colors[i])+txt(46+i*115,124,k+' %'+(b-a),14)})
 card('distribution',860,145,lang?'Kod dilleri':'Günlere göre katkılar',title('04',lang?'Açık depolardaki diller':'Katkıların günlere dağılımı')+blocks)
 const offset=new Date(days[0].date).getUTCDay()
 card('calendar',860,185,'En uzun katkı serisi '+best+' gün',title('05','En uzun seri  ·  '+best+' gün')+days.map(({l},i)=>anim(box(32+Math.floor((i+offset)/7)*15,60+((i+offset)%7)*15,12,12,i>end-best&&i<=end?(light?'#a30b81':'#f8adf3'):[line,low,mid,accent,accent][l]),i*.004)).join(''))
 projects.forEach(([name,a,b],i)=>card('project'+i,422,158,name+' — '+a+' '+b,txt(24,45,name,26,fg,700)+loop(9,j=>anim(box(360+j%3*11,22+Math.floor(j/3)*11,9,9,['111010111','101111010','110011110','010111101'][i][j]==='1'?accent:line,2),j*.07))+anim(txt(24,92,a,18)+txt(24,119,b,18,mut),.18,'drop'),49))
 md+='\n'
 links.forEach(([name,url],i)=>card('link'+i,206,58,name,anim(box(20,24,10,10,accent)+txt(43,36,name,19,fg,600)+txt(166,36,'↗',19,accent),i*.13),24,url))
 md+='\n'
 card('footer',860,77,'git push origin main',txt(26,45,'$ git push origin main',17)+loop(24,i=>anim(box(268+i*14,34,11,11,accent,2),i*.065))+anim(txt(633,45,'Everything up-to-date',16,mut),1.7))
 if(!light)fs.writeFileSync('README.md',md)
 fs.writeFileSync('../preview'+(light?'-light':'')+'.html','<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Pamir · GitHub</title><style>body{margin:20px auto;max-width:860px;background:'+(light?'#fff':'#08050f')+';display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px 0}</style>'+preview)
}

