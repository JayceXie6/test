const $ = id => document.getElementById(id);
const modes = {scan:'原始影印',raw:'繁体识读',simple:'简体原文',translation:'白话译文'};
const volumes = [null,...[1,2].map(v=>pages.filter(p=>p.vol===v))];
const label = p => `卷${p.vol===1?'一':'二'} · 第 ${p.n} 页`;
const url = (p,m) => `#read/${p.vol}/${p.n}/${m}`;
let current = pages[0], mode = 'scan';
for(const [n,name] of [[1,'封面与目录'],[3,'序跋与行谊'],[34,'目录与谱例'],[36,'恩命录'],[42,'藏圹录'],[52,'寿图录'],[54,'世系图']]){
  const a=document.createElement('a'); a.className='btn'; a.href=url(pages[n-1],'scan'); a.textContent=`${name} · ${n}`; $('contents').append(a);
}
function openPage(n){
  const p=volumes[current.vol][n-1];
  if(p) location.hash=url(p,mode);
}
$('volume').onchange=()=>location.hash=url(volumes[$('volume').value][0],'scan');
const viewer=$('viewer'), paper=$('paper'), sheet=$('sheet');
let single=matchMedia('(max-width:760px)').matches, left=false, zoom=100;
const canSplit=(p,m)=>m!=='translation' && (p.vol===1 ? p.n>=3 && p.n<=53 : p.n>=2);
const split=()=>single && canSplit(current,mode);
let largeTranslation=true, textZoom=100, imageZoom=100;
const isLargeText=()=>mode==='translation' && largeTranslation && !!current.paragraphs;
function turn(step){
  if(split() && (step>0 ? !left : left)){
    location.hash=url(current,mode)+(left?'':'/left');
    return;
  }
  const p=volumes[current.vol][current.n-1+step];
  if(p) location.hash=url(p,mode)+(step<0 && single && canSplit(p,mode)?'/left':'');
}
$('prev').onclick=$('back').onclick=()=>turn(-1);
$('next').onclick=$('more').onclick=()=>turn(1);
$('layout').onclick=()=>{
  if(mode==='translation'){
    largeTranslation=!largeTranslation;
    reader(current,mode);
    return;
  }
  single=!single; left=false;
  history.replaceState(null,'',url(current,mode));
  refreshView();
};
function refreshView(){
  // 两半页在版心处略有重叠，避免扫描偏移吃掉靠中间的字。
  if(split()) sheet.dataset.side=left?'left':'right';
  else delete sheet.dataset.side;
  const translation=mode==='translation' && !!current.paragraphs;
  $('layout').disabled=!translation && !canSplit(current,mode);
  $('layout').textContent=translation?(largeTranslation?'看原版':'大字版'):$('layout').disabled?'整页':split()?'看双页':'看单页';
  $('layout').setAttribute('aria-label',$('layout').textContent);
  $('position').textContent=label(current)+(split()?(left?' · 左':' · 右'):'');
  $('prev').disabled=$('back').disabled=current.n===1 && !left;
  $('next').disabled=$('more').disabled=current.n===volumes[current.vol].length && (!split()||left);
  setZoom(zoom);
  paper.scrollTop=0;
  paper.scrollLeft=mode==='translation'||sheet.hidden?0:paper.scrollWidth;
}
function setZoom(value,x=paper.clientWidth/2,y=paper.clientHeight/2){
  const old=zoom;
  zoom=Math.round(Math.min(300,Math.max(100,value)));
  $('ratio').textContent=zoom+'%'; $('minus').disabled=zoom<=100; $('plus').disabled=zoom>=300;
  sheet.style.width=zoom+'%';
  if(isLargeText()) textZoom=zoom;
  else imageZoom=zoom;
  $('copy').style.fontSize=(isLargeText()?24:20)*zoom/100+'px';
  $('scan').style.cursor=zoom>100?'grab':'zoom-in';
  if(old!==zoom){
    paper.scrollLeft=(paper.scrollLeft+x)*zoom/old-x;
    paper.scrollTop=(paper.scrollTop+y)*zoom/old-y;
  }
}
$('minus').onclick=()=>setZoom(zoom-25);
$('plus').onclick=()=>setZoom(zoom+25);
$('ratio').onclick=()=>setZoom(100);
let pinch,drag,suppressClick=false;
const distance=([a,b])=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
paper.addEventListener('touchstart',e=>{
  suppressClick=e.touches.length>1;
  if(e.touches.length===2) pinch={start:distance(e.touches),zoom};
},{passive:true});
paper.addEventListener('touchmove',e=>{
  suppressClick=true;
  if(!pinch || e.touches.length!==2)return;
  if(e.cancelable)e.preventDefault();
  const [a,b]=e.touches,rect=paper.getBoundingClientRect();
  setZoom(pinch.zoom*distance(e.touches)/pinch.start,(a.clientX+b.clientX)/2-rect.left,(a.clientY+b.clientY)/2-rect.top);
},{passive:false});
for(const event of ['touchend','touchcancel'])paper.addEventListener(event,()=>pinch=null);
$('scan').onpointerdown=e=>{
  if(e.pointerType!=='mouse'||e.button!==0)return;
  suppressClick=false;
  if(zoom===100 && paper.scrollHeight<=paper.clientHeight)return;
  e.target.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,left:paper.scrollLeft,top:paper.scrollTop};
};
$('scan').onpointermove=e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)>4)suppressClick=true;
  paper.scrollTo(drag.left-dx,drag.top-dy);
};
$('scan').onlostpointercapture=()=>drag=null;
let savedTop=0;
function expanded(on){
  if(viewer.classList.contains('expanded')===on)return;
  if(on){
    savedTop=viewer.getBoundingClientRect().top;
    $('viewerSlot').style.height=viewer.offsetHeight+'px';
  }
  viewer.classList.toggle('expanded',on);
  $('full').textContent=on?'退出':'全屏';
  if(!on){
    $('viewerSlot').style.height='';
    if(!$('read').hidden)window.scrollBy(0,viewer.getBoundingClientRect().top-savedTop);
  }
}
function closeViewer(){
  if(document.fullscreenElement===viewer)document.exitFullscreen().catch(()=>expanded(false));
  else expanded(false);
}
$('full').onclick=()=>{
  if(viewer.classList.contains('expanded'))return closeViewer();
  expanded(true);
  // 微信及部分手机不支持原生全屏时，仍保留占满视口的阅读层。
  if(document.fullscreenEnabled)viewer.requestFullscreen().catch(()=>{});
};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)expanded(false)});
document.addEventListener('keydown',e=>{
  if(!viewer.classList.contains('expanded'))return;
  if(e.key==='Escape')closeViewer();
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}
});
$('go').onclick=()=>{if($('num').reportValidity())openPage(Number($('num').value))};
$('num').required=true;
$('num').onkeydown=e=>{if(e.key==='Enter') $('go').click()};
$('scan').onclick=e=>{
  if(suppressClick && e.detail)return;
  const r=paper.getBoundingClientRect();
  if(e.detail)setZoom(zoom===100?175:100,e.clientX-r.left,e.clientY-r.top);
  else setZoom(zoom===100?175:100);
};
$('scan').onkeydown=e=>{if(e.key==='Enter') $('scan').click()};
function reader(p,requested){
  const available=k=>k==='scan'||p[k]||(k==='simple'&&p.simpleText);
  current=p; mode=Object.hasOwn(modes,requested)&&available(requested) ? requested:'scan';
  const max=volumes[p.vol].length;
  $('volume').value=p.vol; $('num').value=p.n; $('num').max=max; $('total').textContent='/ '+max;
  left=split() && location.hash.endsWith('/left');
  $('title').textContent=label(p)+(p.vol===1?'　'+p.title:'');
  $('tabs').replaceChildren();
  for(const [k,v] of Object.entries(modes)){
    const b=document.createElement('button'); b.textContent=v; b.disabled=!available(k); b.setAttribute('aria-pressed',k===mode);
    b.onclick=()=>location.hash=url(p,k)+(left&&canSplit(p,k)?'/left':''); $('tabs').append(b);
  }
  const textOnly=isLargeText() || (mode==='simple' && !!p.simpleText);
  zoom=isLargeText()?textZoom:imageZoom;
  $('hint').textContent=[p.label,p.vol===2?'本卷暂仅提供影印。':!p.translation?'世系图暂无译文，亲属关系以原图连线为准。':'',isLargeText()?'大字版 · 点＋可继续放大文字。':textOnly?'本页没有简体排版，展示自动转简文字稿。':'点图放大或还原。'].filter(Boolean).join('　');
  const img=$('scan');
  sheet.hidden=textOnly;
  if(!textOnly){
    img.alt=label(p)+' '+modes[mode];
    img.src='pages/'+(mode==='scan'?`${p.vol}-${p.n}.jpg`:p[mode]);
  }
  const copy=$('copy');
  copy.hidden=!textOnly;
  copy.classList.toggle('prose',isLargeText());
  copy.textContent=textOnly && !isLargeText()?p.simpleText:'';
  if(isLargeText()){
    const add=(tag,value)=>{const el=document.createElement(tag);el.textContent=value;copy.append(el)};
    add('h3',p.translationTitle);
    if(p.warning)add('small',p.warning);
    for(const paragraph of p.paragraphs)add('p',paragraph);
  }
  refreshView();
  $('correct').href=`#message/${p.vol}/${p.n}/${mode}`;
}
function route(){
  const [name,v,n,m]=location.hash.slice(1).split('/');
  const section=['intro','scenery','read','message'].includes(name)?name:'home';
  // 读谱内翻页或换版本时，以阅读框为锚点，抵消标题、提示换行带来的高度差。
  if(section!=='read')closeViewer();
  const reading = section==='read' && !$('read').hidden;
  const paperTop = reading && window.scrollY>0 ? Math.max(0,$('paper').getBoundingClientRect().top) : null;
  document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==section);
  document.querySelectorAll('nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+section));
  const p=volumes[Number(v)]?.[Number(n)-1];
  if(section==='read') reader(p||current,m||mode);
  if(section==='message'){
    $('status').textContent='';
    if(p){$('kind').value='族谱纠错'; $('ref').value=label(p)+' '+(Object.hasOwn(modes,m)?modes[m]:'')}
    else if($('kind').value==='族谱纠错'&&!$('form').elements.body.value){$('ref').value='';$('kind').selectedIndex=0}
  }
  if(paperTop!==null){
    window.scrollBy(0,$('paper').getBoundingClientRect().top-paperTop);
  }else if(!reading){
    window.scrollTo(0,0);
  }
}
window.addEventListener('hashchange',route); route();
// 仅正式域名使用线上接口，本机试用不外发。
const localMessages=location.origin==='http://127.0.0.1:8765';
const endpoint=localMessages?'/messages':location.origin==='https://baoshuchuanfang.com'
  ?'https://baoshuchuanfang-api.xiesijie1.workers.dev/messages':'';
if(endpoint){
  $('warning').textContent=localMessages?'本机试用：留言仅保存到这台电脑。':'留言和联系方式将经 Cloudflare 转发，可能在境外处理，保存至整理者的飞书多维表格。';
  $('submit').disabled=false;
  $('form').onsubmit=async e=>{
    e.preventDefault(); const data=Object.fromEntries(new FormData(e.target));
    if(!data.contact.trim()||!data.body.trim()){ $('status').textContent='请填写联系方式和留言内容。';return; }
    $('submit').disabled=true; $('status').textContent='正在提交…';
    try{
      const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      if(r.status===429){ $('status').textContent='提交过于频繁，请等一分钟再试。'; return; }
      if(!r.ok||!(await r.json()).saved) throw Error();
      e.target.reset(); $('status').textContent='留言已保存，谢谢！';
    }catch{ $('status').textContent='未能确认保存，请检查连接后再试。'; }
    finally{ $('submit').disabled=false; }
  };
}
