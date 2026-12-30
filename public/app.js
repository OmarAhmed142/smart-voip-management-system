const $ = s => document.querySelector(s);
let me = null, lookups = {}, current = 'dashboard', chatTimer = null, lastChatId = 0;
const ADMIN='Administrator', NETWORK='Network Administrator', SUPPORT='Support Agent', CUSTOMER='Customer';
const PAGES = [
  ['dashboard','📊 Dashboard',[ADMIN,NETWORK,SUPPORT]],
  ['customers','🏨 Customers',[ADMIN,NETWORK,SUPPORT]],
  ['branches','📍 Branches',[ADMIN,NETWORK,SUPPORT]],
  ['employees','👥 Employees',[ADMIN,NETWORK,SUPPORT]],
  ['extensions','☎️ Extensions',[ADMIN,NETWORK,SUPPORT]],
  ['devices','📞 Devices',[ADMIN,NETWORK,SUPPORT]],
  ['tickets','🎫 Tickets',[ADMIN,NETWORK,SUPPORT]],
  ['knowledge','📚 Knowledge Base',[ADMIN,NETWORK,SUPPORT]],
  ['maintenance','🛠️ Maintenance',[ADMIN,NETWORK,SUPPORT]],
  ['reports','📈 Reports',[ADMIN,NETWORK,SUPPORT]],
  ['workload','🎧 Technician Workload',[ADMIN,NETWORK,SUPPORT]],
  ['warranty','🛡️ Device Warranty',[ADMIN,NETWORK,SUPPORT]],
  ['contracts','📄 Contracts',[ADMIN,NETWORK,SUPPORT]],
  ['insights','🔁 Recurring & Branches',[ADMIN,NETWORK,SUPPORT]],
  ['map','🗺️ Branch Map',[ADMIN,NETWORK,SUPPORT,CUSTOMER]],
  ['chat','💬 Team Chat',[ADMIN,NETWORK,SUPPORT]],
  ['users','🔐 Users',[ADMIN]],
  ['activity','👀 User Activity',[ADMIN]],
  ['backup','💾 Backup & Restore',[ADMIN]],
  ['settings','⚙️ System Settings',[ADMIN]],
  ['permissions','🛡️ Role Permissions',[ADMIN]],
  ['email','📧 Email Outbox',[ADMIN]],
  ['scheduled','🗓️ Scheduled Reports',[ADMIN]],
  ['audit','🧾 Audit Log',[ADMIN]],
  ['portal','🏠 My Portal',[CUSTOMER]],
  ['mydevices','📞 My Branches & Devices',[CUSTOMER]],
  ['mytickets','🎫 My Tickets',[CUSTOMER]],
  ['mycontract','📄 My Contract',[CUSTOMER]]
];
const permissionFor=(page,action='view')=>me.role===ADMIN || !!me.permissions?.[page]?.[action];
const canWrite = page => permissionFor(page,'create') || permissionFor(page,'edit');
const canCreate = page => permissionFor(page,'create');
const canEdit = page => permissionFor(page,'edit');
const canDelete = page => permissionFor(page,'delete');
async function api(url, opt={}) {
  const r = await fetch(url, { headers:{'Content-Type':'application/json'}, ...opt });
  const data = await r.json().catch(()=>({}));
  if (!r.ok) { sfx.error(); throw new Error(data.error || 'Request failed'); }
  if (opt.method && opt.method !== 'GET' && !url.includes('/notifications') && !url.includes('/login')) sfx.success();
  return data;
}
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const badge = v => v ? `<span class="badge ${esc(String(v).replace(/ /g,'-'))}">${esc(v)}</span>` : '—';
const fmtDate = v => v ? new Date(v).toLocaleString() : '—';
const fmtDay = v => v ? String(v).slice(0,10) : '—';
const COLORS = ['#7c3aed','#14b8a6','#f59e0b','#dc2626','#3b82f6','#ec4899','#22c55e','#f97316'];
// ---------- UI sounds (Web Audio, no files) ----------
let audioCtx = null, soundOn = localStorage.getItem('voip_sound') !== 'off';
function ensureAudio(){ if (!audioCtx) { try { audioCtx = new (window.AudioContext||window.webkitAudioContext)(); } catch(e){} }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume(); }
function tone(freq, t0, dur, type='sine', vol=0.08){
  if (!soundOn || !audioCtx) return;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, audioCtx.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + t0 + dur);
  o.connect(g).connect(audioCtx.destination);
  o.start(audioCtx.currentTime + t0); o.stop(audioCtx.currentTime + t0 + dur + 0.02);
}
const sfx = {
  click:  () => tone(660, 0, .07, 'triangle', .045),
  nav:    () => { tone(520,0,.08,'triangle',.05); tone(780,.06,.1,'triangle',.05); },
  success:() => { tone(659,0,.12); tone(880,.09,.16); },
  error:  () => { tone(220,0,.16,'square',.04); tone(185,.12,.2,'square',.04); },
  ding:   () => { tone(1175,0,.25,'sine',.07); tone(1568,.08,.3,'sine',.05); },
  login:  () => { tone(523,0,.14); tone(659,.11,.14); tone(784,.22,.22); tone(1047,.33,.3,'sine',.06); }
};
document.addEventListener('pointerdown', ensureAudio, { once:false });
document.addEventListener('click', e => {
  ensureAudio();
  if (e.target.closest('#nav button')) sfx.nav();
  else if (e.target.closest('.btn, .icon-btn, .theme-fab, .search-item, .notif')) sfx.click();
});
function applySoundBtn(){ const b=$('#soundBtn'); if (b) b.textContent = soundOn ? '🔊' : '🔇'; }


const CONFIG = {
  customers:{ title:'Customers', id:'customer_id',
    cols:[['customer_id','ID'],['name','Name'],['type','Type'],['contract_status','Contract'],['primary_contact_name','Primary contact'],['primary_contact_phone','Phone'],['primary_contact_email','Email']],
    fields:[['name','Name','text'],['type','Type','select',['Hotel','Restaurant','Company']],['contact_info','General contact information','text',null,true],
      ['tax_code','Tax code','text',null,true],['registration_code','Registration code','text',null,true],
      ['contract_status','Contract status','select',['Active','Pending','Expired','Cancelled']],
      ['primary_contact_name','Primary contact person','text',null,true],['primary_contact_phone','Primary contact phone','tel',null,true],
      ['primary_contact_email','Primary contact email','email',null,true],['technical_contact_name','Technical contact person','text',null,true],
      ['technical_contact_phone','Technical contact phone','tel',null,true],['technical_contact_email','Technical contact email','email',null,true],
      ['notes','Notes','textarea',null,true]] },
  branches:{ title:'Branches', id:'branch_id',
    cols:[['branch_id','ID'],['code','Code'],['name','Branch'],['customer_name','Customer'],['city','City'],['address','Address'],['network_subnet','Subnet']],
    fields:[['customer_id','Customer','lookup','customers'],['code','Branch code (unique per customer)','text',null,true],
      ['name','Branch name','text'],['city','City','text',null,true],['address','Address','text',null,true],
      ['network_subnet','Network subnet (e.g. 10.20.0.0/24)','text',null,true],['network_notes','Network notes','textarea',null,true],
      ['latitude','Latitude','number',null,true],['longitude','Longitude','number',null,true]] },
  employees:{ title:'Employees', id:'employee_id',
    cols:[['employee_id','ID'],['name','Name'],['branch_name','Branch'],['job_title','Job'],['department','Department'],['email','Email'],['status','Status']],
    fields:[['branch_id','Branch','lookup','branches'],['name','Name','text'],['job_title','Job title','text',null,true],
      ['department','Department','text',null,true],['email','Email','email',null,true],['status','Status','select',['Active','On Leave','Inactive']]] },
  extensions:{ title:'Extensions', id:'extension_id',
    cols:[['extension_number','Extension'],['label','Label'],['employee_name','Employee'],['branch_name','Branch'],['device_name','Device'],['sip_uri','SIP URI'],['status','Status']],
    fields:[['employee_id','Employee','lookup','employees'],['branch_id','Branch','lookup','branches',true],
      ['extension_number','Extension number (unique)','text'],['label','Display label','text',null,true],
      ['sip_uri','SIP URI','text',null,true],['status','Status','select',['Active','Inactive','Suspended']]] },
  devices:{ title:'Devices', id:'device_id',
    cols:[['device_id','ID'],['name','Device'],['customer_name','Customer'],['branch_name','Branch'],['extension_number','Ext'],['model','Model'],['ip_address','IP'],['mac_address','MAC'],['status','Status']],
    fields:[['branch_id','Branch','lookup','branches'],['extension_id','Extension','lookup','extensions',true],['name','Device name','text'],
      ['device_type','Device type','select',['IP Phone','Gateway','PBX','Conference Phone','Softphone','Other']],
      ['model','Model','text',null,true],['vendor','Vendor','text',null,true],['serial_number','Serial number (unique)','text',null,true],
      ['mac_address','MAC address (unique)','text',null,true],['ip_address','IP address','text',null,true],
      ['firmware_version','Firmware version','text',null,true],['status','Status','select',['Online','Offline','Warning']],
      ['diagnostic_remarks','Diagnostic remarks','textarea',null,true],
      ['last_maintenance_date','Last maintenance','date',null,true],['next_maintenance_date','Next maintenance','date',null,true],
      ['warranty_end_date','Warranty end date','date',null,true],['supplier','Supplier company','text',null,true]] },
  tickets:{ title:'Tickets', id:'ticket_id',
    cols:[['ticket_id','ID'],['subject','Subject'],['category','Category'],['customer_name','Customer'],['branch_name','Branch'],['device_name','Device'],['assigned_name','Assigned'],['priority','Priority'],['status','Status'],['sla_status','SLA'],['satisfaction_rating','Rating']],
    fields:[['branch_id','Branch','lookup','branches'],['device_id','Device (optional)','lookup','devices',true],
      ['assigned_to','Support Agent','lookup','supportAgents',true],['subject','Subject','text',null,true],
      ['category','Category','select',['General Support','Connectivity','Voice Quality','Device Hardware','Extension','Installation','Network','Account']],
      ['description','Description','textarea'],['priority','Priority','select',['Low','Medium','High','Critical']],
      ['status','Status','select',['Open','In Progress','Resolved','Closed']]] },
  contracts:{ title:'Contracts', id:'contract_id',
    cols:[['contract_id','ID'],['customer_name','Customer'],['service_type','Service'],['start_date','Start'],['end_date','End'],['status','Status'],['contract_alert','Alert']],
    fields:[['customer_id','Customer','lookup','customers'],['service_type','Service type','text'],['start_date','Start date','date'],['end_date','End date','date'],['status','Status','select',['Active','Expired','Pending','Cancelled']],['notes','Notes','text',null,true]] },
  users:{ title:'Users', id:'user_id',
    cols:[['user_id','ID'],['full_name','Full name'],['username','Username'],['email','Email'],['role','Role'],['is_active','Active'],['customer_name','Customer (portal)'],['last_login_at','Last login']],
    fields:[['full_name','Full name','text',null,true],['username','Username','text'],['email','Email','email',null,true],
      ['password','Password (leave blank to keep; new users need a strong password)','password'],
      ['role','Role','select',[ADMIN,NETWORK,SUPPORT,CUSTOMER]],['customer_id','Customer (for Customer role)','lookup','customers',true],
      ['is_active','Account active','checkbox',null,true]] }
};

