(function(root) {
  'use strict';
  const fields = ['date','opd','ipd','discharges','occupied_beds','total_beds','lab_tests','opd_revenue','ipd_revenue','pharmacy_revenue','lab_revenue','expenses'];
  const revenueFields = ['opd_revenue','ipd_revenue','pharmacy_revenue','lab_revenue'];
  const validDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
  function validate(row) {
    const record={date:String(row.date ?? '').trim()};
    if(!validDate(record.date)) throw new Error('Invalid date: use YYYY-MM-DD.');
    for(const field of fields.slice(1)) {
      if(row[field] === '' || row[field] == null) throw new Error('Missing value: '+field);
      const n=Number(row[field]);
      if(!Number.isFinite(n)||n<0||(!field.endsWith('_revenue')&&field!=='expenses'&&!Number.isInteger(n))) throw new Error('Invalid numeric value: '+field);
      record[field]=n;
    }
    if(record.occupied_beds>record.total_beds) throw new Error('Occupied beds cannot exceed total beds.');
    return record;
  }
  function parseCSV(csv) {
    // Supports comma separated fields and standard quoted values/escaped quotes.
    const records=[];let row=[],cell='',quoted=false,ended=false;
    csv=csv.replace(/^\uFEFF/,'');
    for(let i=0;i<csv.length;i++){
      const ch=csv[i];
      if(quoted){if(ch==='"'){if(csv[i+1]==='"'){cell+='"';i++;}else{quoted=false;ended=true;}}else cell+=ch;}
      else if(ch==='"'&&cell===''&&!ended)quoted=true;
      else if(ch===','){row.push(cell.trim());cell='';ended=false;}
      else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&csv[i+1]==='\n')i++;row.push(cell.trim());if(row.some(Boolean))records.push(row);row=[];cell='';ended=false;}
      else {if(ended&&ch.trim()!=='')throw new Error('Unexpected text after closing quote.');if(ch==='"')throw new Error('Invalid quoting.');cell+=ch;}
    }
    if(quoted)throw new Error('Unclosed CSV quote.');
    row.push(cell.trim());if(row.some(Boolean))records.push(row);
    const headers=records.shift()||[];
    if(headers.length!==fields.length||new Set(headers).size!==fields.length||!fields.every(f=>headers.includes(f)))throw new Error('CSV columns must match the supplied template.');
    if(!records.length)throw new Error('CSV contains no data rows.');
    const seen=new Set();
    return records.map((values,i)=>{
      if(values.length!==headers.length)throw new Error('Wrong field count on data row '+(i+1));
      try {
        const record=validate(Object.fromEntries(headers.map((h,j)=>[h,values[j]])));
        if(seen.has(record.date))throw new Error('Duplicate date: '+record.date);
        seen.add(record.date);return record;
      }catch(e){throw new Error('Data row '+(i+1)+': '+e.message);}
    }).sort((a,b)=>a.date.localeCompare(b.date));
  }
  const csvText=(rows)=>[fields.join(','),...rows.map(r=>fields.map(f=>r[f]).join(','))].join('\n')+'\n';
  const rowRevenue=(r)=>revenueFields.reduce((n,f)=>n+r[f],0);
  function summarize(rows){
    const sums=Object.fromEntries(fields.slice(1).map(f=>[f,0]));
    for(const row of rows)for(const f of fields.slice(1))sums[f]+=row[f];
    const revenue=rowRevenue(sums);
    return {...sums,revenue,net:revenue-sums.expenses,occupancy:sums.total_beds?100*sums.occupied_beds/sums.total_beds:null};
  }
  const selectRange=(rows,from,to)=>rows.filter(r=>(!from||r.date>=from)&&(!to||r.date<=to));
  const api={fields,revenueFields,validate,parseCSV,csvText,rowRevenue,summarize,selectRange};
  if(typeof module!=='undefined')module.exports=api;else root.Analytics=api;
})(typeof globalThis!=='undefined'?globalThis:this);
