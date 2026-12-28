(function(){
'use strict';
const names=['site','profile','projects','publications','education','experience','skills','interests'];
const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const embedded=window.PORTFOLIO_OFFLINE||null;const preview=!!embedded;
const root=document.getElementById('site-root');let content=null,cleanup=null,dashboardPromise=null;
function asset(path){return embedded?.assets?.[path]||path;}
function safePath(url){if(typeof url!=='string')return '#';if(url.startsWith('https://')||url.startsWith('http://')||url.startsWith('#')||/^(?:assets\/|data\/|index\.html|project\.html)/.test(url))return url;return '#';}
function href(id){return preview?'#project-'+encodeURIComponent(id):'project.html?id='+encodeURIComponent(id);}
function homelink(hash='',isProject=false){return (preview||!isProject?'':'index.html')+(hash?'#'+hash:'');}
function link(text,url,cls='btn',download=null,external=false){
 let safe=download?asset(safePath(url)):safePath(url);
 return '<a class="'+E(cls)+'" href="'+E(safe)+'"'+(download?' download="'+E(download)+'"':'')+(external?' target="_blank" rel="noopener noreferrer"':'')+'>'+E(text)+'</a>';
}
function dl(text,path,cls='btn secondary'){return link(text,path,cls,path.split('/').pop());}
function getCV(cls='btn secondary'){return content.profile.cv?.enabled?dl(content.profile.cv.label,content.profile.cv.path,cls):'';}
function visual(project){
 const v=project.visual||{};if(v.kind==='image')return '<div class="cover workflow-preview"><img src="'+E(asset(safePath(v.src)))+'" alt="'+E(v.alt||project.title)+'" loading="lazy"'+(v.fit==='cover'?' style="width:100%;height:100%;object-fit:cover"':'')+'></div>';
 if(v.kind==='report')return '<div class="cover report-cover" aria-hidden="true"><div><b>'+E(v.title||project.title)+'</b><small>'+E(v.subtitle||'Technical report')+'</small><div class="doc-lines"></div></div></div>';
 const index=Number.isInteger(v.index)&&v.index>=0&&v.index<=7?v.index:0;
 return '<div class="cover cover-'+index+'" role="img" aria-label="Illustrative cover image for '+E(project.title)+'"></div>';
}
function tags(list=[]){return '<div class="tags">'+list.map(x=>'<span class="tag">'+E(x)+'</span>').join('')+'</div>'}
function links(p,cls='btn'){return (p.links||[]).map(l=>link(l.label+' ↗',l.url,cls,null,true)).join('')+(p.downloads||[]).map(d=>dl(d.label+' ↓',d.path,cls==='btn'?'btn secondary':cls)).join('');}
function card(p){return '<article class="project">'+visual(p)+'<div class="project-body"><div class="type">'+E(p.type)+'</div><h3>'+E(p.title)+'</h3><p>'+E(p.summary)+'</p>'+(p.highlight?'<div class="highlight">'+E(p.highlight)+'</div>':'')+tags(p.tags)+(p.status?'<span class="status">'+E(p.status)+'</span>':'')+'<div class="links">'+link('Explore project →',href(p.id),'textlink')+links(p,'textlink')+'</div></div></article>'}
function nav(isProject){
 const p=content.profile,n=content.site.sections;
 return '<a class="skip" href="#main-content">Skip to content</a><header class="nav"><div class="shell navin"><a class="brand" href="'+homelink('home',isProject)+'"><span class="monogram">'+E(p.initials)+'</span>'+E(p.name)+'</a><nav class="navlinks" aria-label="Main navigation">'+n.map(x=>link(x.id==='engineering'?'Projects':x.id==='coursework'?'Coursework':'Research',homelink(x.id,isProject),'')).join('')+link('About',homelink('about',isProject),'')+link('Journey',homelink('journey',isProject),'')+getCV('navgh')+link('GitHub ↗',p.github,'navgh',null,true)+'</nav></div></header>';
}
function footer(isProject){return '<footer class="shell footer"><span>© '+new Date().getFullYear()+' '+E(content.profile.name)+'</span><a href="'+homelink('home',isProject)+'">Back to home ↑</a></footer>';}
function section(s,i){const ps=content.projects.filter(p=>p.section===s.id),pubs=s.id==='research'?content.publications:[];return '<section id="'+E(s.id)+'"'+(i%2===1?' class="band"':'')+'><div class="shell"><div class="sectionhead"><div><div class="eyebrow">'+E(s.label)+'</div><h2>'+E(s.heading)+'</h2></div><p>'+E(s.intro)+'</p></div><div class="grid">'+ps.map(card).join('')+'</div>'+(!ps.length?'<p>No projects in this section yet.</p>':'')+pubs.map(p=>'<div class="publication"><div class="type">'+E(p.status)+'</div><p><strong>'+E(p.title)+'</strong> · '+E(p.collaboration)+'</p><p>'+E(p.note)+'</p>'+(p.url?link('Publication ↗',p.url,'textlink',null,true):'')+'</div>').join('')+'</div></section>'}
function home(){
 const p=content.profile;
 const timeline=[...content.education,...content.experience].sort((a,b)=>a.order-b.order);
 return '<main id="main-content"><div class="shell" id="home"><div class="hero"><div><div class="eyebrow">'+E(p.eyebrow)+'</div><h1>Hi, I’m '+E(p.firstName)+'<span>'+E(p.lastName)+'.</span></h1><p class="hero-role">'+E(p.headline)+'</p><p class="lead">'+E(p.intro)+'</p><div class="actions">'+link('Explore my research ↓','#research')+getCV()+link('LinkedIn ↗',p.linkedin,'btn secondary',null,true)+'</div></div><aside class="hero-profile"><div class="profile-head"><div class="portrait"><img src="'+E(asset(safePath(p.portrait)))+'" alt="'+E(p.portraitAlt)+'" fetchpriority="high"></div><div><strong>'+E(p.panelTitle)+'</strong><p>'+E(p.panelText)+'</p><p class="location">Based in '+E(p.location)+'</p></div></div><div class="profile-focus">'+p.focus.map(x=>'<div>'+E(x)+'</div>').join('')+'</div></aside></div><div class="metrics">'+p.metrics.map(m=>'<div class="metric"><b>'+E(m.value)+'</b><span>'+E(m.label)+'</span></div>').join('')+'</div></div>'+content.site.sections.map(section).join('')+'<section class="band" id="about"><div class="shell aboutgrid"><div><div class="eyebrow">About me</div><h2>'+E(p.aboutHeading)+'</h2>'+p.about.map(t=>'<p>'+E(t)+'</p>').join('')+'<div class="personal"><h3>Beyond the keyboard</h3><p>'+E(p.hobbyIntro)+'</p><div class="interests">'+content.interests.map(x=>'<div class="interest">'+E(x.icon)+' '+E(x.name)+'</div>').join('')+'</div></div></div><div class="skills">'+content.skills.map(s=>'<div class="skillgroup"><b>'+E(s.title)+'</b><p>'+s.items.map(E).join(' · ')+'</p></div>').join('')+'</div></div></section><div class="shell"><section id="journey"><div class="sectionhead"><div><div class="eyebrow">Professional journey</div><h2>Education & experience</h2></div><p>From public service and engineering to data science and AI research.</p></div><div class="timeline">'+timeline.map(t=>'<article class="time-item"><span class="date">'+E(t.date)+'</span><h3>'+E(t.title)+'</h3><p>'+E(t.description)+'</p></article>').join('')+'</div></section><section id="contact" class="contact"><div><h2>Get in touch</h2><p>'+E(p.contact)+'</p>'+(!p.cv?.enabled&&p.cv?.note?'<p class="note">'+E(p.cv.note)+'</p>':'')+'</div><div class="actions">'+getCV()+link('Connect on LinkedIn ↗',p.linkedin,'btn secondary',null,true)+'</div></section></div></main>';
}
function block(title,html,wide=false){return '<div class="case-block'+(wide?' wide':'')+'"><h2>'+E(title)+'</h2>'+html+'</div>';}
const para=t=>'<p>'+E(t)+'</p>';
function electionMarkup(){
 return '<section class="dash" aria-labelledby="dashboard-title"><h2 id="dashboard-title">Interactive forecast explorer</h2><p class="sub">Compare models across three elections, then explore actual and predicted turnout for every municipality in 2026. Data are from the public GitHub results files.</p><h3>Model comparison</h3><div class="controls"><div class="control"><label for="metric-year">Election year</label><select id="metric-year"><option>2018</option><option>2022</option><option selected>2026</option></select></div><div class="control"><label for="metric-type">Evaluation metric</label><select id="metric-type"><option value="MAE">MAE (pp)</option><option value="RMSE">RMSE (pp)</option><option value="R2">R²</option></select></div></div><div class="chart-shell"><div class="bar-grid" id="metric-bars"></div><p class="chart-note" id="metric-note" aria-live="polite">Loading data…</p></div><div class="dashboard-body"><div><h3>Actual vs. predicted turnout, 2026</h3><div class="controls"><div class="control"><label for="municipal-model">Forecast model</label><select id="municipal-model"><option>Baseline</option><option>Linear Regression</option><option>Decision Tree</option><option>Random Forest</option></select></div><div class="control"><label for="municipal-name">Municipality</label><select id="municipal-name"></select></div></div><div class="scatter-box" id="scatter-box"><canvas id="municipal-scatter" role="img" aria-label="Scatter plot of actual and predicted turnout"></canvas></div><p class="chart-note" id="scatter-note"></p></div><div class="municipal-details" aria-live="polite"><h3 id="municipal-title">Selected municipality</h3><p class="note">Forecasts were generated on 9 September 2026.</p><div class="municipal-values" id="municipal-values"></div><div class="data-table-wrap"><table class="results-table"><thead><tr><th>Model</th><th>Forecast</th><th>Error</th></tr></thead><tbody id="municipal-compare"></tbody></table></div><p class="note">Error = forecast minus actual, in percentage points.</p></div></div><div class="source-list">'+dl('Download model comparison CSV','assets/model_comparison_2018_2026.csv','textlink')+dl('Download 290-municipality data CSV','assets/post_election_evaluation_2026.csv','textlink')+link('Source repository ↗','https://github.com/tushar1225doit/swedish-voter-turnout-forecast','textlink',null,true)+'</div></section>';
}
function casePage(p){
 const section=content.site.sections.find(s=>s.id===p.section);const back=homelink(p.section,true);
 let detail='<main class="case shell" id="main-content"><a class="crumb" href="'+back+'">← Back to '+E(section?.heading||'projects')+'</a><div class="case-hero"><div><div class="eyebrow">'+E(p.type)+'</div><h1>'+E(p.title)+'</h1><p class="case-lead">'+E(p.summary)+'</p>'+tags(p.tags)+(p.status?'<p class="status" style="margin-top:9px">'+E(p.status)+'</p>':'')+'<div class="actions" style="margin-top:16px">'+links(p)+'</div></div>'+visual(p)+'</div>';
 if(p.dashboard==='election')detail+=electionMarkup();
 detail+='<div class="case-summary">'+block('Research question / objective',para(p.question))+block('Method and contribution',para(p.method))+block('Outcome',para(p.outcome))+block('Limitations and status',para(p.limitations||'Project materials and detailed evaluation are listed when available.'));
 if(p.workflow){const w=p.workflow;detail+=block(w.title,'<figure><img class="full-workflow" src="'+E(asset(safePath(w.image)))+'" alt="'+E(w.alt)+'"><figcaption>'+E(w.caption)+'</figcaption></figure><div class="actions" style="margin-top:14px">'+dl('Download original workflow graphic',w.image)+links(p)+'</div><ol class="workflow-steps">'+w.stages.map(s=>'<li><b>'+E(s.title)+'</b>'+E(s.description)+'</li>').join('')+'</ol><p class="note">'+E(w.note)+'</p>',true);}
 if(p.reportNote)detail+=block('Report status',para(p.reportNote),true);
 for(const pub of content.publications.filter(x=>x.projectId===p.id))detail+=block('Publication status',para(pub.status+' · '+pub.collaboration)+para(pub.note)+(pub.url?link('View publication ↗',pub.url,'textlink',null,true):''),true);
 for(const extra of p.details||[])detail+=block(extra.title,(extra.paragraphs||[]).map(para).join(''),true);
 return detail+'</div></main>';
}
// RFC 4180-compatible CSV reader, including quoted names and commas.
function parseCSV(input,stringKeys=[]){
 const rows=[];let row=[],field='',quoted=false;
 for(let i=0;i<input.length;i++){const c=input[i];if(c==='"'){if(quoted&&input[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(field);field='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&input[i+1]==='\n')i++;row.push(field);if(row.some(x=>x!==''))rows.push(row);row=[];field='';}else field+=c;}
 if(field||row.length){row.push(field);rows.push(row);}const headers=rows.shift().map(x=>x.replace(/^\uFEFF/,''));return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,stringKeys.includes(h)||r[i]===''?r[i]:Number(r[i])])));
}
async function loadElection(){
 if(!dashboardPromise)dashboardPromise=(async()=>{if(embedded?.election)return embedded.election;const fetchText=async f=>{let r=await fetch(f);if(!r.ok)throw Error('Could not load '+f);return r.text();};let [a,b,c]=await Promise.all(['assets/model_comparison_2018_2026.csv','assets/post_election_metrics_2026.csv','assets/post_election_evaluation_2026.csv'].map(fetchText));return {comparison:parseCSV(a,['model']),metrics:parseCSV(b,['model']),municipalities:parseCSV(c,['municipality_code','municipality_name','forecast_generated_on'])};})();return dashboardPromise;
}
let renderToken=0;
async function render(){
 const token=++renderToken;if(cleanup){cleanup();cleanup=null;}
 const hash=decodeURIComponent(location.hash.slice(1));const id=preview&&hash.startsWith('project-')?hash.slice(8):(!preview&&document.body.dataset.page==='project'?new URLSearchParams(location.search).get('id'):null);
 const p=id&&content.projects.find(x=>x.id===id);
 document.title=p?p.title+' | '+content.profile.name:content.site.title;
 if(id&&!p){root.innerHTML=nav(true)+'<main class="case shell" id="main-content"><h1>Project not found</h1><p>It may have moved or been removed.</p><p>'+link('Return home',homelink('home',true))+'</p></main>'+footer(true);return;}
 root.innerHTML=nav(!!p)+(p?casePage(p):home())+footer(!!p);
 if(p&&p.dashboard==='election'){try{const data=await loadElection();if(token===renderToken)cleanup=window.initElectionDashboard(data);}catch(e){if(token===renderToken)document.getElementById('metric-note').textContent='The dashboard data could not be loaded. Download the CSV files below.';}}
 if(preview&&p){window.scrollTo(0,0);}else if(hash&&!hash.startsWith('project-')){requestAnimationFrame(()=>document.getElementById(hash)?.scrollIntoView());}
}
async function load(){
 try{if(embedded)content=embedded.data;else {const out=await Promise.all(names.map(async n=>{let r=await fetch('data/'+n+'.json');if(!r.ok)throw Error(n);return r.json();}));content=Object.fromEntries(names.map((n,i)=>[n,out[i]]));}await render();if(preview)window.addEventListener('hashchange',()=>render());}
 catch(e){root.innerHTML='<main class="shell" style="padding:48px 0"><h1>Portfolio could not load</h1><p>If opening from a downloaded folder, start a local server with <code>python -m http.server 8000</code> and visit <code>http://localhost:8000</code>. The standalone preview works offline.</p></main>';console.error(e);}
}
window.portfolioCore={parseCSV,href,safePath,card};load();
})();