async function loadLookups(){ lookups = await api('/api/lookups'); }
function renderNav(){
  $('#nav').innerHTML = PAGES.filter(p=>p[2].includes(me.role) && permissionFor(
      {workload:'reports',warranty:'devices',insights:'reports',activity:'audit',backup:'backup',portal:'dashboard',mydevices:'devices',mytickets:'tickets',mycontract:'contracts'}[p[0]]||p[0],'view'))
    .map(p=>`<button data-page="${p[0]}" class="${current===p[0]?'active':''}">${p[1]}</button>`).join('');
  document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>show(b.dataset.page));
  $('#whoami').innerHTML = `<b>${esc(me.full_name||me.username)}</b><br>${esc(me.username)} · ${esc(me.role)}`;
}
async function show(page){
  if(chatTimer){clearInterval(chatTimer);chatTimer=null;}
  current = page; renderNav();
  $('#pageTitle').textContent = ((PAGES.find(p=>p[0]===page)||[])[1] || page).replace(/^\S+\s/,'');
  document.body.classList.remove('swipe-in'); void document.body.offsetWidth; document.body.classList.add('swipe-in');
  $('#topActions').innerHTML = '';
  $('#content').innerHTML = '<div class="panel muted">Loading…</div>';
  try {
    if (page==='dashboard' || page==='portal') await dashboard();
    else if (page==='workload') await workloadPage();
    else if (page==='warranty') await warrantyPage();
    else if (page==='insights') await insightsPage();
    else if (page==='activity') await activityPage();
    else if (page==='backup') await backupPage();
    else if (page==='map') await mapPage();
    else if (page==='chat') await chatPage();
    else if (page==='settings') await settingsPage();
    else if (page==='permissions') await permissionsPage();
    else if (page==='email') await emailPage();
    else if (page==='scheduled') await scheduledPage();
    else if (page==='mydevices' || page==='mycontract') await portalSection(page);
    else if (page==='mytickets') await crudPage('tickets');
    else if (page==='audit') await auditPage();
    else if (page==='knowledge') await knowledgePage();
    else if (page==='maintenance') await maintenancePage();
    else if (page==='reports') await reportsPage();
    else await crudPage(page);
    $('#content').classList.remove('page-anim'); void $('#content').offsetWidth;
    $('#content').classList.add('page-anim');
  } catch(e){ $('#content').innerHTML = `<div class="panel error">${esc(e.message)}</div>`; }
}

