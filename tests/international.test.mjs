import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {displayedAmount,bill,coverage,comparison,compatibleMonths,excluding,exportRows,
        loadState,permalink,presets,quantity,quote,regions} from '../web/international-model.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../web/data/'+name+'.json',import.meta.url)));
const data=read('international'),edition=read('edition');
const scanner=coverage(edition,data,'scanner','Canada');
const survey=coverage(edition,data,'survey','Canada');
const defaults=loadState(new URLSearchParams(),edition,data);

test('overlapping historical months and distinct Canadian studies',()=>{
 assert.equal(data.months.length,361);
 assert.deepEqual([scanner.dates[0],scanner.dates.at(-1)],['2017-01','2025-01']);
 assert.deepEqual([survey.dates[0],survey.dates.at(-1)],['1995-01','2022-02']);
 assert.deepEqual(regions(edition,'survey',data),['Canada']);
 assert.equal(regions(edition,'scanner',data).length,11);
 for (const [key,p] of Object.entries(data.products)) {
   for (const src of [scanner,survey]) {
     const pack=src.table.packages[key].unit;
     const amount=parseFloat(pack);
     const size=pack.endsWith('dozen')?12:pack.includes('kilogram') && p.unit==='g'?amount*1000:amount;
     assert.equal(size,p.caSize);
   }
 }
});
test('published native units are priced in identical requested quantities',()=>{
 const usd=bill(scanner,{bread:453.59237,milk:3.785411784,eggs:12},'2025-01','us');
 assert.deepEqual(usd.lines.map(x=>+x.cost.toFixed(3)),[1.925,4.025,4.953]);
 const gbp=bill(scanner,{bread:800,eggs:6,milk:0.56826125,butter:250},'2025-01','uk');
 assert.deepEqual(gbp.lines.map(x=>+x.cost.toFixed(3)),[1.40,1.655,0.65,2.43]);
 assert.equal(bill(scanner,{bread:675},'2017-01','ca').total,2.78);
 assert.equal(quote(scanner,'milk','2025-01','uk').code,'CZNT');
});
test('breakfast estimate and subtracting one product at both endpoints',()=>{
 const r=comparison(scanner,defaults);
 assert.deepEqual(r.series.map(s=>s.changes.at(-1).toFixed(1)),['11.0','42.1','30.0']);
 assert.deepEqual(r.series.map(s=>excluding(s,'eggs').toFixed(1)),['8.2','15.4','28.0']);
 assert.ok(r.series.every(s=>s.changes[0]===0 && s.driver.key==='eggs'));
 const onlyEggs=comparison(scanner,{...defaults,amounts:{eggs:12}});
 assert.equal(excluding(onlyEggs.series[0],'eggs'),null);
});
test('missing prices are never zero, and a changed UK egg definition breaks the line',()=>{
 const s={...defaults,start:'2017-01'};
 const r=comparison(scanner,s);
 assert.equal(quote(scanner,'eggs','2022-01','uk').code,'CZNU');
 assert.equal(quote(scanner,'eggs','2022-02','uk').code,'J428');
 assert.deepEqual(r.breaks,['2022-02']);
 assert.equal(r.series[1].receipts[0].total,null);
 assert.ok(r.series[1].changes.every(v=>v===null));
 assert.equal(compatibleMonths(scanner,s.amounts)[0],'2018-04');
 assert.equal(bill(scanner,{butter:0,eggs:6},'2017-01','us').total>0,true);
 assert.equal(bill(scanner,{butter:0},'2017-01','ca').total,null);
});
test('presets and custom public settings round-trip without changing currency or area',()=>{
 for (const key of Object.keys(presets)) {
   const s=loadState(new URLSearchParams({try:key}),edition,data);
   const c=coverage(edition,data,s.source,s.region);
   assert.ok(comparison(c,s).series.every(x=>Number.isFinite(x.changes.at(-1))));
   assert.deepEqual(loadState(new URLSearchParams(permalink(s)),edition,data),s);
 }
 const state={...defaults,region:'British Columbia',cursor:'2024-02',omit:'milk',
   amounts:{...defaults.amounts,bananas:0.75}};
 assert.deepEqual(loadState(new URLSearchParams(permalink(state)),edition,data),state);
 assert.equal(quantity('1.5','eggs'),null);
 assert.equal(quantity('0.125','kg'),0.125);
 for(const invalid of ['NaN','-1','1e309']) assert.equal(quantity(invalid,'kg'),null);
 assert.equal(loadState(new URLSearchParams('source=__proto__&area=constructor'),edition,data).region,'Canada');
});
test('exports include package rates in pounds sterling, dollars and relevant source links',()=>{
 const [head,...entries]=exportRows(scanner,comparison(scanner,defaults));
 const rows=entries.map(row=>Object.fromEntries(head.map((key,i)=>[key,row[i]])));
 assert.equal(rows.length,36*3*5);
 assert.ok(rows.some(r=>r.currency==='GBP' && r.series_id==='J428' && r.package_price===3.31 && r.attribution.includes('Open Government Licence')));
 assert.ok(rows.some(r=>r.currency==='USD' && r.source_url.endsWith('APU0000702111')));
 assert.ok(rows.some(r=>r.currency==='CAD' && r.series_id.startsWith('v') && r.attribution.includes('Statistics Canada')));
});

test('half-cent display rounds up without rounding item quantities or early totals',()=>{
 const state=loadState(new URLSearchParams('try=staples'),edition,data);
 const amount=bill(survey,state.amounts,'1995-01','ca').total;
 assert.equal(amount,5.175);
 assert.equal(displayedAmount(amount),'5.18');
 assert.equal(displayedAmount(amount,3),'5.175');
 assert.equal(displayedAmount(5.174999),'5.17');
});
