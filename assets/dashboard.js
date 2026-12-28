window.initElectionDashboard=function(dataset){
'use strict';const models=['Baseline','Linear Regression','Decision Tree','Random Forest'];const keys={Baseline:'baseline','Linear Regression':'linear_regression','Decision Tree':'decision_tree','Random Forest':'random_forest'};
function compareRows(year,metric){return dataset.comparison.filter(d=>d.election===Number(year)).map(d=>({name:d.model,value:Number(d[metric])}));}
function metricBest(rows,metric){return rows.reduce((a,b)=>(metric==='R2'?b.value>a.value:b.value<a.value)?b:a);}
function municipal(code,model){let r=dataset.municipalities.find(x=>x.municipality_code===code);if(!r)return null;let pred=r[keys[model]+'_prediction'];return {name:r.municipality_name,actual:r.turnout_2026_pct,prediction:pred,previous:r.previous_turnout_pct,error:pred-r.turnout_2026_pct};}
function format(v,d=3){return Number(v).toFixed(d);}function signed(v){return (v>0?'+':'')+format(v,2);}
window.portfolioElection={compareRows,metricBest,municipal};
const barRoot=document.getElementById('metric-bars'),year=document.getElementById('metric-year'),metric=document.getElementById('metric-type'),bestText=document.getElementById('metric-note');
const model=document.getElementById('municipal-model'),municipality=document.getElementById('municipal-name'),canvas=document.getElementById('municipal-scatter'),plotBox=document.getElementById('scatter-box'),stats=document.getElementById('municipal-values'),selectedTitle=document.getElementById('municipal-title'),table=document.getElementById('municipal-compare'),sourceNote=document.getElementById('scatter-note');
if(!barRoot||!canvas)return;
let points=[];
function renderBars(){
 const rows=compareRows(year.value,metric.value),best=metricBest(rows,metric.value),max=Math.max(.001,...rows.map(x=>x.value)),min=Math.min(0,...rows.map(x=>x.value)),span=max-min||1,zero=(0-min)/span*100;
 barRoot.replaceChildren();
 barRoot.setAttribute('aria-label',year.value+' model comparison: '+metric.value);
 rows.forEach(r=>{let line=document.createElement('div');line.className='bar-row'+(r.name===best.name?' best':'');let lab=document.createElement('span');lab.textContent=r.name;let track=document.createElement('div');track.className='bar-track';let fill=document.createElement('div');fill.className='bar-fill';fill.style.left=Math.min(zero,(r.value-min)/span*100)+'%';fill.style.width=Math.max(.3,Math.abs(r.value)/span*100)+'%';let axis=document.createElement('div');axis.className='bar-zero';axis.style.left=zero+'%';track.append(fill,axis);let v=document.createElement('span');v.className='value';v.textContent=format(r.value);line.append(lab,track,v);barRoot.append(line);});
 const unit=metric.value==='R2'?'':' pp';bestText.textContent=best.name+' performed best for '+year.value+' ('+format(best.value)+unit+'). '+(metric.value==='R2'?'Higher is better; negative values are possible.':'Lower is better.');
}
const sorted=dataset.municipalities.slice().sort((a,b)=>a.municipality_name.localeCompare(b.municipality_name,'sv'));
for(const r of sorted){const option=document.createElement('option');option.value=r.municipality_code;option.textContent=r.municipality_name;municipality.append(option);}const lund=sorted.find(r=>r.municipality_name==='Lund');municipality.value=(lund||sorted[0]).municipality_code;
function renderMunicipal(){
 const d=municipal(municipality.value,model.value);if(!d)return;selectedTitle.textContent=d.name+' · '+model.value;
 stats.innerHTML='';for(const [label,value] of [['Actual 2026 turnout',format(d.actual,2)+'%'],['Forecast',format(d.prediction,2)+'%'],['Previous turnout',format(d.previous,2)+'%'],['Forecast error',signed(d.error)+' pp']]){let box=document.createElement('div'),b=document.createElement('strong'),s=document.createElement('span');b.textContent=value;s.textContent=label;box.append(b,s);stats.append(box);}
 table.replaceChildren();for(const m of models){let v=municipal(municipality.value,m);let tr=document.createElement('tr');if(m===model.value)tr.className='selected';for(const value of [m,format(v.prediction,2)+'%',signed(v.error)+' pp']){let td=document.createElement('td');td.textContent=value;tr.append(td);}table.append(tr);}
 const m=dataset.metrics.find(x=>x.model===model.value);sourceNote.textContent='Each dot represents one of 290 municipalities. '+model.value+' 2026: MAE '+format(m.MAE)+' pp; bias '+signed(m.Bias)+' pp. Select a municipality or click a point.';
 drawScatter();
}
function drawScatter(){
 const box=plotBox.getBoundingClientRect();if(box.width<50||box.height<50)return;const dpr=Math.min(window.devicePixelRatio||1,2),W=box.width,H=box.height;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);let ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);ctx.clearRect(0,0,W,H);
 const pad={l:46,r:20,t:14,b:42};const all=dataset.municipalities;const key=keys[model.value]+'_prediction';const vals=all.flatMap(r=>[r.turnout_2026_pct,r[key]]),lo=Math.floor(Math.min(...vals)/5)*5,hi=Math.ceil(Math.max(...vals)/5)*5;
 const x=v=>pad.l+(v-lo)/(hi-lo)*(W-pad.l-pad.r),y=v=>H-pad.b-(v-lo)/(hi-lo)*(H-pad.t-pad.b);
 ctx.font='11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='#d5dfd4';ctx.fillStyle='#53665b';
 for(let t=lo;t<=hi;t+=5){ctx.beginPath();ctx.moveTo(x(t),pad.t);ctx.lineTo(x(t),H-pad.b);ctx.stroke();ctx.beginPath();ctx.moveTo(pad.l,y(t));ctx.lineTo(W-pad.r,y(t));ctx.stroke();ctx.fillText(String(t),x(t),H-pad.b+13);ctx.textAlign='right';ctx.fillText(String(t),pad.l-6,y(t));ctx.textAlign='center';}
 ctx.strokeStyle='#446957';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(pad.l,pad.t);ctx.lineTo(pad.l,H-pad.b);ctx.lineTo(W-pad.r,H-pad.b);ctx.stroke();
 ctx.strokeStyle='#9a8868';ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(x(lo),y(lo));ctx.lineTo(x(hi),y(hi));ctx.stroke();ctx.setLineDash([]);ctx.lineWidth=1;
 ctx.fillStyle='#53665b';ctx.fillText('Actual 2026 turnout (%)',(pad.l+W-pad.r)/2,H-7);
 ctx.save();ctx.translate(11,(pad.t+H-pad.b)/2);ctx.rotate(-Math.PI/2);ctx.fillText('Forecast turnout (%)',0,0);ctx.restore();
 points=all.map(r=>({code:r.municipality_code,x:x(r.turnout_2026_pct),y:y(r[key])}));ctx.fillStyle='#4b876f9c';for(const p of points){ctx.beginPath();ctx.arc(p.x,p.y,3.2,0,Math.PI*2);ctx.fill();}
 const p=points.find(r=>r.code===municipality.value);if(p){ctx.fillStyle='#cf8d3c';ctx.strokeStyle='#fffefa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,6,0,Math.PI*2);ctx.fill();ctx.stroke();}
 canvas.setAttribute('aria-label','Observed versus forecast turnout for '+model.value+'. The highlighted point is '+(municipality.options[municipality.selectedIndex]?.textContent||'the selected municipality')+'. A dashed diagonal marks perfect prediction.');
}
canvas.addEventListener('click',e=>{let r=canvas.getBoundingClientRect();let best=points.reduce((a,p)=>{let d=Math.hypot(p.x-(e.clientX-r.left),p.y-(e.clientY-r.top));return d<a.distance?{code:p.code,distance:d}:a;},{code:null,distance:Infinity});if(best.code&&best.distance<18){municipality.value=best.code;renderMunicipal();}});
year.addEventListener('change',renderBars);metric.addEventListener('change',renderBars);model.addEventListener('change',renderMunicipal);municipality.addEventListener('change',renderMunicipal);
window.addEventListener('resize',drawScatter);let observer=null;if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(drawScatter);observer.observe(plotBox);}
renderBars();renderMunicipal();return ()=>{window.removeEventListener('resize',drawScatter);if(observer)observer.disconnect();};
};