// ---------- charts (pure SVG, animated) ----------
function donut(rows, key, title){
  const total = rows.reduce((s,r)=>s+Number(r.c),0) || 1;
  let acc = 0; const R = 70, C = 2*Math.PI*R;
  const segs = rows.map((r,i)=>{
    const frac = Number(r.c)/total, dash = frac*C, off = -acc*C; acc += frac;
    return `<circle r="${R}" cx="90" cy="90" fill="none" stroke="${COLORS[i%COLORS.length]}" stroke-width="30"
      stroke-dasharray="${dash} ${C-dash}" stroke-dashoffset="${off}" transform="rotate(-90 90 90)">
      <animate attributeName="stroke-dasharray" from="0 ${C}" to="${dash} ${C-dash}" dur="1s" fill="freeze"/></circle>`;
  }).join('');
  const legend = rows.map((r,i)=>`<div><span class="dot" style="background:${COLORS[i%COLORS.length]}"></span>${esc(r[key])} — <b>${r.c}</b> (${Math.round(r.c/total*100)}%)</div>`).join('');
  return `<div class="panel"><h3>${title}</h3><div class="chart-wrap">
    <svg width="180" height="180" viewBox="0 0 180 180">${segs}
    <text x="90" y="86" text-anchor="middle" style="font-size:26px;font-weight:800;fill:var(--purple)">${total}</text>
    <text x="90" y="106" text-anchor="middle">total</text></svg>
    <div class="legend">${legend || '<span class="muted">No data</span>'}</div></div></div>`;
}
function bars(title, rows, key){
  const max = Math.max(1, ...rows.map(r=>Number(r.c)));
  return `<div class="panel"><h3>${title}</h3>` + (rows.length ? rows.map((r,i)=>
    `<div class="bar-row"><span>${badge(r[key])}</span><div class="bar"><i style="width:${r.c/max*100}%;background:linear-gradient(90deg,${COLORS[i%COLORS.length]},#14b8a6)"></i></div><b>${r.c}</b></div>`).join('')
    : '<p class="muted">No data yet</p>') + '</div>';
}
function lineChart(trend){
  const days = [];
  for (let i=13;i>=0;i--){ const d=new Date(); d.setDate(d.getDate()-i);
    const key=d.toISOString().slice(0,10);
    days.push({label:key.slice(5), c:Number((trend.find(t=>String(t.day).slice(0,10)===key)||{c:0}).c)}); }
  const max = Math.max(1,...days.map(d=>d.c)), W=640,H=210,P=34;
  const pts = days.map((d,i)=>[P+i*(W-2*P)/13, H-P-(d.c/max)*(H-2*P)]);
  const path = pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const area = path + ` L${pts[13][0]} ${H-P} L${pts[0][0]} ${H-P} Z`;
  return `<div class="panel"><h3>🎫 Tickets created — last 14 days</h3>
    <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">
    <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7c3aed" stop-opacity=".45"/><stop offset="1" stop-color="#14b8a6" stop-opacity=".05"/>
    </linearGradient></defs>
    <path d="${area}" fill="url(#ag)"/>
    <path class="line-anim" d="${path}" fill="none" stroke="#7c3aed" stroke-width="3" stroke-linecap="round"/>
    ${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#14b8a6"><title>${days[i].label}: ${days[i].c}</title></circle>
      <text x="${p[0]}" y="${H-10}" text-anchor="middle">${i%2? '' : days[i].label}</text>`).join('')}
    </svg></div>`;
}
function flowChart(tickStatus){
  const by = s => Number((tickStatus.find(r=>r.status===s)||{c:0}).c);
  const steps = [['🆕 Open',by('Open')],['🔧 In Progress',by('In Progress')],['✅ Resolved',by('Resolved')],['🔒 Closed',by('Closed')]];
  return `<div class="panel"><h3>🔀 Ticket workflow flow</h3><div class="flow stagger">` +
    steps.map((s,i)=>`${i?'<div class="flow-arrow">➜</div>':''}<div class="flow-step"><div class="n" data-count="${s[1]}">0</div>${s[0]}</div>`).join('') +
    `</div><p class="muted">Every ticket moves Open → In Progress → Resolved → Closed, with each change saved in its history.</p></div>`;
}
function animateCounters(){
  document.querySelectorAll('[data-count]').forEach(el=>{
    const target = Number(el.dataset.count)||0, t0 = performance.now();
    const tick = t => { const p=Math.min(1,(t-t0)/900);
      el.textContent = Math.round(target*(1-Math.pow(1-p,3)));
      if (p<1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
}

async function dashboard(){
  if (me.role === CUSTOMER) return portalDashboard();
  const d = await api('/api/dashboard');
  let recurring = { byDevice: [] };
  try { recurring = await api('/api/recurring'); } catch(e) {}
  const by = (rows,k,v)=> Number((rows.find(r=>r[k]===v)||{c:0}).c);
  $('#topActions').innerHTML =
    `<a class="btn ghost" href="/api/export/tickets.csv">⬇ Excel: Tickets</a>
     <a class="btn ghost" href="/api/export/customers.csv">⬇ Excel: Customers</a>
     <a class="btn ghost" href="/api/export/devices.csv">⬇ Excel: Devices</a>
     <button class="btn ghost" onclick="presentationMode()">🎬 Presentation mode</button>
     <button class="btn primary" onclick="window.print()">🖨 Print / PDF report</button>`;
  const card = (n,l,cls='')=>`<div class="card ${cls}"><div class="num" data-count="${n||0}">0</div><div class="lbl">${l}</div></div>`;
  $('#content').innerHTML = `
    <div class="hero reveal">
      <div class="hero-orb h1"></div><div class="hero-orb h2"></div>
      <img src="logo-icon.png" alt="" class="hero-logo">
      <div><h1>VOIP CONNECT</h1>
      <p>Smart Avaya VoIP management for hotels, restaurants &amp; companies — customers, devices, faults, SLA and support, all in one animated control room.</p></div>
      <div class="hero-stats"><div><b data-count="${d.counts.devices}">0</b><span>Devices</span></div>
      <div><b data-count="${by(d.tickStatus,'status','Open') + by(d.tickStatus,'status','In Progress')}">0</b><span>Open tickets</span></div>
      <div><b data-count="${d.slaCounts.breached||0}">0</b><span>SLA breached</span></div></div>
    </div>
    ${recurring.byDevice.length ? `<div class="alert-banner reveal">🔁 <b>Recurring faults detected:</b>
      ${recurring.byDevice.map(r=>`${esc(r.device_name)} at ${esc(r.branch_name)} (${r.tickets_30d} tickets / 30 days)`).join(' · ')}
      <button class="btn small" onclick="show('insights')">View analysis</button></div>` : ''}
    <p class="muted">VOIP CONNECT overview — Avaya VoIP for hotels, restaurants and companies. Device status is recorded and updated manually by the team; there is no live connection to devices.</p>
    <div class="cards stagger">
      ${card(d.counts.customers,'Customers')}${card(d.counts.branches,'Branches','teal')}
      ${card(d.counts.employees,'Employees')}${card(d.counts.extensions,'Extensions','teal')}
      ${card(d.counts.devices,'Devices')}${card(by(d.devStatus,'status','Online'),'Devices Online','teal')}
      ${card(by(d.devStatus,'status','Warning'),'Devices Warning','warn')}${card(by(d.devStatus,'status','Offline'),'Devices Offline','bad')}
      ${card(by(d.tickStatus,'status','Open'),'Open Tickets')}${card(by(d.tickStatus,'status','Resolved'),'Resolved Tickets','teal')}
      ${card(d.slaCounts.breached,'SLA Breached','bad')}${card(d.slaCounts.approaching,'SLA Approaching','warn')}
      ${card(d.maint.overdue,'Maintenance Overdue','bad')}${card(d.maint.due_soon,'Maintenance Due ≤7d','warn')}
    </div>
    ${flowChart(d.tickStatus)}
    <div class="grid2">
      ${donut(d.devStatus,'status','📞 Devices by status')}
      ${donut(d.custType,'type','🏨 Customers by type')}
    </div>
    ${lineChart(d.trend)}
    <div class="grid2">
      ${bars('🎫 Tickets by priority', d.tickPriority, 'priority')}
      ${bars('🎫 Tickets by status', d.tickStatus, 'status')}
    </div>
    <div class="panel"><h3>🕒 Latest tickets</h3>
      <table><tr><th>ID</th><th>Description</th><th>Branch</th><th>Assigned</th><th>Priority</th><th>Status</th><th>Created</th></tr>
      ${d.recent.map(t=>`<tr><td>#${t.ticket_id}</td><td>${esc(t.description)}</td><td>${esc(t.branch_name)}</td>
        <td>${esc(t.assigned_name||'—')}</td><td>${badge(t.priority)}</td><td>${badge(t.status)}</td><td>${fmtDate(t.created_at)}</td></tr>`).join('')}
      </table></div>`;
  animateCounters(); initTilt(); initReveal();
}
function initTilt(){
  document.querySelectorAll('.card').forEach(card=>{
    card.onmousemove = e => { const r = card.getBoundingClientRect();
      const x = (e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      card.style.transform = `perspective(700px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateY(-4px)`; };
    card.onmouseleave = () => card.style.transform='';
  });
}
function initReveal(){
  const io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('revealed'); io.unobserve(e.target);} }),{threshold:.08});
  document.querySelectorAll('.panel,.card,.hero,.alert-banner').forEach(el=>{ el.classList.add('reveal'); io.observe(el); });
}

// ---------- generic CRUD pages ----------
function exportButtons(page){
  return `<a class="btn ghost" href="/api/export/${page}.csv">⬇ Excel</a>
          <button class="btn ghost" onclick="window.print()">🖨 PDF</button>`;
}
async function crudPage(page){
  const cfg = CONFIG[page];
  await loadLookups();
  const rows = await api('/api/'+page);
  let workloadHint = '';
  if (page==='tickets' && me.role!==CUSTOMER) {
    try { const w = await api('/api/workload');
      if (w.suggested) workloadHint = `<div class="alert-banner soft">🎧 Fair distribution: least loaded agent is <b>${esc(w.suggested.username)}</b> (${w.suggested.open_tickets||0} open tickets). New unassigned tickets are auto-assigned to them.</div>`;
    } catch(e) {}
  }
  $('#topActions').innerHTML = (me.role===CUSTOMER ? '' : exportButtons(page)) +
    ((canCreate(page) || (me.role===CUSTOMER && page==='tickets')) ? `<button class="btn primary" id="addBtn">+ ${me.role===CUSTOMER?'Open ticket':'Add'}</button>` : '');
  const filterOpts = page==='devices' ? ['Online','Offline','Warning']
    : page==='tickets' ? ['Open','In Progress','Resolved','Closed'] : null;
  $('#content').innerHTML = workloadHint + `
    <div class="toolbar"><input id="search" placeholder="Search ${cfg.title.toLowerCase()}...">
    ${filterOpts ? `<select id="filter"><option value="">All statuses</option>${filterOpts.map(o=>`<option>${o}</option>`).join('')}</select>` : ''}
    ${page==='tickets' ? `<select id="slaFilter"><option value="">All SLA</option><option>On Track</option><option>Approaching</option><option>Breached</option><option>Met</option></select>` : ''}
    ${page==='devices' ? `<select id="customerFilter"><option value="">All customers</option>${[...new Set(rows.map(r=>r.customer_name))].map(x=>`<option>${esc(x)}</option>`).join('')}</select>
      <select id="branchFilter"><option value="">All branches</option>${[...new Set(rows.map(r=>r.branch_name))].map(x=>`<option>${esc(x)}</option>`).join('')}</select>` : ''}
    <span class="muted" id="rowCount"></span></div>
    <div class="panel"><table><thead><tr>${cfg.cols.map(c=>`<th>${c[1]}</th>`).join('')}<th class="no-print">Actions</th></tr></thead>
    <tbody id="tbody"></tbody></table></div>`;
  const draw = () => {
    const q = ($('#search').value||'').toLowerCase();
    const f = $('#filter') ? $('#filter').value : '';
    const sf = $('#slaFilter') ? $('#slaFilter').value : '';
    const cf=$('#customerFilter')?$('#customerFilter').value:'', bf=$('#branchFilter')?$('#branchFilter').value:'';
    const list = rows.filter(r => JSON.stringify(r).toLowerCase().includes(q)
      && (!f || r.status===f) && (!sf || r.sla_status===sf)
      && (!cf || r.customer_name===cf) && (!bf || r.branch_name===bf));
    $('#rowCount').textContent = list.length + ' record(s)';
    $('#tbody').innerHTML = list.map(r=>`<tr>${cfg.cols.map(c=>{
        const v = r[c[0]];
        if (c[0]==='is_active') return `<td>${badge(Number(v)?'Active':'Deactivated')}</td>`;
        if (c[0]==='satisfaction_rating') return `<td>${v?'⭐'.repeat(Number(v))+' '+v+'/5':'—'}</td>`;
        if (['status','priority','type','sla_status','warranty_status','contract_alert','category','contract_status'].includes(c[0])) return `<td>${badge(v)}</td>`;
        if (c[0].includes('date') || c[0].includes('_due')) return `<td>${c[0].includes('_due') ? fmtDate(v) : fmtDay(v)}</td>`;
        return `<td>${esc(v ?? '—')}</td>`;
      }).join('')}
      <td class="no-print">${page==='tickets' ? `<button class="btn small" data-detail="${r[cfg.id]}">💬 Details</button>
        ${me.role!==CUSTOMER && !['Resolved','Closed'].includes(r.status) ? `<button class="btn small" data-escalate="${r[cfg.id]}">⬆ Escalate${r.escalation_level?` (L${r.escalation_level})`:''}</button>`:''}` : ''}
      ${page==='extensions' ? `<button class="btn small" data-exthist="${r[cfg.id]}">🕒 History</button>` : ''}
      ${page==='customers' ? `<button class="btn small" data-custhist="${r[cfg.id]}">🧾 Service history</button>` : ''}
      ${page==='devices' ? `<button class="btn small" data-device="${r[cfg.id]}">🔳 QR / Details</button>` : ''}
      ${page==='tickets' && r.status==='Closed' && me.role!==CUSTOMER ? `<button class="btn small" data-reopen="${r[cfg.id]}">↩ Reopen</button>` : ''}
      ${page==='users' && me.role===ADMIN ? `${Number(r.is_active)
        ? `<button class="btn small danger" data-deactivate="${r[cfg.id]}">Deactivate</button>`
        : `<button class="btn small" data-activate="${r[cfg.id]}">Activate</button>`}
        <button class="btn small" data-resetpw="${r[cfg.id]}">Reset password</button>` : ''}
      ${canEdit(page) ? `<button class="btn small" data-edit="${r[cfg.id]}">Edit</button>` : ''}
      ${canDelete(page) && (me.role===ADMIN || page!=='tickets') ? `<button class="btn small danger" data-del="${r[cfg.id]}">Delete</button>`:''}</td></tr>`).join('')
      || '<tr><td colspan="99" class="muted">No records</td></tr>';
    document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openForm(page, rows.find(r=>r[cfg.id]==b.dataset.edit)));
    document.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{
      if(!confirm('Delete this record?')) return;
      try{ await api(`/api/${page}/${b.dataset.del}`,{method:'DELETE'}); show(page); }catch(e){ alert(e.message); }
    });
    document.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>ticketDetail(b.dataset.detail));
    document.querySelectorAll('[data-escalate]').forEach(b=>b.onclick=async()=>{
      if(!confirm('Escalate this ticket to Network Administrator / Administrator?')) return;
      try{ const r=await api(`/api/tickets/${b.dataset.escalate}/escalate`,{method:'POST',body:JSON.stringify({})});
        alert('Escalated to level '+r.escalation_level); show('tickets'); refreshBell(); }catch(e){ alert(e.message); }
    });
    document.querySelectorAll('[data-exthist]').forEach(b=>b.onclick=async()=>{
      const rows2 = await api(`/api/extensions/${b.dataset.exthist}/history`);
      openModal('☎️ Extension change history', `<div class="timeline">${rows2.map(h=>
        `<div class="ev"><b>${esc(h.action)} — Ext ${esc(h.extension_number)}</b>
         <div class="muted">${esc(h.old_value||'')} ${h.old_value&&h.new_value?'→':''} ${esc(h.new_value||'')}</div>
         <div class="muted">by ${esc(h.changed_by_name||'system')} · ${fmtDate(h.changed_at)}</div></div>`).join('')
        || '<p class="muted">No changes recorded yet</p>'}</div>
        <div class="form-actions"><button class="btn ghost" onclick="closeModal()">Close</button></div>`);
    });
  };
    document.querySelectorAll('[data-custhist]').forEach(b=>b.onclick=()=>customerHistory(b.dataset.custhist));
    document.querySelectorAll('[data-device]').forEach(b=>b.onclick=()=>deviceDetail(b.dataset.device));
    document.querySelectorAll('[data-reopen]').forEach(b=>b.onclick=async()=>{
      const reason=prompt('Reason for reopening this ticket:','Customer reported the fault again');
      if(reason===null)return;
      try{await api(`/api/tickets/${b.dataset.reopen}/reopen`,{method:'POST',body:JSON.stringify({reason})});show('tickets');refreshBell();}
      catch(e){alert(e.message);}
    });
    document.querySelectorAll('[data-activate]').forEach(b=>b.onclick=async()=>{
      try{await api(`/api/users/${b.dataset.activate}/activate`,{method:'POST',body:'{}'});show('users');}catch(e){alert(e.message);}
    });
    document.querySelectorAll('[data-deactivate]').forEach(b=>b.onclick=()=>{
      const u=rows.find(r=>r.user_id==b.dataset.deactivate);
      openModal('Deactivate '+u.username,`<p>The account will be blocked from signing in. Open tickets will be reassigned.</p>
        <form id="deactivateForm"><label>Reassign open tickets to
        <select name="reassign_to"><option value="">Least loaded active Support Agent (automatic)</option>
        ${(lookups.supportAgents||[]).filter(a=>a.id!=u.user_id).map(a=>`<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></label>
        <p class="error" id="formError"></p><div class="form-actions">
        <button type="button" class="btn ghost" onclick="closeModal()">Cancel</button>
        <button class="btn danger">Deactivate account</button></div></form>`);
      $('#deactivateForm').onsubmit=async e=>{e.preventDefault();
        try{const r=await api(`/api/users/${u.user_id}/deactivate`,{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(e.target).entries()))});
          closeModal();alert(`Account deactivated. ${r.reassigned} open ticket(s) reassigned${r.reassigned_to?' to '+r.reassigned_to:''}.`);show('users');refreshBell();}
        catch(err){$('#formError').textContent=err.message;}};
    });
    document.querySelectorAll('[data-resetpw]').forEach(b=>b.onclick=()=>{
      const u=rows.find(r=>r.user_id==b.dataset.resetpw);
      openModal('Reset password — '+u.username,`<form id="resetForm">
        <label>New temporary password (leave blank to auto-generate)
        <input name="password" type="text" placeholder="Auto-generate"></label>
        <p class="muted">Must include uppercase, lowercase, a number and a symbol.</p>
        <p class="error" id="formError"></p><div class="form-actions">
        <button type="button" class="btn ghost" onclick="closeModal()">Cancel</button>
        <button class="btn primary">Reset password</button></div></form>`);
      $('#resetForm').onsubmit=async e=>{e.preventDefault();
        try{const r=await api(`/api/users/${u.user_id}/reset-password`,{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(e.target).entries()))});
          openModal('Temporary password',`<p>Give this temporary password to <b>${esc(u.username)}</b> securely:</p>
            <div class="temp-password">${esc(r.temporary_password)}</div>
            <div class="form-actions"><button class="btn primary" onclick="closeModal()">Done</button></div>`);}
        catch(err){$('#formError').textContent=err.message;}};
    });
  $('#search').oninput = draw;
  if($('#filter')) $('#filter').onchange = draw;
  if($('#slaFilter')) $('#slaFilter').onchange = draw;
  if($('#customerFilter')) $('#customerFilter').onchange = draw;
  if($('#branchFilter')) $('#branchFilter').onchange = draw;
  if($('#addBtn')) $('#addBtn').onclick = ()=>openForm(page, null);
  draw();
}
function fieldHtml([name,label,type,opts,optional], row){
  let val = row ? (row[name] ?? '') : '';
  if (type==='date' && val) val = String(val).slice(0,10);
  if (type==='select') return `<label>${label}<select name="${name}">${opts.map(o=>`<option ${o==val?'selected':''}>${o}</option>`).join('')}</select></label>`;
  if (type==='lookup') return `<label>${label}<select name="${name}" ${optional?'':'required'}>${optional?'<option value="">— none —</option>':''}${(lookups[opts]||[]).map(o=>`<option value="${o.id}" ${o.id==val?'selected':''}>${esc(o.name)}</option>`).join('')}</select></label>`;
  if (type==='textarea') return `<label>${label}<textarea name="${name}" ${optional?'':'required'}>${esc(val)}</textarea></label>`;
  if (type==='checkbox') return `<label class="check-label"><input name="${name}" type="checkbox" value="1" ${row===null||Number(val)?'checked':''}> ${label}</label>`;
  const step=(name==='latitude'||name==='longitude')?'step="0.0000001"':'';
  return `<label>${label}<input name="${name}" type="${type}" ${step} value="${esc(val)}" ${name==='password'||optional?'':'required'}></label>`;
}
function openForm(page, row){
  const cfg = CONFIG[page];
  const fields = (me.role===CUSTOMER && page==='tickets')
    ? cfg.fields.filter(f=>!['assigned_to','status'].includes(f[0])) : cfg.fields;
  openModal((row?'Edit ':'Add ') + cfg.title.replace(/s$/,''), `
    <form id="modalForm">${fields.map(f=>fieldHtml(f,row)).join('')}
    <p class="error" id="formError"></p>
    <div class="form-actions"><button type="button" class="btn ghost" onclick="closeModal()">Cancel</button>
    <button class="btn primary">Save</button></div></form>`);
  $('#modalForm').onsubmit = async e => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target).entries());
    if(page==='users') body.is_active = body.is_active ? 1 : 0;
    if(page==='extensions' && row && Number(row.employee_id)!==Number(body.employee_id)){
      if(!confirm('Reassign this extension to another employee? The change will be recorded in extension history.'))return;
      body.confirm_reassign='1';
    }
    try {
      await api(row ? `/api/${page}/${row[cfg.id]}` : `/api/${page}`,
        { method: row?'PUT':'POST', body: JSON.stringify(body) });
      closeModal(); show(page); refreshBell();
    } catch(err){ $('#formError').textContent = err.message; }
  };
}
function openModal(title, html, wide){
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = html;
  document.querySelector('.modal-card').classList.toggle('wide', !!wide);
  $('#modal').classList.remove('hidden');
}
function closeModal(){ $('#modal').classList.add('hidden'); }
$('#modal').addEventListener('click', e => { if (e.target.id==='modal') closeModal(); });

