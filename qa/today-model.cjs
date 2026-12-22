// Testes do resumo do dia do Início (today-model.js). Rode: node qa/today-model.cjs
const assert=require('node:assert/strict');require('../today-model.js');const M=globalThis.TodayModel;
const b=(id,start,end,extra={})=>({id,customer:'Cliente '+id,service_name:'Corte',barber_name:'Lucas',price:40,starts_at:'2026-12-22T'+start+':00',ends_at:'2026-12-22T'+end+':00',status:'confirmed',attendance_state:'scheduled',no_show:false,...extra});
const bookings=[b('a','09:00','09:40',{attendance_state:'completed'}),b('b','10:00','10:30',{barber_name:'Daniel',attendance_state:'arrived'}),
 b('c','11:15','12:00'),b('d','13:00','13:40'),b('e','08:30','09:00',{no_show:true}),b('f','15:00','15:30',{status:'cancelled'})];
const s=M.summarize(bookings,new Map([['a',55]]),'2026-12-22T10:20');
assert.equal(s.ahead,2,'só confirmados ainda por vir');assert.equal(s.next,'11:15');
assert.equal(s.paid,55);assert.equal(s.pending,120,'b, c e d ainda entram; falta e cancelado não');assert.equal(s.percent,31);
assert.equal(s.attended,1);assert.equal(s.total,5,'cancelado fica fora');assert.equal(s.missed,1);
assert.deepEqual(s.dots,['missed','done','arrived','next','next']);
assert.deepEqual(s.hours,{from:8,to:14});assert.deepEqual(s.lanes.map(l=>l.name),['Daniel','Lucas']);
assert.equal(s.lanes[1].items[0].from,510);
const empty=M.summarize([],new Map(),'2026-12-22T07:00');assert.equal(empty.ahead,0);assert.equal(empty.next,null);assert.equal(empty.percent,0);assert.deepEqual(empty.hours,{from:9,to:18});
assert.equal(M.greeting('2026-12-22T09:00'),'Bom dia');assert.equal(M.greeting('2026-12-22T12:00'),'Boa tarde');assert.equal(M.greeting('2026-12-22T19:30'),'Boa noite');
const t=M.summarize(bookings,new Map([['a',55]]),'2026-12-22T10:20',new Map([['b',70]]));assert.equal(t.pending,150,'atendimento não pago usa o total com extras (70), não o preço (40)');
console.log('today-model: ok');
