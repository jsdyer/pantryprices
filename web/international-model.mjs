// Expenditure is calculated at the published package rate, in local major units.
// Currency amounts are non-negative. Correct floating point noise at half a cent
// only at display time, keeping index and line-item calculations unrounded.
export function displayedAmount(value,places=2) {
  const scale=10**places;
  const rounded=Math.round((value+Number.EPSILON*Math.max(1,value)*4)*scale);
  return (rounded/scale).toFixed(places);
}
export const markets = ['ca','us','uk'];
export const currency = {ca:'CAD', us:'USD', uk:'GBP'};
export const presets = {
  breakfast:{name:'Breakfast',source:'scanner',start:'2022-02',end:'2025-01',
    amounts:{bread:675, eggs:12, bananas:1, milk:2, butter:250}},
  supper:{name:'Meat and potatoes',source:'scanner',start:'2017-01',end:'2025-01',
    amounts:{beef:500,potatoes:1,bread:400}},
  baking:{name:'Baking',source:'scanner',start:'2020-01',end:'2025-01',
    amounts:{sugar:1,flour:1.5,butter:250}},
  staples:{name:'Back to 1995',source:'survey',start:'1995-01',end:'2021-01',
    amounts:{bread:675,eggs:12,sugar:1,bananas:1}},
};
export const fraction = unit => ['L','kg'].includes(unit);
export function quantity(text,unit) {
  if (text==null || text==='') return 0;
  const n=Number(text);
  if (!Number.isFinite(n) || n<0 || n>1000000 ||
      (!fraction(unit) && !Number.isInteger(n))) return null;
  return n;
}

// Only regions with two or more overlapping months are useful for a time comparison.
export function regions(edition, source, international) {
  return Object.entries(edition.tables[source].regions)
    .filter(([,r]) => r.periods.filter(d => d>=international.start && d<=international.end).length>=2)
    .map(([name])=>name);
}
export function coverage(edition, data, source, region) {
  const table=edition.tables[source], rows=table.regions[region];
  const dates=rows.periods.filter(d=>d>=data.start && d<=data.end);
  const ca=new Map(rows.periods.map((d,i)=>[d,i]));
  const world=new Map(data.months.map((d,i)=>[d,i]));
  return {table,rows,dates,ca,world,region,products:data.products};
}

export function loadState(params,edition,data) {
  const preset=presets[Object.hasOwn(presets,params.get('try'))?params.get('try'):'breakfast'];
  const source=['scanner','survey'].includes(params.get('source'))?params.get('source'):preset.source;
  const options=regions(edition,source,data);
  const region=options.includes(params.get('area'))?params.get('area'):options[0];
  const {dates}=coverage(edition,data,source,region);
  const start=requested(params.get('start'),dates.slice(0,-1),preset.start);
  const end=requested(params.get('end'),dates.filter(d=>d>start),preset.end,true);
  const read=params.has('items')?new URLSearchParams(params.get('items')):null;
  const amounts={};
  for(const [k,p] of Object.entries(data.products)) {
    amounts[k]=read ? quantity(read.get(k),p.unit)??0 : preset.amounts[k]??0;
  }
  const cursor=dates.includes(params.get('month')) && params.get('month')>=start &&
    params.get('month')<=end?params.get('month'):end;
  const omit = amounts[params.get('omit')]>0 ? params.get('omit') : null;
  return {source,region,start,end,cursor,amounts,omit};
}
function requested(value,dates,fallback,last=false) {
  if(dates.includes(value)) return value;
  if(dates.includes(fallback)) return fallback;
  return dates[last?dates.length-1:0];
}
export function permalink(state) {
  const items=new URLSearchParams(Object.entries(state.amounts).filter(([,v])=>v>0));
  return '?'+new URLSearchParams({view:'international',source:state.source,area:state.region,
    start:state.start,end:state.end,month:state.cursor,items:items.toString(),...(state.omit?{omit:state.omit}:{})});
}