// ---------- ticket detail: comments, attachments, history ----------
async function ticketDetail(id){
  const d = await api(`/api/tickets/${id}/detail`);
  const t = d.ticket;
  openModal(`🎫 Ticket #${t.ticket_id}`, `
    <p><b>${esc(t.subject||t.description)}</b> ${badge(t.category||'General Support')}</p>
    <p>${esc(t.description)}</p>
    ${t.status==='Closed' ? `<div class="rating-box"><h4>⭐ Customer satisfaction</h4>
      ${t.satisfaction_rating?`<p>${'⭐'.repeat(Number(t.satisfaction_rating))} <b>${t.satisfaction_rating}/5</b> ${esc(t.satisfaction_comment||'')}</p>`:''}
      ${me.role===CUSTOMER?`<form id="ratingForm"><div class="stars" id="stars">
        ${[1,2,3,4,5].map(n=>`<button type="button" data-star="${n}">☆</button>`).join('')}</div>
        <label>Comment<textarea name="comment" placeholder="How was the support experience?">${esc(t.satisfaction_comment||'')}</textarea></label>
        <p class="error" id="ratingError"></p><div class="form-actions"><button class="btn primary">Submit rating</button></div></form>`
      : `<p class="muted">Closed ticket is locked. Use Reopen from the Tickets page to edit or comment again.</p>`}</div>`:''}
    <p class="muted">${esc(t.customer_name)} — ${esc(t.branch_name)} · Device: ${esc(t.device_name||'—')} ·
    Assigned: ${esc(t.assigned_name||'—')}<br>
    Priority ${badge(t.priority)} Status ${badge(t.status)} SLA ${badge(t.sla_status)}${t.escalation_level?` Escalation ${badge('Level '+t.escalation_level)} to ${esc(t.escalated_name||'management')}`:''}<br>
    Created ${fmtDate(t.created_at)} · First response due ${fmtDate(t.first_response_due)} ·
    Resolution due ${fmtDate(t.resolution_due)}${t.resolved_at ? ' · Resolved ' + fmtDate(t.resolved_at) : ''}</p>
    <h4>💬 Comments</h4>
    <div id="commentList">${d.comments.map(c=>`<div class="comment"><b>${esc(c.username||'user')}</b>
      <small>${fmtDate(c.created_at)}</small><div>${esc(c.comment)}</div></div>`).join('') || '<p class="muted">No comments yet</p>'}</div>
    <form id="commentForm"><label>Add comment<textarea name="comment" required placeholder="Write an update..."></textarea></label>
      <div class="form-actions"><button class="btn primary">Add comment</button></div></form>
    <h4>📎 Attachments</h4>
    <div>${d.attachments.map(a=>`<div class="attach"><span>📄 ${esc(a.original_name)}
      <small class="muted">(${Math.round((a.file_size||0)/1024)} KB · ${esc(a.uploaded_by_name||'')} · ${fmtDate(a.created_at)})</small></span>
      <span><a class="btn small" href="/api/attachments/${a.attachment_id}/download">Download</a>
      <button class="btn small danger" data-delatt="${a.attachment_id}">Delete</button></span></div>`).join('')
      || '<p class="muted">No attachments</p>'}</div>
    <form id="attachForm"><label>Upload image or PDF (max 5 MB)
      <input type="file" name="file" accept="image/*,application/pdf" required></label>
      <p class="error" id="attachError"></p>
      <div class="form-actions"><button class="btn primary">Upload</button></div></form>
    <h4>🕒 History timeline</h4>
    <div class="timeline">${d.history.map(h=>`<div class="ev"><b>${esc(h.old_status||'Created')} → ${esc(h.new_status)}</b>
      <div class="muted">by ${esc(h.changed_by_name||'system')} · ${fmtDate(h.changed_at)}</div></div>`).join('')}</div>
    <div class="form-actions"><button class="btn ghost" onclick="closeModal()">Close</button></div>`, true);
  let selectedRating=Number(t.satisfaction_rating||0);
  const paintStars=()=>document.querySelectorAll('[data-star]').forEach(b=>b.textContent=Number(b.dataset.star)<=selectedRating?'★':'☆');
  document.querySelectorAll('[data-star]').forEach(b=>b.onclick=()=>{selectedRating=Number(b.dataset.star);sfx.click();paintStars();});
  paintStars();
  if($('#ratingForm'))$('#ratingForm').onsubmit=async e=>{e.preventDefault();
    if(!selectedRating){$('#ratingError').textContent='Choose 1 to 5 stars';return;}
    try{await api(`/api/tickets/${id}/rating`,{method:'POST',body:JSON.stringify({rating:selectedRating,comment:new FormData(e.target).get('comment')})});
      ticketDetail(id);refreshBell();}catch(err){$('#ratingError').textContent=err.message;}};
  $('#commentForm').onsubmit = async e => {
    e.preventDefault();
    await api(`/api/tickets/${id}/comments`, { method:'POST',
      body: JSON.stringify({ comment: new FormData(e.target).get('comment') }) });
    ticketDetail(id); refreshBell();
  };
  $('#attachForm').onsubmit = async e => {
    e.preventDefault();
    const r = await fetch(`/api/tickets/${id}/attachments`, { method:'POST', body:new FormData(e.target) });
    const data = await r.json().catch(()=>({}));
    if (!r.ok) { $('#attachError').textContent = data.error || 'Upload failed'; return; }
    ticketDetail(id);
  };
  document.querySelectorAll('[data-delatt]').forEach(b=>b.onclick=async()=>{
    if(!confirm('Delete this attachment?')) return;
    try{ await api(`/api/attachments/${b.dataset.delatt}`,{method:'DELETE'}); ticketDetail(id); }
    catch(e){ alert(e.message); }
  });
}

// ---------- knowledge base ----------
async function knowledgePage(){
  const rows = await api('/api/knowledge');
  $('#topActions').innerHTML = exportButtons('knowledge') +
    (canWrite('knowledge') ? `<button class="btn primary" id="addKb">+ Add article</button>` : '');
  $('#content').innerHTML = `
    <div class="toolbar"><input id="kbSearch" placeholder="Search faults, symptoms, solutions...">
    <select id="kbCat"><option value="">All categories</option>
    ${[...new Set(rows.map(r=>r.category))].map(c=>`<option>${esc(c)}</option>`).join('')}</select></div>
    <div class="kb-grid stagger" id="kbGrid"></div>`;
  const draw = () => {
    const q = ($('#kbSearch').value||'').toLowerCase(), cat = $('#kbCat').value;
    const list = rows.filter(r => JSON.stringify(r).toLowerCase().includes(q) && (!cat || r.category===cat));
    $('#kbGrid').innerHTML = list.map(r=>`<div class="kb-card">
      ${badge(r.category)}<h4>${esc(r.title)}</h4>
      <p><b>Symptoms:</b> ${esc(r.symptoms||'—')}</p>
      <p><b>Solution:</b> ${esc(r.solution)}</p>
      <small class="muted">by ${esc(r.created_by_name||'team')} · ${fmtDay(r.updated_at)}</small>
      ${canWrite('knowledge') ? `<div class="form-actions">
        <button class="btn small" data-kbedit="${r.kb_id}">Edit</button>
        <button class="btn small danger" data-kbdel="${r.kb_id}">Delete</button></div>` : ''}
      </div>`).join('') || '<p class="muted">No articles found</p>';
    document.querySelectorAll('[data-kbedit]').forEach(b=>b.onclick=()=>kbForm(rows.find(r=>r.kb_id==b.dataset.kbedit)));
    document.querySelectorAll('[data-kbdel]').forEach(b=>b.onclick=async()=>{
      if(!confirm('Delete this article?')) return;
      await api(`/api/knowledge/${b.dataset.kbdel}`,{method:'DELETE'}); show('knowledge');
    });
  };
  $('#kbSearch').oninput = draw; $('#kbCat').onchange = draw;
  if ($('#addKb')) $('#addKb').onclick = ()=>kbForm(null);
  draw();
}
function kbForm(row){
  openModal((row?'Edit ':'Add ') + 'knowledge article', `
    <form id="kbForm">
    <label>Category<input name="category" required value="${esc(row?.category||'')}"></label>
    <label>Title<input name="title" required value="${esc(row?.title||'')}"></label>
    <label>Symptoms<textarea name="symptoms">${esc(row?.symptoms||'')}</textarea></label>
    <label>Solution<textarea name="solution" required>${esc(row?.solution||'')}</textarea></label>
    <p class="error" id="formError"></p>
    <div class="form-actions"><button type="button" class="btn ghost" onclick="closeModal()">Cancel</button>
    <button class="btn primary">Save</button></div></form>`);
  $('#kbForm').onsubmit = async e => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target).entries());
    try {
      await api(row ? `/api/knowledge/${row.kb_id}` : '/api/knowledge',
        { method: row?'PUT':'POST', body: JSON.stringify(body) });
      closeModal(); show('knowledge');
    } catch(err){ $('#formError').textContent = err.message; }
  };
}

