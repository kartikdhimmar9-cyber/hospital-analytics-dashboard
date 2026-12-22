'use strict';
const A=window.Analytics,$=id=>document.getElementById(id), money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n), integer=n=>n.toLocaleString('en-IN');
function localDate(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function demoData(){return Array.from({length:30},(_,i)=>{const d=new Date();d.setDate(d.getDate()-29+i);const opd=72+(i*17%62),ipd=10+(i*7%20),beds=30+(i*9%20);return {date:localDate(d),opd,ipd,discharges:Math.max(0,ipd-2+i%4),occupied_beds:beds,total_beds:50,lab_tests:36+(i*13%50),opd_revenue:opd*350,ipd_revenue:beds*1550,pharmacy_revenue:9500+(i*925%7500),lab_revenue:6300+(i*853%9000),expenses:44000+(i*2741%18000)};});}
let data=demoData(), source='Demo dataset';
const set=(id,val)=>{$(id).textContent=String(val)};
const status=(msg,err=false)=>{set('message',msg);$('message').classList.toggle('error',err);};
function rangeReset(){ $('from').value=data[0]?.date||'';$('to').value=data[data.length-1]?.date||''; }
function filtered(){return A.selectRange(data,$('from').value,$('to').value);}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
function render(){
  const rows=filtered(),s=A.summarize(rows),latest=rows.at(-1);
  set('source',source);set('record-count',rows.length+' reporting days');
  set('opd',integer(s.opd));set('ipd',integer(s.ipd));set('revenue',money(s.revenue));set('occ',s.occupancy===null?'—':s.occupancy.toFixed(1)+'%');set('total',money(s.revenue));set('gross',money(s.revenue));set('expenses',money(s.expenses));set('net',money(s.net));set('discharges',integer(s.discharges));set('tests',integer(s.lab_tests));set('beds',latest?latest.occupied_beds+' / '+latest.total_beds:'—');
  const departments=$('departments');departments.replaceChildren();
  for(const [f,name] of [['opd_revenue','OPD'],['ipd_revenue','IPD'],['pharmacy_revenue','Pharmacy'],['lab_revenue','Laboratory']]){
    const block=node('div'),label=node('div','bar-label'),pct=s.revenue?s[f]/s.revenue*100:0,track=node('div','track'),fill=node('div','fill');label.append(node('span','',name),node('strong','',money(s[f])+' · '+pct.toFixed(0)+'%'));fill.style.width=pct+'%';track.append(fill);block.append(label,track);departments.append(block);
  }
  const chart=$('activity');chart.replaceChildren();const max=Math.max(1,...rows.map(r=>Math.max(r.opd,r.ipd)));
  if(!rows.length)chart.append(node('p','','No records in this date range.'));
  for(const r of rows){const group=node('div','bar-group'),pair=node('div','pair'),opd=node('div','vertical-bar'),ipd=node('div','vertical-bar ipd');opd.style.height=r.opd/max*100+'%';ipd.style.height=r.ipd/max*100+'%';group.title=r.date+' | OPD '+r.opd+' | IPD '+r.ipd;pair.append(opd,ipd);group.append(pair,node('div','day',r.date.slice(5)));chart.append(group);}
  chart.setAttribute('aria-label',rows.length+' days: '+s.opd+' OPD visits and '+s.ipd+' IPD admissions. Individual values are in the records table.');
  const table=$('rows');table.replaceChildren();
  for(const r of [...rows].reverse()){const tr=node('tr');for(const value of [r.date,r.opd,r.ipd,r.discharges,r.occupied_beds+' / '+r.total_beds,r.lab_tests,money(A.rowRevenue(r)),money(r.expenses)])tr.append(node('td','',value));table.append(tr);}
  if(!rows.length){const tr=node('tr'),td=node('td','','No matching records.');td.colSpan=8;tr.append(td);table.append(tr);}
}
function download(name,text){const a=document.createElement('a');const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function checkRange(){if($('from').value&&$('to').value&&$('from').value>$('to').value)status('Start date must not be later than end date.',true);else status('');render();}
$('from').addEventListener('change',checkRange);$('to').addEventListener('change',checkRange);
$('reset').onclick=()=>{rangeReset();status('');render();};$('print').onclick=()=>window.print();
$('upload').onclick=()=>$('file').click();
$('file').onchange=async()=>{const file=$('file').files[0];if(!file)return;try{if(file.size>2_000_000)throw new Error('Please use a CSV smaller than 2 MB.');const result=A.parseCSV(await file.text());data=result;source='Imported aggregate data';rangeReset();render();status('Imported '+result.length+' daily records. Export before closing this tab.');}catch(err){status(err.message,true);}finally{$('file').value='';}};
$('template').onclick=()=>download('hospital-data-template.csv',A.csvText([{...demoData()[0],date:'2026-01-01'}]));
$('export').onclick=()=>download('hospital-analytics-report.csv',A.csvText(filtered()));
const fieldbox=$('entry-fields');for(const f of A.fields){const label=node('label','',f.replaceAll('_',' ').replace(/^./,c=>c.toUpperCase())),input=node('input');input.name=f;input.required=true;input.type=f==='date'?'date':'number';if(f!=='date'){input.min='0';input.step=f.endsWith('_revenue')||f==='expenses'?'0.01':'1';}label.append(input);fieldbox.append(label);}
$('entry').onclick=()=>{$('entry-form').reset();$('entry-form').elements.date.value=localDate(new Date());set('entry-error','');$('entry-dialog').showModal();};$('cancel').onclick=()=>$('entry-dialog').close();
$('entry-form').onsubmit=e=>{e.preventDefault();try{const r=A.validate(Object.fromEntries(new FormData(e.target)));if(source==='Demo dataset'){if(!confirm('Replace demo data with your first actual aggregate record?'))return;data=[];}data=data.filter(x=>x.date!==r.date).concat(r).sort((a,b)=>a.date.localeCompare(b.date));source='Manual / imported aggregate data';rangeReset();render();$('entry-dialog').close();status('Daily record saved for this session. Export CSV to retain it.');}catch(err){set('entry-error',err.message);}};
rangeReset();render();
