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
$('prev').onclick=()=>openPage(current.n-1);
$('next').onclick=$('more').onclick=()=>openPage(current.n+1);
$('go').onclick=()=>{if($('num').reportValidity())openPage(Number($('num').value))};
$('num').required=true;
$('num').onkeydown=e=>{if(e.key==='Enter') $('go').click()};
$('scan').onclick=()=>{
  const large=$('scan').classList.toggle('large');
  $('paper').scrollLeft=large && mode!=='translation' ? $('paper').scrollWidth : 0;
};
$('scan').onkeydown=e=>{if(e.key==='Enter') $('scan').click()};
function reader(p,requested){
  const available=k=>k==='scan'||p[k]||(k==='simple'&&p.simpleText);
  current=p; mode=Object.hasOwn(modes,requested)&&available(requested) ? requested:'scan';
  const max=volumes[p.vol].length;
  $('volume').value=p.vol; $('num').value=p.n; $('num').max=max; $('total').textContent='/ '+max;
  $('prev').disabled=p.n===1; $('next').disabled=$('more').disabled=p.n===max;
  $('title').textContent=label(p)+(p.vol===1?'　'+p.title:'');
  $('tabs').replaceChildren();
  for(const [k,v] of Object.entries(modes)){
    const b=document.createElement('button'); b.textContent=v; b.disabled=!available(k); b.setAttribute('aria-pressed',k===mode);
    b.onclick=()=>location.hash=url(p,k); $('tabs').append(b);
  }
  const textOnly=mode==='simple' && !!p.simpleText;
  $('hint').textContent=[p.label,p.vol===2?'本卷暂仅提供影印。':!p.translation?'世系图暂无译文，亲属关系以原图连线为准。':'',textOnly?'本页没有简体排版，展示自动转简文字稿。':'点图放大或还原。'].filter(Boolean).join('　');
  const img=$('scan');
  img.style.display=textOnly?'none':'block'; img.className='';
  if(!textOnly){
    img.alt=label(p)+' '+modes[mode];
    img.src='pages/'+(mode==='scan'?`${p.vol}-${p.n}.jpg`:p[mode]);
  }
  $('paper').scrollLeft=0; $('copy').hidden=!textOnly; $('copy').textContent=textOnly?p.simpleText:'';
  $('correct').href=`#message/${p.vol}/${p.n}/${mode}`;
}
function route(){
  const [name,v,n,m]=location.hash.slice(1).split('/');
  const section=['intro','scenery','read','message'].includes(name)?name:'home';
  document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==section);
  document.querySelectorAll('nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+section));
  const p=volumes[Number(v)]?.[Number(n)-1];
  if(section==='read') reader(p||current,m||mode);
  if(section==='message'){
    $('status').textContent='';
    if(p){$('kind').value='族谱纠错'; $('ref').value=label(p)+' '+(Object.hasOwn(modes,m)?modes[m]:'')}
    else if($('kind').value==='族谱纠错'&&!$('form').elements.body.value){$('ref').value='';$('kind').selectedIndex=0}
  }
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',route); route();
// 静态托管时留空；接通留言服务后填写 HTTPS 接口地址。
const endpoint=location.origin==='http://127.0.0.1:8765'?'/messages':'';
if(endpoint){
  $('warning').textContent='本机试用：留言仅保存到这台电脑。'; $('submit').disabled=false;
  $('form').onsubmit=async e=>{
    e.preventDefault(); const data=Object.fromEntries(new FormData(e.target));
    if(!data.contact.trim()||!data.body.trim()){ $('status').textContent='请填写联系方式和留言内容。';return; }
    $('submit').disabled=true; $('status').textContent='正在提交…';
    try{
      const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      if(!r.ok||!(await r.json()).saved) throw Error();
      e.target.reset(); $('status').textContent='留言已保存，谢谢！';
    }catch{ $('status').textContent='未能确认保存，请检查连接后再试。'; }
    finally{ $('submit').disabled=false; }
  };
}
