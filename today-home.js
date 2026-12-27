/* Início do painel do chefe: saudação, resumo do dia, entrada de hoje, atendidos e a linha do tempo por barbeiro.
   Só lê os dados que o painel já usa (reservas e atendimentos de hoje). Cálculo em today-model.js. */
(()=>{
const $=id=>document.getElementById(id),tab=$('tab-dashboard'),api=window.BarberAPI,auth=window.StaffAuth,M=window.TodayModel;if(!tab||!api||!auth||!M)return;
const NS='http://www.w3.org/2000/svg';
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
const svg=(tag,attrs={})=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;};
const icon=d=>{const s=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true',class:'today-icon'});s.append(svg('path',{d}));return s;};
const money=n=>api.money(Number(n)||0);
let loading=0,name=null;

const box=el('section','today');box.id='today';box.setAttribute('aria-label','Hoje na barbearia');
const date=el('p','today-date'),hello=el('h2','today-hello'),sub=el('p','today-sub'),actions=el('div','today-actions');
const add=el('button','today-pill is-primary');add.type='button';add.append(icon('M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM12 14v4M10 16h4'),' Novo agendamento');
add.onclick=()=>{$('nav-agenda').click();window.StaffSubtabs?.show('agenda','Nova reserva');const d=$('adminbooking').closest('details');d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'});$('newcustomer').focus({preventScroll:true});};
const desk=el('button','today-pill');desk.type='button';desk.append(icon('M20 6 9 17l-5-5'),' Abrir atendimentos');desk.onclick=()=>$('nav-atendimentos').click();
actions.append(add,desk);
const cards=el('div','today-cards'),income=el('article','today-card'),served=el('article','today-card'),day=el('article','today-card today-day'),status=el('p','growth-count');status.setAttribute('role','status');
cards.append(income,served);
box.append(date,hello,sub,actions,cards,day,status);
tab.prepend(box);

function head(title,d){const h=el('div','today-card-head');h.append(icon(d),el('h3',null,title));return h;}
function gauge(percent){
 const s=svg('svg',{viewBox:'0 0 120 66',class:'today-gauge',role:'img','aria-label':percent+'% do previsto para hoje'});
 const arc='M10 60a50 50 0 0 1 100 0';s.append(svg('path',{d:arc,class:'gauge-track',pathLength:100}),svg('path',{d:arc,class:'gauge-fill',pathLength:100,'stroke-dasharray':Math.min(100,percent)+' 100'}));
 const t=svg('text',{x:60,y:56,'text-anchor':'middle',class:'gauge-value'});t.textContent=percent+'%';s.append(t);return s;
}
const LABEL={done:'Atendido',arrived:'Em atendimento',next:'Aguardando',missed:'Falta'};
function render(s){
 sub.textContent=s.ahead?(s.ahead===1?'1 horário pela frente, ':s.ahead+' horários pela frente, ')+'o próximo às '+s.next+'.':s.total?'Nenhum horário pela frente hoje.':'Nenhum horário marcado para hoje.';
 const big=el('p','today-big',money(s.paid)),hint=el('p','today-hint',s.pending?'Ainda entram '+money(s.pending):'Nada mais a receber hoje'),cap=el('p','today-hint','do previsto');
 income.replaceChildren(head('Entrou hoje','M2 7h20v10H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'),big,hint,gauge(s.percent),cap);
 const dots=el('div','today-dots');dots.setAttribute('aria-hidden','true');for(const st of s.dots){const d=el('span','today-dot is-'+st);d.title=LABEL[st];dots.append(d);}
 served.replaceChildren(head('Atendidos','M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM8 12l3 3 5-6'),el('p','today-big',String(s.attended)),
  el('p','today-hint','de '+s.total+(s.missed?', '+(s.missed===1?'1 falta':s.missed+' faltas'):s.total?', nenhuma falta':'')),dots);
 day.replaceChildren(head('O dia','M3 12h4l3-8 4 16 3-8h4'));
 if(!s.lanes.length){day.append(el('p','today-hint','A agenda de hoje está livre.'));return;}
 const span=(s.hours.to-s.hours.from)*60,pos=m=>Math.max(0,Math.min(100,(m-s.hours.from*60)/span*100));
 const wrap=el('div','today-timeline'),scale=el('div','today-scale');
 for(let h=s.hours.from;h<s.hours.to;h++){const t=el('span',null,h+'h');t.style.left=pos(h*60)+'%';scale.append(t);}
 const ruler=el('div','today-lane');ruler.append(el('span'),scale);wrap.append(ruler);
 const nowMin=Number(api.nowManaus().slice(11,13))*60+Number(api.nowManaus().slice(14,16));
 for(const lane of s.lanes){
  const row=el('div','today-lane'),who=el('div','today-who'),track=el('div','today-track');
  who.append(el('span','today-initials',String(lane.name||'?').split(' ').filter(Boolean).map(w=>w[0]).slice(0,2).join('').toUpperCase()));
  const label=el('span');label.append(el('strong',null,lane.name),el('small',null,lane.items.length===1?'1 horário':lane.items.length+' horários'));who.append(label);
  for(const it of lane.items){const b=el('div','today-slot is-'+it.state);b.style.left=pos(it.from)+'%';b.style.width=Math.max(pos(it.to)-pos(it.from),3)+'%';
   b.title=it.start+'–'+it.end+' · '+it.customer+' · '+it.service+' · '+LABEL[it.state];b.append(el('strong',null,it.customer),el('small',null,it.start+' · '+it.service));track.append(b);}
  if(nowMin>=s.hours.from*60&&nowMin<=s.hours.to*60){const n=el('i','today-now');n.style.left=pos(nowMin)+'%';track.append(n);}
  row.append(who,track);wrap.append(row);
 }
 day.append(wrap);
}
async function who(){
 if(name!=null)return name;const meta=auth.session()?.user?.user_metadata||{},email=auth.session()?.user?.email;name=meta.name||meta.full_name||'';
 if(!name&&email)try{const [link]=await auth.request('/rest/v1/barber_details?select=barber_id&login_email=eq.'+encodeURIComponent(email));if(link){const [b]=await auth.request('/rest/v1/barbers?select=name&id=eq.'+encodeURIComponent(link.barber_id));name=b?.name||'';}}catch{}
 return name=name.split(' ')[0]||'';
}
async function load(){
 const run=++loading,today=api.day(),now=api.nowManaus();
 const d=new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'numeric',month:'long',timeZone:'America/Manaus'}).format(new Date());date.textContent=d[0].toUpperCase()+d.slice(1);
 hello.textContent=M.greeting(now);status.textContent='Carregando o dia…';
 try{
  const next=new Date(Date.parse(today+'T00:00:00Z')+864e5).toISOString().slice(0,10);
  const [bookings,first]=await Promise.all([auth.request('/rest/v1/bookings?select=id,customer,service_name,barber_name,price,starts_at,ends_at,status,attendance_state,no_show&starts_at=gte.'+today+'T00:00:00&starts_at=lt.'+next+'T00:00:00&order=starts_at,id&limit=500'),who()]);
  const ids=bookings.filter(b=>b.status!=='cancelled').map(b=>b.id),paid=new Map(),totals=new Map();
  // Atendimento ainda não pago já tem o total com extras e desconto: é ele que ainda entra, não o preço da reserva.
  for(let i=0;i<ids.length;i+=80)for(const a of await auth.request('/rest/v1/attendances?select=booking_id,total,paid&booking_id=in.('+ids.slice(i,i+80).join(',')+')'))(a.paid?paid:totals).set(a.booking_id,Number(a.total)||0);
  if(run!==loading)return;
  hello.textContent=M.greeting(now)+(first?', '+first:'');status.textContent='';render(M.summarize(bookings,paid,now,totals));
 }catch(e){if(run===loading)status.textContent=e.message;}
}
const ready=()=>auth.session()&&auth.role()==='admin'&&!tab.hidden;
window.addEventListener('stafftabchange',e=>{if(e.detail.name==='dashboard'&&ready())load();});
if(ready())load();
})();
