import {byId as $,element as el,sourceLink,table,choices,downloadCsv} from './ui.mjs';
import {displayedAmount,currency,presets,regions,coverage,loadState,fraction,quantity,permalink,
        comparison,compatibleMonths,exportRows,excluding} from './international-model.mjs';

const colours = ['#762f29','#106657','#56428b'];
const dateFormat = new Intl.DateTimeFormat('en-CA',{month:'short',year:'numeric',timeZone:'UTC'});
const month = d => dateFormat.format(new Date(d+'-01T00:00Z'));
const money = (value,id,places=2) => value==null?'Missing':currency[id]+' '+displayedAmount(value,places);
const percent = value => value==null?'Unavailable':(value>0?'+':'')+value.toFixed(1)+'%';
let data,edition,c,state,result,graph,domestic=location.pathname;

function setOptions(id,list,value) {
  choices(id,list);
  $(id).value=value;
}
function calendar() {
  const areas=regions(edition,state.source,data);
  if(!areas.includes(state.region)) state.region=areas[0];
  setOptions('int-region',areas.map(a=>[a,a]),state.region);
  $('int-region').disabled=areas.length===1;
  c=coverage(edition,data,state.source,state.region);
  const starts=c.dates.slice(0,-1);
  if(!starts.includes(state.start)) state.start=starts[0];
  const ends=c.dates.filter(d=>d>state.start);
  if(!ends.includes(state.end)) state.end=ends.at(-1);
  setOptions('int-first',starts.map(d=>[d,month(d)]),state.start);
  setOptions('int-last',ends.map(d=>[d,month(d)]),state.end);
  if(state.cursor<state.start || state.cursor>state.end) state.cursor=state.end;
  $('int-sample').textContent=state.source==='scanner'?
    'Canadian scanner averages include more retailers from January 2024. The UK series end in January 2025.':
    'The earlier Canadian survey covers Canada as a whole. Its sample changed in May 2018. Milk has limited coverage.';
}
function populate(params) {
  state=loadState(params,edition,data);
  $('int-source').value=state.source;
  for(const [key,n] of Object.entries(state.amounts)) $('int-q-'+key).value=n;
  calendar();
  render();
}
function share() {
  $('int-link').href=permalink(state);
  $('int-copy-status').textContent='';
  if(international()) history.replaceState(null,'',$('int-link').href);
}
const country = id => id==='ca'?state.region:id==='us'?'US city average':'United Kingdom';
function costCard(s) {
  const card=el('div'), first=s.receipts[0],last=s.receipts.at(-1);
  card.append(el('h3',country(s.id)),el('strong',percent(s.changes.at(-1))),
    el('span',money(first.total,s.id)+' → '+money(last.total,s.id)));
  if(s.driver) {
    const {key,delta}=s.driver;
    card.append(el('small','Largest move · '+data.products[key].label+' '+
      (delta<0?'−':'+')+money(Math.abs(delta),s.id)));
  }
  if(state.omit) card.append(el('div','Without '+c.products[state.omit].label.toLowerCase()+
    ' · '+percent(excluding(s,state.omit))));
  return card;
}

