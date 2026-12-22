const t=require('node:test'),assert=require('node:assert/strict'),A=require('./analytics');
const row={date:'2026-01-01',opd:100,ipd:20,discharges:15,occupied_beds:30,total_beds:50,lab_tests:40,opd_revenue:20000,ipd_revenue:30000,pharmacy_revenue:7000,lab_revenue:3000,expenses:40000};
t('round-trip CSV',()=>assert.deepEqual(A.parseCSV(A.csvText([row])),[row]));
t('calculations',()=>{const s=A.summarize([row,{...row,date:'2026-01-02',total_beds:40}]);assert.equal(s.revenue,120000);assert.equal(s.net,40000);assert.equal(s.occupancy,100*60/90);});
t('empty report',()=>assert.equal(A.summarize([]).occupancy,null));
t('invalid capacity and date',()=>{assert.throws(()=>A.validate({...row,occupied_beds:51}));assert.throws(()=>A.validate({...row,date:'2026-02-30'}));});
t('reject unexpected patient columns and duplicate dates',()=>{assert.throws(()=>A.parseCSV(A.csvText([row,row])));assert.throws(()=>A.parseCSV('name,date\nPatient,2026-01-01'));});
t('range filter',()=>assert.deepEqual(A.selectRange([row],'2026-01-02','2026-01-03'),[]));
t('quoted CSV',()=>assert.deepEqual(A.parseCSV(A.csvText([row]).replace('2026-01-01','"2026-01-01"')),[row]));