// ---------- maintenance ----------
async function maintenancePage(){
  const rows = await api('/api/maintenance');
  $('#topActions').innerHTML = exportButtons('devices');
  const count = s => rows.filter(r=>r.maintenance_status===s).length;
  $('#content').innerHTML = `
    <div class="cards stagger">
      <div class="card bad"><div class="num" data-count="${count('Overdue')}">0</div><div class="lbl">Overdue</div></div>
      <div class="card warn"><div class="num" data-count="${count('Due Soon')}">0</div><div class="lbl">Due within 7 days</div></div>
      <div class="card teal"><div class="num" data-count="${count('Scheduled')}">0</div><div class="lbl">Scheduled</div></div>
      <div class="card"><div class="num" data-count="${count('Not scheduled')}">0</div><div class="lbl">Not scheduled</div></div>
    </div>
    <div class="toolbar"><input id="search" placeholder="Search devices...">
    <select id="filter"><option value="">All</option><option>Overdue</option><option>Due Soon</option><option>Scheduled</option><option>Not scheduled</option></select></div>
    <div class="panel"><table><thead><tr><th>Device</th><th>Branch</th><th>Ext</th><th>Status</th>
    <th>Last maintenance</th><th>Next maintenance</th><th>Schedule</th><th class="no-print">Actions</th></tr></thead>
    <tbody id="tbody"></tbody></table></div>`;
  animateCounters();
  const draw = () => {
    const q=($('#search').value||'').toLowerCase(), f=$('#filter').value;
    $('#tbody').innerHTML = rows.filter(r=>JSON.stringify(r).toLowerCase().includes(q) && (!f||r.maintenance_status===f))
      .map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.branch_name)}</td><td>${esc(r.extension_number||'—')}</td>
        <td>${badge(r.status)}</td><td>${fmtDay(r.last_maintenance_date)}</td><td>${fmtDay(r.next_maintenance_date)}</td>
        <td>${badge(r.maintenance_status)}</td>
        <td class="no-print">${canWrite('devices')?`<button class="btn small" data-maint="${r.device_id}">Schedule</button>`:''}</td></tr>`).join('')
      || '<tr><td colspan="8" class="muted">No devices</td></tr>';
    document.querySelectorAll('[data-maint]').forEach(b=>b.onclick=()=>{
      const r = rows.find(x=>x.device_id==b.dataset.maint);
      openModal('Maintenance — ' + r.name, `
        <form id="maintForm">
        <label>Last maintenance<input type="date" name="last_maintenance_date" value="${fmtDay(r.last_maintenance_date)==='—'?'':fmtDay(r.last_maintenance_date)}"></label>
        <label>Next maintenance<input type="date" name="next_maintenance_date" value="${fmtDay(r.next_maintenance_date)==='—'?'':fmtDay(r.next_maintenance_date)}"></label>
        <div class="form-actions"><button type="button" class="btn ghost" onclick="closeModal()">Cancel</button>
        <button class="btn primary">Save schedule</button></div></form>`);
      $('#maintForm').onsubmit = async e => {
        e.preventDefault();
        await api(`/api/devices/${r.device_id}/maintenance`, { method:'PUT',
          body: JSON.stringify(Object.fromEntries(new FormData(e.target).entries())) });
        closeModal(); show('maintenance'); refreshBell();
      };
    });
  };
  $('#search').oninput = draw; $('#filter').onchange = draw; draw();
}

// ---------- reports ----------
function reportTable(title, rows, cols){
  return `<div class="panel"><h3>${title}</h3><table><thead><tr>${cols.map(c=>`<th>${c[1]}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(r=>`<tr>${cols.map(c=>`<td>${esc(r[c[0]] ?? '—')}</td>`).join('')}</tr>`).join('')
    || `<tr><td colspan="${cols.length}" class="muted">No data</td></tr>`}</tbody></table></div>`;
}
async function reportsPage(params={}){
  await loadLookups();
  const qs=new URLSearchParams(Object.entries(params).filter(([,v])=>v)).toString();
  const r = await api('/api/reports'+(qs?'?'+qs:''));
  const sla = await api('/api/sla');
  $('#topActions').innerHTML =
    `<a class="btn ghost" href="/api/export/reports.csv">⬇ Excel: Customer report</a>
     <a class="btn ghost" href="/api/export/tickets.csv">⬇ Excel: Tickets</a>
     <button class="btn primary" onclick="window.print()">🖨 Print / PDF report</button>`;
  const custBars = r.byCustomer.slice(0,10).map(c=>({label:c.customer, c:Number(c.tickets)}));
  $('#content').innerHTML = `
    <div class="panel"><h3>🔎 Report parameters</h3>
      <form id="reportFilter" class="filter-grid">
        <label>From<input type="date" name="from" value="${esc(params.from||'')}"></label>
        <label>To<input type="date" name="to" value="${esc(params.to||'')}"></label>
        <label>Customer<select name="customer_id"><option value="">All customers</option>
          ${(lookups.customers||[]).map(c=>`<option value="${c.id}" ${String(params.customer_id)===String(c.id)?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>
        <button class="btn primary">Apply report</button>
        <button type="button" class="btn ghost" id="clearReport">Clear</button>
      </form><p class="error" id="reportError"></p>
      <p class="muted">Customer satisfaction: <b>${r.satisfaction?.average_rating||'—'}/5</b> from ${r.satisfaction?.ratings||0} rating(s).</p></div>
    <div class="panel"><h3>⏱ SLA policies (target times by priority)</h3>
      <table><tr><th>Priority</th><th>First response</th><th>Resolution</th>${me.role===ADMIN?'<th class="no-print">Edit</th>':''}</tr>
      ${sla.map(s=>`<tr><td>${badge(s.priority)}</td><td>${s.response_hours} h</td><td>${s.resolution_hours} h</td>
        ${me.role===ADMIN?`<td class="no-print"><button class="btn small" data-sla="${s.priority}" data-r="${s.response_hours}" data-s="${s.resolution_hours}">Edit</button></td>`:''}</tr>`).join('')}
      </table>
      <p class="muted">Tickets show On Track / Approaching / Breached / Met against these targets, and notifications are sent before and after a breach.</p></div>
    ${bars('🏨 Tickets per customer (top 10)', custBars, 'label')}
    ${reportTable('🏨 Customer service report', r.byCustomer,
      [['customer','Customer'],['type','Type'],['tickets','Tickets'],['open_tickets','Open'],['resolved_tickets','Resolved'],['avg_resolution_hours','Avg resolution (h)']])}
    ${reportTable('📍 Branch report (top 20)', r.byBranch,
      [['branch','Branch'],['customer','Customer'],['tickets','Tickets'],['open_tickets','Open'],['avg_resolution_hours','Avg resolution (h)']])}
    <div class="grid2">
      ${reportTable('📞 Most problematic devices', r.problemDevices,
        [['device','Device'],['branch','Branch'],['status','Status'],['tickets','Tickets']])}
      ${reportTable('🎧 Support team performance', r.supportPerf,
        [['agent','Agent'],['assigned','Assigned'],['resolved','Resolved'],['open_tickets','Open'],['avg_resolution_hours','Avg resolution (h)']])}
    </div>
    ${reportTable('⏱ SLA performance by priority', r.slaSummary,
      [['priority','Priority'],['tickets','Tickets'],['met','Met'],['breached','Breached (resolved late)'],['currently_breached','Currently breached']])}`;
  document.querySelectorAll('[data-sla]').forEach(b=>b.onclick=()=>{
    openModal('Edit SLA — ' + b.dataset.sla, `
      <form id="slaForm">
      <label>First response target (hours)<input type="number" min="1" name="response_hours" value="${b.dataset.r}" required></label>
      <label>Resolution target (hours)<input type="number" min="1" name="resolution_hours" value="${b.dataset.s}" required></label>
      <div class="form-actions"><button type="button" class="btn ghost" onclick="closeModal()">Cancel</button>
      <button class="btn primary">Save</button></div></form>`);
    $('#slaForm').onsubmit = async e => {
      e.preventDefault();
      await api(`/api/sla/${b.dataset.sla}`, { method:'PUT',
        body: JSON.stringify(Object.fromEntries(new FormData(e.target).entries())) });
      closeModal(); show('reports');
    };
  });
  $('#reportFilter').onsubmit=async e=>{e.preventDefault();
    const body=Object.fromEntries(new FormData(e.target).entries());
    if(body.from&&body.to&&body.from>body.to){$('#reportError').textContent='Start date cannot be after end date';return;}
    try{await reportsPage(body);}catch(err){$('#reportError').textContent=err.message;}};
  $('#clearReport').onclick=()=>reportsPage({});
}

async function auditPage(params={}){
  const qs=new URLSearchParams(Object.entries(params).filter(([,v])=>v)).toString();
  const rows = await api('/api/audit'+(qs?'?'+qs:''));
  $('#topActions').innerHTML = `<a class="btn ghost" href="/api/export/audit.csv">⬇ Excel</a>
    <button class="btn ghost" onclick="window.print()">🖨 PDF</button>`;
  const modules=['users','customers','branches','employees','extensions','devices','tickets','contracts','knowledge','reports','settings','permissions','chat','email','backup','system'];
  $('#content').innerHTML = `
    <div class="panel"><h3>🔎 Audit filters (read-only)</h3>
      <form id="auditFilter" class="filter-grid">
        <label>User<input name="user" value="${esc(params.user||'')}" placeholder="Username or ID"></label>
        <label>Module<select name="module"><option value="">All modules</option>
          ${modules.map(m=>`<option ${params.module===m?'selected':''}>${m}</option>`).join('')}</select></label>
        <label>Action contains<input name="action" value="${esc(params.action||'')}"></label>
        <label>From<input type="date" name="from" value="${esc(params.from||'')}"></label>
        <label>To<input type="date" name="to" value="${esc(params.to||'')}"></label>
        <button class="btn primary">Apply filters</button>
        <button type="button" class="btn ghost" id="clearAudit">Clear</button>
      </form><p class="error" id="auditError"></p></div>
    <div class="toolbar"><input id="search" placeholder="Quick search in displayed audit rows...">
    <span class="muted">${rows.length} record(s)</span></div>
    <div class="panel"><table><thead><tr><th>ID</th><th>User ID</th><th>Username</th><th>Module</th><th>Action</th><th>Time</th></tr></thead>
    <tbody id="tbody"></tbody></table></div>`;
  const draw = () => {
    const q = ($('#search').value||'').toLowerCase();
    $('#tbody').innerHTML = rows.filter(r=>JSON.stringify(r).toLowerCase().includes(q))
      .map(r=>`<tr><td>${r.log_id}</td><td>${r.user_id??''}</td><td>${esc(r.username)}</td><td>${badge(r.module||'system')}</td>
        <td>${esc(r.action)}</td><td>${fmtDate(r.created_at)}</td></tr>`).join('')
      || '<tr><td colspan="6" class="muted">No audit records match these filters</td></tr>';
  };
  $('#search').oninput = draw; draw();
  $('#auditFilter').onsubmit=async e=>{e.preventDefault();
    const body=Object.fromEntries(new FormData(e.target).entries());
    if(body.from&&body.to&&body.from>body.to){$('#auditError').textContent='Start date cannot be after end date';return;}
    try{await auditPage(body);}catch(err){$('#auditError').textContent=err.message;}};
  $('#clearAudit').onclick=()=>auditPage({});
  initReveal();
}

// ---------- v3 pages: workload / warranty / insights / activity / backup / portal ----------
async function workloadPage(){
  const w = await api('/api/workload');
  $('#topActions').innerHTML = `<button class="btn ghost" onclick="window.print()">🖨 PDF</button>`;
  const max = Math.max(1, ...w.agents.map(a=>Number(a.open_tickets)||0));
  $('#content').innerHTML = `
    ${w.suggested ? `<div class="alert-banner soft">🎧 <b>Fair distribution suggestion:</b> assign the next ticket to
      <b>${esc(w.suggested.username)}</b> — currently the least loaded (${w.suggested.open_tickets||0} open tickets).
      Unassigned new tickets are auto-assigned to the least loaded agent.</div>` : ''}
    <div class="panel"><h3>🎧 Technician workload — open tickets per Support Agent</h3>
      ${w.agents.map((a,i)=>`<div class="bar-row wide"><span><b>${esc(a.username)}</b></span>
        <div class="bar"><i style="width:${(a.open_tickets||0)/max*100}%;background:linear-gradient(90deg,${COLORS[i%COLORS.length]},#14b8a6)"></i></div>
        <b>${a.open_tickets||0} open</b></div>`).join('') || '<p class="muted">No support agents</p>'}
    </div>
    ${reportTable('🎧 Workload details', w.agents,
      [['username','Agent'],['assigned','Assigned'],['open_tickets','Open'],['resolved','Resolved'],['breached','SLA breached'],['avg_resolution_hours','Avg resolution (h)']])}`;
  initReveal();
}
async function warrantyPage(){
  const rows = await api('/api/warranty');
  $('#topActions').innerHTML = `<a class="btn ghost" href="/api/export/warranty.csv">⬇ Excel</a>
    <button class="btn ghost" onclick="window.print()">🖨 PDF</button>`;
  const count = s => rows.filter(r=>r.warranty_status===s).length;
  $('#content').innerHTML = `
    <div class="cards stagger">
      <div class="card teal"><div class="num" data-count="${count('In Warranty')}">0</div><div class="lbl">In Warranty</div></div>
      <div class="card warn"><div class="num" data-count="${count('Expiring Soon')}">0</div><div class="lbl">Expiring ≤30 days</div></div>
      <div class="card bad"><div class="num" data-count="${count('Expired')}">0</div><div class="lbl">Expired</div></div>
      <div class="card"><div class="num" data-count="${count('Unknown')}">0</div><div class="lbl">Unknown</div></div>
    </div>
    <div class="toolbar"><input id="search" placeholder="Search devices, suppliers...">
    <select id="filter"><option value="">All warranty states</option><option>In Warranty</option>
    <option>Expiring Soon</option><option>Expired</option><option>Unknown</option></select></div>
    <div class="panel"><table><thead><tr><th>Device</th><th>Branch</th><th>Status</th><th>Supplier</th>
    <th>Warranty ends</th><th>Days left</th><th>Warranty</th></tr></thead><tbody id="tbody"></tbody></table></div>
    <p class="muted">Edit warranty date and supplier from the Devices page. Notifications are sent 30 and 7 days before expiry.</p>`;
  animateCounters();
  const draw = () => {
    const q=($('#search').value||'').toLowerCase(), f=$('#filter').value;
    $('#tbody').innerHTML = rows.filter(r=>JSON.stringify(r).toLowerCase().includes(q) && (!f||r.warranty_status===f))
      .map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.branch_name)}</td><td>${badge(r.status)}</td>
        <td>${esc(r.supplier||'—')}</td><td>${fmtDay(r.warranty_end_date)}</td>
        <td>${r.days_left ?? '—'}</td><td>${badge(r.warranty_status)}</td></tr>`).join('')
      || '<tr><td colspan="7" class="muted">No devices</td></tr>';
  };
  $('#search').oninput = draw; $('#filter').onchange = draw; draw(); initReveal();
}
async function insightsPage(){
  const [rec, branches] = await Promise.all([api('/api/recurring'), api('/api/branch-compare')]);
  $('#topActions').innerHTML = `<a class="btn ghost" href="/api/export/branch-compare.csv">⬇ Excel: Branches</a>
    <button class="btn primary" onclick="window.print()">🖨 Print / PDF</button>`;
  const top = branches.slice(0,10).map(b=>({label:b.branch, c:Number(b.tickets)}));
  $('#content').innerHTML = `
    ${rec.byDevice.length ? `<div class="alert-banner">🔁 <b>Management alert — recurring faults:</b>
      ${rec.byDevice.map(r=>`${esc(r.device_name)} (${esc(r.branch_name)}): ${r.tickets_30d} tickets in 30 days`).join(' · ')}</div>`
      : '<div class="alert-banner soft">✅ No recurring device faults detected in the last 30 days (threshold: 3+ tickets per device).</div>'}
    <div class="grid2">
      ${reportTable('🔁 Recurring faults by device (30 days)', rec.byDevice,
        [['device_name','Device'],['branch_name','Branch'],['customer_name','Customer'],['tickets_30d','Tickets'],['last_ticket','Last ticket']])}
      ${reportTable('🔁 Recurring faults by branch (30 days)', rec.byBranch,
        [['branch_name','Branch'],['customer_name','Customer'],['tickets_30d','Tickets'],['last_ticket','Last ticket']])}
    </div>
    ${reportTable('📝 Repeated fault descriptions', rec.similar, [['description','Description'],['c','Times in 30 days']])}
    ${bars('📍 Tickets per branch (top 10)', top, 'label')}
    ${reportTable('📍 Branch performance comparison', branches,
      [['branch','Branch'],['customer','Customer'],['devices','Devices'],['devices_offline','Offline'],['tickets','Tickets'],
       ['open_tickets','Open'],['resolved_tickets','Resolved'],['avg_resolution_hours','Avg resolution (h)']])}`;
  initReveal();
}
async function activityPage(){
  const d = await api('/api/activity');
  $('#topActions').innerHTML = `<a class="btn ghost" href="/api/export/audit.csv">⬇ Excel: Audit</a>
    <button class="btn ghost" onclick="window.print()">🖨 PDF</button>`;
  $('#content').innerHTML = `
    ${reportTable('👀 User activity summary', d.users,
      [['username','User'],['role','Role'],['last_login_at','Last login'],['sessions','Sessions'],
       ['avg_session_minutes','Avg session (min)'],['actions','Actions'],['last_action_at','Last action']])}
    ${reportTable('🕒 Recent sessions', d.recentSessions,
      [['username','User'],['role','Role'],['login_at','Login'],['logout_at','Logout'],['duration_minutes','Duration (min)']])}
    <p class="muted">Full operation-by-operation detail is in the Audit Log page.</p>`;
  initReveal();
}
async function backupPage(){
  $('#content').innerHTML = `
    <div class="grid2">
      <div class="panel reveal"><h3>💾 Create backup</h3>
        <p>Download a full JSON backup of all system tables (users, customers, branches, employees,
        extensions, devices, tickets, contracts, knowledge base, audit log and more).</p>
        <a class="btn primary" href="/api/backup">⬇ Download backup (.json)</a></div>
      <div class="panel reveal"><h3>♻️ Restore backup</h3>
        <p><b>Warning:</b> restoring replaces current data with the backup contents. This cannot be undone.</p>
        <label>Backup file<input type="file" id="restoreFile" accept="application/json,.json"></label>
        <p class="error" id="restoreError"></p>
        <button class="btn danger" id="restoreBtn">Restore backup</button></div>
    </div>`;
  $('#restoreBtn').onclick = async () => {
    const f = $('#restoreFile').files[0];
    if (!f) { $('#restoreError').textContent = 'Choose a backup file first'; return; }
    if (!confirm('Restore will REPLACE all current data. Continue?')) return;
    if (!confirm('Are you really sure? This cannot be undone.')) return;
    try {
      const data = JSON.parse(await f.text());
      const r = await api('/api/restore', { method:'POST', body: JSON.stringify(data) });
      alert(`Restore complete: ${r.restored} rows restored.`);
      show('dashboard');
    } catch(e){ $('#restoreError').textContent = e.message; }
  };
  initReveal();
}
// ---------- customer portal ----------
async function portalDashboard(){
  const d = await api('/api/portal/overview');
  $('#topActions').innerHTML = `<button class="btn primary" onclick="show('mytickets')">🎫 Open / follow tickets</button>`;
  const by = (rows,k,v)=> Number((rows.find(r=>r[k]===v)||{c:0}).c);
  const card = (n,l,cls='')=>`<div class="card ${cls}"><div class="num" data-count="${n||0}">0</div><div class="lbl">${l}</div></div>`;
  $('#content').innerHTML = `
    <div class="hero reveal"><div class="hero-orb h1"></div><div class="hero-orb h2"></div>
      <img src="logo-icon.png" alt="" class="hero-logo">
      <div><h1>${esc(d.customer ? d.customer.name : 'Customer Portal')}</h1>
      <p>Your branches, Avaya devices and support tickets — updated by the VOIP CONNECT team.</p></div>
      <div class="hero-stats"><div><b data-count="${d.branches.length}">0</b><span>Branches</span></div>
      <div><b data-count="${d.devices.length}">0</b><span>Devices</span></div>
      <div><b data-count="${d.tickets.filter(t=>['Open','In Progress'].includes(t.status)).length}">0</b><span>Open tickets</span></div></div>
    </div>
    <div class="cards stagger">
      ${card(d.branches.length,'My Branches')}${card(d.devices.length,'My Devices','teal')}
      ${card(d.devices.filter(x=>x.status==='Online').length,'Devices Online','teal')}
      ${card(d.devices.filter(x=>x.status==='Warning').length,'Devices Warning','warn')}
      ${card(d.devices.filter(x=>x.status==='Offline').length,'Devices Offline','bad')}
      ${card(d.tickets.length,'My Tickets')}
      ${card(d.tickets.filter(t=>t.status==='Open').length,'Open Tickets','warn')}
      ${card(d.tickets.filter(t=>['Resolved','Closed'].includes(t.status)).length,'Resolved / Closed','teal')}
    </div>
    <div class="panel"><h3>🎫 My latest tickets</h3>
      <table><tr><th>ID</th><th>Description</th><th>Branch</th><th>Priority</th><th>Status</th><th>SLA</th><th></th></tr>
      ${d.tickets.slice(0,6).map(t=>`<tr><td>#${t.ticket_id}</td><td>${esc(t.description)}</td><td>${esc(t.branch_name)}</td>
        <td>${badge(t.priority)}</td><td>${badge(t.status)}</td><td>${badge(t.sla_status)}</td>
        <td><button class="btn small" data-pticket="${t.ticket_id}">💬 Follow</button></td></tr>`).join('')
        || '<tr><td colspan="7" class="muted">No tickets yet</td></tr>'}
      </table></div>`;
  animateCounters(); initTilt(); initReveal();
  document.querySelectorAll('[data-pticket]').forEach(b=>b.onclick=()=>ticketDetail(b.dataset.pticket));
}
async function portalSection(page){
  const d = await api('/api/portal/overview');
  if (page === 'mycontract') {
    $('#content').innerHTML = reportTable('📄 My support contract(s)', d.contracts,
      [['service_type','Service'],['start_date','Start'],['end_date','End'],['status','Status'],['notes','Notes']]);
  } else {
    $('#content').innerHTML = `
      ${reportTable('📍 My branches', d.branches, [['name','Branch'],['address','Address']])}
      <div class="panel"><h3>📞 My devices</h3>
      <table><tr><th>Device</th><th>Branch</th><th>Extension</th><th>Status</th><th>Warranty ends</th></tr>
      ${d.devices.map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.branch_name)}</td><td>${esc(x.extension_number||'—')}</td>
        <td>${badge(x.status)}</td><td>${fmtDay(x.warranty_end_date)}</td></tr>`).join('')
        || '<tr><td colspan="5" class="muted">No devices</td></tr>'}
      </table></div>`;
  }
  initReveal();
}


// ---------- v4 pages: map, chat, settings, permissions, email, schedules ----------
function presentationMode(){
  document.body.classList.add('presentation-mode');
  const el=document.documentElement;
  if(el.requestFullscreen)el.requestFullscreen().catch(()=>{});
  sfx.nav();
  const exit=()=>{if(!document.fullscreenElement){document.body.classList.remove('presentation-mode');document.removeEventListener('fullscreenchange',exit);}};
  document.addEventListener('fullscreenchange',exit);
}
async function customerHistory(id,type='all'){
  const d=await api(`/api/customers/${id}/history?type=${encodeURIComponent(type)}`);
  const c=d.customer;
  openModal('🧾 Service history — '+c.name,`
    <p class="muted">${esc(c.type)} · Contract ${badge(c.contract_status||'Active')} · Tax ${esc(c.tax_code||'—')} · Registration ${esc(c.registration_code||'—')}</p>
    <p><b>Primary:</b> ${esc(c.primary_contact_name||'—')} · ${esc(c.primary_contact_phone||'—')} · ${esc(c.primary_contact_email||'—')}<br>
    <b>Technical:</b> ${esc(c.technical_contact_name||'—')} · ${esc(c.technical_contact_phone||'—')} · ${esc(c.technical_contact_email||'—')}</p>
    <div class="toolbar">${['all','tickets','incidents','milestones'].map(x=>
      `<button class="btn small ${type===x?'primary':''}" data-histtype="${x}">${x[0].toUpperCase()+x.slice(1)}</button>`).join('')}
      ${canEdit('customers')?'<button class="btn small" id="addMilestone">+ Milestone</button>':''}</div>
    ${d.milestones.length?`<h4>🏁 Milestones</h4><div class="timeline">${d.milestones.map(m=>
      `<div class="ev"><b>${esc(m.title)}</b><div>${esc(m.notes||'')}</div>
      <div class="muted">${fmtDay(m.milestone_date)} · by ${esc(m.created_by_name||'team')}</div></div>`).join('')}</div>`:''}
    ${d.tickets.length?reportTable('🎫 Tickets',d.tickets,
      [['ticket_id','ID'],['subject','Subject'],['category','Category'],['branch_name','Branch'],['device_name','Device'],['priority','Priority'],['status','Status'],['satisfaction_rating','Rating'],['created_at','Created']]):''}
    ${d.incidents.length?reportTable('📞 Device incidents',d.incidents,
      [['device_name','Device'],['branch_name','Branch'],['status','Status'],['ticket_count','Tickets'],['diagnostic_remarks','Diagnostics'],['updated_at','Updated']]):''}
    ${reportTable('📄 Contracts',d.contracts,[['service_type','Service'],['start_date','Start'],['end_date','End'],['status','Status']])}
    <div class="form-actions"><button class="btn ghost" onclick="closeModal()">Close</button></div>`,true);
  document.querySelectorAll('[data-histtype]').forEach(b=>b.onclick=()=>customerHistory(id,b.dataset.histtype));
  if($('#addMilestone'))$('#addMilestone').onclick=()=>{
    openModal('Add customer milestone',`<form id="milestoneForm">
      <label>Title<input name="title" required></label>
      <label>Date<input type="date" name="milestone_date" required></label>
      <label>Notes<textarea name="notes"></textarea></label>
      <p class="error" id="formError"></p><div class="form-actions">
      <button type="button" class="btn ghost" onclick="customerHistory(${id})">Cancel</button>
      <button class="btn primary">Save milestone</button></div></form>`);
    $('#milestoneForm').onsubmit=async e=>{e.preventDefault();
      try{await api(`/api/customers/${id}/milestones`,{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(e.target).entries()))});
        customerHistory(id,'milestones');}catch(err){$('#formError').textContent=err.message;}};
  };
}
async function deviceDetail(id){
  const d=await api(`/api/devices/${id}/detail`);const x=d.device;
  const url=location.origin+location.pathname+'?device='+encodeURIComponent(id);
  openModal('📞 Device #'+id+' — '+x.name,`
    <div class="device-label" id="deviceLabel">
      <img src="logo-icon.png" alt="" class="label-logo">
      <div><h3>${esc(x.name)}</h3>
      <p>${esc(x.customer_name)} · ${esc(x.branch_name)}<br>
      Ext ${esc(x.extension_number||'—')} · ${esc(x.model||'Avaya')} · ${esc(x.ip_address||'—')}<br>
      MAC ${esc(x.mac_address||'—')} · Serial ${esc(x.serial_number||'—')}</p>
      <p>${badge(x.status)} ${badge(x.device_type||'IP Phone')} Firmware ${esc(x.firmware_version||'—')}</p></div>
      <div class="qr-box"><div id="deviceQr"></div><small>${esc(url)}</small></div>
    </div>
    <p class="muted">Diagnostic remarks: ${esc(x.diagnostic_remarks||'—')}<br>
    Warranty: ${fmtDay(x.warranty_end_date)} · Supplier: ${esc(x.supplier||'—')} ·
    Maintenance: ${fmtDay(x.last_maintenance_date)} → ${fmtDay(x.next_maintenance_date)}</p>
    ${reportTable('🎫 Recent device tickets',d.tickets,
      [['ticket_id','ID'],['subject','Subject'],['priority','Priority'],['status','Status'],['created_at','Created']])}
    <div class="form-actions"><button class="btn ghost" onclick="closeModal()">Close</button>
    <button class="btn primary" onclick="window.print()">🖨 Print QR label</button></div>`,true);
  const qrEl=$('#deviceQr');
  if(window.QRCode){qrEl.innerHTML='';new QRCode(qrEl,{text:url,width:132,height:132,colorDark:'#4c1d95',colorLight:'#ffffff'});}
  else qrEl.innerHTML='<div class="qr-fallback">QR library unavailable<br>Open:<br>'+esc(url)+'</div>';
}
async function mapPage(){
  const rows=await api('/api/map/branches');
  $('#topActions').innerHTML=`<button class="btn ghost" onclick="window.print()">🖨 PDF</button>`;
  $('#content').innerHTML=`
    <div class="panel"><h3>🗺️ Branch map — device health by location</h3>
      <p class="muted">Green = all online · Amber = warning/open tickets · Red = offline devices. Coordinates are recorded on each branch.</p>
      <div id="branchMap" class="branch-map"></div>
      <div id="mapFallback"></div></div>
    ${reportTable('📍 Branches',rows,[['name','Branch'],['customer_name','Customer'],['city','City'],['address','Address'],
      ['devices','Devices'],['online','Online'],['warning','Warning'],['offline','Offline'],['open_tickets','Open tickets']])}`;
  const fallback=msg=>{$('#mapFallback').innerHTML=`<div class="alert-banner soft">${esc(msg)} The branch list below remains available.</div>`;};
  if(!window.L){fallback('Leaflet map library could not be loaded.');initReveal();return;}
  try{
    const map=L.map('branchMap').setView([30.05,31.25],6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
      attribution:'&copy; OpenStreetMap contributors',maxZoom:18}).addTo(map);
    const bounds=[];
    for(const b of rows){
      if(b.latitude==null||b.longitude==null)continue;
      const color=Number(b.offline)>0?'#dc2626':(Number(b.warning)>0||Number(b.open_tickets)>0?'#f59e0b':'#14b8a6');
      const icon=L.divIcon({className:'map-pin-wrap',html:`<div class="map-pin" style="background:${color}">📞</div>`,iconSize:[34,34],iconAnchor:[17,17]});
      L.marker([Number(b.latitude),Number(b.longitude)],{icon}).addTo(map)
        .bindPopup(`<b>${esc(b.name)}</b><br>${esc(b.customer_name)}<br>${esc(b.city||'')} · ${esc(b.address||'')}<br>
          Devices: ${b.devices} · Online ${b.online||0} · Warning ${b.warning||0} · Offline ${b.offline||0}<br>Open tickets: ${b.open_tickets}`);
      bounds.push([Number(b.latitude),Number(b.longitude)]);
    }
    if(bounds.length)map.fitBounds(bounds,{padding:[35,35]});
    setTimeout(()=>map.invalidateSize(),250);
  }catch(e){fallback('Map tiles could not be loaded.');}
  initReveal();
}
async function chatPage(){
  lastChatId=0;
  $('#content').innerHTML=`<div class="panel chat-panel"><h3>💬 Internal team chat</h3>
    <p class="muted">Staff only. New messages appear automatically and play a soft sound.</p>
    <div id="chatMessages" class="chat-messages"></div>
    <form id="chatForm" class="chat-form"><input name="message" maxlength="2000" placeholder="Write a message to the team…" autocomplete="off" required>
    <button class="btn primary">Send</button></form></div>`;
  const load=async(first=false)=>{
    try{
      const rows=await api('/api/chat?after='+lastChatId);
      if(rows.length){
        const box=$('#chatMessages');if(!box)return;
        box.insertAdjacentHTML('beforeend',rows.map(m=>`<div class="chat-msg ${m.user_id==me.id?'mine':''}">
          <b>${esc(m.full_name||m.username)}</b> <small>${esc(m.role)} · ${fmtDate(m.created_at)}</small>
          <div>${esc(m.message)}</div></div>`).join(''));
        lastChatId=rows[rows.length-1].message_id;
        box.scrollTop=box.scrollHeight;
        if(!first && rows.some(m=>m.user_id!=me.id))sfx.ding();
      }
    }catch(e){}
  };
  await load(true);
  chatTimer=setInterval(()=>load(false),4000);
  $('#chatForm').onsubmit=async e=>{e.preventDefault();
    const input=e.target.message;const message=input.value.trim();if(!message)return;
    input.value='';
    try{await api('/api/chat',{method:'POST',body:JSON.stringify({message})});await load(false);}
    catch(err){alert(err.message);input.value=message;}};
  initReveal();
}
async function settingsPage(){
  const rows=await api('/api/settings');
  const val=k=>(rows.find(r=>r.setting_key===k)||{}).setting_value||'';
  $('#content').innerHTML=`<form id="settingsForm">
    <div class="grid2">
      <div class="panel"><h3>☎️ Extension numbering</h3>
        <label>Policy description<input name="extension_numbering_policy" value="${esc(val('extension_numbering_policy'))}"></label>
        <label>Validation pattern (regex)<input name="extension_pattern" value="${esc(val('extension_pattern'))}"></label></div>
      <div class="panel"><h3>🚨 Alert thresholds</h3>
        <label>Recurring device threshold (30 days)<input type="number" min="2" name="alert_recurring_device_threshold" value="${esc(val('alert_recurring_device_threshold'))}"></label>
        <label>Recurring branch threshold (30 days)<input type="number" min="2" name="alert_recurring_branch_threshold" value="${esc(val('alert_recurring_branch_threshold'))}"></label>
        <label>SLA warning window (hours)<input type="number" min="1" name="alert_sla_warning_hours" value="${esc(val('alert_sla_warning_hours'))}"></label></div>
      <div class="panel"><h3>🔐 Session & public status</h3>
        <label>Session timeout (hours)<input type="number" min="1" max="72" name="session_timeout_hours" value="${esc(val('session_timeout_hours'))}"></label>
        <label>Public status page<select name="public_status_enabled">
          <option value="1" ${val('public_status_enabled')==='1'?'selected':''}>Enabled</option>
          <option value="0" ${val('public_status_enabled')!=='1'?'selected':''}>Disabled</option></select></label>
        <p><a href="status.html" target="_blank" rel="noopener">Open public status page ↗</a></p></div>
      <div class="panel"><h3>📧 Email notifications</h3>
        <label>Queue email notifications<select name="email_enabled">
          <option value="1" ${val('email_enabled')==='1'?'selected':''}>Enabled — queue in Email Outbox</option>
          <option value="0" ${val('email_enabled')!=='1'?'selected':''}>Disabled</option></select></label>
        <label>SMTP host<input name="smtp_host" value="${esc(val('smtp_host'))}" placeholder="smtp.example.com"></label>
        <label>SMTP port<input type="number" name="smtp_port" value="${esc(val('smtp_port'))}"></label>
        <label>SMTP username<input name="smtp_username" value="${esc(val('smtp_username'))}"></label>
        <label>From address<input name="smtp_from" value="${esc(val('smtp_from'))}"></label>
        <p class="muted">Messages are honestly kept as Queued in Email Outbox until an SMTP transport is configured.</p></div>
    </div>
    <p class="error" id="settingsError"></p>
    <div class="form-actions"><button class="btn primary big">Save system settings</button></div></form>`;
  $('#settingsForm').onsubmit=async e=>{e.preventDefault();
    try{await api('/api/settings',{method:'PUT',body:JSON.stringify(Object.fromEntries(new FormData(e.target).entries()))});
      alert('System settings saved.');}catch(err){$('#settingsError').textContent=err.message;}};
  initReveal();
}
async function permissionsPage(){
  const d=await api('/api/permissions');
  const find=(role,module)=>d.permissions.find(p=>p.role===role&&p.module===module)||{};
  $('#content').innerHTML=`<div class="panel"><h3>🛡️ Fine-grained role permissions</h3>
    <p class="muted">Choose View / Create / Edit / Delete for every module and role. Changes are enforced by the API and UI.
    Administrator keeps full access to prevent accidental lockout.</p>
    <form id="permissionForm"><div class="permission-scroll"><table><thead><tr><th>Module</th>
    ${d.roles.map(r=>`<th>${esc(r)}<br><small>V · C · E · D</small></th>`).join('')}</tr></thead><tbody>
    ${d.modules.map(m=>`<tr><td><b>${esc(m.replace(/_/g,' '))}</b></td>${d.roles.map(role=>{const p=find(role,m);return `<td class="perm-cell">
      ${['view','create','edit','delete'].map(a=>`<label title="${a}"><input type="checkbox" data-role="${esc(role)}" data-module="${m}" data-action="${a}"
        ${p['can_'+a]?'checked':''} ${role===ADMIN?'disabled checked':''}>${a[0].toUpperCase()}</label>`).join('')}</td>`;}).join('')}</tr>`).join('')}
    </tbody></table></div><p class="error" id="permError"></p>
    <div class="form-actions"><button class="btn primary">Save permission matrix</button></div></form></div>`;
  $('#permissionForm').onsubmit=async e=>{e.preventDefault();
    const map=new Map();
    document.querySelectorAll('[data-role][data-module]').forEach(input=>{
      const key=input.dataset.role+'|'+input.dataset.module;
      if(!map.has(key))map.set(key,{role:input.dataset.role,module:input.dataset.module,can_view:0,can_create:0,can_edit:0,can_delete:0});
      map.get(key)['can_'+input.dataset.action]=input.checked?1:0;
    });
    try{await api('/api/permissions',{method:'PUT',body:JSON.stringify({permissions:[...map.values()]})});
      alert('Permission matrix saved. Users may need to sign in again to refresh menus.');}
    catch(err){$('#permError').textContent=err.message;}};
  initReveal();
}
async function emailPage(){
  const d=await api('/api/email-outbox');
  $('#topActions').innerHTML=`<button class="btn primary" id="testEmail">+ Queue test email</button>`;
  $('#content').innerHTML=`<div class="alert-banner soft">📧 ${esc(d.note)}<br>
    SMTP: ${esc(d.settings.smtp_host||'not configured')} · From: ${esc(d.settings.smtp_from||'—')} ·
    Queueing: ${d.settings.email_enabled==='1'?'enabled':'disabled in System Settings'}</div>
    <div class="panel"><table><thead><tr><th>ID</th><th>Recipient</th><th>Subject</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
    <tbody>${d.emails.map(e=>`<tr><td>${e.email_id}</td><td>${esc(e.recipient||'—')}</td><td><b>${esc(e.subject)}</b><br><small>${esc(e.body||'')}</small></td>
      <td>${badge(e.status)}</td><td>${fmtDate(e.created_at)}</td>
      <td>${e.status!=='Sent'?`<button class="btn small" data-email-sent="${e.email_id}">Mark sent manually</button>`:''}
      <button class="btn small danger" data-email-del="${e.email_id}">Delete</button></td></tr>`).join('')
      ||'<tr><td colspan="6" class="muted">Email outbox is empty</td></tr>'}</tbody></table></div>`;
  $('#testEmail').onclick=()=>{
    openModal('Queue test email',`<form id="testEmailForm">
      <label>Recipient<input type="email" name="recipient" value="${esc(me.email||'')}" required></label>
      <p class="error" id="formError"></p><div class="form-actions">
      <button type="button" class="btn ghost" onclick="closeModal()">Cancel</button>
      <button class="btn primary">Queue test email</button></div></form>`);
    $('#testEmailForm').onsubmit=async e=>{e.preventDefault();
      try{await api('/api/email-outbox/test',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(e.target).entries()))});
        closeModal();show('email');}catch(err){$('#formError').textContent=err.message;}};
  };
  document.querySelectorAll('[data-email-sent]').forEach(b=>b.onclick=async()=>{
    if(!confirm('Mark this queued email as sent manually?'))return;
    await api(`/api/email-outbox/${b.dataset.emailSent}/mark-sent`,{method:'POST',body:'{}'});show('email');});
  document.querySelectorAll('[data-email-del]').forEach(b=>b.onclick=async()=>{
    if(!confirm('Delete this outbox email?'))return;
    await api(`/api/email-outbox/${b.dataset.emailDel}`,{method:'DELETE'});show('email');});
  initReveal();
}
async function scheduledPage(){
  await loadLookups();
  const d=await api('/api/scheduled-reports');
  $('#topActions').innerHTML=`<button class="btn primary" id="addSchedule">+ New schedule</button>`;
  $('#content').innerHTML=`
    <div class="panel"><h3>🗓️ Scheduled reports</h3>
    <p class="muted">The server checks hourly and generates a downloadable report snapshot when a schedule is due. You can also generate one now.</p>
    <table><thead><tr><th>Name</th><th>Frequency</th><th>Customer</th><th>Active</th><th>Last run</th><th>Next run</th><th>Actions</th></tr></thead>
    <tbody>${d.schedules.map(s=>`<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.frequency)} · day ${s.day_of_week} · ${esc(String(s.run_time).slice(0,5))}</td>
      <td>${esc(s.customer_name||'All customers')}</td><td>${badge(Number(s.is_active)?'Active':'Inactive')}</td>
      <td>${fmtDate(s.last_run_at)}</td><td>${fmtDate(s.next_run_at)}</td>
      <td><button class="btn small" data-gen-schedule="${s.schedule_id}">Generate now</button>
      <button class="btn small" data-edit-schedule="${s.schedule_id}">Edit</button>
      <button class="btn small danger" data-del-schedule="${s.schedule_id}">Delete</button></td></tr>`).join('')
      ||'<tr><td colspan="7" class="muted">No schedules yet</td></tr>'}</tbody></table></div>
    ${reportTable('📄 Generated report snapshots',d.snapshots.map(s=>({...s,download:'Download JSON'})),
      [['snapshot_id','ID'],['title','Title'],['period_from','From'],['period_to','To'],['created_at','Generated']])}
    <div class="panel"><h3>⬇ Download snapshots</h3>${d.snapshots.map(s=>
      `<a class="btn small" href="/api/report-snapshots/${s.snapshot_id}/download">#${s.snapshot_id} JSON</a> <a class="btn small" target="_blank" href="/api/report-snapshots/${s.snapshot_id}/download?format=html">🖨 Print / PDF</a>`).join(' ')||'<span class="muted">No snapshots yet</span>'}</div>`;
  const form=row=>{
    openModal((row?'Edit ':'New ')+'scheduled report',`<form id="scheduleForm">
      <label>Name<input name="name" required value="${esc(row?.name||'Weekly management service report')}"></label>
      <label>Frequency<select name="frequency"><option ${row?.frequency==='Weekly'?'selected':''}>Weekly</option>
      <option ${row?.frequency==='Monthly'?'selected':''}>Monthly</option></select></label>
      <label>Day of week (1=Monday … 7=Sunday)<input type="number" min="1" max="7" name="day_of_week" value="${row?.day_of_week||1}"></label>
      <label>Run time<input type="time" name="run_time" value="${esc(String(row?.run_time||'09:00').slice(0,5))}"></label>
      <label>Customer<select name="customer_id"><option value="">All customers</option>
      ${(lookups.customers||[]).map(c=>`<option value="${c.id}" ${String(row?.customer_id)===String(c.id)?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>
      <label>Active<select name="is_active"><option value="1" ${!row||Number(row.is_active)?'selected':''}>Active</option>
      <option value="0" ${row&&!Number(row.is_active)?'selected':''}>Inactive</option></select></label>
      <p class="error" id="formError"></p><div class="form-actions">
      <button type="button" class="btn ghost" onclick="closeModal()">Cancel</button>
      <button class="btn primary">Save schedule</button></div></form>`);
    $('#scheduleForm').onsubmit=async e=>{e.preventDefault();
      try{await api(row?`/api/scheduled-reports/${row.schedule_id}`:'/api/scheduled-reports',
        {method:row?'PUT':'POST',body:JSON.stringify(Object.fromEntries(new FormData(e.target).entries()))});
        closeModal();show('scheduled');}catch(err){$('#formError').textContent=err.message;}};
  };
  $('#addSchedule').onclick=()=>form(null);
  document.querySelectorAll('[data-edit-schedule]').forEach(b=>b.onclick=()=>form(d.schedules.find(s=>s.schedule_id==b.dataset.editSchedule)));
  document.querySelectorAll('[data-del-schedule]').forEach(b=>b.onclick=async()=>{
    if(!confirm('Delete this report schedule?'))return;
    await api(`/api/scheduled-reports/${b.dataset.delSchedule}`,{method:'DELETE'});show('scheduled');});
  document.querySelectorAll('[data-gen-schedule]').forEach(b=>b.onclick=async()=>{
    const r=await api(`/api/scheduled-reports/${b.dataset.genSchedule}/generate`,{method:'POST',body:'{}'});
    alert('Report snapshot #'+r.snapshot_id+' generated.');show('scheduled');});
  initReveal();
}

