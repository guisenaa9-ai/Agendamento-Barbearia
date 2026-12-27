/* Início do painel: resumo do dia (horários pela frente, entrada, atendidos e linha do tempo por barbeiro).
   Sem DOM: testado em qa/today-model.cjs. Horários são 'AAAA-MM-DDTHH:MM' de Manaus, comparados como texto. */
(function(root){
const hm=t=>String(t).slice(11,16),minutes=t=>{const [h,m]=hm(t).split(':').map(Number);return h*60+m;};
function state(b){if(b.status==='cancelled')return 'cancelled';if(b.no_show)return 'missed';return b.attendance_state==='completed'?'done':b.attendance_state==='arrived'?'arrived':'next';}
function summarize(bookings,paidByBooking,now,totalByBooking=new Map()){
 const active=bookings.filter(b=>b.status!=='cancelled').sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
 const ahead=active.filter(b=>state(b)==='next'&&b.starts_at.slice(0,16)>=now.slice(0,16));
 let paid=0,pending=0;
 for(const b of active){const v=paidByBooking.get(b.id);if(v!=null)paid+=v;else if(state(b)!=='missed')pending+=totalByBooking.get(b.id)??(Number(b.price)||0);}
 const round=v=>Math.round(v*100)/100,expected=paid+pending;
 const lanes=new Map();for(const b of active){if(!lanes.has(b.barber_name))lanes.set(b.barber_name,[]);lanes.get(b.barber_name).push({start:hm(b.starts_at),end:hm(b.ends_at||b.starts_at),from:minutes(b.starts_at),to:minutes(b.ends_at||b.starts_at),customer:b.customer,service:b.service_name,state:state(b)});}
 const from=active.length?Math.floor(Math.min(...active.map(b=>minutes(b.starts_at)))/60):9,to=active.length?Math.ceil(Math.max(...active.map(b=>minutes(b.ends_at||b.starts_at)))/60):18;
 return {ahead:ahead.length,next:ahead[0]?hm(ahead[0].starts_at):null,paid:round(paid),pending:round(pending),percent:expected?Math.round(paid/expected*100):0,
  attended:active.filter(b=>state(b)==='done').length,total:active.length,missed:active.filter(b=>b.no_show).length,dots:active.map(state),
  hours:{from:Math.min(from,to-1),to:Math.max(to,from+1)},lanes:[...lanes].sort((a,b)=>String(a[0]).localeCompare(String(b[0]),'pt-BR')).map(([name,items])=>({name,items}))};
}
function greeting(now){const h=Number(hm(now).slice(0,2));return h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';}
root.TodayModel={summarize,greeting,state};
})(typeof window!=='undefined'?window:globalThis);
