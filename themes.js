// 仅在风格预览时加载装饰，不改动读谱或留言功能。
(() => {
const id=Number(new URLSearchParams(location.search).get('style') || 5);
if(![1,2,3,4,5,6].includes(id))return;
document.body.className='s'+id;
const link=document.createElement('link');link.rel='stylesheet';link.href='themes.css';document.head.append(link);
const box=document.querySelector('.welcome');
if(id===6){
  const css=document.createElement('link');css.rel='stylesheet';css.href='photo.css';document.head.append(css);
  box.insertAdjacentHTML('afterbegin','<img class="photo" src="woodwork.webp" alt="泉州南安蔡氏古民居檐下的木雕梁架">');
  box.insertAdjacentHTML('beforeend',`<div class="credit"><span>福建 · 南安　｜　蔡氏古民居</span><span><a href="https://commons.wikimedia.org/wiki/File:蔡氏古民居建筑群4.jpg" target="_blank" rel="noreferrer">摄影：三猎</a>　·　调色及裁切　·　<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></span></div>`);
  return;
}
if(id===5){
  box.insertAdjacentHTML('afterbegin','<img class="house" src="eaves.svg" alt="夕阳下的闽南燕尾脊与红瓦屋檐">');
  return;
}
const svg=(body,view='0 0 1200 600')=>`<svg aria-hidden="true" viewBox="${view}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
function hills(night){
  const colors=night?['#254c53','#23605d','#19746b','#115752','#0b3c3e']:['#d9ddd4','#c5cfc6','#a3b3aa','#728d83','#3c5e55'];
  let art=`<defs><filter id="rough" x="-10%" width="120%"><feTurbulence baseFrequency=".038" numOctaves="4" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="10"/></filter></defs>`;
  let seed=87;const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  if(night)for(let i=0;i<90;i++)art+=`<circle fill="#e8cf92" opacity="${rand()}" cx="${rand()*1200}" cy="${rand()*300}" r="${rand()*1.6}"/>`;
  art+=night?'<circle cx="865" cy="248" r="134" fill="#ead7a0"/><circle cx="865" cy="248" r="150" fill="none" stroke="#d8bd7a" opacity=".5"/>':'<circle cx="888" cy="178" r="46" fill="#bd533d"/>';
  for(let j=0;j<5;j++){
    let path='M-20 620';
    for(let x=-20;x<=1220;x+=5){
      const y=306+j*58+(night?0:75*Math.cos((x-600)/158))+44*Math.sin(x/93+2*j)+21*Math.sin(x/35+j)+10*Math.cos(x/14+j)+rand()*8;
      path+=`L${x} ${y.toFixed(1)}`;
    }
    art+=`<path d="${path}V620Z" fill="${colors[j]}" ${night?'stroke="#c8b06b" stroke-width="1.2"':'filter="url(#rough)"'}/>`;
  }
  if(!night)art+='<path d="M215 184q12 1 19 10q3-12 15-15M265 144q9 2 13 7q4-9 12-10M180 152q8 1 13 7q3-8 10-10" fill="none" stroke="#465a50" stroke-width="2"/>';
  return svg(art);
}
const gate=svg(`<defs><pattern id="tiles" width="18" height="22" patternUnits="userSpaceOnUse"><path d="M0 0V13Q9 30 18 13V0" fill="none" stroke="#b47a54"/></pattern></defs><g stroke="#f1ce8e" fill="none" stroke-width="2"><circle cx="300" cy="300" r="270"/><circle cx="300" cy="300" r="258" stroke-dasharray="1 6" stroke-width="8"/><path d="M80 450H520M60 470H540M110 434H490M144 434V259H456V434M163 434V259H437V434M185 434V284H415V434M300 284V434M132 272H468V244H132Z"/><path d="M45 183Q116 224 235 148L300 100L365 148Q484 224 555 183Q513 238 460 244H140Q87 238 45 183Z" fill="url(#tiles)"/><path d="M50 193Q116 247 235 162L300 119L365 162Q484 247 550 193M115 237H485M300 77V100M90 220V290M510 220V290"/><g fill="#f0c47c"><ellipse cx="90" cy="305" rx="16" ry="23"/><ellipse cx="510" cy="305" rx="16" ry="23"/><circle cx="280" cy="366" r="6"/><circle cx="320" cy="366" r="6"/></g><path d="M90 328V356M510 328V356"/></g>`,'0 0 600 600');
const leaves=svg(`<circle cx="270" cy="270" r="250" fill="#e6ece5"/><g transform="translate(270 270)">${Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30})" d="M0 0Q-80 -110 0 -226Q80 -110 0 0" fill="${['#245446','#82a28c','#c9a76b'][i%3]}" stroke="#fff" stroke-width="3"/>`).join('')}<circle r="51" fill="#fdfbf6"/><circle r="24" fill="#ba512a"/></g>`,'0 0 540 540');
box.insertAdjacentHTML('afterbegin',id===2?gate:id===3?leaves:hills(id===4));
})();