// ---------- notifications bell ----------
let lastUnread = null;
async function refreshBell(){
  if (!me) return;
  try {
    const d = await api('/api/notifications');
    if (lastUnread !== null && d.unread > lastUnread) sfx.ding();
    lastUnread = d.unread;
    const badgeEl = $('#bellBadge');
    badgeEl.textContent = d.unread;
    badgeEl.classList.toggle('hidden', !d.unread);
    $('#bellPanel').innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <b>🔔 Notifications</b>
        <button class="btn small" id="readAll">Mark all read</button></div>` +
      (d.notifications.map(n=>`<div class="notif ${n.is_read?'':'unread'}" data-notif="${n.notification_id}" data-ticket="${n.ticket_id||''}">
        <b>${esc(n.title)}</b><p>${esc(n.message||'')}</p><small>${fmtDate(n.created_at)}</small></div>`).join('')
      || '<p class="muted">No notifications</p>');
    $('#readAll').onclick = async e => { e.stopPropagation();
      await api('/api/notifications/read-all',{method:'POST'}); refreshBell(); };
    document.querySelectorAll('[data-notif]').forEach(el=>el.onclick=async()=>{
      await api(`/api/notifications/${el.dataset.notif}/read`,{method:'POST'});
      $('#bellPanel').classList.add('hidden'); refreshBell();
      if (el.dataset.ticket) { await show('tickets'); ticketDetail(el.dataset.ticket); }
    });
  } catch(e) { /* not signed in / db down */ }
}
$('#bellBtn').onclick = e => { e.stopPropagation(); $('#bellPanel').classList.toggle('hidden'); refreshBell(); };
document.addEventListener('click', e => {
  if (!e.target.closest('.bell-wrap')) $('#bellPanel').classList.add('hidden');
  if (!e.target.closest('.search-wrap')) $('#searchResults').classList.add('hidden');
});

// ---------- global search ----------
let searchTimer;
$('#globalSearch').addEventListener('input', e => {
  clearTimeout(searchTimer);
  const q = e.target.value.trim();
  if (q.length < 2) { $('#searchResults').classList.add('hidden'); return; }
  searchTimer = setTimeout(async () => {
    try {
      const r = await api('/api/search?q=' + encodeURIComponent(q));
      const groups = [['customers','🏨 Customers','customers'],['branches','📍 Branches','branches'],
        ['employees','👥 Employees','employees'],['extensions','☎️ Extensions','extensions'],
        ['devices','📞 Devices','devices'],['tickets','🎫 Tickets','tickets'],['knowledge','📚 Knowledge Base','knowledge']];
      const html = groups.filter(g=>r[g[0]] && r[g[0]].length).map(g =>
        `<h4>${g[1]}</h4>` + r[g[0]].map(x=>
          `<div class="search-item" data-goto="${g[2]}" data-id="${x.id}"><b>${esc(x.label)}</b><small>${esc(x.sub||'')}</small></div>`).join('')
      ).join('');
      $('#searchResults').innerHTML = html || '<p class="muted" style="padding:8px">No results</p>';
      $('#searchResults').classList.remove('hidden');
      document.querySelectorAll('[data-goto]').forEach(el=>el.onclick=async()=>{
        $('#searchResults').classList.add('hidden');
        await show(el.dataset.goto);
        if (el.dataset.goto==='tickets') ticketDetail(el.dataset.id);
        if (el.dataset.goto==='devices') deviceDetail(el.dataset.id);
        const s = $('#search') || $('#kbSearch');
        if (s) { s.value = q; s.dispatchEvent(new Event('input')); }
      });
    } catch(err) { /* ignore */ }
  }, 250);
});

// ---------- theme ----------
function applyTheme(t){
  document.documentElement.dataset.theme = t;
  localStorage.setItem('voip_theme', t);
  $('#themeBtn').textContent = t === 'dark' ? '☀️' : '🌙';
}
applyTheme(localStorage.getItem('voip_theme') || 'light');
applySoundBtn();
$('#soundBtn').onclick = () => { soundOn = !soundOn; localStorage.setItem('voip_sound', soundOn?'on':'off'); applySoundBtn(); if (soundOn){ ensureAudio(); sfx.ding(); } };
$('#themeBtn').onclick = () =>
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

// ---------- voice search ----------
(function(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const btn=$('#voiceSearchBtn');
  if(!SR||!btn)return;
  btn.classList.remove('hidden');
  btn.onclick=()=>{
    ensureAudio();sfx.click();
    const rec=new SR();rec.lang='en-US';rec.interimResults=false;rec.maxAlternatives=1;
    btn.textContent='🎙️…';btn.disabled=true;
    rec.onresult=e=>{
      const text=e.results[0][0].transcript;
      $('#globalSearch').value=text;
      $('#globalSearch').dispatchEvent(new Event('input'));
      sfx.success();
    };
    rec.onerror=()=>{sfx.error();};
    rec.onend=()=>{btn.textContent='🎙️';btn.disabled=false;};
    try{rec.start();}catch(e){btn.textContent='🎙️';btn.disabled=false;}
  };
})();
// ---------- change own password ----------
$('#changePasswordBtn').onclick=()=>{
  openModal('🔑 Change password',`<form id="changePasswordForm">
    <label>Current password<input type="password" name="current_password" required autocomplete="current-password"></label>
    <label>New password<input type="password" name="new_password" required autocomplete="new-password"></label>
    <label>Confirm new password<input type="password" name="confirm_password" required autocomplete="new-password"></label>
    <p class="muted">At least 8 characters with uppercase, lowercase, a number and a symbol.</p>
    <p class="error" id="formError"></p><div class="form-actions">
    <button type="button" class="btn ghost" onclick="closeModal()">Cancel</button>
    <button class="btn primary">Change password</button></div></form>`);
  $('#changePasswordForm').onsubmit=async e=>{e.preventDefault();
    const body=Object.fromEntries(new FormData(e.target).entries());
    if(body.new_password!==body.confirm_password){$('#formError').textContent='New passwords do not match';return;}
    try{await api('/api/me/change-password',{method:'POST',body:JSON.stringify(body)});
      closeModal();alert('Password changed successfully.');}
    catch(err){$('#formError').textContent=err.message;}};
};
// ---------- sign in / out ----------
$('#pwToggle').onclick = () => {
  const p = $('#password');
  p.type = p.type === 'password' ? 'text' : 'password';
};
$('#loginForm').onsubmit = async e => {
  e.preventDefault();
  try {
    me = await api('/api/login', { method:'POST',
      body: JSON.stringify({ username:$('#username').value, password:$('#password').value }) });
    ensureAudio(); sfx.login(); enter();
  } catch(err){ $('#loginError').textContent = err.message; }
};
$('#logoutBtn').onclick = async () => { sfx.nav(); await api('/api/logout',{method:'POST'}).catch(()=>{}); location.reload(); };
function enter(){
  $('#loginView').classList.add('hidden');
  $('#appView').classList.remove('hidden');
  const deviceId=new URLSearchParams(location.search).get('device');
  show(me.role===CUSTOMER ? 'portal' : 'dashboard').then(()=>{if(deviceId)deviceDetail(deviceId);});
  refreshBell();
  setInterval(refreshBell, 60000);
}
api('/api/me').then(u=>{ me=u; enter(); }).catch(()=>{});