// Each path begins again after an unreported month or a change in UK egg specification.
function svg(tag,attrs,text) {
  const item=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs)) item.setAttribute(k,v);
  if(text!=null) item.textContent=text;
  return item;
}
function drawGraph() {
  const chart=$('int-plot');
  const width=Math.round(chart.getBoundingClientRect().width);
  if(!result || width<100 || $('int-results').hidden) return;
  const top=17,bottom=222,left=55,right=width-16;
  chart.setAttribute('viewBox','0 0 '+width+' 258');
  chart.replaceChildren();
  const values=result.series.flatMap(s=>s.changes).filter(v=>v!==null);
  const low=Math.min(0,...values),high=Math.max(0,...values);
  const approx=Math.max((high-low)/5,0.1);
  const power=10**Math.floor(Math.log10(approx));
  const tick=power*[1,2,2.5,5,10].find(n=>n*power>=approx);
  const min=Math.floor(low/tick)*tick,max=Math.max(min+tick,Math.ceil(high/tick)*tick);
  const n=result.dates.length;
  const x=i=>left+(right-left)*i/(n-1);
  const y=v=>bottom-(bottom-top)*(v-min)/(max-min);
  for(let i=0;i<=Math.round((max-min)/tick);i++){
    const v=min+tick*i;
    chart.append(svg('line',{x1:left,x2:right,y1:y(v),y2:y(v),stroke:Math.abs(v)<1e-7?'#526568':'#dadcda'}),
      svg('text',{x:left-8,y:y(v)+4,'text-anchor':'end'},+v.toFixed(2)+'%'));
  }
  const labels=Math.min(width<510?2:5,n);
  for(let i=0;i<labels;i++){
    const j=Math.round((n-1)*i/(labels-1));
    chart.append(svg('text',{x:x(j),y:247,'text-anchor':i===0?'start':i===labels-1?'end':'middle'},month(result.dates[j])));
  }
  for(const d of result.breaks) {
    const a=x(result.dates.indexOf(d)-0.5);
    chart.append(svg('line',{x1:a,x2:a,y1:top,y2:bottom,stroke:'#56428b','stroke-dasharray':'2 4'}));
  }
  result.series.forEach((s,si)=>{
    let path='',move=true;
    s.changes.forEach((v,i)=>{
      if(v==null){move=true;return;}
      if(s.id==='uk' && result.breaks.includes(result.dates[i])) move=true;
      path+=(move?'M':'L')+x(i)+' '+y(v);
      if(move || s.changes[i+1]==null) chart.append(svg('circle',{cx:x(i),cy:y(v),r:2.8,fill:colours[si]}));
      move=false;
    });
    if(path) chart.append(svg('path',{d:path,fill:'none',stroke:colours[si],
      'stroke-dasharray':['none','8 4','2 4'][si],'stroke-width':2.6,'stroke-linejoin':'round'}));
  });
  const focus=svg('g',{'aria-hidden':'true'});
  chart.append(focus);
  graph={x,y,left,right,focus};
  mark();
}
function mark() {
  if(!graph || !result) return;
  const {x,y,focus}=graph;
  const i=result.dates.indexOf(state.cursor);
  focus.replaceChildren(svg('line',{x1:x(i),x2:x(i),y1:10,y2:227,stroke:'#556164','stroke-width':1.2}));
  result.series.forEach((s,j)=>{
    if(s.changes[i]!=null) focus.append(svg('circle',{cx:x(i),cy:y(s.changes[i]),r:4.5,stroke:'white',
      'stroke-width':1.5,fill:colours[j]}));
  });
}
function cursor(index) {
  if(!result) return;
  const i=Math.min(Math.max(index,0),result.dates.length-1);
  state.cursor=result.dates[i];
  $('int-slider').value=i;
  $('int-slider').setAttribute('aria-valuetext',month(state.cursor));
  $('int-prev').disabled=$('int-back').disabled=i===0;
  $('int-next').disabled=$('int-forward').disabled=i===result.dates.length-1;
  $('int-selected').textContent='Basket in '+month(state.cursor);
  $('int-readout').replaceChildren(...result.series.map(s=>{
    const item=el('div');
    item.append(el('span',country(s.id)),el('strong',money(s.receipts[i].total,s.id)),el('small',percent(s.changes[i])));
    return item;
  }));
  const rows=result.series[0].receipts[i].lines.map((line,j)=>{
    const p=c.products[line.key];
    return [line.n+' '+p.unit+' · '+p.label,...result.series.map(s=>money(s.receipts[i].lines[j].cost,s.id))];
  });
  rows.push(['Total',...result.series.map(s=>money(s.receipts[i].total,s.id))]);
  table('int-lines',['Item',state.region,'US','UK'],rows);
  if($('int-originals').open) originals();
  mark();
  share();
}
function originals() {
  if(!result) return;
  const i=result.dates.indexOf(state.cursor);
  table('int-source-table',['Series','Published product','Package price','Source'],
    result.series.flatMap(s=>s.receipts[i].lines.map(line=>[
      country(s.id),line.title,money(line.price,s.id,s.id==='us'?3:2),sourceLink(line.code,line.url)])));
}
function historyTable() {
  if(!result) return;
  table('int-months',['Month',state.region,'Change','US','Change','UK','Change'],
    result.dates.map((d,i)=>[month(d),...result.series.flatMap(s=>[money(s.receipts[i].total,s.id),percent(s.changes[i])])]));
}
function warn(message) {
  $('int-warning').hidden=!message;
  $('int-warning').textContent=message;
}
function render() {
  const invalid=Object.values(state.amounts).includes(null), empty=!Object.values(state.amounts).some(n=>n>0);
  $('int-complete').hidden=true;
  $('int-copy').disabled=invalid;
  $('int-link').hidden=invalid;
  $('int-results').hidden=$('int-quick').hidden=invalid||empty;
  if(invalid || empty) {
    result=null;
    warn(invalid?'Enter non-negative quantities up to one million. Eggs and grams must be whole numbers.':'Add a quantity or select an example basket.');
    if(!invalid)share();
    return;
  }
  result=comparison(c,state);
  const notes=[];
  if(result.breaks.length) notes.push('UK eggs changed in February 2022 from size 4 to a broader dozen. The break in the line marks a change of product. Remove eggs to avoid it.');
  if(state.amounts.flour) notes.push('UK flour is self-raising. The US measures all-purpose white flour. Canadian flour covers a wider mix.');
  const problems=result.series.flatMap(s=>s.missing.map(v=>country(s.id)+' · '+v.label+' · '+month(v.month)));
  if(problems.length) {
    notes.push('Missing prices at your endpoints include '+problems.join(', ')+'.');
    const good=compatibleMonths(c,state.amounts);
    if(good.length>=2){
      const within=good.filter(d=>d>=state.start && d<=state.end);
      const dates=within.length>=2?within:good;
      const first=dates[0],last=dates.at(-1);
      $('int-complete').textContent='Use '+month(first)+' to '+month(last)+' with complete endpoints';
      $('int-complete').hidden=false;
      $('int-complete').onclick=()=>{state.start=first;state.end=state.cursor=last;calendar();render();};
    }else notes.push('Try removing an item or using the other Canadian source.');
  }
  warn(notes.join(' '));
  const active=Object.entries(state.amounts).filter(([,n])=>n>0).map(([k])=>k);
  $('int-experiment').hidden=active.length<2;
  state.omit=active.length<2?null:active.includes(state.omit)?state.omit:result.series[0].driver?.key??active[0];
  setOptions('int-omit',active.map(k=>[k,c.products[k].label]),state.omit);
  $('int-summary').replaceChildren(...result.series.map(costCard));
  $('int-preview').textContent=result.series.map(s=>country(s.id)+' '+percent(s.changes.at(-1))).join(' · ');
  $('int-plot-title').textContent=month(state.start)+' to '+month(state.end);
  $('int-plot-label').textContent='Change in basket cost since '+month(state.start)+' (%). Select the chart or use the slider to see the item prices below.';
  $('int-legend').replaceChildren(...result.series.map(s=>el('span',country(s.id))));
  const gaps=result.series.filter(s=>s.changes.includes(null)).map(s=>
    country(s.id)+(s.changes[0]==null?' has no starting total': ' lacks '+s.changes.filter(v=>v===null).length+' monthly totals'));
  $('int-gaps').textContent=gaps.length?gaps.join('. ')+'. No missing prices are filled in.':'All three baskets have prices for every selected month.';
  $('int-slider').max=result.dates.length-1;
  $('int-csv').onclick=()=>downloadCsv('international-basket-'+state.start+'-'+state.end+'.csv',exportRows(c,result));
  drawGraph();
  cursor(result.dates.indexOf(state.cursor));
  if($('int-history').open) historyTable();
}
async function setup() {
  const read=async f=>{
    const response=await fetch('./data/'+f+'.json',{credentials:'omit'});
    if(!response.ok) throw Error('Could not open '+f);
    return response.json();
  };
  [edition,data]=await Promise.all([read('edition'),read('international')]);
  $('int-retrieved').textContent='Historical comparison from '+month(data.start)+' to '+month(data.end)+
    '. BLS and ONS files retrieved '+data.retrieved+'. Canadian tables retrieved '+edition.retrieved+'.';
  for(const [key,example] of Object.entries(presets)) {
    const b=el('button',example.name);
    b.type='button';
    b.onclick=()=>populate(new URLSearchParams({try:key}));
    $('int-presets').append(b);
  }
  for(const [key,p] of Object.entries(data.products)) {
    const label=el('label',p.label+(p.unit==='eggs'?' (count)':' ('+p.unit+')'));
    const field=el('input');
    field.id='int-q-'+key;
    field.type='number';
    field.min=0;
    field.max=1000000;
    field.step=fraction(p.unit)?'any':1;
    field.inputMode=fraction(p.unit)?'decimal':'numeric';
    field.oninput=()=>{state.amounts[key]=field.validity.badInput?null:quantity(field.value,p.unit);render();};
    label.append(field);
    $('int-amounts').append(label);
  }
  choices('int-source',[['scanner','Scanner · from 2017'],['survey','Survey · from 1995']]);
  $('int-omit').onchange=()=>{
    state.omit=$('int-omit').value;
    $('int-summary').replaceChildren(...result.series.map(costCard));
    share();
  };
  $('int-jump').onclick=()=>{
    $('int-plot-title').focus();
    $('int-plot-title').scrollIntoView({block:'start'});
  };
  $('int-source').onchange=()=>{
    state.source=$('int-source').value;
    const range=coverage(edition,data,state.source,'Canada').dates;
    state.start=range[0];state.end=state.cursor=range.at(-1);
    calendar();render();
  };
  $('int-region').onchange=()=>{state.region=$('int-region').value;calendar();render();};
  $('int-first').onchange=()=>{state.start=$('int-first').value;calendar();render();};
  $('int-last').onchange=()=>{state.end=state.cursor=$('int-last').value;render();};
  $('int-clear').onclick=()=>{
    for(const k of Object.keys(state.amounts)) {state.amounts[k]=0;$('int-q-'+k).value=0;}
    render();
  };
  $('int-slider').oninput=()=>cursor(+$('int-slider').value);
  $('int-back').onclick=()=>cursor(0);
  $('int-forward').onclick=()=>cursor(result.dates.length-1);
  $('int-next').onclick=()=>cursor(+$('int-slider').value+1);
  $('int-prev').onclick=()=>cursor(+$('int-slider').value-1);
  $('int-history').ontoggle=()=>{if($('int-history').open)historyTable();};
  $('int-originals').ontoggle=()=>{if($('int-originals').open)originals();};
  $('int-plot').onclick=e=>{
    const x=e.clientX-$('int-plot').getBoundingClientRect().left;
    cursor(Math.round((x-graph.left)/(graph.right-graph.left)*(result.dates.length-1)));
  };
  new ResizeObserver(drawGraph).observe($('int-plot'));
  $('int-copy').onclick=async()=>{
    try{
      await navigator.clipboard.writeText($('int-link').href);
      $('int-copy-status').textContent='Link copied.';
    }catch{$('int-copy-status').textContent='Use the basket link beside the button.';}
  };
}
function international(){return new URLSearchParams(location.search).get('view')==='international';}
let loaded;
function show() {
  const world=international();
  $('ca-tab').setAttribute('aria-pressed',String(!world));
  $('int-tab').setAttribute('aria-pressed',String(world));
  for(const id of ['canadian','canadian-links','sources']) $(id).hidden=world;
  document.querySelector('header a[href="#sources"],header a[href="#int-sources"]').href=world?'#int-sources':'#sources';
  $('international').hidden=!world;
  if(!world)return;
  loaded??=setup();
  loaded.then(()=>{
    if(!international())return;
    $('int-tool').hidden=false;
    populate(new URLSearchParams(location.search));
    $('int-status').hidden=true;
  }).catch(()=>{
    $('int-tool').hidden=true;
    $('int-status').hidden=false;
    $('int-status').textContent='The international edition could not open. Reload or return to Canada.';
  });
}
$('int-tab').onclick=()=>{
  if(international())return;
  domestic=location.href;
  history.pushState(null,'',state?permalink(state):'?view=international');
  show();
};
$('ca-tab').onclick=()=>{
  if(!international())return;
  history.pushState(null,'',domestic);
  show();
};
document.querySelector('header a[href="#coffee"]').addEventListener('click',()=>{
  if(international())$('ca-tab').click();
});
window.addEventListener('popstate',show);
$('basket-tabs').hidden=false;
show();
