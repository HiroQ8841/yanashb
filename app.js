const el = id => document.getElementById(id);
const engine = new Bouquet(document.querySelector('canvas'));
const article = document.querySelector('article'), art = document.querySelector('.art');
const terminal = document.querySelector('.console');

function dimLogs() {
  terminal.classList.add('done');
  el('logs').style.opacity = '.45';
}
let timers = [], current;
function later(fn,ms){timers.push(setTimeout(fn,ms));}
function select(id, transition=false){
  timers.forEach(clearTimeout);timers=[];current=id;
  const scent=scents[id-1], n=String(id).padStart(2,'0'), file='SCENT_'+n+'.cfg';
  const reduced=engine.pref.matches;
  article.classList.remove('visible');
  art.style.opacity=transition?'0':'1';
  document.querySelectorAll('[data-id]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.id)===id)));
  const begin=()=>{
    document.documentElement.style.setProperty('--accent',scent.palette[0]);
    el('filename').textContent=file;document.title=file+' · '+scent.name;
    el('brand').textContent='// '+scent.brand;el('name').textContent=scent.name;
    el('tags').textContent='MODE: '+scent.mode+'  /  VIBE: '+scent.vibe;
    el('description').textContent=scent.description;
    const command='> ./flowers.sh --scent='+n;
    const logs=['[ok] loading '+scent.name.toLowerCase().replaceAll(' ','_')+'.cfg','[ok] palette: '+scent.case.toLowerCase()+'_metallic','[ok] blooming bouquet...'];
    terminal.classList.remove('done');
    el('command').textContent='';el('logs').textContent='';el('logs').style.opacity='1';
    art.style.opacity='1';engine.start(scent);
    if(reduced){el('command').textContent=command;el('logs').textContent=logs.join('\n');dimLogs();article.classList.add('visible');return;}
    for(let k=1;k<=command.length;k++)later(()=>el('command').textContent=command.slice(0,k),k*30);
    logs.forEach((_,i)=>later(()=>el('logs').textContent=logs.slice(0,i+1).join('\n'),850+210*i));
    later(dimLogs,1450);later(()=>article.classList.add('visible'),3980);
  };
  if(transition&&!reduced)later(begin,300);else begin();
}
document.querySelectorAll('[data-id]').forEach(button=>button.onclick=()=>{
  const id=Number(button.dataset.id);if(id===current)return;
  const url=new URL(location.href);url.searchParams.set('scent',id);history.replaceState(null,'',url);select(id,true);
});
el('replay').onclick=()=>select(current,true);
const param=new URLSearchParams(location.search).get('scent');
select(['1','2','3'].includes(param)?Number(param):1);