export function quote(c, key, month, market) {
  const item=c.products[key], size=item[market+'Size'];
  const before=market==='uk' && month<item.change;
  const title=market==='ca'?c.table.packages[key].label+', '+c.table.packages[key].unit:
    before?item.ukBeforeName:item[market+'Name'];
  const code=market==='ca'?c.rows.vectors[key]:before?item.ukBefore:item[market+'Code'];
  const raw=market==='ca'?c.rows.values[key][c.ca.get(month)]:item[market][c.world.get(month)];
  const price=Number.isFinite(raw)?raw/(market==='us'?1:100):null;
  const url=market==='ca'?c.table.source:market==='us'?'https://data.bls.gov/timeseries/'+code:
    'https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/'+code.toLowerCase()+'/mm23';
  return {size,code,title,price,url};
}
export function bill(c, amounts, month, market) {
  const lines=[];
  for (const [key,n] of Object.entries(amounts)) {
    if (!(n>0)) continue;
    const q=quote(c,key,month,market);
    lines.push({...q,key,n,cost:q.price===null?null:q.price*n/q.size});
  }
  const total=lines.length && lines.every(x=>x.cost!==null)?lines.reduce((v,x)=>v+x.cost,0):null;
  return {month,lines,total};
}
export function compatibleMonths(c, amounts) {
  return c.dates.filter(d=>markets.every(m=>bill(c,amounts,d,m).total!==null));
}
export function comparison(c, state) {
  const dates=c.dates.filter(d=>d>=state.start && d<=state.end);
  const series=markets.map(id=>{
    const receipts=dates.map(d=>bill(c,state.amounts,d,id));
    const first=receipts[0], last=receipts.at(-1);
    const changes=receipts.map(({total})=>first.total && total!==null?(total-first.total)*100/first.total:null);
    const missing=[first,last].flatMap(b=>b.lines.filter(l=>l.cost===null)
      .map(l=>({month:b.month,label:c.products[l.key].label})));
    let driver;
    if (first.total && last.total) {
      driver=last.lines.map((v,i)=>({key:v.key,delta:v.cost-first.lines[i].cost}))
        .sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta))[0];
    }
    return {id,receipts,changes,missing,driver};
  });
  const breaks=Object.entries(c.products).filter(([k,p])=>state.amounts[k]>0 &&
    state.start<p.change && state.end>=p.change).map(([,p])=>p.change);
  return {dates,series,breaks};
}

export function excluding(series,key) {
  // Recompute both totals so that a missing price on the omitted line can be ignored.
  function adjusted(receipt) {
    const lines=receipt.lines.filter(x=>x.key!==key);
    return lines.length && lines.every(x=>x.cost!==null)?lines.reduce((sum,x)=>sum+x.cost,0):null;
  }
  const a=adjusted(series.receipts[0]), b=adjusted(series.receipts.at(-1));
  return a && b!==null ? 100*(b-a)/a : null;
}

export function exportRows(c, result) {
  const rows=[['month','geography','currency','item','quantity','unit','source_product',
    'source_quantity_in_unit','package_price','estimated_line_cost','basket_total',
    'basket_change_percent','series_id','source_url','attribution']];
  for (const s of result.series) {
    const label=s.id==='ca'?c.region:s.id==='us'?'US city average':'United Kingdom';
    s.receipts.forEach((bill,i)=>{
      for (const line of bill.lines) {
        const p=c.products[line.key];
        rows.push([bill.month,label,currency[s.id],p.label,line.n,p.unit,line.title,line.size,
          line.price,line.cost?.toFixed(6),bill.total?.toFixed(6),s.changes[i]?.toFixed(4),line.code,line.url,
          s.id==='ca'?'Adapted from Statistics Canada table '+c.table.id+' for '+bill.month+
           '. This does not constitute an endorsement by Statistics Canada of this product.':
           s.id==='us'?'US Bureau of Labor Statistics, Average Price Data':
           'Source: Office for National Statistics licensed under the Open Government Licence v.3.0']);
      }
    });
  }
  return rows;
}
