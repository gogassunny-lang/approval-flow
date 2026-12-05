/* ============================================================
   SETU — indent & work order approvals, web app on Supabase
   The browser never decides anything. It reads what row level
   security lets it see, and every change is a database function
   that enforces the rules itself.
   ============================================================ */

/* implicit flow: a password-reset link must work in whatever browser opens it, which on a
   phone is usually not the one that asked for it (the SETU app asks, the email app opens Chrome) */
const SB = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, {auth:{flowType:'implicit',detectSessionInUrl:true,persistSession:true}});
const APP_URL = location.origin + location.pathname;   // where reset links come back to

/* ---------- utilities ---------- */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// v132: formatters are built once (building one per call was ~90% of list render time)
const _NF=new Intl.NumberFormat('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const _DTF=new Intl.DateTimeFormat('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const _TF=new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit'});
const _DF=new Intl.DateTimeFormat('en-IN',{day:'2-digit',month:'short',year:'numeric'});
const _fmt=(F,t)=>{ try{ return F.format(new Date(t)); }catch(e){ return '—'; } };
const money=n=>(n===''||n==null||isNaN(n))?'—':'₹'+_NF.format(Number(n));
const fmtDT=t=>t?_fmt(_DTF,t):'—';
const fmtT=t=>t?_fmt(_TF,t):'—';
const fmtD=t=>t?_fmt(_DF,t):'—';
const inits=n=>String(n||'?').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
const DAY=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});   // matches ist_today() in the database
const daysBetween=(a,b)=>Math.max(0,Math.round((b-a)/864e5));
const ts=s=>s?new Date(s).getTime():null;
function toISO(d){
  if(!d) return '';
  const m=String(d).trim().match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if(m) return m[3]+'-'+m[2]+'-'+m[1];
  const m2=String(d).trim().match(/^(\d{2})-([A-Za-z]{3})-(\d{4})/);
  if(m2){const mm={JAN:'01',FEB:'02',MAR:'03',APR:'04',MAY:'05',JUN:'06',JUL:'07',AUG:'08',SEP:'09',OCT:'10',NOV:'11',DEC:'12'}[m2[2].toUpperCase()];
    if(mm) return m2[3]+'-'+mm+'-'+m2[1]}
  return '';
}
const numOf=s=>{const m=String(s||'').replace(/,/g,'').match(/-?\d+(\.\d+)?/);return m?Number(m[0]):''};
const tidy=s=>String(s||'').replace(/,\s*,/g,', ').replace(/\s*,\s*/g,', ').replace(/,\s*$/,'').replace(/\s+/g,' ').trim();

/* ---------- state ---------- */
let DB={users:[],requests:[],audit:[],templates:[],departments:[],projects:[],notifs:[],passes:[],flows:[],units:[]};
let STATIONS=[], ME=null, ROUTE={name:'dash'};
const byCode=new Map(), byName=new Map();
function indexStations(){ byCode.clear(); byName.clear();
  STATIONS.forEach(s=>{byCode.set(s.code.toUpperCase(),s);byName.set(s.name.toLowerCase(),s)}) }

let skipPop=false;   // set when a dialog rewinds its own history entry, so the router ignores that one pop
/* ---------- toast / modal ---------- */
function toast(m,k){ const box=$('#toasts'), key=(k||'')+'|'+m;
  let t=Array.from(box.children).find(x=>x._key===key);      // v168: tapping a button many times shows the message once
  if(!t){ t=document.createElement('div'); t.className='toast '+(k||''); t.textContent=m; t._key=key; box.appendChild(t); while(box.children.length>3) box.firstChild.remove(); }
  clearTimeout(t._t1); clearTimeout(t._t2); t.style.transition=''; t.style.opacity='1';
  t._t1=setTimeout(()=>{ t.style.transition='opacity .3s'; t.style.opacity='0'; t._t2=setTimeout(()=>t.remove(),320); },3200); }
function modal({title,body,footer,cls,onOpen,sticky}){
  const v=document.createElement('div');v.className='veil';
  v.innerHTML='<div class="modal '+(cls||'')+'"><div class="h"><h3>'+esc(title)+'</h3>'+(sticky?'':'<button class="btn ghost sm" data-x>Close</button>')+'</div>'+
    '<div class="c">'+body+'</div>'+(footer?'<div class="f">'+footer+'</div>':'')+'</div>';
  $('#modal-root').appendChild(v);
  const mid=uid(); let armed=false;
  const onPop=()=>{ v.remove(); window.removeEventListener('popstate',onPop) };
  const close=()=>{ v.remove(); window.removeEventListener('popstate',onPop);
    if(armed&&history.state&&history.state.mid===mid){ skipPop=true; history.back() } };
  // A sticky dialog cannot be dismissed — no outside-tap, no Escape, no back button, no history
  // entry (the history/keyboard interplay on Android could otherwise drop it). It closes only in code.
  if(!sticky){
    /* the dialog is a history entry so the phone's back button closes it — but if another dialog
       just closed, its rewind is still in flight; arm only after that has landed, or this dialog
       would mistake the rewind for a back press and close itself immediately */
    const arm=()=>{ if(!v.isConnected) return; try{ history.pushState(Object.assign({},history.state||ROUTE,{modal:true,mid}),'') }catch(e){}
      window.addEventListener('popstate',onPop); armed=true };
    if(skipPop) window.addEventListener('popstate',()=>setTimeout(arm,0),{once:true}); else arm();
    v.addEventListener('click',e=>{if(e.target===v||e.target.hasAttribute('data-x'))close()});
    document.addEventListener('keydown',function k(e){if(e.key==='Escape'){close();document.removeEventListener('keydown',k)}});
  }
  if(onOpen)onOpen(v,close); return {el:v,close};
}
/* every failed call surfaces its reason; the database writes them to be read */
// v136: the version on screen (sidebar footer) — bump with SHELL in sw.js on every release
const APP_VER='v174';
const fail=e=>{const m=(e&&(e.message||e.error_description||e.hint))||'Something went wrong.'; let t=m.replace(/^.*?: /,'');
  if(t.replace(/["'\s]/g,'').length<4) t=m;   // a stripped message too short to mean anything (e.g. "c") → show it whole
  toast(t,'bad');console.error(e)};
/* v154: content converted from an attached Word or Excel file is cleaned before it is shown — no scripts, no
   event handlers, no frames, and links / pictures only to ordinary web or mail addresses (a link like
   "javascript:…" inside a document would otherwise run as the person who clicks it). */
function safeHTML(html){
  const t=document.createElement('template'); t.innerHTML=String(html||'');
  t.content.querySelectorAll('script,iframe,frame,object,embed,link,meta,base,style,form,input,button,textarea,select,svg,math,audio,video,source').forEach(n=>n.remove());
  t.content.querySelectorAll('*').forEach(el=>{
    [...el.attributes].forEach(a=>{ const n=a.name.toLowerCase(), v=String(a.value||'').replace(/[\u0000-\u0020]+/g,'').toLowerCase();
      if(n.startsWith('on')||n==='style'||n==='srcdoc'||n==='formaction') return el.removeAttribute(a.name);
      if((n==='href'||n==='xlink:href'||n==='action')&&!/^(https?:|mailto:|tel:|#)/.test(v)) return el.removeAttribute(a.name);
      if(n==='src'&&!/^(https?:|data:image\/(png|jpe?g|gif|webp);base64,|blob:)/.test(v)) return el.removeAttribute(a.name); });
    if(el.tagName==='A'){ el.setAttribute('target','_blank'); el.setAttribute('rel','noopener noreferrer'); } });
  return t.innerHTML;
}
/* v172: the server refuses a PIN / a signature while the person is still on a first or temporary password. The app may not know
   (the password was reset while they were signed in, or the box was closed) — so open "Choose your own password" right there. */
function mustChangeNow(){ if(!ME||mustChangeNow._open) return; mustChangeNow._open=true; ME.mustChange=true;
  // opens on top of whatever box is showing (closing that box first can race the phone's Back history); the box underneath is still there afterwards
  setTimeout(()=>newPasswordDialog({title:'Choose your own password',intro:'You are still on a temporary password from your administrator. Choose your own to continue. After that you can set your PIN.',
    onDone:async()=>{ mustChangeNow._open=false; try{ await rpc('password_changed') }catch(e){} ME.mustChange=false; const pe=document.getElementById('pe'); if(pe) pe.textContent='Password saved. Now press Save PIN.'; else if(!pinOK(ME)&&!document.querySelector('.veil')) pinDialog(); }}),1200); }
async function rpc(fn,args,readOnly){const {data,error}=await SB.rpc(fn,args||{});
  if(error&&/Choose your own password first/i.test(error.message||'')){ mustChangeNow(); throw new Error('You are still on a temporary password. Choose your own password first — the box for that is opening now.'); }
  if(error) throw error; if(!readOnly&&Date.now()-DRAFT.clickAt<45000) DRAFT.drop=true; return data}   // readOnly: a background read must not wipe what is being typed
/* v152 (A1): what a person has typed on a page survives a redraw. Just before the page is redrawn the filled boxes
   (and error lines) are noted; right after, they are put back into the same boxes. After a button press that
   reached the server (a reply sent, a step signed) the next redraw starts clean instead. */
const DRAFT={clickAt:0,drop:false,route:''};
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('button'); if(b) DRAFT.clickAt=Date.now(); },true);
const draftKey=el=>{ if(el.id) return '#'+el.id; if(el.classList&&el.classList.contains('pp-in')){ const m=el.closest('[id]'); return m?'pp:'+m.id:''; } return ''; };
const draftFind=k=>{ if(!k) return null; if(k[0]==='#') return document.getElementById(k.slice(1)); const m=document.getElementById(k.slice(3)); return m?m.querySelector('.pp-in'):null; };
function draftsTake(v){ const key=ROUTE.name+'/'+(ROUTE.id||''); const out={key,vals:{},errs:{},focus:'',sel:null};
  if(DRAFT.drop||DRAFT.route!==key){ DRAFT.drop=false; DRAFT.route=key; return out; }
  $$('textarea,input',v).forEach(el=>{ const t=(el.type||'text').toLowerCase(); if(['text','number','date','search','tel','email','url','textarea'].indexOf(t)<0) return; const k=draftKey(el); if(k&&el.value) out.vals[k]=el.value; });
  $$('[id$="err"]',v).forEach(el=>{ if(!el.children.length&&el.textContent) out.errs[el.id]=el.textContent; });
  const a=document.activeElement; if(a&&v.contains(a)&&/^(INPUT|TEXTAREA)$/.test(a.tagName)){ out.focus=draftKey(a); try{ out.sel=[a.selectionStart,a.selectionEnd]; }catch(_){} }
  return out; }
function draftsPut(v,d){ if(!d||d.key!==ROUTE.name+'/'+(ROUTE.id||'')) return;
  Object.keys(d.vals).forEach(k=>{ const el=draftFind(k); if(el&&v.contains(el)&&!el.value&&!el.disabled&&!el.readOnly){ el.value=d.vals[k];
      if(k[0]!=='#'){ try{ el.dispatchEvent(new Event('input',{bubbles:true})); }catch(_){} } } });       // a person-search box shows its matches again
  Object.keys(d.errs).forEach(id=>{ const el=document.getElementById(id); if(el&&v.contains(el)&&!el.textContent) el.textContent=d.errs[id]; });
  if(d.focus){ const el=draftFind(d.focus); if(el&&v.contains(el)&&document.activeElement!==el){ try{ el.focus({preventScroll:true}); if(d.sel&&d.sel[0]!=null) el.setSelectionRange(d.sel[0],d.sel[1]); }catch(_){} } } }
let busyTimer=null;
function busy(on){let v=$('#busy');
  if(on){ if(!v){v=document.createElement('div');v.id='busy';v.className='busy-veil';v.innerHTML='<span class="spin"></span>';document.body.appendChild(v)}
    clearTimeout(busyTimer); busyTimer=setTimeout(()=>{const x=$('#busy'); if(x)x.remove()},15000); }  // never let the veil lock the screen
  else { clearTimeout(busyTimer); if(v)v.remove(); } }

/* A full-screen "Signing you in…" splash shown while a saved session is being
   restored, so the sign-in page never flashes (and can't be tapped) during the
   wait and the person can see that something is happening. */
function showSplash(msg){
  let v=document.getElementById('splash');
  if(!v){
    v=document.createElement('div'); v.id='splash';
    v.style.cssText='position:fixed;inset:0;z-index:120;display:grid;place-items:center;background:linear-gradient(160deg,#0c3aa6,#0a2c78);transition:opacity .25s';
    v.innerHTML='<div style="text-align:center;color:#fff">'
      +'<div style="font-weight:800;letter-spacing:.34em;font-size:26px;margin-bottom:16px">S E T U</div>'
      +'<div style="display:flex;align-items:center;gap:9px;justify-content:center;opacity:.92">'
      +'<span class="spin" style="border-color:rgba(255,255,255,.35);border-top-color:#fff"></span>'
      +'<span id="splash-msg" style="font-size:14px"></span></div>'
      +'<div id="splash-sec" style="font-size:13px;opacity:.8;margin-top:10px;font-variant-numeric:tabular-nums"></div></div>';
    document.body.appendChild(v);
    // v168: a running count of seconds, so the person sees it is working and how long it took
    showSplash._t0=Date.now(); clearInterval(showSplash._iv);
    const tick=()=>{ const e=document.getElementById('splash-sec'); if(!e) return clearInterval(showSplash._iv); const n=Math.floor((Date.now()-showSplash._t0)/1000); e.textContent=n+' s'+(n>=8?' · a slow connection — keep this open':''); };
    tick(); showSplash._iv=setInterval(tick,1000);
  }
  const m=document.getElementById('splash-msg'); if(m) m.textContent=msg||'Signing you in…';
  v.style.display='grid'; v.style.opacity='1';
}
function hideSplash(){ const v=document.getElementById('splash'); if(!v) return; clearInterval(showSplash._iv);
  v.style.opacity='0'; setTimeout(()=>{ const x=document.getElementById('splash'); if(x) x.remove() },260); }

/* ============================================================
   Loading everything this person is allowed to see
   ============================================================ */
/* Fetch every row of a table in 1000-row pages, so tables that can grow past the
   API's default row cap (the flow sub-tables) load in full rather than silently
   truncating. Page size sits at the cap, so it works whatever the project limit is. */
async function pageAll(table,orderCol,ascending,tie){
  const size=1000; let from=0; const out=[];
  for(;;){
    let qb=SB.from(table).select('*');
    if(orderCol) qb=qb.order(orderCol,{ascending:ascending!==false});
    if(tie!==false&&(tie||'id')!==orderCol) qb=qb.order(tie||'id',{ascending:true});   // v171: rows with the same date / position keep one fixed order from page to page
    const {data,error}=await qb.range(from,from+size-1);
    if(error) throw error;
    if(data&&data.length) out.push(...data);
    if(!data||data.length<size) break;
    from+=size;
  }
  return out;
}
/* ---------- data loading, in slices (keeps Supabase data-transfer low) ----------
   Every phone used to re-download EVERYTHING (all profiles, all flows, all gate
   passes) on every change anyone made, and again each time the app came to the
   front — that pushed the project over its free data-transfer quota. Now:
     people : profiles, departments, projects, stations, templates (+usage for admins)
     legacy : chain requests, steps, tasks, files, notes, audit
     flows  : ALDS flows — or only the flows that changed
     gate   : gate passes            notif : my notifications
   A full load happens at sign-in and after your own edits. A live change touches
   only its slice, and gate passes / notifications are applied straight from the
   live event with no download at all. */
const LOAD_PARTS=['people','legacy','flows','gate','notif','wtasks','meet'];
const DATA_PARTS=['legacy','flows','gate','notif'];
let lastLoadAt=0;
const gateScopeOnly=()=>!!(ME&&ME.name&&(GATE_ONLY()||HR_HEAD()));   // sees only the gate pages
async function load(parts,flowIds,legacyIds){
  const P=new Set(parts&&parts.length?parts:LOAD_PARTS);
  if(P.has('people')){ P.delete('people'); await loadPeople(); const me=DB.users.find(u=>u.id===(ME&&ME.id)); if(me) ME=me; }
  // 118: are the owner's oversight tools installed? (probe once, only for the owner — after ME is set)
  if(ME&&ME.owner&&DB.ownReady===undefined){ DB.ownReady=false; SB.from('owner_delete_log').select('id').limit(1).then(x=>{ DB.ownReady=!x.error; if(DB.ownReady&&ME&&(ROUTE.name==='tasks'||ROUTE.name==='org')) render(); }); }
  // Gate-Pass-only and HR-Head accounts only ever see the gate pages — don't download
  // every flow and request for them (500+ such accounts)
  // (legacy rows are still loaded for them: the server returns only requisitions they are part of)
  // v152 (A4): …but when such a person IS on a flow (approver, tagged, raiser) those few flows are loaded (flow_my_ids, migration 122)
  let scopeFlowIds=null;
  if(gateScopeOnly()&&P.has('flows')){ P.delete('flows');
    try{ const x=await SB.rpc('flow_my_ids'); scopeFlowIds=(!x.error&&Array.isArray(x.data))?x.data:[]; }catch(_){ scopeFlowIds=[]; }
    if(!scopeFlowIds.length) DB.flows=[]; }
  const jobs=[];
  if(P.has('legacy')) jobs.push(loadLegacy(legacyIds));
  if(scopeFlowIds&&scopeFlowIds.length) jobs.push(loadFlowsDesk(scopeFlowIds.slice(0,200)));   // v171: read in small groups (a long id list in one request is refused by the server)
  if(P.has('flows'))  jobs.push((Array.isArray(flowIds)&&flowIds.length&&flowIds.length<=8&&DB.flows.length)?loadFlowsSome(flowIds):(flowIds==='changed'&&DB.flows.length?loadFlowsChanged():loadFlows()));
  if(P.has('gate'))   jobs.push(loadGate());
  if(P.has('notif'))  jobs.push(loadNotifs());
  if(P.has('wtasks')) jobs.push(loadWTasks());
  if(P.has('meet')) jobs.push(loadMeetings());
  if(P.has('legacy')||P.has('flows')) jobs.push(loadAmends());
  await Promise.all(jobs);
  lastLoadAt=Date.now();
  const me=DB.users.find(u=>u.id===(ME&&ME.id));
  if(me) ME=me;
  // wipe gate selfies older than a week: remove my own old selfie files, then drop the references
  if(!load._expired){ load._expired=true; gpExpireSweep(); }
}
async function loadPeople(){
  const r=await Promise.all([
    SB.from('profiles').select('*'),
    SB.from('templates').select('*').order('name'),
    SB.from('departments').select('name').order('name'),
    SB.from('projects').select('name').order('name'),
    SB.from('stations').select('*').order('name'),
    SB.from('units').select('name').order('name'),
    SB.from('req_hierarchies').select('*').order('created_at'),
    SB.from('req_settings').select('tat_high,tat_medium,tat_low').limit(1),
    SB.from('profile_change_requests').select('*').order('created_at',{ascending:false}).limit(300),
    SB.from('hier_suggestions').select('*').in('status',['open','conflict']),
    SB.from('org_settings').select('*').limit(1),
    SB.from('company_numbers').select('id').limit(1)
  ]);
  const bad=r.slice(0,5).find(x=>x.error); if(bad) throw bad.error;   // units is optional (table may not exist before migration 71)
  const [prof,tpl,dept,proj,st]=r.slice(0,5).map(x=>x.data||[]);
  const unit=(r[5]&&!r[5].error&&r[5].data)?r[5].data:[];
  // fixed requisition hierarchies (99): the owner sees all, a person only their own; optional before 99 runs
  DB.reqTat=(r[7]&&!r[7].error&&r[7].data&&r[7].data[0])||{tat_high:3,tat_medium:5,tat_low:7};
  DB.reqHier=((r[6]&&!r[6].error&&r[6].data)?r[6].data:[]).map(h=>({id:h.id,userId:h.user_id,work:h.work||'',chain:h.chain||[],updatedAt:ts(h.updated_at)}));
  // 114: change requests / suggestions / org settings — optional until the migration is run
  const opt=i=>(r[i]&&!r[i].error&&r[i].data)?r[i].data:[];
  DB.profReqs=opt(8).map(q=>({id:q.id,userId:q.user_id,field:q.field,oldValue:q.old_value||'',newValue:q.new_value||'',reason:q.reason||'',status:q.status,decidedName:q.decided_name||'',note:q.note||'',createdAt:ts(q.created_at)}));
  DB.hierSug=opt(9).map(g=>({id:g.id,personId:g.person_id,seniorId:g.senior_id,byUser:g.by_user,status:g.status,createdAt:ts(g.created_at)}));
  DB.org=opt(10)[0]||{hier_compulsory:false}; DB.orgReady=!!(r[10]&&!r[10].error); DB.aiReady=DB.orgReady&&typeof DB.org.ai_enabled==='boolean'; DB.numReady=!!(r[11]&&!r[11].error);
  DB.users=prof.map(p=>({id:p.id,name:p.name,email:p.email,empId:p.emp_id||'',role:p.role||'',phone:p.phone||'',photo:p.photo||'',location:p.location||'',handles:p.handles||'',hierFinal:!!p.hier_final,noSenior:!!p.no_senior,aiOn:!!p.ai_on,canRecord:!!p.can_record,joinedOn:p.joined_on||'',division:p.division||'',dept:p.dept||'',assistsId:p.assists_id||null,
    admin:p.is_admin,owner:!!p.is_owner,manager:p.is_manager,seeAll:p.see_all,gateman:!!p.gateman,gateOnly:!!p.gate_only,hrHead:!!p.hr_head,active:p.active,mustChange:!!p.must_change_password,pages:Array.isArray(p.pages)?p.pages:null,
    canCreateUsers:!!p.can_create_users,canManageUsers:!!p.can_manage_users,unit:p.unit||'',deptsVisible:Array.isArray(p.depts_visible)?p.depts_visible:[],garudaAccess:!!p.garuda_access,garudaStore:!!p.garuda_store,garudaSite:!!p.garuda_site,cngPo:!!p.cng_po,cngIndent:!!p.cng_indent,canReq:p.can_requisition!==false,garudaPages:Array.isArray(p.garuda_pages)?p.garuda_pages:null,reqAccounts:!!p.req_accounts,
    managerId:p.manager_id,managerConfirmed:p.manager_confirmed,pinDate:p.pin_date,
    stats:{lastLogin:ts(p.last_login),logins:p.logins||0,activeMs:Number(p.active_ms)||0,daily:{}}}));
  DB.templates=tpl.map(t=>({id:t.id,name:t.name,ownerId:t.owner_id,shared:t.shared,steps:t.steps||[],createdAt:ts(t.created_at)}));
  DB.departments=dept.map(d=>d.name);
  DB.units=unit.map(u=>u.name);
  DB.projects=proj.map(p=>p.name);
  STATIONS=st.map(s=>({code:s.code,name:s.name,state:s.state||''})); indexStations();
}
// The day-by-day usage history (up to 533 users × ~92 days) is only ever shown on the
// owner-only Usage / System overview pages — never on sign-in — so it is loaded lazily
// when one of those pages opens, not during login.
async function loadUsage(){
  if(DB._usageLoaded) return;
  if(!(ME&&(ME.admin||ME.seeAll||ME.owner))) return;
  const since=new Date(Date.now()-92*864e5).toISOString().slice(0,10);
  const {data:usage,error}=await SB.from('usage_daily').select('*').gte('day',since);
  if(error) return;
  const U={}; DB.users.forEach(u=>U[u.id]=u);
  (usage||[]).forEach(x=>{const u=U[x.user_id]; if(u) u.stats.daily[x.day]=Number(x.active_ms)||0});
  DB._usageLoaded=true;
}
function ensureUsage(){ if(DB._usageLoaded) return;
  loadUsage().then(()=>{ if((ROUTE.name==='usage'||ROUTE.name==='overview')&&!document.querySelector('.veil')) render(); }); }
async function loadLegacy(ids){
  // v132: a live change on one request re-fetches only that request (ids); a full load otherwise
  const scoped=Array.isArray(ids)&&ids.length>0&&ids.length<=8&&DB.requests.length>0;
  const q=(t,col,asc)=>{ let b=SB.from(t).select('*'); if(scoped) b=b.in('request_id',ids); return b.order(col,{ascending:asc!==false}); };
  // v171: the API returns at most 1,000 rows per request. A full load used to stop there, so a person who can see many files got
  // chains with steps missing — and a file that had just reached them was not on "Waiting on me" until they opened it. Now every page is read.
  const all=(t,col,asc)=>pageAll(t,col,asc).then(d=>({data:d}),e=>({error:e}));
  const r=await Promise.all(scoped?[
    SB.from('requests').select('*').in('id',ids).order('created_at',{ascending:false}),
    q('steps','position'), q('tasks','assigned_at'), q('files','created_at'), q('notes','created_at'),
    Promise.resolve({data:[]})
  ]:[
    all('requests','created_at',false), all('steps','position',true), all('tasks','assigned_at',true), all('files','created_at',true), all('notes','created_at',true),
    gateScopeOnly()?Promise.resolve({data:[]}):SB.from('audit').select('*').order('created_at',{ascending:false}).limit(500)   // v132: gate-only never shows the trail
  ]);
  const bad=r.find(x=>x.error); if(bad) throw bad.error;
  const [req,steps,tasks,files,notes,audit]=r.map(x=>x.data||[]);
  const R={};
  const built=req.map(x=>R[x.id]={id:x.id,ref:x.ref,type:x.type,requesterId:x.requester_id,status:x.status,
    current:x.current_step,amendId:x.amend_id||null,priority:x.priority||'',dueAt:x.due_at?ts(x.due_at):0,chainLocked:!!x.chain_locked,infoParked:!!x.info_parked,acctPending:!!x.acct_pending,acctUser:x.acct_user||null,acctUsers:(Array.isArray(x.acct_users)&&x.acct_users.length)?x.acct_users:(x.acct_user?[x.acct_user]:[]),infoStep:x.info_step,infoTo:x.info_to,infoTos:x.info_tos||[],infoReplies:x.info_replies||[],f:x.fields||{},createdAt:ts(x.created_at),closedAt:ts(x.closed_at),
    chain:[],files:[],notes:[]});
  const S={};
  steps.forEach(s=>{const r=R[s.request_id]; if(!r) return;
    const step=S[s.id]={id:s.id,userId:s.user_id,altUsers:Array.isArray(s.alt_users)?s.alt_users:[],kind:s.kind||'',status:s.status,remark:s.remark||'',condition:s.condition||'',
      systemApproved:!!s.system_approved,position:s.position,actedAt:ts(s.acted_at),isDetour:!!s.is_detour,
      erpDone:!!s.erp_done,erpDoneBy:s.erp_done_by,erpDoneAt:ts(s.erp_done_at),files:[],tasks:[]};
    r.chain[s.position]=step});
  const T={};
  tasks.forEach(t=>{const s=S[t.step_id]; if(!s) return;
    s.tasks.push(T[t.id]={id:t.id,userId:t.user_id,task:t.task,status:t.status,note:t.note||'',
      assignedAt:ts(t.assigned_at),closedAt:ts(t.closed_at),files:[]})});
  files.forEach(f=>{const rec={id:f.id,name:f.name,path:f.path,size:Number(f.size)||0,_tbl:'legacy',reqId:f.request_id};
    if(f.task_id&&T[f.task_id]) T[f.task_id].files.push(rec);
    else if(f.step_id&&S[f.step_id]) S[f.step_id].files.push(rec);
    else if(R[f.request_id]) R[f.request_id].files.push(rec)});
  notes.forEach(n=>{const r=R[n.request_id]; if(r) r.notes.push({id:n.id,userId:n.user_id,ts:ts(n.created_at),text:n.text})});
  if(scoped){ DB.requests=DB.requests.filter(x=>ids.indexOf(x.id)<0).concat(built).sort((a,b)=>b.createdAt-a.createdAt); }
  else { DB.requests=built; DB.audit=audit.map(a=>({id:a.id,ts:ts(a.created_at),reqId:a.request_id,ref:a.ref,actorId:a.actor_id,actorName:a.actor_name,action:a.action,detail:a.detail||''})); }
}
const mapPass=g=>({id:g.id,ref:g.ref,kind:g.kind,halfPart:g.half_part||'',employeeId:g.employee_id||'',name:g.emp_name||'',dept:g.dept||'',purpose:g.purpose||'',
    requesterId:g.requester_id,hodId:g.hod_id,hrId:g.hr_id,reqSelfie:g.requester_selfie,hodSelfie:g.hod_selfie,hrSelfie:g.hr_selfie,
    hodAt:ts(g.hod_at),hrAt:ts(g.hr_at),rejectBy:g.reject_by,rejectReason:g.reject_reason||'',rejectedAt:ts(g.rejected_at),
    gateBy:g.gate_by,outAt:ts(g.out_at),returnAt:ts(g.return_at),status:g.status,passDate:g.pass_date,createdAt:ts(g.created_at)});
const mapNotif=x=>({id:x.id,requestId:x.request_id,route:x.route||'',kind:x.kind,title:x.title,body:x.body||'',gif:x.gif||'',ts:ts(x.created_at),read:!!x.read_at});
async function loadGate(){
  // gate passes from the last 120 days (reports default to 30; selfies expire after 7)
  const since=new Date(Date.now()-120*864e5).toISOString();
  const {data,error}=await SB.from('gate_passes').select('*').gte('created_at',since).order('created_at',{ascending:false}).limit(3000);
  if(error) throw error;
  DB.passes=(data||[]).map(mapPass);
}
async function loadNotifs(){
  const {data,error}=await SB.from('notifications').select('*').order('created_at',{ascending:false}).limit(60);
  if(error) throw error;
  DB.notifs=(data||[]).map(mapNotif);
}
/* ALDS PO/WO flows: build the flow objects from their rows */
function buildFlows(freq,fsteps,factors,ffiles,faudit){
  const FR={};
  const list=freq.map(x=>FR[x.id]={id:x.id,ref:x.ref,head:x.head,division:x.division,department:x.department||(x.fields&&x.fields.department)||'ALDS',requesterId:x.requester_id,
    title:x.title||'',fields:x.fields||{},status:x.status,currentPos:x.current_pos,amendId:x.amend_id||null,createdAt:ts(x.created_at),closedAt:ts(x.closed_at),
    held:!!x.held,heldReason:x.held_reason||'',heldBy:x.held_by||null,heldAt:ts(x.held_at),   // 127: put on hold by the raiser
    paGate:!!x.pa_gate,paTerms:x.pa_terms||'',paType:x.pa_type||'',paCount:x.pa_count||0,   // 128: Payment Advice type and terms (files raised after 128)
    steps:[],audit:[]});
  const FS={};
  fsteps.forEach(s=>{const f=FR[s.request_id]; if(!f) return;
    f.steps[s.pos]=FS[s.id]={id:s.id,pos:s.pos,stage:s.stage,substep:s.substep,label:s.label,actorKind:s.actor_kind,
      teamKey:s.team_key,action:s.action,needsFile:s.needs_file,needsDatetime:s.needs_datetime,fieldsSpec:s.fields_spec||[],
      canReject:s.can_reject,rejectTo:s.reject_to,escalatable:s.escalatable,cmdDual:!!s.cmd_dual,cmdTarget:!!s.cmd_target,isDetour:!!s.is_detour,branch:s.branch||null,status:s.status,systemApproved:!!s.system_approved,actedBy:s.acted_by,actedAt:ts(s.acted_at),
      canHold:!!s.can_hold,onHold:!!s.on_hold,holdReason:s.hold_reason||'',holdBy:s.hold_by,
      erpDone:!!s.erp_done,erpDoneBy:s.erp_done_by,erpDoneAt:ts(s.erp_done_at),
      remark:s.remark||'',datetimeVal:ts(s.datetime_val),dataVal:s.data_val,
      infoRequested:!!s.info_requested,infoText:s.info_text||'',infoBy:s.info_by,infoTo:s.info_to,infoTos:s.info_tos||[],infoReplies:s.info_replies||[],infoAt:ts(s.info_at),infoReply:s.info_reply||'',infoReplyAt:ts(s.info_reply_at),
      actors:[],files:[]}});
  factors.forEach(a=>{const s=FS[a.step_id]; if(s) s.actors.push(a.user_id)});
  ffiles.forEach(f=>{const s=FS[f.step_id]; const rec={id:f.id,name:f.name,path:f.path,size:Number(f.size)||0,by:f.uploaded_by,station:f.station||'',photoDate:f.photo_date||'',_tbl:'flow',reqId:f.request_id};
    if(s) s.files.push(rec); else if(FR[f.request_id]) FR[f.request_id]._files=(FR[f.request_id]._files||[]).concat(rec)});
  faudit.forEach(a=>{const f=FR[a.request_id]; if(f) f.audit.push({ts:ts(a.created_at),actorName:a.actor_name,action:a.action,detail:a.detail||''})});
  list.forEach(f=>f.steps=f.steps.filter(Boolean));
  return list;
}
async function loadFlows(){
  // Flow sub-tables grow with every flow (steps × actors), so a single request
  // hits the API's 1000-row cap and newer flows come back with no actors — which
  // leaves their live step with no approver and no action button. Page through them.
  const [freq,fsteps,factors,ffiles,faudit]=await Promise.all([
    pageAll('flow_requests','created_at',false),
    pageAll('flow_steps','pos',true),
    pageAll('flow_step_actors','step_id',true,'user_id'),
    pageAll('flow_files','created_at',true),
    pageAll('flow_audit','created_at',false)
  ]);
  DB.flows=buildFlows(freq,fsteps,factors,ffiles,faudit);
}
/* re-fetch just these flows (a live change or your own action on one flow) and
   swap them into the list, instead of re-downloading every flow */
/* v132: after a sleep / reconnect, fetch only the flows that changed since the last load
   (anything with a newer audit row or created since), instead of every flow again */
async function loadFlowsChanged(){
  const since=new Date(Math.max(0,lastLoadAt-60000)).toISOString();
  const [a,b]=await Promise.all([
    SB.from('flow_audit').select('request_id').gte('created_at',since).limit(1000),
    SB.from('flow_requests').select('id').gte('created_at',since).limit(1000)
  ]);
  if(a.error||b.error) return loadFlows();
  const ids=[...new Set((a.data||[]).map(x=>x.request_id).concat((b.data||[]).map(x=>x.id)))];
  if(!ids.length) return;
  if(ids.length>40) return loadFlows();      // a lot changed: one full load is cheaper than many small ones
  for(let i=0;i<ids.length;i+=8) await loadFlowsSome(ids.slice(i,i+8));
}
async function loadFlowsSome(ids){
  const r=await Promise.all([
    SB.from('flow_requests').select('*').in('id',ids),
    SB.from('flow_steps').select('*').in('request_id',ids).order('pos'),
    SB.from('flow_files').select('*').in('request_id',ids).order('created_at'),
    SB.from('flow_audit').select('*').in('request_id',ids).order('created_at',{ascending:false})
  ]);
  const bad=r.find(x=>x.error); if(bad) throw bad.error;
  const [freq,fsteps,ffiles,faudit]=r.map(x=>x.data||[]);
  const stepIds=fsteps.map(s=>s.id); let factors=[];
  if(stepIds.length){ const {data,error}=await SB.from('flow_step_actors').select('*').in('step_id',stepIds); if(error) throw error; factors=data||[]; }
  const fresh=buildFlows(freq,fsteps,factors,ffiles,faudit);
  DB.flows=DB.flows.filter(f=>ids.indexOf(f.id)<0).concat(fresh).sort((a,b)=>b.createdAt-a.createdAt);
}
/* amendments (98): small table, RLS returns only what this person may see; tolerated before 98 runs */
const mapAmend=m=>({id:m.id,engine:m.engine,requestId:m.request_id,ref:m.ref||'',stepLabel:m.step_label||'',askedBy:m.asked_by,askedAt:ts(m.asked_at),
  targetId:m.target_id,reason:m.reason||'',status:m.status,oldFiles:m.old_files||[],newFiles:m.new_files||[],note:m.note||'',doneBy:m.done_by,doneAt:ts(m.done_at)});
async function loadAmends(){
  try{ const {data,error}=await SB.from('amendments').select('*').order('asked_at',{ascending:false}).limit(1000);
    if(!error) DB.amends=(data||[]).map(mapAmend); }catch(e){}
}
const amendsOf=(engine,id)=>(DB.amends||[]).filter(m=>m.engine===engine&&m.requestId===id);
const amendOpen=(engine,id)=>(DB.amends||[]).find(m=>m.engine===engine&&m.requestId===id&&m.status==='open')||null;
const myAmends=()=>(DB.amends||[]).filter(m=>m.status==='open'&&m.targetId===ME.id);
async function gpExpireSweep(){
  try{
    const cut=Date.now()-7*864e5, paths=[];
    DB.passes.forEach(g=>{ if(g.requesterId===ME.id&&g.createdAt<cut){ [g.reqSelfie,g.hodSelfie,g.hrSelfie].forEach(p=>{ if(p) paths.push(p) }) } });
    if(paths.length){ try{ await SB.storage.from('documents').remove(withThumbs(paths)) }catch(e){} }
  }catch(e){}
}
let reloadT=null, renderT=null, hiddenAt=0;
const pendingParts=new Set(), pendingFlowIds=new Set(), pendingLegacyIds=new Set(); let pendingFlowsAll=false, pendingLegacyAll=false;
async function reload(parts,flowIds,legacyIds){ try{ await load(parts,flowIds,legacyIds); render(); paintNav(); paintPin() }catch(e){ fail(e) } }   // paintNav also repaints the tab bar
/* live changes are batched (2 s) and fetched only for the slice they touched; while
   the app is in the background nothing is fetched — it catches up when it returns */
function reloadSoon(parts,scopedFlows,scopedLegacy){
  (parts&&parts.length?parts:DATA_PARTS).forEach(p=>pendingParts.add(p));
  if(pendingParts.has('flows')&&!scopedFlows) pendingFlowsAll=true;
  if(pendingParts.has('legacy')&&!scopedLegacy) pendingLegacyAll=true;
  if(document.hidden) return;
  clearTimeout(reloadT); reloadT=setTimeout(flushReload,2000);
}
function flushReload(){
  clearTimeout(reloadT);
  if(!ME||!pendingParts.size) return;
  if($('.veil')||$('#busy')||typingInView()){ reloadT=setTimeout(flushReload,3000); return; }   // don't redraw under an open dialog or while someone types; retry shortly
  const parts=[...pendingParts]; pendingParts.clear();
  const ids=(!pendingFlowsAll&&pendingFlowIds.size)?[...pendingFlowIds]:null;
  const lids=(!pendingLegacyAll&&pendingLegacyIds.size)?[...pendingLegacyIds]:null;
  pendingFlowIds.clear(); pendingFlowsAll=false; pendingLegacyIds.clear(); pendingLegacyAll=false;
  reload(parts,ids,lids);
}
/* v132: coming back after a sleep / reconnect — flows: only what changed; legacy/gate/notif: their normal (small) slices */
let catchUpT=null;
function catchUp(){
  if(!ME||document.hidden) return;
  clearTimeout(catchUpT);
  catchUpT=setTimeout(async()=>{ if($('.veil')||$('#busy')){ catchUp(); return; }
    try{ await Promise.all([load(['legacy','gate','notif','wtasks','meet','flows'],'changed'), loadFun()]); render(); paintNav(); paintPin(); }catch(e){ fail(e); } },500);
}
/* v137: someone is typing in a box on the page (e.g. searching a person) — a live redraw would wipe it */
const typingInView=()=>{ const a=document.activeElement, v=document.getElementById('view'); return !!(a&&v&&v.contains(a)&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.value); };
/* redraw without any download (a live event that carried its own data) */
function renderSoon(){
  if(document.hidden){ renderSoon._due=true; return; }
  clearTimeout(renderT);
  renderT=setTimeout(()=>{ if(!ME) return; if($('.veil')||typingInView()){ renderSoon(); return; } render(); paintNav(); paintPin(); },400);
}
/* live gate-pass change: the event already carries the row — apply it, no download */
function applyPassChange(p){
  try{
    if(p.eventType==='DELETE'){ const id=p.old&&p.old.id; if(!id) return reloadSoon(['gate']); DB.passes=DB.passes.filter(g=>g.id!==id); }
    else { const row=p.new; if(!row||!row.id||!row.status) return reloadSoon(['gate']);
      const g=mapPass(row), i=DB.passes.findIndex(x=>x.id===g.id);
      if(i>-1) DB.passes[i]=g; else DB.passes.unshift(g); }
    renderSoon();
  }catch(e){ reloadSoon(['gate']); }
}
/* live flow change: re-fetch only the flow it belongs to (a new flow, or anything
   we can't place, refreshes the whole flow list once) */
/* v132: a legacy change re-fetches only its request (a brand-new request, unknown here, still loads just itself) */
function legacyChanged(p,table){
  const row=(p.new&&Object.keys(p.new).length)?p.new:(p.old||{});
  const rid=table==='requests'?row.id:row.request_id;
  if(rid){ pendingLegacyIds.add(rid); reloadSoon(['legacy'],false,true); } else reloadSoon(['legacy']);
}
function flowChanged(p,table){
  const row=(p.new&&Object.keys(p.new).length)?p.new:(p.old||{});
  let fid=null;
  if(table==='flow_requests') fid=row.id||null;   // v132: a new flow loads just itself too
  else if(table==='flow_steps') fid=row.request_id||null;
  else if(table==='flow_step_actors'){ const x=row.step_id?flowFindStep(row.step_id):null; fid=x?x.f.id:null; }
  if(fid){ pendingFlowIds.add(fid); reloadSoon(['flows'],true); }
  else reloadSoon(['flows']);
}
const flowIdsOfStep=stepId=>{ const x=flowFindStep(stepId); return x?[x.f.id]:null; };

/* ---------- model helpers (read-only views over what was loaded) ---------- */
// v132: people are looked up through a map rebuilt only when DB.users is replaced (was a linear scan per call)
let _uSrc=null,_uMap=null; const _USTUB={name:'Unknown',role:'',email:'',id:'',dept:''};
const user=id=>{ if(_uSrc!==DB.users){ _uSrc=DB.users; _uMap=new Map(DB.users.map(u=>[u.id,u])); } return (id&&_uMap.get(id))||_USTUB; };
function holder(r){ if(r.status==='Approved'||r.status==='Rejected')return null;
  if(r.status==='Info Requested'){   // parked on an ask: it's with the tagged person (first not yet replied), else the requester
    const tg=infoTargets(r), pend=tg.filter(id=>!(r.infoReplies||[]).some(e=>(e.user_id||e.userId)===id));
    return tg.length?user((pend.length?pend:tg)[0]):user(r.requesterId); }
  if(r.type==='requisition'&&r.acctPending) return {id:'',name:'Accounts — '+acctNames(r),role:'Requisition accounts',dept:'',email:''};   // 100/102: the Accounts step
  const s=r.chain[r.current]; if(!s) return null;
  if(s.altUsers&&s.altUsers.length&&s.status==='pending') return {id:s.userId,name:[s.userId].concat(s.altUsers).map(id=>user(id).name).join(' / '),role:'either one signs',dept:'',email:''};
  return user(s.userId) }
const isMyTurn=r=>r.status==='In Progress'&&!r.amendId&&r.chain[r.current]&&(r.chain[r.current].userId===ME.id||(r.chain[r.current].altUsers||[]).indexOf(ME.id)>-1);   // frozen for an amendment = nobody's turn
// one reply per tagged person — did I already answer this ask?
const iReplied=repl=>Array.isArray(repl)&&repl.some(e=>(e.user_id||e.userId)===ME.id);
// the list of people a tag is directed at (supports old single-tag data)
const infoTargets=o=>(o&&o.infoTos&&o.infoTos.length)?o.infoTos:(o&&o.infoTo?[o.infoTo]:[]);
// the active tagged person = the first, in order, who has not yet replied (sequential tagging)
const legacyActiveTag=r=>{ const tg=infoTargets(r); if(!tg.length) return null; return tg.find(id=>!(r.infoReplies||[]).some(e=>(e.user_id||e.userId)===id))||null; };
const legacyTagged=r=>r&&r.status==='Info Requested'&&infoTargets(r).indexOf(ME.id)>-1;
// v132: the step that asked for more may be gone after a purge/rewind — never crash a whole page on it
const legacyAskerId=r=>((r&&r.chain&&r.chain[r.infoStep])||{}).userId||null;   // am I tagged on this (replied or not)
const needsMyInfo=r=>{ if(r.status!=='Info Requested') return false;
  const tg=infoTargets(r); return tg.length?(legacyActiveTag(r)===ME.id):(r.requesterId===ME.id); };
// the ordered "1. A ✓ → 2. B · now → 3. C → back to asker" chain, for a legacy request
function legacyTagChain(r){ const tg=infoTargets(r); if(tg.length<2) return '';
  const active=legacyActiveTag(r), rep=r.infoReplies||[], done=id=>rep.some(e=>(e.user_id||e.userId)===id);
  const chips=tg.map((id,i)=>{ const st=done(id)?'done':(id===active?'now':'next');
    return '<span class="tchain-chip tc-'+st+'">'+(i+1)+'. '+esc(user(id).name)+(st==='done'?' ✓':st==='now'?' · now':'')+'</span>'; });
  chips.push('<span class="tchain-chip tc-back">back to '+esc(user(legacyAskerId(r)).name)+'</span>');
  return '<div class="tchain" style="margin-top:7px">'+chips.join('<span class="tchain-arr">→</span>')+'</div>'; }
function legacyReplyThread(r){ const rep=r.infoReplies||[]; if(!rep.length) return '';
  return '<div class="cmt-thread" style="margin-top:8px">'+rep.map(e=>'<div class="cmt"><div class="cmt-h"><b>'+esc(e.name||user(e.user_id||e.userId).name)+'</b> <span class="hint">'+esc(e.at?fmtDT(ts(e.at)):'')+'</span></div><div class="cmt-b" style="white-space:pre-wrap">'+esc(e.text)+'</div></div>').join('')+'</div>'; }
const isManager=u=>!!(u&&(u.manager||u.admin||u.owner));
const teamOf=id=>DB.users.filter(u=>u.active&&u.managerId===id&&u.managerConfirmed);
const pendingTeam=id=>DB.users.filter(u=>u.active&&u.managerId===id&&!u.managerConfirmed);
const managers=()=>DB.users.filter(u=>u.active&&(u.manager||u.admin||u.owner));
const tasksOf=s=>(s&&s.tasks)||[];
const openTasks=s=>tasksOf(s).filter(t=>t.status==='open');
const stepBlocked=s=>openTasks(s).length>0;
const myOpenTask=r=>{ if(r.status!=='In Progress') return null; const s=r.chain[r.current]; if(!s) return null;
  const t=tasksOf(s).find(t=>t.userId===ME.id&&t.status==='open'); return t?{step:s,stepIndex:r.current,task:t}:null };
const myTasks=()=>DB.requests.filter(r=>myOpenTask(r));
const assignedIn=r=>r.chain.some(s=>tasksOf(s).some(t=>t.userId===ME.id));
const inChain=r=>r.requesterId===ME.id||r.chain.some(s=>s.userId===ME.id)||assignedIn(r);
const visible=()=>DB.requests.slice();          // the database already filtered to what this person may see
const myQueue=()=>DB.requests.filter(isMyTurn);
const myStuck=()=>DB.requests.filter(needsMyInfo);
// item 8 (legacy): requests I parked by asking someone — off my "Waiting on me", shown here until they reply
const legacyAwaiting=()=>DB.requests.filter(r=>r.status==='Info Requested'&&r.chain[r.infoStep]&&r.chain[r.infoStep].userId===ME.id&&!needsMyInfo(r));
function legacyAwaitingSection(){
  const list=legacyAwaiting(); if(!list.length) return '';
  return '<div class="card" style="margin-top:16px"><div class="row" style="padding:14px 18px;border-bottom:1px solid var(--line)"><h3>Awaiting reply — you asked someone</h3><span class="tag t-wait" style="margin-left:auto">'+list.length+'</span></div><table class="cards"><tbody>'+
    list.map(r=>{ const tg=infoTargets(r), pend=tg.filter(id=>!(r.infoReplies||[]).some(e=>(e.user_id||e.userId)===id)),
        who=tg.length?(pend.length?pend:tg).map(id=>user(id).name).join(', '):user(r.requesterId).name;
      return '<tr data-r="'+r.id+'" class="row-await"><td><b>'+esc(docTitle(r))+'</b><div class="hint">'+esc(typeLabel(r))+' · '+esc(r.ref)+'</div>'+
        '<div class="hint">Waiting on <b>'+esc(who)+'</b></div></td><td class="meta"><span class="tag t-wait">Awaiting reply</span></td></tr>'; }).join('')+
    '</tbody></table></div>';
}
const deptAt=(r,i)=>i<0?(user(r.requesterId).dept||''):(user(r.chain[i].userId).dept||'');
const docNo=r=>r.type==='requisition'?r.ref:((r.type==='indent'?r.f.indentNo:r.f.orderNo)||'—');
const typeLabel=r=>r.type==='requisition'?'Requisition':r.type==='indent'?'Indent':'Work order';
// v141: the ERP document's Remark ("ROV & BALL VALVE REQUIRED AT SITE …") is the file's name everywhere
const remarkClean=t=>String(t||'').replace(/\s+/g,' ').replace(/\s+,/g,',').replace(/,(?=\S)/g,', ').trim();
const remarkShort=(t,n)=>{ t=remarkClean(t); n=n||70; if(t.length<=n) return t; const c=t.slice(0,n); const i=c.lastIndexOf(' '); return (i>n*0.6?c.slice(0,i):c).replace(/[ ,.;:-]+$/,'')+'…'; };
const flowRemark=f=>remarkClean(f&&f.fields&&f.fields.remarks);
const docTitle=r=>(r.type!=='requisition'&&remarkClean(r.f.remarks))?remarkShort(r.f.remarks)+' · '+docNo(r):r.type==='requisition'?(reqShort(r)+(r.f.amount?' · '+money(r.f.amount):'')):r.type==='indent'
  ? docNo(r)+(r.f.category==='Project'?(r.f.projectName?' · '+r.f.projectName:''):(r.f.siteName?' · '+r.f.siteName:''))
  : docNo(r)+(r.f.vendorName?' · '+r.f.vendorName:'');
const pinOK=u=>!!(u&&u.pinDate===DAY());
/* Requisition (99): on for everyone unless the super admin switched it off */
const CAN_REQ=()=>!!(ME&&ME.canReq!==false);
const reqAll=()=>DB.requests.filter(r=>r.type==='requisition');
// 100: the Accounts step — the ticked team, else administrators (the server decides; this only shows it)
// 107: the requisition accounts team = the people ticked "Requisition accounts"; if nobody is ticked,
// the Accounts department (never the administrators while that department has people)
const acctTeam=()=>{ const byName=(a,b)=>a.name.localeCompare(b.name);
  let t=DB.users.filter(u=>u.reqAccounts&&u.active); if(t.length) return t.sort(byName);
  t=DB.users.filter(u=>u.active&&/^account/i.test(u.dept||'')); if(t.length) return t.sort(byName);
  return DB.users.filter(u=>(u.admin||u.owner)&&u.active).sort(byName); };
// the person the raiser chose — only while they are still in the team; otherwise "not chosen"
// 109: a slip names one or more accounts people (any active SETU user except the raiser); any one of them closes it
const acctList=r=>!r?[]:(r.acctUsers&&r.acctUsers.length?r.acctUsers:(r.acctUser?[r.acctUser]:[])).filter(id=>id!==r.requesterId).map(id=>DB.users.find(x=>x.id===id&&x.active)).filter(Boolean);
const acctChosen=r=>acctList(r)[0]||null;
/* the accounts-people picker: chosen people as chips (× to remove) + a search box over everyone in SETU
   (the ticked "Requisition accounts" people are offered as suggestions) */
function acctPickHTML(id,ids,raiserId){
  ids=(ids||[]).filter(Boolean);
  const chips=ids.map(uid=>{ const u=DB.users.find(x=>x.id===uid)||{name:'?'}; return '<div class="filerow" style="gap:8px;margin-top:4px"><div class="av sm">'+inits(u.name)+'</div><div style="flex:1;min-width:0"><b>'+esc(u.name)+'</b><div class="hint">'+esc([u.role,u.dept,u.empId].filter(Boolean).join(' · '))+'</div></div><button type="button" class="btn ghost sm" data-acrm="'+uid+'" style="color:var(--stop)" title="Remove">✕</button></div>'; }).join('');
  const sug=DB.users.filter(x=>x.reqAccounts&&x.active&&x.id!==raiserId&&ids.indexOf(x.id)<0).sort((a,b)=>a.name.localeCompare(b.name));
  return '<div id="'+id+'" class="acct-pick">'+chips+'<div class="acct-find" style="margin-top:6px"></div>'+
    (sug.length?'<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><span class="hint">Suggested:</span>'+sug.map(x=>'<button type="button" class="btn sm" data-acs="'+x.id+'">＋ '+esc(x.name)+'</button>').join('')+'</div>':'')+
    '<div class="hint" style="margin-top:4px">'+(ids.length?'Add more if you like — whoever of them closes it first closes it for all.':'Search and add one or more people.')+'</div></div>';
}
function wireAcctPick(box,raiserId,ids,onChange){
  if(!box) return; ids=(ids||[]).filter(Boolean);
  const add=uid=>{ if(uid&&uid!==raiserId&&ids.indexOf(uid)<0) onChange(ids.concat([uid])); };
  const f=$('.acct-find',box); if(f) personPicker(f,{placeholder:ids.length?'Add another person — name, employee ID or department':'Search any name, employee ID or department',exclude:()=>[raiserId].concat(ids),onPick:add});
  $$('[data-acs]',box).forEach(b=>b.onclick=()=>add(b.dataset.acs));
  $$('[data-acrm]',box).forEach(b=>b.onclick=()=>onChange(ids.filter(x=>x!==b.dataset.acrm)));
}
const acctFor=r=>acctList(r);   // who does the Accounts step of this requisition (109: the chosen people)
const acctNames=r=>{ const L=acctList(r); return L.length?L.map(u=>u.name).join(', '):'person not chosen yet'; };
const acctNeedsChoice=r=>!!(r&&r.type==='requisition'&&r.acctPending&&r.status==='In Progress'&&!acctList(r).length);
const CAN_ACCT=r=>!!(ME&&(ME.owner||acctFor(r).some(u=>u.id===ME.id)));
// 111: HO requisitions carry a priority and a TAT; past it they are "Overdue"
const REQ_PRI={urgent:['Urgent','t-bad'],high:['High','t-hold'],medium:['Medium','t-prog'],low:['Low','t-wait']};
const reqOverdue=r=>!!(r&&r.dueAt&&(r.status==='In Progress'||r.status==='Info Requested')&&Date.now()>r.dueAt);
const reqPriTags=r=>(r&&r.priority&&REQ_PRI[r.priority]?'<span class="tag '+REQ_PRI[r.priority][1]+'" style="font-size:11px">'+REQ_PRI[r.priority][0]+'</span>':'')+(reqOverdue(r)?' <span class="tag t-bad" style="font-size:11px;background:var(--stop);color:#fff;border-color:var(--stop)">Overdue</span>':'');
const isHOReq=r=>!!(r&&r.f&&String(r.f.unit||'').toUpperCase()==='HO');
const reqShort=r=>{ const t=String(r.f.purpose||r.f.title||'Requisition').replace(/\s+/g,' ').trim(); return t.length>60?t.slice(0,58)+'…':t; };
const reqWaiting=()=>reqAll().filter(r=>isMyTurn(r)||(r.acctPending&&r.status==='In Progress'&&acctList(r).some(u=>u.id===ME.id))||(acctNeedsChoice(r)&&r.requesterId===ME.id));
const reqInvolved=()=>reqAll().filter(r=>inChain(r));
const reqPageOn=()=>CAN_REQ()||reqInvolved().length>0||myAmends().some(m=>m.engine==='legacy');
const myTemplates=()=>DB.templates.filter(t=>t.ownerId===ME.id||t.shared);

/* ---------- gate pass ---------- */
const isGateman=u=>!!(u&&(u.gateman||u.admin||u.owner));
const gpMine=()=>DB.passes.filter(g=>g.requesterId===ME.id);
const gpMyNext=()=>gpMine().filter(g=>g.status==='pending_hod'||g.status==='pending_hr');   // my passes awaiting a signature I must collect
const gpSignedByMe=()=>DB.passes.filter(g=>(g.hodId===ME.id&&g.hodAt)||(g.hrId===ME.id&&g.hrAt));   // passes I approved as HOD or HR
const gpMyRole=g=>g.hodId===ME.id?'HOD':(g.hrId===ME.id?'HR':'');
const gpCanDelete=g=>g.requesterId===ME.id&&['pending_hod','pending_hr','pending_gate'].includes(g.status);   // requester may delete until the gate acts
/* roles for the gate console / reports */
const HR_HEAD=()=>!!(ME&&ME.hrHead&&!ME.admin&&!ME.owner);
const canSeeReports=()=>!!(ME&&(ME.owner||ME.admin||ME.gateman||ME.hrHead));
const gateViewer=()=>!!(ME&&(isGateman(ME)||ME.hrHead||ME.admin||ME.owner));   // may see every entry (gateman clears, HR head/owner view)
const gpClearedToday=()=>DB.passes.filter(g=>g.passDate===DAY()&&g.status==='closed');   // everything closed at the gate today (any gateman), so nothing disappears from the console
const gpAllToday=()=>DB.passes.filter(g=>g.passDate===DAY());
const gpAtGate=()=>isGateman(ME)?DB.passes.filter(g=>(g.status==='pending_gate'||g.status==='out')&&g.passDate===DAY()&&g.requesterId!==ME.id):[];   // a gateman clears others, never their own pass
const gpBadge=()=>gpMyNext().length+gpAtGate().length;
const GP_KINDS=[['early','Early going'],['halfday','Half day leave'],['official','Outpass']];
const gpKindNote=k=>k==='early'?('Early-going passes left this month: <b>'+Math.max(0,2-gpEarlyUsed())+' of 2</b>. The gateman signs you out — you are not returning.')
  :k==='halfday'?'Half day leave — the gateman signs you out; you are not expected back today.'
  :'Outpass — the gateman records your out-time and, when you return, the time back. Not capped.';
const gpHalfLabel=h=>h==='1st'?'1st half':h==='2nd'?'2nd half':'';
const gpKindLabel=g=>{const isObj=(typeof g!=='string');const k=isObj?g.kind:g;const m=GP_KINDS.find(x=>x[0]===k);let lbl=m?m[1]:k;
  if(isObj&&k==='halfday'&&g.halfPart) lbl+=' ('+gpHalfLabel(g.halfPart)+')'; return lbl;};
const gpEarlyUsed=()=>{const m=DAY().slice(0,7);return gpMine().filter(g=>g.kind==='early'&&g.status!=='rejected'&&String(g.passDate).slice(0,7)===m).length};
/* month counters shown on every pass: "3rd outpass this month" + the person's month totals.
   Declined passes never count. Computed from the passes loaded on this phone — complete for the
   requester (so exact at signing time, which happens on the requester's phone) and for everyone
   who sees all passes (owner, admin, HR head, gateman). */
const gpMonthKey=g=>String(g.passDate||'').slice(0,7)||new Date(g.createdAt).toISOString().slice(0,7);
const gpMonthPasses=(reqId,mk)=>DB.passes.filter(x=>x.requesterId===reqId&&x.status!=='rejected'&&gpMonthKey(x)===mk);
const ordinal=n=>{ const r=n%100; return n+((r>=11&&r<=13)?'th':(['th','st','nd','rd'][n%10]||'th')); };
const gpSeqOf=g=>{ if(g.status==='rejected') return 0; const same=gpMonthPasses(g.requesterId,gpMonthKey(g)).filter(x=>x.kind===g.kind).sort((a,b)=>(a.createdAt-b.createdAt)||String(a.id).localeCompare(String(b.id)));
  const i=same.findIndex(x=>x.id===g.id); return i<0?same.length+1:i+1; };
const gpMonthLine=(reqId,mk)=>{ const l=gpMonthPasses(reqId,mk), n=k=>l.filter(x=>x.kind===k).length;
  return 'Early going <b>'+n('early')+'</b>/2 · Half day <b>'+n('halfday')+'</b> · Outpass <b>'+n('official')+'</b>'; };
const gpMonthName=mk=>new Date(mk+'-01').toLocaleDateString('en-IN',{month:'long'});
const gpSeqChip=g=>g.status==='rejected'?'<span class="hint">declined — not counted</span>':'<b>'+ordinal(gpSeqOf(g))+'</b> '+esc(gpKindLabel(g.kind).toLowerCase())+' this month';
const GP_STATUS={pending_hod:['t-wait','With HOD'],pending_hr:['t-wait','With HR'],pending_gate:['t-prog','Cleared — show the gate'],out:['t-hold','Out'],closed:['t-ok','Closed'],rejected:['t-bad','Declined']};
const gpTag=g=>{const x=GP_STATUS[g.status]||['t-wait',g.status];return '<span class="tag '+x[0]+'">'+x[1]+'</span>'};

/* ---------- org structure: departments, their divisions, and the ALDS auto-hierarchies ---------- */
const DEPT_DIV={
  'ALDS':['O&M','Project','Retail','Transport'],
  'PCD':['Project','Operation','Purchase'],
  'HO':['HO','Admin expense','Admin','IT'],   // 111: the HO kinds — each is a fixed flow
  'CNG':['Logistics','Operations','Maintenance','Project','Electrical']   // 142: the CNG sub-divisions — each has its own GRN approvers
};
const CNG_SUBS=DEPT_DIV.CNG;
const DEPTS=Object.keys(DEPT_DIV);
/* the data-wall departments (home "unit"): from the units table, falling back to
   the built-in list before the table has loaded. ALDS is always first. */
const WALL_DEPTS=()=>{const t=(DB.units&&DB.units.length?DB.units.slice():DEPTS.slice());
  if(t.indexOf('ALDS')<0) t.unshift('ALDS'); return t.sort((a,b)=>a==='ALDS'?-1:b==='ALDS'?1:a.localeCompare(b));};
/* optional sub-categories under the indent Category. Leave a category's list
   empty and no sub-category dropdown shows. Add more here any time. */
const SUBCATEGORIES={
  'O&M':['Marketing & Branding','Automation'],
  'Project':[]
};
/* the approver chain (after the requester) for an ALDS indent/work order, keyed by who raises it */
const ORG_HIERARCHY={
  'manish kamdi':['Sanjay Palod','Chetan Bhoskar','Jatin Vora','Hardik','Jai Singhal','Jinesh Khara','Chetan Bhoskar','Jatin Vora','Jai Singhal','Prachi Khara','Manish Kamdi','Sanjay Palod','Jai Singhal'],
  'minakshi vyas':['Rakesh Sharma','Chetan Bhoskar','Jatin Vora','Hardik','Jai Singhal','Jinesh Khara','Chetan Bhoskar','Jatin Vora','Jai Singhal','Prachi Khara','Minakshi Vyas','Rakesh Sharma','Jai Singhal']
};
function findUserByName(name){
  const n=String(name||'').trim().toLowerCase(); if(!n) return null;
  let u=DB.users.find(x=>x.active&&x.name.trim().toLowerCase()===n);
  if(u) return u;
  const toks=n.split(/\s+/);
  return DB.users.find(x=>{const xn=x.name.trim().toLowerCase();return x.active&&toks.every(t=>xn.includes(t))})||null;
}

/* ---------- usage ---------- */
const statsOf=u=>u.stats||(u.stats={lastLogin:null,logins:0,activeMs:0,daily:{}});
const dayKey=off=>{const d=new Date(Date.now()-off*864e5);return d.toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'})};
const spanMs=(u,days)=>{const st=statsOf(u);let t=0;for(let i=0;i<days;i++)t+=st.daily[dayKey(i)]||0;return t};
const monthMs=u=>{const st=statsOf(u),pre=DAY().slice(0,7);let t=0;Object.keys(st.daily).forEach(k=>{if(k.indexOf(pre)===0)t+=st.daily[k]});return t};
const hms=ms=>{ms=Math.max(0,Math.round((ms||0)/1000));const h=Math.floor(ms/3600),m=Math.floor(ms%3600/60),x=ms%60;
  return String(h).padStart(2,'0')+'h '+String(m).padStart(2,'0')+'m '+String(x).padStart(2,'0')+'s'};
const activeToday=u=>(statsOf(u).daily[DAY()]||0)>0;
function workOf(u){ let raised=0,acted=0,tasks=0;
  DB.requests.forEach(r=>{ if(r.requesterId===u.id) raised++;
    r.chain.forEach(st=>{ if(st.userId===u.id&&st.actedAt&&st.status!=='pending'&&st.status!=='waiting') acted++;
      tasksOf(st).forEach(t=>{if(t.userId===u.id&&t.status!=='open')tasks++}) }) });
  return {raised,acted,tasks} }
const BEAT=30000;
setInterval(()=>{ if(ME&&document.visibilityState==='visible'&&navigator.onLine) SB.rpc('heartbeat',{p_ms:BEAT}) },BEAT);

/* ============================================================
   PDF reading — identical to the prototype, verified on both ERP documents
   ============================================================ */
if(window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc='./pdf.worker.min.js';
function groupLines(items){
  const sorted=items.slice().sort((a,b)=>a.y-b.y||a.x-b.x);
  const lines=[]; let cur=null;
  for(const it of sorted){
    if(!cur||Math.abs(it.y-cur.y)>3.5){ cur={y:it.y,items:[it]}; lines.push(cur) } else cur.items.push(it);
  }
  lines.forEach(l=>{ l.items.sort((a,b)=>a.x-b.x); l.text=l.items.map(i=>i.str).join(' ').replace(/\s+/g,' ').trim() });
  return lines.filter(l=>l.text);
}
const findLine=(lines,re)=>lines.find(l=>re.test(l.text));
function grab(lines,re,g){const l=findLine(lines,re);if(!l)return '';const m=l.text.match(re);return m?String(m[g||1]||'').trim():''}
function grabUntilGap(lines,lineRe,labelRe){
  const l=findLine(lines,lineRe); if(!l) return '';
  const its=l.items; let start=-1;
  for(let i=0;i<its.length;i++){ if(labelRe.test(String(its[i].str).trim())) start=i }
  if(start<0) return '';
  const out=[]; let prevEnd=null;
  for(let i=start+1;i<its.length;i++){
    const it=its[i], s=String(it.str).trim();
    if(!s) continue;
    if(s===':'){prevEnd=it.x+(it.w||0);continue}
    if(prevEnd!==null && it.x-prevEnd>26) break;
    if(/^[\d.,]+$/.test(s)&&out.length) break;
    if(/^Total\b/i.test(s)) break;
    out.push(s.replace(/^:\s*/,'')); prevEnd=it.x+(it.w||0);
  }
  return out.join(' ').replace(/\s+/g,' ').trim();
}
async function readPdf(blob){
  const pdf=await pdfjsLib.getDocument({data:await blob.arrayBuffer(),isEvalSupported:false}).promise;
  const page=await pdf.getPage(1), vp=page.getViewport({scale:1}), tc=await page.getTextContent();
  const items=tc.items.filter(i=>i.str&&i.str.trim()).map(i=>({str:i.str,x:i.transform[4],y:vp.height-i.transform[5],w:i.width||0}));
  const split=vp.width*0.49;
  return {all:groupLines(items),left:groupLines(items.filter(i=>i.x<split)),right:groupLines(items.filter(i=>i.x>=split)),width:vp.width};
}
const cutRight=s=>String(s||'').split(/\s+(?:Approved\s*Date|Indent\s*Date|Indent\s*No|Created\s*Date|Order\s*No|Amend\s*No|Party\s*Ref|Stock\s*Type|Delivery\s*Address)\b/i)[0].replace(/[,\s]+$/,'').trim();
function resolveSite(raw){
  if(!raw) return null;
  const code=(String(raw).match(/\(([A-Za-z]{2}\d{3})\)/)||[])[1];
  if(code&&byCode.has(code.toUpperCase())){const s=byCode.get(code.toUpperCase());return {code:s.code,name:s.name,state:s.state,how:'code',conf:'hi'}}
  const bare=String(raw).replace(/^\s*ALDS\s+STATION\s*-\s*/i,'').replace(/\s*\([^)]*\)\s*/g,'').replace(/[,\s]+$/,'').trim();
  const exact=byName.get(bare.toLowerCase());
  if(exact) return {code:exact.code,name:exact.name,state:exact.state,how:'name',conf:'hi'};
  const near=STATIONS.filter(x=>x.name.toLowerCase().includes(bare.toLowerCase())||bare.toLowerCase().includes(x.name.toLowerCase()));
  if(near.length===1) return {code:near[0].code,name:near[0].name,state:near[0].state,how:'near',conf:'mid'};
  return {code:'',name:bare,state:'',how:near.length>1?'ambiguous':'unmatched',conf:'mid'};
}
/* map an ERP division label to the SETU Department/Division taxonomy */
function detectOrg(out,conf,dept,rawDiv){
  const list=DEPT_DIV[dept]||[]; const key=String(rawDiv||'').toLowerCase().replace(/\s+/g,' ').trim();
  const alias={'o&m':'O&M','onm':'O&M','o and m':'O&M','retail':'Retail','project':'Project','transport':'Transport','operation':'Operations','electric':'Electrical'};
  let div=list.find(x=>x.toLowerCase()===key)||alias[key]||list.find(x=>key.indexOf(x.toLowerCase())>-1);
  if(div&&list.indexOf(div)>-1){ out.department=dept; out.division=div; conf.department='hi'; conf.division='hi'; }
}
function parseIndent(doc){
  const L=doc.all, out={}, conf={};
  const no=grab(L,/Indent\s*No\.?\s*:?\s*([A-Z0-9][A-Z0-9\-\/]{3,})/i); if(no){out.indentNo=no;conf.indentNo='hi'}
  const dt=grab(L,/Indent\s*Date\s*:?\s*(\d{2}-\d{2}-\d{4})/i); if(dt){out.indentDate=toISO(dt);conf.indentDate='hi'}
  // the ERP preparation stamp — date AND time (e.g. "Created Date : 05-JUN-2026 04:29 PM")
  const cr=grab(L,/Created\s*Date\s*:?\s*(\d{1,2}-[A-Za-z]{3}-\d{4}\s+\d{1,2}:\d{2}\s*[AP]\.?M\.?)/i);
  if(cr){out.erpCreated=cr.replace(/\s+/g,' ').replace(/\.?M\.?$/i,'M').toUpperCase();conf.erpCreated='hi'}
  // Department / Division off the ERP "Division : ALDS - <X> Division" line
  const dv=grab(L,/Division\s*:?\s*ALDS\s*-\s*([A-Za-z&/ ]+?)\s+Division/i);
  if(dv){ detectOrg(out,conf,'ALDS',dv.trim()); }
  let rm=grabUntilGap(L,/^\s*Remark\s*:/i,/^Remark$/i);
  if(!rm){const rl=findLine(L,/^\s*Remark\s*:/i); if(rl){const m=rl.text.match(/Remark\s*:\s*(.+?)(?=\s+[\d][\d.,]*\s|\s+Total\b|$)/i); if(m) rm=m[1].trim()}}
  if(rm){out.remarks=rm;conf.remarks='hi'}
  const cat=grab(L,/INDENT\s*-\s*ALDS\s+(O&M|Project)/i); if(cat) out.category=/project/i.test(cat)?'Project':'O&M';
  const cp=cutRight(grab(L,/Cost\/Project\s*:?\s*(.+)$/i));
  if(cp){ const site=resolveSite(cp); out._siteRaw=cp;
    if(site){out.siteCode=site.code;out.siteName=site.name;out.siteState=site.state;conf.site=site.conf;out._siteHow=site.how}
    if(!out.category) out.category=/ALDS\s+STATION/i.test(cp)?'O&M':'Project';
    if(out.category==='Project') out.projectName=cp.replace(/^\s*ALDS\s*/i,'ALDS ').trim() }
  return {fields:out,conf};
}
function parseWorkOrder(doc){
  const R=doc.right, Lt=doc.left, A=doc.all, out={}, conf={};
  const no=grab(R.concat(A),/Order\s*No\.?\s*:?\s*([A-Z0-9][A-Z0-9\-\/]{3,})/i); if(no){out.orderNo=no;conf.orderNo='hi'}
  const ordLine=findLine(R,/Order\s*No\.?/i)||findLine(A,/Order\s*No\.?/i);
  if(ordLine){const d=(ordLine.text.match(/Date\s*:?\s*(\d{2}-\d{2}-\d{4})/i)||[])[1]; if(d){out.woDate=toISO(d);conf.woDate='hi'}}
  const wcr=grab(A,/Created\s*Date\s*:?\s*(\d{1,2}-[A-Za-z]{3}-\d{4}\s+\d{1,2}:\d{2}\s*[AP]\.?M\.?)/i);
  if(wcr){out.erpCreated=wcr.replace(/\s+/g,' ').replace(/\.?M\.?$/i,'M').toUpperCase();conf.erpCreated='hi'}
  const wdv=grab(A,/Division\s*:?\s*ALDS\s*-\s*([A-Za-z&/ ]+?)\s+Division/i);
  if(wdv){ detectOrg(out,conf,'ALDS',wdv.trim()); }
  const fp=cutRight(grab(R.concat(A),/File\/Project\s*:?\s*(.+)$/i));
  if(fp){ out._siteRaw=fp; const site=resolveSite(fp);
    if(site){out.siteCode=site.code;out.siteName=site.name;out.siteState=site.state;conf.site=site.conf;out._siteHow=site.how} }
  const tl=A.find(l=>/^Total\s*:/.test(l.text));
  if(tl){const n=numOf(tl.text.replace(/^Total\s*:?/i,''));if(n!==''){out.amountPre=n;conf.amountPre='hi'}}
  for(const l of A){const m=l.text.match(/Total\s*Order\s*Value\s+([\d,]+\.\d{2})/i); if(m){out.amountPost=numOf(m[1]);conf.amountPost='hi';break}}
  const iSup=Lt.findIndex(l=>/Details\s+of\s+Supplier/i.test(l.text)), iBill=Lt.findIndex(l=>/Billing\s+To\s+Address/i.test(l.text));
  if(iSup>-1){
    const end=iBill>iSup?iBill:Lt.length, blk=Lt.slice(iSup+1,end), addr=[];
    for(const l of blk){ if(/^(State Name|GSTIN|PAN No|Contact Detail)/i.test(l.text)) break; addr.push(l.text) }
    if(addr.length){ out.vendorName=addr[0]; conf.vendorName='hi'; if(addr.length>1){out.vendorAddress=tidy(addr.slice(1).join(' '));conf.vendorAddress='hi'} }
    const bt=blk.map(l=>l.text).join('\n');
    const st=(bt.match(/State\s*Name\s*:?\s*([A-Za-z ]+?)\s*(?:State\s*Code|$)/im)||[])[1]; if(st&&st.trim()){out.vendorState=st.trim();conf.vendorState='hi'}
    const sc=(bt.match(/State\s*Code\s*:?\s*(\d+)/i)||[])[1]; if(sc){out.vendorStateCode=sc;conf.vendorStateCode='hi'}
    const g=(bt.match(/\b(\d{2}[A-Z]{5}\d{4}[A-Z][0-9A-Z]Z[0-9A-Z])\b/)||[])[1]; if(g){out.vendorGstin=g;conf.vendorGstin='hi'}
    const p=(bt.match(/PAN\s*No\.?\s*:?\s*([A-Z]{5}\d{4}[A-Z])/i)||[])[1]; if(p){out.vendorPan=p;conf.vendorPan='hi'}
    const c=(bt.match(/Contact\s*Detail\s*:?\s*(.+)/i)||[])[1]; if(c&&c.trim()){out.vendorContact=tidy(c);conf.vendorContact='hi'}
  }
  if(iBill>-1){ const blk=Lt.slice(iBill+1), addr=[];
    for(const l of blk){ if(/^(State Name|GSTIN|PAN No|Contact Detail|Sr\.?$|Description of Goods)/i.test(l.text)) break; addr.push(l.text) }
    if(addr.length){out.billingAddress=tidy(addr.join(' '));conf.billingAddress='hi'} }
  return {fields:out,conf};
}
async function parseDocument(blob,expect){
  const doc=await readPdf(blob), head=doc.all.slice(0,14).map(l=>l.text).join(' ');
  const type=/WORK\s*ORDER/i.test(head)?'workorder':(/\bINDENT\b/i.test(head)?'indent':expect);
  const res=type==='workorder'?parseWorkOrder(doc):parseIndent(doc); res.detected=type; return res;
}
/* read every page's lines (PO/GRN tables can run past page 1) */
async function readPdfAll(blob){
  const pdf=await pdfjsLib.getDocument({data:await blob.arrayBuffer(),isEvalSupported:false}).promise;
  let all=[]; const n=Math.min(pdf.numPages,12);
  for(let p=1;p<=n;p++){ const page=await pdf.getPage(p), vp=page.getViewport({scale:1}), tc=await page.getTextContent();
    const items=tc.items.filter(i=>i.str&&i.str.trim()).map(i=>({str:i.str,x:i.transform[4],y:vp.height-i.transform[5],w:i.width||0}));
    all=all.concat(groupLines(items)); }
  return {all};
}
/* CNG Purchase Order — best-effort pre-fill (user reviews). The PO carries NO ERP
   code, so each line's description is pre-filled and the preparer picks the master item. */
async function parseCngPO(blob){
  const {all:L}=await readPdfAll(blob), out={po_no:'',po_date:'',vendor:'',site:'',expected_date:'',lines:[]};
  const no=grab(L,/Order\s*No\.?\s*:?\s*([A-Z0-9][A-Z0-9\-\/]{3,})/i); if(no) out.po_no=no;
  const ordLine=findLine(L,/Order\s*No\.?/i); if(ordLine){ const d=(ordLine.text.match(/Date\s*:?\s*(\d{2}-\d{2}-\d{4})/i)||[])[1]; if(d) out.po_date=toISO(d); }
  const iSup=L.findIndex(l=>/Details\s+of\s+Supplier/i.test(l.text));
  if(iSup>-1){ for(let k=iSup+1;k<Math.min(iSup+4,L.length);k++){ const t=cutRight((L[k].text||'').trim()); if(t&&!/^(State|GSTIN|PAN|Contact|Billing)/i.test(t)){ out.vendor=t; break; } } }
  const fp=grab(L,/File\/Project\s*:?\s*(.+)$/i)||'';
  out.site=((fp.match(/\b(\d{3,4})\b/)||[])[1])||(grab(L,/CNG\s*SITE\s*[:#]?\s*(\d{3,4})/i)||'');
  // line rows: "<sr> <description> <qty>.000 <UNIT> <rate> <amount> ..." — a long description carries on
  // in the line(s) right below (e.g. "ACTUATOR SINGLE ACTIVE TYPE" + "1/2\" INCH"), until Remark / HSN / Department
  const rowRe=/^\s*(\d{1,3})\s+(.+?)\s+([\d,]+\.\d{2,3})\s+([A-Za-z]{2,4})\s+([\d,]+\.\d{2})/,
        stopRe=/^\s*(Remark|HSN|SAC|Department|MAKE|Total|Sr\.?\b|No\.|Terms|Note|Amount|Grand|Sub|Details|Confidence|Building)/i;
  for(let i=0;i<L.length;i++){ const m=(L[i].text||'').match(rowRe); if(!m) continue;
    const qty=parseFloat(m[3].replace(/,/g,'')), unit=m[4].toUpperCase(), rate=m[5].replace(/,/g,''); let desc=m[2].replace(/\s+/g,' ').trim();
    for(let k=i+1;k<Math.min(i+4,L.length);k++){ const t=(L[k].text||'').trim(); if(!t||stopRe.test(t)||rowRe.test(t)||/^[\d,.\s]+$/.test(t)) break;
      const more=t.replace(/(\s+[\d,]+\.\d{2})+\s*$/,'').trim(); if(!more||more.length>60) break; desc+=' '+more; }
    if(qty>0 && /^(NOS|SET|PCS|KG|MTR|LTR|UNIT|NO|EA)$/i.test(unit) && desc.length>1) out.lines.push({desc:desc,qty:qty,unit:unit,rate:rate}); }
  return out;
}
/* CNG GRN — the GRN PDF DOES carry the ERP code in-line, e.g. "BATTERY 12V 100AH(S01051644)",
   and names the PO it fulfils (Order No). Best-effort pre-fill; user reviews take-now per line. */
async function parseCngGRN(blob){
  const {all:L}=await readPdfAll(blob), out={grn_no:'',grn_date:'',po_no:'',invoice_no:'',invoice_date:'',vendor:'',lines:[]};
  out.grn_no=grab(L,/GRN\s*NO\.?\s*:?\s*([A-Z0-9][A-Z0-9\-\/]{3,})/i)||'';
  const gd=grab(L,/GRN\s*Date\s*:?\s*(\d{2}-\d{2}-\d{4})/i); if(gd) out.grn_date=toISO(gd);
  out.po_no=grab(L,/Order\s*No\.?\s*:?\s*([A-Z0-9][A-Z0-9\-\/]{3,})/i)||'';
  out.invoice_no=grab(L,/Party\s*Bill\s*No\.?\s*:?\s*(\S+)/i)||'';
  const idt=grab(L,/Party\s*Bill\s*Dt\.?\s*:?\s*(\d{2}-\d{2}-\d{4})/i); if(idt) out.invoice_date=toISO(idt);
  // each item line carries the ERP code in parentheses + a received quantity
  for(const l of L){ const m=(l.text||'').match(/(.+?)\(([A-Z]\d{4,})\)\s+(?:[A-Za-z]{2,4}\s+)?([\d,]+\.\d{1,3})/);
    if(m){ const code=m[2].toUpperCase(), qty=parseFloat(m[3].replace(/,/g,'')), desc=m[1].replace(/^\s*\d{1,3}\s+/,'').replace(/\s+/g,' ').trim();
      if(qty>0) out.lines.push({code:code,desc:desc,qty:qty}); } }
  return out;
}

/* ============================================================
   Files: uploaded straight into the person's own folder in the
   private bucket, then referenced by path when the request is made
   ============================================================ */
const extOf=n=>(String(n).split('.').pop()||'').toLowerCase();
const IMG_EXT=['jpg','jpeg','png','webp','heic','heif'], DOC_EXT=['pdf','xlsx','xls','csv','docx','doc'];
const kindOf=n=>{const e=extOf(n);return e==='pdf'?'pdf':(['xlsx','xls','csv'].includes(e)?'xls':(['docx','doc'].includes(e)?'doc':(IMG_EXT.includes(e)?'img':'oth')))};
const MAXMB=50;                       // a PDF, Excel or Word file, as uploaded (v168 / 141: was 12)
const PARSE_MAXMB=20;                 // bigger than this the browser does not try to read the document's fields
const IMG_EDGE=1600, IMG_QUALITY=0.72; // photos are shrunk to this before they leave the phone
const SUPPORT_MAX=10;                  // supporting files per request
const MIME={pdf:'application/pdf',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',xls:'application/vnd.ms-excel',
  csv:'text/csv',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',doc:'application/msword',
  jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp'};
const kb=b=>b>=1048576?(b/1048576).toFixed(1)+' MB':(b/1024).toFixed(0)+' KB';

/* A phone photo is 3–8 MB; nobody needs that to read an invoice. Shrunk to
   1600px on the long edge and re-encoded as JPEG it is usually 150–400 KB —
   an order of magnitude less storage, and it uploads in a second on mobile data. */
async function compressImage(file){
  let bmp;
  try{ bmp=await createImageBitmap(file,{imageOrientation:'from-image'}) }
  catch(e1){ try{ bmp=await createImageBitmap(file) }
  catch(e){ throw new Error(file.name+' could not be read as an image. If it is an iPhone HEIC photo, change the camera setting to "Most compatible" or send it as JPEG.') } }
  const scale=Math.min(1,IMG_EDGE/Math.max(bmp.width,bmp.height));
  const c=document.createElement('canvas'); c.width=Math.round(bmp.width*scale); c.height=Math.round(bmp.height*scale);
  c.getContext('2d').drawImage(bmp,0,0,c.width,c.height); bmp.close&&bmp.close();
  const blob=await new Promise(res=>c.toBlob(res,'image/jpeg',IMG_QUALITY));
  if(!blob||blob.size>=file.size) return file;      // already small: keep the original untouched
  return new File([blob],file.name.replace(/\.[^.]+$/,'')+'.jpg',{type:'image/jpeg'});
}
async function uploadFile(file,kind){
  const original=file.size;
  if(kindOf(file.name)==='img') file=await compressImage(file);
  const safe=file.name.replace(/[^\w.\-]+/g,'_').slice(-80);
  const path=ME.id+'/'+uid()+'-'+safe;
  const {error}=await SB.storage.from('documents').upload(path,file,{contentType:MIME[extOf(file.name)]||file.type,upsert:false});
  if(error){ if(/exceeded the maximum allowed size|too large|413|payload/i.test((error.message||'')+' '+(error.statusCode||'')+' '+(error.error||''))) throw new Error('This file is too large for the storage. A file can be up to '+MAXMB+' MB.');
    if(/row-level security|policy/i.test(error.message||'')) throw new Error('The file could not be added. You may have reached today’s limit of files — try again tomorrow, or tell the super admin.'); throw error; }
  // v132: photos get a ~240px list thumbnail in the background (lists never download the full photo)
  if(kindOf(file.name)==='img'&&/\.jpg$/i.test(path)) (async()=>{ try{ const tb=await downscaleToJpeg(file,240,0.7); if(tb) await SB.storage.from('documents').upload(thumbOf(path),tb,{contentType:'image/jpeg',upsert:false}); }catch(e){} })();
  return {id:uid(),name:file.name,path,size:file.size,kind:kind||'primary',original};
}
async function fetchFile(f){
  const {data,error}=await SB.storage.from('documents').download(f.path);
  if(error) throw error; return data;
}
function uploader(mount,list,opts){
  opts=opts||{};
  const support=opts.mode==='support';
  const allowed=support?DOC_EXT.concat(IMG_EXT):DOC_EXT;
  const accept=support?'.pdf,.xlsx,.xls,.csv,.docx,.doc,image/*':'.pdf,.xlsx,.xls,.csv,.docx,.doc';
  const paint=()=>{
    const total=list.reduce((t,f)=>t+f.size,0);
    mount.innerHTML='<div class="drop" tabindex="0" role="button">'+(opts.label||(support?'Add quotations, photos, Excel or Word — several at once is fine':'Attach the ERP document — PDF, Excel or Word'))+'</div>'+
      '<input type="file" class="hide" '+(opts.single?'':'multiple ')+'accept="'+accept+'"'+(opts.camera?' capture="environment"':'')+'>'+
      '<div class="filelist">'+list.map(f=>'<div class="filerow"><span class="ft '+kindOf(f.name)+'">'+esc(kindOf(f.name)==='img'?'IMG':extOf(f.name).slice(0,4).toUpperCase())+'</span>'+
        '<div style="min-width:0;flex:1"><div style="font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(f.name)+'</div>'+
        '<div class="hint">'+kb(f.size)+(f.original&&f.original>f.size*1.5?' · shrunk from '+kb(f.original):'')+' · uploaded</div></div>'+
        '<button class="btn sm" data-v="'+f.id+'">View</button><button class="btn sm" data-rm="'+f.id+'">Remove</button></div>').join('')+'</div>'+
      (!opts.single&&list.length&&(!support||list.length<SUPPORT_MAX)?'<button type="button" class="btn sm" data-more style="margin-top:8px">＋ Add another file</button>':'')+
      (support&&list.length?'<div class="hint" style="margin-top:6px">'+list.length+' of '+SUPPORT_MAX+' files · '+kb(total)+' in total'+(list.length<SUPPORT_MAX?' · you can add more':'')+'</div>':'');
    const inp=$('input',mount), drop=$('.drop',mount);
    drop.onclick=()=>inp.click(); { const mb=$('[data-more]',mount); if(mb) mb.onclick=()=>inp.click(); }
    drop.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inp.click()}};
    inp.onchange=async e=>{
      const fs=Array.from(e.target.files||[]); inp.value='';
      const big=fs.some(f=>f.size>8*1048576);
      drop.classList.add('busy'); drop.innerHTML='<span class="spin"></span> Uploading…'+(big?' a large file can take a minute — keep this page open':'');
      for(const file of fs){
        const ext=extOf(file.name), isImg=IMG_EXT.includes(ext)||/^image\//.test(file.type);
        if(!allowed.includes(ext)&&!(support&&isImg)){toast(file.name+(support?' is not a photo, PDF, Excel or Word file.':' is not a PDF, Excel or Word file.'),'bad');continue}
        if(!isImg&&file.size>MAXMB*1048576){toast(file.name+' is '+(file.size/1048576).toFixed(0)+' MB. A file can be up to '+MAXMB+' MB.','bad');continue}
        if(support&&list.length>=SUPPORT_MAX){toast('Limit is '+SUPPORT_MAX+' supporting files per request.','bad');break}
        if(opts.single&&list.length>=1){toast('One ERP document per request. Anything else goes under supporting documents.','bad');break}
        try{ const rec=await uploadFile(file,support?'support':'primary'); rec._blob=file; list.push(rec);
          if(opts.onFile){ if(file.size>PARSE_MAXMB*1048576) toast('That is a large file, so its details are not read automatically. Please fill them in by hand.','ok'); else await opts.onFile(file,rec); } }
        catch(err){ fail(err) }
      }
      drop.classList.remove('busy'); paint(); if(opts.onChange)opts.onChange(list);
    };
    $$('[data-v]',mount).forEach(b=>b.onclick=()=>openViewer(list.find(x=>x.id===b.dataset.v)));
    $$('[data-rm]',mount).forEach(b=>b.onclick=()=>{const i=list.findIndex(x=>x.id===b.dataset.rm);if(i>-1)list.splice(i,1);paint();if(opts.onChange)opts.onChange(list)});
  };
  paint();
}
const filesPayload=list=>list.map(f=>({name:f.name,path:f.path,size:f.size,kind:f.kind||'primary'}));
function fileRow(f){
  const img=kindOf(f.name)==='img';
  return '<div class="filerow">'+(img?'<span class="ft img thumb" data-thumb="'+f.id+'">IMG</span>':'<span class="ft '+kindOf(f.name)+'">'+esc(extOf(f.name).slice(0,4).toUpperCase())+'</span>')+
    '<div style="min-width:0;flex:1"><div style="font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(f.name)+'</div><div class="hint">'+kb(f.size)+'</div></div>'+
    '<button class="btn sm" data-view="'+f.id+'">View</button></div>';
}
/* the ERP document first, then whatever was attached in support of it */
function fileListHTML(files){
  if(!files||!files.length) return '';
  const prim=files.filter(f=>f.kind!=='support'), sup=files.filter(f=>f.kind==='support');
  return '<div class="filelist">'+prim.map(fileRow).join('')+
    (sup.length?'<div class="hint" style="margin:6px 0 0">Supporting documents ('+sup.length+')</div>'+sup.map(fileRow).join(''):'')+'</div>';
}
const bindFiles=(scope,all)=>{
  $$('[data-view]',scope).forEach(b=>b.onclick=()=>openViewer(all.find(x=>x.id===b.dataset.view)));
  /* small previews for photos, fetched lazily so a page of PDFs costs nothing extra */
  $$('[data-thumb]',scope).forEach(async el=>{const f=all.find(x=>x.id===el.dataset.thumb); if(!f) return;
    try{ const blob=f._blob||await fetchFile(f); const url=URL.createObjectURL(blob);
      el.innerHTML='<img src="'+url+'" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:7px">'; el.style.padding='0' }catch(e){} });
};

// owner deletes a single attachment (flow or legacy); row removed server-side + object from storage
function flowFileDelete(f){
  if(!f||!ME.owner) return;
  modal({title:'Delete this file?',
    body:'<p style="margin-top:0">Permanently remove <b>'+esc(f.name)+'</b>? This cannot be undone, and the deletion is recorded in the file’s trail.</p>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="df-go" style="background:var(--stop);border-color:var(--stop)">Delete</button>',
    onOpen:(mv,cl)=>{ $('#df-go',mv).onclick=async()=>{ $('#df-go',mv).disabled=true;
      try{ const fn=f._tbl==='legacy'?'legacy_delete_file':'flow_delete_file'; const path=await rpc(fn,{p_file:f.id});
        if(path){ try{ await removeObjects([path]); }catch(e){} }
        $$('.veil').forEach(x=>x.remove());   // close the confirm and the viewer behind it
        await load(f._tbl==='legacy'?['legacy','notif']:['flows','notif'], f._tbl==='flow'&&f.reqId?[f.reqId]:null);
        toast('File deleted.','ok'); render(); }
      catch(e){ $('#df-go',mv).disabled=false; fail(e); } }; }});
}
async function openViewer(f){
  if(!f) return;
  const canDl=ME&&(ME.owner||ME.admin), canDel=ME&&ME.owner&&(f._tbl==='flow'||f._tbl==='legacy');
  const m=modal({title:f.name,cls:'viewer',body:'<div style="color:#fff;padding:40px"><span class="spin"></span> Opening…</div>',
    footer:'<span id="vf" class="hint" style="margin-right:auto"></span><span id="vz"></span>'+
      (canDl?'<button class="btn sm" id="vdl">⬇ Download</button>':'')+
      (canDel?'<button class="btn sm" id="vdel" style="color:var(--stop)">🗑 Delete</button>':'')+
      '<button class="btn sm" data-x>Close</button>'});
  const body=$('.c',m.el), foot=$('#vf',m.el), zone=$('#vz',m.el), k=kindOf(f.name);
  if($('#vdel',m.el)) $('#vdel',m.el).onclick=()=>flowFileDelete(f);
  try{
    const blob=f._blob||await fetchFile(f);
    if($('#vdl',m.el)) $('#vdl',m.el).onclick=()=>{ try{ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=f.name||'file'; document.body.appendChild(a); a.click(); setTimeout(()=>a.remove(),0);}catch(e){fail(e)} };
    if(k==='pdf'){
      const pdf=await pdfjsLib.getDocument({data:await blob.arrayBuffer(),isEvalSupported:false}).promise; let scale=1.35;
      const draw=async()=>{ body.innerHTML='';
        for(let p=1;p<=pdf.numPages;p++){ const pg=await pdf.getPage(p), vp=pg.getViewport({scale});
          const c=document.createElement('canvas'); c.width=vp.width; c.height=vp.height; body.appendChild(c);
          await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise } };
      await draw();
      foot.textContent=pdf.numPages+' page'+(pdf.numPages>1?'s':'')+' · viewing only';
      zone.innerHTML='<button class="btn sm" id="zo">−</button> <button class="btn sm" id="zi">+</button>';
      $('#zi',zone).onclick=async()=>{scale=Math.min(3,scale+.25);await draw()};
      $('#zo',zone).onclick=async()=>{scale=Math.max(.5,scale-.25);await draw()};
    } else if(k==='xls'){
      const wb=XLSX.read(await blob.arrayBuffer(),{type:'array'}); body.innerHTML='';
      wb.SheetNames.slice(0,6).forEach(n=>{const d=document.createElement('div');d.className='sheet';
        d.innerHTML='<h3 style="margin-bottom:10px">'+esc(n)+'</h3>'+safeHTML(XLSX.utils.sheet_to_html(wb.Sheets[n]));body.appendChild(d)});
      foot.textContent=wb.SheetNames.length+' sheet(s) · viewing only';
    } else if(k==='img'){
      const url=URL.createObjectURL(blob);
      body.innerHTML='<img src="'+url+'" alt="'+esc(f.name)+'" style="max-width:100%;max-height:80vh;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.35)">';
      foot.textContent=kb(blob.size)+' · viewing only';
    } else if(extOf(f.name)==='docx'&&window.mammoth){
      const r=await mammoth.convertToHtml({arrayBuffer:await blob.arrayBuffer()});
      body.innerHTML='<div class="sheet" style="max-width:760px;line-height:1.6">'+(safeHTML(r.value)||'<i>Empty document.</i>')+'</div>';
      foot.textContent='Word document · viewing only';
    } else body.innerHTML='<div class="sheet"><b>No preview for this file type.</b><div class="hint">'+esc(f.name)+'</div></div>';
  }catch(e){ body.innerHTML='<div class="sheet"><b>Could not open this file.</b><div class="hint">'+esc(e.message||'')+'</div></div>' }
}

/* ============================================================
   Sign in / sign up  (Supabase Auth)
   ============================================================ */
let signMode='login', firstAccount=false;
const uniqOf=k=>Array.from(new Set(DB.users.map(u=>(u[k]||'').trim()).filter(Boolean))).sort();
// standard designations offered in the Designation field (plus any already in use)
const DESIGNATIONS=['Deputy Manager','Assistant Manager','Manager','Senior Manager','AGM','GM','State Head','AVP','VP','CMD'];
const lists=()=>'<datalist id="dl-role">'+Array.from(new Set(DESIGNATIONS.concat(uniqOf('role')))).map(d=>'<option value="'+esc(d)+'">').join('')+'</datalist>';
const deptOptions=sel=>'<option value="">Choose a department</option>'+DB.departments.map(d=>'<option '+(sel===d?'selected':'')+'>'+esc(d)+'</option>').join('');
/* excludeId is the person whose entry is being edited — they cannot report to themselves.
   When creating someone new there is nobody to exclude, so every leader, including you, is offered. */
const mgrOptions=(sel,excludeId)=>{
  const pool=managers().filter(m=>!excludeId||m.id!==excludeId);
  const grp=(label,list)=>list.length?'<optgroup label="'+label+'">'+list.map(m=>'<option value="'+m.id+'" '+(sel===m.id?'selected':'')+'>'+esc(m.name)+(m.role?' — '+esc(m.role):'')+(m.dept?', '+esc(m.dept):'')+'</option>').join('')+'</optgroup>':'';
  return '<option value="">Nobody — not under anyone</option>'+
    grp('Super admin',pool.filter(m=>m.owner))+
    grp('Admins',pool.filter(m=>m.admin&&!m.owner))+
    grp('Managers',pool.filter(m=>m.manager&&!m.admin&&!m.owner));
};
const siErr=m=>{const e=$('#si-err');e.textContent=m;e.classList.remove('hide')};

/* Password boxes. Inside the Android app a real <input type="password"> wakes the
   phone's password manager (Chrome ignores autocomplete="off" on password fields), and
   on many phones that closes and reopens the keyboard after EVERY letter. Where the
   browser can mask a normal text box (Android WebView, Chrome, Safari) we use that
   instead: it shows dots but is not a "password field" to Android, so the keyboard
   stays up. Browsers that can't mask keep a normal password box. "Show" reveals it. */
const PW_MASK=(()=>{ try{ return !!(window.CSS&&CSS.supports&&CSS.supports('-webkit-text-security','disc')); }catch(e){ return false; } })();
function pwInput(id,ph){
  return '<span class="pw-wrap"><input id="'+id+'" name="f'+uid()+'" '+(PW_MASK?'type="text" class="pw-mask"':'type="password"')+
    ' autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" data-lpignore="true" data-1p-ignore="true" data-form-type="other"'+
    (ph?' placeholder="'+esc(ph)+'"':'')+'><button type="button" class="pw-eye" data-pweye="'+id+'" tabindex="-1">Show</button></span>';
}
function wirePwEyes(root){
  $$('[data-pweye]',root||document).forEach(b=>{
    // pressing Show must not take focus from the box, or the keyboard would close
    b.addEventListener('pointerdown',e=>e.preventDefault()); b.addEventListener('mousedown',e=>e.preventDefault());
    b.onclick=e=>{ e.preventDefault(); const i=document.getElementById(b.dataset.pweye); if(!i) return;
      const showing=b.textContent==='Hide';
      if(PW_MASK) i.classList.toggle('pw-show',!showing); else i.type=showing?'password':'text';
      b.textContent=showing?'Show':'Hide'; };
  });
}

async function paintSignIn(){
  try{ const st=await rpc('system_state'); firstAccount=(st&&st.users===0) }catch(e){ firstAccount=false }
  if(firstAccount) signMode='signup';
  const signup=signMode==='signup';
  $('#si-swapwrap').classList.toggle('hide',firstAccount);
  $('#si-err').classList.add('hide');
  $('#si-title').textContent=firstAccount?'Set up the first account':(signup?'Create your account':'Sign in');
  $('#si-sub').textContent=firstAccount?'Nobody is registered yet. This first account runs the system and can register everyone else.'
    :(signup?'Once registered, anyone raising a request can add you to their approval chain.':'Sign in with your Employee ID (or work email) and password.');
  $('#si-go').textContent=firstAccount?'Create account and sign in':(signup?'Create account':'Sign in');
  $('#si-swap-t').textContent=signup?'Already registered?':'New here?';
  $('#si-swap').textContent=signup?'Sign in instead':'Create an account';
  /* department list is public reference data; before sign-in we fall back to the seeded defaults */
  const depts=DB.departments.length?DB.departments:['Indent','Purchase','Billing','Payment','Finance','Administration','Projects','Technology','Maintenance','Leadership'];
  $('#si-fields').innerHTML=signup
    ?'<div class="grid" style="gap:12px"><div><label for="f-name">Full name</label><input id="f-name" type="text" placeholder="Neha Kulkarni"></div>'+
     '<div><label for="f-email">Work email</label><input id="f-email" type="email" placeholder="neha@confidencegroup.in"></div>'+
     '<div class="grid g2"><div><label for="f-role">Designation</label><input id="f-role" type="text" placeholder="Accounts Executive"></div>'+
     '<div><label for="f-dept">Department</label><select id="f-dept"><option value="">Choose a department</option>'+depts.map(d=>'<option>'+esc(d)+'</option>').join('')+'</select></div></div>'+
     '<div><label for="f-pass">Password</label>'+pwInput('f-pass','At least 8 characters')+'</div>'+
     '<div class="hint">You can pick your manager once you are in, from your directory entry.</div></div>'
    :'<div class="grid" style="gap:12px"><div><label for="f-email">Employee ID or work email</label><input id="f-email" name="setu-login-id" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="email" placeholder="e.g. 11247 or you@confidencegroup.co"></div>'+
     '<div><label for="f-pass">Password</label>'+pwInput('f-pass')+'</div>'+
     '<div style="text-align:right;margin-top:-4px"><button class="btn ghost sm" id="si-forgot" style="padding:0;font-weight:500">Forgot your password?</button></div></div>';
  $$('#si-fields input').forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter')$('#si-go').click()}));
  wirePwEyes($('#si-fields'));
  if($('#si-forgot')) $('#si-forgot').onclick=forgotDialog;
}
$('#si-swap').onclick=()=>{signMode=signMode==='signup'?'login':'signup';paintSignIn()};
$('#si-go').onclick=async()=>{
  $('#si-err').classList.add('hide');
  const email=(($('#f-email')||{}).value||'').trim().toLowerCase(), pass=(($('#f-pass')||{}).value||'');
  const btn=$('#si-go'); btn.disabled=true;
  try{
    if(signMode==='signup'){
      const name=($('#f-name').value||'').trim(), role=($('#f-role').value||'').trim(), dept=$('#f-dept').value;
      if(name.length<3) return siErr('Enter your full name as colleagues would search for it.');
      if(!/^\S+@\S+\.\S+$/.test(email)) return siErr('Enter a valid work email.');
      if(role.length<2) return siErr('Enter your designation.');
      if(!dept) return siErr('Choose your department.');
      if(pass.length<8) return siErr('Password needs at least 8 characters.');
      // self_signup marks this as a public "Create an account" so the database
      // starts it Gate-Pass-only (admins upgrade later); admin/seed accounts omit it.
      const {data,error}=await SB.auth.signUp({email,password:pass,options:{data:{name,role,dept,self_signup:true}}});
      if(error) return siErr(error.message);
      if(!data.session){ siErr('Account created. Check your email for the confirmation link, then sign in.'); signMode='login'; return }
      return; // onAuthStateChange takes it from here
    }
    // A person may type EITHER their Employee ID or their email. The server maps
    // whatever they typed to the account's real login address (bulk accounts log in
    // as <empid>@setu.local; approvers log in with their email). Falls back to a
    // local guess if the lookup is unavailable.
    let loginId = email.includes('@') ? email : (email.replace(/\s+/g,'') + '@setu.local');
    try{ const {data}=await SB.rpc('auth_login_for',{p_id:email}); if(data) loginId=data; }catch(e){}
    let {error}=await SB.auth.signInWithPassword({email:loginId,password:pass});
    // v163: if the lookup pointed at another account that carries the same email, or the password was pasted with a
    // space at either end, try once more exactly as typed / without the spaces before saying "wrong".
    if(error&&/invalid/i.test(error.message)){
      const tries=[]; if(email.includes('@')&&loginId.toLowerCase()!==email) tries.push([email,pass]);
      if(pass.trim()!==pass&&pass.trim()){ tries.push([loginId,pass.trim()]); if(email.includes('@')&&loginId.toLowerCase()!==email) tries.push([email,pass.trim()]); }
      for(const t of tries){ const r=await SB.auth.signInWithPassword({email:t[0],password:t[1]}); if(!r.error){ error=null; break; } }
    }
    if(error) return siErr(/invalid/i.test(error.message)?'Wrong Employee ID / email or password. If you were given a temporary password and have already chosen your own, use your own password — the temporary one stops working after that.':error.message);
  } finally { btn.disabled=false }
};
/* Sign out that always returns to the login screen, even if the network call
   to revoke the session hangs or fails. Local scope avoids the global revoke
   round-trip; a short race + forced leave() guarantees the UI resets. */
async function doSignOut(){ try{ askReset(); }catch(_){} try{ recStop(); }catch(_){}
  busy(false);                                   // drop any stuck overlay so the click isn't blocked
  try{ await Promise.race([ SB.auth.signOut({scope:'local'}), new Promise(res=>setTimeout(res,2000)) ]); }catch(e){}
  try{ leave(); }catch(e){ location.reload(); }  // force back to sign-in no matter what
}
$('#signout').onclick=doSignOut;

// v169: the first-screen read of a person's own PO / WO files. Asked for in small groups, because a busy approver is on
// a hundred or more files and one request naming them all (and all their steps) is too long for the server — that broke
// sign-in for busy people on v168. Only the people on the LIVE steps are fetched here; the full read follows at once.
async function loadFlowsDesk(ids){
  const chunk=(a,n)=>{ const o=[]; for(let i=0;i<a.length;i+=n) o.push(a.slice(i,i+n)); return o; };
  const many=async(table,col,list,size,order,asc)=>{ const parts=await Promise.all(chunk(list,size).map(c=>{ let q=SB.from(table).select('*').in(col,c); if(order) q=q.order(order,{ascending:asc!==false}); return q; }));
    const bad=parts.find(x=>x.error); if(bad) throw bad.error; return parts.reduce((a,x)=>a.concat(x.data||[]),[]); };
  const [freq,fsteps,ffiles,faudit]=await Promise.all([many('flow_requests','id',ids,40),many('flow_steps','request_id',ids,40,'pos'),many('flow_files','request_id',ids,40,'created_at'),many('flow_audit','request_id',ids,40,'created_at',false)]);
  fsteps.sort((a,b)=>a.pos-b.pos);
  const live=fsteps.filter(x=>x.status==='pending').map(x=>x.id);
  const factors=live.length?await many('flow_step_actors','step_id',live,60):[];
  DB.flows=buildFlows(freq,fsteps,factors,ffiles,faudit).sort((a,b)=>b.createdAt-a.createdAt);
}
// v168: after the first screen — every other file, then the meetings. The page says so until it is done.
let bootT0=0, bootMs=0, bootIv=0;
function bootBarHTML(){ return DB.flowsPartial?'<div class="banner" id="boot-bar" style="margin-bottom:12px"><div><span class="spin" style="vertical-align:-3px;margin-right:8px"></span><b>Your own files are ready.</b> Loading all the other files… <span id="boot-sec" class="num">'+Math.floor((Date.now()-bootT0)/1000)+' s</span></div></div>':''; }
async function bootRest(){
  clearInterval(bootIv); bootIv=setInterval(()=>{ const e=document.getElementById('boot-sec'); if(e) e.textContent=Math.floor((Date.now()-bootT0)/1000)+' s'; if(!DB.flowsPartial) clearInterval(bootIv); },1000);
  for(let i=0;i<3&&DB.flowsPartial;i++){
    try{ await Promise.all([loadFlows(),loadAmends()]); DB.flowsPartial=false; }
    catch(e){ await new Promise(r=>setTimeout(r,4000)); }
  }
  DB.flowsPartial=false; clearInterval(bootIv); lastLoadAt=Date.now();
  loadMeetings().catch(()=>{}).then(()=>{ if(ROUTE.name==='meetings'&&!typingInView()) render(); });
  if(!GATE_ONLY()) loadAllotOk().then(()=>{ if(allotOkRows().length&&(ROUTE.name==='dash'||ROUTE.name==='allotok')&&!$('.veil')&&!typingInView()) render(); });   // 142: one small call — is anything waiting for this person's approval?
  paintNav(); if(!$('.veil')&&!typingInView()) render(); else { const b=document.getElementById('boot-bar'); if(b) b.remove(); }
  bootStamp(Date.now()-bootT0);
}
function bootStamp(allMs){ const cr=document.querySelector('.side-foot .credit'); if(!cr||!bootMs) return; let e=document.getElementById('boot-stamp'); if(!e){ cr.insertAdjacentHTML('beforeend',' <span id="boot-stamp" style="opacity:.7"></span>'); e=document.getElementById('boot-stamp'); }
  const s=x=>(x/1000).toFixed(1)+' s'; e.textContent='· opened in '+s(bootMs)+(allMs?' (all files '+s(allMs)+')':''); }
async function enter(session){
  if(session&&session.user&&session.user.email) AUTH_EMAIL=session.user.email;
  DB.views=null; DB.viewsOff=false; afView='';
  DB.flowsPartial=false; clearInterval(bootIv); bootMs=0;
  showSplash('Signing you in…');
  try{
    ME={id:session.user.id};
    // Load only what the first screen needs, so the app opens as soon as this
    // person's own work is ready. People first (it resolves who ME is), then the
    // work lists. The heaviest query — up to 3,000 gate passes — is streamed in
    // afterwards instead of blocking the sign-in for everyone.
    await load(['people']);
    if(!ME.name){ toast('Your directory entry has not been created yet. Try again in a moment.','bad'); hideSplash(); busy(false); return }
    if(!ME.active){ toast('This account is switched off. Ask an administrator.','bad'); await SB.auth.signOut(); hideSplash(); busy(false); return }
    // v168: the first screen needs only this person's own desk. Their own PO / WO files are fetched by id (a small read);
    // every other file, and the meetings, arrive behind the first screen. Gate-only accounts were already loaded this way.
    let mineIds=null;
    if(!gateScopeOnly()){ try{ const x=await SB.rpc('flow_my_ids'); if(!x.error&&Array.isArray(x.data)) mineIds=x.data.slice(0,200); }catch(_){} }
    let fast=false;
    if(mineIds&&mineIds.length<=120){       // v169: the quick way only for a desk of ordinary size, and never fatal
      try{ if(mineIds.length) await loadFlowsDesk(mineIds); else DB.flows=[]; fast=true; }catch(_){ fast=false; DB.flows=[]; }
    }
    if(fast){
      DB.flowsPartial=true; bootT0=showSplash._t0||Date.now();
      await Promise.all([load(['legacy','notif','wtasks']), loadFun()]);
    } else {
      await Promise.all([load(['legacy','flows','gate','notif','wtasks','meet'].filter(k=>k!=='gate'||gateScopeOnly())), loadFun()]);   // gate-only: legacy = only the requisitions they are on (RLS); fun = one tiny read
    }
    bootMs=Date.now()-(showSplash._t0||Date.now());
    $('#signin').classList.add('hide'); $('#app').classList.remove('hide');
    $('#me-av').textContent=inits(ME.name); $('#me-name').textContent=ME.name; $('#me-role').textContent=ME.role;
    pushRegister();
    const pubTag=(location.hash.match(/^#g\/(.+)$/)||[])[1];   // scanned a QR while signed in
    paintPin(); const h=pubTag?null:routeFromHash();
    const base=ASSISTANT()?{name:'assist'}:SUBADMIN()?{name:'people'}:(GATE_ONLY()||HR_HEAD())?{name:'gate'}:{name:'dash'};
    // deep link (from a notification tap): open the target, but keep the home screen
    // beneath it in history so Back returns to the app rather than exiting
    let target=base;
    if(h){ if(h.name==='detail') target=DB.requests.some(r=>r.id===h.id)?h:base; else target=h; }
    if(routeHash(target)!==routeHash(base)){ go(base,true); go(target); } else { go(base,true); }
    subscribe();
    hideSplash();
    funWelcomeMaybe();
    if(pubTag){ const id=decodeURIComponent(pubTag); setTimeout(()=>{ if(canUseGaruda()) cngTagPanel(id); else garPublicView(id); },500); }
    Promise.resolve(SB.rpc('record_login')).catch(()=>{});                             // stamp the login once the app is visible (builder isn't a real Promise)
    if(!gateScopeOnly()) load(['gate']).then(()=>reloadSoon(['gate'])).catch(()=>{});   // stream gate passes in behind the first screen
    if(DB.flowsPartial) bootRest();
    else if(!GATE_ONLY()) loadAllotOk().then(()=>{ if(allotOkRows().length&&ROUTE.name==='dash'&&!$('.veil')&&!typingInView()) render(); });   // 142
    bootStamp();
    const incomplete=()=>!ME.role||(!ME.admin&&(!ME.dept||DB.departments.indexOf(ME.dept)<0));
    // gate-only accounts don't approve anything: no PIN, no directory-completion nag, no pending-work popup
    try{ const mc=await SB.rpc('my_must_change'); if(!mc.error) ME.mustChange=!!mc.data; }catch(_){}   // 123: the flag is no longer on the shared profile row
    if(ME.mustChange) setTimeout(()=>newPasswordDialog({title:'Choose your own password',intro:'You signed in with a temporary password from your administrator. Pick your own to continue.',
        onDone:async()=>{ try{ await rpc('password_changed') }catch(e){} ME.mustChange=false; if(!restrictedAcct()&&incomplete()) profileDialog(); else if(!restrictedAcct()&&!pinOK(ME)) pinDialog() }}),300);
    else if(restrictedAcct()) {}
    else if(incomplete()) setTimeout(profileDialog,400);
    else if(!pinOK(ME)) setTimeout(pinDialog,450);
    else setTimeout(pendingPopup,500);
  }catch(e){ hideSplash(); DB.flowsPartial=false; fail(e);
    // v169: if the app could not open, show a working sign-in card (v168 could leave it without its boxes)
    try{ if($('#app').classList.contains('hide')){ $('#signin').classList.remove('hide'); Promise.resolve(paintSignIn()).then(()=>siErr('SETU could not open just now. Check the connection and sign in again.')).catch(()=>{}); } }catch(_){} }
  finally { busy(false) }
}
/* a nudge on sign-in listing whatever is actually waiting on this person */
function pendingPopup(){
  if($('.veil')) return;                                  // don't stack on another dialog
  const q=myQueue(), tk=myTasks(), st=myStuck();
  const rows=[];
  if(q.length)  rows.push(['queue','Waiting for your approval',q.length]);
  if(tk.length) rows.push(['tasks','Tasks assigned to you',tk.length]);
  if(st.length) rows.push(['stuck','A query / more input needed on your request',st.length]);
  if(!rows.length) return;
  const total=q.length+tk.length+st.length;
  modal({title:'You have '+total+' item'+(total>1?'s':'')+' waiting',
    body:'<div class="sheet-list">'+rows.map(([k,label,n])=>
        '<button data-go="'+k+'" style="display:flex;align-items:center;gap:10px"><span>'+esc(label)+'</span><span class="pill" style="margin-left:auto">'+n+'</span></button>').join('')+'</div>'+
      '<div class="hint" style="margin-top:10px">These are also under Notifications and on your dashboard'+(unread().length?' — '+unread().length+' unread alert'+(unread().length>1?'s':''):'')+'.</div>',
    footer:'<button class="btn primary" data-x>Got it</button>',
    onOpen:(v,close)=>{ $$('[data-go]',v).forEach(b=>b.onclick=()=>{const k=b.dataset.go;close();setTimeout(()=>go({name:k}),0)}); }});
}
function leave(){ hideSplash(); pushForget(); ME=null; unsubscribe(); $('#app').classList.add('hide'); $('#signin').classList.remove('hide'); signMode='login'; paintSignIn() }

/* extend a chain that ran out: append approvers, reopening the request if it had closed */
function extendChainDialog(r){
  const draft=[];
  const inchain=()=>r.chain.map(s=>s.userId).concat(r.requesterId,draft);
  modal({title:'Add the next approvers',
    body:'<p style="margin-top:0"><b>'+esc(docTitle(r))+'</b>'+(r.status==='Approved'?' closed after '+r.chain.length+' approver'+(r.chain.length===1?'':'s')+' because no one else was in the chain. Add who should have come next — it will reopen and move to them.':' — add who should act next.')+'</p>'+
      '<div class="finder" style="margin-top:14px"><label for="ex-find">Add an approver</label><input id="ex-find" type="text" placeholder="Name, email, designation or department" autocomplete="off"><div id="ex-res"></div></div>'+
      '<div id="ex-list" style="margin-top:8px"></div>'+
      '<div style="margin-top:12px"><label for="ex-why">Why</label><input id="ex-why" type="text" placeholder="e.g. chain was raised incomplete"></div>'+
      '<div id="ex-err" style="color:var(--stop);font-size:13px;margin-top:10px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="ex-go">Add and continue</button>',
    onOpen:(v,close)=>{
      const paint=()=>{ const c=$('#ex-list',v);
        c.innerHTML=draft.length?'<div class="picked">'+draft.map((id,i)=>{const u=user(id);
          return '<div class="r"><span class="seq">'+(r.chain.length+i+2)+'</span><div class="av sm">'+inits(u.name)+'</div><div class="who" style="min-width:0;flex:1"><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.role||'')+(u.dept?' · '+esc(u.dept):'')+'</div></div><button class="btn sm" data-rm="'+i+'">Remove</button></div>'}).join('')+'</div>':'';
        $$('[data-rm]',c).forEach(b=>b.onclick=()=>{draft.splice(+b.dataset.rm,1);paint()}); };
      paint();
      const find=$('#ex-find',v), res=$('#ex-res',v);
      find.oninput=()=>{ const q=find.value.trim().toLowerCase(); if(!q){res.innerHTML='';return}
        const ex=inchain();
        const hits=DB.users.filter(u=>u.active&&ex.indexOf(u.id)<0&&(u.name+' '+u.email+' '+(u.dept||'')+' '+(u.role||'')).toLowerCase().includes(q)).slice(0,6);
        res.innerHTML=hits.length?'<div class="results">'+hits.map(u=>'<button data-u="'+u.id+'"><div class="av sm">'+inits(u.name)+'</div><div><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.role||'')+' · '+esc(u.dept||'')+'</div></div></button>').join('')+'</div>':'<div class="results"><div style="padding:10px 12px" class="hint">Nobody matches, or they are already in the chain.</div></div>';
        $$('.results button',res).forEach(b=>b.onclick=()=>{draft.push(b.dataset.u);find.value='';res.innerHTML='';paint();find.focus()});
      };
      $('#ex-go',v).onclick=async()=>{ const why=$('#ex-why',v).value.trim();
        if(!draft.length) return $('#ex-err',v).textContent='Add at least one approver.';
        if(why.length<4) return $('#ex-err',v).textContent='Say why, in a few words.';
        $('#ex-go',v).disabled=true;
        try{ await rpc('extend_chain',{p_request:r.id,p_users:draft,p_why:why}); close(); await load(); toast('Chain extended — now with '+user(draft[0]).name+'.','ok'); go({name:'detail',id:r.id}) }
        catch(e){ $('#ex-go',v).disabled=false; $('#ex-err',v).textContent=(e.message||'').replace(/^.*?: /,'') }
      };
    }});
}
/* an admin resets someone's password: type one or generate, shown once, they must change it at next sign-in */
function resetPasswordDialog(u){
  modal({title:'Reset password for '+u.name,
    body:'<p class="hint" style="margin-top:0">Use this when '+esc(u.name.split(' ')[0])+' is locked out and cannot use the email link. Leave blank to generate one.</p>'+
      '<div style="margin-top:14px"><label for="rp-pw">New temporary password</label><input id="rp-pw" type="text" autocomplete="off" placeholder="At least 8 characters, or blank to generate"></div>'+
      '<div class="hint" style="margin-top:8px">Shown to you once. They must choose their own at their next sign-in.</div>'+
      '<div id="rp-err" style="color:var(--stop);font-size:13px;margin-top:10px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="rp-go">Reset password</button>',
    onOpen:(v,close)=>{ $('#rp-pw',v).focus();
      $('#rp-go',v).onclick=async()=>{
        const pw=$('#rp-pw',v).value.trim();
        if(pw&&pw.length<8) return $('#rp-err',v).textContent='At least 8 characters, or leave blank.';
        $('#rp-go',v).disabled=true;
        const {data,error}=await SB.functions.invoke('admin-create-user',{body:{action:'reset_password',user_id:u.id,password:pw}});
        if(error||!data||data.error){ $('#rp-go',v).disabled=false;
          let msg=(data&&data.error)||(error&&error.message)||'Could not reset the password.';
          try{ if(error&&error.context){const j=await error.context.json(); if(j&&j.error) msg=j.error} }catch(e){}
          return $('#rp-err',v).textContent=msg }
        close(); tempPasswordDialog(data.name,u.email,data.tempPassword);
      };
    }});
}
/* a checklist of the optional pages; the always-on work pages are noted but not listable */
function pagesChecklist(id,selected){
  const set=selected||DEFAULT_PAGES;
  return '<div class="row" style="align-items:center;margin-top:2px"><div class="hint" style="font-weight:600;color:var(--ink-soft)">Page access — tick what this person can open</div>'+
    '<span style="margin-left:auto;display:flex;gap:6px"><button type="button" class="btn ghost sm" data-pgall="'+id+'" style="padding:0 8px">Select all</button><button type="button" class="btn ghost sm" data-pgnone="'+id+'" style="padding:0 8px">Clear</button></span></div>'+
    '<div id="'+id+'" style="display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;margin-top:6px">'+
    OPTIONAL_PAGES.map(pg=>'<label style="display:flex;align-items:center;gap:8px;margin:0;font-size:13.5px"><input type="checkbox" value="'+pg.k+'" style="width:auto" '+(set.indexOf(pg.k)>-1?'checked':'')+'> '+esc(pg.label)+'</label>').join('')+'</div>'+
    '<div class="hint" style="margin-top:6px">Dashboard, Notifications, Waiting on me, Tasks given to me, Needs my input and My requests are always available — they carry the work. Admins always see every page.</div>';
}
const readChecklist=(id,v)=>$$('#'+id+' input:checked',v).map(c=>c.value);
/* wire the Select all / Clear buttons for a pages checklist */
function wirePagesChecklist(id,v){
  const all=$('[data-pgall="'+id+'"]',v), none=$('[data-pgnone="'+id+'"]',v);
  if(all) all.onclick=()=>$$('#'+id+' input',v).forEach(c=>c.checked=true);
  if(none) none.onclick=()=>$$('#'+id+' input',v).forEach(c=>c.checked=false);
}

/* ---------- an administrator creates an account directly ---------- */
function createUserDialog(){
  modal({title:'Create an account',
    body:'<div class="grid" style="gap:12px"><div><label for="cu-name">Full name</label><input id="cu-name" type="text" placeholder="Neha Kulkarni"></div>'+
      '<div><label for="cu-email">Work email</label><input id="cu-email" type="email" placeholder="neha@confidencegroup.in"></div>'+
      '<div class="sep" style="margin:2px 0"></div><div class="hint" style="font-weight:600;color:var(--ink-soft)">System role</div>'+
      '<label style="display:flex;align-items:flex-start;gap:9px;margin:0"><input type="radio" name="cu-sys" value="user" checked style="width:auto;margin-top:4px"> <span><b>User</b><div class="hint">Raises and approves requests. Can be a manager, and can be given work.</div></span></label>'+
      (ME.owner?'<label style="display:flex;align-items:flex-start;gap:9px;margin:0"><input type="radio" name="cu-sys" value="admin" style="width:auto;margin-top:4px"> <span><b>Admin</b><div class="hint">Runs the system: creates accounts, sets access, manages masters, sees every request. Only you can create admins.</div></span></label>'
        :'<div class="hint">Only the system owner can create administrators.</div>')+
      '<div class="sep" style="margin:2px 0"></div><div class="hint" style="font-weight:600;color:var(--ink-soft)">In the process flow</div>'+
      '<div class="grid g2"><div><label for="cu-role">Designation</label><input id="cu-role" type="text" list="dl-role" placeholder="Accounts Executive"></div>'+
      '<div><label for="cu-dept">Department <span class="hint" id="cu-dept-opt"></span></label><select id="cu-dept">'+deptOptions('')+'</select></div></div>'+
      '<div><label for="cu-mgr">Reports to</label><select id="cu-mgr">'+mgrOptions('',null)+'</select><div class="hint">A manager, an admin, or you. Set here, no confirmation needed — they are on that person\'s team from the start.</div></div>'+
      '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="cu-man" style="width:auto"> <span><b>Manager</b><div class="hint">Can hand work to their team inside a request.</div></span></label>'+
      (GRANTS_ROLES()?'<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="cu-see" style="width:auto"> <span><b>Can see every request</b><div class="hint">Oversight without admin rights, e.g. audit.</div></span></label>':'')+
      '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="cu-gateonly" style="width:auto"> <span><b>Gate Pass only</b><div class="hint">Signs in to the Gate Pass page and nothing else.</div></span></label>'+
      '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="cu-hrhead" style="width:auto"> <span><b>HR Head (Gate Pass reports)</b><div class="hint">Views every gate pass + the Reports page. Restricted to those.</div></span></label>'+
      (GRANTS_ROLES()?'<div class="sep" style="margin:2px 0"></div><div class="hint" style="font-weight:600;color:var(--ink-soft)">Sub-admin — user-desk powers without full Admin</div>'+
        '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="cu-cc" style="width:auto"> <span><b>Can create users</b><div class="hint">May add new accounts (ordinary users only, never Admins).</div></span></label>'+
        '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="cu-cm" style="width:auto"> <span><b>Can manage users</b><div class="hint">May edit existing people (not Admins or the owner) and reset their passwords. No access to requests, reports or masters.</div></span></label>':'')+
      '<div class="sep" style="margin:2px 0"></div>'+pagesChecklist('cu-pages',DEFAULT_PAGES)+'<div class="sep" style="margin:2px 0"></div><div class="hint" style="font-weight:600;color:var(--ink-soft)">How they get in</div>'+
      '<label style="display:flex;align-items:flex-start;gap:9px;margin:0"><input type="radio" name="cu-mode" value="password" checked style="width:auto;margin-top:4px"> <span><b>Give them a temporary password</b><div class="hint">They must choose their own at first sign-in.</div></span></label>'+
      '<div id="cu-pw-wrap" style="padding-left:24px"><label for="cu-pw">Temporary password <span class="hint">optional</span></label><input id="cu-pw" type="text" autocomplete="off" placeholder="Leave blank and one is generated for you"><div class="hint">At least 8 characters if you set one. Shown to you once after the account is created.</div></div>'+
      '<label style="display:flex;align-items:flex-start;gap:9px;margin:0"><input type="radio" name="cu-mode" value="invite" style="width:auto;margin-top:4px"> <span><b>Email them an invite link</b><div class="hint">They set their own password from the link. Needs the email setup in the README.</div></span></label>'+
      '</div>'+lists()+'<div id="cu-err" style="color:var(--stop);font-size:13px;margin-top:10px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="cu-go">Create account</button>',
    onOpen:(v,close)=>{
      $('#cu-name',v).focus();
      const sysRole=()=>($('input[name="cu-sys"]:checked',v)||{}).value||'user';
      const syncDept=()=>{ const opt=$('#cu-dept-opt',v); if(opt) opt.textContent=sysRole()==='admin'?'(optional for admins)':''; };
      $$('input[name="cu-sys"]',v).forEach(r=>r.onchange=syncDept); syncDept();
      const syncMode=()=>{const w=$('#cu-pw-wrap',v); if(w) w.classList.toggle('hide',(($('input[name="cu-mode"]:checked',v)||{}).value||'password')!=='password')};
      $$('input[name="cu-mode"]',v).forEach(r=>r.onchange=syncMode); syncMode();
      wirePagesChecklist('cu-pages',v);
      $('#cu-go',v).onclick=async()=>{
        const body={name:$('#cu-name',v).value.trim(),email:$('#cu-email',v).value.trim().toLowerCase(),role:$('#cu-role',v).value.trim(),dept:$('#cu-dept',v).value,
          manager_id:$('#cu-mgr',v).value||null,is_manager:$('#cu-man',v).checked,see_all:($('#cu-see',v)||{}).checked||false,is_admin:sysRole()==='admin',
          can_create_users:($('#cu-cc',v)||{}).checked||false,can_manage_users:($('#cu-cm',v)||{}).checked||false,
          // the create function applies these itself (v117): a "create users" sub-admin's
          // Gate-Pass-only tick used to be silently dropped because it needed "manage users"
          gate_only:($('#cu-gateonly',v)||{}).checked||false,hr_head:($('#cu-hrhead',v)||{}).checked||false,
          mode:($('input[name="cu-mode"]:checked',v)||{}).value||'password',password:($('#cu-pw',v)||{}).value||'',pages:readChecklist('cu-pages',v)};
        const err=$('#cu-err',v);
        if(body.name.length<3) return err.textContent='Enter the full name.';
        if(!/^\S+@\S+\.\S+$/.test(body.email)) return err.textContent='Enter a valid work email.';
        if(body.role.length<2) return err.textContent='Enter a designation.';
        if(!body.dept&&!body.is_admin) return err.textContent='Choose a department.';
        if(body.mode==='password'&&body.password&&body.password.trim().length<8) return err.textContent='A temporary password needs at least 8 characters, or leave it blank.';
        $('#cu-go',v).disabled=true; err.textContent='';
        const {data,error}=await SB.functions.invoke('admin-create-user',{body});
        if(error||!data||data.error){ $('#cu-go',v).disabled=false;
          let msg=(data&&data.error)||(error&&error.message)||'Could not create the account.';
          try{ if(error&&error.context){ const j=await error.context.json(); if(j&&j.error) msg=j.error } }catch(e){}
          if(/failed to send|fetch/i.test(msg)) msg='The browser could not reach the admin-create-user function. In Supabase → Edge Functions, check it is deployed under exactly that name and that Verify JWT is off; the Logs tab shows the reason.';
          return err.textContent=/not found|404/i.test(msg)?'The admin-create-user function is not deployed yet — see the README.':msg }
        close(); await load(); render();
        if(data.tempPassword) tempPasswordDialog(body.name,body.email,data.tempPassword);
        else toast('Invite sent to '+body.email+'.','ok');
      };
    }});
}
function tempPasswordDialog(name,email,pw){
  modal({title:'Account created',
    body:'<p style="margin-top:0"><b>'+esc(name)+'</b> can sign in with:</p>'+
      '<div class="kv" style="margin-top:10px"><dt>Email</dt><dd class="num">'+esc(email)+'</dd><dt>Temporary password</dt><dd class="num" style="font-size:18px;letter-spacing:.06em">'+esc(pw)+'</dd></div>'+
      '<p class="hint" style="margin-top:14px">This is shown once. Pass it on by a channel you trust — in person or a direct message. At their first sign-in they must replace it with a password of their own.</p>',
    footer:'<button class="btn" id="tp-copy">Copy details</button><button class="btn primary" data-x>Done</button>',
    onOpen:(v)=>{$('#tp-copy',v).onclick=async()=>{const txt='SETU sign-in\n'+APP_URL+'\nEmail: '+email+'\nTemporary password: '+pw+'\nYou will be asked to choose your own password when you sign in.';
      try{ await navigator.clipboard.writeText(txt); toast('Copied.','ok') }catch(e){ toast('Select and copy the details above.','bad') }}}});
}

/* ---------- owner deletion (testing, and the go-live reset) ---------- */
async function removeObjects(paths){ if(!paths||!paths.length) return 0;
  // gate selfies also have a small list thumbnail — remove it with the photo
  const {error}=await SB.storage.from('documents').remove(withThumbs(paths)); if(error) throw error; return paths.length }
function purgeRequestDialog(r){
  modal({title:'Delete this request',
    body:'<p style="margin-top:0"><b>'+esc(docTitle(r))+'</b> — '+esc(r.ref)+', raised by '+esc(user(r.requesterId).name)+'.</p>'+
      '<p class="hint">Every step, task, note, document and audit row on it goes. This is the one exception to the permanent record, available only to the system owner, and the deletion itself is logged where it cannot be removed.</p>'+
      '<div style="margin-top:14px"><label for="pg-why">Why</label><input id="pg-why" type="text" placeholder="e.g. test entry"></div><div id="pg-err" style="color:var(--stop);font-size:13px;margin-top:10px"></div>',
    footer:'<button class="btn" data-x>Keep it</button><button class="btn bad" id="pg-go">Delete request</button>',
    onOpen:(v,close)=>{$('#pg-go',v).onclick=async()=>{const why=$('#pg-why',v).value.trim(); if(why.length<4) return $('#pg-err',v).textContent='Say why, in a few words.';
      $('#pg-go',v).disabled=true;
      try{ const paths=await rpc('request_file_paths',{p_request:r.id}); await removeObjects(paths);
        const res=await rpc('purge_request',{p_request:r.id,p_why:why}); close(); await load(); toast(res.ref+' deleted.','ok'); go({name:'all'}) }
      catch(e){ $('#pg-go',v).disabled=false; $('#pg-err',v).textContent=(e.message||'').replace(/^.*?: /,'') }}}});
}
function purgeAllDialog(){
  const note={all:'Everything — every indent / work order, ALDS flow, gate pass, with all steps, notes, documents, selfies and usage counters.',
    flows:'Indent / Work order only — every chain request and ALDS PO/WO flow, with their steps, notes and documents. Gate passes stay.',
    gate:'Gate passes only — every gate pass and its selfies. Indents, work orders and flows stay.'};
  modal({title:'Reset data (to point zero)',
    body:'<p style="margin-top:0">Choose what to wipe. Accounts, teams, saved hierarchies and masters always stay, and the numbering for whatever you clear restarts at 1001.</p>'+
      '<div style="margin-top:12px"><label for="pa-scope">What to delete</label><select id="pa-scope">'+
        '<option value="all">Everything</option>'+
        '<option value="flows">Indent / Work order only</option>'+
        '<option value="gate">Gate passes only</option></select>'+
        '<div class="hint" id="pa-note" style="margin-top:6px">'+esc(note.all)+'</div></div>'+
      '<p class="hint" style="margin-top:10px">Meant for the end of testing, before real entries. It is logged permanently.</p>'+
      '<div style="margin-top:12px"><label for="pa-c">Type <b>DELETE EVERYTHING</b> to confirm</label><input id="pa-c" type="text" autocomplete="off"></div>'+
      '<div style="margin-top:12px"><label for="pa-why">Why</label><input id="pa-why" type="text" placeholder="e.g. end of testing, going live"></div><div id="pa-err" style="color:var(--stop);font-size:13px;margin-top:10px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn bad" id="pa-go">Delete</button>',
    onOpen:(v,close)=>{
      const sc=$('#pa-scope',v); sc.onchange=()=>{ $('#pa-note',v).textContent=note[sc.value]; };
      $('#pa-go',v).onclick=async()=>{const scope=sc.value, c=$('#pa-c',v).value, why=$('#pa-why',v).value.trim();
        if(c!=='DELETE EVERYTHING') return $('#pa-err',v).textContent='Type it exactly, in capitals.';
        if(why.length<4) return $('#pa-err',v).textContent='Say why.';
        $('#pa-go',v).disabled=true;
        try{ const paths=await rpc('scoped_file_paths',{p_scope:scope}); await removeObjects(paths);
          const res=await rpc('purge_scoped',{p_scope:scope,p_confirm:c,p_why:why}); close(); await load();
          toast('Cleared '+res.requests+' requests, '+res.flows+' flows and '+res.gate_passes+' gate passes. Numbering restarts at 1001.','ok'); go({name:'dash'}); }
        catch(e){ $('#pa-go',v).disabled=false; $('#pa-err',v).textContent=(e.message||'').replace(/^.*?: /,'') }}; }});
}
function purgeUserDialog(u){
  modal({title:'Remove '+u.name,
    body:'<p style="margin-top:0">Removes the account <b>'+esc(u.email)+'</b> entirely. Refused if they still appear on any request — delete those first, or switch the account off instead, which keeps the history.</p>'+
      '<div style="margin-top:14px"><label for="pu-why">Why</label><input id="pu-why" type="text" placeholder="e.g. test account"></div><div id="pu-err" style="color:var(--stop);font-size:13px;margin-top:10px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn bad" id="pu-go">Remove account</button>',
    onOpen:(v,close)=>{$('#pu-go',v).onclick=async()=>{const why=$('#pu-why',v).value.trim(); if(why.length<4) return $('#pu-err',v).textContent='Say why.';
      $('#pu-go',v).disabled=true;
      try{ const res=await rpc('purge_user',{p_user:u.id,p_why:why}); close(); await load(); render();
        toast(res.auth_deleted?res.name+' removed.':res.name+' switched off; remove the sign-in from Supabase → Authentication → Users.',res.auth_deleted?'ok':'bad') }
      catch(e){ $('#pu-go',v).disabled=false; $('#pu-err',v).textContent=(e.message||'').replace(/^.*?: /,'') }}}});
}

/* ---------- notifications ---------- */
const unread=()=>(DB.notifs||[]).filter(x=>!x.read);
const KIND_ICON={amend:'✎',reply:'↩',task:'✎',task_closed:'✓',info:'?',approved:'✓',rejected:'✕',reassigned:'⇄',nudge:'👉'};
function viewInbox(){
  head('Notifications','Everything that landed on your desk');
  const l=DB.notifs||[];
  if(!l.length) return '<div class="card"><div class="empty"><h3>Nothing yet</h3><p class="hint">When a request reaches you, a task is handed to you, or something you raised moves, it appears here — and on your phone and by email once those are switched on.</p></div></div>';
  const un=unread().length;
  return '<div class="card"><div class="row" style="padding:14px 18px;border-bottom:1px solid var(--line)"><span class="hint">'+(un?un+' unread':'All read')+'</span>'+
    (un?'<button class="btn sm" id="nb-all" style="margin-left:auto">Mark all read</button>':'')+'</div>'+
    l.map(x=>'<div class="filerow" data-n="'+x.id+'" style="border:0;border-bottom:1px solid var(--line);border-radius:0;cursor:pointer;align-items:flex-start;'+(x.read?'':'background:var(--indigo-soft)')+'">'+
      '<span class="av sm" style="'+(x.read?'':'background:var(--indigo);color:#fff;border-color:var(--indigo)')+'">'+(KIND_ICON[x.kind]||'•')+'</span>'+
      '<div style="min-width:0;flex:1"><div style="font-size:14px;'+(x.read?'':'font-weight:700')+'">'+esc(x.title)+'</div>'+
      (x.body?'<div class="hint" style="white-space:pre-line;margin-top:2px">'+esc(x.body)+'</div>':'')+
      (x.gif?'<img class="n-gif" src="'+esc(x.gif)+'" alt="" loading="lazy" onerror="this.remove()">':'')+
      '<div class="hint" style="margin-top:3px">'+esc(fmtDT(x.ts))+'</div></div></div>').join('')+'</div>';
}
/* turn a notification's stored route (#detail/… , #flowdetail/… , #gate) into a screen,
   falling back to the legacy request id for older rows */
function notifRoute(x){
  const r=(x&&x.route)||((x&&x.requestId)?'#detail/'+x.requestId:'')||((x&&x.request_id)?'#detail/'+x.request_id:'');
  // safety net: a notification with no real destination ("#dash") that names an ALDS
  // PO/WO ("Reminder: ALDS PO IH26O07-011 needs you") opens that flow
  if((!r||r==='#dash')&&x&&x.title){ const f=flowFromText(x.title); if(f) return {name:'flowdetail',id:f.id}; }
  const m=String(r).match(/^#([a-z]+)(?:\/([\w-]+))?$/); return m?{name:m[1],id:m[2]}:null;
}
function flowFromText(t){
  const m=String(t||'').match(/ALDS (PO|WO) (.+?)(?: needs you| is fully approved| was cancelled)?$/); if(!m) return null;
  const hits=(DB.flows||[]).filter(f=>f.head===m[1]&&(f.title===m[2]||f.ref===m[2]));
  if(!hits.length) return null;
  // prefer one that's on my desk, then a running one, then the newest
  return hits.slice().sort((a,b)=>(flowIsMine(b)-flowIsMine(a))||((b.status==='running')-(a.status==='running'))||(b.createdAt-a.createdAt))[0];
}
function gotoNotif(x){ const r=notifRoute(x); if(r) go(r); else render(); }
function wireInbox(v){
  $$('[data-n]',v).forEach(el=>el.onclick=async()=>{const x=DB.notifs.find(y=>y.id===+el.dataset.n); if(!x) return;
    if(!x.read){ x.read=true; SB.rpc('mark_read',{p_ids:[x.id]}).then(()=>paintNav()) }
    gotoNotif(x);});
  if($('#nb-all',v)) $('#nb-all',v).onclick=async()=>{ await SB.rpc('mark_all_read'); DB.notifs.forEach(x=>x.read=true); paintNav(); render() };
}
/* opening a request settles everything about it */
function readForRequest(id){ const mine=(DB.notifs||[]).filter(x=>x.requestId===id&&!x.read); if(!mine.length) return;
  mine.forEach(x=>x.read=true); SB.rpc('mark_request_read',{p_request:id}).then(()=>paintNav()) }
/* the Median app: tell OneSignal who this is, so pushes reach the right phone */
function pushRegister(){
  try{
    const m=window.median||window.gonative; if(!m||!m.onesignal||!ME) return;
    // Median's login expects the external id as a plain string (not an object);
    // passing an object stored it as {"externalId":"..."} and broke targeting.
    if(m.onesignal.login) m.onesignal.login(ME.id);
    else if(m.onesignal.externalUserId&&m.onesignal.externalUserId.set) m.onesignal.externalUserId.set({externalId:ME.id});
    if(m.onesignal.register) m.onesignal.register();
  }catch(e){}
}
function pushForget(){ try{ const m=window.median||window.gonative; if(m&&m.onesignal&&m.onesignal.logout) m.onesignal.logout() }catch(e){} }

/* ---------- password reset ---------- */
function forgotDialog(){
  const pre=(($('#f-email')||{}).value||'').trim();
  modal({title:'Reset your password',
    body:'<p class="hint" style="margin-top:0">Enter your work email. If it is registered, a link arrives within a minute. Open it on any device — set the new password there, then sign in.</p>'+
      '<div style="margin-top:14px"><label for="fp-email">Work email</label><input id="fp-email" type="email" value="'+esc(pre)+'" autocomplete="username"></div>'+
      '<div id="fp-err" style="color:var(--stop);font-size:13px;margin-top:10px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="fp-go">Send the link</button>',
    onOpen:(v,close)=>{
      $('#fp-email',v).focus(); $('#fp-email',v).addEventListener('keydown',e=>{if(e.key==='Enter')$('#fp-go',v).click()});
      $('#fp-go',v).onclick=async()=>{
        const email=$('#fp-email',v).value.trim().toLowerCase();
        if(!/^\S+@\S+\.\S+$/.test(email)) return $('#fp-err',v).textContent='Enter a valid work email.';
        $('#fp-go',v).disabled=true;
        const {error}=await SB.auth.resetPasswordForEmail(email,{redirectTo:APP_URL});
        if(error){ $('#fp-go',v).disabled=false; return $('#fp-err',v).textContent=/rate|limit/i.test(error.message)?'Too many reset emails in a short time. Try again in a few minutes.':error.message }
        close(); toast('If that address is registered, a reset link is on its way.','ok');
      };
    }});
}
/* shown when someone arrives from a reset link, and also used as "change password" from inside the app */
// v161: what Supabase says when it refuses a password, in plain words (leaked-password check is on since 18 Nov)
function pwErrText(e){ const m=String((e&&e.message)||''), c=String((e&&e.code)||'');
  if(/timeout/i.test(m)) return 'That took too long — check your connection and tap Save again.';
  if(/same_password|different from the old|same/i.test(c+' '+m)) return 'That is the password you already have (the temporary one). Choose a new one of your own.';
  if(/weak_password|pwned|easy to guess|known to be weak|leaked|compromised/i.test(c+' '+m)) return 'This password is too common, so it is not allowed. Avoid your name, the company name, and endings like @123 or 12345. Try three unrelated words with a number, for example Mango7RiverChair.';
  if(/at least|characters|too short|length/i.test(m)) return 'The password needs at least 8 characters.';
  if(/session|not authenticated|jwt|expired|missing/i.test(m)) return 'Your sign-in has expired. Close SETU, open it again, sign in with the temporary password, and then choose your new one.';
  return m||'Could not save the password. Please try again.'; }
/* v164: "Save password" can run out of time on a slow line AFTER the server has already saved it. The person was then told it
   failed, tried again, and was left not knowing which password is live. So when the answer is unclear we ask the server directly
   whether this password now opens the account (a plain check that does not touch the session on this device). */
let AUTH_EMAIL='';
async function pwSavedCheck(pw){
  if(!AUTH_EMAIL||!pw) return null;
  try{ const ac=new AbortController(), t=setTimeout(()=>ac.abort(),12000);
    const r=await fetch(CONFIG.SUPABASE_URL+'/auth/v1/token?grant_type=password',{method:'POST',signal:ac.signal,cache:'no-store',
      headers:{'apikey':CONFIG.SUPABASE_ANON_KEY,'Content-Type':'application/json'},body:JSON.stringify({email:AUTH_EMAIL,password:pw})});
    clearTimeout(t); if(r.ok) return true; if(r.status===400||r.status===401) return false; return null;
  }catch(e){ return null; }
}
function newPasswordDialog(opts){
  opts=opts||{};
  const m=modal({title:opts.title||'Set a new password', sticky:!opts.cancellable,
    body:'<p class="hint" style="margin-top:0">'+esc(opts.intro||'Choose a password of at least 8 characters. You stay signed in on this device afterwards.')+'</p>'+
      '<p class="hint" id="np-rules" style="margin:8px 0 0">At least 8 characters. Common passwords are refused — avoid your name, “Setu”, “Confidence” and endings like @123. Three unrelated words with a number work well.</p>'+
      '<div class="grid" style="gap:12px;margin-top:14px"><div><label for="np1">New password</label>'+pwInput('np1')+'</div>'+
      '<div><label for="np2">Type it again</label>'+pwInput('np2')+'</div></div>'+
      '<div id="np-err" style="color:var(--stop);font-size:13px;margin-top:10px"></div>',
    footer:(opts.cancellable?'<button class="btn" data-x>Cancel</button>':'')+'<button class="btn primary" id="np-go">Save password</button>',
    onOpen:(v,close)=>{
      setTimeout(()=>{try{$('#np1',v).focus()}catch(e){}},60); $$('input',v).forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter')$('#np-go',v).click()}));
      wirePwEyes(v);
      $('#np-go',v).onclick=async()=>{
        const a=$('#np1',v).value,b=$('#np2',v).value,err=$('#np-err',v),btn=$('#np-go',v);
        if(a.length<8) return err.textContent='At least 8 characters.';
        if(a!==b) return err.textContent='The two entries do not match.';
        btn.disabled=true; btn.textContent='Saving…'; err.textContent='';
        let res;
        try{
          // the auth call can stall inside the app's webview; cap it so the screen never freezes
          res=await Promise.race([ SB.auth.updateUser({password:a}),
            new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),15000)) ]);
          if(res&&res.error) throw res.error;
        }catch(e){
          const m=String((e&&e.message)||''), c=String((e&&e.code)||'');
          let saved=false;
          if(/timeout|failed to fetch|network|load failed/i.test(m)||/same_password|different from the old/i.test(c+' '+m)){
            btn.textContent='Checking…'; const k=await pwSavedCheck(a); saved=(k===true);
            if(!saved){ btn.disabled=false; btn.textContent='Save password';
              return err.textContent= k===null&&/timeout|failed to fetch|network|load failed/i.test(m)
                ? 'The connection is too slow to be sure it was saved. Stay on this screen, wait a minute and tap Save again with the SAME password.'
                : pwErrText(e); }
          }
          if(!saved){ btn.disabled=false; btn.textContent='Save password'; return err.textContent=pwErrText(e); }
        }
        // success: close the dialog and let the app proceed, whatever the follow-ups do
        close(); toast('Password saved.','ok');
        if(!opts.onDone){ try{ SB.rpc('password_changed').then(()=>{},()=>{}); }catch(_){} }   // 123: any password change clears "choose your own password"
        try{ if(opts.onDone) opts.onDone(); }catch(e){}
      };
    }});
}
let recovering=false;

/* ---------- realtime: refresh when something visible changes ---------- */
let channel=null;
function subscribe(){
  unsubscribe(); subscribe._gap=false;
  // each live change refreshes only its own slice (see load()); gate passes and my
  // notifications are applied straight from the event with no download
  channel=SB.channel('setu-live');
  // gate-only / HR-Head accounts don't listen to request & flow changes at all
  if(!gateScopeOnly()) channel
    .on('postgres_changes',{event:'*',schema:'public',table:'requests'},p=>legacyChanged(p,'requests'))
    .on('postgres_changes',{event:'*',schema:'public',table:'steps'},p=>legacyChanged(p,'steps'))
    .on('postgres_changes',{event:'*',schema:'public',table:'tasks'},p=>legacyChanged(p,'tasks'))
    .on('postgres_changes',{event:'*',schema:'public',table:'flow_requests'},p=>flowChanged(p,'flow_requests'))
    .on('postgres_changes',{event:'*',schema:'public',table:'flow_steps'},p=>flowChanged(p,'flow_steps'))
    .on('postgres_changes',{event:'*',schema:'public',table:'flow_step_actors'},p=>flowChanged(p,'flow_step_actors'));
  channel
    .on('postgres_changes',{event:'*',schema:'public',table:'gate_passes'},applyPassChange)
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:'user_id=eq.'+ME.id},p=>{
      const x=p.new||{}; toast(x.title||'Something landed on your desk.','ok');
      if(x.id){ DB.notifs=[mapNotif(x)].concat(DB.notifs.filter(n=>n.id!==x.id)).slice(0,60); renderSoon(); }
      else reloadSoon(['notif']);
      if(/^#tasks?(\/|$)/.test(x.route||'')) reloadSoon(['wtasks']);
      if(/^#meetings?(\/|$)/.test(x.route||'')) reloadSoon(['meet']);
      if(/^#flowdetail\//.test(x.route||'')&&gateScopeOnly()) reloadSoon(['flows']);
      else { const fm=(x.route||'').match(/^#flowdetail\/([\w-]+)/), lm=(x.route||'').match(/^#detail\/([\w-]+)/);   // v171
        if(fm){ pendingFlowIds.add(fm[1]); reloadSoon(['flows'],true); } else if(lm){ pendingLegacyIds.add(lm[1]); reloadSoon(['legacy'],false,true); } }   // v153: these accounts do not listen to flow changes; a notification about a flow fetches their flows    // 119: minutes were shared with me      // 116: a task moved — refresh the task lists only
      if(document.visibilityState!=='visible'&&'Notification' in window&&Notification.permission==='granted'){
        try{ const nn=new Notification(x.title||'SETU',{body:(x.body||'').split('\n')[0],icon:'icon-192.png',tag:'setu-'+x.id});
          nn.onclick=()=>{window.focus(); gotoNotif(x); nn.close()} }catch(e){}
      }})
    .subscribe(status=>{
      // if the live connection dropped (phone asleep, network blip) we may have missed
      // changes — catch up once when it reconnects, instead of on every app switch
      if(status==='SUBSCRIBED'){ if(subscribe._gap){ subscribe._gap=false; catchUp(); } }
      else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED'){ subscribe._gap=true; }
    });
  /* on the web, ask once for browser notifications so a background tab can still be tapped on the shoulder */
  if('Notification' in window&&Notification.permission==='default'&&!(window.median||window.gonative)) setTimeout(()=>{try{Notification.requestPermission()}catch(e){}},4000);
}
function unsubscribe(){ if(channel){ SB.removeChannel(channel); channel=null } }

/* ============================================================
   PIN
   ============================================================ */
function tillMidnight(){const n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1),ms=m-n;
  return Math.floor(ms/36e5)+'h '+Math.floor(ms%36e5/6e4)+'m'}
function pinBoxes(id){return '<div class="pinbox" id="'+id+'" style="margin:16px 0 6px">'+[0,1,2,3].map(i=>'<input type="password" inputmode="numeric" maxlength="1" aria-label="Digit '+(i+1)+'">').join('')+'</div>'}
function wirePinBoxes(v,id,onEnter){
  const ins=$$('#'+id+' input',v); ins[0].focus();
  ins.forEach((el,i)=>{el.addEventListener('input',()=>{el.value=el.value.replace(/\D/g,'').slice(-1);
      if(el.value&&ins[i+1]) ins[i+1].focus();
      else if(el.value&&i===ins.length-1&&ins.every(x=>x.value)) { el.blur(); setTimeout(onEnter,80) }   // fourth digit in: go
    });
    el.addEventListener('keydown',e=>{if(e.key==='Backspace'&&!el.value&&ins[i-1])ins[i-1].focus();if(e.key==='Enter')onEnter()})});
  return ()=>ins.map(i=>i.value).join('');
}
function pinDialog(){
  modal({title:pinOK(ME)?"Reset today's PIN":"Set today's PIN",
    body:'<p class="hint" style="margin-top:0">A fresh 4-digit PIN for '+esc(fmtD(Date.now()))+'. It stops working at midnight, about '+tillMidnight()+' from now.</p>'+
      pinBoxes('pb')+'<div class="hint">Yesterday\'s PIN cannot be reused. It is stored hashed on the server and never shown back to you.</div>'+
      '<div id="pe" style="color:var(--stop);font-size:13px;margin-top:9px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="ps">Save PIN</button>',
    onOpen:(v,close)=>{
      const code=wirePinBoxes(v,'pb',()=>$('#ps',v).click());
      let saving=false;
      $('#ps',v).onclick=async()=>{
        if(saving) return; const btn=$('#ps',v), pin=code();          // v168: any number of taps = one save, one message
        if(!/^\d{4}$/.test(pin)) return $('#pe',v).textContent='Enter all four digits.';
        saving=true; btn.disabled=true; btn.textContent='Saving…'; $('#pe',v).textContent='';
        try{ await rpc('set_pin',{p_pin:pin});
          // the PIN is saved: mark it here and close at once (before v168 the whole app was loaded again first)
          const today=DAY(); ME.pinDate=today; const me=DB.users.find(u=>u.id===ME.id); if(me) me.pinDate=today;
          close(); paintPin(); toast('PIN set for today.','ok'); if(!typingInView()) render(); }
        catch(e){ saving=false; btn.disabled=false; btn.textContent='Save PIN'; $('#pe',v).textContent=(e.message||'').replace(/^.*?: /,'') }
      };
    }});
}
function paintPin(){ const c=$('#pinchip'); if(!c||!ME) return;
  // gate-pass-only / HR-head accounts never sign anything with a PIN — hide the chip entirely
  if(restrictedAcct()&&!deskCount()&&!reqPageOn()){ c.style.display='none'; return; }
  c.style.display='';
  const narrow=window.innerWidth<900;
  if(pinOK(ME)){c.classList.add('ok');$('#pinchip-txt').textContent=narrow?'PIN · '+tillMidnight():'PIN active · '+tillMidnight()+' left'}
  else{c.classList.remove('ok');$('#pinchip-txt').textContent=narrow?'Set PIN':"Set today's PIN"} }
$('#pinchip').onclick=pinDialog;
/* the PIN is collected here and sent with the decision; the server checks it */
function confirmPin(label,then){
  if(!pinOK(ME)) return modal({title:'Set your PIN first',
    body:'<p style="margin-top:0">Decisions are signed with a daily PIN. You have not set one for '+esc(fmtD(Date.now()))+'.</p>',
    footer:'<button class="btn" data-x>Not now</button><button class="btn primary" id="g">Set PIN</button>',
    onOpen:(v,c)=>{$('#g',v).onclick=()=>{c();pinDialog()}}});
  modal({title:'Confirm with your PIN',
    body:'<p style="margin-top:0">You are about to <b>'+esc(label)+'</b>. Enter today\'s PIN to sign it.</p>'+pinBoxes('cb')+
      '<div id="ce" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="cg">Sign and continue</button>',
    onOpen:(v,close)=>{
      const code=wirePinBoxes(v,'cb',()=>$('#cg',v).click());
      $('#cg',v).onclick=async()=>{
        const c=code(); if(c.length!==4){$('#ce',v).textContent='Enter all four digits.';return}
        $('#cg',v).disabled=true;
        try{ await then(c); close() }
        catch(e){ $('#ce',v).textContent=(e.message||'').replace(/^.*?: /,''); $$('#cb input',v).forEach(i=>i.value=''); $$('#cb input',v)[0].focus() }
        finally{ const b=$('#cg',v); if(b) b.disabled=false }
      };
    }});
}

/* ============================================================
   Navigation
   ============================================================ */
/* pages that can be turned off per person; the rest are always shown when the person has work there */
const OPTIONAL_PAGES=[
  {k:'new',label:'Raise a request'},
  {k:'gate',label:'Gate Pass'},
  {k:'tpl',label:'Saved hierarchies'},
  {k:'team',label:'My team (managers only)'},
  {k:'all',label:'Requests I can see'},
  {k:'report',label:'Reports'},
  {k:'people',label:'People & masters'},
  {k:'usage',label:'Usage'}
];
const DEFAULT_PAGES=['new','gate','tpl','team','all','report'];   // a plain user's standard set
function allowedPages(u){
  if(u.admin||u.owner) return OPTIONAL_PAGES.map(p=>p.k);   // admins run the system: every page
  let set=Array.isArray(u.pages)?u.pages.slice():DEFAULT_PAGES.slice();   // explicit set, else role default
  if((u.canCreateUsers||u.canManageUsers)&&set.indexOf('people')<0) set=set.concat('people');  // sub-admins get the People page
  return set;
}
/* sub-admin = user-desk powers without full Admin (see-all, reports, masters) */
const CAN_CREATE=()=>!!(ME&&(ME.admin||ME.owner||ME.canCreateUsers));
const CAN_MANAGE=()=>!!(ME&&(ME.admin||ME.owner||ME.canManageUsers));
// a sub-admin (user-desk powers only, not a full admin) manages users and nothing else
const SUBADMIN=()=>!!(ME&&(ME.canCreateUsers||ME.canManageUsers)&&!ME.admin&&!ME.owner);
const GRANTS_ROLES=()=>!!(ME&&(ME.admin||ME.owner));   // who may set see-all / admin / sub-admin
// may the signed-in person edit this user? sub-admins cannot touch an Admin or the owner
const canEditUser=u=>{ if(ME.admin||ME.owner) return !u.owner||u.id===ME.id; if(ME.canManageUsers) return !u.admin&&!u.owner; return false; };
// Garuda (CNG stock) is open to anyone who can see CNG, plus anyone granted Garuda access
const canUseGaruda=()=>!!(ME&&(ME.owner||ME.admin||ME.unit==='CNG'||(ME.deptsVisible||[]).indexOf('CNG')>-1||ME.garudaAccess||ME.garudaStore||ME.garudaSite));
const canGarudaStore=()=>!!(ME&&(ME.owner||ME.admin||ME.garudaStore));   // issues out / accepts returns
const canGarudaSite=()=>!!(ME&&(ME.owner||ME.admin||ME.garudaSite));     // allots (fits) / consumes
const canSeePage=k=>{ const set=allowedPages(ME); return set.indexOf(k)>-1 };
const GATE_ONLY=()=>!!(ME&&ME.gateOnly&&!ME.admin&&!ME.owner);   // gate-only accounts see only the Gate Pass page
const ASSISTANT=()=>!!(ME&&ME.assistsId&&!ME.admin&&!ME.owner);  // a proxy who assists one principal
const myPrincipal=()=>ASSISTANT()?user(ME.assistsId):null;
// restricted accounts (gate-only, HR head, or assistant) are limited to their own page(s)
const restrictedAcct=()=>GATE_ONLY()||ASSISTANT()||!!(ME&&ME.hrHead&&!ME.admin&&!ME.owner)||SUBADMIN();
// v152 (A4): a restricted account that is ON a file (approver, tagged, accounts, raiser) gets the file pages too
const deskCount=()=>myQueue().length+myStuck().length+flowMyTurn().length+flowTagged().length+myAmends().length;
const restrictedPage=k=>{ if(!restrictedAcct()) return true;
  if(k==='me'||k==='find'||k==='person'||k==='ask'||k==='allotok') return true;
  if(k==='detail'||k==='flowdetail'||k==='inbox') return true;
  if(k==='queue') return myQueue().length+flowMyTurn().length>0||ROUTE.name==='queue';
  if(k==='stuck') return myStuck().length+flowTagged().length+myAmends().length>0||ROUTE.name==='stuck';
  if((k==='tasks'||k==='task')&&DB.wtReady) return true;
  if((k==='meetings'||k==='meeting')&&DB.mtReady) return true;
  if(ASSISTANT()) return k==='assist'||k==='gate'||k==='detail'||k==='flowdetail'||k==='req';   // worklist + own gate passes + read-only detail
  if(SUBADMIN()) return k==='people'||k==='gate'||k==='gpreport'||k==='inbox'||k==='garuda'||k==='req'||k==='detail';   // manage users (+ gate pass as an employee)
  return k==='gate'||k==='gpreport'||k==='req'||k==='detail'||k==='me'; };
const PAGES=[
  {k:'dash',label:'Dashboard',grp:'Overview'},
  {k:'assist',label:'Assisting',grp:'Overview',when:()=>ASSISTANT(),badge:()=>assistErpTodo().length},
  {k:'inbox',label:'Notifications',grp:'Overview',badge:()=>unread().length},
  {k:'me',label:'My profile',grp:'Overview',when:()=>DB.orgReady,badge:()=>meBadge()},
  {k:'find',label:'Find people',grp:'Overview',when:()=>DB.orgReady},
  {k:'ask',label:'Ask SETU ✦',grp:'Overview',when:()=>askOn()},
  {k:'new',label:'Raise a request',grp:'Overview'},
  {k:'gate',label:'Gate Pass',grp:'Overview',badge:()=>gpBadge()},
  {k:'req',label:'Requisition',grp:'Overview',when:()=>reqPageOn(),badge:()=>reqWaiting().length},
  {k:'gpreport',label:'Gate Pass Reports',grp:'Overview',when:()=>canSeeReports()},
  {k:'queue',label:'Waiting on me',grp:'My work',badge:()=>myQueue().length+flowMyTurn().length},
  {k:'tasks',label:'My tasks',grp:'My work',badge:()=>myTasks().length+wtBadge()},
  {k:'meetings',label:'Meetings',grp:'My work',when:()=>DB.mtReady&&(mtMayRecord()||(DB.meetings||[]).length>0),badge:()=>mtBadge()},
  {k:'stuck',label:'Needs my input',grp:'My work',badge:()=>myStuck().length+flowTagged().length+myAmends().length},
  {k:'mine',label:'My requests',grp:'My work'},
  {k:'tpl',label:'Saved hierarchies',grp:'My work',badge:()=>myTemplates().length},
  {k:'team',label:'My team',grp:'My work',when:()=>isManager(ME),badge:()=>pendingTeam(ME.id).length},
  {k:'all',label:'Requests I can see',grp:'Records'},
  {k:'report',label:'Reports',grp:'Records'},
  {k:'overview',label:'System overview',grp:'Records',when:()=>ME.owner},
  {k:'people',label:'People & masters',grp:'Records'},
  {k:'org',label:'Org & profiles',grp:'Records',when:()=>DB.orgReady&&(ME.admin||ME.owner),badge:()=>orgBadge()},
  {k:'garuda',label:'Garuda (CNG stock)',grp:'Records',when:()=>canUseGaruda()},
  {k:'usage',label:'Usage',grp:'Records',when:()=>ME.admin||ME.seeAll},
  {k:'fun',label:'Celebrations & Fun',grp:'Records',when:()=>ME.owner}
];
const GAR_ALL=()=>GAR_COLS.concat([['download','Download report']]);
// 103: page-wise Garuda access — null = every page; the super admin always has all of them
const garPageOK=(k,u)=>{ u=u||ME; return !!(u&&(u.owner||!Array.isArray(u.garudaPages)||u.garudaPages.indexOf(k)>-1)); };
const GAR_NAV=()=>GAR_ALL().filter(c=>garPageOK(c[0]));
function garExit(){ go({name:'dash'}); }
function garGo(col){ garDelSel.clear(); garudaTab=col; garudaStationSel=''; garudaItemSel=''; paintNav(); render(); }
function paintNav(){
  if(!ME) return;
  if(ROUTE.name==='garuda'){
    const nav=$('#nav'); if(nav){
      nav.innerHTML='<div class="gar-side-top"><button class="btn sm" id="garnav-exit">← Back to SETU</button><button class="btn sm primary" id="garnav-scan">📷 Scan a QR</button></div>'+
        GAR_NAV().map(c=>'<button data-garcol="'+c[0]+'" class="'+(garudaTab===c[0]?'on':'')+'">'+esc(c[1])+'</button>').join('');
      if($('#garnav-exit',nav)) $('#garnav-exit',nav).onclick=garExit;
      if($('#garnav-scan',nav)) $('#garnav-scan',nav).onclick=()=>cngScanDialog();
      $$('[data-garcol]',nav).forEach(b=>b.onclick=()=>garGo(b.dataset.garcol));
    }
    paintTabbar(); return;
  }
  let h='',g='';
  PAGES.filter(p=>restrictedPage(p.k)).filter(p=>!p.when||p.when()).filter(p=>OPTIONAL_PAGES.every(o=>o.k!==p.k)||canSeePage(p.k)).forEach(p=>{ if(p.grp!==g){g=p.grp;h+='<div class="grp">'+esc(g)+'</div>'}
    const n=p.badge?p.badge():0;
    h+='<button data-k="'+p.k+'" class="'+(ROUTE.name===p.k?'on':'')+'">'+esc(p.label)+(n?'<span class="pill">'+n+'</span>':'')+'</button>'});
  $('#nav').innerHTML=h;
  $$('#nav button').forEach(b=>b.onclick=()=>go({name:b.dataset.k}));
  paintTabbar();
}
/* the five things a phone needs within thumb reach; everything else is under More */
const ICON={
  home:'<svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  desk:'<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
  plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  bell:'<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0v5l2 3H4l2-3zM10 19a2 2 0 0 0 4 0"/></svg>',
  more:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>'};
function paintTabbar(){
  const bar=$('#tabbar'); if(!bar||!ME) return;
  const on=k=>ROUTE.name===k?'on':'';
  if(restrictedAcct()){
    const rq=restrictedPage('req')&&reqPageOn(), rqn=reqWaiting().length+myAmends().length;
    bar.innerHTML='<button data-k="gate" class="raise '+on('gate')+'">'+ICON.plus+'Gate Pass'+(gpBadge()?'<span class="pill">'+gpBadge()+'</span>':'')+'</button>'+
      (rq?'<button data-k="req" class="'+on('req')+'">'+ICON.desk+'Requisition'+(rqn?'<span class="pill">'+rqn+'</span>':'')+'</button>':'')+
      (deskCount()?'<button data-k="'+(myQueue().length+flowMyTurn().length?'queue':'stuck')+'" class="'+(on('queue')||on('stuck'))+'">'+ICON.desk+'My desk<span class="pill">'+deskCount()+'</span></button>':'')+
      (canSeeReports()?'<button data-k="gpreport" class="'+on('gpreport')+'">'+ICON.desk+'Reports</button>':'')+
      '<button data-k="more" class="'+(!['gate','gpreport','req'].includes(ROUTE.name)?'on':'')+'">'+ICON.more+'More</button>';
    $$('button',bar).forEach(b=>b.onclick=()=>{ if(b.dataset.k==='more') moreSheet(); else go({name:b.dataset.k}) });
    return;
  }
  const desk=myQueue().length+myTasks().length+myStuck().length+flowMyTurn().length+flowTagged().length+myAmends().length, un=unread().length;
  const inDesk=['queue','tasks','stuck'].includes(ROUTE.name);
  const inMore=!['dash','queue','tasks','stuck','new','inbox'].includes(ROUTE.name);
  bar.innerHTML=
    '<button data-k="dash" class="'+on('dash')+'">'+ICON.home+'Home</button>'+
    '<button data-k="queue" class="'+(inDesk?'on':'')+'">'+ICON.desk+'My desk'+(desk?'<span class="pill">'+desk+'</span>':'')+'</button>'+
    '<button data-k="new" class="raise '+on('new')+'">'+ICON.plus+'Raise</button>'+
    '<button data-k="inbox" class="'+on('inbox')+'">'+ICON.bell+'Alerts'+(un?'<span class="pill">'+un+'</span>':'')+'</button>'+
    '<button data-k="more" class="'+(inMore?'on':'')+'">'+ICON.more+'More</button>';
  $$('button',bar).forEach(b=>b.onclick=()=>{ if(b.dataset.k==='more') moreSheet(); else go({name:b.dataset.k}) });
}
function moreSheet(){
  const items=PAGES.filter(p=>restrictedPage(p.k)).filter(p=>!p.when||p.when()).filter(p=>!['dash','new','inbox'].includes(p.k)).filter(p=>OPTIONAL_PAGES.every(o=>o.k!==p.k)||canSeePage(p.k));
  modal({title:'More',
    body:'<div class="sheet-list">'+items.map(p=>{const b=p.badge?p.badge():0;
        return '<button data-go="'+p.k+'">'+esc(p.label)+(b?'<span class="pill">'+b+'</span>':'')+'</button>'}).join('')+
      ((restrictedAcct()&&!reqPageOn()&&!deskCount())?'':'<button data-act="pin">'+(pinOK(ME)?"Reset today's PIN":"Set today's PIN")+'</button>')+
      '<button data-act="me">'+(DB.orgReady?'My profile':'My directory entry')+'</button><button data-act="pw">Change password</button>'+
      '<button data-act="out" style="color:var(--stop)">Sign out</button></div>'+
      '<div class="hint" style="margin-top:12px;text-align:center">'+esc(ME.name)+' · '+esc(ME.role||'')+'<br>Built by Sunny Gupta</div>',
    onOpen:(v,close)=>{
      $$('[data-go]',v).forEach(b=>b.onclick=()=>{const k=b.dataset.go;close();setTimeout(()=>go({name:k}),0)});
      $$('[data-act]',v).forEach(b=>b.onclick=()=>{close();const a=b.dataset.act;
        if(a==='pin')pinDialog(); else if(a==='me'){ if(DB.orgReady) go({name:'me'}); else profileDialog(); } else if(a==='pw')newPasswordDialog({title:'Change your password',cancellable:true}); else if(a==='out')doSignOut()});
    }});
}
/* every screen is a history entry, so the Android back button (and the browser's)
   steps back through screens instead of leaving the app */
const routeHash=r=>'#'+r.name+(r.id?'/'+r.id:'');
let _flDetailFresh=null;   // last flow id auto-refreshed on open (reset on every navigation)
const go=(r,replace)=>{
  ROUTE=r; _flDetailFresh=null;
  // navigating always dismisses any open dialog so we never leave a stuck overlay
  try{ $$('.veil').forEach(x=>x.remove()); }catch(e){}
  try{ const url=location.pathname+location.search+routeHash(r);
    if(replace||!history.state) history.replaceState(r,'',url); else if(routeHash(history.state)!==routeHash(r)) history.pushState(r,'',url) }catch(e){}
  paintNav();paintPin();render();window.scrollTo(0,0);
};
window.addEventListener('popstate',e=>{
  if(skipPop){ skipPop=false; return }              // a dialog closed itself and rewound its own entry
  if($('.veil')) return;                            // back pressed with a dialog open: the dialog handles it, the screen stays
  if(ME&&e.state&&e.state.name){ ROUTE=e.state; paintNav(); paintPin(); render(); window.scrollTo(0,0) }
});
/* A link opened while the app is already running (e.g. tapping a push notification)
   may only change the #address. Follow it. Back/forward between our own screens is
   handled by popstate above, which runs first, so this is then a no-op. */
window.addEventListener('hashchange',()=>{ if(!ME) return; const h=routeFromHash(); if(h&&routeHash(h)!==routeHash(ROUTE)) go(h,true); });
/* deep links: opening .../#detail/<id> lands on that request once signed in */
function routeFromHash(){ const m=location.hash.match(/^#([a-z]+)(?:\/([\w-]+))?$/); return m?{name:m[1],id:m[2]}:null }
const head=(t,s)=>{$('#page-title').textContent=t;$('#page-sub').textContent=s||''};
function render(){
  if(!ME) return;
  if(restrictedAcct()&&!restrictedPage(ROUTE.name)) ROUTE=ASSISTANT()?{name:'assist'}:SUBADMIN()?{name:'people'}:{name:'gate'};   // restricted accounts stay within their own pages
  if(ROUTE.name==='gpreport'&&!canSeeReports()) ROUTE={name:GATE_ONLY()||HR_HEAD()?'gate':'dash'};
  if(OPTIONAL_PAGES.some(o=>o.k===ROUTE.name)&&!canSeePage(ROUTE.name)) ROUTE={name:'dash'};
  if(ROUTE.name==='overview'&&!ME.owner) ROUTE={name:'dash'};   // owner-only analytics
  if(ROUTE.name==='ask'){ ROUTE=(render._last&&render._last.name!=='ask')?render._last:{name:GATE_ONLY()?'gate':'dash'}; try{ history.replaceState(ROUTE,'',routeHash(ROUTE)); }catch(_){} paintNav(); setTimeout(askOpen,0); }   // "Ask SETU" in the menu opens the chat over the page you were on
  render._last=ROUTE;
  if(ROUTE.name==='org'&&!(ME.admin||ME.owner)) ROUTE={name:'dash'};
  if((ROUTE.name==='me'||ROUTE.name==='org'||ROUTE.name==='find'||ROUTE.name==='person')&&!DB.orgReady) ROUTE={name:GATE_ONLY()?'gate':'dash'};
  if(hierMust()&&['me','detail','flowdetail','queue','stuck','inbox','req','task','tasks'].indexOf(ROUTE.name)<0) ROUTE={name:'me'};   // v152 (A7): files, tasks and notifications stay open
  if(ROUTE.name!=='me'){ meErr=''; meHErr=''; }          // 114: the owner made the reporting line compulsory
  // Garuda takes over the screen (its own top bar + column dropdown); SETU nav hides
  const appEl=document.getElementById('app'); if(appEl) appEl.classList.toggle('garuda-mode', ROUTE.name==='garuda');
  if(ROUTE.name==='garuda'&&ROUTE.id&&GAR_NAV().some(c=>c[0]===ROUTE.id)){ garudaTab=ROUTE.id; ROUTE={name:'garuda'}; paintNav(); }   // #garuda/inward, #garuda/approvals …
  const v=$('#view');
  try{ const dr=draftsTake(v); renderRoute(v); if(DB.flowsPartial&&ROUTE.name!=='garuda') v.insertAdjacentHTML('afterbegin',bootBarHTML()); draftsPut(v,dr); hierNudge(v); askPaint(); if(FUN.thought&&(ROUTE.name==='dash'||ROUTE.name==='gate')) v.insertAdjacentHTML('afterbegin',funThoughtHTML()); }
  catch(e){ console.error(e); v.innerHTML='<div class="card pad"><h3>This page could not be drawn</h3><p class="hint" style="margin-top:6px">Something on this page is unexpected. Go back and try again; if it keeps happening, tell the super admin which page.</p><div class="hint" style="margin-top:8px;font-size:11px">'+esc(String((e&&e.message)||e))+'</div><button class="btn sm" style="margin-top:10px" onclick="go({name:\'dash\'})">Back to dashboard</button></div>'; }
}
function renderRoute(v){
  switch(ROUTE.name){
    case 'dash': v.innerHTML=viewDash(); wireDash(v); break;
    case 'inbox': v.innerHTML=viewInbox(); wireInbox(v); break;
    case 'new': v.innerHTML=viewNew(); wireNew(v); break;
    case 'queue': v.innerHTML=viewList(myQueue(),'Waiting on me','Requests that cannot move until you act.','Nothing is waiting on you','Requests land here the moment the person before you signs off.',(flowMyTurn().length+legacyAwaiting().length+flowAwaitingReply().length)>0)+flowSection('turn')+legacyAwaitingSection()+flowSection('awaiting'); wireList(v); wireFlowRows(v); break;
    case 'tasks': v.innerHTML=viewTasks(); wireList(v); wireTasks(v); break;
    case 'task': if(typingInView()&&$('#task-root',v)&&$('#task-root',v).dataset.id===ROUTE.id) break; v.innerHTML=viewTask(ROUTE.id); wireTask(v); break;
    case 'meetings': v.innerHTML=viewMeetings(); wireMeetings(v); break;
    case 'meeting': if(typingInView()&&$('#mt-root',v)&&$('#mt-root',v).dataset.id===ROUTE.id) break; v.innerHTML=viewMeeting(ROUTE.id); wireMeeting(v); break;
    case 'stuck': v.innerHTML=viewList(myStuck(),'Needs my input','An approver has asked you (or tagged you) for more before they will sign.','No one has asked you for anything','If an approver needs a clarification or tags you, it comes here.',flowTagged().length>0||myAmends().length>0)+amendMineSection()+flowSection('tagged'); wireList(v); wireFlowRows(v); wireAmendRows(v); break;
    case 'req': v.innerHTML=viewReq(); wireReq(v); break;
    case 'fun': if(!ME.owner){ROUTE={name:'dash'};return render();} if($('#fun-root',v)) break; /* a live event must not wipe what the owner is typing */ v.innerHTML=viewFun(); wireFun(v); break;
    case 'mine': v.innerHTML=viewList(DB.requests.filter(r=>r.requesterId===ME.id),'My requests','Everything you have raised.','You have not raised anything yet','Start with Raise a request.',flowMine().length>0)+flowSection('mine'); wireList(v); wireFlowRows(v); break;
    case 'running': v.innerHTML=flowSection('running')||'<div class="card"><div class="empty"><h3>Nothing in progress</h3><p class="hint">Every running ALDS / CNG file you can see would be listed here.</p></div></div>'; wireFlowRows(v);
      head('In progress','Every running file you can see — who it is with and at which stage'); break;
    case 'completed': v.innerHTML=flowSection('completed')||'<div class="card"><div class="empty"><h3>No completed files yet</h3><p class="hint">Files that reach the end of their flow are listed here.</p></div></div>'; wireFlowRows(v);
      head('Completed','Every file that reached the end of its flow'); break;
    case 'tpl': v.innerHTML=viewTpl(); wireTpl(v); break;
    case 'team': v.innerHTML=viewTeam(); wireTeam(v); break;
    case 'me': if(typingInView(v)&&$('#me-root',v)) break; v.innerHTML=viewMe(); wireMe(v); break;
    case 'org': v.innerHTML=viewOrg(); wireOrg(v); break;
    case 'find': v.innerHTML=viewFind(); wireFind(v); break;
    case 'person': v.innerHTML=viewPerson(ROUTE.id); wirePerson(v); break;
    case 'all': v.innerHTML=viewAll(); wireAll(v);
      head(ME.admin||ME.seeAll?'All requests':'Requests I can see',ME.admin||ME.seeAll?'One list for every file in the system: custom chains, PO / WO flows and requisitions':'One list for every file you raised, approve, or are on'); break;
    case 'report': v.innerHTML=viewReport(); wireReport(v); head('Reports','Filter the record and download it'); break;
    case 'usage': ensureUsage(); v.innerHTML=viewUsage(); wireUsage(v); break;
    case 'overview': ensureUsage(); v.innerHTML=viewOverview(); wireOverview(v); break;
    case 'assist': v.innerHTML=viewAssist(); wireAssist(v); break;
    case 'people': v.innerHTML=viewPeople(); wirePeople(v); head('People & masters','Directory, station master and the permanence rule'); break;
    case 'allotok': v.innerHTML=viewAllotOk(); wireAllotOk(v); if($('#ao-gar',v)) $('#ao-gar',v).onclick=()=>{ garudaTab='issue'; garudaIssueMode='approve'; go({name:'garuda'}); }; break;
    case 'garuda': if(!canUseGaruda()){ROUTE={name:'dash'};return render();} v.innerHTML=viewGaruda(); wireGaruda(v); head('Garuda — CNG stock','Item & station masters, and processed GRNs with QR codes'); break;
    case 'detail': v.innerHTML=viewDetail(ROUTE.id); wireDetail(v); break;
    case 'gate': v.innerHTML=viewGate(); wireGate(v); break;
    case 'gpreport': v.innerHTML=viewGpReport(); wireGpReport(v); break;
    case 'flowdetail': v.innerHTML=viewFlowDetail(ROUTE.id); wireFlowDetail(v);
      // always pull this one flow's latest state when it's opened, so a stale copy
      // (e.g. after the phone was asleep and missed a realtime update) self-corrects
      // without a full app restart. One lightweight query; guarded so it runs once per open.
      if(_flDetailFresh!==ROUTE.id){ _flDetailFresh=ROUTE.id; const _id=ROUTE.id;
        loadFlowsSome([_id]).then(()=>{ if(ROUTE.name==='flowdetail'&&ROUTE.id===_id) render(); }).catch(()=>{}); }
      break;
  }
}

/* ============================================================
   Dashboard
   ============================================================ */
const stat=(k,v,s,acc,nav)=>'<div class="card stat'+(nav?' tap':'')+'"'+(nav?' data-navk="'+esc(nav)+'" role="button" tabindex="0"':'')+' style="--acc:'+(acc||'var(--indigo)')+'"><div class="k">'+esc(k)+'</div><div class="v num">'+esc(String(v))+'</div><div class="hint">'+esc(s||'')+'</div></div>';
function tagFor(r){
  if(r.type==='requisition'&&r.acctPending&&r.status==='In Progress') return '<span class="tag t-prog">With Accounts</span>';
  const m={'In Progress':['t-prog','In progress'],'Approved':['t-ok','Approved'],'Rejected':['t-bad','Rejected'],'Info Requested':['t-hold','More details needed']};
  const x=m[r.status]||['t-wait',r.status]; return '<span class="tag '+x[0]+'">'+x[1]+'</span>';
}
function viewDash(){
  head('Dashboard','Good to see you, '+ME.name.split(' ')[0]);
  const all=visible(), mine=all.filter(r=>r.requesterId===ME.id), q=myQueue(), st=myStuck(), tk=myTasks();
  const open=all.filter(r=>r.status==='In Progress'||r.status==='Info Requested');
  const counts={'In Progress':all.filter(r=>r.status==='In Progress').length,'Info Requested':all.filter(r=>r.status==='Info Requested').length,
    'Approved':all.filter(r=>r.status==='Approved').length,'Rejected':all.filter(r=>r.status==='Rejected').length};
  const tot=Math.max(1,all.length), aged=open.filter(r=>daysBetween(r.createdAt,Date.now())>=7).length;
  const bars=Object.entries(counts).map(([k,v])=>{const c=k==='Approved'?'var(--seal)':k==='Rejected'?'var(--stop)':k==='Info Requested'?'var(--hold)':'var(--indigo)';
    return '<div style="margin-bottom:12px"><div class="row" style="justify-content:space-between;font-size:13px;margin-bottom:5px"><span>'+k+'</span><b class="num">'+v+'</b></div>'+
      '<div class="bar"><i style="width:'+Math.round(v/tot*100)+'%;background:'+c+'"></i></div></div>'}).join('');
  const line=r=>'<tr data-r="'+r.id+'"><td><b>'+esc(docTitle(r))+'</b><div class="hint">'+esc(typeLabel(r))+' · '+esc(r.ref)+' · '+esc(user(r.requesterId).name)+'</div></td>'+
    '<td class="hint num meta">'+daysBetween(r.createdAt,Date.now())+'d open</td><td class="meta">'+tagFor(r)+'</td></tr>';
  const warn=!pinOK(ME)?'<div class="banner hold"><div><b>Your PIN is not set for today.</b><div class="hint" style="color:var(--hold)">You cannot approve, reject or send anything back until you set it.</div></div><button class="btn hold sm" style="margin-left:auto" id="d-pin">Set PIN</button></div>':'';
  const flowTurn=flowMyTurn().length;
  const allotWarn=(allotOkCan()&&allotOkRows().length)?'<div class="banner hold"><div><b>'+allotOkRows().length+' Garuda allotment'+(allotOkRows().length===1?' is':'s are')+' waiting for your approval.</b><div class="hint" style="color:var(--hold)">Stickers marked allotted at a station. Either approver is enough.</div></div><button class="btn hold sm" style="margin-left:auto" id="d-allot">Open the list</button></div>':'';
  // recent activity merges the legacy request trail and the ALDS flow trail
  const flowFeed=[]; SETU_FLOWS().forEach(f=>f.audit.forEach(a=>flowFeed.push({ts:a.ts,actorName:a.actorName,action:a.action,detail:a.detail,ref:f.ref,flowId:f.id})));
  const feed=DB.audit.map(a=>({ts:a.ts,actorName:a.actorName,action:a.action,detail:a.detail,ref:a.ref,reqId:a.reqId}))
    .concat(flowFeed).sort((a,b)=>b.ts-a.ts).slice(0,16);
  return warn+allotWarn+'<div class="grid g4">'+
    stat('Waiting on me',q.length+flowTurn,(q.length+flowTurn)?'Act to unblock the chain':'You are all clear','var(--indigo)','queue')+
    stat(DB.wtReady?'My tasks':'Tasks given to me',tk.length+wtBadge(),(tk.length+wtBadge())?(DB.wtReady?'To do, or waiting for your rating':'Close these to unblock a manager'):'No task assigned to you','var(--cyan)','tasks')+
    stat('Needs my input',st.length+flowTagged().length,(st.length+flowTagged().length)?'Someone asked or tagged you':'Nothing sent back to you','var(--hold)','stuck')+
    stat('Open beyond 7 days',aged,'Out of '+open.length+' open requests',aged?'var(--stop)':'var(--seal)','all')+'</div>'+
  afDashHTML()+flowDashCard()+
  flowSection('tagged')+legacyAwaitingSection()+flowSection('awaiting')+
  (q.length||st.length
    ?'<div class="grid g2" style="margin-top:14px;align-items:start">'+
      (q.length?'<div class="card"><div class="row" style="padding:14px 18px;border-bottom:1px solid var(--line)"><h3>Waiting on me</h3><span class="tag t-prog" style="margin-left:auto">'+q.length+'</span></div><table class="cards"><tbody>'+q.map(line).join('')+'</tbody></table></div>':'')+
      (st.length?'<div class="card"><div class="row" style="padding:14px 18px;border-bottom:1px solid var(--line)"><h3>Sent back to me</h3><span class="tag t-hold" style="margin-left:auto">'+st.length+'</span></div><table class="cards"><tbody>'+st.map(r=>'<tr data-r="'+r.id+'"><td><b>'+esc(docTitle(r))+'</b><div class="hint">Stuck at step '+(r.infoStep+2)+' with '+esc(user(legacyAskerId(r)).name)+'</div></td></tr>').join('')+'</tbody></table></div>':'')+
     '</div>'
    :'<div class="card" style="margin-top:14px"><div class="empty" style="padding:26px 16px"><h3>Your desk is clear</h3><p class="hint">Requests appear here the moment the person before you signs off, and anything sent back to you lands here too.</p></div></div>')+
  '<div class="grid g2" style="margin-top:18px;align-items:start">'+
   '<div class="card pad"><h3 style="margin-bottom:14px">Where everything stands</h3>'+bars+'<div class="sep"></div><div class="row" style="justify-content:space-between"><span class="hint">'+all.length+' requests · '+mine.length+' raised by you</span>'+
     '<button class="btn ghost sm" id="d-all">Open all requests</button></div></div>'+
   '<div class="card"><div class="row" style="padding:16px 18px;border-bottom:1px solid var(--line)"><h3>Recent activity</h3></div>'+
     (feed.length?'<div style="max-height:330px;overflow:auto">'+feed.map(a=>'<div style="padding:11px 18px;border-bottom:1px solid var(--line);display:flex;gap:11px"><div class="av sm">'+inits(a.actorName)+'</div>'+
       '<div style="min-width:0"><div style="font-size:13.5px"><b>'+esc(a.actorName)+'</b> '+esc(a.action.toLowerCase())+' <a href="#" '+(a.flowId?'data-flowgo="'+a.flowId+'"':'data-r="'+a.reqId+'"')+'>'+esc(a.ref)+'</a></div>'+
       '<div class="hint">'+esc(fmtDT(a.ts))+(a.detail?' · '+esc(a.detail):'')+'</div></div></div>').join('')+'</div>'
      :'<div class="empty"><h3>No activity yet</h3><p class="hint">Raise the first request to start the record.</p></div>')+'</div></div>';
}
/* ALDS flows on the dashboard — visible to everyone, so the landing page reflects
   live flow activity even for people not sitting in a legacy approval chain. */
let dashQ='';   // dashboard quick-search text (flows + legacy by any number / file no.)
function flowDashCard(){
  const all=SETU_FLOWS(), running=all.filter(f=>f.status==='running').sort((a,b)=>b.createdAt-a.createdAt), done=all.filter(f=>f.status==='completed').length;
  const turn=flowMyTurn().length, recent=running.slice(0,8);
  return '<div class="card" style="margin-top:14px"><div class="row" style="padding:14px 18px;border-bottom:1px solid var(--line);flex-wrap:wrap;gap:6px"><h3>ALDS PO / WO flows</h3>'+
    '<span style="margin-left:auto"></span><button class="tag t-prog" data-go="running" type="button" style="cursor:pointer;border:0" title="Every file in progress — who it is with, at which stage">'+running.length+' in progress</button>'+
    '<button class="tag t-ok" data-go="completed" type="button" style="cursor:pointer;border:0" title="Every completed file">'+done+' completed</button>'+
    '<span class="hint" style="align-self:center">of '+all.length+'</span>'+(turn?'<span class="tag t-wait">'+turn+' waiting on you</span>':'')+'</div>'+
    '<div class="row" style="padding:10px 16px;border-bottom:1px solid var(--line);gap:8px;flex-wrap:wrap"><input id="d-flowq" type="search" placeholder="Search a number — indent / PO / WO / uploaded file no." style="flex:1;min-width:200px" value="'+esc(dashQ||'')+'"><span class="hint" id="d-flowcount" style="align-self:center"></span></div><div id="d-flowres"></div>'+
    (recent.length?'<table class="cards"><tbody>'+recent.map(f=>{
      return '<tr data-flowgo="'+f.id+'"><td>'+(flowRemark(f)?'<b>'+esc(remarkShort(flowRemark(f)))+'</b><div class="hint">'+esc(f.ref)+' · '+esc(flowHeadLabelF(f))+' · '+esc(f.division)+'</div>':'<b>'+esc(f.ref)+'</b> <span class="hint">'+esc(flowHeadLabelF(f))+' · '+esc(f.division)+'</span>')+
        '<div class="hint">'+esc(f.title||'(no number)')+' · by '+esc(user(f.requesterId).name)+'</div></td>'+
        '<td class="hint meta">'+esc(flowWhere(f))+'</td><td class="meta">'+(flowActionableByMe(f)?'<span class="tag t-prog">Your turn</span>':flowTaggedToMe(f)?'<span class="tag t-hold">Your input needed</span>':flowAwaitingMyReply(f)?'<span class="tag t-wait">Awaiting reply</span>':(flowCanEscalate(f)?'<span class="tag t-hold">Can escalate</span>':'<span class="tag t-wait">In progress</span>'))+'</td></tr>';}).join('')+'</tbody></table>'+
      (running.length>recent.length?'<div class="row" style="padding:10px 18px"><button class="btn ghost sm" id="d-flows" style="margin-left:auto">See all '+running.length+' flows</button></div>':'')
    :'<div class="empty" style="padding:22px 16px"><h3>No active flows</h3><p class="hint">ALDS indents and work orders appear here as they are raised — everyone can see them.</p></div>')+'</div>';
}
function wireDash(v){
  if($('#d-pin',v)) $('#d-pin',v).onclick=pinDialog;
  if($('#d-allot',v)) $('#d-allot',v).onclick=()=>go({name:'allotok'});
  if($('#d-all',v)) $('#d-all',v).onclick=()=>go({name:'all'});
  if($('#d-flows',v)) $('#d-flows',v).onclick=()=>go({name:'running'});
  $$('[data-go]',v).forEach(t=>t.onclick=()=>go({name:t.dataset.go}));
  // tappable summary tiles jump straight into their list
  $$('[data-navk]',v).forEach(b=>{ b.onclick=()=>go({name:b.dataset.navk});
    b.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); go({name:b.dataset.navk}); } }; });
  // quick search on the flows card — find any flow or request by number/file, jump straight to it
  const fq=$('#d-flowq',v), fres=$('#d-flowres',v);
  if(fq&&fres){
    const run=()=>{ const s=fq.value.trim().toLowerCase(); dashQ=fq.value; const c=$('#d-flowcount',v);
      if(s.length<2){ fres.innerHTML=''; if(c)c.textContent=''; return; }
      const fl=SETU_FLOWS().filter(f=>_flowHay(f).includes(s)).slice(0,8)
        .map(f=>({k:'flowdetail',id:f.id,ref:flowRemark(f)?remarkShort(flowRemark(f)):f.ref,sub:(flowRemark(f)?f.ref+' · ':'')+flowHeadLabelF(f)+' · '+(f.title||'(no number)')+' · '+flowWhere(f)}));
      const lg=DB.requests.filter(r=>_legHay(r).includes(s)).slice(0,6)
        .map(r=>({k:'detail',id:r.id,ref:r.ref,sub:typeLabel(r)+' · '+docTitle(r)}));
      const hits=fl.concat(lg).slice(0,10);
      if(c) c.textContent=hits.length?(hits.length+' match'+(hits.length===1?'':'es')):'No match';
      fres.innerHTML=hits.length?'<div class="results" style="padding:6px 10px;gap:4px">'+hits.map(h=>'<button data-gk="'+h.k+'" data-gid="'+esc(h.id)+'" style="text-align:left;width:100%"><div style="min-width:0"><b>'+esc(h.ref)+'</b><div class="hint">'+esc(h.sub)+'</div></div></button>').join('')+'</div>':'';
      $$('[data-gk]',fres).forEach(b=>b.onclick=()=>go({name:b.dataset.gk,id:b.dataset.gid}));
    };
    fq.oninput=run; if(dashQ) run();
  }
  $$('tr[data-r]',v).forEach(t=>t.onclick=()=>go({name:'detail',id:t.dataset.r}));
  $$('a[data-r]',v).forEach(a=>a.onclick=e=>{e.preventDefault();go({name:'detail',id:a.dataset.r})});
  $$('tr[data-flowgo]',v).forEach(t=>t.onclick=()=>go({name:'flowdetail',id:t.dataset.flowgo}));
  $$('a[data-flowgo]',v).forEach(a=>a.onclick=e=>{e.preventDefault();go({name:'flowdetail',id:a.dataset.flowgo})});
  wireFlowRows(v);   // the tagged / awaiting-reply flow sections on the dashboard
}

/* ============================================================
   Raise a request
   ============================================================ */
let draft=null, formTab='indent', hoRaisers={};
/* ALDS fixed-flow routing: when an ALDS request's division maps to a flow division
   (O&M / Project / Retail), the request is a fixed PO/WO flow — no approver chain is
   picked; the company hierarchy is applied automatically. ALDS Transport and every
   other department stay on the free-form chain. */
const FLOW_DIV_MAP={'ONM':'O&M','O&M':'O&M','Project':'Project','Retail':'Retail'};
const flowDivOf=d=>FLOW_DIV_MAP[d]||null;
const HO_KINDS=['HO','Admin expense','Admin','IT'];
const isFlowDraft=()=>!!(draft&&draft.f&&((draft.f.department==='ALDS'&&flowDivOf(draft.f.division))||draft.f.department==='CNG'||(draft.f.department==='HO'&&HO_KINDS.indexOf(draft.f.division)>-1)));
function viewNew(){
  head('Raise a request','Attach the ERP document, check what was read from it, then set the chain. ALDS O&M / Project / Retail follow their fixed flow automatically.');
  if(!draft||draft.type!==formTab) draft={type:formTab,files:[],support:[],chain:[],f:{category:'O&M'},conf:{},meta:{}};
  return '<div class="tabs"><button data-t="indent" class="'+(formTab==='indent'?'on':'')+'">Indent</button>'+
    '<button data-t="workorder" class="'+(formTab==='workorder'?'on':'')+'">Work order</button></div>'+
    '<div id="form-body">'+(formTab==='indent'?indentForm():woForm())+'</div>'+
    '<div class="row form-actions" style="margin-top:18px;gap:10px;flex-wrap:wrap"><button class="btn primary" id="n-send">Send for approval</button>'+
    '<button class="btn" id="n-clear">Clear form</button><span class="hint" id="n-note"></span></div>';
}
const txt=(id,label,val,conf,ph)=>'<div class="auto '+(conf||'')+'"><label for="'+id+'">'+esc(label)+(conf?'<span class="flag '+conf+'">'+(conf==='hi'?'from PDF':'check this')+'</span>':'')+'</label>'+
  '<input id="'+id+'" type="text" value="'+esc(val||'')+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+'></div>';
const area=(id,label,val,conf,ph)=>'<div class="auto '+(conf||'')+'"><label for="'+id+'">'+esc(label)+(conf?'<span class="flag '+conf+'">from PDF</span>':'')+'</label>'+
  '<textarea id="'+id+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+'>'+esc(val||'')+'</textarea></div>';
/* Department and Division — Department optional (blank = a normal custom chain); Division cascades from Department */
function orgFields(){
  const f=draft.f, divs=f.department?(DEPT_DIV[f.department]||[]):[];
  const req='<span style="color:var(--stop)">*</span>';
  // Division is mandatory only for ALDS (it selects the fixed flow); optional elsewhere.
  const divReq=(f.department==='HO'||f.department==='CNG')?'<span style="color:var(--stop)">*</span>':'<span class="hint" style="font-weight:400">optional'+(f.department==='ALDS'?' — pick one for the fixed PO/WO flow':'')+'</span>';
  return '<div class="grid g2">'+
    '<div><label for="o-dept">Department <span class="hint" style="font-weight:400">optional</span></label><select id="o-dept"><option value="">Choose… (optional)</option>'+
      DEPTS.map(d=>'<option '+(f.department===d?'selected':'')+'>'+esc(d)+'</option>').join('')+'</select></div>'+
    '<div><label for="o-div">'+(f.department==='HO'?'Kind':f.department==='CNG'?'Sub-division':'Division')+' '+divReq+'</label><select id="o-div"'+(f.department?'':' disabled')+'><option value="">'+(f.department==='CNG'?'Choose the sub-division…':f.department?'Choose… (optional)':'Pick a department first')+'</option>'+
      divs.map(x=>'<option '+(f.division===x?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></div></div>';
}
const uploadCard=()=>'<div class="card pad"><h3>The ERP document</h3><p class="hint" style="margin-top:5px">The indent or work order PDF the ERP generated. The fields below fill in from it — every one of them stays editable.</p><div id="n-files" style="margin-top:14px"></div></div>'+
  '<div class="card pad" id="n-supp-card"><h3>Supporting documents <span class="hint" style="font-weight:400">optional</span></h3>'+
  '<p class="hint" style="margin-top:5px">Quotations, comparison sheets, photos of the site or the equipment, a signed note — anything an approver would want alongside the ERP document. Photos are shrunk before upload, so send them straight from the phone.</p>'+
  '<div id="n-support" style="margin-top:14px"></div></div>';
function chainCard(){
  const tpl=myTemplates();
  return '<div class="card pad"><h3>Who signs it off</h3><p class="hint" style="margin-top:5px">Search anyone registered and add them in order. Each person gets it only once the one above has finished.</p>'+
  '<div style="margin-top:14px"><label for="n-tpl">Use a saved hierarchy</label>'+
  (tpl.length?'<select id="n-tpl"><option value="">Build it from scratch</option>'+tpl.map(t=>'<option value="'+t.id+'">'+esc(t.name)+' ('+t.steps.length+' step'+(t.steps.length===1?'':'s')+')'+(t.shared?' · shared':'')+'</option>').join('')+'</select><div class="hint">Manage these under Saved hierarchies.</div>'
    :'<div class="hint" style="margin-top:0">You have none saved yet. Build the chain below and a save button appears, or set them up under <button class="btn ghost sm" id="n-tpl-go" style="padding:0">Saved hierarchies</button>.</div>')+'</div>'+
  '<div class="finder" style="margin-top:14px"><label for="n-find">Add an approver</label><input id="n-find" type="text" placeholder="Name, email, designation or department" autocomplete="off"><div id="n-res"></div></div>'+
  '<div id="n-chain"></div><div id="n-tplsave" class="hide" style="margin-top:12px"><button class="btn sm" id="n-save-tpl">Save this chain as a hierarchy</button></div></div>';
}
/* the right column: the approver chain for a normal request, or — for an ALDS
   PO/WO flow — a note explaining the fixed hierarchy (no chain to build). */
function rightCol(){
  if(draft.f.department==='HO'){
    const k=draft.f.division;
    if(HO_KINDS.indexOf(k)<0) return '<div class="card pad"><h3>HO fixed flow</h3><p class="hint" style="margin-top:5px">Choose the <b>kind</b> (HO, Admin expense, Admin or IT). Each kind has its fixed people — you do not pick approvers.</p></div>';
    const R=hoRaisers[k];
    if(!R){ hoRaisers[k]=[]; rpc('ho_raisers',{p_kind:k}).then(x=>{ hoRaisers[k]=x||[]; if(ROUTE.name==='new') render(); }).catch(()=>{}); }
    const can=ME.owner||(R||[]).indexOf(ME.id)>-1;
    return '<div class="card pad"><h3>HO fixed flow · '+esc(k)+'</h3>'+
      '<p class="hint" style="margin-top:5px">'+(formTab==='indent'?'Indent':'Work order')+' check → '+(formTab==='indent'?'PO':'WO')+' (purchase → Jatin Vora → Nishant Bhandari) → Payment Advice (→ Nishant Bhandari / Prachi Khara) → Payment Desk. You do not pick approvers here.</p>'+
      (R&&R.length?'<div class="hint" style="margin-top:8px">Who can raise '+esc(k)+': <b>'+R.map(id=>esc(user(id).name)).join(', ')+'</b></div>':'')+
      (R&&R.length&&!can?'<div class="banner hold" style="margin-top:10px"><div><b>You are not one of the raisers for this kind.</b><div class="hint" style="color:var(--hold)">Pick another kind, or ask one of the people above to raise it.</div></div></div>':'')+'</div>';
  }
  if(isFlowDraft()){
    if(draft.f.department==='CNG'){
      return '<div class="card pad"><h3>Fixed approval flow</h3>'+
        '<p class="hint" style="margin-top:5px">This is a <b>CNG</b> indent, so it follows the company\'s fixed <b>CNG</b> approval flow — indent approval, PO/WO approval, then GRN. You do not pick approvers here.</p>'+
        (!(ME.owner||ME.cngIndent)?'<div class="banner hold" style="margin-top:10px"><div><b>You are not allowed to raise a CNG indent.</b><div class="hint" style="color:var(--hold)">An admin can allow it for you: People → your name → “Can raise CNG indent”.</div></div></div>':'')+
        (CNG_SUBS.indexOf(draft.f.division)>-1?'<div class="hint" style="margin-top:8px">Sub-division: <b>'+esc(draft.f.division)+'</b>. It decides who approves the GRN of every PO / WO under this indent.</div>'
          :'<div class="banner hold" style="margin-top:10px"><div><b>Choose the sub-division.</b><div class="hint" style="color:var(--hold)">Logistics, Operations, Maintenance, Project or Electrical — it decides who approves the GRN.</div></div></div>')+
        '<div class="hint" style="margin-top:10px">When you send it, the whole chain is built automatically and step 1 is signed with your daily PIN. Each approver can Approve or Hold; a Hold pauses it in place until it is resumed.</div></div>';
    }
    const hd=formTab==='indent'?'ALDS PO':'ALDS WO', div=flowDivOf(draft.f.division);
    return '<div class="card pad"><h3>Fixed approval flow</h3>'+
      '<p class="hint" style="margin-top:5px">This is an <b>'+esc(hd)+'</b> request in the <b>'+esc(div)+'</b> division, so it follows the company\'s fixed '+esc(hd)+' hierarchy. You do not pick approvers here.</p>'+
      '<div class="hint" style="margin-top:10px">When you send it, the whole chain is built automatically and step 1 is signed with your daily PIN. Everyone can watch its progress; each person acts only at their own point.</div></div>';
  }
  return chainCard();
}
function indentForm(){
  const f=draft.f,c=draft.conf;
  return '<div class="detail-grid"><div class="grid" style="gap:16px">'+uploadCard()+
   '<div class="card pad"><h3>Indent details</h3><div class="grid" style="gap:14px;margin-top:14px">'+
     orgFields()+
     '<div class="grid g2">'+txt('i-no','Indent number',f.indentNo,c.indentNo,'IH26605-007')+
       '<div><label for="i-cat">Category</label><select id="i-cat">'+['O&M','Project'].map(x=>'<option '+(f.category===x?'selected':'')+'>'+x+'</option>').join('')+'</select></div></div>'+
     '<div id="i-subcatwrap"></div>'+
     '<div id="i-sitewrap"></div>'+
     '<div class="grid g2"><div class="auto '+(c.indentDate||'')+'"><label for="i-date">Date of indent'+(c.indentDate?'<span class="flag hi">from PDF</span>':'')+'</label><input id="i-date" type="date" value="'+esc(f.indentDate||'')+'"></div>'+
       txt('i-erp','ERP prepared on (date & time)',f.erpCreated,c.erpCreated,'e.g. 05-JUN-2026 04:29 PM')+'</div>'+
     area('i-rem','Remarks',f.remarks,c.remarks,'What this indent is for.')+'</div></div></div><div>'+rightCol()+'</div></div>';
}
function woForm(){
  const f=draft.f,c=draft.conf;
  return '<div class="detail-grid"><div class="grid" style="gap:16px">'+uploadCard()+
   '<div class="card pad"><h3>Work order details</h3><div class="grid" style="gap:14px;margin-top:14px">'+
     orgFields()+
     '<div class="grid g2">'+txt('w-no','Work order number',f.orderNo,c.orderNo,'WW25121-001')+
       '<div class="auto '+(c.woDate||'')+'"><label for="w-date">Work order date'+(c.woDate?'<span class="flag hi">from PDF</span>':'')+'</label><input id="w-date" type="date" value="'+esc(f.woDate||'')+'"></div></div>'+
     txt('w-erp','ERP prepared on (date & time)',f.erpCreated,c.erpCreated,'e.g. 05-JUN-2026 04:29 PM')+
     '<div id="w-sitewrap"></div><div class="sep"></div><h4 style="font-size:12.5px;color:var(--steel);font-weight:600">VENDOR</h4>'+
     txt('w-vn','Vendor name',f.vendorName,c.vendorName)+area('w-va','Vendor address',f.vendorAddress,c.vendorAddress)+
     '<div class="grid g3">'+txt('w-vs','State',f.vendorState,c.vendorState)+txt('w-vsc','State code',f.vendorStateCode,c.vendorStateCode)+txt('w-vp','PAN',f.vendorPan,c.vendorPan)+'</div>'+
     '<div class="grid g2">'+txt('w-vg','GSTIN',f.vendorGstin,c.vendorGstin)+txt('w-vc','Contact',f.vendorContact,c.vendorContact)+'</div>'+
     '<div class="sep"></div>'+area('w-ba','Billing address',f.billingAddress,c.billingAddress)+
     '<div class="grid g3"><div class="auto '+(c.amountPre||'')+'"><label for="w-ap">Amount before GST'+(c.amountPre?'<span class="flag hi">from PDF</span>':'')+'</label><input id="w-ap" type="number" step="0.01" value="'+esc(f.amountPre)+'"></div>'+
       '<div class="auto '+(c.amountPost||'')+'"><label for="w-aq">Amount after GST'+(c.amountPost?'<span class="flag hi">from PDF</span>':'')+'</label><input id="w-aq" type="number" step="0.01" value="'+esc(f.amountPost)+'"></div>'+
       '<div><label>GST (derived)</label><input type="text" id="w-gst" readonly style="background:var(--surface-2)"></div></div><div id="w-gstwarn" class="hint"></div>'+
     '<div><label for="w-rem">Remarks</label><textarea id="w-rem" placeholder="Why this work order needs approval.">'+esc(f.remarks||'')+'</textarea><div class="hint">Work orders carry no remark field, so this one is yours to write.</div></div>'+
   '</div></div></div><div>'+rightCol()+'</div></div>';
}
function paintSubcat(mount){
  if(!mount) return;
  const f=draft.f, opts=(SUBCATEGORIES[f.category]||[]);
  if(!opts.length){ mount.innerHTML=''; f.subCategory=''; return; }
  mount.innerHTML='<div><label for="i-subcat">Sub-category <span class="hint" style="font-weight:400">optional</span></label>'+
    '<select id="i-subcat"><option value="">— none —</option>'+opts.map(x=>'<option '+(f.subCategory===x?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select>'+
    '<div class="hint">Pick one only if it applies — leave as “none” otherwise.</div></div>';
  $('#i-subcat',mount).onchange=e=>{f.subCategory=e.target.value};
}
function paintSite(mount){
  if(!mount) return;
  const f=draft.f, isProj=draft.type==='indent'&&f.category==='Project';
  if(isProj){
    mount.innerHTML='<label for="s-proj">Project</label><input id="s-proj" type="text" list="dl-proj" value="'+esc(f.projectName||'ALDS Project')+'" placeholder="ALDS Project">'+
      '<datalist id="dl-proj">'+DB.projects.map(p=>'<option value="'+esc(p)+'">').join('')+'</datalist><div class="hint">Type a new project name and the system remembers it for next time.</div>';
    if(!f.projectName) f.projectName='ALDS Project';
    $('#s-proj',mount).oninput=e=>{f.projectName=e.target.value}; return;
  }
  const c=draft.conf.site, how=draft.meta.siteHow;
  const note=how==='code'?'Matched on the ERP code printed on the document.':how==='name'?'Matched by name against the station master.'
    :how==='near'?'Close match only — confirm this is the right station.':how==='ambiguous'?'The document name matched more than one station. Pick the right one.'
    :how==='unmatched'?'Not found in the master. Kept as typed and flagged for the master.':'Search the station master, or type a station that is not in it yet.';
  mount.innerHTML='<div class="auto '+(c||'')+'"><label for="s-site">Site name'+(c?'<span class="flag '+c+'">'+(c==='hi'?'from PDF':'check this')+'</span>':'')+'</label>'+
    '<input id="s-site" type="text" list="dl-st" value="'+esc(f.siteName||'')+'" placeholder="Start typing a station name">'+
    '<datalist id="dl-st">'+STATIONS.map(s=>'<option value="'+esc(s.name)+'">'+esc(s.code+' · '+s.state)+'</option>').join('')+'</datalist>'+
    '<div class="hint" id="s-note">'+esc(note)+(f.siteCode?' — '+esc(f.siteCode)+(f.siteState?', '+esc(f.siteState):''):'')+'</div></div>';
  $('#s-site',mount).oninput=e=>{const v=e.target.value.trim(); f.siteName=v; const m=byName.get(v.toLowerCase());
    if(m){f.siteCode=m.code;f.siteState=m.state;$('#s-note',mount).textContent='Matched to '+m.code+', '+m.state+'.'}
    else{f.siteCode='';f.siteState='';$('#s-note',mount).textContent='Not in the master — saved as typed and flagged.'}};
}
function wireNew(v){
  $$('.tabs button',v).forEach(b=>b.onclick=()=>{formTab=b.dataset.t;draft=null;render()});
  const body=$('#form-body',v), f=draft.f;
  uploader($('#n-files',body),draft.files,{single:true,label:'Attach the indent or work order PDF',
    onChange:()=>{ if(typeof syncSupport==='function') syncSupport() },
    onFile:async(file)=>{
    if(extOf(file.name)!=='pdf') return;
    try{
      const res=await parseDocument(file,draft.type);
      if(res.detected&&res.detected!==draft.type) toast('That looks like '+(res.detected==='workorder'?'a work order':'an indent')+'. Switch tabs if this is the wrong page.','bad');
      Object.assign(draft.f,res.fields); Object.assign(draft.conf,res.conf); draft.meta.siteHow=res.fields._siteHow;
      if(!draft.f.remarks){const base=file.name.replace(/\.[^.]+$/,'').replace(/^[A-Za-z]{2}\d+-\d+-?/,'').replace(/[_-]+/g,' ').trim();
        if(base) draft.f.remarks=base.charAt(0).toUpperCase()+base.slice(1).toLowerCase()}
      const hits=Object.keys(res.conf).length;
      toast(hits?hits+' field'+(hits>1?'s':'')+' read from the document — check them before sending.':'Nothing could be read from that PDF. Fill the fields in by hand.',hits?'ok':'bad');
      render();
    }catch(e){ toast('Could not read that PDF. Fill the fields in by hand.','bad') }
  }});
  uploader($('#n-support',body),draft.support,{mode:'support'});
  /* supporting files wait for the ERP document, but the card is always visible so people know it exists */
  const syncSupport=()=>{ const d=$('#n-support .drop',body); if(!d) return; const ok=draft.files.length>0;
    d.classList.toggle('disabled',!ok);
    if(!ok) d.textContent='Attach the ERP document above first, then add quotations, photos, Excel or Word here'; };
  syncSupport();
  paintSite($('#i-sitewrap',body)||$('#w-sitewrap',body));
  paintSubcat($('#i-subcatwrap',body));
  const bind=(id,key,num)=>{const el=$(id,body);if(el)el.oninput=()=>{f[key]=num?(el.value===''?'':Number(el.value)):el.value}};
  bind('#i-no','indentNo');bind('#i-date','indentDate');bind('#i-rem','remarks');bind('#w-no','orderNo');bind('#w-date','woDate');bind('#w-vn','vendorName');bind('#w-va','vendorAddress');
  bind('#w-vs','vendorState');bind('#w-vsc','vendorStateCode');bind('#w-vp','vendorPan');bind('#w-vg','vendorGstin');bind('#w-vc','vendorContact');bind('#w-ba','billingAddress');bind('#w-rem','remarks');
  bind('#w-ap','amountPre',1);bind('#w-aq','amountPost',1);bind('#i-erp','erpCreated');bind('#w-erp','erpCreated');
  const cat=$('#i-cat',body); if(cat) cat.onchange=()=>{f.category=cat.value;f.subCategory='';paintSite($('#i-sitewrap',body));paintSubcat($('#i-subcatwrap',body))};
  // preload the ALDS hierarchy for this requester (editable), at most once per draft
  const tryAutoHierarchy=()=>{
    if(f.department!=='ALDS'||draft._autoApplied||isFlowDraft()) return;
    const spec=ORG_HIERARCHY[(ME.name||'').trim().toLowerCase()]; if(!spec) return;
    const ids=[], missing=[];
    spec.forEach(nm=>{ const u=findUserByName(nm); if(u) ids.push(u.id); else missing.push(nm); });
    if(!ids.length) return;
    draft.chain=ids; draft._autoApplied=true; paintChain();
    toast(missing.length
      ? 'Loaded your ALDS hierarchy. Not registered yet: '+missing.join(', ')+' — add them once their account exists.'
      : 'Loaded your ALDS hierarchy — edit if this one differs.', missing.length?'':'ok');
  };
  // Department → Division cascade
  const odept=$('#o-dept',body), odiv=$('#o-div',body);
  // re-render on change so the right column switches between the chain builder and the
  // fixed-flow note the moment an ALDS flow division is chosen (or cleared).
  if(odiv) odiv.onchange=()=>{ f.division=odiv.value; render(); };
  if(odept) odept.onchange=()=>{ f.department=odept.value; f.division=''; render(); };
  const gst=()=>{const g=$('#w-gst',body); if(!g) return; const a=Number(f.amountPre)||0,b=Number(f.amountPost)||0; g.value=(a&&b)?money(b-a):'—';
    const w=$('#w-gstwarn',body); w.textContent=(a&&b&&b<a)?'The after-GST amount is lower than the before-GST amount. Check both figures.':''; w.style.color=(a&&b&&b<a)?'var(--stop)':''};
  ['#w-ap','#w-aq'].forEach(s=>{const e=$(s,body);if(e)e.addEventListener('input',gst)}); gst();

  const find=$('#n-find',body), res=$('#n-res',body), tplSave=$('#n-tplsave',body);
  const showSave=()=>{if(tplSave)tplSave.classList.toggle('hide',draft.chain.length===0)};
  const paintChain=()=>{
    const c=$('#n-chain',body); if(!c) return; showSave();
    if(!draft.chain.length){c.innerHTML='<div class="empty" style="padding:26px 12px"><h3>No approvers yet</h3><p class="hint">A request needs at least one.</p></div>';return}
    c.innerHTML='<div class="picked"><div class="r" style="background:var(--surface-2)"><span class="seq">1</span><div class="av sm">'+inits(ME.name)+'</div><div><b>'+esc(ME.name)+'</b><div class="hint">You — raising this request</div></div></div>'+
      draft.chain.map((id,i)=>{const u=user(id);return '<div class="r"><span class="seq">'+(i+2)+'</span><div class="av sm">'+inits(u.name)+'</div><div class="who" style="min-width:0;flex:1"><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.role)+(u.dept?' · '+esc(u.dept):'')+'</div></div>'+
        '<span class="acts"><button class="btn sm" data-up="'+i+'" '+(i===0?'disabled':'')+'>↑</button><button class="btn sm" data-dn="'+i+'" '+(i===draft.chain.length-1?'disabled':'')+'>↓</button><button class="btn sm" data-rm="'+i+'">Remove</button></span></div>'}).join('')+'</div>';
    $$('[data-up]',c).forEach(b=>b.onclick=()=>{const i=+b.dataset.up;[draft.chain[i-1],draft.chain[i]]=[draft.chain[i],draft.chain[i-1]];paintChain()});
    $$('[data-dn]',c).forEach(b=>b.onclick=()=>{const i=+b.dataset.dn;[draft.chain[i+1],draft.chain[i]]=[draft.chain[i],draft.chain[i+1]];paintChain()});
    $$('[data-rm]',c).forEach(b=>b.onclick=()=>{draft.chain.splice(+b.dataset.rm,1);paintChain()});
  };
  paintChain();
  tryAutoHierarchy();   // if the PDF (or a kept draft) already set department = ALDS, preload the chain
  const tplSel=$('#n-tpl',body);
  if(tplSel) tplSel.onchange=()=>{const t=DB.templates.find(x=>x.id===tplSel.value); if(t){applyTemplate(t);paintChain();toast('Applied “'+t.name+'”. Adjust it if this one is different.','ok')}};
  if($('#n-tpl-go',body)) $('#n-tpl-go',body).onclick=()=>go({name:'tpl'});
  if($('#n-save-tpl',body)) $('#n-save-tpl',body).onclick=()=>saveTemplateDialog(draft.chain,()=>render());
  if(find) find.oninput=()=>{
    const q=find.value.trim().toLowerCase(); if(!q){res.innerHTML='';return}
    const hits=DB.users.filter(u=>u.active&&u.id!==ME.id&&!draft.chain.includes(u.id)&&(u.name+' '+u.email+' '+u.dept+' '+u.role).toLowerCase().includes(q)).slice(0,7);
    const mark=t=>{const s=String(t||''),i=s.toLowerCase().indexOf(q);return i<0?esc(s):esc(s.slice(0,i))+'<mark style="background:#FCEFB4">'+esc(s.slice(i,i+q.length))+'</mark>'+esc(s.slice(i+q.length))};
    res.innerHTML=hits.length?'<div class="results">'+hits.map(u=>'<button data-u="'+u.id+'"><div class="av sm">'+inits(u.name)+'</div><div style="min-width:0"><b>'+mark(u.name)+'</b><div class="hint">'+mark(u.role)+' | '+mark(u.dept)+'</div><div class="hint" style="font-size:12px">'+mark(u.email)+'</div></div></button>').join('')+'</div>'
      :'<div class="results"><div style="padding:12px 14px" class="hint">Nobody registered matches that.</div></div>';
    $$('.results button',res).forEach(b=>b.onclick=()=>{draft.chain.push(b.dataset.u);find.value='';res.innerHTML='';paintChain();find.focus()});
  };
  $('#n-clear',v).onclick=()=>{draft=null;render()};
  $('#n-send',v).onclick=()=>submit($('#n-note',v));
}
async function submit(note){
  const f=draft.f, t=draft.type; note.style.color='var(--stop)';
  // Division is only required for ALDS (it decides the fixed PO/WO flow vs Transport).
  // For every other department the request is a custom chain, so Division is optional.
  if(isFlowDraft()) return flowRaiseSubmit(note);
  if(t==='indent'){ if(!f.indentNo) return note.textContent='Indent number is needed.'; if(!f.indentDate) return note.textContent='Date of indent is needed.';
    if(f.category==='Project'){ if(!f.projectName) f.projectName='ALDS Project' } else if(!f.siteName) return note.textContent='Site name is needed.'; }
  else { if(!f.orderNo) return note.textContent='Work order number is needed.'; if(!f.woDate) return note.textContent='Work order date is needed.';
    if(!f.vendorName) return note.textContent='Vendor name is needed.'; if(!(Number(f.amountPost)>0)) return note.textContent='Amount after GST is needed.'; }
  if(!draft.files.length) return note.textContent='Attach the ERP document before sending.';
  if(!draft.chain.length) return note.textContent='Add at least one approver.';
  note.textContent='';
  const send=async()=>{
    busy(true);
    try{
      const id=await rpc('create_request',{p_type:t,p_fields:f,p_chain:draft.chain,p_files:filesPayload(draft.files).concat(filesPayload(draft.support))});
      await load(); draft=null; toast('Sent to '+user(DB.requests.find(r=>r.id===id).chain[0].userId).name+' for approval.','ok'); go({name:'detail',id});
    }catch(e){ fail(e) } finally{ busy(false) }
  };
  let dup=null;
  try{ dup=await rpc('doc_exists',{p_type:t,p_docno:String(t==='indent'?f.indentNo:f.orderNo)}) }catch(e){}
  if(dup&&dup.exists) return modal({title:'That number already exists',
    body:'<p style="margin-top:0"><b>'+esc(t==='indent'?f.indentNo:f.orderNo)+'</b> has already been raised'+(dup.visible?' as '+esc(dup.ref)+' by '+esc(dup.requester):' by someone else')+' on '+esc(fmtD(dup.created_at))+'.</p>'+
      '<p class="hint">Raising it twice puts two chains on one document. Continue only if that is intended.</p>',
    footer:'<button class="btn" data-x>Go back</button><button class="btn primary" id="dg">Raise it anyway</button>',
    onOpen:(v,c)=>{$('#dg',v).onclick=()=>{c();send()}}});
  send();
}
/* Raise an ALDS PO/WO fixed flow from the Raise-a-request form: same uploaded ERP
   document and read fields, but it creates the flow and signs step 1 (with the PIN)
   instead of building a chain. */
async function flowRaiseSubmit(note){
  const f=draft.f, t=draft.type; note.style.color='var(--stop)';
  const cng=f.department==='CNG', ho=f.department==='HO';
  const head=cng?'CNG':(t==='indent'?'PO':'WO'), div=cng?(f.division||''):ho?f.division:flowDivOf(f.division);
  const title=(t==='indent'?f.indentNo:f.orderNo)||'';
  if(cng&&CNG_SUBS.indexOf(div)<0) return note.textContent='Choose the CNG sub-division: Logistics, Operations, Maintenance, Project or Electrical.';
  if(t==='indent'){ if(!f.indentNo) return note.textContent='Indent number is needed.'; }
  else { if(!f.orderNo) return note.textContent='Work order number is needed.'; }
  if(!draft.files.length) return note.textContent='Attach the ERP document before sending.';
  note.textContent='';
  const files=filesPayload(draft.files).concat(filesPayload(draft.support));
  const run=async()=>{
    busy(true);
    try{
      // ONE atomic server call (flow_raise, migration 88): it creates the flow AND signs
      // step 1 ("Raise …") in a single transaction, with the raiser's PIN + the ERP file.
      // If anything fails, nothing is created — so "Raise …" can never be left pending on
      // the person who raised it, whatever the network does.
      const id=await rpc('flow_raise',{p_head:head,p_div:div,p_title:title.trim(),p_fields:f,p_pin:flowCall._pin,p_files:files});
      await load(); draft=null; busy(false);
      toast((cng?'CNG':(ho?'HO ':'ALDS ')+head)+' created and signed at step 1.','ok'); go({name:'flowdetail',id});
    }catch(e){ busy(false); fail(e); }
  };
  flowPinThen(run);
}

/* ============================================================
   Lists
   ============================================================ */
function stepLabel(r){
  if(r.status==='Approved') return 'Cleared all '+r.chain.length+' approvers';
  if(r.status==='Rejected'){const i=r.chain.findIndex(s=>s.status==='rejected');return i>-1?'Closed by '+user(r.chain[i].userId).name:'Closed'}
  if(r.status==='Info Requested') return user(legacyAskerId(r)).name+' asked for more';
  if(!r.chain[r.current]) return r.type==='requisition'&&r.acctPending?'All approvers signed — with Accounts':'No one left on the chain';
  return 'Step '+(r.current+2)+' of '+(r.chain.length+1)+' — with '+user(r.chain[r.current].userId).name;
}
function rowsHTML(list){
  return '<table class="cards"><thead><tr><th>Request</th><th>Type</th><th>Amount</th><th>Raised</th><th>Status</th><th>Position</th></tr></thead><tbody>'+
   list.map(r=>'<tr data-r="'+r.id+'"><td><b>'+esc(docTitle(r))+'</b> <span class="tag t-wait" style="font-size:10.5px">Custom chain</span><div class="hint">'+esc(r.ref)+' · '+esc(user(r.requesterId).name)+'</div></td><td class="hint meta">'+esc(typeLabel(r))+'</td>'+
   '<td class="num meta">'+(r.type==='workorder'?money(r.f.amountPost):'—')+'</td><td class="hint num meta">'+esc(fmtD(r.createdAt))+'</td><td class="meta">'+tagFor(r)+'</td><td class="hint pos">'+esc(stepLabel(r))+'</td></tr>').join('')+'</tbody></table>';
}
function viewList(list,t,s,et,es,hideEmpty){ head(t,s);
  // hideEmpty: the page has ALDS flow items below, so an "empty" message here would be misleading
  if(!list.length) return hideEmpty?'':'<div class="card"><div class="empty"><h3>'+esc(et)+'</h3><p class="hint">'+esc(es)+'</p></div></div>';
  return '<div class="card">'+rowsHTML(list.slice().sort((a,b)=>b.createdAt-a.createdAt))+'</div>'; }
const wireList=v=>$$('tr[data-r]',v).forEach(t=>t.onclick=()=>go({name:'detail',id:t.dataset.r}));
function viewTasks(){
  if(DB.wtReady) return viewWTasks();
  return viewLegacyTasks();
}
function viewLegacyTasks(inner){
  if(!inner) head('Tasks given to me','Work a manager has assigned you inside a request');
  const l=myTasks();
  if(!l.length) return inner?'': '<div class="card"><div class="empty"><h3>No tasks assigned to you</h3><p class="hint">When a manager breaks their step into pieces, your piece lands here.</p></div></div>';
  return '<div class="card"><table class="cards"><thead><tr><th>Request</th><th>Given by</th><th>Given</th><th>The task</th></tr></thead><tbody>'+
    l.map(r=>{const m=myOpenTask(r);return '<tr data-r="'+r.id+'"><td><b>'+esc(docTitle(r))+'</b><div class="hint">'+esc(typeLabel(r))+' · '+esc(r.ref)+'</div></td><td class="hint meta">from '+esc(user(m.step.userId).name)+'</td><td class="hint num meta">'+esc(fmtD(m.task.assignedAt))+'</td><td class="pos">'+esc(m.task.task)+'</td></tr>'}).join('')+'</tbody></table></div>';
}
let allF={q:'',status:'',type:'',month:'',date:'',pendWith:''};
// IST calendar day of a timestamp, as YYYY-MM-DD (matches the <input type=date>/month values)
const istDay=t=>t?new Date(t).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'}):'';
// shared month/date filter used by BOTH engines on the All requests page
const dateMatch=createdAt=>{ if(allF.date) return istDay(createdAt)===allF.date;
  if(allF.month) return istDay(createdAt).slice(0,7)===allF.month; return true; };
/* ============================================================
   v166 (138): All requests — ONE list (custom chains, PO / WO flows, requisitions), every filter, saved views.
   The filters only narrow what the database already let this person load; a saved view holds filter choices, never files.
   ============================================================ */
const AF0=()=>({q:'',kind:'',status:'',dept:'',stage:'',who:'',from:'',to:'',dec:'',vendor:'',by:'',amin:'',amax:'',pay:'',wait:'',decBy:'',held:false,amend:false,xc:false,paidGoods:false,goodsPay:false});
let AF=AF0(), afMore=false, afLimit=150, afView='', afLoadedFor='', afViewsBusy=false;
const AF_KIND=[['','All'],['po','PO'],['wo','WO'],['indent','Indent'],['req','Requisition']];
const AF_STATUS=[['progress','In progress'],['info','More details needed'],['hold','On hold'],['done','Completed / approved'],['rejected','Rejected'],['cancelled','Cancelled']];
const AF_DEC=[['approved','Approved'],['cond','Approved with a condition'],['info','Asked for more details'],['rejected','Rejected'],['hold','Put on hold']];
const AF_PAY=[['advance','Advance'],['credit','Credit'],['multiple','Multiple payment advice']];
const AF_WAIT=[['2','More than 2 days'],['5','More than 5 days'],['10','More than 10 days']];
const AF_TICK=[['held','Held by the raiser / on hold'],['amend','Has an amendment'],['xc','Cross-check or tag open'],['paidGoods','Paid, GRN / SRN pending'],['goodsPay','GRN / SRN done, payment pending']];
const AF_FLOWONLY={pay:1,paidGoods:1,goodsPay:1};                     // these mean something only on PO / WO flows
const afOff=k=>!!AF_FLOWONLY[k]&&(AF.kind==='indent'||AF.kind==='req');
const afKeep=()=>{ try{ localStorage.setItem('setu-af-'+ME.id,JSON.stringify(AF)); }catch(_){} };
const afRestore=()=>{ if(afLoadedFor===ME.id) return; afLoadedFor=ME.id; try{ const j=JSON.parse(localStorage.getItem('setu-af-'+ME.id)||'null'); if(j&&typeof j==='object') AF=Object.assign(AF0(),afClean(j)); }catch(_){} };
function afClean(j){ const b=AF0(), o={}; Object.keys(b).forEach(k=>{ if(j[k]==null) return; o[k]=typeof b[k]==='boolean'?!!j[k]:String(j[k]).slice(0,120); }); return o; }
const afSet=o=>{ const b=AF0(), out={}; Object.keys(b).forEach(k=>{ if(o[k]&&o[k]!==b[k]) out[k]=o[k]; }); return out; };   // only what is switched on
const afDeptOf=(dep,div)=>{ dep=String(dep||'').trim(); div=String(div||'').trim(); if(!dep&&!div) return ''; if(!dep||dep==='ALDS') return 'ALDS'+(div?' · '+div:''); return dep+(div&&div!==dep?' · '+div:''); };
function afItems(){
  const out=[], am=(DB.amends||[]);
  visible().forEach(r=>{ const f=r.f||{}, open=r.status==='In Progress'||r.status==='Info Requested', kind=r.type==='requisition'?'req':r.type==='indent'?'indent':'wo';
    const dept=kind==='req'?afDeptOf(f.department||f.unit,f.division):(f.category?afDeptOf(['O&M','Project','Retail'].indexOf(f.category)>-1?'ALDS':f.category,['O&M','Project','Retail'].indexOf(f.category)>-1?f.category:''):'');
    const hold=kind==='req'&&f.acct_hold&&open?f.acct_hold:null, h=open?holder(r):null;
    let holders=[]; if(open){ if(kind==='req'&&r.acctPending) holders=(r.acctUsers||[]).slice(); else if(r.status==='Info Requested'){ if(h&&h.id) holders=[h.id]; } else { const s=r.chain[r.current]; if(s) holders=[s.userId].concat(s.status==='pending'?(s.altUsers||[]):[]); } }
    let last=r.createdAt; r.chain.forEach(s=>{ if(s&&s.actedAt&&s.actedAt>last) last=s.actedAt; });
    const dec=[]; r.chain.forEach(s=>{ if(!s) return; if(s.status==='approved'&&!s.systemApproved) dec.push({k:'approved',by:s.userId}); else if(s.status==='conditional') dec.push({k:'cond',by:s.userId}); else if(s.status==='rejected') dec.push({k:'rejected',by:s.userId}); else if(s.status==='info') dec.push({k:'info',by:s.userId}); });
    if(r.status==='Info Requested'){ const a=legacyAskerId(r); if(a&&!dec.some(d=>d.k==='info'&&d.by===a)) dec.push({k:'info',by:a}); }
    if(hold) dec.push({k:'hold',by:hold.by||null,byName:hold.by_name||''});
    const amount=kind==='req'?Number(f.amount):kind==='wo'?Number(f.amountPost):NaN, vendor=String(f.vendorName||f.payee_name||'').trim();
    out.push({src:'legacy',id:r.id,kind,title:docTitle(r),ref:r.ref,kindLabel:typeLabel(r),dept,createdAt:r.createdAt,by:r.requesterId,
      status:hold?'hold':r.status==='In Progress'?'progress':r.status==='Info Requested'?'info':r.status==='Approved'?'done':'rejected',
      stages:open?[kind==='req'&&r.acctPending?'Accounts':'Approval']:[],holders,amount:isFinite(amount)&&amount>0?amount:null,vendor,pay:null,wait:open?daysBetween(last,Date.now()):0,dec,
      held:!!hold,amend:!!r.amendId||am.some(m=>m.engine==='legacy'&&m.requestId===r.id),xc:open&&(r.status==='Info Requested'||r.chain.some(s=>s&&s.isDetour&&(s.status==='waiting'||s.status==='pending'))),paidGoods:false,goodsPay:false,
      where:stepLabel(r),tag:hold?'<span class="tag t-hold">On hold</span>':tagFor(r),text:[docTitle(r),r.ref,user(r.requesterId).name,dept,vendor,f.remarks,f.purpose,f.indentNo,f.orderNo,f.siteName,f.projectName,f.payee_code,f.work].filter(Boolean).join(' ').toLowerCase()});
  });
  SETU_FLOWS().forEach(f=>{ const F=f.fields||{}, live=flowLives(f), run=f.status==='running', dept=afDeptOf(f.department,f.division);
    const stages=[...new Set(live.map(s=>s.stage).filter(Boolean))], holders=[...new Set(live.reduce((a,s)=>a.concat(s.actors),[]))];
    const dec=[]; f.steps.forEach(s=>{ if(s.status==='done'&&s.actedBy&&!s.systemApproved){ if(s.dataVal&&s.dataVal.condition) dec.push({k:'cond',by:s.actedBy}); else if(s.action==='approve') dec.push({k:'approved',by:s.actedBy}); }
      if((s.infoRequested||s.infoAt)&&s.infoBy) dec.push({k:'info',by:s.infoBy}); if(s.onHold) dec.push({k:'hold',by:s.holdBy||null}); });
    if(f.held) dec.push({k:'hold',by:f.heldBy||null});
    (f.audit||[]).forEach(a=>{ if(/^Rejected/i.test(a.action||'')) dec.push({k:'rejected',by:null,byName:a.actorName||''}); });
    const pay=f.steps.filter(s=>/^pay\d*$/.test(s.branch||'')), goods=f.steps.filter(s=>s.branch==='goods'), allDone=L=>L.length>0&&L.every(s=>s.status==='done'||s.status==='skipped');
    const amount=Number(F.amountPost||F.amount), vendor=String(F.vendorName||'').trim(), held=flowHeld(f)||live.some(s=>s.onHold), info=live.some(s=>s.infoRequested);
    const extra=Object.keys(F).map(k=>F[k]).filter(v=>typeof v==='string'||typeof v==='number').join(' '), who=holders.map(id=>user(id).name);
    out.push({src:'flow',id:f.id,kind:f.head==='WO'?'wo':'po',title:flowRemark(f)?remarkShort(flowRemark(f)):(f.title||f.ref),ref:f.ref,kindLabel:flowHeadLabelF(f),dept,createdAt:f.createdAt,by:f.requesterId,
      status:f.status==='completed'?'done':f.status==='cancelled'?'cancelled':held?'hold':info?'info':'progress',
      stages:run?stages:[],holders:run?holders:[],amount:isFinite(amount)&&amount>0?amount:null,vendor,pay:f.paGate&&(f.paTerms||f.paType)?{terms:f.paTerms,type:f.paType}:null,wait:run?flowWaitDays(f):0,dec,
      held:run&&held,amend:!!f.amendId||am.some(m=>m.engine==='flow'&&m.requestId===f.id),xc:run&&(info||f.steps.some(s=>s.isDetour&&(s.status==='pending'||s.status==='waiting'))),
      paidGoods:run&&allDone(pay)&&goods.length>0&&!allDone(goods),goodsPay:run&&allDone(goods)&&pay.length>0&&!allDone(pay),
      where:flowWhere(f)+(who.length?' — with '+who.slice(0,3).join(', ')+(who.length>3?' +'+(who.length-3):''):''),sub:f.title||'',
      tag:flowStatusTag(f)+(flowActionableByMe(f)?'<div class="hint" style="color:var(--indigo)">Your turn</div>':flowTaggedToMe(f)?'<div class="hint tag-me">Your input needed</div>':''),
      text:[f.ref,f.title,flowRemark(f),user(f.requesterId).name,dept,flowHeadLabelF(f),extra].filter(Boolean).join(' ').toLowerCase()});
  });
  return out.sort((a,b)=>b.createdAt-a.createdAt);
}
// does one item pass a set of filters? (skip = leave one filter out, to count the choices of that filter)
function afPass(it,F){
  if(F.kind&&it.kind!==F.kind) return false;
  if(F.status&&it.status!==F.status) return false;
  if(F.dept&&it.dept!==F.dept) return false;
  if(F.stage&&it.stages.indexOf(F.stage)<0) return false;
  if(F.who&&it.holders.indexOf(F.who)<0) return false;
  if(F.from||F.to){ const d=istDay(it.createdAt); if(F.from&&d<F.from) return false; if(F.to&&d>F.to) return false; }
  if(F.dec||F.decBy){ const nm=F.decBy?user(F.decBy).name:''; if(!it.dec.some(d=>(!F.dec||d.k===F.dec)&&(!F.decBy||d.by===F.decBy||(!d.by&&d.byName&&d.byName===nm)))) return false; }
  if(F.vendor&&it.vendor.toLowerCase()!==F.vendor.toLowerCase()) return false;
  if(F.by&&it.by!==F.by) return false;
  if(F.amin!==''&&F.amin!=null&&!isNaN(Number(F.amin))&&(it.amount==null||it.amount<Number(F.amin))) return false;
  if(F.amax!==''&&F.amax!=null&&!isNaN(Number(F.amax))&&(it.amount==null||it.amount>Number(F.amax))) return false;
  const fo=k=>!!AF_FLOWONLY[k]&&(F.kind==='indent'||F.kind==='req');
  if(F.pay&&!fo('pay')){ if(!it.pay) return false; if(F.pay==='multiple'?it.pay.type!=='multiple':it.pay.terms!==F.pay) return false; }
  if(F.wait&&!(it.wait>Number(F.wait))) return false;
  if(F.held&&!it.held) return false; if(F.amend&&!it.amend) return false; if(F.xc&&!it.xc) return false;
  if(F.paidGoods&&!fo('paidGoods')&&!it.paidGoods) return false; if(F.goodsPay&&!fo('goodsPay')&&!it.goodsPay) return false;
  if(F.q){ const q=String(F.q).trim().toLowerCase(); if(q&&it.text.indexOf(q)<0) return false; }
  return true;
}
const afList=(F,items)=>(items||afItems()).filter(it=>afPass(it,F||AF));
// the chips under the filters: [key, text]
function afChips(F){ const c=[], lab=(L,v)=>{ const x=L.find(y=>y[0]===v); return x?x[1]:v; };
  if(F.q) c.push(['q','“'+F.q+'”']); if(F.kind) c.push(['kind',lab(AF_KIND,F.kind)]); if(F.status) c.push(['status',lab(AF_STATUS,F.status)]); if(F.dept) c.push(['dept',F.dept]); if(F.stage) c.push(['stage','Stage: '+F.stage]);
  if(F.who) c.push(['who','With '+user(F.who).name]);
  if(F.from||F.to) c.push(['dates',F.from&&F.to?(F.from===F.to?dOn(F.from):dOn(F.from)+' to '+dOn(F.to)):F.from?'From '+dOn(F.from):'Up to '+dOn(F.to)]);
  if(F.dec) c.push(['dec',lab(AF_DEC,F.dec)]); if(F.decBy) c.push(['decBy','Decision by '+user(F.decBy).name]); if(F.vendor) c.push(['vendor','Vendor: '+F.vendor]); if(F.by) c.push(['by','Raised by '+user(F.by).name]);
  if(F.amin!==''||F.amax!=='') c.push(['amt',F.amin!==''&&F.amax!==''?money(F.amin)+' to '+money(F.amax):F.amin!==''?'Above '+money(F.amin):'Up to '+money(F.amax)]);
  if(F.pay) c.push(['pay',lab(AF_PAY,F.pay)]); if(F.wait) c.push(['wait','On the desk more than '+F.wait+' days']);
  AF_TICK.forEach(t=>{ if(F[t[0]]) c.push([t[0],t[1]]); });
  return c; }
function afRowsHTML(L){ return L.map(it=>'<button type="button" class="filerow af-row" data-afgo="'+it.src+':'+it.id+'" style="width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--line);border-radius:0;cursor:pointer;padding:12px 16px;align-items:flex-start">'+
    '<div style="min-width:0;flex:1"><b>'+esc(it.title)+'</b>'+
    '<div class="hint">'+esc(it.ref)+' · '+esc(it.kindLabel)+(it.dept?' · '+esc(it.dept):'')+(it.amount!=null?' · '+esc(money(it.amount)):'')+(it.vendor?' · '+esc(it.vendor):'')+'</div>'+
    '<div class="hint">'+(it.sub?esc(it.sub)+' · ':'')+'Raised '+esc(fmtD(it.createdAt))+' by '+esc(user(it.by).name)+'</div>'+
    '<div class="hint">'+esc(it.where)+(it.wait>0&&(it.status==='progress'||it.status==='info'||it.status==='hold')?' · on this desk '+it.wait+' day'+(it.wait===1?'':'s'):'')+'</div></div>'+
    '<div style="text-align:right;flex:none">'+it.tag+'</div></button>').join(''); }
function afResultsHTML(items){ const L=afList(AF,items), n=items.length;
  return '<div class="row" style="padding:14px 18px;gap:8px;flex-wrap:wrap"><h3 style="flex:1;margin:0">Results</h3><span class="tag t-prog" id="af-count">'+L.length+' of '+n+'</span></div>'+
    (L.length?afRowsHTML(L.slice(0,afLimit))+(L.length>afLimit?'<div class="row" style="padding:12px 16px;border-top:1px solid var(--line)"><span class="hint" style="flex:1">Showing the first '+afLimit+' of '+L.length+'. Narrow the filters, or</span><button class="btn sm" id="af-moreRows">Show more</button></div>':'')
      :'<div class="empty" style="padding:26px 16px"><h3>'+(n?'Nothing matches these filters':'Nothing to show yet')+'</h3><p class="hint">'+(n?'Take one filter off, or tap Clear all.':'Files you raise, approve or are tagged on are listed here.')+'</p></div>'); }
function afChipsHTML(){ const c=afChips(AF);
  return c.length?'<span class="hint" style="margin:0">Showing:</span>'+c.map(x=>'<span class="tag t-prog" style="display:inline-flex;gap:6px;align-items:center">'+esc(x[1])+' <button type="button" data-afrm="'+x[0]+'" style="border:0;background:none;cursor:pointer;font-size:13px;line-height:1;padding:0;color:inherit" aria-label="Remove">✕</button></span>').join('')+'<button type="button" class="btn ghost sm" id="af-clear">Clear all</button>':''; }
function afLoadViews(){ if(DB.views||afViewsBusy||!ME) return; afViewsBusy=true;
  SB.from('saved_views').select('*').eq('user_id',ME.id).order('created_at').then(r=>{ afViewsBusy=false; if(r.error){ DB.views=[]; DB.viewsOff=true; } else { DB.views=(r.data||[]).map(x=>({id:x.id,name:x.name,f:afClean(x.filters||{})})); DB.viewsOff=false; }
    if(ROUTE.name==='all'||ROUTE.name==='dash'){ if(!typingInView()) render(); } },()=>{ afViewsBusy=false; DB.views=[]; DB.viewsOff=true; }); }
const afSame=(a,b)=>JSON.stringify(afSet(a))===JSON.stringify(afSet(b));
function viewAll(){
  afRestore(); afLoadViews();
  const items=afItems(), uniq=(fn)=>[...new Set(items.reduce((a,it)=>a.concat(fn(it)),[]).filter(Boolean))];
  const depts=uniq(it=>[it.dept]).sort(), stages=uniq(it=>it.stages).sort((a,b)=>{const ia=STAGE_ORDER.indexOf(a),ib=STAGE_ORDER.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib)||a.localeCompare(b);});
  const byName=(a,b)=>user(a).name.localeCompare(user(b).name), whos=uniq(it=>it.holders).sort(byName), raisers=uniq(it=>[it.by]).sort(byName), decBys=uniq(it=>it.dec.map(d=>d.by)).sort(byName);
  const vend={}; items.forEach(it=>{ if(it.vendor){ const k=it.vendor.toLowerCase(); if(!vend[k]) vend[k]=it.vendor; } }); const vendors=Object.keys(vend).sort().map(k=>vend[k]);
  // a pick that no longer exists in the data would hide everything without showing why
  if(AF.dept&&depts.indexOf(AF.dept)<0) AF.dept=''; if(AF.stage&&stages.indexOf(AF.stage)<0) AF.stage=''; if(AF.who&&whos.indexOf(AF.who)<0) AF.who=''; if(AF.by&&raisers.indexOf(AF.by)<0) AF.by='';
  if(AF.decBy&&decBys.indexOf(AF.decBy)<0) AF.decBy=''; if(AF.vendor&&!vend[AF.vendor.toLowerCase()]) AF.vendor='';
  const on=afChips(AF).length, moreOn=['vendor','by','pay','wait','decBy'].filter(k=>AF[k]).length+(AF.amin!==''||AF.amax!==''?1:0)+AF_TICK.filter(t=>AF[t[0]]).length;
  const sel=(id,first,opts,val,dis)=>'<select id="'+id+'"'+(dis?' disabled title="Not for this kind of file"':'')+'><option value="">'+esc(first)+'</option>'+opts.map(o=>{ const v=Array.isArray(o)?o[0]:o, t=Array.isArray(o)?o[1]:o; return '<option value="'+esc(v)+'" '+(String(val)===String(v)?'selected':'')+'>'+esc(t)+'</option>'; }).join('')+'</select>';
  const fld=(l,h)=>'<div><label>'+l+'</label>'+h+'</div>', people=L=>L.map(id=>[id,user(id).name]);
  const T=DAY(), wk=(()=>{ const d=new Date(T+'T00:00:00'); d.setDate(d.getDate()-((d.getDay()+6)%7)); return d.toLocaleDateString('en-CA'); })(), mo=T.slice(0,8)+'01';
  const lm=(()=>{ const d=new Date(mo+'T00:00:00'); d.setDate(0); const e=d.toLocaleDateString('en-CA'); return [e.slice(0,8)+'01',e]; })();
  const quick=[['today','Today',T,T],['week','Week',wk,T],['month','Month',mo,T],['last','Last month',lm[0],lm[1]]];
  const views=DB.views||[], cur=views.find(x=>x.id===afView), curSame=cur&&afSame(cur.f,AF), canX=ME.admin||ME.seeAll||ME.owner;
  return '<div id="af-root"><div class="card pad" style="margin-bottom:16px">'+
    (views.length?'<div class="row" id="af-views" style="gap:8px;flex-wrap:wrap;margin-bottom:12px;align-items:center"><span class="hint" style="margin:0">My views:</span>'+views.map(x=>'<button type="button" class="btn sm'+(afSame(x.f,AF)?' primary':'')+'" data-afv="'+x.id+'">'+esc(x.name)+'</button>').join('')+'</div>':'')+
    '<div class="row" style="gap:10px;flex-wrap:wrap"><input id="af-q" type="text" style="flex:1;min-width:200px" placeholder="Search remark, FLOW / PO / WO / REQ number, vendor, site or person" value="'+esc(AF.q)+'" autocomplete="off">'+
      '<button type="button" class="btn sm" id="af-more">Filters'+(moreOn?' · '+moreOn+' on':'')+' '+(afMore?'▴':'▾')+'</button>'+(canX?'<button type="button" class="btn sm" id="af-x">⬇ Excel</button>':'')+'</div>'+
    '<div class="seg" id="af-kind" style="margin-top:12px;flex-wrap:wrap">'+AF_KIND.map(k=>'<button type="button" data-afk="'+k[0]+'" class="'+(AF.kind===k[0]?'on':'')+'">'+k[1]+'</button>').join('')+'</div>'+
    '<div class="af-grid">'+fld('Status',sel('af-status','Every status',AF_STATUS,AF.status))+fld('Department / division',sel('af-dept','Every department',depts,AF.dept))+fld('Stage',sel('af-stage','All stages',stages,AF.stage))+fld('Waiting on (whose desk)',sel('af-who','Anyone',people(whos),AF.who))+
      fld('Raised from','<input id="af-from" type="date" value="'+esc(AF.from)+'">')+fld('Raised to','<input id="af-to" type="date" value="'+esc(AF.to)+'">')+
      '<div class="af-wide"><label>Quick dates</label><div class="seg af-quick">'+quick.map(x=>'<button type="button" data-afd="'+x[2]+'|'+x[3]+'" class="'+(AF.from===x[2]&&AF.to===x[3]?'on':'')+'">'+x[1]+'</button>').join('')+'</div></div>'+
      fld('Decision on the file',sel('af-dec','Any decision',AF_DEC,AF.dec))+'</div>'+
    (afMore?'<div id="af-morebox" style="border-top:1px dashed var(--line-2);margin-top:14px;padding-top:4px"><div class="af-grid">'+
      fld('Vendor',sel('af-vendor','Any vendor',vendors,vend[(AF.vendor||'').toLowerCase()]||''))+fld('Raised by',sel('af-by','Anyone',people(raisers),AF.by))+
      fld('Amount (₹)','<div style="display:flex;gap:6px"><input id="af-amin" type="number" min="0" step="1" placeholder="from" value="'+esc(AF.amin)+'" style="min-width:0;flex:1"><input id="af-amax" type="number" min="0" step="1" placeholder="to" value="'+esc(AF.amax)+'" style="min-width:0;flex:1"></div>')+
      fld('Payment terms',sel('af-pay','Any',AF_PAY,AF.pay,afOff('pay')))+fld('Waiting on the same desk',sel('af-wait','Any time',AF_WAIT,AF.wait))+fld('Decision by',sel('af-decBy','Anyone',people(decBys),AF.decBy))+'</div>'+
      '<div style="display:flex;gap:8px 18px;flex-wrap:wrap;margin-top:12px">'+AF_TICK.map(t=>'<label style="display:inline-flex;gap:7px;align-items:center;font-weight:400;margin:0'+(afOff(t[0])?';opacity:.45':'')+'"><input type="checkbox" data-aft="'+t[0]+'" '+(AF[t[0]]?'checked':'')+(afOff(t[0])?' disabled':'')+' style="width:auto">'+t[1]+'</label>').join('')+'</div>'+
      '<p class="hint" style="margin:10px 0 0">Vendor and amount are known for work orders and requisitions, and for a PO only where they were entered. Greyed-out choices do not apply to the kind of file chosen above.</p></div>':'')+
    '<div class="row" id="af-chips" style="gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center">'+afChipsHTML()+'</div>'+
    (DB.viewsOff?'':'<div class="row" id="af-savebar" style="gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center">'+
      (on&&!views.some(x=>afSame(x.f,AF))?'<button type="button" class="btn sm" id="af-save">＋ Save this view</button>':'')+
      (cur?'<span class="hint" style="margin:0">View “'+esc(cur.name)+'”:</span>'+(curSame?'':'<button type="button" class="btn sm ghost" id="af-vupd">Update it with these filters</button>')+'<button type="button" class="btn sm ghost" id="af-vren">Rename</button><button type="button" class="btn sm ghost" id="af-vdel">Delete</button>':'')+
      (!cur&&!on&&!views.length?'<span class="hint" style="margin:0">Set the filters you use often, then save them as a view. It will show on your Dashboard.</span>':'')+'</div>')+
  '</div><div class="card" id="af-res">'+afResultsHTML(items)+'</div></div>';
}
function wireAll(v){
  const root=$('#af-root',v); if(!root) return;
  // drawn on the next tick, once: a box being removed mid-redraw fires its own change / blur and would ask for a second redraw
  const redo=()=>{ afLimit=150; afKeep(); if(wireAll._t) return; wireAll._t=setTimeout(()=>{ wireAll._t=0; if(ROUTE.name==='all') render(); },0); };
  const soft=()=>{ afLimit=150; afKeep(); const items=afItems(); $('#af-res',v).innerHTML=afResultsHTML(items); $('#af-chips',v).innerHTML=afChipsHTML(); wireRes(); wireChips(); };
  const wireRes=()=>{ $$('[data-afgo]',v).forEach(b=>b.onclick=()=>{ const p=b.dataset.afgo.split(':'); go({name:p[0]==='flow'?'flowdetail':'detail',id:p[1]}); }); const m=$('#af-moreRows',v); if(m) m.onclick=()=>{ afLimit+=150; const items=afItems(); $('#af-res',v).innerHTML=afResultsHTML(items); wireRes(); }; };
  const drop=k=>{ if(k==='dates'){ AF.from=''; AF.to=''; } else if(k==='amt'){ AF.amin=''; AF.amax=''; } else AF[k]=AF0()[k]; };
  const wireChips=()=>{ $$('[data-afrm]',v).forEach(b=>b.onclick=()=>{ drop(b.dataset.afrm); redo(); }); const c=$('#af-clear',v); if(c) c.onclick=()=>{ AF=AF0(); afView=''; redo(); }; };
  wireRes(); wireChips();
  $('#af-q',v).oninput=e=>{ AF.q=e.target.value; soft(); };
  $('#af-more',v).onclick=()=>{ afMore=!afMore; render(); };
  $$('[data-afk]',v).forEach(b=>b.onclick=()=>{ AF.kind=b.dataset.afk; redo(); });
  [['af-status','status'],['af-dept','dept'],['af-stage','stage'],['af-who','who'],['af-dec','dec'],['af-vendor','vendor'],['af-by','by'],['af-pay','pay'],['af-wait','wait'],['af-decBy','decBy'],['af-from','from'],['af-to','to'],['af-amin','amin'],['af-amax','amax']]
    .forEach(x=>{ const el=$('#'+x[0],v); if(el) el.onchange=()=>{ AF[x[1]]=el.value; if(x[1]==='from'&&AF.to&&AF.from>AF.to) AF.to=AF.from; if(x[1]==='to'&&AF.from&&AF.to&&AF.to<AF.from) AF.from=AF.to; redo(); }; });
  $$('[data-afd]',v).forEach(b=>b.onclick=()=>{ const p=b.dataset.afd.split('|'); if(AF.from===p[0]&&AF.to===p[1]){ AF.from=''; AF.to=''; } else { AF.from=p[0]; AF.to=p[1]; } redo(); });
  $$('[data-aft]',v).forEach(b=>b.onchange=()=>{ AF[b.dataset.aft]=b.checked; redo(); });
  $$('#af-views [data-afv]',v).forEach(b=>b.onclick=()=>{ const x=(DB.views||[]).find(y=>y.id===b.dataset.afv); if(!x) return; AF=Object.assign(AF0(),x.f); afView=x.id; afMore=false; redo(); });
  const nameBox=(title,val,goLbl,run)=>modal({title,body:'<label for="afv-name">Name of the view</label><input id="afv-name" type="text" maxlength="40" value="'+esc(val||'')+'" placeholder="e.g. Project POs above 5 lakh" autocomplete="off"><p class="hint" style="margin:8px 0 0">It shows on your Dashboard with a live count, and here as a quick button. Only you see your views.</p><div id="afv-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="afv-go">'+goLbl+'</button>',
    onOpen:(m,close)=>{ setTimeout(()=>{ try{ $('#afv-name',m).focus(); }catch(_){} },60); $('#afv-go',m).onclick=async()=>{ try{ $('#afv-go',m).disabled=true; const id=await run($('#afv-name',m).value); DB.views=null; afView=id||afView; close(); toast('Saved.','ok'); afLoadViews(); }catch(e){ $('#afv-go',m).disabled=false; $('#afv-err',m).textContent=(e.message||'').replace(/^.*?: /,''); } }; }});
  const cur=(DB.views||[]).find(x=>x.id===afView);
  if($('#af-save',v)) $('#af-save',v).onclick=()=>nameBox('Save this view','','Save',nm=>rpc('view_save',{p_name:nm,p_filters:afSet(AF)}));
  if($('#af-vren',v)&&cur) $('#af-vren',v).onclick=()=>nameBox('Rename the view',cur.name,'Save',nm=>rpc('view_save',{p_name:nm,p_filters:afSet(cur.f),p_id:cur.id}));
  if($('#af-vupd',v)&&cur) $('#af-vupd',v).onclick=async()=>{ try{ await rpc('view_save',{p_name:cur.name,p_filters:afSet(AF),p_id:cur.id}); DB.views=null; toast('View updated.','ok'); afLoadViews(); }catch(e){ fail(e); } };
  if($('#af-vdel',v)&&cur) $('#af-vdel',v).onclick=()=>modal({title:'Delete the view “'+cur.name+'”?',body:'<p style="margin:0">Only the saved filters are removed. No file is touched.</p>',footer:'<button class="btn" data-x>Keep it</button><button class="btn primary" id="afv-del">Delete</button>',
    onOpen:(m,close)=>{ $('#afv-del',m).onclick=async()=>{ try{ await rpc('view_delete',{p_id:cur.id}); DB.views=null; afView=''; close(); toast('View deleted.','ok'); afLoadViews(); }catch(e){ close(); fail(e); } }; }});
  if($('#af-x',v)) $('#af-x',v).onclick=()=>{ const L=afList(AF), lab=(A,k)=>{ const x=A.find(y=>y[0]===k); return x?x[1]:k; };
    const A=[['Reference','Kind','Title / remark','Department','Raised on','Raised by','Status','Stage','Waiting on','Days on this desk','Amount','Vendor','Payment terms','Where it is']];
    L.forEach(it=>A.push([it.ref,it.kindLabel,it.title,it.dept,fmtD(it.createdAt),user(it.by).name,lab(AF_STATUS,it.status),it.stages.join(' + '),it.holders.map(id=>user(id).name).join(', '),it.wait||'',it.amount==null?'':it.amount,it.vendor,it.pay?((it.pay.terms==='advance'?'Advance':it.pay.terms==='credit'?'Credit':'')+(it.pay.type==='multiple'?' · Multiple':it.pay.type==='single'?' · Single':'')):'',it.where]));
    const F=afChips(AF).map(x=>[x[1]]), wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(A),'Files'); XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Filters used']].concat(F.length?F:[['None — everything you can see']])),'Filters');
    XLSX.writeFile(wb,'setu-files-'+DAY()+'.xlsx'); toast(L.length+' file'+(L.length===1?'':'s')+' downloaded.','ok'); };
}
// the Dashboard: one tile per saved view, with a live count
function afDashHTML(){ afLoadViews(); const V=DB.views||[]; if(!V.length) return ''; const items=afItems();
  return '<div class="card" style="margin-top:14px" id="af-dash"><div class="row" style="padding:14px 18px;border-bottom:1px solid var(--line)"><h3>My saved views</h3></div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;padding:14px 16px">'+
    V.map(x=>'<button type="button" data-afdash="'+x.id+'" style="text-align:left;border:1px solid var(--line-2);background:var(--surface);border-radius:12px;padding:12px 14px;cursor:pointer"><div class="num" style="font-size:24px;font-weight:700;color:var(--indigo)">'+afList(Object.assign(AF0(),x.f),items).length+'</div><div style="font-weight:600;margin-top:2px">'+esc(x.name)+'</div><div class="hint" style="margin-top:2px">'+esc(afChips(Object.assign(AF0(),x.f)).map(c=>c[1]).slice(0,3).join(' · '))+'</div></button>').join('')+'</div></div>'; }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-afdash]'); if(!b) return; const x=(DB.views||[]).find(y=>y.id===b.dataset.afdash); if(!x) return; afRestore(); AF=Object.assign(AF0(),x.f); afView=x.id; afMore=false; afLimit=150; afKeep(); go({name:'all'}); });

/* ============================================================
   Detail — the chain, sub-branches, decisions
   ============================================================ */
function subBranchHTML(r,s){
  const tsk=tasksOf(s); if(!tsk.length) return ''; const open=openTasks(s).length, first=user(s.userId).name.split(' ')[0];
  return '<div class="sub"><div class="sub-h">'+esc(first)+' split this step into '+tsk.length+' task'+(tsk.length===1?'':'s')+(open?' — '+open+' still open, so the chain cannot move':' — all closed, waiting for '+esc(first)+' to approve')+'</div>'+
    tsk.map(t=>{const u=user(t.userId);const tg={open:'<span class="tag t-prog">Working on it</span>',done:'<span class="tag t-ok">Done</span>',cannot:'<span class="tag t-bad">Could not do it</span>',withdrawn:'<span class="tag t-wait">Withdrawn</span>'}[t.status]||'';
      return '<div class="subrow"><div class="av sm">'+inits(u.name)+'</div><div style="min-width:0;flex:1"><div class="row" style="gap:8px"><b style="font-size:13.5px">'+esc(u.name)+'</b><span class="hint">'+esc(u.role||'')+'</span><span style="margin-left:auto">'+tg+'</span></div>'+
        '<div style="font-size:13.5px;margin-top:2px">'+esc(t.task)+'</div><div class="hint">Given '+esc(fmtDT(t.assignedAt))+(t.closedAt?' · closed '+esc(fmtDT(t.closedAt)):'')+'</div>'+
        (t.note?'<div class="said" style="margin-top:6px">'+esc(t.note)+'</div>':'')+fileListHTML(t.files)+'</div></div>'}).join('')+'</div>';
}
function viewDetail(id){
  const r=DB.requests.find(x=>x.id===id);
  if(!r) return '<div class="card"><div class="empty"><h3>That request is not visible to you</h3><p class="hint">It may have been raised in a chain you are not part of.</p></div></div>';
  head(r.type!=='requisition'&&remarkClean(r.f.remarks)?remarkClean(r.f.remarks):docTitle(r),'Custom chain · '+typeLabel(r)+' · '+(r.type!=='requisition'&&remarkClean(r.f.remarks)?docNo(r)+' · ':'')+r.ref+' · raised by '+user(r.requesterId).name+' on '+fmtD(r.createdAt));
  const mine=isMyTurn(r), info=needsMyInfo(r), f=r.f, mt=myOpenTask(r), am=amendOpen('legacy',r.id);
  const mayExtend=(r.requesterId===ME.id||ME.admin||ME.owner)&&r.status!=='Rejected'&&!(r.chainLocked&&!ME.owner);
  let banner='';
  if(mayExtend&&r.status==='Approved') banner='<div class="banner hold"><div><b>This closed after only '+r.chain.length+' approver'+(r.chain.length>1?'s':'')+'.</b><div class="hint" style="color:var(--hold)">If more people still need to sign, add them — the request reopens and moves to the next one. Reopening is recorded.</div></div><button class="btn hold sm" style="margin-left:auto" id="d-extend">Add approvers</button></div>';
  else if(mayExtend&&r.status==='In Progress'&&!holder(r)) banner='<div class="banner hold"><div><b>This request has no one left to act on it.</b><div class="hint" style="color:var(--hold)">Add the next approver(s) to keep it moving.</div></div><button class="btn hold sm" style="margin-left:auto" id="d-extend">Add approvers</button></div>';
  if(mt) banner='<div class="banner live"><div><b>You have a task on this request.</b><div class="hint">Close it below and it goes back to '+esc(user(r.chain[mt.stepIndex].userId).name)+'.</div></div></div>';
  else if(mine) banner='<div class="banner live"><div><b>This is with you.</b><div class="hint">Everyone after you is locked out until you act. Open the attached document before signing.</div></div></div>';
  else if(info) banner='<div class="banner hold"><div><b>'+esc(user(legacyAskerId(r)).name)+' has asked you for more.</b><div class="hint">Reply at step '+(r.infoStep+2)+' below. The chain picks up where it stopped.</div></div></div>';
  else if(r.status==='Info Requested'&&r.chain[r.infoStep]&&r.chain[r.infoStep].userId===ME.id){ const tg=infoTargets(r), who=tg.length?tg.map(id=>user(id).name).join(', '):user(r.requesterId).name, done=(r.infoReplies||[]).length;
    banner='<div class="banner hold"><div><b>You asked '+esc(who)+' for more.</b><div class="hint">'+(tg.length>1?done+' of '+tg.length+' have replied. ':'')+'It comes back to you once '+(tg.length>1?'everyone has':'they have')+' responded.</div></div></div>'; }
  else if(r.status==='In Progress'&&r.chain[r.current]) banner='<div class="banner live"><div><b>With '+esc(user(r.chain[r.current].userId).name)+' at step '+(r.current+2)+'.</b><div class="hint">You can follow the whole chain, but only the holder can act.</div></div></div>';
  if(am) banner=amendBannerHTML(am);
  if(r.type==='requisition'&&r.acctPending&&r.status==='In Progress') banner=acctNeedsChoice(r)
    ?'<div class="banner hold"><div><b>All approvers have signed — choose who in Accounts will close this slip.</b><div class="hint" style="color:var(--hold)">'+(r.requesterId===ME.id?'Pick the accounts person below; it goes to them straight away.':esc(user(r.requesterId).name)+' (who raised it) picks the accounts person; it then goes to them.')+'</div></div></div>'
    :'<div class="banner live"><div><b>All approvers have signed — pending with Accounts: '+esc(acctNames(r))+'.</b><div class="hint">They fill the approved amount, cash / cheque and the voucher / cheque no.; then the slip closes.</div></div></div>';

  let nodes='<div class="node done"><div class="dot">1</div><div class="body"><div class="row"><div><h4>'+esc(user(r.requesterId).name)+'</h4><div class="meta">'+esc(user(r.requesterId).role)+(user(r.requesterId).dept?' · '+esc(user(r.requesterId).dept):'')+' — raised this request</div></div>'+
    '<span class="tag t-ok" style="margin-left:auto">Raised</span></div><div class="meta" style="margin-top:6px">'+esc(fmtDT(r.createdAt))+'</div>'+fileListHTML(r.files)+'</div></div>';
  r.chain.forEach((s,i)=>{
    const u=user(s.userId), prevDept=deptAt(r,i-1), thisDept=deptAt(r,i);
    if(thisDept&&prevDept&&thisDept!==prevDept) nodes+='<div class="handover"><span>'+esc(prevDept)+'</span><i></i><b>'+esc(thisDept)+'</b></div>';
    const live=(r.status==='In Progress'&&i===r.current)||(r.status==='Info Requested'&&i===r.infoStep);
    // 'info' = this approver asked for more: it's with the tagged person / requester now, so
    // show this node muted ("parked") and say clearly who it's pending with
    const altNames=(s.status==='pending'||s.status==='waiting')&&s.altUsers&&s.altUsers.length?' / '+s.altUsers.map(id=>user(id).name).join(' / '):'';
    const cls=s.status==='approved'?'done':s.status==='conditional'?'done cond':s.status==='rejected'?'stop':s.status==='info'?'parked':live?'live':s.status==='waiting'?'locked':'';
    let parkedWith='';
    if(s.status==='info'&&r.infoParked){ const tg=legacyActiveTag(r), tu=tg?user(tg):user(r.requesterId);   // 121: the question waits behind a cross-check
      parkedWith='<div class="pending-with tagged" style="margin-top:7px">On hold for the cross-check above <span class="pw-sub">· then back to <b>'+esc(tu.name)+'</b> to reply to '+esc(u.name)+'</span></div>'+legacyReplyThread(r); }
    else if(s.status==='info'){ const h=holder(r); parkedWith='<div class="pending-with tagged" style="margin-top:7px">Pending with <b>'+esc(h?h.name:'the requester')+'</b> <span class="pw-sub">· asked by '+esc(u.name)+'</span></div>'+legacyTagChain(r)+legacyReplyThread(r); }
    let tag={approved:'<span class="tag t-ok">Approved</span>',conditional:'<span class="tag t-ok">Approved with a condition</span>',rejected:'<span class="tag t-bad">Rejected</span>',info:'<span class="tag t-wait">Asked for more — waiting</span>',
      pending:stepBlocked(s)?'<span class="tag t-hold">Work given out</span>':'<span class="tag t-prog">Holding it now</span>',waiting:'<span class="tag t-wait">Waiting turn</span>'}[s.status]||'';
    if(s.systemApproved) tag='<span class="tag t-ok" style="background:var(--indigo);color:#fff">System Approved — by super admin</span>';
    if(s.erpDone) tag+=' <span class="tag t-ok">ERP ✓</span>';
    const dot=(s.status==='approved'||s.status==='conditional')?'✓':s.status==='rejected'?'✕':s.status==='info'?'?':String(i+2);
    let ownerLegacyBtn='';
    if(ME.owner&&(r.status==='In Progress'||r.status==='Info Requested')&&(s.status==='pending'||s.status==='waiting'||s.status==='info'))
      ownerLegacyBtn='<button class="btn ghost sm" data-sys="'+i+'" style="color:var(--indigo);padding:2px 9px">⚡ System-approve to here</button>';
    else if(ME.owner&&(s.status==='approved'||s.status==='conditional'||s.status==='rejected'))
      ownerLegacyBtn='<button class="btn ghost sm" data-rwd="'+i+'" style="color:var(--hold);padding:2px 9px">↩ Reopen from here</button>';
    let detourLegBtn='';
    const askHere=s.status==='info'&&r.status==='Info Requested'&&!r.infoParked;   // 121: a question is open at this step → a cross-check added here goes first
    if((r.status==='In Progress'||r.status==='Info Requested')&&!r.amendId&&!(r.chainLocked&&!ME.owner)&&(s.status==='pending'||s.status==='waiting'||askHere)&&(r.requesterId===ME.id||ME.admin||ME.owner||(askHere&&needsMyInfo(r))))
      detourLegBtn='<button class="btn ghost sm" data-ldetour="'+i+'" style="color:var(--indigo);padding:2px 9px">↪ Add cross-check'+(askHere?' first':'')+'</button>';
    const sysBtn=(ownerLegacyBtn||detourLegBtn)?'<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap">'+ownerLegacyBtn+detourLegBtn+'</div>':'';
    nodes+='<div class="node '+cls+'" id="step-'+i+'"'+(s.isDetour?' style="margin-left:22px;border-left:3px solid var(--indigo);padding-left:12px"':'')+'><div class="dot">'+dot+'</div><div class="body"><div class="row"><div><h4>'+(s.isDetour?'<span class="tag" style="font-size:10px;background:var(--indigo);color:#fff;border-color:var(--indigo)">↪ CROSS-CHECK</span> ':'')+(s.kind==='bills'?'Upload the bills — ':s.kind==='acct1'?'Accounts — ':s.kind==='chain'?'Chooses the approvers — ':'')+esc(u.name)+esc(altNames)+(altNames?' <span class="hint" style="font-weight:400">(either one)</span>':'')+(isManager(u)?' <span class="hint" style="font-weight:400">· manager</span>':'')+'</h4><div class="meta">'+esc(u.role)+(u.dept?' · '+esc(u.dept):'')+'</div></div><span style="margin-left:auto">'+tag+'</span></div>'+
      parkedWith+(s.actedAt?'<div class="meta" style="margin-top:6px">'+esc(fmtDT(s.actedAt))+'</div>':'')+(s.condition?'<div class="said"><b>Condition:</b> '+esc(s.condition)+'</div>':'')+(s.remark&&!s.systemApproved?'<div class="said">'+esc(s.remark)+'</div>':'')+
      (s.status==='waiting'?'<div class="meta" style="margin-top:6px">Opens once step '+(i+1)+' is done.</div>':'')+
      (s.erpDone?'<div class="meta" style="margin-top:6px;color:var(--seal)">ERP entered'+(s.erpDoneBy?' by '+esc(user(s.erpDoneBy).name):'')+(s.erpDoneAt?' · '+esc(fmtDT(s.erpDoneAt)):'')+'</div>':'')+
      fileListHTML(s.files)+subBranchHTML(r,s)+sysBtn+'</div></div>';
  });
  if(r.type==='requisition'){ const ap=r.f.approval, live=r.acctPending&&r.status==='In Progress';
    nodes+='<div class="node '+(ap?'done':live?'live':'locked')+'"><div class="dot">'+(ap?'✓':'₹')+'</div><div class="body"><div class="row"><div><h4>Accounts</h4><div class="meta">'+esc(ap?(ap.by_name||''):acctNames(r))+'</div></div><span style="margin-left:auto">'+
      (ap?'<span class="tag t-ok">Completed</span>':live?(acctNeedsChoice(r)?'<span class="tag t-hold">Raiser to choose the person</span>':(reqV2(r)&&r.f.acct_hold?'<span class="tag t-hold">On hold</span>':'<span class="tag t-prog">Pending with them now</span>')):'<span class="tag t-wait">After the last approver</span>')+'</span></div>'+
      (reqV2(r)&&live&&r.f.acct_hold?'<div class="meta" style="margin-top:6px;color:var(--hold)">On hold: '+esc(r.f.acct_hold.reason||'')+'</div>':'')+
      (ap?'<div class="meta" style="margin-top:6px">'+esc(money(ap.amount))+' · '+(reqV2(r)?'payment UTR attached':esc(ap.method==='cheque'?'Cheque':'Cash')+' '+esc(ap.ref||''))+(ap.at?' · '+esc(fmtDT(ap.at)):'')+'</div>':'')+'</div></div>'; }
  const notes=r.notes.length?'<div class="card pad" style="margin-top:16px"><h3>Notes</h3>'+r.notes.map(n=>'<div style="display:flex;gap:11px;padding:11px 0;border-bottom:1px solid var(--line)"><div class="av sm">'+inits(user(n.userId).name)+'</div><div><div style="font-size:13.5px"><b>'+esc(user(n.userId).name)+'</b> <span class="hint">'+esc(fmtDT(n.ts))+'</span></div><div style="white-space:pre-wrap">'+esc(n.text)+'</div></div></div>').join('')+'</div>':'';

  let panel='';
  if(mt){
    panel='<div class="card pad" style="border-color:var(--indigo)"><h3>Your task</h3><p class="hint" style="margin-top:5px">'+esc(user(r.chain[mt.stepIndex].userId).name)+' gave you this. It is not an approval — when you close it, it goes back to them.</p>'+
      '<div class="said" style="margin:12px 0 0;border-left-color:var(--indigo)">'+esc(mt.task.task)+'</div><div style="margin-top:14px"><label for="k-note">What you did, or why you cannot</label><textarea id="k-note" placeholder="Keep it short but specific."></textarea></div>'+
      '<div style="margin-top:12px"><label>Attach anything</label><div id="k-files"></div></div><div class="sep"></div><div class="grid" style="gap:9px"><button class="btn ok" id="k-done">Mark it done</button><button class="btn bad" id="k-cant">I cannot do this</button></div>'+
      '<div class="hint" style="margin-top:11px">No PIN needed — only the approval itself is signed.</div></div>';
  } else if(mine&&reqStepKind(r)==='chain'){
    const acc=acctNames(r);
    panel='<div class="card pad" style="border-color:var(--indigo)" id="rc-panel"><h3>Choose the approvers</h3><p class="hint" style="margin-top:5px">Your HOD and Accounts have approved. Add the people who must approve next, in order. <b>Nishant Bhandari</b> is always added after them. You can also add nobody.</p>'+
      '<div id="rc-chain" style="margin-top:10px"></div><div id="rc-find" style="margin-top:8px"></div>'+
      '<div class="hint" style="margin-top:10px">Then: '+(r.f.department==='ALDS'?'Jai Singhal → ':'')+'Nishant Bhandari → Accounts ('+esc(acc)+') pays and attaches the UTR.</div>'+
      '<div id="rc-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div><button class="btn primary" id="rc-go" style="width:100%;margin-top:12px">Send to the approvers</button></div>';
  } else if(mine&&r.chain[r.current]&&r.chain[r.current].kind==='bills'){
    panel='<div class="card pad" style="border-color:var(--indigo)"><h3>Upload the bills</h3><p class="hint" style="margin-top:5px">Your requisition was approved. Attach the bills / receipts; it then goes to the Payment Desk.</p>'+
      '<div style="margin-top:12px"><div id="bl-files"></div></div><div id="bl-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>'+
      '<button class="btn primary" id="bl-go" style="width:100%;margin-top:12px">Submit the bills</button></div>';
  } else if(mine){
    const step=r.chain[r.current], blocked=stepBlocked(step), team=teamOf(ME.id), closed=tasksOf(step).filter(t=>t.status!=='open'&&t.status!=='withdrawn').length, given=tasksOf(step).filter(t=>t.status!=='withdrawn').length;
    const acct1=reqStepKind(r)==='acct1';
    panel='<div class="card pad"><h3>'+(acct1?'Accounts — first approval':'Your decision')+'</h3><p class="hint" style="margin-top:5px">'+(acct1?'Enter the ledger balance and Dr / Cr. After you, it goes back to '+esc(user(r.requesterId).name)+' to choose the approvers, and it comes to you again at the end for the payment.':r.current+1===r.chain.length?(r.type==='requisition'?(reqV2(r)?'You are the last approver. Approving sends it to Accounts for the payment.':'You are the last approver. Approving sends it to Accounts for the amount and voucher / cheque.'):'You are the last approver. Approving closes this out.'):'Approving passes it to '+esc(user(r.chain[r.current+1].userId).name)+'.')+'</p>'+
      (isManager(ME)?'<div class="sep"></div><div class="row" style="justify-content:space-between"><div><b style="font-size:13.5px">Your team</b><div class="hint">'+(given?closed+' of '+given+' tasks closed':'Hand out the internal work before you sign.')+'</div></div>'+
        '<button class="btn sm" id="a-assign" '+(team.length?'':'disabled title="Confirm your team first"')+'>Give work to someone</button></div>'+(team.length?'':'<div class="hint" style="color:var(--hold);margin-top:8px">Nobody is on your team yet. Add them under My team.</div>'):'')+
      (blocked?'<div class="banner hold" style="margin-top:14px"><div><b>'+openTasks(step).length+' task still open.</b><div class="hint" style="color:var(--hold)">You can approve once your team has closed everything you gave out.</div></div></div>':'')+
      (acct1?'<div class="grid g2" style="gap:12px;margin-top:14px" id="lg-box"><div><label for="lg-bal">Ledger balance (₹) <span style="color:var(--stop)">*</span></label><input id="lg-bal" type="number" step="0.01" inputmode="decimal"></div><div><label for="lg-dc">Dr / Cr <span style="color:var(--stop)">*</span></label><select id="lg-dc"><option value="">Choose…</option><option value="dr">Dr</option><option value="cr">Cr</option></select></div></div><div id="lg-err" style="color:var(--stop);font-size:13px;margin-top:6px"></div>':'')+
      '<div style="margin-top:14px"><label for="d-rem">Remarks</label><textarea id="d-rem" placeholder="What you checked and what you are relying on."></textarea></div><div style="margin-top:12px"><label>Attach anything</label><div id="d-files"></div></div><div class="sep"></div>'+
      '<div class="grid" style="gap:9px"><button class="btn ok" id="a-ok" '+(blocked?'disabled':'')+'>Approve and pass on</button>'+(acct1?'':'<button class="btn" id="a-cond" '+(blocked?'disabled':'')+'>Approve with a condition</button>')+
      '<button class="btn hold" id="a-info">Ask the requester for more</button>'+(r.type!=='requisition'?'<button class="btn" id="a-amend">✎ Ask for an amendment</button>':'')+'<button class="btn bad" id="a-no">Reject and close</button></div>'+
      '<div class="hint" style="margin-top:11px">The ERP document cannot be changed from here. If it is wrong, reject it and have it reissued.</div></div>';
  } else if(info){
    const tg=infoTargets(r), idx=tg.indexOf(ME.id), more=tg.length>1&&idx>-1&&idx<tg.length-1, asker=user(legacyAskerId(r));
    panel='<div class="card pad" style="border-color:var(--hold)"><h3>'+(tg.length>1?'You were tagged to check':'Reply to step '+(r.infoStep+2))+'</h3>'+
      '<p class="hint" style="margin-top:5px">'+esc(asker.name)+' asked:</p><div class="banner hold" style="margin-top:8px"><div>'+esc(r.chain[r.infoStep].remark||'—')+'</div></div>'+
      legacyTagChain(r)+legacyReplyThread(r)+
      '<div style="margin-top:14px"><label for="i-reply">Your reply</label><textarea id="i-reply" placeholder="Answer what was asked."></textarea></div><div style="margin-top:12px"><label>Add documents</label><div id="i-files"></div></div>'+
      '<div class="hint" style="margin-top:10px">'+(more?'After you reply it goes to the next person in the order above.':'You are last — after you reply it goes back to '+esc(asker.name)+'. Earlier approvals stand.')+'</div>'+
      '<button class="btn primary" id="i-send" style="width:100%;margin-top:12px">Send reply</button></div>';
  } else if(legacyTagged(r)){
    const active=legacyActiveTag(r);
    panel='<div class="card pad"><h3>You are tagged — not your turn yet</h3>'+
      '<p class="hint" style="margin-top:5px">'+esc(user(legacyAskerId(r)).name)+' asked: <b>'+esc(r.chain[r.infoStep].remark||'')+'</b></p>'+legacyTagChain(r)+legacyReplyThread(r)+
      '<p class="hint" style="margin-top:10px">'+(active?'It comes to you after <b>'+esc(user(active).name)+'</b> replies. You will get a notification.':'You have already replied.')+'</p></div>';
  } else {
    const h=holder(r);
    panel='<div class="card pad"><h3>'+(h?'Sitting with '+esc(h.name):'Closed')+'</h3><p class="hint" style="margin-top:6px">'+(h?'Nothing for you to do until it reaches you.':(r.status==='Approved'?'Approved by everyone in the chain on '+esc(fmtD(r.closedAt))+'.':'Closed on '+esc(fmtD(r.closedAt))+'. Raise a fresh request if the document is reissued.'))+'</p>'+
      ((r.requesterId===ME.id||ME.admin||ME.owner)&&r.status==='Approved'?'<div class="sep"></div><button class="btn sm" id="d-extend2">Add more approvers</button>':'')+
      (inChain(r)||ME.admin?'<div class="sep"></div><label for="nt">Leave a note</label><textarea id="nt" placeholder="A comment for the chain. It does not move the request."></textarea><button class="btn sm" id="ntb" style="margin-top:9px">Post note</button>':'')+'</div>';
  }
  const facts=r.type==='requisition'?reqFactsHTML(r):'<div class="card pad" style="margin-bottom:16px">'+(r.type==='workorder'?'<div class="amount num">'+money(f.amountPost)+'</div><div class="hint">'+money(f.amountPre)+' before GST'+(f.amountPre&&f.amountPost?' · GST '+money(f.amountPost-f.amountPre):'')+'</div>':'<div class="amount num">'+esc(docNo(r))+'</div>')+
    '<div style="margin:8px 0 14px">'+tagFor(r)+'</div><dl class="kv"><dt>Reference</dt><dd class="num">'+esc(r.ref)+'</dd><dt>Type</dt><dd>'+esc(typeLabel(r))+'</dd>'+(f.department?'<dt>Department</dt><dd>'+esc(f.department)+'</dd>':'')+(f.division?'<dt>Division</dt><dd>'+esc(f.division)+'</dd>':'')+(f.erpCreated?'<dt>ERP prepared</dt><dd>'+esc(f.erpCreated)+'</dd>':'')+
    (r.type==='indent'?'<dt>Category</dt><dd>'+esc(f.category||'—')+(f.subCategory?' · '+esc(f.subCategory):'')+'</dd><dt>'+(f.category==='Project'?'Project':'Site')+'</dt><dd>'+esc(f.category==='Project'?(f.projectName||'—'):(f.siteName||'—'))+(f.siteCode?' ('+esc(f.siteCode)+')':'')+'</dd><dt>Indent date</dt><dd>'+esc(fmtD(f.indentDate))+'</dd>'
      :'<dt>Order date</dt><dd>'+esc(fmtD(f.woDate))+'</dd><dt>Site</dt><dd>'+esc(f.siteName||'—')+(f.siteCode?' ('+esc(f.siteCode)+')':'')+'</dd><dt>Vendor</dt><dd>'+esc(f.vendorName||'—')+'</dd>'+
       (f.vendorAddress?'<dt>Address</dt><dd>'+esc(f.vendorAddress)+'</dd>':'')+(f.vendorState?'<dt>State</dt><dd>'+esc(f.vendorState)+(f.vendorStateCode?' ('+esc(f.vendorStateCode)+')':'')+'</dd>':'')+
       (f.vendorGstin?'<dt>GSTIN</dt><dd class="num">'+esc(f.vendorGstin)+'</dd>':'')+(f.vendorPan?'<dt>PAN</dt><dd class="num">'+esc(f.vendorPan)+'</dd>':'')+(f.vendorContact?'<dt>Contact</dt><dd>'+esc(f.vendorContact)+'</dd>':'')+(f.billingAddress?'<dt>Billing to</dt><dd>'+esc(f.billingAddress)+'</dd>':''))+
    '<dt>Raised</dt><dd>'+esc(fmtD(r.createdAt))+'</dd><dt>Approvers</dt><dd>'+r.chain.length+' in sequence</dd></dl>'+(f.remarks?'<div class="sep"></div><div class="hint" style="margin-bottom:5px">Remarks</div><div style="white-space:pre-wrap">'+esc(f.remarks)+'</div>':'')+
    ((r.requesterId===ME.id||ME.admin)&&!(r.chainLocked&&!ME.owner)&&r.status!=='Rejected'&&r.status!=='Info Requested'&&!isMyTurn(r)?'<div class="sep"></div><button class="btn sm" id="d-extend3" style="width:100%">'+(r.status==='Approved'?'Reopen and add the next approver':'Add the next approver')+'</button>':'')+
    (ME.owner?'<div class="sep"></div><button class="btn ghost sm" id="d-purge" style="color:var(--stop);padding:0">Delete this request (owner only)</button>':'')+'</div>';
  const nudges=DB.audit.filter(a=>a.reqId===r.id&&a.action==='Nudge').sort((a,b)=>b.ts-a.ts);
  const nudgeCard=nudges.length?'<div class="card pad" style="margin-top:16px"><h3>Nudges</h3>'+nudges.map(a=>'<div class="hint" style="padding:6px 0;border-bottom:1px solid var(--line)"><b>'+esc(a.actorName)+'</b> '+esc(a.detail)+' · '+esc(fmtDT(a.ts))+'</div>').join('')+'</div>':'';
  return '<div class="row" style="margin-bottom:12px;gap:6px"><button class="btn ghost sm" id="d-back">Back</button>'+(ME.gateOnly?'':'<button class="btn sm" id="d-nudge" style="margin-left:auto" title="Ask someone to move this request — they get a notification with your message">👉 Nudge</button>')+'</div>'+banner+'<div class="detail-grid"><div><div class="card pad"><h3 style="margin-bottom:16px">The chain'+(r.chainLocked?' <span class="tag t-wait" style="font-size:11px">🔒 Fixed by the super admin</span>':'')+'</h3><div class="rail">'+nodes+'</div></div>'+amendHistoryHTML(amendsOf('legacy',r.id))+notes+nudgeCard+'</div><div>'+facts+(am?'':(r.type==='requisition'&&r.acctPending&&r.status==='In Progress'?reqAcctPanelHTML(r):panel))+'</div></div>';
}
/* Super-admin override (legacy chain): system-approve up to and including a position */
function sysApproveTo(position){
  const r=DB.requests.find(x=>x.id===ROUTE.id); if(!r||!ME.owner) return;
  const s=r.chain[position]; if(!s) return;
  let span=0; for(let i=r.current;i<=position;i++){ const st=r.chain[i]; if(st&&(st.status==='pending'||st.status==='waiting'||st.status==='info')) span++; }
  const next=r.chain[position+1];
  modal({title:'System-approve as super admin',
    body:'<p style="margin-top:0">Approve every step up to and including <b>'+esc(user(s.userId).name)+'</b> (step '+(position+2)+') in one go.</p>'+
      '<div class="banner" style="margin-top:8px"><div class="hint"><b>'+span+' step'+(span===1?'':'s')+'</b> will be marked <b style="color:var(--indigo)">System Approved — by super admin</b> and locked. '+
      (next?('It then sits live with <b>'+esc(user(next.userId).name)+'</b> at step '+(position+3)+', whose action buttons go active.'):'This <b>closes the request as Approved</b>.')+'</div></div>'+
      '<p class="hint" style="margin-top:8px">The full chain stays visible to everyone. Signed with your PIN.</p>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="sa-go">System-approve</button>',
    onOpen:(mv,cl)=>{ $('#sa-go',mv).onclick=()=>{ cl();
      confirmPin('system-approve '+docNo(r)+' to step '+(position+2),async pin=>{
        await rpc('owner_approve_to',{p_request:r.id,p_position:position,p_pin:pin});
        await load(); toast('System-approved by super admin.','ok'); go({name:'detail',id:r.id});
      }); }; }});
}
/* Super-admin step-back (legacy chain): reopen a position, clear everything onward */
function rewindTo(position){
  const r=DB.requests.find(x=>x.id===ROUTE.id); if(!r||!ME.owner) return;
  const s=r.chain[position]; if(!s) return;
  let cleared=0; for(let i=position;i<r.chain.length;i++){ const st=r.chain[i]; if(st&&st.status!=='waiting') cleared++; }
  modal({title:'Reopen as super admin',
    body:'<p style="margin-top:0">Step back to <b>'+esc(user(s.userId).name)+'</b> (step '+(position+2)+') and make it live again.</p>'+
      '<div class="banner hold" style="margin-top:8px"><div class="hint">This clears <b>'+cleared+' decision'+(cleared===1?'':'s')+'</b> from this step onward — <b>system approvals and ordinary ones alike</b> — so the chain runs again from here. '+
      'It then sits live with <b>'+esc(user(s.userId).name)+'</b>, whose buttons go active.'+(r.status==='Approved'||r.status==='Rejected'?' The closed request reopens.':'')+'</div></div>'+
      '<p class="hint" style="margin-top:8px">Attached documents stay in place. Signed with your PIN.</p>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn hold" id="rw-go">Reopen from here</button>',
    onOpen:(mv,cl)=>{ $('#rw-go',mv).onclick=()=>{ cl();
      confirmPin('reopen '+docNo(r)+' from step '+(position+2),async pin=>{
        await rpc('owner_rewind_to',{p_request:r.id,p_position:position,p_pin:pin});
        await load(); toast('Reopened from this step.','ok'); go({name:'detail',id:r.id});
      }); }; }});
}
// cross-check detour (legacy chain): insert ordered extra approvers after a position
function legacyDetourDialog(reqId,afterPos){
  const r=DB.requests.find(x=>x.id===reqId); if(!r) return;
  if(!(r.requesterId===ME.id||ME.admin||ME.owner||needsMyInfo(r))) return;
  const afterName=r.chain[afterPos]?user(r.chain[afterPos].userId).name:('step '+(afterPos+2));
  const chosen=[];
  const opts=DB.users.filter(u=>u.active).slice().sort((a,b)=>a.name.localeCompare(b.name))
    .map(u=>'<option value="'+u.id+'">'+esc(u.name)+(u.empId?' ('+esc(u.empId)+')':'')+(u.dept?' — '+esc(u.dept):'')+'</option>').join('');
  const paint=(mv)=>{ const list=$('#ld-list',mv);
    list.innerHTML=chosen.length?chosen.map((id,i)=>'<div class="row" style="gap:8px;align-items:center;margin-top:4px"><span class="tag t-prog">'+(i+1)+'</span><b style="flex:1">'+esc(user(id).name)+'</b><button class="btn ghost sm ld-rm" data-i="'+i+'" style="color:var(--stop)">Remove</button></div>').join('')
      :'<p class="hint" style="margin:6px 0 0">No one added yet.</p>';
    $$('.ld-rm',mv).forEach(b=>b.onclick=()=>{chosen.splice(+b.dataset.i,1);paint(mv);}); };
  modal({title:'Add a cross-check',
    body:'<p class="hint" style="margin-top:0">'+((r.status==='Info Requested'&&afterPos===r.infoStep)
        ?'The request goes to these people <b>now</b> — one after another, in this order. When they approve, it comes back for the reply to <b>'+esc(afterName)+'</b>’s question, and then to '+esc(afterName)+'.'
        :(afterPos===r.current&&r.status==='In Progress')
        ?'The request goes to these people <b>now</b> — one after another, in this order. <b>'+esc(afterName)+'</b> waits and gets it back once they approve.'
        :'The request will go to these people — one after another, in this order — right after <b>'+esc(afterName)+'</b>, then carry on down the chain.')+' Each can approve or reject (a reject sends it back to you). Someone who already has an open cross-check cannot be added again.</p>'+
      '<div class="row" style="gap:8px;margin-top:12px"><select id="ld-u" style="flex:1"><option value="">— choose a person —</option>'+opts+'</select><button class="btn sm" id="ld-add">Add</button></div>'+
      '<div id="ld-list" style="margin-top:8px"></div>'+
      '<div id="ld-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="ld-go">Insert cross-check</button>',
    onOpen:(mv,cl)=>{ paint(mv);
      $('#ld-add',mv).onclick=()=>{ const id=$('#ld-u',mv).value; if(!id) return; if(chosen.indexOf(id)>-1){$('#ld-err',mv).textContent='Already added.';return;} chosen.push(id); $('#ld-u',mv).value=''; $('#ld-err',mv).textContent=''; paint(mv); };
      $('#ld-go',mv).onclick=async()=>{ if(!chosen.length) return $('#ld-err',mv).textContent='Add at least one person.';
        $('#ld-go',mv).disabled=true;
        try{ const park=(r.status==='Info Requested'&&afterPos===r.infoStep), now=(afterPos===r.current&&r.status==='In Progress')||park; const n=await rpc('legacy_add_detour',{p_request:reqId,p_after_pos:afterPos,p_users:chosen}); await load(['legacy','notif']); cl(); toast(park?'Cross-check added — it is with '+user(chosen[0]).name+' now. It comes back for the reply after that.':now?'Cross-check added — it is with '+user(chosen[0]).name+' now.':'Cross-check added — '+n+' approver'+(n===1?'':'s')+' inserted.','ok'); render(); }
        catch(e){ $('#ld-go',mv).disabled=false; $('#ld-err',mv).textContent=(e&&e.message)||'Could not add.'; } }; }});
}
function wireDetail(v){
  const r=DB.requests.find(x=>x.id===ROUTE.id); if(!r) return;
  $('#d-back',v).onclick=()=>{ if(history.length>1) history.back(); else go({name:'all'}); };
  if($('#d-nudge',v)) $('#d-nudge',v).onclick=()=>nudgeDialog('legacy',ROUTE.id);
  wireAmend(v,'legacy',r.id);
  if($('#a-amend',v)) $('#a-amend',v).onclick=()=>amendAskDialog('legacy',r.id,null);
  if($('#d-slip',v)) $('#d-slip',v).onclick=()=>reqSlipDialog(r);
  if($('#rq-addappr',v)) $('#rq-addappr',v).onclick=()=>reqAddApproverDialog(r);
  wireAcctPick($('#rq-acctp',v),r.requesterId,acctList(r).map(u=>u.id),async L=>{ if(!L.length) return toast('Keep at least one accounts person.','bad');
    try{ await rpc('req_set_accounts_people',{p_request:r.id,p_users:L}); await load(['legacy'],null,[r.id]); toast('Accounts: '+L.map(id=>user(id).name).join(', ')+'.','ok'); render(); }catch(err){ fail(err); render(); } });
  wireReqAcct(v,r);
  $$('[data-apf]',v).forEach(b=>b.onclick=()=>{ const x=(((r.f||{}).approval||{}).files||[])[+b.dataset.apf]; if(x) openViewer({id:'apf'+b.dataset.apf,name:x.name,path:x.path}); });
  $$('[data-sys]',v).forEach(b=>b.onclick=()=>sysApproveTo(+b.dataset.sys));
  $$('[data-rwd]',v).forEach(b=>b.onclick=()=>rewindTo(+b.dataset.rwd));
  $$('[data-ldetour]',v).forEach(b=>b.onclick=()=>legacyDetourDialog(ROUTE.id,+b.dataset.ldetour));
  if($('#d-purge',v)) $('#d-purge',v).onclick=()=>purgeRequestDialog(r);
  if($('#d-extend',v)) $('#d-extend',v).onclick=()=>extendChainDialog(r);
  if($('#d-extend2',v)) $('#d-extend2',v).onclick=()=>extendChainDialog(r);
  if($('#d-extend3',v)) $('#d-extend3',v).onclick=()=>extendChainDialog(r);
  let allFiles=r.files.slice(); r.chain.forEach(s=>{allFiles=allFiles.concat(s.files||[]);tasksOf(s).forEach(t=>{allFiles=allFiles.concat(t.files||[])})});
  bindFiles(v,allFiles);
  readForRequest(r.id);
  if(needsMyInfo(r)){const n=$('#step-'+r.infoStep,v);if(n){n.classList.add('flash');setTimeout(()=>n.scrollIntoView({behavior:'smooth',block:'center'}),120)}}
  const after=async(msg)=>{await load();toast(msg,'ok');go({name:'detail',id:r.id})};

  const mt=myOpenTask(r);
  if(mt){
    const kf=[]; uploader($('#k-files',v),kf,{mode:'support',label:'Attach photos or files that show the work'});
    const close=async(st)=>{const note=$('#k-note',v).value.trim(); if(!note){toast(st==='done'?'Say briefly what you did.':'Say why you cannot do it.','bad');$('#k-note',v).focus();return}
      busy(true); try{ await rpc('close_task',{p_task:mt.task.id,p_status:st,p_note:note,p_files:filesPayload(kf)}); await after('Sent back to '+user(mt.step.userId).name+'.') }catch(e){fail(e)} finally{busy(false)} };
    $('#k-done',v).onclick=()=>close('done'); $('#k-cant',v).onclick=()=>close('cannot');
  }
  if($('#rc-go',v)){ const ch=reqChainPick[r.id]||(reqChainPick[r.id]=[]);
    const repaintC=()=>{ const c=$('#rc-chain',v); if(!c) return; c.innerHTML=ch.length?chainChips(ch,true):'<p class="hint" style="margin:0">Nobody added. It will go straight to '+(r.f.department==='ALDS'?'Jai Singhal, then ':'')+'Nishant Bhandari.</p>'; if(ch.length) wireChainChips(c,ch,repaintC); };
    const nbId=(DB.users.find(u=>u.active&&/^nishant\s+bhandari$/i.test(u.name))||{}).id;
    personPicker($('#rc-find',v),{placeholder:'Add an approver — name, employee ID or department',exclude:()=>ch.concat([ME.id]).concat(nbId?[nbId]:[]),onPick:id=>{ ch.push(id); repaintC(); }}); repaintC();
    $('#rc-go',v).onclick=()=>confirmPin('send '+r.ref+' to '+(ch.length?ch.length+' approver'+(ch.length===1?'':'s')+' and ':'')+(r.f.department==='ALDS'?'Jai Singhal and ':'')+'Nishant Bhandari',async pin=>{
      try{ await rpc('req_chain_set',{p_request:r.id,p_users:ch.slice(),p_pin:pin}); delete reqChainPick[r.id]; await load(['legacy','notif']); toast('Sent to the approvers.','ok'); go({name:'detail',id:r.id}); }
      catch(e){ $('#rc-err',v).textContent=(e&&e.message||'Could not send.').replace(/^.*?: /,''); throw e; } }); }
  if($('#bl-go',v)){ const bf=reqBillFiles[r.id]||(reqBillFiles[r.id]=[]); uploader($('#bl-files',v),bf,{mode:'support',label:'Attach the bills'});
      $('#bl-go',v).onclick=()=>{ if(!bf.length) return $('#bl-err',v).textContent='Attach the bills first.';
        confirmPin('submit the bills for '+r.ref,async pin=>{ await rpc('act_on_step',{p_request:r.id,p_action:'approve',p_remark:'',p_condition:'',p_pin:pin,p_files:filesPayload(bf),p_tos:null}); delete reqBillFiles[r.id];
          await load(['legacy','notif'],null,[r.id]); toast('Bills sent to the Payment Desk.','ok'); render(); }); }; }
  if(isMyTurn(r)&&!(r.chain[r.current]&&(r.chain[r.current].kind==='bills'||r.chain[r.current].kind==='chain'))){
    const files=[]; uploader($('#d-files',v),files,{mode:'support',label:'Attach photos or files behind your decision'});
    const rem=()=>$('#d-rem',v).value.trim();
    const act=(action,label,extra)=>confirmPin(label,async pin=>{
      await rpc('act_on_step',{p_request:r.id,p_action:action,p_remark:rem(),p_condition:(extra&&extra.condition)||'',p_pin:pin,p_files:filesPayload(files)});
      await after({approve:'Approved.',conditional:'Approved with a condition.',info:'Sent back to '+user(r.requesterId).name+'.',reject:'Rejected and closed.'}[action]);
    });
    const asg=$('#a-assign',v);
    if(asg) asg.onclick=()=>{
      const step=r.chain[r.current], busyIds=openTasks(step).map(t=>t.userId), pick=teamOf(ME.id).filter(u=>busyIds.indexOf(u.id)<0);
      if(!pick.length) return toast('Everyone on your team already has an open task on this step.','bad');
      modal({title:'Give work to your team',body:'<p class="hint" style="margin-top:0">Pick one or more people and write exactly what each of them has to do. The request stays parked on your step until every task is closed, and everyone in the chain can see where it is sitting.</p>'+
          '<div style="margin-top:14px">'+pick.map(u=>'<div class="filerow" style="align-items:flex-start;flex-direction:column;gap:8px"><label style="display:flex;align-items:center;gap:9px;margin:0;width:100%"><input type="checkbox" data-u="'+u.id+'" style="width:auto"><span class="av sm">'+inits(u.name)+'</span><span><b>'+esc(u.name)+'</b> <span class="hint">'+esc(u.role||'')+'</span></span></label>'+
            '<input type="text" data-t="'+u.id+'" placeholder="What exactly must '+esc(u.name.split(' ')[0])+' do?" disabled></div>').join('')+'</div><div id="asg-e" style="color:var(--stop);font-size:13px;margin-top:10px"></div>',
        footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="asg-g">Assign</button>',
        onOpen:(mv,cl)=>{
          $$('input[data-u]',mv).forEach(cb=>cb.onchange=()=>{const t=$('input[data-t="'+cb.dataset.u+'"]',mv);t.disabled=!cb.checked;if(cb.checked)t.focus()});
          $('#asg-g',mv).onclick=async()=>{
            const rows=$$('input[data-u]',mv).filter(c=>c.checked).map(c=>({user_id:c.dataset.u,task:$('input[data-t="'+c.dataset.u+'"]',mv).value.trim()}));
            if(!rows.length) return $('#asg-e',mv).textContent='Pick at least one person.';
            const blank=rows.find(x=>x.task.length<4); if(blank) return $('#asg-e',mv).textContent='Write the task for '+user(blank.user_id).name+'.';
            try{ await rpc('assign_tasks',{p_request:r.id,p_tasks:rows}); cl(); await after('Assigned to '+rows.length+' '+(rows.length===1?'person':'people')+'. The chain stays here until they finish.') }
            catch(e){ $('#asg-e',mv).textContent=(e.message||'').replace(/^.*?: /,'') }
          }}});
    };
    $('#a-ok',v).onclick=()=>{
      if(reqStepKind(r)==='acct1'){ const bal=$('#lg-bal',v).value.trim(), dc=$('#lg-dc',v).value, le=$('#lg-err',v); le.textContent='';
        if(bal===''||isNaN(Number(bal))) return le.textContent='Enter the ledger balance.'; if(!dc) return le.textContent='Choose Dr or Cr.';
        return confirmPin('approve '+r.ref+' — ledger balance '+money(Number(bal))+' '+(dc==='dr'?'Dr':'Cr'),async pin=>{
          await rpc('req_acct1',{p_request:r.id,p_ledger:Number(bal),p_drcr:dc,p_pin:pin,p_remark:rem()}); await after('Approved. It is back with '+user(r.requesterId).name+' to choose the approvers.'); }); }
      const last=r.current+1===r.chain.length;
      const nxt=last?null:user(r.chain[r.current+1].userId);
      modal({title:'Before you approve',
        body:'<p style="margin-top:0">'+(last
              ? (r.type==='requisition'?'You are the last approver. Approving sends <b>'+esc(docNo(r))+'</b> to Accounts.':'You are the last approver. Approving <b>closes '+esc(docNo(r))+'</b>.')
              : 'After you, '+esc(docNo(r))+' goes to:')+'</p>'+
          (nxt?'<div class="filerow" style="margin-top:10px"><div class="av sm">'+inits(nxt.name)+'</div><div><b>'+esc(nxt.name)+'</b><div class="hint">'+esc(nxt.role||'')+(nxt.dept?' · '+esc(nxt.dept):'')+'</div></div></div>':'')+
          '<div id="ins-wrap" style="margin-top:14px"><button class="btn sm" id="ins-add">Add someone before '+(nxt?esc(nxt.name.split(" ")[0]):'closing')+'</button></div>'+
          '<div id="ins-find-wrap" class="hide" style="margin-top:10px"><label for="ins-find">Who should act next</label><div class="finder"><input id="ins-find" type="text" placeholder="Name, email, designation or department" autocomplete="off"><div id="ins-res"></div></div><div id="ins-picked" class="hint" style="margin-top:6px"></div></div>',
        footer:'<button class="btn" data-x>Cancel</button><button class="btn ok" id="ins-go">Approve'+(nxt?' and pass on':' and close')+'</button>',
        onOpen:(mv,close)=>{
          let chosen=null;
          $('#ins-add',mv).onclick=()=>{ $('#ins-find-wrap',mv).classList.remove('hide'); $('#ins-wrap',mv).classList.add('hide'); $('#ins-find',mv).focus() };
          const find=$('#ins-find',mv), res=$('#ins-res',mv);
          find.oninput=()=>{ const q=find.value.trim().toLowerCase(); if(!q){res.innerHTML='';return}
            const inchain=r.chain.map(s=>s.userId);
            const hits=DB.users.filter(u=>u.active&&u.id!==ME.id&&inchain.indexOf(u.id)<0&&(u.name+' '+u.email+' '+(u.dept||'')+' '+(u.role||'')).toLowerCase().includes(q)).slice(0,6);
            res.innerHTML=hits.length?'<div class="results">'+hits.map(u=>'<button data-u="'+u.id+'"><div class="av sm">'+inits(u.name)+'</div><div><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.role||'')+' · '+esc(u.dept||'')+'</div></div></button>').join('')+'</div>':'<div class="results"><div style="padding:10px 12px" class="hint">Nobody matches, or they are already in the chain.</div></div>';
            $$('.results button',res).forEach(b=>b.onclick=()=>{chosen=b.dataset.u;find.value=user(chosen).name;res.innerHTML='';$('#ins-picked',mv).textContent='They will act next; '+(nxt?nxt.name.split(' ')[0]+' comes after':'then it closes')+'.'});
          };
          $('#ins-go',mv).onclick=async()=>{
            $('#ins-go',mv).disabled=true;
            try{ if(chosen) await rpc('insert_next_approver',{p_request:r.id,p_user:chosen}); close(); act('approve','approve '+docNo(r)); }
            catch(e){ $('#ins-go',mv).disabled=false; toast((e.message||'').replace(/^.*?: /,''),'bad') }
          };
        }});
    };
    if($('#a-cond',v)) $('#a-cond',v).onclick=()=>modal({title:'Approve with a condition',body:'<p class="hint" style="margin-top:0">The ERP document cannot be changed from here, so record what must happen instead. The condition travels with the request and every later approver sees it.</p><div style="margin-top:14px"><label for="cd">The condition</label><textarea id="cd" placeholder="e.g. Release only after the revised quote is received."></textarea></div>',
      footer:'<button class="btn" data-x>Cancel</button><button class="btn ok" id="cg">Approve with this condition</button>',
      onOpen:(mv,close)=>{$('#cg',mv).onclick=()=>{const cond=$('#cd',mv).value.trim(); if(cond.length<5) return toast('Write the condition out in full.','bad'); close(); act('conditional','approve '+docNo(r)+' with a condition',{condition:cond})}}});
    $('#a-info',v).onclick=()=>{ const state={text:'',tagIds:[]};
      modal({title:'Ask for more / tag people',
        body:'<p style="margin-top:0" class="hint">Send <b>'+esc(docNo(r))+'</b> back without rejecting — earlier approvals stand. Type <b>@</b> to tag one or more people to check it (it parks until everyone tagged replies); leave it untagged to send to the requester.</p>'+
          '<div style="margin-top:12px"><label for="ai">What do you need? <span class="hint">type @ to tag — add as many as you like</span></label>'+
          '<div style="position:relative"><textarea id="ai" placeholder="e.g. @Name @Other please re-check the rate"></textarea><div id="ai-sug" style="position:absolute;z-index:6;left:0;right:0;display:none"></div></div>'+
          '<div id="ai-tags" class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"></div></div>'+
          '<div id="ai-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
        footer:'<button class="btn" data-x>Cancel</button><button class="btn hold" id="ai-go">Send</button>',
        onOpen:(mv,cl)=>{ wireMention(mv,'#ai','#ai-sug','#ai-tags',state);
          $('#ai-go',mv).onclick=()=>{ const t=(state.text||$('#ai',mv).value).trim(); if(t.length<3) return $('#ai-err',mv).textContent='Say what you need.'; cl();
            const tos=state.tagIds.length?state.tagIds:null;
            confirmPin('send '+docNo(r)+' back for more',async pin=>{ await rpc('act_on_step',{p_request:r.id,p_action:'info',p_remark:t,p_condition:'',p_pin:pin,p_files:filesPayload(files),p_tos:tos});
              await after(tos?('Tagged '+tos.map(id=>user(id).name).join(', ')+' to check.'):'Sent back to '+user(r.requesterId).name+'.'); }); }; }});
    };
    $('#a-no',v).onclick=()=>{if(!rem()){toast('Say why you are rejecting it before you close it.','bad');$('#d-rem',v).focus();return} act('reject','reject '+docNo(r))};
  }
  if(needsMyInfo(r)){
    const files=[]; uploader($('#i-files',v),files,{mode:'support',label:'Add the photos or documents that were asked for'});
    $('#i-send',v).onclick=async()=>{const t=$('#i-reply',v).value.trim(); if(!t&&!files.length){toast('Add a reply or at least one document.','bad');return}
      busy(true); try{ await rpc('reply_info',{p_request:r.id,p_text:t,p_files:filesPayload(files)}); await after('Reply sent.') }catch(e){fail(e)} finally{busy(false)} };
  }
  const nb=$('#ntb',v);
  if(nb) nb.onclick=async()=>{const t=$('#nt',v).value.trim(); if(!t){toast('Write something first.','bad');return}
    try{ await rpc('add_note',{p_request:r.id,p_text:t}); await after('Note posted.') }catch(e){fail(e)} };
}

/* ============================================================
   Saved hierarchies
   ============================================================ */
function applyTemplate(t){
  const gone=t.steps.filter(id=>{const u=DB.users.find(x=>x.id===id);return !u||!u.active});
  draft.chain=t.steps.filter(id=>{const u=DB.users.find(x=>x.id===id);return u&&u.active});
  if(gone.length) toast(gone.length+' person in that hierarchy is no longer active and was left out. Add a replacement.','bad');
}
function saveTemplateDialog(steps,onDone){
  if(!steps.length) return toast('Add some approvers first.','bad');
  modal({title:'Save this hierarchy',body:'<p class="hint" style="margin-top:0">'+steps.map((id,i)=>(i+1)+'. '+esc(user(id).name)).join('<br>')+'</p><div style="margin-top:14px"><label for="tn">Name it</label><input id="tn" type="text" placeholder="Site indent — manager, finance, director"></div>'+
      (isManager(ME)||ME.admin?'<label style="display:flex;align-items:center;gap:8px;margin-top:12px"><input type="checkbox" id="ts" style="width:auto"> Share with everyone</label>':'')+'<div id="te" style="color:var(--stop);font-size:13px;margin-top:10px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="tg">Save</button>',
    onOpen:(v,close)=>{$('#tn',v).focus();$('#tg',v).onclick=async()=>{const n=$('#tn',v).value.trim(); if(n.length<3) return $('#te',v).textContent='Give it a name you will recognise later.';
      const {error}=await SB.from('templates').insert({name:n,owner_id:ME.id,shared:!!($('#ts',v)||{}).checked,steps});
      if(error) return $('#te',v).textContent=/unique/i.test(error.message)?'You already have a hierarchy with that name.':error.message;
      await load(); close(); toast('Saved. Pick it by name when you raise a request.','ok'); if(onDone)onDone()}}});
}
let tplDraft=null;
function viewTpl(){
  head('Saved hierarchies','Set up the chains you use again and again');
  if(!tplDraft) tplDraft={id:null,name:'',shared:false,steps:[]};
  const editing=!!tplDraft.id, mine=DB.templates.filter(t=>t.ownerId===ME.id), shared=DB.templates.filter(t=>t.shared&&t.ownerId!==ME.id);
  const card=t=>{const own=t.ownerId===ME.id;
    return '<div class="filerow" style="flex-direction:column;align-items:stretch;gap:8px"><div class="row" style="gap:8px"><b style="font-size:14px">'+esc(t.name)+'</b>'+(t.shared?'<span class="tag t-ok">Shared</span>':'')+'<span class="hint" style="margin-left:auto">'+t.steps.length+' step'+(t.steps.length===1?'':'s')+'</span></div>'+
      '<div class="hint" style="margin:0">'+t.steps.map((id,i)=>{const u=DB.users.find(x=>x.id===id);return (i+1)+'. '+(u?esc(u.name)+(u.active?'':' <span class="tag t-bad">inactive</span>'):'<span class="tag t-bad">removed user</span>')}).join(' &nbsp;→&nbsp; ')+'</div>'+
      (own?'':'<div class="hint" style="margin:0">Shared by '+esc(user(t.ownerId).name)+'</div>')+'<div class="row" style="gap:7px">'+(own||ME.admin?'<button class="btn sm" data-ed="'+t.id+'">Edit</button>':'')+'<button class="btn sm" data-cp="'+t.id+'">Copy to mine</button>'+(own||ME.admin?'<button class="btn sm" data-del="'+t.id+'">Delete</button>':'')+'</div></div>'};
  return '<div class="detail-grid"><div class="card pad"><h3>'+(editing?'Edit this hierarchy':'Build a new hierarchy')+'</h3><p class="hint" style="margin-top:5px">Add people in the order they should sign. When you raise a request you pick this by name and the whole chain fills in.</p>'+
    '<div style="margin-top:14px"><label for="tp-name">Name it</label><input id="tp-name" type="text" value="'+esc(tplDraft.name)+'" placeholder="Site indent — manager, finance, director"></div>'+
    (isManager(ME)||ME.admin?'<label style="display:flex;align-items:center;gap:9px;margin-top:12px"><input type="checkbox" id="tp-share" style="width:auto" '+(tplDraft.shared?'checked':'')+'><span>Share with everyone<div class="hint">One official version instead of everyone building their own.</div></span></label>':'')+
    '<div class="finder" style="margin-top:14px"><label for="tp-find">Add an approver</label><input id="tp-find" type="text" placeholder="Name, email, designation or department" autocomplete="off"><div id="tp-res"></div></div><div id="tp-chain"></div>'+
    '<div class="row" style="gap:9px;margin-top:16px"><button class="btn primary" id="tp-save">'+(editing?'Save changes':'Save hierarchy')+'</button>'+(editing?'<button class="btn" id="tp-new">Start a new one</button>':'')+'<span class="hint" id="tp-note"></span></div></div>'+
    '<div><div class="card pad" style="margin-bottom:16px"><h3>Yours</h3>'+(mine.length?'<div class="filelist">'+mine.map(card).join('')+'</div>':'<p class="hint" style="margin-top:6px">Nothing saved yet.</p>')+'</div>'+
    '<div class="card pad"><h3>Shared with everyone</h3>'+(shared.length?'<div class="filelist">'+shared.map(card).join('')+'</div>':'<p class="hint" style="margin-top:6px">None yet. A manager or admin can publish one for the whole company.</p>')+'</div></div></div>';
}
function wireTpl(v){
  const paint=()=>{const c=$('#tp-chain',v);
    if(!tplDraft.steps.length){c.innerHTML='<div class="empty" style="padding:24px 12px"><h3>No approvers yet</h3><p class="hint">Search above and add the first one.</p></div>';return}
    c.innerHTML='<div class="picked">'+tplDraft.steps.map((id,i)=>{const u=user(id);return '<div class="r"><span class="seq">'+(i+1)+'</span><div class="av sm">'+inits(u.name)+'</div><div class="who" style="min-width:0;flex:1"><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.role||'')+(u.dept?' · '+esc(u.dept):'')+'</div></div>'+
      '<span class="acts"><button class="btn sm" data-up="'+i+'" '+(i===0?'disabled':'')+'>↑</button><button class="btn sm" data-dn="'+i+'" '+(i===tplDraft.steps.length-1?'disabled':'')+'>↓</button><button class="btn sm" data-rm="'+i+'">Remove</button></span></div>'}).join('')+'</div><div class="hint" style="margin-top:9px">The person raising a request is always the first node, so this list starts at their first approver.</div>';
    $$('[data-up]',c).forEach(b=>b.onclick=()=>{const i=+b.dataset.up;[tplDraft.steps[i-1],tplDraft.steps[i]]=[tplDraft.steps[i],tplDraft.steps[i-1]];paint()});
    $$('[data-dn]',c).forEach(b=>b.onclick=()=>{const i=+b.dataset.dn;[tplDraft.steps[i+1],tplDraft.steps[i]]=[tplDraft.steps[i],tplDraft.steps[i+1]];paint()});
    $$('[data-rm]',c).forEach(b=>b.onclick=()=>{tplDraft.steps.splice(+b.dataset.rm,1);paint()})};
  paint();
  const find=$('#tp-find',v), res=$('#tp-res',v);
  find.oninput=()=>{const q=find.value.trim().toLowerCase(); if(!q){res.innerHTML='';return}
    const hits=DB.users.filter(u=>u.active&&u.id!==ME.id&&tplDraft.steps.indexOf(u.id)<0&&(u.name+' '+u.email+' '+u.dept+' '+u.role).toLowerCase().includes(q)).slice(0,7);
    res.innerHTML=hits.length?'<div class="results">'+hits.map(u=>'<button data-u="'+u.id+'"><div class="av sm">'+inits(u.name)+'</div><div style="min-width:0"><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.role||'')+' | '+esc(u.dept||'')+'</div></div></button>').join('')+'</div>':'<div class="results"><div style="padding:12px 14px" class="hint">Nobody registered matches that.</div></div>';
    $$('.results button',res).forEach(b=>b.onclick=()=>{tplDraft.steps.push(b.dataset.u);find.value='';res.innerHTML='';paint();find.focus()})};
  $('#tp-name',v).oninput=e=>{tplDraft.name=e.target.value};
  if($('#tp-share',v)) $('#tp-share',v).onchange=e=>{tplDraft.shared=e.target.checked};
  if($('#tp-new',v)) $('#tp-new',v).onclick=()=>{tplDraft=null;render()};
  $('#tp-save',v).onclick=async()=>{const note=$('#tp-note',v); note.style.color='var(--stop)'; const n=tplDraft.name.trim();
    if(n.length<3) return note.textContent='Give it a name you will recognise later.'; if(!tplDraft.steps.length) return note.textContent='Add at least one approver.';
    const row={name:n,shared:tplDraft.shared,steps:tplDraft.steps};
    const {error}=tplDraft.id?await SB.from('templates').update(row).eq('id',tplDraft.id):await SB.from('templates').insert(Object.assign({owner_id:ME.id},row));
    if(error) return note.textContent=/unique/i.test(error.message)?'You already have a hierarchy with that name.':error.message;
    await load(); tplDraft=null; toast('Saved.','ok'); render()};
  $$('[data-ed]',v).forEach(b=>b.onclick=()=>{const t=DB.templates.find(x=>x.id===b.dataset.ed);tplDraft={id:t.id,name:t.name,shared:t.shared,steps:t.steps.slice()};render();window.scrollTo(0,0)});
  $$('[data-cp]',v).forEach(b=>b.onclick=()=>{const t=DB.templates.find(x=>x.id===b.dataset.cp);tplDraft={id:null,name:t.name+' (my copy)',shared:false,steps:t.steps.slice()};render();window.scrollTo(0,0);toast('Copied into the editor. Adjust it and save.','ok')});
  $$('[data-del]',v).forEach(b=>b.onclick=()=>{const t=DB.templates.find(x=>x.id===b.dataset.del);
    modal({title:'Delete this hierarchy',body:'<p style="margin-top:0">Delete <b>'+esc(t.name)+'</b>? Requests already raised with it are unaffected.</p>',footer:'<button class="btn" data-x>Keep it</button><button class="btn bad" id="dg">Delete</button>',
      onOpen:(mv,cl)=>{$('#dg',mv).onclick=async()=>{const {error}=await SB.from('templates').delete().eq('id',t.id); if(error) return fail(error); await load(); cl(); if(tplDraft&&tplDraft.id===t.id)tplDraft=null; render(); toast('Deleted.','ok')}}})});
}

/* ============================================================
   Team
   ============================================================ */
function viewTeam(){
  head('My team',(ME.owner?'As super admin':ME.admin?'As an admin':'As a manager')+' you can hand work to anyone who reports to you');
  const team=teamOf(ME.id), pend=pendingTeam(ME.id);
  const load2=u=>DB.requests.reduce((n,r)=>n+r.chain.reduce((m,s)=>m+tasksOf(s).filter(t=>t.userId===u.id&&t.status==='open').length,0),0);
  return (pend.length?'<div class="card pad" style="margin-bottom:16px;border-color:var(--hold)"><h3>Waiting for you to confirm</h3><p class="hint" style="margin-top:5px">These people picked you as their manager. Confirm only the ones who really report to you — an unconfirmed person cannot be assigned work.</p><div style="margin-top:12px">'+
    pend.map(u=>'<div class="filerow"><div class="av sm">'+inits(u.name)+'</div><div style="min-width:0;flex:1"><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.role)+' · '+esc(u.dept||'')+'</div></div><button class="btn sm ok" data-yes="'+u.id+'">Confirm</button><button class="btn sm" data-no="'+u.id+'">Not my team</button></div>').join('')+'</div></div>':'')+
   '<div class="card pad" style="margin-bottom:16px"><div class="row" style="flex-wrap:wrap"><div><h3>'+team.length+' confirmed team member'+(team.length===1?'':'s')+'</h3><p class="hint" style="margin-top:4px">You can hand any of them a task when a request reaches your step.</p></div><button class="btn primary" id="t-add" style="margin-left:auto">Add someone to my team</button></div></div>'+
   (team.length?'<div class="card"><table class="cards"><thead><tr><th>Name</th><th>Designation</th><th>Department</th><th>Open tasks</th><th></th></tr></thead><tbody>'+team.map(u=>'<tr><td><div class="row" style="gap:10px"><div class="av sm">'+inits(u.name)+'</div><div><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.email)+'</div></div></div></td><td class="meta">'+esc(u.role||'')+'</td><td class="hint meta">'+esc(u.dept||'')+'</td><td class="num meta">'+(load2(u)?load2(u)+' open task'+(load2(u)===1?'':'s'):'no open tasks')+'</td><td class="acts" style="text-align:right"><button class="btn sm" data-rm="'+u.id+'">Remove</button></td></tr>').join('')+'</tbody></table></div>'
    :'<div class="card"><div class="empty"><h3>Nobody on your team yet</h3><p class="hint">Add people here, or wait for them to pick you as their manager in their directory entry.</p></div></div>');
}
function wireTeam(v){
  const doit=async(fn,args,msg)=>{try{await rpc(fn,args);await load();render();paintNav();toast(msg,'ok')}catch(e){fail(e)}};
  $$('[data-yes]',v).forEach(b=>b.onclick=()=>doit('confirm_team',{p_user:b.dataset.yes,p_accept:true},user(b.dataset.yes).name+' is on your team.'));
  $$('[data-no]',v).forEach(b=>b.onclick=()=>doit('confirm_team',{p_user:b.dataset.no,p_accept:false},'Removed from your pending list.'));
  $$('[data-rm]',v).forEach(b=>b.onclick=()=>doit('remove_team_member',{p_user:b.dataset.rm},user(b.dataset.rm).name+' removed from your team.'));
  const add=$('#t-add',v);
  if(add) add.onclick=()=>modal({title:'Add someone to your team',body:'<p class="hint" style="margin-top:0">Pick anyone registered. They are added straight away — you are vouching for them.</p><div style="margin-top:14px"><label for="ta">Person</label><select id="ta"><option value="">Choose…</option>'+
      DB.users.filter(u=>u.active&&u.id!==ME.id&&u.managerId!==ME.id).map(u=>'<option value="'+u.id+'">'+esc(u.name)+' — '+esc(u.role||'')+', '+esc(u.dept||'')+'</option>').join('')+'</select></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="tg">Add to my team</button>',
    onOpen:(mv,close)=>{$('#tg',mv).onclick=async()=>{const id=$('#ta',mv).value; if(!id) return toast('Pick someone first.','bad'); close(); doit('add_team_member',{p_user:id},user(id).name+' added to your team.')}}});
}

/* ============================================================
   Reports
   ============================================================ */
let rep={from:'',to:'',status:'',type:'',requester:'',approver:''};
function repList(){
  let l=visible().sort((a,b)=>b.createdAt-a.createdAt);
  if(rep.from) l=l.filter(r=>r.createdAt>=new Date(rep.from+'T00:00:00').getTime()); if(rep.to) l=l.filter(r=>r.createdAt<=new Date(rep.to+'T23:59:59').getTime());
  if(rep.status) l=l.filter(r=>r.status===rep.status); if(rep.type) l=l.filter(r=>r.type===rep.type);
  if(rep.requester) l=l.filter(r=>r.requesterId===rep.requester); if(rep.approver) l=l.filter(r=>r.chain.some(s=>s.userId===rep.approver));
  return l;
}
function viewReport(){
  const l=repList(), ok=l.filter(r=>r.status==='Approved'), avg=ok.length?(ok.reduce((s,r)=>s+(r.closedAt-r.createdAt),0)/ok.length/864e5).toFixed(1):'—';
  const val=l.filter(r=>r.type==='workorder').reduce((s,r)=>s+(Number(r.f.amountPost)||0),0), opts=DB.users.map(u=>'<option value="'+u.id+'">'+esc(u.name)+'</option>').join('');
  return '<div class="card pad" style="margin-bottom:16px"><div class="grid filters">'+
    '<div><label for="r-f">From</label><input id="r-f" type="date" value="'+rep.from+'"></div><div><label for="r-t">Until</label><input id="r-t" type="date" value="'+rep.to+'"></div>'+
    '<div><label for="r-ty">Type</label><select id="r-ty"><option value="">Both</option><option value="indent" '+(rep.type==='indent'?'selected':'')+'>Indent</option><option value="workorder" '+(rep.type==='workorder'?'selected':'')+'>Work order</option></select></div>'+
    '<div><label for="r-s">Status</label><select id="r-s"><option value="">All</option>'+['In Progress','Info Requested','Approved','Rejected'].map(s=>'<option '+(rep.status===s?'selected':'')+'>'+s+'</option>').join('')+'</select></div>'+
    '<div><label for="r-rq">Raised by</label><select id="r-rq"><option value="">Anyone</option>'+opts+'</select></div><div><label for="r-ap">Approver</label><select id="r-ap"><option value="">Anyone</option>'+opts+'</select></div></div>'+
    '<div class="row actions" style="margin-top:14px;flex-wrap:wrap"><button class="btn primary" id="r-x">Download spreadsheet</button><button class="btn ghost sm" id="r-cl">Clear filters</button>'+
    '<span class="hint summary" style="margin-left:auto">'+l.length+' requests · work order value '+money(val||0)+' · average clearance '+avg+' days</span></div></div>'+
    (l.length?'<div class="card">'+rowsHTML(l)+'</div>':'<div class="card"><div class="empty"><h3>Nothing in that range</h3></div></div>')+
    '<div class="card pad" style="margin-top:16px"><h3>What comes out in the file</h3><p class="hint" style="margin-top:6px">Four sheets — every request with its outcome, every approval step with remarks and conditions, every task a manager handed to their team, and the audit trail. You get what you are allowed to see; an admin gets everything.</p></div>';
}
function repRows(){
  const l=repList();
  const A=[['Reference','Type','Document No','Category','Sub-category','Site / Project','Site code','Date on document','Vendor','Vendor GSTIN','Amount before GST','Amount after GST','Remarks','Raised by','Department','Raised on','Status','Currently with','Approval chain','Closed on','Days taken','Documents']];
  l.forEach(r=>{const u=user(r.requesterId),h=holder(r),f=r.f;
    A.push([r.ref,typeLabel(r),docNo(r),f.category||'',f.subCategory||'',f.category==='Project'?(f.projectName||''):(f.siteName||''),f.siteCode||'',fmtD(r.type==='indent'?f.indentDate:f.woDate),f.vendorName||'',f.vendorGstin||'',f.amountPre||'',f.amountPost||'',String(f.remarks||'').replace(/\n+/g,' '),u.name,u.dept||'',fmtD(r.createdAt),r.status,h?h.name:'—',r.chain.map(s=>user(s.userId).name).join(' > '),r.closedAt?fmtD(r.closedAt):'',r.closedAt?((r.closedAt-r.createdAt)/864e5).toFixed(1):'',r.files.map(x=>x.name).join('; ')])});
  A.push([]); A.push(['Generated '+fmtDT(Date.now())+' by '+ME.name+' · System designed and developed by Sunny Gupta']);
  const B=[['Reference','Step','Approver','Designation','Outcome','Condition','Remarks','Acted on']];
  l.forEach(r=>r.chain.forEach((s,i)=>{const u=user(s.userId);const o={approved:'Approved',conditional:'Approved with a condition',rejected:'Rejected',info:'Asked for more details',pending:'Holding now',waiting:'Waiting turn'}[s.status]||s.status;
    B.push([r.ref,i+2,u.name,u.role||'',o,s.condition||'',String(s.remark||'').replace(/\n+/g,' '),s.actedAt?fmtDT(s.actedAt):''])}));
  const D=[['Reference','Step','Manager','Assigned to','Task','Outcome','Their note','Given','Closed']];
  l.forEach(r=>r.chain.forEach((s,i)=>tasksOf(s).forEach(t=>{const o={open:'Open',done:'Done',cannot:'Could not do it',withdrawn:'Withdrawn'}[t.status]||t.status;
    D.push([r.ref,i+2,user(s.userId).name,user(t.userId).name,t.task,o,String(t.note||'').replace(/\n+/g,' '),fmtDT(t.assignedAt),t.closedAt?fmtDT(t.closedAt):''])})));
  const refs={}; l.forEach(r=>refs[r.ref]=1);
  const C=[['When','Reference','Who','Action','Detail']]; DB.audit.filter(a=>refs[a.ref]).forEach(a=>C.push([fmtDT(a.ts),a.ref,a.actorName,a.action,a.detail]));
  return {A,B,C,D};
}
function wireReport(v){
  const set=(id,k)=>{const e=$(id,v);if(!e)return;if(rep[k])e.value=rep[k];e.onchange=()=>{rep[k]=e.value;render()}};
  set('#r-f','from');set('#r-t','to');set('#r-ty','type');set('#r-s','status');set('#r-rq','requester');set('#r-ap','approver');
  $('#r-cl',v).onclick=()=>{rep={from:'',to:'',status:'',type:'',requester:'',approver:''};render()};
  $('#r-x',v).onclick=()=>{const R=repRows(), wb=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(R.A),'Requests');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(R.B),'Approval steps');
    XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(R.D),'Assigned tasks');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(R.C),'Audit trail');
    XLSX.writeFile(wb,'setu-report-'+new Date().toISOString().slice(0,10)+'.xlsx'); toast('Spreadsheet downloaded.','ok')};
  wireList(v);
}

/* ============================================================
   Usage
   ============================================================ */
let usageSort='today', usageQ='', storageInfo=null;
/* ============================================================
   Assistant / proxy — read-only mirror of a principal's work + ERP stamp
   ============================================================ */
const _legFiles=r=>(r.files||[]).map(fl=>fl.name).join(' ');
const _flowFiles=f=>{ const n=[]; (f.steps||[]).forEach(s=>(s.files||[]).forEach(fl=>n.push(fl.name))); (f._files||[]).forEach(fl=>n.push(fl.name)); return n.join(' '); };
const _legHay=r=>(r.ref+' '+docNo(r)+' '+docTitle(r)+' '+remarkClean(r.f.remarks)+' '+_legFiles(r)+' '+(r.type==='indent'?'ind indent':'wo work order')).toLowerCase();
const _flowHay=(f,lbl)=>(f.ref+' '+(lbl||'')+' '+(f.title||'')+' '+flowRemark(f)+' '+f.head+' '+f.division+' '+_flowFiles(f)+' '+(f.head==='PO'?'po purchase indent':'wo work order advice')).toLowerCase();
// document type for the status/type filter: indent | po | advice | wo
function _flowDtype(f,stage){ if(/advice/i.test(stage||'')) return 'advice'; return f.head==='PO'?(/indent/i.test(stage||'')?'indent':'po'):'wo'; }
function assistErpList(doneWanted){
  const pid=ME.assistsId, out=[]; if(!pid) return out;
  DB.requests.forEach(r=>r.chain.forEach(s=>{
    if(s.userId===pid && (s.status==='approved'||s.status==='conditional') && (!!s.erpDone===!!doneWanted))
      out.push({engine:'legacy',reqId:r.id,stepId:s.id,ref:r.ref,title:docTitle(r),doc:docNo(r),when:s.actedAt,erpAt:s.erpDoneAt,hay:_legHay(r),dtype:r.type==='indent'?'indent':'wo'});
  }));
  DB.flows.forEach(f=>f.steps.forEach(s=>{
    if(s.actedBy===pid && s.status==='done' && !String(s.remark||'').startsWith('Rejected') && (s.action==='approve'||s.action==='confirm') && (!!s.erpDone===!!doneWanted))
      out.push({engine:'flow',reqId:f.id,stepId:s.id,ref:f.ref,title:(f.title||flowHeadLabelF(f)+' · '+f.division),doc:s.label,when:s.actedAt,erpAt:s.erpDoneAt,hay:_flowHay(f,s.label),dtype:_flowDtype(f,s.stage)});
  }));
  out.sort((a,b)=>(b.when||0)-(a.when||0));
  return out;
}
const assistErpTodo=()=>(ME&&ME.assistsId)?assistErpList(false):[];
function assistPending(){
  const pid=ME.assistsId, out=[]; if(!pid) return out;
  DB.requests.forEach(r=>{ if(r.status==='In Progress'&&r.chain[r.current]&&r.chain[r.current].userId===pid)
    out.push({engine:'legacy',id:r.id,ref:r.ref,title:docTitle(r),doc:docNo(r),hay:_legHay(r),dtype:r.type==='indent'?'indent':'wo'}); });
  DB.flows.forEach(f=>{ const s=flowLives(f).find(x=>x.actors.indexOf(pid)>-1); if(s)
    out.push({engine:'flow',id:f.id,ref:f.ref,title:(f.title||flowHeadLabelF(f)+' · '+f.division),doc:s.label,hay:_flowHay(f,s.label),dtype:_flowDtype(f,s.stage)}); });
  return out;
}
let assistQ='', assistStatus='all', assistType='all';
const assistMatch=(x,q)=>(!q||(x.hay||'').includes(q))&&(assistType==='all'||x.dtype===assistType);
function viewAssist(){
  const p=myPrincipal();
  head('Assisting '+(p?p.name:''), p?('See what is on '+p.name.split(' ')[0]+', and mark ERP entries once they approve'):'');
  if(!p) return '<div class="card pad"><h3>No principal set</h3><p class="hint" style="margin-top:6px">Your assistant link has not been set up. Ask an administrator to set who you assist.</p></div>';
  const fn=p.name.split(' ')[0];
  const allPending=assistPending(), allTodo=assistErpList(false), allDone=assistErpList(true);
  const q=assistQ.trim().toLowerCase();
  const pending=allPending.filter(x=>assistMatch(x,q)), todo=allTodo.filter(x=>assistMatch(x,q)), done=allDone.filter(x=>assistMatch(x,q));
  const showApproved=assistStatus==='all'||assistStatus==='approved';
  const showPending =assistStatus==='all'||assistStatus==='pending';
  const openAttr=x=>'data-open="'+x.engine+':'+(x.reqId||x.id)+'"';
  let h='<div class="grid g3">'+
    stat('Pending on '+fn,allPending.length,'Waiting for their decision','var(--hold)')+
    stat('To enter in ERP',allTodo.length,'Approved — do the ERP entry','var(--indigo)')+
    stat('ERP entries done',allDone.length,'Marked by you','var(--seal)')+'</div>';
  h+='<div class="row" style="gap:10px;flex-wrap:wrap;margin:16px 0 0">'+
    '<input id="as-q" type="text" placeholder="Search by uploaded file number — e.g. WW26O03-003" value="'+esc(assistQ)+'" style="flex:1;min-width:220px">'+
    '<select id="as-status" style="max-width:220px">'+[['all','Any status'],['approved','Approved by '+fn],['pending','Pending with '+fn]].map(o=>'<option value="'+o[0]+'" '+(assistStatus===o[0]?'selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>'+
    '<select id="as-type" style="max-width:180px">'+[['all','All documents'],['indent','Indent'],['po','PO'],['advice','Advice'],['wo','Work order']].map(o=>'<option value="'+o[0]+'" '+(assistType===o[0]?'selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>'+
    (q||assistStatus!=='all'||assistType!=='all'?'<button class="btn ghost sm" id="as-clear">Clear</button>':'')+'</div>';
  if(showApproved) h+='<div class="card" style="margin-top:14px"><div class="row" style="padding:13px 16px;border-bottom:1px solid var(--line)"><h3>To enter in ERP</h3><span class="hint" style="margin-left:auto">'+todo.length+'</span></div>'+
    (todo.length?todo.map(x=>'<div class="filerow"><div style="min-width:0;flex:1;cursor:pointer" class="assist-open" '+openAttr(x)+'><b>'+esc(x.doc||x.title)+'</b><div class="hint">'+esc(x.ref)+' · '+esc(x.title)+' · approved '+esc(fmtDT(x.when))+(x.engine==='flow'?' · Fixed flow':' · Custom chain')+'</div></div>'+
      '<button class="btn ok sm" data-erp="'+x.engine+':'+x.stepId+'">ERP entry done</button></div>').join('')
     :'<div class="empty" style="padding:24px 12px"><h3>'+(q?'No match':'Nothing to enter')+'</h3><p class="hint">'+(q?'No approved item matches your search.':'When '+esc(fn)+' approves something, it appears here to enter in ERP.')+'</p></div>')+'</div>';
  if(showPending) h+='<div class="card" style="margin-top:16px"><div class="row" style="padding:13px 16px;border-bottom:1px solid var(--line)"><h3>Waiting on '+esc(p.name)+'</h3><span class="hint" style="margin-left:auto">'+pending.length+'</span></div>'+
    (pending.length?pending.map(x=>'<div class="filerow assist-open" style="cursor:pointer" '+openAttr(x)+'><div style="min-width:0;flex:1"><b>'+esc(x.doc||x.title)+'</b><div class="hint">'+esc(x.ref)+' · '+esc(x.title)+(x.engine==='flow'?' · Fixed flow':' · Custom chain')+'</div></div><span class="tag t-prog">With '+esc(fn)+'</span></div>').join('')
     :'<div class="empty" style="padding:24px 12px"><h3>'+(q?'No match':'Nothing pending')+'</h3><p class="hint">'+(q?'No pending item matches your search.':'Nothing is sitting on '+esc(fn)+' right now.')+'</p></div>')+'</div>';
  if(showApproved&&done.length) h+='<div class="card" style="margin-top:16px"><div class="row" style="padding:13px 16px;border-bottom:1px solid var(--line)"><h3>ERP entries done</h3><span class="hint" style="margin-left:auto">'+done.length+'</span></div>'+
    done.slice(0,60).map(x=>'<div class="filerow assist-open" style="cursor:pointer" '+openAttr(x)+'><div style="min-width:0;flex:1"><b>'+esc(x.doc||x.title)+'</b><div class="hint">'+esc(x.ref)+' · '+esc(x.title)+' · entered '+esc(fmtDT(x.erpAt))+'</div></div><span class="tag t-ok">ERP done</span></div>').join('')+'</div>';
  h+='<p class="hint" style="margin-top:14px">You can open any item to read it, but only '+esc(fn)+' can approve. “ERP entry done” just records that you entered it in ERP — it never changes the approval. You can also raise your own gate passes from the Gate Pass page.</p>';
  return h;
}
function wireAssist(v){
  $$('.assist-open',v).forEach(el=>el.onclick=()=>{ const parts=el.dataset.open.split(':'); go({name:parts[0]==='flow'?'flowdetail':'detail',id:parts[1]}); });
  $$('[data-erp]',v).forEach(b=>b.onclick=async()=>{ const parts=b.dataset.erp.split(':'); b.disabled=true;
    try{ await rpc(parts[0]==='flow'?'flow_erp_mark':'erp_mark',{p_step:parts[1],p_done:true}); await load(); toast('Marked as entered in ERP.','ok'); render(); }
    catch(e){ b.disabled=false; fail(e); } });
  if($('#as-q',v)) $('#as-q',v).oninput=()=>{ assistQ=$('#as-q',v).value; const pos=$('#as-q',v).selectionStart; render(); const n=$('#as-q'); if(n){ n.focus(); try{n.setSelectionRange(pos,pos)}catch(e){} } };
  if($('#as-status',v)) $('#as-status',v).onchange=()=>{ assistStatus=$('#as-status',v).value; render(); };
  if($('#as-type',v)) $('#as-type',v).onchange=()=>{ assistType=$('#as-type',v).value; render(); };
  if($('#as-clear',v)) $('#as-clear',v).onclick=()=>{ assistQ=''; assistStatus='all'; assistType='all'; render(); };
}
/* ============================================================
   System overview — owner-only analytics across the whole system
   ============================================================ */
function ovBars(items){
  const max=Math.max(1,...items.map(i=>i.value||0));
  return '<div style="display:flex;flex-direction:column;gap:10px;margin-top:4px">'+items.map(i=>
    '<div><div class="row" style="justify-content:space-between;font-size:13px;margin-bottom:4px"><span>'+esc(i.label)+'</span><b class="num">'+(i.value||0)+'</b></div>'+
    '<div style="height:9px;background:var(--surface-2);border-radius:999px;overflow:hidden"><div style="height:100%;width:'+Math.round((i.value||0)/max*100)+'%;background:'+(i.color||'var(--indigo)')+';border-radius:999px;min-width:'+((i.value||0)?'4px':'0')+'"></div></div></div>').join('')+'</div>';
}
function ovCard(title,inner){ return '<div class="card pad"><h3>'+esc(title)+'</h3>'+inner+'</div>'; }
function viewOverview(){
  head('System overview','Everything SETU has processed, at a glance');
  const us=DB.users.slice(), teamMs=f=>us.reduce((t,u)=>t+f(u),0);
  const onlineNow=us.filter(u=>{const l=statsOf(u).lastLogin;return l&&Date.now()-l<15*60000}).length;
  const totalWork=us.reduce((t,u)=>{const w=workOf(u);return t+w.acted+w.tasks},0);
  // ---- documents: both engines (legacy custom chain + ALDS fixed flow) ----
  const reqs=DB.requests, flows=DB.flows;
  const legIndent=reqs.filter(r=>r.type==='indent').length, legWO=reqs.filter(r=>r.type==='workorder').length;
  const flowPO=flows.filter(f=>f.head==='PO').length, flowWO=flows.filter(f=>f.head==='WO').length;
  const totalDocs=reqs.length+flows.length;
  const indentTotal=legIndent+flowPO, woTotal=legWO+flowWO;
  const approved=reqs.filter(r=>r.status==='Approved').length+flows.filter(f=>f.status==='completed').length;
  const inprog =reqs.filter(r=>r.status==='In Progress'||r.status==='Info Requested').length+flows.filter(f=>f.status==='running').length;
  const rejected=reqs.filter(r=>r.status==='Rejected').length+flows.filter(f=>f.status==='cancelled').length;
  // ---- gate passes ----
  const gp=DB.passes;
  const gpBy=k=>gp.filter(g=>g.kind===k).length, gpSt=s=>gp.filter(g=>g.status===s).length;
  const half1=gp.filter(g=>g.kind==='halfday'&&g.halfPart==='1st').length,
        half2=gp.filter(g=>g.kind==='halfday'&&g.halfPart==='2nd').length,
        halfNA=gpBy('halfday')-half1-half2;
  const divCount=d=>flows.filter(f=>f.division===d).length;

  const cards1='<div class="grid g4">'+
    stat('People',us.length,us.filter(u=>u.active).length+' active · '+onlineNow+' online now','var(--indigo)')+
    stat('Indents & work orders',totalDocs,approved+' approved · '+inprog+' in progress','var(--seal)')+
    stat('Gate passes',gp.length,gpSt('closed')+' closed · '+(gpSt('pending_hod')+gpSt('pending_hr')+gpSt('pending_gate')+gpSt('out'))+' open','var(--cyan)')+
    stat('Decisions & tasks',totalWork,'Actions recorded across every request','var(--hold)')+'</div>';
  const cards2='<div class="grid g3" style="margin-top:14px">'+
    stat('System time — today',hms(teamMs(u=>spanMs(u,1))),us.filter(activeToday).length+' people active today','var(--indigo)')+
    stat('System time — this month',hms(teamMs(monthMs)),'Whole team, calendar month','var(--indigo)')+
    stat('System time — all time',hms(teamMs(u=>statsOf(u).activeMs)),'Since the first sign-in','var(--indigo)')+'</div>';

  const docBreak='<div class="grid g2" style="margin-top:16px;align-items:start">'+
    ovCard('Indents & work orders — breakdown',
      '<div class="hint" style="margin-bottom:8px">By document</div>'+ovBars([
        {label:'Indents / PO',value:indentTotal,color:'var(--indigo)'},
        {label:'Work orders / WO',value:woTotal,color:'var(--seal)'}])+
      '<div class="sep"></div><div class="hint" style="margin-bottom:8px">By status</div>'+ovBars([
        {label:'Approved / completed',value:approved,color:'var(--seal)'},
        {label:'In progress',value:inprog,color:'var(--hold)'},
        {label:'Rejected / cancelled',value:rejected,color:'var(--stop)'}])+
      '<div class="sep"></div><div class="hint" style="margin-bottom:8px">By engine</div>'+ovBars([
        {label:'Custom chain (legacy)',value:reqs.length,color:'var(--cyan)'},
        {label:'Fixed flow (ALDS)',value:flows.length,color:'var(--indigo)'}])+
      (flows.length?'<div class="sep"></div><div class="hint" style="margin-bottom:8px">ALDS flow by division</div>'+ovBars([
        {label:'O&M',value:divCount('O&M'),color:'var(--indigo)'},
        {label:'Project',value:divCount('Project'),color:'var(--seal)'},
        {label:'Retail',value:divCount('Retail'),color:'var(--cyan)'}]):''))+
    ovCard('Gate passes — breakdown',
      '<div class="hint" style="margin-bottom:8px">By type</div>'+ovBars([
        {label:'Early going',value:gpBy('early'),color:'var(--indigo)'},
        {label:'Half day leave',value:gpBy('halfday'),color:'var(--seal)'},
        {label:'Outpass',value:gpBy('official'),color:'var(--cyan)'}])+
      (gpBy('halfday')?'<div class="sep"></div><div class="hint" style="margin-bottom:8px">Half-day — which half</div>'+ovBars([
        {label:'1st half',value:half1,color:'var(--indigo)'},
        {label:'2nd half',value:half2,color:'var(--seal)'}].concat(halfNA>0?[{label:'Not specified',value:halfNA,color:'var(--line)'}]:[])):'')+
      '<div class="sep"></div><div class="hint" style="margin-bottom:8px">By status</div>'+ovBars([
        {label:'With HOD',value:gpSt('pending_hod'),color:'var(--hold)'},
        {label:'With HR',value:gpSt('pending_hr'),color:'var(--hold)'},
        {label:'At the gate',value:gpSt('pending_gate'),color:'var(--seal)'},
        {label:'Out',value:gpSt('out'),color:'var(--cyan)'},
        {label:'Closed',value:gpSt('closed'),color:'var(--seal)'},
        {label:'Declined',value:gpSt('rejected'),color:'var(--stop)'}]))+
    '</div>';

  return cards1+cards2+docBreak+
    // item 11: gate photo 7-day deletion — what's stored, and a log of every cleanup run
    '<div class="card" style="margin-top:16px"><div class="row" style="padding:14px 18px;border-bottom:1px solid var(--line);gap:10px;flex-wrap:wrap"><h3>Gate photos — 7-day deletion</h3>'+
      '<button class="btn sm" id="ov-purge-run" style="margin-left:auto">Run cleanup now</button></div><div id="ov-purge" style="padding:12px 18px"><span class="spin sm"></span> Loading…</div></div>'+
    '<div class="row" style="margin-top:16px;gap:10px;flex-wrap:wrap"><button class="btn primary" id="ov-dl">Download overview (Excel)</button>'+
    '<button class="btn" id="ov-usage">Open per-person usage</button>'+
    '<span class="hint">Live figures from the whole system. Usage time counts only while the app is open and in front, added up across each person\'s devices.</span></div>';
}
/* item 11: owner's view of the gate-photo deletion: stored now, overdue, and every run */
async function paintPurge(v){
  const box=$('#ov-purge',v); if(!box) return;
  try{
    const [st,lg]=await Promise.all([ rpc('gp_photo_stats'), SB.from('photo_purge_log').select('*').order('ran_at',{ascending:false}).limit(30) ]);
    if(lg.error) throw lg.error;
    const log=lg.data||[], last=log[0], mb=b=>(Number(b||0)/1048576).toFixed(1)+' MB';
    const overdue=Number(st&&st.overdue||0);
    box.innerHTML='<div class="grid g4" style="gap:10px">'+
        stat('Gate photos stored',(st&&st.stored)||0,mb(st&&st.bytes)+' · selfies + thumbnails','var(--indigo)')+
        stat('Past 7 days, not yet deleted',overdue,overdue?'Deleted at the next run':'Nothing overdue',overdue?'var(--hold)':'var(--seal)')+
        stat('Last cleanup',last?fmtDT(ts(last.ran_at)):'Not run yet',last?(last.photos_deleted+' deleted · '+mb(last.bytes_freed)):'Runs nightly at 3:00 am','var(--cyan)')+
        stat('Schedule','Daily 3:00 am','Photos are deleted 7 days after they were taken','var(--seal)')+'</div>'+
      (log.length?'<div class="scroll-x" style="margin-top:12px"><table style="min-width:560px"><thead><tr><th>When</th><th>How</th><th>Photos deleted</th><th>Space freed</th><th>Passes cleared</th><th>Problems</th></tr></thead><tbody>'+
        log.map(r=>'<tr><td>'+esc(fmtDT(ts(r.ran_at)))+'</td><td class="hint">'+esc(r.source==='manual'?'Run now':'Scheduled')+'</td><td class="num">'+r.photos_deleted+'</td><td class="num">'+mb(r.bytes_freed)+'</td><td class="num">'+r.passes_cleared+'</td><td class="hint">'+esc(r.errors||'—')+'</td></tr>').join('')+
        '</tbody></table></div>'
        :'<p class="hint" style="margin-top:10px">No cleanup has run yet. It runs every night at 3:00 am, or tap “Run cleanup now”.</p>');
  }catch(e){ box.innerHTML='<p class="hint">Could not load the deletion log ('+esc((e.message||'').replace(/^.*?: /,''))+'). Has 59-photo-purge-and-site-tags.sql been run?</p>'; }
}
function wireOverview(v){
  paintPurge(v);
  if($('#ov-purge-run',v)) $('#ov-purge-run',v).onclick=async()=>{ const b=$('#ov-purge-run',v); b.disabled=true; b.textContent='Running…';
    try{ const {data,error}=await SB.functions.invoke('gate-photo-purge',{body:{source:'manual'}}); if(error) throw error;
      if(data&&data.skipped) toast(data.reason||'Skipped — it ran a few minutes ago.','hold');
      else toast('Cleanup done — '+((data&&data.deleted)||0)+' photo(s) deleted.','ok');
      paintPurge(v); }
    catch(e){ toast('Cleanup could not run: '+((e&&e.message)||'is the gate-photo-purge function deployed?'),'bad'); }
    finally{ b.disabled=false; b.textContent='Run cleanup now'; } };
  if($('#ov-usage',v)) $('#ov-usage',v).onclick=()=>go({name:'usage'});
  if($('#ov-dl',v)) $('#ov-dl',v).onclick=()=>{
    if(!window.XLSX) return toast('Spreadsheet engine still loading — try again in a moment.','bad');
    const reqs=DB.requests, flows=DB.flows, gp=DB.passes, us=DB.users, teamMs=f=>us.reduce((t,u)=>t+f(u),0);
    const S=[['SETU — system overview','as of '+fmtDT(Date.now())],[],
      ['People (total)',us.length],['People (active)',us.filter(u=>u.active).length],
      ['System time — today',hms(teamMs(u=>spanMs(u,1)))],['System time — this month',hms(teamMs(monthMs))],['System time — all time',hms(teamMs(u=>statsOf(u).activeMs))],[],
      ['Documents (total)',reqs.length+flows.length],
      ['  Indents / PO',reqs.filter(r=>r.type==='indent').length+flows.filter(f=>f.head==='PO').length],
      ['  Work orders / WO',reqs.filter(r=>r.type==='workorder').length+flows.filter(f=>f.head==='WO').length],
      ['  Approved / completed',reqs.filter(r=>r.status==='Approved').length+flows.filter(f=>f.status==='completed').length],
      ['  In progress',reqs.filter(r=>r.status==='In Progress'||r.status==='Info Requested').length+flows.filter(f=>f.status==='running').length],
      ['  Rejected / cancelled',reqs.filter(r=>r.status==='Rejected').length+flows.filter(f=>f.status==='cancelled').length],
      ['  Custom chain (legacy)',reqs.length],['  Fixed flow (ALDS)',flows.length],[],
      ['Gate passes (total)',gp.length],
      ['  Early going',gp.filter(g=>g.kind==='early').length],
      ['  Half day leave',gp.filter(g=>g.kind==='halfday').length],
      ['    1st half',gp.filter(g=>g.kind==='halfday'&&g.halfPart==='1st').length],
      ['    2nd half',gp.filter(g=>g.kind==='halfday'&&g.halfPart==='2nd').length],
      ['  Outpass',gp.filter(g=>g.kind==='official').length],
      ['  With HOD',gp.filter(g=>g.status==='pending_hod').length],
      ['  With HR',gp.filter(g=>g.status==='pending_hr').length],
      ['  At the gate',gp.filter(g=>g.status==='pending_gate').length],
      ['  Out',gp.filter(g=>g.status==='out').length],
      ['  Closed',gp.filter(g=>g.status==='closed').length],
      ['  Declined',gp.filter(g=>g.status==='rejected').length]];
    const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(S),'Overview');
    XLSX.writeFile(wb,'setu-overview-'+new Date().toISOString().slice(0,10)+'.xlsx'); toast('Overview downloaded.','ok');
  };
}
function viewUsage(){
  if(!storageInfo){ rpc('storage_usage').then(x=>{storageInfo=x; if(ROUTE.name==='usage') render()}).catch(()=>{}) }
  head('Usage','Who is actually using the system, and how much');
  const us=DB.users.slice(), teamMs=f=>us.reduce((t,u)=>t+f(u),0);
  const onlineNow=us.filter(u=>{const l=statsOf(u).lastLogin;return l&&Date.now()-l<15*60000}).length, pinsSet=us.filter(pinOK).length;
  const totalWork=us.reduce((t,u)=>{const w=workOf(u);return t+w.acted+w.tasks},0);
  const sorters={today:(a,b)=>spanMs(b,1)-spanMs(a,1),week:(a,b)=>spanMs(b,7)-spanMs(a,7),month:(a,b)=>monthMs(b)-monthMs(a),all:(a,b)=>(statsOf(b).activeMs||0)-(statsOf(a).activeMs||0),name:(a,b)=>a.name.localeCompare(b.name),last:(a,b)=>(statsOf(b).lastLogin||0)-(statsOf(a).lastLogin||0)};
  us.sort(sorters[usageSort]||sorters.today);
  return '<div class="grid g4">'+stat('People registered',us.length,us.filter(u=>u.active).length+' active','var(--indigo)')+stat('Seen in last 15 min',onlineNow,onlineNow?'Working right now':'Nobody signed in just now','var(--seal)')+
    stat('PINs set today',pinsSet+' / '+us.filter(u=>u.active).length,'Only these people can approve','var(--hold)')+stat('Decisions and tasks',totalWork,'Recorded across every request','var(--cyan)')+'</div>'+
    (storageInfo?'<div class="grid g3" style="margin-top:14px">'+stat('Storage used',kb(storageInfo.bytes),storageInfo.files+' files, '+storageInfo.images+' of them photos',storageInfo.bytes>800*1048576?'var(--stop)':'var(--seal)')+
      stat('Free allowance',kb(1073741824),Math.round(storageInfo.bytes/1073741824*100)+'% used — Pro plan raises it to 100 GB','var(--indigo)')+
      stat('Average per file',storageInfo.files?kb(storageInfo.bytes/storageInfo.files):'—','Photos are shrunk to ~1600px before upload','var(--cyan)')+'</div>':'')+
    '<div class="grid g3" style="margin-top:14px">'+stat('Today, whole team',hms(teamMs(u=>spanMs(u,1))),us.filter(activeToday).length+' people active today','var(--indigo)')+stat('This month, whole team',hms(teamMs(monthMs)),'Calendar month to date','var(--indigo)')+stat('All time, whole team',hms(teamMs(u=>statsOf(u).activeMs)),'Since the first sign-in','var(--indigo)')+'</div>'+
    '<div class="tabs" style="margin-top:20px">'+[['today','Today'],['week','Last 7 days'],['month','This month'],['all','All time'],['last','Last seen'],['name','Name']].map(t=>'<button data-s="'+t[0]+'" class="'+(usageSort===t[0]?'on':'')+'">'+t[1]+'</button>').join('')+'</div>'+
    '<div class="row" style="margin:10px 0 0;gap:10px;flex-wrap:wrap"><input id="us-q" type="search" placeholder="Search a person — name, employee code, email or department" style="max-width:380px" value="'+esc(usageQ||'')+'"><span class="hint" id="us-count"></span></div>'+
    '<div class="card scroll-x"><table style="min-width:980px"><thead><tr><th>Person</th><th>Employee code</th><th>Department</th><th>Last signed in</th><th>Today</th><th>7 days</th><th>This month</th><th>All time</th><th>Sign-ins</th><th>Raised</th><th>Decisions</th><th>Tasks</th></tr></thead><tbody>'+
    us.map(u=>{const st=statsOf(u),w=workOf(u);return '<tr data-q="'+esc((u.name+' '+(u.empId||'')+' '+(u.email||'')+' '+(u.dept||'')).toLowerCase())+'"><td><div class="row" style="gap:10px"><div class="av sm">'+inits(u.name)+'</div><div><b>'+esc(u.name)+'</b>'+(activeToday(u)?' <span class="tag t-ok">active today</span>':'')+'<div class="hint">'+esc(u.email)+'</div></div></div></td><td class="hint">'+esc(u.empId||'—')+'</td><td class="hint">'+esc(u.dept||'')+'</td><td class="hint">'+(st.lastLogin?esc(fmtDT(st.lastLogin)):'Never signed in')+'</td>'+
      '<td class="num">'+hms(spanMs(u,1))+'</td><td class="num">'+hms(spanMs(u,7))+'</td><td class="num">'+hms(monthMs(u))+'</td><td class="num">'+hms(st.activeMs)+'</td><td class="num">'+(st.logins||0)+'</td><td class="num">'+w.raised+'</td><td class="num">'+w.acted+'</td><td class="num">'+w.tasks+'</td></tr>'}).join('')+'</tbody></table></div>'+
    '<div class="row" style="margin-top:16px;gap:10px;flex-wrap:wrap"><button class="btn primary" id="ux-dl">Download usage</button><span class="hint">Time counts only while the tab is open and in front, so it reflects attention rather than a window left running. Recorded on the server, so phone and laptop add up to one figure per person.</span></div>';
}
function wireUsage(v){
  $$('.tabs button',v).forEach(b=>b.onclick=()=>{usageSort=b.dataset.s;render()});
  // live person search — filter rows in place so the box keeps focus as you type
  const q=$('#us-q',v);
  const applyQ=()=>{ const s=(usageQ||'').trim().toLowerCase(); let n=0, total=0;
    $$('tbody tr',v).forEach(tr=>{ total++; const hit=!s||(tr.dataset.q||'').includes(s); tr.style.display=hit?'':'none'; if(hit)n++; });
    const c=$('#us-count',v); if(c) c.textContent=s?(n+' of '+total+' '+(n===1?'person':'people')):''; };
  if(q){ q.oninput=()=>{ usageQ=q.value; applyQ(); }; }
  applyQ();
  $('#ux-dl',v).onclick=()=>{const A=[['Person','Email','Department','Designation','Last signed in','Sign-ins','Today','Last 7 days','This month','All time','Requests raised','Decisions made','Tasks closed','Account active','PIN set today']];
    DB.users.forEach(u=>{const st=statsOf(u),w=workOf(u);A.push([u.name,u.email,u.dept||'',u.role||'',st.lastLogin?fmtDT(st.lastLogin):'Never',st.logins||0,hms(spanMs(u,1)),hms(spanMs(u,7)),hms(monthMs(u)),hms(st.activeMs),w.raised,w.acted,w.tasks,u.active?'Yes':'No',pinOK(u)?'Yes':'No'])});
    const B=[['Date'].concat(DB.users.map(u=>u.name))]; const days={}; DB.users.forEach(u=>Object.keys(statsOf(u).daily).forEach(d=>days[d]=1));
    Object.keys(days).sort().reverse().forEach(d=>B.push([d].concat(DB.users.map(u=>hms(statsOf(u).daily[d]||0)))));
    const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(A),'Usage summary'); XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(B),'Day by day');
    XLSX.writeFile(wb,'setu-usage-'+new Date().toISOString().slice(0,10)+'.xlsx'); toast('Usage downloaded.','ok')};
}

/* ============================================================
   v143 (114): My profile + reporting hierarchy + Org & profiles (admins)
   The person edits phone / photo / location / what-I-handle; email,
   designation and department go through a change request (the flag).
   The reporting line is filled by the people themselves, level by level;
   the senior confirms; "This is final" locks it. The server decides it all.
   ============================================================ */
let hierDraft=[], orgF='todo', orgQ='', meBusy=false, orgTab='people', numQ='', numRes=null, numBusy=false, meErr='', meHErr='';
const hierDone=u=>!!(u&&(u.hierFinal||u.noSenior));
const hierMust=()=>!!(ME&&DB.orgReady&&DB.org&&DB.org.hier_compulsory&&!ME.owner&&!hierDone(ME));
const hierUp=id=>{ const out=[]; let u=user(id), n=0; const seen=new Set([id]);
  while(u&&u.managerId&&n<60){ const m=user(u.managerId); if(!m||!m.id||seen.has(m.id)) break; seen.add(m.id); out.push({u:m,confirmed:!!u.managerConfirmed}); u=m; n++; } return out; };
const hierTop=id=>{ const c=hierUp(id); return c.length?c[c.length-1].u:user(id); };
const mySugOpen=()=>(DB.hierSug||[]).filter(g=>g.personId===ME.id&&g.status==='open');
const meBadge=()=>ME?pendingTeam(ME.id).length+mySugOpen().length:0;
const orgBadge=()=>(DB.profReqs||[]).filter(q=>q.status==='pending').length+(DB.hierSug||[]).filter(g=>g.status==='conflict').length;
const hierState=u=>u.noSenior?'top':!u.managerId?'none':!u.managerConfirmed?'wait':u.hierFinal?'final':'open';
const HIER_TAG={top:['t-ok','Top person'],none:['t-bad','Not filled'],wait:['t-hold','Waiting for a yes'],final:['t-ok','Final'],open:['t-prog','Confirmed, not final']};
const hierTag=u=>{ const t=HIER_TAG[hierState(u)]; return '<span class="tag '+t[0]+'">'+t[1]+'</span>'; };
const avHTML=(u,cls)=>'<div class="av '+(cls||'')+'"'+(u.photo?' data-avph="'+esc(u.photo)+'"':'')+'>'+inits(u.name)+'</div>';
function avLoad(scope){ $$('[data-avph]',scope).forEach(async el=>{ if(el.dataset.done) return; el.dataset.done='1';
  try{ const url=await imgURL(el.dataset.avph); el.style.backgroundImage='url("'+url+'")'; el.style.backgroundSize='cover'; el.style.backgroundPosition='center'; el.textContent=''; }catch(e){} }); }
function hierNudge(v){
  if(!ME||!DB.orgReady||ROUTE.name==='me'||ROUTE.name==='garuda'||hierDone(ME)) return;
  if(['dash','gate','queue','mine','inbox'].indexOf(ROUTE.name)<0) return;
  v.insertAdjacentHTML('afterbegin','<div class="card pad" id="hier-nudge" style="margin-bottom:14px;border-color:var(--hold);display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:200px"><b>Fill your reporting line</b><div class="hint">'+(ME.managerId?'Check who you report to and press “This is final”.':'Tell SETU who you report to. It takes a minute.')+'</div></div><button class="btn sm primary" id="hier-nudge-go">Open my profile</button></div>');
  $('#hier-nudge-go',v).onclick=()=>go({name:'me'});
}
const ME_FIELD={email:'Email',designation:'Designation',department:'Department'};
function viewMe(){
  head('My profile','Your details and who you report to');
  if(viewMe._last!==ME.id){ viewMe._last=ME.id; meErr=''; meHErr=''; }
  const u=ME, reqs=(DB.profReqs||[]).filter(q=>q.userId===u.id), pendOf=f=>reqs.find(q=>q.field===f&&q.status==='pending');
  const locked=(f,val)=>{ const q=pendOf(f); return '<div class="me-row"><div class="hint">'+ME_FIELD[f]+'</div><div style="min-width:0;flex:1"><b style="word-break:break-word">'+esc(val||'—')+'</b>'+(q?'<div class="hint" style="color:var(--hold)">Change to “'+esc(q.newValue)+'” is waiting for an admin</div>':'')+'</div><button class="btn sm ghost" data-flag="'+f+'" title="Ask an admin to change this">⚑ '+(q?'Edit request':'Request change')+'</button></div>'; };
  const plain=(l,val)=>val?'<div class="me-row"><div class="hint">'+esc(l)+'</div><div style="flex:1"><b>'+esc(val)+'</b></div></div>':'';
  let html='<div id="me-root">';
  if(hierMust()) html+='<div class="card pad" style="margin-bottom:14px;border-color:var(--stop)"><b>Your reporting line is needed before you can use SETU</b><div class="hint" style="margin-top:4px">Add who you report to below and press “This is final”. The rest of SETU opens straight after.</div></div>';
  html+='<div class="card pad" style="margin-bottom:14px"><div class="row" style="gap:14px;align-items:center;flex-wrap:wrap"><div class="av" id="me-photo" style="width:76px;height:76px;font-size:24px"'+(u.photo?' data-avph="'+esc(u.photo)+'"':'')+'>'+inits(u.name)+'</div>'+
    '<div style="flex:1;min-width:180px"><h3 style="margin:0">'+esc(u.name)+'</h3><div class="hint">'+esc(u.role||'')+(u.dept?' · '+esc(u.dept):'')+(u.empId?' · '+esc(u.empId):'')+'</div>'+
    '<div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn sm" id="me-pic">'+(u.photo?'Change photo':'Add a photo')+'</button>'+(u.photo?'<button class="btn sm ghost" id="me-picrm">Remove</button>':'')+'<input type="file" id="me-picfile" accept="image/*" class="hide"></div></div></div>'+
    '<div style="margin-top:14px">'+plain('Employee ID',u.empId)+locked('designation',u.role)+locked('department',u.dept)+locked('email',u.email)+plain('Division',u.division)+'</div>'+
    '<p class="hint" style="margin:10px 0 0">Designation, department and email are changed by an admin. Tap ⚑ to send the correct detail.</p></div>';
  html+='<div class="card pad" style="margin-bottom:14px"><h3 style="margin:0 0 10px">Details you can change</h3><div class="grid g2" style="gap:12px">'+
    '<div><label for="me-phone">Mobile number</label><input id="me-phone" type="tel" inputmode="tel" maxlength="16" value="'+esc(u.phone)+'" placeholder="10-digit mobile" autocomplete="off"></div>'+
    '<div><label for="me-loc">Location</label><input id="me-loc" type="text" maxlength="80" value="'+esc(u.location)+'" placeholder="Office, city or site"></div></div>'+
    '<div style="margin-top:12px"><label for="me-handles">What I handle</label><textarea id="me-handles" rows="2" maxlength="300" placeholder="Stations, regions or the kind of work you look after">'+esc(u.handles)+'</textarea></div>'+
    '<div class="row" style="margin-top:12px;gap:10px;align-items:center"><button class="btn primary" id="me-save">Save</button><span id="me-err" class="hint" style="color:var(--stop)">'+esc(meErr)+'</span></div></div>';
  if(reqs.length) html+='<div class="card" style="margin-bottom:14px"><div style="padding:12px 16px;border-bottom:1px solid var(--line)"><b>My change requests</b></div><table class="cards"><thead><tr><th>Detail</th><th>Asked</th><th>Status</th></tr></thead><tbody>'+
    reqs.slice(0,12).map(q=>'<tr><td><b>'+esc(ME_FIELD[q.field]||q.field)+'</b><div class="hint">'+esc(fmtD(q.createdAt))+'</div></td><td>'+esc(q.newValue)+'<div class="hint">was '+esc(q.oldValue||'—')+'</div></td><td>'+(q.status==='pending'?'<span class="tag t-hold">Waiting</span>':q.status==='accepted'?'<span class="tag t-ok">Accepted</span>':'<span class="tag t-bad">Declined</span>')+(q.note?'<div class="hint">'+esc(q.note)+'</div>':'')+(q.decidedName?'<div class="hint">by '+esc(q.decidedName)+'</div>':'')+'</td></tr>').join('')+'</tbody></table></div>';
  // ---- reporting line
  const chain=hierUp(u.id), sug=mySugOpen(), top=hierTop(u.id), mine=(DB.hierSug||[]).filter(g=>g.byUser===u.id);
  html+='<div class="card pad" style="margin-bottom:14px" id="me-hier"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><h3 style="margin:0;flex:1">Who I report to</h3>'+hierTag(u)+'</div>';
  if(u.noSenior) html+='<p class="hint" style="margin:8px 0 0">You are marked as a top person — nobody is above you.</p>';
  else{
    html+=chain.length?'<div style="margin-top:10px">'+chain.map((c,i)=>'<div class="filerow"><span class="tag t-wait" style="min-width:64px;text-align:center">Level '+(i+1)+'</span>'+avHTML(c.u,'sm')+'<div style="min-width:0;flex:1"><b data-person="'+c.u.id+'" style="cursor:pointer">'+esc(c.u.name)+'</b><div class="hint">'+esc(c.u.role||'')+(c.u.dept?' · '+esc(c.u.dept):'')+'</div></div>'+(c.confirmed?'<span class="tag t-ok">Confirmed</span>':'<span class="tag t-hold">'+(i===0?'Waiting for their yes':'Not confirmed yet')+'</span>')+'</div>').join('')+'</div>'
      :'<p class="hint" style="margin:8px 0 0">Nobody yet. Add the person you report to directly as Level 1, then the levels above if you know them.</p>';
    if(chain.length>1) html+='<p class="hint" style="margin:8px 0 0">Levels above the first come from what your seniors filled in — the line joins up by itself.</p>';
    if(sug.length) html+='<div style="margin-top:12px;padding:10px 12px;border:1px solid var(--hold);border-radius:var(--r)"><b>Suggested for you</b>'+sug.map(g=>'<div class="filerow"><div style="min-width:0;flex:1">'+esc(user(g.byUser).name)+' added <b>'+esc(user(g.seniorId).name)+'</b> as the person above you.</div><button class="btn sm ok" data-sugyes="'+g.id+'">Yes, I report to them</button><button class="btn sm" data-sugno="'+g.id+'">Dismiss</button></div>').join('')+'<div class="hint">You can leave these open and add your own.</div></div>';
    const base=chain.length;
    html+='<div style="margin-top:14px"><b>'+(base?'Add a level above '+esc(top.name):'Add your reporting line')+'</b>'+
      (hierDraft.length?'<div style="margin-top:8px">'+hierDraft.map((id,i)=>'<div class="filerow"><span class="tag t-prog" style="min-width:64px;text-align:center">Level '+(base+i+1)+'</span><div style="min-width:0;flex:1"><b>'+esc(user(id).name)+'</b><div class="hint">'+esc(user(id).role||'')+'</div></div><button class="btn sm ghost" data-drm="'+i+'">Remove</button></div>').join('')+'</div>':'')+
      '<div id="me-pick" style="margin-top:8px"></div><div class="hint" style="margin-top:4px">Search and pick Level '+(base+hierDraft.length+1)+'. Add as many levels as you want.</div></div>'+
      '<div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap;align-items:center">'+
        (hierDraft.length?'<button class="btn" id="me-hsave">Save'+(u.hierFinal?' the added level'+(hierDraft.length>1?'s':''):'')+'</button>':'')+
        (!u.hierFinal?'<button class="btn primary" id="me-hfinal">This is final</button>':'')+
        (!u.hierFinal&&u.managerId?'<button class="btn ghost" id="me-hclear">Start again</button>':'')+
        '<span id="me-herr" class="hint" style="color:var(--stop)">'+esc(meHErr)+'</span></div>'+
      '<p class="hint" style="margin:8px 0 0">'+(u.hierFinal?'Your line is final. You can still add levels above; to correct a level, ask an admin.':'After “This is final” only an admin can correct it. You can still add more levels above later.')+'</p>';
    if(mine.length) html+='<div class="hint" style="margin-top:8px">Waiting on others: '+mine.map(g=>esc(user(g.personId).name)+' → '+esc(user(g.seniorId).name)+(g.status==='conflict'?' (with the admins)':'')).join(' · ')+'</div>';
  }
  html+='</div>';
  // ---- people who report to me
  const pend=pendingTeam(u.id), team=teamOf(u.id);
  if(pend.length||team.length||isManager(u)){
    html+='<div class="card pad" id="me-team"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><h3 style="margin:0;flex:1">People who report to me</h3><span class="tag t-prog">'+team.length+'</span></div>'+
      (pend.length?'<div style="margin-top:10px;padding:10px 12px;border:1px solid var(--hold);border-radius:var(--r)"><b>Waiting for your yes</b>'+pend.map(x=>'<div class="filerow">'+avHTML(x,'sm')+'<div style="min-width:0;flex:1"><b>'+esc(x.name)+'</b><div class="hint">'+esc(x.role||'')+(x.dept?' · '+esc(x.dept):'')+'</div></div><button class="btn sm ok" data-tyes="'+x.id+'">Reports to me</button><button class="btn sm" data-tno="'+x.id+'">Not my team</button></div>').join('')+'</div>':'')+
      (team.length?'<div style="margin-top:10px">'+team.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(x=>'<div class="filerow">'+avHTML(x,'sm')+'<div style="min-width:0;flex:1"><b data-person="'+x.id+'" style="cursor:pointer">'+esc(x.name)+'</b><div class="hint">'+esc(x.role||'')+(x.dept?' · '+esc(x.dept):'')+'</div></div></div>').join('')+'</div>':(!pend.length?'<p class="hint" style="margin:8px 0 0">Nobody yet.</p>':''))+
      (isManager(u)?'<div style="margin-top:12px"><b>Add someone to my team</b><div id="me-addteam" style="margin-top:6px"></div><div class="hint" style="margin-top:4px">They are mapped to you straight away and are told about it.</div></div>':'')+'</div>';
  }
  return html+'</div>';
}
async function mePhoto(file){
  let bmp; try{ bmp=await createImageBitmap(file,{imageOrientation:'from-image'}); }catch(e1){ try{ bmp=await createImageBitmap(file); }catch(e){ throw new Error('That file could not be read as a photo.'); } }
  const side=Math.min(bmp.width,bmp.height), c=document.createElement('canvas'); c.width=c.height=400;
  c.getContext('2d').drawImage(bmp,(bmp.width-side)/2,(bmp.height-side)/2,side,side,0,0,400,400); bmp.close&&bmp.close();
  const blob=await new Promise(res=>c.toBlob(res,'image/jpeg',0.85)); if(!blob) throw new Error('That photo could not be prepared.');
  const path=ME.id+'/profile-'+uid()+'.jpg';
  const {error}=await SB.storage.from('documents').upload(path,blob,{contentType:'image/jpeg',upsert:false}); if(error) throw error;
  return path;
}
function wireMe(v){
  avLoad(v); wirePersonLinks(v);
  const refresh=async msg=>{ await load(['people']); render(); paintNav(); if(msg) toast(msg,'ok'); };
  const saveDetails=async photo=>{ await rpc('my_profile_save',{p_phone:$('#me-phone',v).value,p_location:$('#me-loc',v).value,p_handles:$('#me-handles',v).value,p_photo:photo===undefined?ME.photo:photo}); };
  // the message is kept in a variable too, so a redraw of the page cannot wipe it before it is read
  $('#me-save',v).onclick=async()=>{ meErr=''; $('#me-err',v).textContent=''; try{ busy(true); await saveDetails(); busy(false); await refresh('Saved.'); }catch(e){ busy(false); meErr=(e.message||'').replace(/^.*?: /,''); const el=$('#me-err'); if(el) el.textContent=meErr; } };
  $('#me-pic',v).onclick=()=>$('#me-picfile',v).click();
  $('#me-picfile',v).onchange=async e=>{ const f=e.target.files&&e.target.files[0]; if(!f) return; const old=ME.photo;
    try{ busy(true); const path=await mePhoto(f); await saveDetails(path); if(old){ try{ await SB.storage.from('documents').remove([old]); }catch(_){} } busy(false); await refresh('Photo updated.'); }catch(err){ busy(false); fail(err); } };
  if($('#me-picrm',v)) $('#me-picrm',v).onclick=async()=>{ const old=ME.photo; try{ busy(true); await saveDetails(''); if(old){ try{ await SB.storage.from('documents').remove([old]); }catch(_){} } busy(false); await refresh('Photo removed.'); }catch(err){ busy(false); fail(err); } };
  $$('[data-flag]',v).forEach(b=>b.onclick=()=>meFlagDialog(b.dataset.flag));
  // reporting line
  const pick=$('#me-pick',v);
  if(pick) personPicker(pick,{placeholder:'Search a name or employee ID',exclude:()=>[ME.id].concat(hierUp(ME.id).map(c=>c.u.id),hierDraft),onPick:id=>{ hierDraft.push(id); render(); }});
  $$('[data-drm]',v).forEach(b=>b.onclick=()=>{ hierDraft.splice(Number(b.dataset.drm),1); render(); });
  const send=async final=>{ const err=$('#me-herr',v); err.textContent=''; meHErr='';
    try{ busy(true); const r=await rpc('hier_set',{p_levels:hierDraft.length?hierDraft:null,p_final:final}); hierDraft=[]; busy(false);
      const bits=[]; if(r&&r.set) bits.push('Level 1 is waiting for their yes'); if(r&&r.suggested) bits.push(r.suggested+' level'+(r.suggested===1?'':'s')+' suggested to your senior'+(r.suggested===1?'':'s')); if(r&&r.conflicts) bits.push(r.conflicts+' sent to the admins to settle');
      await refresh((final?'Your reporting line is final. ':'Saved. ')+bits.join(' · ')); }
    catch(e){ busy(false); meHErr=(e.message||'').replace(/^.*?: /,''); const el=$('#me-herr'); if(el) el.textContent=meHErr; } };
  if($('#me-hsave',v)) $('#me-hsave',v).onclick=()=>send(false);
  if($('#me-hfinal',v)) $('#me-hfinal',v).onclick=()=>{ if(!ME.managerId&&!hierDraft.length){ $('#me-herr',v).textContent='Add your first reporting person before you make it final.'; return; }
    modal({title:'Make it final?',body:'<p style="margin:0">After this, only an admin can correct your reporting line. You can still add more levels above.</p>',footer:'<button class="btn" data-x>Not yet</button><button class="btn primary" id="hf-yes">Yes, this is final</button>',onOpen:(m,close)=>{ $('#hf-yes',m).onclick=()=>{ close(); send(true); }; }}); };
  if($('#me-hclear',v)) $('#me-hclear',v).onclick=async()=>{ try{ await rpc('hier_clear'); hierDraft=[]; await refresh('Cleared. Add your reporting line again.'); }catch(e){ fail(e); } };
  const act=async(fn,args,msg)=>{ try{ await rpc(fn,args); await refresh(msg); }catch(e){ fail(e); } };
  $$('[data-sugyes]',v).forEach(b=>b.onclick=()=>act('hier_suggestion_decide',{p_id:b.dataset.sugyes,p_accept:true},'Added. Waiting for their yes.'));
  $$('[data-sugno]',v).forEach(b=>b.onclick=()=>act('hier_suggestion_decide',{p_id:b.dataset.sugno,p_accept:false},'Dismissed.'));
  $$('[data-tyes]',v).forEach(b=>b.onclick=()=>act('confirm_team',{p_user:b.dataset.tyes,p_accept:true},user(b.dataset.tyes).name+' reports to you.'));
  $$('[data-tno]',v).forEach(b=>b.onclick=()=>act('confirm_team',{p_user:b.dataset.tno,p_accept:false},'Removed. They will be asked to choose again.'));
  const at=$('#me-addteam',v);
  if(at) personPicker(at,{placeholder:'Search a name or employee ID',exclude:()=>[ME.id].concat(teamOf(ME.id).map(x=>x.id),hierUp(ME.id).map(c=>c.u.id)),onPick:id=>act('add_team_member',{p_user:id},user(id).name+' added to your team.')});
}
function meFlagDialog(f){
  const cur=f==='email'?ME.email:f==='designation'?ME.role:ME.dept, q=(DB.profReqs||[]).find(x=>x.userId===ME.id&&x.field===f&&x.status==='pending');
  modal({title:'Ask to change your '+ME_FIELD[f].toLowerCase(),
    body:'<p class="hint" style="margin:0 0 10px">Now: <b>'+esc(cur||'—')+'</b>. An admin will accept or decline; you are told either way.</p>'+
      '<label for="fl-val">Correct '+ME_FIELD[f].toLowerCase()+'</label>'+(f==='department'?'<select id="fl-val">'+deptOptions(q?q.newValue:'')+'</select>':'<input id="fl-val" type="'+(f==='email'?'email':'text')+'" value="'+esc(q?q.newValue:'')+'" autocomplete="off">')+
      '<label for="fl-why" style="margin-top:10px">Reason (optional)</label><input id="fl-why" type="text" maxlength="200" value="'+esc(q?q.reason:'')+'">'+
      (f==='email'?'<p class="hint" style="margin:8px 0 0">This changes the email shown on your profile. You keep signing in the same way as today.</p>':'')+
      '<div id="fl-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="fl-go">Send to admin</button>',
    onOpen:(m,close)=>{ $('#fl-go',m).onclick=async()=>{ try{ await rpc('profile_change_request',{p_field:f,p_value:$('#fl-val',m).value,p_reason:$('#fl-why',m).value}); close(); await load(['people']); render(); toast('Sent to the admins.','ok'); }
      catch(e){ $('#fl-err',m).textContent=(e.message||'').replace(/^.*?: /,''); } }; }});
}
/* ---- Org & profiles: admins decide change requests, watch the hierarchy fill up ---- */
function viewOrg(){
  head('Org & profiles','Change requests and the reporting hierarchy');
  const reqs=(DB.profReqs||[]).filter(q=>q.status==='pending'), conf=(DB.hierSug||[]).filter(g=>g.status==='conflict');
  const act=DB.users.filter(u=>u.active), cnt=k=>act.filter(u=>hierState(u)===k).length;
  const todo=u=>{ const k=hierState(u); return k==='none'||k==='wait'||k==='open'; };
  let html='<div id="org-root">';
  if(!DB.numReady) orgTab='people';
  if(DB.numReady) html+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:14px"><button class="btn sm '+(orgTab==='people'?'primary':'')+'" data-orgtab="people">Requests &amp; hierarchy</button><button class="btn sm '+(orgTab==='details'?'primary':'')+'" data-orgtab="details">Details &amp; number register</button>'+(ME.owner&&DB.aiReady?'<button class="btn sm '+(orgTab==='ai'?'primary':'')+'" data-orgtab="ai">Ask SETU</button>':'')+(ME.owner&&DB.mtReady?'<button class="btn sm '+(orgTab==='meet'?'primary':'')+'" data-orgtab="meet">Meetings</button>':'')+(ME.owner&&DB.ownReady?'<button class="btn sm '+(orgTab==='chats'?'primary':'')+'" data-orgtab="chats">Chats</button><button class="btn sm '+(orgTab==='clean'?'primary':'')+'" data-orgtab="clean">Clean up</button>':'')+'</div>';
  if((orgTab==='chats'||orgTab==='clean')&&!(ME.owner&&DB.ownReady)) orgTab='people';
  if(orgTab==='chats') return html+viewOwnChats()+'</div>';
  if(orgTab==='clean') return html+viewOwnClean()+'</div>';
  if(orgTab==='ai'&&ME.owner&&DB.aiReady) return html+viewOrgAI()+'</div>';
  if(orgTab==='meet'&&ME.owner&&DB.mtReady) return html+viewOrgMeet()+'</div>';
  if(orgTab==='details') return html+viewOrgDetails()+'</div>';
  html+='<div class="card" style="margin-bottom:14px"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line)"><b style="flex:1">Change requests</b><span class="tag '+(reqs.length?'t-hold':'t-ok')+'">'+reqs.length+' waiting</span></div>'+
    (reqs.length?'<table class="cards"><thead><tr><th>Person</th><th>Detail</th><th>From → to</th><th></th></tr></thead><tbody>'+reqs.map(q=>{ const u=user(q.userId); return '<tr><td><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.empId||'')+(u.dept?' · '+esc(u.dept):'')+'</div></td><td>'+esc(ME_FIELD[q.field]||q.field)+'<div class="hint">'+esc(fmtD(q.createdAt))+'</div></td><td><span class="hint">'+esc(q.oldValue||'—')+'</span> → <b>'+esc(q.newValue)+'</b>'+(q.reason?'<div class="hint">“'+esc(q.reason)+'”</div>':'')+'</td><td style="text-align:right;white-space:nowrap"><button class="btn sm ok" data-rqyes="'+q.id+'">Accept</button> <button class="btn sm" data-rqno="'+q.id+'">Decline</button></td></tr>'; }).join('')+'</tbody></table>'
      :'<p class="hint" style="padding:14px 16px;margin:0">No request is waiting.</p>')+'</div>';
  if(conf.length) html+='<div class="card" style="margin-bottom:14px;border-color:var(--hold)"><div style="padding:12px 16px;border-bottom:1px solid var(--line)"><b>Hierarchy conflicts to settle</b><div class="hint">Two people said different things about who someone reports to.</div></div>'+conf.map(g=>{ const p=user(g.personId), cur=p.managerId?user(p.managerId).name:(p.noSenior?'nobody (top person)':'nobody'); return '<div class="filerow" style="padding:10px 16px"><div style="min-width:0;flex:1"><b>'+esc(p.name)+'</b> — '+esc(user(g.byUser).name)+' says they report to <b>'+esc(user(g.seniorId).name)+'</b>. In SETU now: '+esc(cur)+'.</div><button class="btn sm" data-cfyes="'+g.id+'">Change to '+esc(user(g.seniorId).name.split(' ')[0])+'</button><button class="btn sm ghost" data-cfno="'+g.id+'">Keep as it is</button></div>'; }).join('')+'</div>';
  const tile=(k,l,n,c)=>'<button class="card stat tap" data-orgf="'+k+'" style="--acc:'+c+';text-align:left;'+(orgF===k?'outline:2px solid var(--indigo)':'')+'"><div class="k">'+l+'</div><div class="v num">'+n+'</div></button>';
  html+='<div class="grid g4" style="gap:10px;margin-bottom:12px">'+tile('none','Not filled',cnt('none'),'var(--stop)')+tile('wait','Waiting for a yes',cnt('wait'),'var(--hold)')+tile('open','Confirmed, not final',cnt('open'),'var(--indigo)')+tile('done','Final / top',cnt('final')+cnt('top'),'var(--seal)')+'</div>';
  html+='<div class="card pad" style="margin-bottom:12px"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:220px"><b>Reporting hierarchy is '+(DB.org.hier_compulsory?'compulsory':'optional (reminders only)')+'</b><div class="hint">'+(DB.org.hier_compulsory?'Nobody can use SETU until their line is final.':'People see a reminder on their home page until their line is final.')+'</div></div>'+
    '<button class="btn sm" id="org-remind">Send a reminder now</button>'+(ME.owner?'<button class="btn sm '+(DB.org.hier_compulsory?'':'primary')+'" id="org-must">'+(DB.org.hier_compulsory?'Make it optional again':'Make hierarchy compulsory')+'</button>':'')+'</div></div>';
  const q=orgQ.trim().toLowerCase();
  let L=act.filter(u=>orgF==='todo'?todo(u):orgF==='done'?(hierState(u)==='final'||hierState(u)==='top'):orgF==='all'?true:hierState(u)===orgF);
  if(q) L=L.filter(u=>(u.name+' '+(u.empId||'')+' '+(u.dept||'')+' '+(u.role||'')+' '+(u.managerId?user(u.managerId).name:'')).toLowerCase().includes(q));
  L.sort((a,b)=>a.name.localeCompare(b.name));
  const chip=(k,l)=>'<button class="btn sm '+(orgF===k?'primary':'ghost')+'" data-orgf="'+k+'">'+l+'</button>';
  html+='<div class="card"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line);gap:8px;flex-wrap:wrap">'+chip('todo','To do')+chip('all','Everyone')+chip('done','Final')+'<input id="org-q" type="text" placeholder="Search name, employee ID, department or senior" value="'+esc(orgQ)+'" style="flex:1;min-width:200px"><span class="tag t-prog" style="align-self:center">'+L.length+'</span></div>'+
    '<table class="cards"><thead><tr><th>Person</th><th>Reports to</th><th>Status</th><th></th></tr></thead><tbody>'+
    (L.length?L.slice(0,200).map(u=>{ const up=hierUp(u.id); return '<tr><td><b data-person="'+u.id+'" style="cursor:pointer">'+esc(u.name)+'</b><div class="hint">'+esc(u.role||'')+(u.dept?' · '+esc(u.dept):'')+(u.empId?' · '+esc(u.empId):'')+'</div></td><td class="hint meta">'+(up.length?up.map(c=>esc(c.u.name)).join(' → '):'—')+'</td><td>'+hierTag(u)+'</td><td style="text-align:right;white-space:nowrap">'+
        (DB.numReady?'<button class="btn sm ghost" data-edit="'+u.id+'">Edit details</button> ':'')+(u.hierFinal&&!u.noSenior?'<button class="btn sm" data-unlock="'+u.id+'">Reopen</button> ':'')+(ME.owner?'<button class="btn sm ghost" data-top="'+u.id+'" data-on="'+(u.noSenior?'0':'1')+'">'+(u.noSenior?'Not a top person':'Mark as top person')+'</button>':'')+'</td></tr>'; }).join('')
      :'<tr><td colspan="4"><div class="empty" style="padding:18px"><p class="hint">Nobody in this list.</p></div></td></tr>')+'</tbody></table>'+(L.length>200?'<p class="hint" style="padding:10px 16px;margin:0">Showing the first 200. Search to narrow it down.</p>':'')+'</div>';
  return html+'</div>';
}
function wireOrg(v){
  const act=async(fn,args,msg)=>{ try{ busy(true); const r=await rpc(fn,args); await load(['people']); busy(false); render(); paintNav(); toast(typeof msg==='function'?msg(r):msg,'ok'); }catch(e){ busy(false); fail(e); } };
  $$('[data-rqyes]',v).forEach(b=>b.onclick=()=>act('profile_change_decide',{p_id:b.dataset.rqyes,p_accept:true,p_note:''},'Accepted — the detail is updated.'));
  $$('[data-rqno]',v).forEach(b=>b.onclick=()=>modal({title:'Decline this request',body:'<label for="dc-why">Why is it declined? (the person sees this)</label><input id="dc-why" type="text" maxlength="200"><div id="dc-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="dc-go">Decline</button>',
    onOpen:(m,close)=>{ $('#dc-go',m).onclick=async()=>{ try{ await rpc('profile_change_decide',{p_id:b.dataset.rqno,p_accept:false,p_note:$('#dc-why',m).value}); close(); await load(['people']); render(); paintNav(); toast('Declined.','ok'); }catch(e){ $('#dc-err',m).textContent=(e.message||'').replace(/^.*?: /,''); } }; }}));
  $$('[data-cfyes]',v).forEach(b=>b.onclick=()=>act('hier_conflict_settle',{p_id:b.dataset.cfyes,p_apply:true},'Changed.'));
  $$('[data-cfno]',v).forEach(b=>b.onclick=()=>act('hier_conflict_settle',{p_id:b.dataset.cfno,p_apply:false},'Kept as it is.'));
  wirePersonLinks(v);
  $$('[data-orgtab]',v).forEach(b=>b.onclick=()=>{ orgTab=b.dataset.orgtab; render(); });
  $$('[data-edit]',v).forEach(b=>b.onclick=()=>orgEditDialog(user(b.dataset.edit)));
  wireOrgDetails(v); wireOrgAI(v); wireOrgMeet(v); wireOwnChats(v); wireOwnClean(v);
  $$('[data-orgf]',v).forEach(b=>b.onclick=()=>{ orgF=b.dataset.orgf; render(); });
  const qi=$('#org-q',v); if(qi) qi.oninput=()=>{ orgQ=qi.value; const pos=qi.selectionStart; render(); const el=$('#org-q'); if(el){ el.focus(); try{ el.setSelectionRange(pos,pos); }catch(_){} } };
  $$('[data-unlock]',v).forEach(b=>b.onclick=()=>act('hier_unlock',{p_user:b.dataset.unlock},user(b.dataset.unlock).name+' can correct their line now.'));
  $$('[data-top]',v).forEach(b=>b.onclick=()=>act('hier_mark_top',{p_user:b.dataset.top,p_on:b.dataset.on==='1'},b.dataset.on==='1'?'Marked as a top person.':'No longer a top person.'));
  if($('#org-remind',v)) $('#org-remind',v).onclick=()=>act('hier_remind',{},n=>'Reminder sent to '+n+' people.');
  if($('#org-must',v)) $('#org-must',v).onclick=()=>{ const on=!DB.org.hier_compulsory;
    modal({title:on?'Make the hierarchy compulsory?':'Make it optional again?',body:'<p style="margin:0">'+(on?'From now, nobody (except you) can use SETU until their reporting line is final. They are taken straight to their profile.':'People will only see a reminder again.')+'</p>',
      footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="om-yes">'+(on?'Yes, make it compulsory':'Yes, make it optional')+'</button>',onOpen:(m,close)=>{ $('#om-yes',m).onclick=()=>{ close(); act('hier_compulsory_set',{p_on:on},on?'The hierarchy is now compulsory.':'The hierarchy is optional again.'); }; }}); };
}
/* ---- v144 (115): fill details from Excel + the company number register ---- */
function orgEditDialog(u){
  modal({title:'Details of '+u.name,
    body:'<div class="grid g2" style="gap:12px"><div><label for="oe-phone">Mobile number</label><input id="oe-phone" type="tel" value="'+esc(u.phone)+'" autocomplete="off"></div><div><label for="oe-email">Email</label><input id="oe-email" type="email" value="'+esc(u.email)+'" autocomplete="off"></div>'+
      '<div><label for="oe-loc">Location</label><input id="oe-loc" type="text" maxlength="80" value="'+esc(u.location)+'"></div><div><label for="oe-join">Date of joining</label><input id="oe-join" type="date" value="'+esc(u.joinedOn)+'"></div></div>'+
      '<p class="hint" style="margin:10px 0 0">Designation and department are changed on People &amp; masters. A number or email that someone else holds is moved with “Hand over” in the number register.</p><div id="oe-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="oe-go">Save</button>',
    onOpen:(m,close)=>{ $('#oe-go',m).onclick=async()=>{ try{ await rpc('admin_profile_details',{p_user:u.id,p_phone:$('#oe-phone',m).value,p_email:$('#oe-email',m).value,p_location:$('#oe-loc',m).value,p_joined:$('#oe-join',m).value||null}); close(); await load(['people']); render(); toast('Saved.','ok'); }
      catch(e){ $('#oe-err',m).textContent=(e.message||'').replace(/^.*?: /,''); } }; }});
}
function viewOrgDetails(){
  const act=DB.users.filter(u=>u.active&&u.empId), noPh=act.filter(u=>!u.phone).length;
  let html='<div class="card pad" style="margin-bottom:14px"><h3 style="margin:0 0 4px">Fill details from Excel</h3><p class="hint" style="margin:0 0 10px">Download the sheet (everyone, with what SETU has today), fill the mobile number, email, location and date of joining, and upload it back. An empty cell leaves that detail as it is. You see what will change before anything is saved. '+noPh+' of '+act.length+' people have no mobile number yet.</p>'+
    '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" id="bf-down">⬇ Download the sheet</button><button class="btn primary" id="bf-up">⬆ Upload the filled sheet</button></div></div>';
  html+='<div class="card pad" style="margin-bottom:14px"><h3 style="margin:0 0 4px">Company number register</h3><p class="hint" style="margin:0 0 10px">A company number or email belongs to the seat. Search one to see who holds it today and who held it before. It keeps itself whenever a number changes or an account is switched off.</p>'+
    '<div class="row" style="gap:8px"><input id="nr-q" type="text" placeholder="Mobile number or email (at least 4 characters)" value="'+esc(numQ)+'" style="flex:1;min-width:0" autocomplete="off"><button class="btn primary" id="nr-go">Search</button></div><div id="nr-err" class="hint" style="color:var(--stop);margin-top:6px"></div></div>';
  if(numBusy) html+='<p class="hint">Searching…</p>';
  else if(numRes){
    const by={}, order=[]; numRes.forEach(r=>{ const k=r.kind+'|'+r.value; if(!by[k]){ by[k]=[]; order.push(k); } by[k].push(r); });
    html+=order.length?order.map(k=>{ const L=by[k], cur=L.find(r=>!r.to_at), past=L.filter(r=>r.to_at), kind=L[0].kind, val=L[0].value;
      return '<div class="card pad" style="margin-bottom:10px" data-num="'+esc(k)+'"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:200px"><b class="num" style="font-size:16px">'+esc(val)+'</b> <span class="tag t-wait">'+(kind==='mobile'?'Mobile':'Email')+'</span>'+
        '<div style="margin-top:6px">'+(cur?'<span class="tag t-ok">Today</span> <b>'+esc(cur.holder_name)+'</b> <span class="hint">'+esc(cur.holder_role||'')+(cur.holder_dept?' · '+esc(cur.holder_dept):'')+' · since '+esc(fmtD(ts(cur.from_at)))+'</span>':'<span class="tag t-hold">Vacant</span> <span class="hint">nobody holds it today</span>')+'</div></div>'+
        '<button class="btn sm" data-hand="'+esc(kind)+'" data-val="'+esc(val)+'">Hand over</button></div>'+
        (past.length?'<div style="margin-top:10px;border-top:1px solid var(--line);padding-top:8px"><div class="hint" style="margin-bottom:4px">Earlier</div>'+past.map(r=>'<div class="hint" style="padding:2px 0"><b style="color:var(--ink)">'+esc(r.holder_name)+'</b>'+(r.holder_active?'':' (left)')+' — '+esc(fmtD(ts(r.from_at)))+' to '+esc(fmtD(ts(r.to_at)))+'</div>').join('')+'</div>':'')+'</div>'; }).join('')
      :'<div class="card pad"><p class="hint" style="margin:0">Nothing in the register matches “'+esc(numQ)+'”.</p></div>';
  }
  return html;
}
const bfDate=v=>{ if(v instanceof Date&&!isNaN(v)) return new Date(v.getTime()-v.getTimezoneOffset()*60000).toISOString().slice(0,10);
  const t=String(v==null?'':v).trim(); if(!t) return ''; let m=t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if(m) return m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');
  m=t.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/); if(m) return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'); return t; };
async function numSearch(){ const q=numQ.trim(); if(q.length<4){ numRes=null; return; } numBusy=true; render(); try{ numRes=await rpc('number_lookup',{p_q:q})||[]; }catch(e){ numRes=[]; fail(e); } numBusy=false; render(); }
function wireOrgDetails(v){
  if(!$('#bf-down',v)) return;
  $('#bf-down',v).onclick=()=>{ const A=[['Employee ID','Name','Department','Mobile','Email','Location','Date of joining']];
    DB.users.filter(u=>u.active&&u.empId).sort((a,b)=>a.name.localeCompare(b.name)).forEach(u=>A.push([u.empId,u.name,u.dept||'',u.phone||'',u.email||'',u.location||'',u.joinedOn||'']));
    const wb=XLSX.utils.book_new(), ws=XLSX.utils.aoa_to_sheet(A); ws['!cols']=[{wch:13},{wch:28},{wch:20},{wch:15},{wch:32},{wch:20},{wch:16}];
    XLSX.utils.book_append_sheet(wb,ws,'Details'); XLSX.writeFile(wb,'setu-people-details-'+DAY()+'.xlsx'); toast('Sheet downloaded. Name and Department are only for your reference.','ok'); };
  $('#bf-up',v).onclick=()=>{ const inp=document.createElement('input'); inp.type='file'; inp.accept='.xlsx,.xls,.csv';
    inp.onchange=async()=>{ const f=inp.files&&inp.files[0]; if(!f) return;
      try{ const wb=XLSX.read(await f.arrayBuffer(),{type:'array',cellDates:true}), ws=wb.Sheets[wb.SheetNames[0]], data=XLSX.utils.sheet_to_json(ws,{defval:''});
        const norm=o=>{ const m={}; Object.keys(o).forEach(k=>m[String(k).toLowerCase().replace(/[^a-z0-9]/g,'')]=o[k]); return m; };
        const rows=data.map(norm).map(m=>({emp_id:String(m.employeeid||m.empid||m.empcode||m.employeecode||m.id||'').trim(),phone:String(m.mobile||m.mobileno||m.mobilenumber||m.phone||m.contact||'').trim(),email:String(m.email||m.emailid||m.mail||'').trim(),location:String(m.location||m.site||m.city||'').trim(),joined_on:bfDate(m.dateofjoining||m.doj||m.joiningdate||m.joinedon||'')})).filter(r=>r.emp_id);
        if(!rows.length) return toast('No rows with an Employee ID found — check the column headings.','bad');
        busy(true); const d=await rpc('profiles_bulk_fill',{p_rows:rows,p_dry:true}); busy(false); bfPreview(rows,d); }
      catch(e){ busy(false); fail(e); } };
    inp.click(); };
  const q=$('#nr-q',v); q.oninput=()=>{ numQ=q.value; };
  q.onkeydown=e=>{ if(e.key==='Enter'){ numQ=q.value; if(numQ.trim().length<4) $('#nr-err',v).textContent='Type at least 4 characters.'; else numSearch(); } };
  $('#nr-go',v).onclick=()=>{ numQ=q.value; if(numQ.trim().length<4){ $('#nr-err',v).textContent='Type at least 4 characters.'; return; } numSearch(); };
  $$('[data-hand]',v).forEach(b=>b.onclick=()=>numHandDialog(b.dataset.hand,b.dataset.val));
}
function bfPreview(rows,d){
  const nf=d.not_found||[], bad=d.bad||[], mv=d.moved||[];
  modal({title:'Check before saving',
    body:'<ul id="bf-sum" style="margin:0 0 10px 18px;padding:0;line-height:1.8"><li><b class="num">'+(d.updated||0)+'</b> '+(d.updated===1?'person':'people')+' will be updated</li><li><b class="num">'+(d.unchanged||0)+'</b> already the same</li>'+
      (nf.length?'<li><b class="num">'+nf.length+'</b> employee ID'+(nf.length===1?'':'s')+' not found in SETU: <span class="hint">'+esc(nf.slice(0,15).join(', '))+(nf.length>15?' …':'')+'</span></li>':'')+'</ul>'+
      (bad.length?'<div style="margin-bottom:10px;padding:10px 12px;border:1px solid var(--stop);border-radius:var(--r)"><b>'+bad.length+' row'+(bad.length===1?'':'s')+' will be skipped</b>'+bad.slice(0,20).map(x=>'<div class="hint">'+esc(x.emp_id)+' '+esc(x.name||'')+' — '+esc(x.why)+'</div>').join('')+(bad.length>20?'<div class="hint">… and '+(bad.length-20)+' more</div>':'')+'</div>':'')+
      (mv.length?'<div style="margin-bottom:10px;padding:10px 12px;border:1px solid var(--hold);border-radius:var(--r)"><b>'+mv.length+' number'+(mv.length===1?'':'s')+' / email'+(mv.length===1?'':'s')+' will move to the person in the sheet</b>'+mv.slice(0,20).map(x=>'<div class="hint">'+esc(x.what)+': '+esc(x.from)+' → '+esc(x.to)+'</div>').join('')+'</div>':'')+
      '<p class="hint" style="margin:0">Nothing is saved yet.</p><div id="bf-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button>'+(d.updated?'<button class="btn primary" id="bf-go">Save '+d.updated+' '+(d.updated===1?'person':'people')+'</button>':''),
    onOpen:(m,close)=>{ if($('#bf-go',m)) $('#bf-go',m).onclick=async()=>{ try{ busy(true); const r=await rpc('profiles_bulk_fill',{p_rows:rows,p_dry:false}); await load(['people']); busy(false); close(); render(); toast((r.updated||0)+' '+(r.updated===1?'person':'people')+' updated.','ok'); }
      catch(e){ busy(false); $('#bf-err',m).textContent=(e.message||'').replace(/^.*?: /,''); } }; }});
}
function numHandDialog(kind,val){
  let to=null;
  modal({title:'Hand over '+val,
    body:'<p class="hint" style="margin:0 0 10px">The '+(kind==='mobile'?'number':'email')+' is taken off whoever has it today and given to the person you pick. The history stays in the register.</p><label>New holder</label><div id="nh-pick"></div><div id="nh-sel" style="margin-top:8px"></div><div id="nh-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn" id="nh-vac">Leave it vacant</button><button class="btn primary" id="nh-go">Hand over</button>',
    onOpen:(m,close)=>{ const run=async dest=>{ try{ await rpc('number_handover',{p_kind:kind,p_value:val,p_to:dest}); close(); await load(['people']); toast(dest?'Handed over to '+user(dest).name+'.':'Left vacant.','ok'); await numSearch(); }
        catch(e){ $('#nh-err',m).textContent=(e.message||'').replace(/^.*?: /,''); } };
      personPicker($('#nh-pick',m),{placeholder:'Search a name or employee ID',onPick:id=>{ to=id; $('#nh-sel',m).innerHTML='<span class="tag t-prog">'+esc(user(id).name)+'</span>'; }});
      $('#nh-go',m).onclick=()=>{ if(!to){ $('#nh-err',m).textContent='Pick the new holder, or choose “Leave it vacant”.'; return; } run(to); };
      $('#nh-vac',m).onclick=()=>run(null); }});
}
/* ============================================================
   v145: Find people (Phase 1 of SETU AI) — everyone can search a colleague
   by name, mobile number, email or employee ID and open the profile card:
   details, who they report to, who reports to them. A number or email that
   has moved shows today's holder and the earlier ones (number register).
   Reads only what every signed-in person may already read; no new SQL.
   ============================================================ */
let findQ='', findReg=null, findRegQ='', findRegT=0, findLeft=false;
const digitsOf=t=>String(t||'').replace(/\D/g,'');
const wirePersonLinks=v=>$$('[data-person]',v).forEach(b=>b.onclick=e=>{ e.stopPropagation(); go({name:'person',id:b.dataset.person}); });
function findHits(){
  const q=findQ.trim().toLowerCase(), qd=digitsOf(q); if(q.length<2) return [];
  const words=q.split(/\s+/).filter(Boolean);
  const L=DB.users.filter(u=>(u.active||findLeft)&&((()=>{ const hay=(u.name+' '+(u.empId||'')+' '+(u.email||'')+' '+(u.dept||'')+' '+(u.role||'')+' '+(u.division||'')+' '+(u.location||'')+' '+(u.handles||'')).toLowerCase(); return words.every(w=>hay.includes(w)); })()||(qd.length>=4&&digitsOf(u.phone).includes(qd))));
  const rank=u=>{ const n=u.name.toLowerCase(); return n.startsWith(q)?0:n.split(/\s+/).some(w=>w.startsWith(words[0]))?1:(u.empId||'').toLowerCase()===q?0:2; };
  return L.sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name));
}
const findRegWanted=()=>{ const q=findQ.trim(); return DB.numReady&&q.length>=4&&(digitsOf(q).length>=4||q.indexOf('@')>-1); };
function personRow(u,extra){ return '<button type="button" class="filerow" data-person="'+u.id+'" style="width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--line);border-radius:0;cursor:pointer;padding:11px 16px">'+avHTML(u,'')+
  '<div style="min-width:0;flex:1"><b>'+esc(u.name)+'</b>'+(u.active?'':' <span class="tag t-bad" style="font-size:10px">Left</span>')+'<div class="hint">'+esc(u.role||'')+(u.dept?' · '+esc(u.dept):'')+(u.empId?' · '+esc(u.empId):'')+'</div>'+
  ((u.phone||u.location)?'<div class="hint">'+(u.phone?'<span class="num">'+esc(u.phone)+'</span>':'')+(u.phone&&u.location?' · ':'')+esc(u.location||'')+'</div>':'')+(extra||'')+'</div><span class="hint" style="font-size:18px">›</span></button>'; }
function viewFind(){
  head('Find people','Search by name, mobile number, email or employee ID');
  const q=findQ.trim(), hits=findHits();
  let html='<div id="find-root"><div class="card pad" style="margin-bottom:12px"><input id="pf-q" type="text" placeholder="Name, mobile number, email, employee ID or department" value="'+esc(findQ)+'" autocomplete="off" style="width:100%;font-size:16px">'+
    '<label style="display:flex;gap:8px;align-items:center;margin:10px 0 0;font-weight:400"><input type="checkbox" id="pf-left" '+(findLeft?'checked':'')+' style="width:auto"> <span class="hint">Also show people who have left</span></label></div>';
  if(q.length<2){
    const up=hierUp(ME.id), team=teamOf(ME.id);
    html+='<div class="card pad"><p class="hint" style="margin:0">Type at least 2 letters. A mobile number saved under an old name also works — SETU shows who holds it today.</p></div>'+
      ((up.length||team.length)?'<div class="card" style="margin-top:12px"><div style="padding:12px 16px"><b>My people</b><div class="hint">Who you report to and who reports to you</div></div>'+up.slice(0,3).map(c=>personRow(c.u)).join('')+team.slice().sort((a,b)=>a.name.localeCompare(b.name)).slice(0,30).map(x=>personRow(x)).join('')+'</div>':'');
    return html+'</div>';
  }
  // the number register: today's holder and the earlier ones
  if(findRegWanted()&&findReg&&findRegQ===q&&findReg.length){
    const by={}, order=[]; findReg.forEach(r=>{ const k=r.kind+'|'+r.value; if(!by[k]){ by[k]=[]; order.push(k); } by[k].push(r); });
    html+='<div class="card" style="margin-bottom:12px" id="pf-reg"><div style="padding:12px 16px;border-bottom:1px solid var(--line)"><b>Number register</b><div class="hint">Who holds it today, and who held it before</div></div>'+order.slice(0,8).map(k=>{ const L=by[k], cur=L.find(r=>!r.to_at), past=L.filter(r=>r.to_at);
      return '<div style="padding:11px 16px;border-top:1px solid var(--line)"><b class="num">'+esc(L[0].value)+'</b> <span class="tag t-wait" style="font-size:10px">'+(L[0].kind==='mobile'?'Mobile':'Email')+'</span><div style="margin-top:4px">'+
        (cur?'<span class="tag t-ok">Today</span> <b data-person="'+esc(cur.holder_id)+'" style="cursor:pointer;color:var(--indigo)">'+esc(cur.holder_name)+'</b> <span class="hint">'+esc(cur.holder_role||'')+(cur.holder_dept?' · '+esc(cur.holder_dept):'')+'</span>':'<span class="tag t-hold">Vacant</span> <span class="hint">nobody holds it today</span>')+'</div>'+
        (past.length?'<div class="hint" style="margin-top:4px">Earlier: '+past.map(r=>'<span data-person="'+esc(r.holder_id)+'" style="cursor:pointer;text-decoration:underline">'+esc(r.holder_name)+'</span>'+(r.holder_active?'':' (left)')+' until '+esc(fmtD(ts(r.to_at)))).join(' · ')+'</div>':'')+'</div>'; }).join('')+'</div>';
  }
  html+='<div class="card"><div class="row" style="padding:12px 16px"><b style="flex:1">'+(hits.length?hits.length+' '+(hits.length===1?'person':'people'):'Nobody matches')+'</b></div>'+
    (hits.length?hits.slice(0,40).map(u=>personRow(u)).join('')+(hits.length>40?'<p class="hint" style="padding:10px 16px;margin:0;border-top:1px solid var(--line)">Showing the first 40. Type more to narrow it down.</p>':'')
      :'<p class="hint" style="padding:0 16px 14px;margin:0">Check the spelling, or try the employee ID or the mobile number.</p>')+'</div>';
  return html+'</div>';
}
function wireFind(v){
  avLoad(v); wirePersonLinks(v);
  const qi=$('#pf-q',v);
  qi.oninput=()=>{ findQ=qi.value; const pos=qi.selectionStart; render(); const el=$('#pf-q'); if(el){ el.focus(); try{ el.setSelectionRange(pos,pos); }catch(_){} } };
  $('#pf-left',v).onchange=e=>{ findLeft=e.target.checked; render(); };
  // ask the number register once the typing pauses (only for a number or an email)
  clearTimeout(findRegT);
  const q=findQ.trim();
  if(findRegWanted()&&findRegQ!==q) findRegT=setTimeout(async()=>{ try{ const r=await rpc('number_lookup',{p_q:q}); if(findQ.trim()!==q) return; findReg=r||[]; findRegQ=q;
      if(ROUTE.name==='find'&&findReg.length){ const el=$('#pf-q'), had=el&&document.activeElement===el, pos=el?el.selectionStart:0; render(); const e2=$('#pf-q'); if(had&&e2){ e2.focus(); try{ e2.setSelectionRange(pos,pos); }catch(_){} } } }catch(e){} },450);
}
function viewPerson(id){
  const u=user(id);
  if(!u||!u.id){ head('Person','Not found'); return '<div class="card pad"><h3 style="margin:0">That person could not be found</h3><p class="hint" style="margin-top:6px">They may have been removed.</p><button class="btn sm" id="pp-back" style="margin-top:10px">← Find people</button></div>'; }
  head(u.name,(u.role||'')+(u.dept?' · '+u.dept:''));
  const up=hierUp(u.id), team=teamOf(u.id).slice().sort((a,b)=>a.name.localeCompare(b.name)), tel=digitsOf(u.phone);
  const row=(l,val,html)=>(val||html)?'<div class="me-row"><div class="hint">'+esc(l)+'</div><div style="min-width:0;flex:1;word-break:break-word">'+(html||'<b>'+esc(val)+'</b>')+'</div></div>':'';
  let html='<div id="person-root"><div class="row" style="margin-bottom:10px"><button class="btn sm ghost" id="pp-back">← Find people</button></div>'+
    '<div class="card pad" style="margin-bottom:14px"><div class="row" style="gap:14px;align-items:center;flex-wrap:wrap"><div class="av" style="width:84px;height:84px;font-size:26px"'+(u.photo?' data-avph="'+esc(u.photo)+'"':'')+'>'+inits(u.name)+'</div>'+
    '<div style="flex:1;min-width:180px"><h3 style="margin:0">'+esc(u.name)+(u.active?'':' <span class="tag t-bad">Left</span>')+(u.noSenior?' <span class="tag t-ok">Top person</span>':'')+'</h3><div class="hint">'+esc(u.role||'')+(u.dept?' · '+esc(u.dept):'')+'</div>'+
    '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">'+(tel?'<a class="btn sm primary" id="pp-call" style="text-decoration:none" href="tel:'+esc(tel.length===10?'+91'+tel:'+'+tel)+'">📞 Call</a>':'')+(u.email?'<a class="btn sm" id="pp-mail" style="text-decoration:none;color:var(--ink)" href="mailto:'+esc(u.email)+'">✉ Email</a>':'')+
      (u.id===ME.id?'<button class="btn sm" id="pp-me">Edit my profile</button>':'')+((ME.admin||ME.owner)&&DB.numReady&&u.id!==ME.id?'<button class="btn sm ghost" id="pp-edit">Edit details</button>':'')+'</div></div></div>'+
    '<div style="margin-top:14px">'+row('Employee ID',u.empId)+row('Mobile',u.phone,u.phone?'<b class="num">'+esc(u.phone)+'</b>':'')+row('Email',u.email)+row('Department',u.dept)+row('Division',u.division)+row('Location',u.location)+row('Joined',u.joinedOn?fmtD(new Date(u.joinedOn+'T00:00:00').getTime()):'')+row('Handles',u.handles)+'</div>'+
    (!u.phone?'<p class="hint" style="margin:10px 0 0">No mobile number in SETU yet.</p>':'')+'</div>';
  html+='<div class="card" style="margin-bottom:14px" id="pp-up"><div style="padding:12px 16px"><b>Reports to</b></div>'+(u.noSenior?'<p class="hint" style="padding:0 16px 14px;margin:0">Nobody — a top person.</p>'
    :up.length?up.map((c,i)=>personRow(c.u,'<div class="hint">Level '+(i+1)+(c.confirmed?'':' · not confirmed yet')+'</div>')).join('')
    :'<p class="hint" style="padding:0 16px 14px;margin:0">Not filled yet.</p>')+'</div>';
  if(DB.wtReady&&u.id!==ME.id){ const tw=wtWith(u.id);
    html+='<div class="card" style="margin-bottom:14px" id="pp-tasks"><div class="row" style="padding:12px 16px;gap:8px"><b style="flex:1">Tasks with '+esc(u.name.split(' ')[0])+'</b>'+(u.active?'<button class="btn sm primary" id="pp-give">＋ Give a task</button>':'')+'</div>'+(tw.length?tw.slice(0,6).map(wtRow).join(''):'<p class="hint" style="padding:0 16px 14px;margin:0">No open task between you.</p>')+'</div>'; }
  html+='<div class="card" id="pp-team"><div class="row" style="padding:12px 16px"><b style="flex:1">Team</b><span class="tag t-prog">'+team.length+'</span></div>'+(team.length?team.map(x=>personRow(x)).join(''):'<p class="hint" style="padding:0 16px 14px;margin:0">Nobody reports to '+esc(u.name.split(' ')[0])+' in SETU yet.</p>')+'</div>';
  return html+'</div>';
}
function wirePerson(v){
  avLoad(v); wirePersonLinks(v);
  if($('#pp-back',v)) $('#pp-back',v).onclick=()=>go({name:'find'});
  if($('#pp-me',v)) $('#pp-me',v).onclick=()=>go({name:'me'});
  if($('#pp-edit',v)) $('#pp-edit',v).onclick=()=>orgEditDialog(user(ROUTE.id));
  if($('#pp-give',v)) $('#pp-give',v).onclick=()=>wtNewDialog({kind:'single',people:[ROUTE.id]});
  wireWtRows(v);
}
/* ============================================================
   v146 (116): Tasks, reminders and ratings (Phase 2 of SETU AI)
   personal (private) · single · shared (anyone closes, one rating for all)
   · split (each part submitted and rated separately). The assigner accepts
   and rates 1-5 or sends it back. The server decides everything; this is
   the list (#tasks), the task page (#task/<id>) and the New task dialog.
   ============================================================ */
/* close a dialog, then move to another page — only after the dialog's own history rewind has landed
   (going at once can race the rewind, and the app then follows the old address back) */
function closeThen(close,fn){ close(); if(!skipPop){ setTimeout(fn,0); return; } let done=false; const run=()=>{ if(done) return; done=true; setTimeout(fn,0); };
  window.addEventListener('popstate',run,{once:true}); setTimeout(run,600); }
let wtTab='todo', wtDetail={id:null,events:[],files:[],loading:false}, wtDoneFiles=[], wtComFiles=[];
async function loadWTasks(){
  const r=await SB.rpc('wt_list');
  if(r.error){ DB.wtReady=false; DB.wtasks=[]; return; }              // before migration 116 the page stays as it was
  DB.wtReady=true;
  DB.wtasks=(r.data||[]).map(wtMap);
}
const wtFind=id=>(DB.wtasks||[]).find(x=>x.id===id)||(DB.wtAll||[]).find(x=>x.id===id);
const wtMap=t=>({id:t.id,ref:t.ref,kind:t.kind,title:t.title,details:t.details||'',priority:t.priority,dueOn:t.due_on||'',dueTime:String(t.due_time||'').slice(0,5),loop:t.loop||[],createdBy:t.created_by,status:t.status,madeBy:t.made_by||null,approval:t.approval||'none',approvedAt:ts(t.approved_at),editedAt:ts(t.edited_at),
    rating:t.rating,ratingNote:t.rating_note||'',cancelWhy:t.cancel_why||'',createdAt:ts(t.created_at),closedAt:ts(t.closed_at),
    people:(t.people||[]).map(p=>({userId:p.user_id,part:p.part||'',dueOn:p.due_on||'',dueTime:String(p.due_time||'').slice(0,5),extTime:String(p.ext_time||'').slice(0,5),status:p.status,declineWhy:p.decline_why||'',submitNote:p.submit_note||'',submittedAt:ts(p.submitted_at),
      rating:p.rating,ratingNote:p.rating_note||'',returned:p.returned||0,extDue:p.ext_due||'',extWhy:p.ext_why||''}))});
const WT_KIND={personal:'Personal',single:'One person',shared:'Shared',split:'Split'};
const WT_PRI={high:['t-bad','High'],medium:['t-hold','Medium'],low:['t-wait','Low']};
const dOn=d=>d?fmtD(new Date(d+'T00:00:00').getTime()):'';
const wtMe=t=>t.people.find(p=>p.userId===ME.id);
const wtDue=(t,p)=>(p&&p.dueOn)||t.dueOn;
// v165 (137): a task may carry a due time. With a time it is late from that time; without, at the end of that day (India time).
const tOn=tm=>{ if(!tm) return ''; const h=+tm.slice(0,2), m=tm.slice(3,5); return ((h%12)||12)+':'+m+(h<12?' am':' pm'); };
const wtDueT=(t,p)=>(p&&p.dueOn)?(p.dueTime||''):(t.dueTime||'');
const wtDueTxt=(d,tm)=>d?dOn(d)+(tm?', '+tOn(tm):''):'';
const wtDueMs=(d,tm)=>new Date(d+'T'+(tm?tm+':00':'23:59:59')+'+05:30').getTime();
const wtLate=(t,p)=>{ const d=wtDue(t,p); return !!d&&Date.now()>wtDueMs(d,wtDueT(t,p)); };
const wtInLoop=t=>(t.loop||[]).indexOf(ME.id)>=0&&t.createdBy!==ME.id&&t.madeBy!==ME.id&&!wtMe(t);
const wtLoopList=()=>(DB.wtasks||[]).filter(t=>t.status==='open'&&wtInLoop(t));
const wtTodo=()=>(DB.wtasks||[]).filter(t=>t.status==='open'&&((t.kind==='personal'&&t.createdBy===ME.id)||(wtMe(t)&&wtMe(t).status==='open'))).sort((a,b)=>{ const k=x=>{ const d=wtDue(x,wtMe(x)); return d?d+' '+(wtDueT(x,wtMe(x))||'23:59'):'9999'; }; return k(a).localeCompare(k(b)); });
const wtWaiting=()=>(DB.wtasks||[]).filter(t=>t.status==='open'&&wtMe(t)&&wtMe(t).status==='submitted');
// v156 (126): a task made in someone else's name — madeBy typed it, createdBy owns it; 'proposed' = waiting for the owner's yes
const wtProposed=t=>t.status==='proposed';
const wtGiven=()=>(DB.wtasks||[]).filter(t=>t.kind!=='personal'&&((t.status==='open'&&(t.createdBy===ME.id||t.madeBy===ME.id))||(wtProposed(t)&&t.madeBy===ME.id)));
const wtNeedsMe=()=>(DB.wtasks||[]).filter(t=>t.kind!=='personal'&&t.createdBy===ME.id&&((t.status==='open'&&t.people.some(p=>p.status==='submitted'||(p.status==='open'&&p.extDue)))||wtProposed(t)));
const wtOthers=()=>(DB.wtasks||[]).filter(t=>t.status==='open'&&t.kind!=='personal'&&t.createdBy!==ME.id&&t.madeBy!==ME.id&&!wtMe(t)&&!wtInLoop(t));
const wtClosed=()=>(DB.wtasks||[]).filter(t=>(t.status!=='open'&&!wtProposed(t)&&(t.createdBy===ME.id||t.madeBy===ME.id||wtMe(t)||wtInLoop(t)))||(t.status==='open'&&wtMe(t)&&wtMe(t).status==='accepted')).sort((a,b)=>(b.closedAt||b.createdAt)-(a.closedAt||a.createdAt));
const wtBadge=()=>DB.wtReady?wtTodo().length+wtNeedsMe().length:0;
const wtWith=id=>(DB.wtasks||[]).filter(t=>t.status==='open'&&t.kind!=='personal'&&((t.createdBy===ME.id&&t.people.some(p=>p.userId===id))||(t.createdBy===id&&!!wtMe(t))||(t.createdBy!==ME.id&&!wtMe(t)&&(t.createdBy===id||t.people.some(p=>p.userId===id)))));
const stars=n=>n?'<span style="color:#D9930D;letter-spacing:1px" title="'+n+' of 5">'+'★'.repeat(n)+'<span style="color:var(--line-2)">'+'★'.repeat(5-n)+'</span></span>':'';
const wtStateTag=t=>{ const me=wtMe(t);
  if(t.status==='cancelled') return '<span class="tag t-bad">'+(t.approval==='refused'?'Refused':t.approval==='withdrawn'?'Withdrawn':'Cancelled')+'</span>';
  if(t.status==='done') return '<span class="tag t-ok">Done</span>';
  if(wtProposed(t)) return '<span class="tag t-hold">'+(t.createdBy===ME.id?'Approve it':'Waiting for approval')+'</span>';
  if(me&&me.status==='submitted') return '<span class="tag t-prog">With the assigner</span>';
  if(me&&me.status==='accepted') return '<span class="tag t-ok">My part accepted</span>';
  if(me&&me.status==='declined') return '<span class="tag t-bad">I declined</span>';
  if(me&&me.status==='open'&&me.returned) return '<span class="tag t-hold">Sent back</span>';
  if(t.createdBy===ME.id&&t.people.some(p=>p.status==='submitted')) return '<span class="tag t-hold">Rate it</span>';
  if(t.createdBy===ME.id&&t.people.some(p=>p.status==='open'&&p.extDue)) return '<span class="tag t-hold">Asks for time</span>';
  if(wtInLoop(t)) return '<span class="tag t-wait">In loop</span>';
  return ''; };
function wtRow(t){ const me=wtMe(t), due=wtDue(t,me), dueT=wtDueT(t,me), late=t.status==='open'&&(me?me.status==='open'&&wtLate(t,me):t.people.some(p=>p.status==='open'&&wtLate(t,p))||(t.kind==='personal'&&wtLate(t)));
  const who=t.kind==='personal'?'Personal':(wtProposed(t)&&t.createdBy===ME.id)?'Created in your name by '+user(t.madeBy).name:(t.createdBy===ME.id||t.madeBy===ME.id)?(t.madeBy===ME.id?'For '+user(t.createdBy).name+' · to ':'To ')+t.people.filter(p=>p.status!=='declined').map(p=>user(p.userId).name).slice(0,3).join(', ')+(t.people.length>3?' +'+(t.people.length-3):''):'From '+user(t.createdBy).name;
  return '<button type="button" class="filerow" data-wt="'+t.id+'" style="width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--line);border-radius:0;cursor:pointer;padding:11px 16px">'+
    '<div style="min-width:0;flex:1"><b>'+esc(t.title)+'</b>'+(me&&me.part?'<div class="hint">My part: '+esc(me.part)+'</div>':'')+
    '<div class="hint">'+esc(who)+' · '+esc(t.ref)+(t.kind==='shared'||t.kind==='split'?' · '+WT_KIND[t.kind]:'')+'</div>'+
    '<div style="margin-top:4px;display:flex;gap:6px;flex-wrap:wrap;align-items:center">'+(due?'<span class="tag '+(late?'t-bad':'t-wait')+'">'+(late?'Overdue · ':'Due ')+esc(wtDueTxt(due,dueT))+'</span>':'')+'<span class="tag '+WT_PRI[t.priority][0]+'">'+WT_PRI[t.priority][1]+'</span>'+wtStateTag(t)+
      (me&&me.rating?stars(me.rating):(t.rating&&t.createdBy===ME.id?stars(t.rating):''))+'</div></div><span class="hint" style="font-size:18px">›</span></button>'; }
const wireWtRows=v=>$$('[data-wt]',v).forEach(b=>b.onclick=()=>go({name:'task',id:b.dataset.wt}));
function viewWTasks(){
  head('My tasks','What you have to do, what you gave to others, and what is waiting for your rating');
  const todo=wtTodo(), wait=wtWaiting(), given=wtGiven(), needs=wtNeedsMe(), closed=wtClosed(), others=wtOthers(), inloop=wtLoopList(), leg=myTasks().length;
  if(wtTab==='others'&&!others.length) wtTab='todo';
  if(wtTab==='loop'&&!inloop.length) wtTab='todo';
  if(wtTab==='all'&&!(ME.owner&&DB.ownReady)) wtTab='todo';
  const tab=(k,l,n)=>'<button data-wttab="'+k+'" class="'+(wtTab===k?'on':'')+'">'+l+(n?' <span class="pill" style="position:static;display:inline-block;margin-left:4px">'+n+'</span>':'')+'</button>';
  const empty=(h,p)=>'<div class="empty" style="padding:22px 16px"><h3>'+h+'</h3><p class="hint">'+p+'</p></div>';
  let body='';
  if(wtTab==='todo') body=(todo.length?'<div class="card">'+todo.map(wtRow).join('')+'</div>':(leg||wait.length?'':'<div class="card">'+empty('Nothing to do right now','Tasks given to you, and your own to-dos, come here.')+'</div>'))+
      (wait.length?'<div style="margin:16px 0 6px"><b>Marked done — with the assigner</b></div><div class="card">'+wait.map(wtRow).join('')+'</div>':'')+
      (leg?'<div style="margin:16px 0 6px"><b>From approval files</b><div class="hint">Work a manager handed you inside a request</div></div>'+viewLegacyTasks(true):'');
  else if(wtTab==='given') body='<div class="card">'+(given.length?given.map(wtRow).join(''):empty('You have not given anyone a task','Press “New task” and choose who should do it.'))+'</div>';
  else if(wtTab==='rate') body='<div class="card">'+(needs.length?needs.map(wtRow).join(''):empty('Nothing is waiting for you','When someone marks your task done, or asks for more time, it comes here.'))+'</div>';
  else if(wtTab==='loop') body='<p class="hint" style="margin:0 0 8px">Open tasks you are kept in loop on. You can read everything and comment; the work is with the people named on the task.</p><div class="card" id="wt-loop">'+inloop.map(wtRow).join('')+'</div>';
  else if(wtTab==='others') body='<p class="hint" style="margin:0 0 8px">Open tasks where you were mentioned, and of the people below you'+(ME.admin||ME.owner?' and, as an admin, everyone':'')+'. You can read and comment.</p><div class="card">'+others.slice(0,150).map(wtRow).join('')+'</div>';
  else if(wtTab==='all') body=viewWtAll();
  else body='<div class="card">'+(closed.length?closed.slice(0,100).map(wtRow).join(''):empty('Nothing closed yet','Accepted and cancelled tasks of the last 45 days are listed here, with the rating.'))+'</div>';
  return '<div id="wt-root"><div class="row" style="gap:10px;margin-bottom:12px;flex-wrap:wrap"><button class="btn primary" id="wt-new">＋ New task</button></div>'+
    '<div class="seg" style="margin-bottom:12px;flex-wrap:wrap">'+tab('todo','To do',todo.length+leg)+tab('given','Given by me',given.length)+tab('rate','Needs me',needs.length)+tab('done','Done',0)+(inloop.length?tab('loop','In loop',inloop.length):'')+(others.length?tab('others','Team',others.length):'')+(ME.owner&&DB.ownReady?tab('all','All tasks',0):'')+'</div>'+body+'</div>';
}
function wireTasks(v){
  if(!$('#wt-root',v)) return;
  $('#wt-new',v).onclick=()=>wtNewDialog();
  $$('[data-wttab]',v).forEach(b=>b.onclick=()=>{ wtTab=b.dataset.wttab; if(wtTab==='all'){ DB.wtAll=null; wtDelSel.clear(); } render(); });
  wireWtAll(v);
  wireWtRows(v);
}
/* ---- New task ---- */
/* v174: voice typing into any box (New task: Task and Details). Same engine as the Ask SETU mic: it keeps listening through
   pauses until Stop is tapped, the words land where the cursor is, and the person can correct the text by hand at any time. */
const VOICE={el:null,btn:null,rec:null,want:false,pre:'',post:'',fin:'',drop:0,len:0,quick:0,t0:0,self:false};
const voiceBtnHTML=id=>askSpeech()?'<button type="button" class="btn sm" data-vmic="'+id+'" style="padding:3px 10px;margin-left:auto" aria-label="Speak to type">🎤 Speak</button>':'';
function voicePaint(){ document.querySelectorAll('[data-vmic]').forEach(b=>{ const on=VOICE.want&&VOICE.btn===b; b.textContent=on?'■ Stop':'🎤 Speak'; b.style.background=on?'var(--stop)':''; b.style.color=on?'#fff':''; b.style.borderColor=on?'var(--stop)':''; }); }
function voicePut(it){ const el=VOICE.el; if(!el||!document.body.contains(el)) return voiceStop();
  const mid=askMicJoin(VOICE.pre,VOICE.fin)+(it||''); let val=mid+(VOICE.post?((/\s$/.test(mid)||/^\s/.test(VOICE.post)||!mid)?'':' ')+VOICE.post:'');
  if(el.maxLength>0) val=val.slice(0,el.maxLength);
  VOICE.self=true; el.value=val; try{ el.dispatchEvent(new Event('input',{bubbles:true})); }catch(_){} VOICE.self=false;
  if(document.activeElement===el){ try{ const c=Math.min(mid.length,val.length); el.setSelectionRange(c,c); }catch(_){} } if(el.tagName==='TEXTAREA') el.scrollTop=el.scrollHeight; }
function voiceStop(){ VOICE.want=false; const r=VOICE.rec; if(r){ try{ r.stop(); }catch(_){} } voicePaint(); }
function voiceRun(){ const SR=askSpeech(); if(!SR||!VOICE.want) return;
  const rec=new SR(); VOICE.rec=rec; rec.lang=askLang(); rec.interimResults=true; rec.maxAlternatives=1;
  rec.continuous=!/Android/i.test(navigator.userAgent||'');     // as in Ask SETU: on Android one phrase per session, restarted by us
  VOICE.fin=''; VOICE.drop=0; VOICE.len=0; VOICE.t0=Date.now();
  rec.onresult=e=>{ if(VOICE.rec!==rec) return; let fin='', it=''; for(let k=VOICE.drop;k<e.results.length;k++){ const r=e.results[k], tx=r[0].transcript; if(r.isFinal) fin=askMicJoin(fin,tx); else it+=tx; }
    VOICE.len=e.results.length; VOICE.fin=fin; voicePut(it?((fin||VOICE.pre)?' ':'')+it.replace(/^\s+/,''):''); };
  rec.onerror=e=>{ const c=e&&e.error; if(c==='no-speech'||c==='aborted') return;      // a pause is not a stop
    VOICE.want=false; voicePaint(); toast(c==='not-allowed'||c==='service-not-allowed'?'Allow the microphone for SETU, then tap Speak again.':c==='network'?'The mic needs the internet. Check the connection and tap Speak again.':'The mic could not be used here. Please type instead.','bad'); };
  rec.onend=()=>{ if(VOICE.rec!==rec) return; VOICE.rec=null;
    VOICE.pre=askMicJoin(VOICE.pre,VOICE.fin); VOICE.fin=''; VOICE.drop=0; VOICE.len=0;          // keep what was heard
    VOICE.quick=Date.now()-VOICE.t0<1200?VOICE.quick+1:0;
    const live=VOICE.el&&document.body.contains(VOICE.el);
    if(VOICE.want&&live&&!document.hidden&&VOICE.quick<4){ setTimeout(()=>{ if(VOICE.want&&!VOICE.rec&&VOICE.el&&document.body.contains(VOICE.el)) voiceRun(); },250); return; }
    if(VOICE.want&&live&&VOICE.quick>=4) toast('The mic keeps stopping on this phone. Tap Speak to go on.','bad');
    VOICE.want=false; voicePaint(); };
  try{ rec.start(); voicePaint(); }catch(e){ VOICE.want=false; voicePaint(); toast('The mic could not be used here. Please type instead.','bad'); } }
function voiceToggle(el,btn){ if(!askSpeech()||!el) return;
  const same=VOICE.want&&VOICE.el===el; if(VOICE.want||VOICE.rec){ const old=VOICE.rec; VOICE.want=false; VOICE.rec=null; if(old){ try{ old.onend=null; old.onresult=null; old.stop(); }catch(_){} } }
  if(same){ voicePaint(); return; }
  try{ if(typeof askMicStop==='function') askMicStop(); }catch(_){}
  const v=el.value||'', on=document.activeElement===el, c=on&&el.selectionStart!=null?el.selectionStart:v.length, c2=on&&el.selectionEnd!=null?el.selectionEnd:c;
  VOICE.el=el; VOICE.btn=btn; VOICE.want=true; VOICE.quick=0; VOICE.pre=v.slice(0,c); VOICE.post=v.slice(c2); VOICE.fin='';
  if(!el._voiceWired){ el._voiceWired=true; el.addEventListener('input',()=>{ if(VOICE.self||VOICE.el!==el||!VOICE.want) return;      // the person typed or moved: go on from where they are
      const p=el.selectionStart==null?el.value.length:el.selectionStart; VOICE.pre=el.value.slice(0,p); VOICE.post=el.value.slice(el.selectionEnd==null?p:el.selectionEnd); VOICE.fin=''; VOICE.drop=VOICE.len; }); }
  voiceRun(); }
/* wires every "Speak" button inside a dialog or page; the language choice is the one used by Ask SETU */
function voiceWire(root){ $$('[data-vmic]',root).forEach(b=>b.onclick=()=>voiceToggle(root.querySelector('#'+b.dataset.vmic),b));
  const lang=$('.vmic-lang',root); if(lang) lang.onchange=()=>{ try{ localStorage.setItem('setu-ask-lang',lang.value); }catch(_){} if(VOICE.want){ const el=VOICE.el,btn=VOICE.btn; voiceToggle(el,btn); setTimeout(()=>voiceToggle(el,btn),350); } }; }
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&VOICE.want) voiceStop(); });
function wtNewDialog(pre){
  const d={kind:(pre&&pre.kind)||'single',owner:null,loop:[],people:((pre&&pre.people)||[]).map(x=>typeof x==='string'?{id:x,part:'',due:'',time:''}:{id:x.id,part:x.part||'',due:x.due_on||x.due||'',time:''}),files:[]};
  const KINDS=[['personal','For me'],['single','One person'],['shared','Shared'],['split','Split']];
  const HELP={personal:'A to-do for yourself.',single:'One person does it and presses Done. You accept and rate.',shared:'Given to several people together. Anyone of them presses Done and it is done for all. You give one rating, for all of them.',split:'One task with parts. Each person does and submits their own part, and you rate each person separately.'};
  modal({title:'New task',
    body:'<div class="seg" id="nt-kind" style="margin-bottom:6px"></div><p class="hint" id="nt-help" style="margin:0 0 12px"></p>'+
      '<div class="row" style="gap:8px;align-items:center;margin-bottom:5px"><label for="nt-title" style="margin:0">Task</label>'+
        (askSpeech()?'<select class="vmic-lang" title="Language you will speak" aria-label="Language you will speak" style="width:auto;padding:3px 8px;font-size:12.5px;margin-left:auto">'+ASK_LANG.map(l=>'<option value="'+l[0]+'" '+(askLang()===l[0]?'selected':'')+'>'+l[1]+'</option>').join('')+'</select>':'')+voiceBtnHTML('nt-title').replace('margin-left:auto','')+'</div>'+
      '<input id="nt-title" type="text" maxlength="200" placeholder="What has to be done" autocomplete="off">'+
      '<div class="row" style="gap:8px;align-items:center;margin:10px 0 5px"><label for="nt-det" style="margin:0">Details (optional)</label>'+voiceBtnHTML('nt-det')+'</div>'+
      '<textarea id="nt-det" rows="2" maxlength="4000"></textarea>'+
      (askSpeech()?'<div class="hint" style="margin-top:4px">Tap Speak and talk. It keeps listening until you tap Stop. You can correct the words by hand.</div>':'<div class="hint" style="margin-top:4px">To speak instead of typing here, use the mic key on your phone keyboard.</div>')+
      '<div class="grid g2" style="gap:12px;margin-top:10px"><div><label for="nt-due" id="nt-duel">Due date</label><input id="nt-due" type="date" min="'+esc(DAY())+'"></div><div><label for="nt-time">Due time <span class="hint" style="font-weight:400">optional</span></label><input id="nt-time" type="time"></div></div>'+
      '<div class="hint" style="margin-top:4px">With a time, the task is due at that time. Without one, by the end of that day.</div>'+
      '<div style="margin-top:10px"><label for="nt-pri">Priority</label><select id="nt-pri"><option value="high">High</option><option value="medium" selected>Medium</option><option value="low">Low</option></select></div>'+
      '<div id="nt-people" style="margin-top:12px"></div><div id="nt-loop" style="margin-top:12px"></div><div id="nt-owner" style="margin-top:12px"></div><div id="nt-files" style="margin-top:12px"></div><div id="nt-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="nt-go">Create task</button>',
    onOpen:(m,close)=>{
      voiceWire(m);
      uploader($('#nt-files',m),d.files,{mode:'support',label:'Attach files or photos (optional)'});
      const keep=()=>{ $$('.nt-part',m).forEach(i=>{ d.people[+i.dataset.i].part=i.value; }); $$('.nt-pdue',m).forEach(i=>{ d.people[+i.dataset.i].due=i.value; }); $$('.nt-ptime',m).forEach(i=>{ d.people[+i.dataset.i].time=i.value; }); };
      const paint=()=>{
        $('#nt-kind',m).innerHTML=KINDS.map(k=>'<button type="button" data-k="'+k[0]+'" class="'+(d.kind===k[0]?'on':'')+'">'+k[1]+'</button>').join('');
        $$('#nt-kind button',m).forEach(b=>b.onclick=()=>{ $$('.nt-part',m).forEach(i=>{ d.people[+i.dataset.i].part=i.value; }); $$('.nt-pdue',m).forEach(i=>{ d.people[+i.dataset.i].due=i.value; }); $$('.nt-ptime',m).forEach(i=>{ d.people[+i.dataset.i].time=i.value; }); d.kind=b.dataset.k; if(d.kind==='single'&&d.people.length>1) d.people=d.people.slice(0,1); paint(); });
        $('#nt-help',m).textContent=HELP[d.kind]; $('#nt-duel',m).textContent=d.kind==='personal'?'Due date (optional)':'Due date';
        const pm=$('#nt-people',m), om=$('#nt-owner',m), lm=$('#nt-loop',m);
        if(d.kind==='personal'){ pm.innerHTML=''; om.innerHTML=''; lm.innerHTML=''; d.owner=null; d.loop=[]; $('#nt-go',m).textContent='Create task'; return; }
        // v156: the task can be created in someone else's name; that person approves it first, then accepts and rates
        om.innerHTML='<label>In whose name? (optional)</label>'+(d.owner?'<div class="filerow"><div style="min-width:0;flex:1"><b>'+esc(user(d.owner).name)+'</b><div class="hint">Task owner. Gets one request to approve; the task is given only after that. Accepts and rates the work.</div></div><button type="button" class="btn sm ghost" id="nt-orm">Remove</button></div>'
          :'<p class="hint" style="margin:0 0 6px">Leave empty when the task is from you. Choose a person when someone told you to give this task for them.</p><div id="nt-opick"></div>');
        if(d.owner) $('#nt-orm',om).onclick=()=>{ keep(); d.owner=null; paint(); };
        else personPicker($('#nt-opick',om),{placeholder:'Search the task owner',exclude:()=>[ME.id].concat(d.people.map(x=>x.id)).concat(d.loop),onPick:id=>{ keep(); d.owner=id; paint(); }});
        $('#nt-go',m).textContent=d.owner?'Send for approval':'Create task';
        const full=d.kind==='single'&&d.people.length>=1;
        pm.innerHTML='<label>'+(d.kind==='single'?'Who does it':d.kind==='shared'?'Who does it (two or more)':'Parts — who does what')+'</label>'+
          d.people.map((x,i)=>'<div class="filerow" style="flex-wrap:wrap"><div style="min-width:140px;flex:1"><b>'+esc(user(x.id).name)+'</b><div class="hint">'+esc(user(x.id).role||'')+'</div></div>'+
            (d.kind==='split'?'<input class="nt-part" data-i="'+i+'" type="text" maxlength="300" placeholder="Their part of the work" value="'+esc(x.part)+'" style="flex:2;min-width:160px"><input class="nt-pdue" data-i="'+i+'" type="date" min="'+esc(DAY())+'" value="'+esc(x.due)+'" title="Own due date (optional)" style="width:150px"><input class="nt-ptime" data-i="'+i+'" type="time" value="'+esc(x.time||'')+'" title="Own due time (optional, goes with the own date)" style="width:118px">':'')+
            '<button type="button" class="btn sm ghost" data-prm="'+i+'">Remove</button></div>').join('')+
          (full?'':'<div id="nt-pick" style="margin-top:6px"></div>');
        $$('[data-prm]',pm).forEach(b=>b.onclick=()=>{ $$('.nt-part',m).forEach(i=>{ d.people[+i.dataset.i].part=i.value; }); $$('.nt-pdue',m).forEach(i=>{ d.people[+i.dataset.i].due=i.value; }); $$('.nt-ptime',m).forEach(i=>{ d.people[+i.dataset.i].time=i.value; }); d.people.splice(+b.dataset.prm,1); paint(); });
        if(!full) personPicker($('#nt-pick',pm),{placeholder:'Search a name or employee ID',exclude:()=>[ME.id].concat(d.owner?[d.owner]:[]).concat(d.people.map(x=>x.id)).concat(d.loop),onPick:id=>{ $$('.nt-part',m).forEach(i=>{ d.people[+i.dataset.i].part=i.value; }); $$('.nt-pdue',m).forEach(i=>{ d.people[+i.dataset.i].due=i.value; }); $$('.nt-ptime',m).forEach(i=>{ d.people[+i.dataset.i].time=i.value; }); d.people.push({id,part:'',due:'',time:''}); paint(); }});
        // v165 (137): people kept in loop — told about the task, can read and comment, nothing else
        lm.innerHTML='<label>Keep in loop <span class="hint" style="font-weight:400">optional</span></label><p class="hint" style="margin:0 0 6px">For reference only. They are told, can read the task and comment. They cannot mark it done or change it.</p>'+
          (d.loop.length?'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">'+d.loop.map((id,i)=>'<span class="tag t-wait" style="display:inline-flex;gap:6px;align-items:center">'+esc(user(id).name)+' <button type="button" data-lrm="'+i+'" style="border:0;background:none;cursor:pointer;font-size:14px;line-height:1;padding:0" aria-label="Remove">✕</button></span>').join('')+'</div>':'')+'<div id="nt-lpick"></div>';
        $$('[data-lrm]',lm).forEach(b=>b.onclick=()=>{ keep(); d.loop.splice(+b.dataset.lrm,1); paint(); });
        personPicker($('#nt-lpick',lm),{placeholder:'Search a person to keep in loop',exclude:()=>[ME.id].concat(d.owner?[d.owner]:[]).concat(d.people.map(x=>x.id)).concat(d.loop),onPick:id=>{ keep(); d.loop.push(id); paint(); }});
      };
      paint();
      if(pre){ if(pre.title) $('#nt-title',m).value=pre.title; if(pre.details) $('#nt-det',m).value=pre.details; if(pre.due_on) $('#nt-due',m).value=pre.due_on; if(pre.priority) $('#nt-pri',m).value=pre.priority; }
      $('#nt-go',m).onclick=async()=>{ voiceStop(); const err=$('#nt-err',m); err.textContent='';
        $$('.nt-part',m).forEach(i=>{ d.people[+i.dataset.i].part=i.value; }); $$('.nt-pdue',m).forEach(i=>{ d.people[+i.dataset.i].due=i.value; }); $$('.nt-ptime',m).forEach(i=>{ d.people[+i.dataset.i].time=i.value; });
        const people=d.kind==='personal'?null:d.people.map(x=>{ const o={user_id:x.id,part:x.part,due_on:x.due||''}; if(x.time&&x.due) o.due_time=x.time; return o; });
        if(d.kind==='split'&&d.people.some(x=>x.time&&!x.due)){ err.textContent='A part\'s own time needs its own date. Give the date, or clear the time.'; return; }
        const dtm=$('#nt-time',m).value||''; if(dtm&&!$('#nt-due',m).value){ err.textContent='Give a date with the time.'; return; }
        try{ $('#nt-go',m).disabled=true; const args={p_kind:d.kind,p_title:$('#nt-title',m).value,p_details:$('#nt-det',m).value,p_priority:$('#nt-pri',m).value,p_due:$('#nt-due',m).value||null,p_people:people,p_files:filesPayload(d.files)}; if(d.owner&&d.kind!=='personal') args.p_owner=d.owner; if(dtm) args.p_due_time=dtm; if(d.kind!=='personal'&&d.loop.length) args.p_loop=d.loop.slice();
          const id=await rpc('wt_create',args);
          await loadWTasks(); toast(args.p_owner?'Sent to '+user(args.p_owner).name+' for approval.':'Task created.','ok'); wtTab=d.kind==='personal'?'todo':'given'; closeThen(close,()=>go({name:'task',id})); }
        catch(e){ $('#nt-go',m).disabled=false; err.textContent=(e.message||'').replace(/^.*?: /,''); } };
    }});
}
/* ---- one task ---- */
async function wtLoadDetail(id){
  wtDetail={id,events:[],files:[],loading:true};
  const r=await Promise.all([SB.from('work_task_events').select('*').eq('task_id',id).order('id'),SB.from('work_task_files').select('*').eq('task_id',id).order('at'),ME.owner?SB.rpc('wt_edit_history',{p_task:id}):Promise.resolve({data:[]})]);
  if(wtDetail.id!==id) return;
  wtDetail={id,loading:false,edits:(r[2]&&!r[2].error&&r[2].data)||[],events:(r[0].data||[]).map(e=>({id:e.id,userId:e.user_id,by:e.by_name,action:e.action,detail:e.detail||'',at:ts(e.at),editedAt:ts(e.edited_at),mentions:e.mentions||[]})),files:(r[1].data||[]).map(f=>({id:f.id,userId:f.user_id,name:f.name,path:f.path,size:f.size,at:ts(f.at)}))};
  if(ROUTE.name==='task'&&ROUTE.id===id&&!typingInView()) render();
}
const WT_ACT={created:'created the task',submitted:'marked it done',accepted:'accepted',closed:'Task closed','kept in loop':'kept in loop','removed from loop':'removed from loop','sent back':'sent it back',declined:'declined','asked for time':'asked for more time','more time given':'gave more time','more time refused':'did not give more time',changed:'changed',cancelled:'cancelled the task','person added':'added',approved:'approved it',refused:'refused it',withdrawn:'withdrew it'};
// v156: a comment / the task wording can be edited for one hour
const WT_EDIT_MS=3600000;
const wtCanEditCom=e=>e.action==='comment'&&e.userId===ME.id&&Date.now()-e.at<WT_EDIT_MS;
const wtWordingOpen=t=>t.kind==='personal'||Date.now()-(t.approvedAt||t.createdAt)<WT_EDIT_MS;
// the people named with @ in a text (longest names first, so "@Ravi Kumar" is not also read as "@Ravi")
function wtMentionIds(text){ let low=String(text||'').toLowerCase(); if(low.indexOf('@')<0) return []; const out=[];
  DB.users.filter(u=>u.active&&u.id!==ME.id&&u.name).slice().sort((a,b)=>b.name.length-a.name.length).forEach(u=>{ const k='@'+u.name.toLowerCase(); if(low.indexOf(k)>-1&&out.length<10){ out.push(u.id); low=low.split(k).join(' '); } });
  return out; }
// the comment text with the @names in colour
function wtComHTML(text,ids){ let h=esc(text); (ids||[]).map(id=>user(id)).filter(u=>u&&u.name).sort((a,b)=>b.name.length-a.name.length).forEach(u=>{ const k=esc('@'+u.name); const i=h.toLowerCase().indexOf(k.toLowerCase()); if(i>-1) h=h.slice(0,i)+'<b style="color:var(--indigo)">'+h.slice(i,i+k.length)+'</b>'+h.slice(i+k.length); }); return h; }
// typing @ in a comment box offers names; picking one writes "@Full Name " into the text
function wtMentionWire(ta,box){ if(!ta||!box) return;
  const close=()=>{ box.innerHTML=''; };
  ta.addEventListener('input',()=>{ const upto=ta.value.slice(0,ta.selectionStart), m=upto.match(/(^|[\s(])@([^@\n]{0,30})$/); if(!m) return close();
    const q=m[2].toLowerCase(), at=upto.length-m[2].length-1;
    const hits=DB.users.filter(u=>u.active&&u.id!==ME.id&&u.name&&(u.name.toLowerCase().includes(q)||String(u.empId||'').toLowerCase().includes(q))).sort((a,b)=>(a.name.toLowerCase().indexOf(q)-b.name.toLowerCase().indexOf(q))||a.name.localeCompare(b.name)).slice(0,6);
    if(!hits.length) return close();
    box.innerHTML='<div class="results inline" style="margin-top:4px;max-height:220px">'+hits.map(u=>'<button type="button" data-mu="'+u.id+'"><div class="av sm">'+inits(u.name)+'</div><div style="min-width:0"><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.role||'')+(u.dept?' · '+esc(u.dept):'')+'</div></div></button>').join('')+'</div>';
    $$('[data-mu]',box).forEach(b=>b.onmousedown=ev=>{ ev.preventDefault(); const u=user(b.dataset.mu), ins='@'+u.name+' '; ta.value=ta.value.slice(0,at)+ins+ta.value.slice(ta.selectionStart); const c=at+ins.length; close(); ta.focus(); ta.setSelectionRange(c,c); }); });
  ta.addEventListener('blur',()=>setTimeout(close,200)); }
function viewTask(id){
  const t=wtFind(id);
  if(!t){ head('Task',''); return '<div class="card pad" id="task-root" data-id="'+esc(id||'')+'"><h3 style="margin:0">This task could not be found</h3><p class="hint" style="margin-top:6px">It may have been deleted, or you may not be on it.</p><button class="btn sm" id="tk-back" style="margin-top:10px">← My tasks</button></div>'; }
  const mine=t.createdBy===ME.id, me=wtMe(t), open=t.status==='open', by=user(t.createdBy), prop=wtProposed(t), maker=t.madeBy?user(t.madeBy):null;
  head(t.title,t.ref+' · '+WT_KIND[t.kind]+(t.kind==='personal'?(mine?'':' · of '+by.name):' · from '+by.name+(maker?' · created by '+maker.name:'')));
  if(wtDetail.id!==id) wtLoadDetail(id);
  let html='<div id="task-root" data-id="'+esc(id)+'"><div class="row" style="margin-bottom:10px"><button class="btn sm ghost" id="tk-back">← My tasks</button></div>';
  html+='<div class="card pad" style="margin-bottom:14px"><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px">'+(t.status==='done'?'<span class="tag t-ok">Done</span>':t.status==='cancelled'?'<span class="tag t-bad">'+(t.approval==='refused'?'Refused':t.approval==='withdrawn'?'Withdrawn':'Cancelled')+'</span>':prop?'<span class="tag t-hold">Waiting for approval</span>':'<span class="tag t-prog">Open</span>')+
      '<span class="tag '+WT_PRI[t.priority][0]+'">'+WT_PRI[t.priority][1]+' priority</span>'+(t.dueOn?'<span class="tag '+(open&&wtLate(t)?'t-bad':'t-wait')+'" id="tk-due">'+(open&&wtLate(t)?'Overdue · ':'Due ')+esc(wtDueTxt(t.dueOn,t.dueTime))+'</span>':'')+(wtInLoop(t)?'<span class="tag t-wait">In loop</span>':'')+(t.rating?stars(t.rating):'')+'</div>'+
    (wtInLoop(t)&&open?'<p class="hint" id="tk-loopme" style="margin:0 0 8px">You are kept in loop on this task: you can read it and comment.</p>':'')+
    (t.details?'<p style="margin:0 0 8px;white-space:pre-wrap">'+esc(t.details)+'</p>':'')+
    (t.kind!=='personal'?'<div class="hint">'+(prop||t.approval==='refused'||t.approval==='withdrawn'?'In the name of':'Given by')+' <b data-person="'+by.id+'" style="cursor:pointer;color:var(--ink)">'+esc(by.name)+'</b> on '+esc(fmtD(t.createdAt))+(maker?' · created by <b data-person="'+maker.id+'" style="cursor:pointer;color:var(--ink)">'+esc(maker.name)+'</b>':'')+(t.editedAt?' · <span id="tk-edited">edited</span>':'')+'</div>':'')+
    (wtDetail.id===id&&(wtDetail.edits||[]).some(x=>!x.event_id)?'<div class="hint" id="tk-wasword" style="margin-top:6px">'+wtDetail.edits.filter(x=>!x.event_id).map(x=>'Before the edit ('+esc(x.what)+', '+esc(x.by)+'): '+esc(x.old)).join('<br>')+'</div>':'')+
    (prop&&mine?'<div id="tk-prop" style="margin-top:12px;padding:12px;border:1px solid var(--hold);border-radius:12px"><b>'+esc(maker?maker.name:'Someone')+' created this task in your name.</b><div class="hint" style="margin:4px 0 10px">If you approve, it is given to the people below as a task from you, and you accept and rate the work. Nobody has been told yet.</div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary" id="tk-apv">Approve</button><button class="btn" id="tk-rfs">Refuse</button></div></div>':'')+
    (prop&&!mine&&t.madeBy===ME.id?'<div id="tk-prop" style="margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:12px"><b>Waiting for '+esc(by.name)+' to approve.</b><div class="hint" style="margin:4px 0 10px">The people below are told only after that.</div><button class="btn sm ghost" id="tk-wdr">Withdraw</button></div>':'')+
    (t.status==='cancelled'&&t.cancelWhy?'<div class="hint" style="margin-top:6px">'+(t.approval==='refused'?'Refused: ':t.approval==='withdrawn'?'':'Cancelled: ')+esc(t.cancelWhy)+'</div>':'')+(t.ratingNote?'<div class="hint" style="margin-top:6px">Remark: '+esc(t.ratingNote)+'</div>':'')+
    (wtDetail.id===id&&wtDetail.files.length?'<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">'+wtDetail.files.map(f=>'<button class="btn sm" data-wtf="'+f.id+'">📎 '+esc(f.name)+'</button>').join('')+'</div>':'')+
    (mine&&open?'<div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap">'+(t.kind==='personal'?'<button class="btn primary" id="tk-pdone">Mark done</button><button class="btn" id="tk-edit">Edit</button><button class="btn ghost" id="tk-pdel">Delete</button>':'<button class="btn sm" id="tk-edit">Edit</button><button class="btn sm" id="tk-addp">Add a person</button><button class="btn sm ghost" id="tk-cancel">Cancel the task</button>')+'</div>':'')+
    (mine&&t.kind==='personal'&&t.status==='done'?'<div class="row" style="gap:8px;margin-top:12px"><button class="btn sm" id="tk-preopen">Reopen</button><button class="btn sm ghost" id="tk-pdel">Delete</button></div>':'')+'</div>';
  // the people on it
  if(t.kind!=='personal'){
    html+='<div class="card" style="margin-bottom:14px" id="tk-people"><div style="padding:12px 16px"><b>'+(t.kind==='split'?'Parts':prop?'Who will do it':'Who does it')+'</b>'+(t.kind==='shared'?'<div class="hint">Anyone of them marks it done; the rating is for all of them.</div>':t.kind==='split'?'<div class="hint">Each person submits their own part and is rated separately.</div>':'')+'</div>'+
      t.people.map(p=>{ const u=user(p.userId), late=open&&p.status==='open'&&wtLate(t,p);
        const st=p.status==='declined'?'<span class="tag t-bad">Declined</span>':p.status==='submitted'?'<span class="tag t-hold">Marked done</span>':p.status==='accepted'?'<span class="tag t-ok">Accepted</span>':(p.returned?'<span class="tag t-hold">Sent back</span>':(t.status==='open'?'<span class="tag t-wait">Working</span>':prop?'<span class="tag t-wait">Not told yet</span>':''));
        return '<div style="padding:11px 16px;border-top:1px solid var(--line)" data-prow="'+u.id+'"><div class="row" style="gap:10px;align-items:flex-start;flex-wrap:wrap">'+avHTML(u,'sm')+'<div style="min-width:0;flex:1"><b data-person="'+u.id+'" style="cursor:pointer">'+esc(u.name)+'</b> '+st+(p.rating?' '+stars(p.rating):'')+
          (p.part?'<div style="margin-top:2px">'+esc(p.part)+'</div>':'')+(p.dueOn?'<div class="hint">'+(late?'<span style="color:var(--stop)">Overdue · </span>':'Due ')+esc(wtDueTxt(p.dueOn,p.dueTime))+'</div>':'')+
          (p.status==='declined'&&p.declineWhy?'<div class="hint">“'+esc(p.declineWhy)+'”</div>':'')+(p.submitNote&&p.status!=='open'?'<div class="hint">Note: '+esc(p.submitNote)+'</div>':'')+(p.ratingNote?'<div class="hint">Remark: '+esc(p.ratingNote)+'</div>':'')+
          (p.extDue&&p.status==='open'?'<div class="hint" style="color:var(--hold)">Asks for time until '+esc(wtDueTxt(p.extDue,p.extTime))+' — '+esc(p.extWhy)+'</div>':'')+'</div>'+
          (mine&&open&&p.status==='submitted'?'<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm ok" data-acc="'+u.id+'">Accept &amp; rate</button><button class="btn sm" data-ret="'+u.id+'">Send back</button></div>':'')+
          (mine&&open&&p.status==='open'&&p.extDue?'<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm ok" data-extok="'+u.id+'">Give time</button><button class="btn sm" data-extno="'+u.id+'">Refuse</button></div>':'')+'</div></div>'; }).join('')+'</div>';
  }
  // v165 (137): who is kept in loop
  if(t.kind!=='personal'){ const canLoop=(mine||t.madeBy===ME.id)&&(open||prop), L=t.loop||[];
    if(L.length||canLoop) html+='<div class="card pad" style="margin-bottom:14px" id="tk-loop"><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><b style="flex:1">Kept in loop</b>'+(canLoop?'<button class="btn sm" id="tk-loopset">'+(L.length?'Change':'Add people')+'</button>':'')+'</div>'+
      (L.length?'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">'+L.map(u=>'<span class="tag t-wait" data-person="'+esc(u)+'" style="cursor:pointer">'+esc(user(u).name)+'</span>').join('')+'</div><div class="hint" style="margin-top:6px">For reference: they read the task and can comment.'+(prop?' They are told once the task is approved.':'')+'</div>':'<div class="hint" style="margin-top:4px">Nobody. Add people who should follow this task and be able to comment.</div>')+'</div>'; }
  // what I have to do
  if(open&&me&&me.status==='open'){
    const shut=t.kind==='shared'&&t.people.some(p=>p.status==='submitted');
    html+='<div class="card pad" style="margin-bottom:14px;border-color:var(--indigo)" id="tk-mine"><h3 style="margin:0 0 4px">'+(me.part?'Your part: '+esc(me.part):'Your turn')+'</h3>'+(me.returned?'<p class="hint" style="margin:0 0 8px;color:var(--hold)">It was sent back to you — see the remark in the history below.</p>':'')+
      (shut?'<p class="hint" style="margin:0">Someone has already marked this task done. It is with '+esc(by.name)+' now.</p>'
        :'<label for="tk-note">Note for '+esc(by.name.split(' ')[0])+' (optional)</label><textarea id="tk-note" rows="2" maxlength="1000" placeholder="What was done"></textarea><div id="tk-dfiles" style="margin-top:8px"></div>'+
         '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn primary" id="tk-done">Mark done</button><button class="btn" id="tk-ext">'+(me.extDue?'Change my request for time':'Ask for more time')+'</button><button class="btn ghost" id="tk-decline">Decline</button></div>')+'</div>';
  }
  // comments + history
  html+='<div class="card pad" id="tk-thread"><h3 style="margin:0 0 8px">Comments and history</h3>'+
    (wtDetail.id!==id||wtDetail.loading?'<p class="hint" style="margin:0 0 10px">Loading…</p>':wtDetail.events.map(e=>e.action==='comment'
      ?'<div style="margin:0 0 10px;padding:9px 12px;background:var(--surface-2);border-radius:12px" data-com="'+e.id+'"><b style="font-size:13px">'+esc(e.by)+'</b> <span class="hint">'+esc(fmtDT(e.at))+(e.editedAt?' · edited':'')+'</span>'+(wtCanEditCom(e)?' <button type="button" class="btn sm ghost" data-comedit="'+e.id+'" style="padding:0 8px;font-size:12px">Edit</button>':'')+'<div style="white-space:pre-wrap;margin-top:2px">'+wtComHTML(e.detail,e.mentions)+'</div>'+
        ((wtDetail.edits||[]).some(x=>x.event_id===e.id)?'<div class="hint" style="margin-top:4px">'+wtDetail.edits.filter(x=>x.event_id===e.id).map(x=>'Before the edit: '+esc(x.old)).join('<br>')+'</div>':'')+'</div>'
      :'<div class="hint" style="margin:0 0 8px">'+(e.action==='closed'?'<b style="color:var(--ink)">Task closed</b>':'<b style="color:var(--ink)">'+esc(e.by)+'</b> '+esc(WT_ACT[e.action]||e.action))+(e.detail&&e.action!=='created'?' — '+esc(e.detail):'')+' · '+esc(fmtDT(e.at))+'</div>').join(''))+
    (t.kind==='personal'&&!mine?'':(t.kind!=='personal'&&(t.status==='done'||t.status==='cancelled'))?'<p class="hint" id="tk-comshut" style="margin:0">This task is closed, so comments are closed too.</p>':'<textarea id="tk-com" rows="2" maxlength="1000" placeholder="'+(prop||t.kind==='personal'?'Write a comment':'Write a comment. Type @ to name a person; they are told.')+'"></textarea><div id="tk-men"></div><div id="tk-cfiles" style="margin-top:8px"></div><div class="row" style="margin-top:8px"><button class="btn" id="tk-comgo">Add comment</button></div>')+'</div>';
  return html+'</div>';
}
function wireTask(v){
  const id=ROUTE.id, t=wtFind(id);
  if($('#tk-back',v)) $('#tk-back',v).onclick=()=>go({name:'tasks'});
  if(!t) return;
  avLoad(v); wirePersonLinks(v);
  if(wireTask._id!==id){ wireTask._id=id; wtDoneFiles=[]; wtComFiles=[]; }
  const after=async msg=>{ await loadWTasks(); await wtLoadDetail(id); render(); paintNav(); if(msg) toast(msg,'ok'); };
  const run=async(fn,args,msg)=>{ try{ busy(true); await rpc(fn,args); busy(false); await after(msg); }catch(e){ busy(false); fail(e); } };
  const ask=(o)=>modal({title:o.title,body:(o.intro?'<p class="hint" style="margin:0 0 10px">'+o.intro+'</p>':'')+(o.fields||'')+'<div id="ak-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="ak-go">'+o.go+'</button>',
    onOpen:(m,close)=>{ if(o.open) o.open(m); $('#ak-go',m).onclick=async()=>{ try{ $('#ak-go',m).disabled=true; await o.run(m); close(); await after(o.done); }catch(e){ $('#ak-go',m).disabled=false; $('#ak-err',m).textContent=(e.message||'').replace(/^.*?: /,''); } }; }});
  $$('[data-wtf]',v).forEach(b=>b.onclick=()=>{ const f=wtDetail.files.find(x=>x.id===b.dataset.wtf); if(f) openViewer({id:f.id,name:f.name,path:f.path}); });
  // the person
  if($('#tk-dfiles',v)) uploader($('#tk-dfiles',v),wtDoneFiles,{mode:'support',label:'Attach proof — photos or files (optional)'});
  if($('#tk-done',v)) $('#tk-done',v).onclick=async()=>{ try{ busy(true); await rpc('wt_submit',{p_task:id,p_note:$('#tk-note',v).value,p_files:filesPayload(wtDoneFiles)}); wtDoneFiles=[]; busy(false); await after('Marked done. '+user(t.createdBy).name+' will accept and rate it.'); }catch(e){ busy(false); fail(e); } };
  if($('#tk-decline',v)) $('#tk-decline',v).onclick=()=>ask({title:'Decline this task',fields:'<label for="ak-why">Why can you not take it?</label><input id="ak-why" type="text" maxlength="300">',go:'Decline',done:'Declined. '+user(t.createdBy).name+' is told.',run:m=>rpc('wt_decline',{p_task:id,p_why:$('#ak-why',m).value})});
  if($('#tk-ext',v)) $('#tk-ext',v).onclick=()=>ask({title:'Ask for more time',intro:'The due date changes only if '+esc(user(t.createdBy).name)+' agrees.',fields:'<div class="grid g2" style="gap:12px"><div><label for="ak-date">New date</label><input id="ak-date" type="date" min="'+esc(DAY())+'"></div><div><label for="ak-time">New time <span class="hint" style="font-weight:400">optional</span></label><input id="ak-time" type="time"></div></div><label for="ak-why" style="margin-top:10px">Why is more time needed?</label><input id="ak-why" type="text" maxlength="300">',go:'Send request',done:'Request sent.',run:m=>{ const a={p_task:id,p_new_due:$('#ak-date',m).value||null,p_why:$('#ak-why',m).value}, tm=$('#ak-time',m).value||''; if(tm) a.p_new_time=tm; return rpc('wt_extension_request',a); }});
  // the assigner
  $$('[data-acc]',v).forEach(b=>b.onclick=()=>{ let n=0; const who=t.kind==='shared'?'everyone on this task':user(b.dataset.acc).name;
    ask({title:'Accept and rate',intro:'The rating is for '+esc(who)+'.',fields:'<div id="ak-stars" style="font-size:34px;letter-spacing:6px;cursor:pointer;user-select:none;text-align:center"></div><div class="hint" id="ak-lbl" style="text-align:center;min-height:18px"></div><label for="ak-rem" style="margin-top:10px">Remark (optional)</label><input id="ak-rem" type="text" maxlength="500">',go:'Accept',done:'Accepted and rated.',
      open:m=>{ const L=['','Poor','Below expectation','Good','Very good','Excellent'], paint=()=>{ $('#ak-stars',m).innerHTML=[1,2,3,4,5].map(i=>'<span data-s="'+i+'" style="color:'+(i<=n?'#D9930D':'var(--line-2)')+'">★</span>').join(''); $('#ak-lbl',m).textContent=n?n+' of 5 — '+L[n]:'Tap a star'; $$('[data-s]',m).forEach(x=>x.onclick=()=>{ n=+x.dataset.s; $('#ak-err',m).textContent=''; paint(); }); }; paint(); },
      run:m=>rpc('wt_review',{p_task:id,p_user:t.kind==='split'?b.dataset.acc:null,p_accept:true,p_rating:n||null,p_remark:$('#ak-rem',m).value})}); });
  $$('[data-ret]',v).forEach(b=>b.onclick=()=>ask({title:'Send it back',fields:'<label for="ak-rem">What has to be redone?</label><input id="ak-rem" type="text" maxlength="500">',go:'Send back',done:'Sent back.',run:m=>rpc('wt_review',{p_task:id,p_user:t.kind==='split'?b.dataset.ret:null,p_accept:false,p_rating:null,p_remark:$('#ak-rem',m).value})}));
  $$('[data-extok]',v).forEach(b=>b.onclick=()=>run('wt_extension_decide',{p_task:id,p_user:b.dataset.extok,p_ok:true},'More time given.'));
  $$('[data-extno]',v).forEach(b=>b.onclick=()=>run('wt_extension_decide',{p_task:id,p_user:b.dataset.extno,p_ok:false},'Refused. The due date stays.'));
  if($('#tk-apv',v)) $('#tk-apv',v).onclick=()=>run('wt_behalf_decide',{p_task:id,p_ok:true,p_why:''},'Approved. The task has been given.');
  if($('#tk-rfs',v)) $('#tk-rfs',v).onclick=()=>ask({title:'Refuse this task',intro:esc(t.madeBy?user(t.madeBy).name:'The creator')+' is told why. Nobody else hears of it.',fields:'<label for="ak-why">Why do you refuse it?</label><input id="ak-why" type="text" maxlength="300">',go:'Refuse',done:'Refused.',run:m=>rpc('wt_behalf_decide',{p_task:id,p_ok:false,p_why:$('#ak-why',m).value})});
  if($('#tk-wdr',v)) $('#tk-wdr',v).onclick=()=>run('wt_behalf_withdraw',{p_task:id},'Withdrawn.');
  $$('[data-comedit]',v).forEach(b=>b.onclick=()=>{ const e=wtDetail.events.find(x=>String(x.id)===b.dataset.comedit); if(!e) return; const tail=(e.detail.match(/\(\d+ files?\)$/)||[''])[0], cur=e.detail.slice(0,e.detail.length-tail.length).trim();
    ask({title:'Edit your comment',intro:'A comment can be changed for one hour after it is written. It will show as edited.',fields:'<textarea id="ak-com" rows="3" maxlength="1000">'+esc(cur)+'</textarea><div id="ak-men"></div>',go:'Save',done:'Comment changed.',
      open:m=>wtMentionWire($('#ak-com',m),$('#ak-men',m)),
      run:m=>{ const txt=$('#ak-com',m).value, ids=t.kind==='personal'?[]:wtMentionIds(txt), a={p_event:e.id,p_text:txt}; if(ids.length) a.p_mentions=ids; return rpc('wt_comment_edit',a); }}); });
  if($('#tk-edit',v)) $('#tk-edit',v).onclick=()=>ask({title:'Edit the task',intro:wtWordingOpen(t)?(t.kind==='personal'?'':'The wording can be changed for one hour after the task is given. The due date and the priority can be changed any time.'):'The wording is locked: more than one hour has passed. You can still change the due date and the priority.',fields:'<label for="ak-title">Task</label><input id="ak-title" type="text" maxlength="200" value="'+esc(t.title)+'"'+(wtWordingOpen(t)?'':' disabled')+'><label for="ak-det" style="margin-top:10px">Details</label><textarea id="ak-det" rows="2" maxlength="4000"'+(wtWordingOpen(t)?'':' disabled')+'>'+esc(t.details)+'</textarea>'+
      '<div class="grid g2" style="gap:12px;margin-top:10px"><div><label for="ak-due">Due date</label><input id="ak-due" type="date" value="'+esc(t.dueOn)+'"></div><div><label for="ak-time">Due time <span class="hint" style="font-weight:400">optional</span></label><input id="ak-time" type="time" value="'+esc(t.dueTime||'')+'"></div></div><div style="margin-top:10px"><label for="ak-pri">Priority</label><select id="ak-pri">'+['high','medium','low'].map(k=>'<option value="'+k+'" '+(t.priority===k?'selected':'')+'>'+WT_PRI[k][1]+'</option>').join('')+'</select></div>',go:'Save',done:'Saved.',
    run:m=>{ const a={p_task:id,p_title:$('#ak-title',m).value,p_details:$('#ak-det',m).value,p_priority:$('#ak-pri',m).value,p_due:$('#ak-due',m).value||null}, tm=$('#ak-time',m).value||''; if(tm&&!a.p_due) throw new Error('Give a date with the time'); if(tm||t.dueTime) a.p_due_time=tm||null; return rpc('wt_update',a); }});
  if($('#tk-addp',v)) $('#tk-addp',v).onclick=()=>{ let pid=null; ask({title:'Add a person',intro:t.kind==='single'?'With two people it becomes a shared task: anyone of them marks it done, one rating for both.':'',fields:'<label>Person</label><div id="ak-pick"></div><div id="ak-sel" style="margin-top:6px"></div>'+(t.kind==='split'?'<label for="ak-part" style="margin-top:10px">Their part</label><input id="ak-part" type="text" maxlength="300"><div class="grid g2" style="gap:12px;margin-top:10px"><div><label for="ak-pdue">Own due date (optional)</label><input id="ak-pdue" type="date" min="'+esc(DAY())+'"></div><div><label for="ak-ptime">Own due time (optional)</label><input id="ak-ptime" type="time"></div></div>':''),go:'Add',done:'Added.',
    open:m=>personPicker($('#ak-pick',m),{placeholder:'Search a name or employee ID',exclude:()=>[ME.id].concat(t.people.filter(p=>p.status!=='declined').map(p=>p.userId)),onPick:x=>{ pid=x; $('#ak-sel',m).innerHTML='<span class="tag t-prog">'+esc(user(x).name)+'</span>'; }}),
    run:m=>{ if(!pid) throw new Error('Choose a person'); const o={user_id:pid,part:t.kind==='split'?$('#ak-part',m).value:'',due_on:t.kind==='split'?($('#ak-pdue',m).value||''):''}; if(t.kind==='split'){ const tm=$('#ak-ptime',m).value||''; if(tm&&!o.due_on) throw new Error('The own time needs its own date'); if(tm) o.due_time=tm; } return rpc('wt_add_people',{p_task:id,p_people:[o]}); }}); };
  if($('#tk-loopset',v)) $('#tk-loopset',v).onclick=()=>{ const L=(t.loop||[]).slice();
    ask({title:'Kept in loop',intro:'People here are told about the task, can read it and comment. They cannot mark it done or change it.',fields:'<div id="ak-lchips"></div><div id="ak-lpick" style="margin-top:8px"></div>',go:'Save',done:'Saved.',
      open:m=>{ const paint=()=>{ $('#ak-lchips',m).innerHTML=L.length?'<div style="display:flex;gap:6px;flex-wrap:wrap">'+L.map((u,i)=>'<span class="tag t-wait" style="display:inline-flex;gap:6px;align-items:center">'+esc(user(u).name)+' <button type="button" data-lrm="'+i+'" style="border:0;background:none;cursor:pointer;font-size:14px;line-height:1;padding:0" aria-label="Remove">✕</button></span>').join('')+'</div>':'<p class="hint" style="margin:0">Nobody is kept in loop.</p>'; $$('[data-lrm]',m).forEach(b=>b.onclick=()=>{ L.splice(+b.dataset.lrm,1); paint(); }); };
        paint(); personPicker($('#ak-lpick',m),{placeholder:'Search a person to keep in loop',exclude:()=>[t.createdBy].concat(t.madeBy?[t.madeBy]:[]).concat(t.people.filter(p=>p.status!=='declined').map(p=>p.userId)).concat(L),onPick:x=>{ L.push(x); paint(); }}); },
      run:()=>rpc('wt_loop_set',{p_task:id,p_users:L})}); };
  if($('#tk-cancel',v)) $('#tk-cancel',v).onclick=()=>ask({title:'Cancel the task',intro:'The task stays on record as cancelled. The people on it are told.',fields:'<label for="ak-why">Why is it cancelled?</label><input id="ak-why" type="text" maxlength="300">',go:'Cancel the task',done:'Cancelled.',run:m=>rpc('wt_cancel',{p_task:id,p_why:$('#ak-why',m).value})});
  // personal
  if($('#tk-pdone',v)) $('#tk-pdone',v).onclick=()=>run('wt_personal_done',{p_task:id,p_done:true},'Done.');
  if($('#tk-preopen',v)) $('#tk-preopen',v).onclick=()=>run('wt_personal_done',{p_task:id,p_done:false},'Reopened.');
  if($('#tk-pdel',v)) $('#tk-pdel',v).onclick=()=>modal({title:'Delete this personal task?',body:'<p style="margin:0">It is removed for good.</p>',footer:'<button class="btn" data-x>Keep it</button><button class="btn primary" id="pd-yes">Delete</button>',
    onOpen:(m,close)=>{ $('#pd-yes',m).onclick=async()=>{ try{ const r=await rpc('wt_personal_delete',{p_task:id}); const paths=(r&&r.paths)||[]; if(paths.length){ try{ await SB.storage.from('documents').remove(paths); }catch(_){} } await loadWTasks(); toast('Deleted.','ok'); closeThen(close,()=>go({name:'tasks'})); }catch(e){ close(); fail(e); } }; }});
  // comments
  if($('#tk-cfiles',v)) uploader($('#tk-cfiles',v),wtComFiles,{mode:'support',label:'Attach a file to the comment (optional)'});
  wtMentionWire($('#tk-com',v),$('#tk-men',v));
  if($('#tk-comgo',v)) $('#tk-comgo',v).onclick=async()=>{ try{ busy(true); const txt=$('#tk-com',v).value, ids=(t.kind==='personal'||wtProposed(t))?[]:wtMentionIds(txt), a={p_task:id,p_text:txt,p_files:filesPayload(wtComFiles)}; if(ids.length) a.p_mentions=ids; await rpc('wt_comment',a); wtComFiles=[]; $('#tk-com',v).value=''; busy(false); await after('Comment added.'); }catch(e){ busy(false); fail(e); } };
}
/* ============================================================
   v147 (117): Ask SETU — the AI chat (Phase 3 of SETU AI)
   A round button in the corner opens a chat. The question goes to the edge
   function "ask-setu", which asks Gemini and reads SETU only AS THIS PERSON.
   The answer comes with cards: open a person / task / file / page, or a
   PROPOSED task that is created only when the person presses Confirm.
   Who gets it, the daily limit and the model are the owner's (Org & profiles).
   ============================================================ */
const askOn=()=>!!(ME&&DB.aiReady&&DB.org&&DB.org.ai_enabled&&(ME.aiOn||ME.owner));
let ask={open:false,msgs:[],busy:false,loaded:false,remaining:null,rec:null,listening:false};
const ASK_LANG=[['en-IN','English'],['hi-IN','हिन्दी'],['mr-IN','मराठी']];
const askLang=()=>{ try{ return localStorage.getItem('setu-ask-lang')||'en-IN'; }catch(_){ return 'en-IN'; } };
const askSpeech=()=>window.SpeechRecognition||window.webkitSpeechRecognition||null;
function askReset(){ ask={open:false,msgs:[],busy:false,loaded:false,remaining:null,rec:null,listening:false}; const a=$('#ask-fab'), b=$('#ask-panel'); if(a) a.remove(); if(b) b.remove(); }
function askPaint(){
  let fab=$('#ask-fab');
  if(!askOn()||ROUTE.name==='garuda'){ if(fab) fab.remove(); if($('#ask-panel')&&!askOn()) $('#ask-panel').remove(); return; }
  if(!fab){ fab=document.createElement('button'); fab.id='ask-fab'; fab.type='button'; fab.title='Ask SETU'; fab.setAttribute('aria-label','Ask SETU');
    fab.innerHTML='<span style="font-size:20px;line-height:1">✦</span><span class="ask-fab-l">Ask SETU</span>'; fab.onclick=()=>ask.open?askClose():askOpen(); document.body.appendChild(fab); }
  fab.style.display=ask.open?'none':'';
}
async function askOpen(){
  if(!askOn()) return;
  ask.open=true; askPaint(); askDraw();
  if(!ask.loaded){ ask.loaded=true;
    try{ let r=await SB.from('ai_messages').select('*').eq('user_id',ME.id).eq('hidden',false).order('id',{ascending:false}).limit(30);
      if(r.error) r=await SB.from('ai_messages').select('*').eq('user_id',ME.id).order('id',{ascending:false}).limit(30);   // before 118 there is no "hidden" column
      if(r.data&&r.data.length&&!ask.msgs.length){ ask.msgs=r.data.slice().reverse().map(m=>({role:m.role,text:m.body||'',cards:(m.role==='assistant'&&Array.isArray(m.cards))?m.cards.map(c=>c.type==='task_proposal'?Object.assign({},c,{old:true}):c):[]})); askDraw(); } }catch(_){} }
  setTimeout(()=>{ const i=$('#ask-in'); if(i&&window.innerWidth>640) i.focus(); },50);
}
function askClose(){ ask.open=false; askMicStop(); const p=$('#ask-panel'); if(p) p.remove(); askPaint(); }
const askText=t=>esc(t).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
function askCardHTML(c,mi,ci){
  if(c.type==='task_proposal'){
    if(c.created) return '<div class="ask-prop"><b>'+esc(c.title)+'</b><div class="hint">Created as '+esc(c.created.ref||'a task')+'.</div><button class="btn sm" data-askgo="task" data-id="'+esc(c.created.id)+'">Open the task</button></div>';
    const who=c.kind==='personal'?'For me (personal)':(c.people||[]).map(p=>esc(p.name)+(p.part?' — '+esc(p.part):'')).join(c.kind==='split'?'<br>':', ');
    return '<div class="ask-prop" data-prop="'+mi+'-'+ci+'"><div class="hint" style="margin-bottom:2px">Task to create — check it</div><b>'+esc(c.title)+'</b>'+(c.details?'<div class="hint">'+esc(c.details)+'</div>':'')+
      '<div style="margin-top:6px">'+who+'</div><div class="hint" style="margin-top:4px">'+esc(WT_KIND[c.kind]||c.kind)+(c.due_on?' · due '+esc(dOn(c.due_on)):'')+' · '+esc((WT_PRI[c.priority]||WT_PRI.medium)[1])+' priority</div>'+
      (c.old?'<div class="hint" style="margin-top:6px">From an earlier chat — ask again to create it.</div>':c.dismissed?'<div class="hint" style="margin-top:6px">Dismissed.</div>'
        :'<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn sm primary" data-propok="'+mi+'-'+ci+'">Confirm</button><button class="btn sm" data-proped="'+mi+'-'+ci+'">Edit</button><button class="btn sm ghost" data-propno="'+mi+'-'+ci+'">Dismiss</button></div><div class="hint ask-properr" style="color:var(--stop)"></div>')+'</div>';
  }
  const ic=c.type==='person'?'👤':c.type==='task'?'☑':c.type==='file'?'📄':c.type==='meeting'?'🗒':'↗';
  return '<button type="button" class="ask-card" data-askgo="'+esc(c.type)+'" data-id="'+esc(c.id||'')+'" data-kind="'+esc(c.kind||'')+'" data-page="'+esc(c.page||'')+'"><span>'+ic+'</span><span style="min-width:0;flex:1"><b>'+esc(c.title||'')+'</b>'+(c.sub?'<span class="hint" style="display:block">'+esc(c.sub)+'</span>':'')+'</span><span class="hint">›</span></button>';
}
function askDraw(){
  if(!ask.open) return;
  let p=$('#ask-panel'); if(!p){ p=document.createElement('div'); p.id='ask-panel'; document.body.appendChild(p); }
  const old=$('#ask-in',p), keep=old?old.value:'', sel=old?[old.selectionStart,old.selectionEnd,document.activeElement===old]:null;
  const sug=['What is waiting for me?','What are my tasks due today?','Who is '+(ME.name.split(' ')[0])+'?'];
  p.innerHTML='<div class="ask-h"><b style="flex:1">✦ Ask SETU</b>'+(ask.remaining!=null?'<span class="hint" id="ask-left" style="color:#dbe7f7">'+ask.remaining+' left today</span>':'')+
      '<button type="button" class="ask-x" id="ask-clear" title="Start a new chat">New chat</button><button type="button" class="ask-x" id="ask-close" aria-label="Close">✕</button></div>'+
    '<div class="ask-m" id="ask-m">'+(ask.msgs.length?ask.msgs.map((m,mi)=>'<div class="ask-b '+(m.role==='user'?'me':'ai')+(m.err?' err':'')+'">'+askText(m.text)+'</div>'+((m.cards&&m.cards.length)?'<div class="ask-cards">'+m.cards.map((c,ci)=>askCardHTML(c,mi,ci)).join('')+'</div>':'')).join('')
        :'<div class="ask-hello"><b>Namaste '+esc(ME.name.split(' ')[0])+'.</b><br>Ask about people, your tasks or your files — in English, Hindi or Marathi. I can also set up a task for you to confirm.<div style="margin-top:10px;display:flex;flex-direction:column;gap:6px">'+sug.map(x=>'<button type="button" class="ask-card" data-asksug="'+esc(x)+'"><span style="flex:1">'+esc(x)+'</span></button>').join('')+'</div></div>')+
      (ask.busy?'<div class="ask-b ai" id="ask-wait"><span class="spin"></span> Thinking…</div>':'')+'</div>'+
    '<div class="ask-f">'+(askSpeech()?'<select id="ask-lang" title="Language you will speak">'+ASK_LANG.map(l=>'<option value="'+l[0]+'" '+(askLang()===l[0]?'selected':'')+'>'+l[1]+'</option>').join('')+'</select><button type="button" id="ask-mic" class="'+(ask.listening?'on':'')+'" title="Speak" aria-label="Speak">🎤</button>':'')+
      '<textarea id="ask-in" rows="1" maxlength="1000" placeholder="'+(ask.listening?'Listening… tap the mic to stop':'Type your question')+'" autocomplete="off"></textarea><button type="button" id="ask-send" class="btn primary sm" '+(ask.busy?'disabled':'')+'>Send</button></div>';
  $('#ask-in',p).value=keep; askGrow();
  if(sel){ try{ const i=$('#ask-in',p); if(sel[2]) i.focus(); i.setSelectionRange(sel[0],sel[1]); }catch(_){} }
  $('#ask-in',p).addEventListener('input',e=>{ askGrow(); askMicAnchor(true); });
  ['click','keyup','touchend'].forEach(k=>$('#ask-in',p).addEventListener(k,()=>askMicAnchor(false)));
  const m=$('#ask-m',p); m.scrollTop=m.scrollHeight;
  $('#ask-close',p).onclick=askClose;
  $('#ask-clear',p).onclick=async()=>{ if(!ask.msgs.length) return; try{ await rpc('ai_history_clear'); ask.msgs=[]; askDraw(); }catch(e){ fail(e); } };
  $('#ask-send',p).onclick=()=>askSend($('#ask-in',p).value);
  $('#ask-in',p).onkeydown=e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); askSend($('#ask-in',p).value); } };
  $$('[data-asksug]',p).forEach(b=>b.onclick=()=>askSend(b.dataset.asksug));
  $$('[data-askgo]',p).forEach(b=>b.onclick=()=>{ const t=b.dataset.askgo, id=b.dataset.id;
    const r=t==='person'?{name:'person',id}:t==='task'?{name:'task',id}:t==='meeting'?{name:'meeting',id}:t==='file'?{name:b.dataset.kind==='flow'?'flowdetail':'detail',id}:{name:b.dataset.page||'dash'};
    askClose(); go(r); });
  const card=k=>{ const a=k.split('-'); return ask.msgs[+a[0]].cards[+a[1]]; };
  $$('[data-propok]',p).forEach(b=>b.onclick=async()=>{ const c=card(b.dataset.propok), box=b.closest('.ask-prop'); b.disabled=true;
    try{ const id=await rpc('wt_create',{p_kind:c.kind,p_title:c.title,p_details:c.details||'',p_priority:c.priority||'medium',p_due:c.due_on||null,p_people:c.kind==='personal'?null:(c.people||[]).map(x=>({user_id:x.id,part:x.part||'',due_on:x.due_on||''})),p_files:null});
      await loadWTasks(); const t=(DB.wtasks||[]).find(x=>x.id===id); c.created={id,ref:t?t.ref:''}; askDraw(); paintNav(); toast('Task created.','ok'); if(ROUTE.name==='tasks') render(); }
    catch(e){ b.disabled=false; $('.ask-properr',box).textContent=(e.message||'').replace(/^.*?: /,''); } });
  $$('[data-proped]',p).forEach(b=>b.onclick=()=>{ const c=card(b.dataset.proped); c.dismissed=true; askClose(); wtNewDialog({kind:c.kind,title:c.title,details:c.details,due_on:c.due_on,priority:c.priority,people:(c.people||[])}); });
  $$('[data-propno]',p).forEach(b=>b.onclick=()=>{ card(b.dataset.propno).dismissed=true; askDraw(); });
  const lang=$('#ask-lang',p); if(lang) lang.onchange=()=>{ try{ localStorage.setItem('setu-ask-lang',lang.value); }catch(_){} };
  const mic=$('#ask-mic',p); if(mic) mic.onclick=askMic;
}
/* v165: the mic keeps listening until the person taps it again (before, it stopped at the first pause).
   What is spoken goes in at the cursor, between what is already typed (pre) and what follows (post), so the
   person can tap anywhere in the box and correct a word like normal typing; nothing already there is rewritten.
   Phones end a listening session by themselves after a silence — we start the next one quietly. */
const askMicS={want:false,pre:'',post:'',fin:'',drop:0,len:0,caret:-1,t0:0,quick:0};
function askGrow(){ const i=$('#ask-in'); if(!i) return; i.style.height='auto'; i.style.height=Math.min(i.scrollHeight+2,132)+'px'; }
function askMicJoin(a,b){ a=a||''; b=(b||'').replace(/^\s+/,''); if(!b) return a; return a+(a&&!/\s$/.test(a)?' ':'')+b; }
function askMicPut(interim){ const i=$('#ask-in'); if(!i) return; const mid=askMicJoin(askMicS.pre,askMicS.fin+(interim||''));
  i.value=(mid+(askMicS.post&&mid&&!/^\s/.test(askMicS.post)&&!/\s$/.test(mid)?' ':'')+askMicS.post).slice(0,1000); askMicS.caret=mid.length;
  try{ i.setSelectionRange(mid.length,mid.length); }catch(_){} askGrow(); }
// the person typed, or moved the cursor: from now on speech goes in at the new place
function askMicAnchor(typed){ if(!askMicS.want) return; const i=$('#ask-in'); if(!i) return; const c=i.selectionStart==null?i.value.length:i.selectionStart;
  if(!typed&&c===askMicS.caret) return;
  askMicS.pre=i.value.slice(0,c); askMicS.post=i.value.slice(i.selectionEnd==null?c:i.selectionEnd); askMicS.fin=''; askMicS.drop=askMicS.len; askMicS.caret=c; }
function askMicStop(){ askMicS.want=false; if(ask.rec){ try{ ask.rec.stop(); }catch(_){} } if(ask.listening){ ask.listening=false; askDraw(); } }
function askMicRun(){
  const SR=askSpeech(); if(!SR||!askMicS.want) return;
  const rec=new SR(); ask.rec=rec; rec.lang=askLang(); rec.interimResults=true; rec.maxAlternatives=1;
  rec.continuous=!/Android/i.test(navigator.userAgent||'');     // Android repeats earlier words in one long session, so there it is one phrase per session, restarted by us
  askMicS.fin=''; askMicS.drop=0; askMicS.len=0; askMicS.t0=Date.now();
  rec.onstart=()=>{ if(!ask.listening){ ask.listening=true; askDraw(); } };
  rec.onresult=e=>{ if(ask.rec!==rec) return; let fin='', it=''; for(let k=askMicS.drop;k<e.results.length;k++){ const r=e.results[k], tx=r[0].transcript; if(r.isFinal) fin=askMicJoin(fin,tx); else it+=tx; }
    askMicS.len=e.results.length; askMicS.fin=fin; askMicPut(it?(fin?' ':'')+it.replace(/^\s+/,''):''); };
  rec.onerror=e=>{ const c=e&&e.error; if(c==='no-speech'||c==='aborted') return;      // a silence is not a stop: onend starts the next session
    askMicS.want=false; toast(c==='not-allowed'||c==='service-not-allowed'?'Allow the microphone for SETU to speak your question.':c==='network'?'The mic needs the internet. Check the connection and tap the mic again.':'The mic could not be used here. Please type your question.','bad'); };
  rec.onend=()=>{ if(ask.rec!==rec) return; ask.rec=null;
    askMicS.pre=askMicJoin(askMicS.pre,askMicS.fin); askMicS.fin=''; askMicS.drop=0; askMicS.len=0;      // keep what was heard
    askMicS.quick=Date.now()-askMicS.t0<1200?askMicS.quick+1:0;
    if(askMicS.want&&ask.open&&!document.hidden&&askMicS.quick<4){ setTimeout(()=>{ if(askMicS.want&&ask.open&&!ask.rec) askMicRun(); },250); return; }
    if(askMicS.want&&askMicS.quick>=4) toast('The mic keeps stopping on this phone. Tap it to speak again.','bad');
    askMicS.want=false; ask.listening=false; askDraw(); };
  try{ rec.start(); }catch(e){ askMicS.want=false; ask.listening=false; askDraw(); toast('The mic could not be used here. Please type your question.','bad'); }
}
function askMic(){
  if(!askSpeech()) return;
  if(askMicS.want||ask.listening){ askMicStop(); const i=$('#ask-in'); if(i&&window.innerWidth>640) i.focus(); return; }
  const i=$('#ask-in'), v=i?i.value:'', on=i&&document.activeElement===i, c=on&&i.selectionStart!=null?i.selectionStart:v.length, c2=on&&i.selectionEnd!=null?i.selectionEnd:c;
  askMicS.want=true; askMicS.quick=0; askMicS.pre=v.slice(0,c); askMicS.post=v.slice(c2); askMicS.caret=c;
  askMicRun();
}
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&askMicS.want) askMicStop(); });
async function askSend(text){
  text=String(text||'').trim(); if(!text||ask.busy) return;
  askMicStop();
  const history=ask.msgs.filter(m=>!m.err).slice(-8).map(m=>({role:m.role,text:m.text}));
  ask.msgs.push({role:'user',text}); ask.busy=true; const inp=$('#ask-in'); if(inp) inp.value=''; askDraw();
  let out;
  try{ const r=await SB.functions.invoke('ask-setu',{body:{message:text,history}});
    if(r.error) throw r.error; out=r.data; if(typeof out==='string'){ try{ out=JSON.parse(out); }catch(_){ out=null; } } }
  catch(e){ out={ok:false,message:'Ask SETU is not reachable right now. Please try again in a minute, or use the pages.'}; }
  ask.busy=false;
  if(out&&out.ok){ ask.msgs.push({role:'assistant',text:out.reply||'',cards:Array.isArray(out.cards)?out.cards:[]}); if(typeof out.remaining==='number') ask.remaining=out.remaining; }
  else ask.msgs.push({role:'assistant',text:(out&&out.message)||'Ask SETU could not answer just now.',cards:[],err:true});
  askDraw(); const i=$('#ask-in'); if(i&&window.innerWidth>640) i.focus();
}
/* ---- owner: who gets Ask SETU, the limit, the model, usage ---- */
let aiUse=null, aiUseBusy=false, aiTest=null;
// v148: what the owner's connection test found, in plain words (a screenshot of this tells where a fault is)
function aiTestHTML(t){
  if(t.busy) return '<p class="hint" style="margin:0"><span class="spin"></span> Asking Google… this can take up to two minutes.</p>';
  if(t.fail) return '<div style="padding:10px 12px;border:1px solid var(--stop);border-radius:var(--r)"><b>The test could not run</b><div class="hint">'+esc(t.fail)+'</div></div>';
  const line=(l,x)=>'<div style="margin-top:6px"><b>'+l+':</b> '+(x.ok?'<span class="tag t-ok">Answered</span> in '+(x.ms/1000).toFixed(1)+' seconds'+(x.answer?' <span class="hint">— “'+esc(x.answer)+'”</span>':'')
      :'<span class="tag t-bad">Failed</span>'+(x.ms?' after '+(x.ms/1000).toFixed(1)+' seconds':'')+(x.status?' · code '+esc(x.status):'')+'<div class="hint" style="word-break:break-word">'+esc(x.error||'')+'</div>')+'</div>';
  const good=t.plain.ok&&t.tools.ok, slow=good&&(t.plain.ms>15000||t.tools.ms>15000);
  return '<div style="padding:10px 12px;border:1px solid '+(good&&!slow?'var(--seal)':'var(--hold)')+';border-radius:var(--r)"><b>'+(good?(slow?'It works, but slowly':'The AI connection works'):'The AI connection has a problem')+'</b> <span class="hint">model '+esc(t.model)+'</span>'+
    line('A plain question',t.plain)+line('A SETU question (with the tools)',t.tools)+'</div>';
}
function viewOrgAI(){
  const o=DB.org||{}, on=DB.users.filter(u=>u.active&&u.aiOn).sort((a,b)=>a.name.localeCompare(b.name));
  let html='<div class="card pad" style="margin-bottom:14px"><h3 style="margin:0 0 4px">Ask SETU settings</h3><p class="hint" style="margin:0 0 10px">The AI answers from SETU only, as the person asking. Each question uses a little of your Google Gemini account, so it is given to the people you tick, with a daily limit.</p>'+
    '<div class="grid g2" style="gap:12px"><div><label for="ai-on">Ask SETU</label><select id="ai-on"><option value="1" '+(o.ai_enabled?'selected':'')+'>On</option><option value="0" '+(o.ai_enabled?'':'selected')+'>Off for everyone</option></select></div>'+
    '<div><label for="ai-limit">Questions per person a day</label><input id="ai-limit" type="number" min="1" max="1000" value="'+esc(o.ai_daily_limit||50)+'"></div></div>'+
    '<div style="margin-top:12px"><label for="ai-model">Gemini model</label><input id="ai-model" type="text" value="'+esc(o.ai_model||'')+'" autocomplete="off"><div class="hint">Change only if Google retires this model or you want a stronger one (for example gemini-3.6-flash).</div></div>'+
    '<div class="row" style="margin-top:12px;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn primary" id="ai-save">Save</button><button class="btn" id="ai-test">Test the AI connection</button><span id="ai-err" class="hint" style="color:var(--stop)"></span></div>'+
    '<div id="ai-testout" style="margin-top:10px">'+(aiTest?aiTestHTML(aiTest):'')+'</div></div>';
  html+='<div class="card" style="margin-bottom:14px"><div class="row" style="padding:12px 16px;gap:10px"><div style="flex:1"><b>Who has Ask SETU</b><div class="hint">You always have it. Add or remove people here.</div></div><span class="tag t-prog">'+on.length+'</span></div>'+
    '<div style="padding:0 16px 12px"><div id="ai-add"></div></div>'+
    (on.length?on.map(u=>'<div class="filerow" style="border-top:1px solid var(--line);border-radius:0;padding:10px 16px"><div style="min-width:0;flex:1"><b data-person="'+u.id+'" style="cursor:pointer">'+esc(u.name)+'</b><div class="hint">'+esc(u.role||'')+(u.dept?' · '+esc(u.dept):'')+'</div></div><button class="btn sm ghost" data-aioff="'+u.id+'">Remove</button></div>').join(''):'<p class="hint" style="padding:0 16px 14px;margin:0">Nobody else yet.</p>')+'</div>';
  html+='<div class="card"><div style="padding:12px 16px;border-bottom:1px solid var(--line)"><b>Usage</b><div class="hint">Questions asked — today and in the last 30 days</div></div>'+
    (aiUse===null?'<p class="hint" style="padding:14px 16px;margin:0">Loading…</p>':!aiUse.length?'<p class="hint" style="padding:14px 16px;margin:0">No question has been asked yet.</p>'
      :'<table class="cards"><thead><tr><th>Person</th><th>Today</th><th>Last 30 days</th></tr></thead><tbody>'+aiUse.map(x=>'<tr><td><b>'+esc(x.name)+'</b></td><td class="num">'+esc(x.today)+'</td><td class="num">'+esc(x.last30)+'</td></tr>').join('')+'</tbody></table>')+'</div>';
  return html;
}
function wireOrgAI(v){
  if(!$('#ai-save',v)) return;
  $('#ai-save',v).onclick=async()=>{ $('#ai-err',v).textContent='';
    try{ await rpc('ai_settings_set',{p_enabled:$('#ai-on',v).value==='1',p_limit:parseInt($('#ai-limit',v).value,10)||0,p_model:$('#ai-model',v).value}); await load(['people']); render(); paintNav(); toast('Saved.','ok'); }
    catch(e){ $('#ai-err',v).textContent=(e.message||'').replace(/^.*?: /,''); } };
  $('#ai-test',v).onclick=async()=>{ aiTest={busy:true}; $('#ai-testout',v).innerHTML=aiTestHTML(aiTest);
    try{ const r=await SB.functions.invoke('ask-setu',{body:{test:true}}); if(r.error) throw r.error; let d=r.data; if(typeof d==='string'){ try{ d=JSON.parse(d); }catch(_){ d=null; } }
      aiTest=(d&&d.ok&&d.test)?d.test:{fail:(d&&d.message)||'The function answered, but not with a test result. Deploy the latest ask-setu function.'}; }
    catch(e){ aiTest={fail:'The ask-setu function could not be reached ('+String((e&&e.message)||e).slice(0,200)+').'}; }
    const o=$('#ai-testout'); if(o) o.innerHTML=aiTestHTML(aiTest); };
  const set=async(id,on)=>{ try{ await rpc('ai_set_user',{p_user:id,p_on:on}); await load(['people']); render(); toast(user(id).name+(on?' now has Ask SETU.':' no longer has Ask SETU.'),'ok'); }catch(e){ fail(e); } };
  personPicker($('#ai-add',v),{placeholder:'Search a name or employee ID to add',exclude:()=>DB.users.filter(u=>u.aiOn||u.owner).map(u=>u.id),onPick:id=>set(id,true)});
  $$('[data-aioff]',v).forEach(b=>b.onclick=()=>set(b.dataset.aioff,false));
  if(aiUse===null&&!aiUseBusy){ aiUseBusy=true; rpc('ai_usage_report').then(r=>{ aiUse=r||[]; aiUseBusy=false; if(ROUTE.name==='org'&&orgTab==='ai') render(); },()=>{ aiUse=[]; aiUseBusy=false; }); }
}
/* ============================================================
   v149 (118): the super admin's oversight and clean-up — owner only.
   My tasks → "All tasks" (every task incl. personal; tick and delete);
   Org & profiles → "Chats" (anyone's Ask SETU chat) and "Clean up" (test
   data + the delete log). The server refuses everyone else; nothing here
   notifies anyone or marks a page other people can open.
   ============================================================ */
let wtDelSel=new Set(), wtAllQ='', wtAllBusy=false, ownChat={people:null,uid:null,msgs:null,busy:false}, ownClean={sel:new Set(),numQ:'',num:null,numSel:new Set(),log:null,first:null,names:null};
function viewWtAll(){
  if(DB.wtAll==null){ if(!wtAllBusy){ wtAllBusy=true; rpc('wt_all').then(r=>{ DB.wtAll=(r||[]).map(wtMap); wtAllBusy=false; if(ROUTE.name==='tasks'&&wtTab==='all') render(); },e=>{ DB.wtAll=[]; wtAllBusy=false; fail(e); }); }
    return '<div class="card pad"><p class="hint" style="margin:0">Loading every task…</p></div>'; }
  const q=wtAllQ.trim().toLowerCase();
  let L=DB.wtAll; if(q) L=L.filter(t=>(t.title+' '+t.ref+' '+user(t.createdBy).name+' '+t.people.map(p=>user(p.userId).name).join(' ')+' '+WT_KIND[t.kind]+' '+t.status).toLowerCase().includes(q));
  const shown=L.slice(0,300), allOn=shown.length>0&&shown.every(t=>wtDelSel.has(t.id));
  const st=t=>t.status==='done'?'<span class="tag t-ok">Done</span>':t.status==='cancelled'?'<span class="tag t-bad">Cancelled</span>':'<span class="tag t-prog">Open</span>';
  return '<div class="card"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line);gap:10px;flex-wrap:wrap;align-items:center"><label style="display:flex;gap:6px;align-items:center;margin:0;font-weight:400"><input type="checkbox" id="wa-all" '+(allOn?'checked':'')+' style="width:auto"> <span class="hint">All shown</span></label>'+
      '<input id="wa-q" type="text" placeholder="Search a task, person, T-number, personal, open…" value="'+esc(wtAllQ)+'" style="flex:1;min-width:200px"><span class="tag t-prog">'+L.length+' of '+DB.wtAll.length+'</span></div>'+
    (shown.length?'<table class="cards"><thead><tr><th style="width:34px"></th><th>Task</th><th>From → to</th><th>Due</th><th>Status</th></tr></thead><tbody>'+shown.map(t=>'<tr data-wt="'+t.id+'" style="cursor:pointer"><td><input type="checkbox" class="wa-tick" data-id="'+t.id+'" '+(wtDelSel.has(t.id)?'checked':'')+' style="width:18px;height:18px;accent-color:var(--stop)"></td>'+
        '<td><b>'+esc(t.title)+'</b><div class="hint">'+esc(t.ref)+' · '+WT_KIND[t.kind]+' · '+esc(fmtD(t.createdAt))+'</div></td>'+
        '<td class="hint meta">'+esc(user(t.createdBy).name)+(t.kind==='personal'?'':' → '+esc(t.people.map(p=>user(p.userId).name).slice(0,3).join(', '))+(t.people.length>3?' +'+(t.people.length-3):''))+'</td>'+
        '<td class="hint meta">'+esc(t.dueOn?dOn(t.dueOn):'—')+'</td><td>'+st(t)+(t.rating?' '+stars(t.rating):'')+'</td></tr>').join('')+'</tbody></table>'
      :'<p class="hint" style="padding:14px 16px;margin:0">'+(DB.wtAll.length?'No task matches.':'There are no tasks in SETU.')+'</p>')+(L.length>300?'<p class="hint" style="padding:10px 16px;margin:0">Showing the first 300. Search to narrow it down.</p>':'')+'</div>';
}
function wtDelBar(){
  const v=$('#view'); let b=$('#wtdel-bar'); const n=wtDelSel.size;
  if(!n||!v||wtTab!=='all'||ROUTE.name!=='tasks'){ if(b) b.remove(); return; }
  if(!b){ b=document.createElement('div'); b.id='wtdel-bar'; b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:84px;z-index:55;background:var(--ink);color:#fff;border-radius:999px;padding:8px 10px 8px 18px;display:flex;gap:10px;align-items:center;box-shadow:0 8px 24px -8px rgba(0,0,0,.5);font-size:13.5px;white-space:nowrap'; v.appendChild(b); }
  b.innerHTML='<b>'+n+' selected</b><button class="btn sm" id="wtdel-clear" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.55)">Clear</button><button class="btn sm" id="wtdel-go" style="'+GDEL_RED+'">Delete selected</button>';
  $('#wtdel-clear',b).onclick=()=>{ wtDelSel.clear(); render(); };
  $('#wtdel-go',b).onclick=wtDelRun;
}
function wireWtAll(v){
  if(wtTab!=='all'){ wtDelBar(); return; }
  const qi=$('#wa-q',v); if(qi) qi.oninput=()=>{ wtAllQ=qi.value; const pos=qi.selectionStart; render(); const el=$('#wa-q'); if(el){ el.focus(); try{ el.setSelectionRange(pos,pos); }catch(_){} } };
  $$('.wa-tick',v).forEach(c=>{ c.onclick=e=>e.stopPropagation(); c.onchange=()=>{ if(c.checked) wtDelSel.add(c.dataset.id); else wtDelSel.delete(c.dataset.id); const a=$('#wa-all',v); if(a) a.checked=$$('.wa-tick',v).every(x=>x.checked); wtDelBar(); }; });
  const all=$('#wa-all',v); if(all) all.onchange=()=>{ $$('.wa-tick',v).forEach(c=>{ c.checked=all.checked; if(all.checked) wtDelSel.add(c.dataset.id); else wtDelSel.delete(c.dataset.id); }); wtDelBar(); };
  wtDelBar();
}
async function wtDelRun(){
  const ids=[...wtDelSel]; let c;
  try{ busy(true); c=((await rpc('wt_owner_delete',{p_ids:ids,p_pin:'',p_dry:true}))||{}).counts||{}; busy(false); }catch(e){ busy(false); return fail(e); }
  const li=(n,one,many)=>n?'<li><b class="num">'+n+'</b> '+(n===1?one:many)+'</li>':'';
  modal({title:'Delete tasks',body:'<p style="margin:0 0 8px">This will delete, for good:</p><ul id="wtdel-list" style="margin:0 0 10px 18px;padding:0;line-height:1.7">'+li(c.tasks,'task','tasks')+li(c.history,'comment or history line','comments and history lines')+li(c.files,'attached file','attached files')+li(c.ratings,'rating','ratings')+'</ul>'+
      '<p class="hint" style="margin:0">The people on these tasks are not told; the tasks simply disappear from their lists. <b>This cannot be undone.</b></p>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn" id="wtdel-yes" style="'+GDEL_RED+'">Delete for good</button>',
    onOpen:(m,close)=>{ $('#wtdel-yes',m).onclick=()=>{ close(); setTimeout(()=>confirmPin('delete '+ids.length+' task'+(ids.length===1?'':'s'),async pin=>{
      const r=await rpc('wt_owner_delete',{p_ids:ids,p_pin:pin,p_dry:false}); const paths=(r&&r.paths)||[]; if(paths.length){ try{ await SB.storage.from('documents').remove(paths); }catch(_){} }
      wtDelSel.clear(); DB.wtAll=null; ownClean.log=null; await loadWTasks(); toast('Deleted '+((r&&r.counts&&r.counts.tasks)||ids.length)+' task'+(ids.length===1?'':'s')+'.','ok'); paintNav(); if(ROUTE.name==='tasks') render();
    }),0); }; }});
}
/* ================= Meetings and minutes (migration 119, v150) =================
   A ticked person records a meeting; the audio is saved in parts and turned into text by the AI
   (edge function ask-setu, as that person); the AI drafts the minutes; the organiser corrects and
   confirms; only then are tasks created and the people present told. Every rule is on the server. */
let mtTab='mine', mtDet={id:null,d:null,loading:false}, mtEd=null, mtDelSel=new Set(), mtAllBusy=false, mtUse=null, mtUseBusy=false;
const mtBusy=new Set();      // audio parts being turned into text right now
const mtWork={};             // per meeting: {up: uploads running, err, held: audio not saved yet, minutes: being written}
const mtRunning={};
const MT_MAX_FILE=12582912;  // the storage limit per file (12 MB)
const mtW=id=>mtWork[id]||(mtWork[id]={up:0,err:'',held:[],minutes:false});
const mtMayRecord=()=>!!(ME&&DB.mtReady&&(ME.owner||ME.canRecord));
const mtMap=m=>({id:m.id,ref:m.ref,title:m.title,heldOn:m.held_on,organiserId:m.organiser_id,guests:m.guests||'',status:m.status,byAi:!!m.by_ai,createdAt:ts(m.created_at),confirmedAt:ts(m.confirmed_at),
  people:m.people||[],parts:+m.parts||0,partsDone:+m.parts_done||0,secs:+m.secs||0,nActions:+m.n_actions||0,
  summary:m.summary||'',decisions:m.decisions||[],actions:m.actions||[],transcript:m.transcript||'',partList:m.part_list||[]});
async function loadMeetings(){ const r=await SB.rpc('mt_list'); if(r.error){ DB.mtReady=false; DB.meetings=[]; return; } DB.mtReady=true; DB.meetings=(r.data||[]).map(mtMap); }
const mtBadge=()=>DB.mtReady?(DB.meetings||[]).filter(m=>m.organiserId===ME.id&&m.status==='review').length:0;
const mtDur=s=>{ s=Math.max(0,Math.round(s||0)); const h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60; return (h?h+':'+String(m).padStart(2,'0'):String(m))+':'+String(x).padStart(2,'0'); };
const mtTag=m=>m.status==='confirmed'?'<span class="tag t-ok">Confirmed</span>':m.status==='review'?'<span class="tag t-hold">Minutes to confirm</span>':'<span class="tag t-wait">Draft</span>';
const mtSleep=ms=>new Promise(r=>setTimeout(r,ms));
const mtErrText=e=>String((e&&e.message)||e||'').replace(/^.*?: /,'');

/* ---- the list ---- */
function mtRow(m,tick){
  const org=user(m.organiserId);
  return '<div data-mt="'+m.id+'" style="display:flex;cursor:pointer;border-top:1px solid var(--line);padding:12px 16px;gap:10px;align-items:flex-start">'+
    (tick?'<input type="checkbox" class="ma-tick" data-id="'+m.id+'" '+(mtDelSel.has(m.id)?'checked':'')+' style="width:18px;height:18px;margin-top:3px;accent-color:var(--stop)">':'')+
    '<div style="min-width:0;flex:1"><b>'+esc(m.title)+'</b><div class="hint">'+esc(m.ref)+' · '+esc(dOn(m.heldOn))+' · by '+esc(org.name)+' · '+m.people.length+' present'+(m.secs?' · '+mtDur(m.secs)+' recorded':'')+'</div></div>'+mtTag(m)+'</div>';
}
function viewMeetings(){
  head('Meetings','Record a meeting, get the minutes written, and turn the action points into tasks');
  if(!DB.mtReady) return '<div class="card pad"><h3 style="margin:0">Meetings are not set up yet</h3><p class="hint" style="margin-top:6px">The super admin has to run the latest database file first.</p></div>';
  const own=ME.owner&&DB.ownReady; if(mtTab==='all'&&!own) mtTab='mine';
  const L=DB.meetings||[];
  let body;
  if(mtTab==='all'){
    if(DB.mtAll==null){ if(!mtAllBusy){ mtAllBusy=true; rpc('mt_all').then(r=>{ DB.mtAll=(r||[]).map(mtMap); mtAllBusy=false; if(ROUTE.name==='meetings'&&mtTab==='all') render(); },e=>{ DB.mtAll=[]; mtAllBusy=false; fail(e); }); }
      body='<div class="card pad"><p class="hint" style="margin:0">Loading every meeting…</p></div>'; }
    else body='<div class="card"><div class="row" style="padding:12px 16px;gap:10px;flex-wrap:wrap;align-items:center"><span class="hint" style="flex:1">Every meeting in SETU, drafts included. Tick to delete.</span><span class="tag t-prog">'+DB.mtAll.length+'</span>'+
        '<button class="btn sm" id="ma-del" style="'+GDEL_RED+'" '+(mtDelSel.size?'':'disabled')+'>Delete selected'+(mtDelSel.size?' ('+mtDelSel.size+')':'')+'</button></div>'+
      (DB.mtAll.length?DB.mtAll.map(m=>mtRow(m,true)).join(''):'<p class="hint" style="padding:0 16px 14px;margin:0">There are no meetings in SETU.</p>')+'</div>';
  } else body='<div class="card">'+(L.length?L.map(m=>mtRow(m,false)).join('').replace('border-top:1px solid var(--line);','')
      :'<div class="empty" style="padding:22px 16px"><h3>No meetings yet</h3><p class="hint">'+(mtMayRecord()?'Press “New meeting”, then record it or upload its audio.':'Minutes of meetings you were part of come here once the organiser confirms them.')+'</p></div>')+'</div>';
  return '<div id="mts-root">'+(mtMayRecord()?'<div class="row" style="gap:10px;margin-bottom:12px;flex-wrap:wrap"><button class="btn primary" id="mt-new">＋ New meeting</button></div>':'')+
    (own?'<div class="seg" style="margin-bottom:12px"><button data-mttab="mine" class="'+(mtTab==='mine'?'on':'')+'">My meetings</button><button data-mttab="all" class="'+(mtTab==='all'?'on':'')+'">All meetings</button></div>':'')+body+'</div>';
}
function wireMeetings(v){
  if(!$('#mts-root',v)) return;
  if($('#mt-new',v)) $('#mt-new',v).onclick=()=>mtFormDialog(null);
  $$('[data-mttab]',v).forEach(b=>b.onclick=()=>{ mtTab=b.dataset.mttab; if(mtTab==='all'){ DB.mtAll=null; mtDelSel.clear(); } render(); });
  $$('[data-mt]',v).forEach(b=>b.onclick=()=>go({name:'meeting',id:b.dataset.mt}));
  $$('.ma-tick',v).forEach(c=>{ c.onclick=e=>e.stopPropagation(); c.onchange=()=>{ if(c.checked) mtDelSel.add(c.dataset.id); else mtDelSel.delete(c.dataset.id); render(); }; });
  if($('#ma-del',v)) $('#ma-del',v).onclick=mtDelRun;
}
async function mtDelRun(){
  const ids=[...mtDelSel]; if(!ids.length) return; let c;
  try{ busy(true); c=((await rpc('mt_owner_delete',{p_ids:ids,p_pin:'',p_dry:true}))||{}).counts||{}; busy(false); }catch(e){ busy(false); return fail(e); }
  modal({title:'Delete meetings',body:'<p style="margin:0 0 8px">This will delete, for good:</p><ul id="madel-list" style="margin:0 0 10px 18px;padding:0;line-height:1.7"><li><b class="num">'+(c.meetings||0)+'</b> meeting'+(c.meetings===1?'':'s')+' with the minutes and the full text</li>'+
      (c.audio_parts?'<li><b class="num">'+c.audio_parts+'</b> audio part'+(c.audio_parts===1?'':'s')+'</li>':'')+'</ul>'+
      (c.tasks_kept?'<p class="hint" style="margin:0 0 8px"><b class="num">'+c.tasks_kept+'</b> task'+(c.tasks_kept===1?'':'s')+' made from these minutes will stay. Delete them from My tasks → All tasks if needed.</p>':'')+
      '<p class="hint" style="margin:0">Nobody is told; the meetings simply disappear. <b>This cannot be undone.</b></p>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn" id="madel-yes" style="'+GDEL_RED+'">Delete for good</button>',
    onOpen:(m,close)=>{ $('#madel-yes',m).onclick=()=>{ close(); setTimeout(()=>confirmPin('delete '+ids.length+' meeting'+(ids.length===1?'':'s'),async pin=>{
      const r=await rpc('mt_owner_delete',{p_ids:ids,p_pin:pin,p_dry:false}); const paths=(r&&r.paths)||[]; if(paths.length){ try{ await SB.storage.from('documents').remove(paths); }catch(_){} }
      mtDelSel.clear(); DB.mtAll=null; ownClean.log=null; await loadMeetings(); toast('Deleted '+ids.length+' meeting'+(ids.length===1?'':'s')+'.','ok'); paintNav(); if(ROUTE.name==='meetings') render();
    }),0); }; }});
}
/* ---- New meeting / change its details ---- */
function mtFormDialog(m){
  const d={people:m?m.people.filter(id=>id!==ME.id):[]};
  modal({title:m?'Meeting details':'New meeting',
    body:'<label for="mf-title">What is the meeting about</label><input id="mf-title" type="text" maxlength="200" placeholder="For example: Weekly purchase review" autocomplete="off">'+
      '<div style="margin-top:10px"><label for="mf-date">Date of the meeting</label><input id="mf-date" type="date" max="'+esc(DAY())+'" style="max-width:200px"></div>'+
      '<div style="margin-top:12px"><label>People present (from SETU)</label><div id="mf-people"></div><div id="mf-pick" style="margin-top:6px"></div><div class="hint">You are added by yourself. Only these people will get the minutes, and only they can be given an action point as a task.</div></div>'+
      '<div style="margin-top:10px"><label for="mf-guests">Guests who are not in SETU (optional)</label><input id="mf-guests" type="text" maxlength="500" placeholder="Names, separated by commas" autocomplete="off"></div>'+
      '<div id="mf-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="mf-go">'+(m?'Save':'Create meeting')+'</button>',
    onOpen:(v,close)=>{
      $('#mf-title',v).value=m?m.title:''; $('#mf-date',v).value=m?m.heldOn:DAY(); $('#mf-guests',v).value=m?m.guests:'';
      const paint=()=>{ $('#mf-people',v).innerHTML=d.people.length?d.people.map((id,i)=>'<div class="filerow"><div style="min-width:0;flex:1"><b>'+esc(user(id).name)+'</b><div class="hint">'+esc(user(id).role||'')+'</div></div><button type="button" class="btn sm ghost" data-mfrm="'+i+'">Remove</button></div>').join(''):'';
        $$('[data-mfrm]',v).forEach(b=>b.onclick=()=>{ d.people.splice(+b.dataset.mfrm,1); paint(); });
        personPicker($('#mf-pick',v),{placeholder:'Search a name or employee ID',exclude:()=>[ME.id].concat(d.people),onPick:id=>{ d.people.push(id); paint(); }}); };
      paint();
      $('#mf-go',v).onclick=async()=>{ const err=$('#mf-err',v); err.textContent=''; $('#mf-go',v).disabled=true;
        const a={p_title:$('#mf-title',v).value,p_held_on:$('#mf-date',v).value||null,p_people:d.people,p_guests:$('#mf-guests',v).value};
        try{ if(m){ await rpc('mt_update',Object.assign({p_meeting:m.id},a)); await Promise.all([loadMeetings(),mtLoad(m.id,true)]); if(mtEd&&!mtEd.dirty) mtEd=null; toast('Saved.','ok'); close(); render(); }
          else { const id=await rpc('mt_create',a); await loadMeetings(); paintNav(); closeThen(close,()=>go({name:'meeting',id})); } }
        catch(e){ $('#mf-go',v).disabled=false; err.textContent=mtErrText(e); } };
    }});
}
/* ---- one meeting ---- */
async function mtLoad(id,quiet){
  if(!quiet) mtDet={id,d:null,loading:true};
  const r=await SB.rpc('mt_get',{p_meeting:id});
  if(mtDet.id!==id) return null;
  mtDet={id,loading:false,d:(r.data&&!r.error)?mtMap(r.data):null};
  return mtDet.d;
}
function mtRefresh(id){ if(ROUTE.name!=='meeting'||ROUTE.id!==id) return; if(typingInView()) mtPaintRec(); else render(); }
function viewMeeting(id){
  const back='<div class="row" style="margin-bottom:10px"><button class="btn sm ghost" id="mt-back">← Meetings</button></div>';
  if(mtDet.id!==id){ mtLoad(id).then(m=>{ if(ROUTE.name==='meeting'&&ROUTE.id===id){ render(); if(m&&m.organiserId===ME.id&&m.status!=='confirmed'&&m.partList.some(p=>p.status==='uploaded'&&!p.audio_gone)) mtRun(id); } }); }
  const m=mtDet.id===id?mtDet.d:null;
  if(!m){ head('Meeting',''); return '<div id="mt-root" data-id="'+esc(id||'')+'">'+back+'<div class="card pad">'+(mtDet.id===id&&!mtDet.loading?'<h3 style="margin:0">This meeting could not be found</h3><p class="hint" style="margin-top:6px">It may have been deleted, or its minutes are not confirmed yet.</p>':'<p class="hint" style="margin:0">Loading…</p>')+'</div></div>'; }
  const mine=m.organiserId===ME.id, open=m.status!=='confirmed', org=user(m.organiserId);
  head(m.title,m.ref+' · '+dOn(m.heldOn)+' · by '+org.name);
  let html='<div id="mt-root" data-id="'+esc(id)+'">'+back;
  html+='<div class="card pad" style="margin-bottom:14px"><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px">'+mtTag(m)+(m.secs?'<span class="tag t-wait">'+mtDur(m.secs)+' recorded</span>':'')+'</div>'+
    '<div class="hint" style="margin-bottom:4px">Present</div><div style="display:flex;gap:6px;flex-wrap:wrap">'+m.people.map(u=>'<span class="tag t-wait" data-person="'+u+'" style="cursor:pointer">'+esc(user(u).name)+'</span>').join('')+'</div>'+
    (m.guests?'<div class="hint" style="margin-top:8px">Guests: '+esc(m.guests)+'</div>':'')+
    (mine&&open?'<div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn sm" id="mt-edit">Change details</button><button class="btn sm ghost" id="mt-del">Delete this meeting</button></div>':'')+
    (m.status==='confirmed'?'<div class="hint" style="margin-top:8px">Minutes confirmed by '+esc(org.name)+' on '+esc(fmtD(m.confirmedAt))+'.</div>':'')+'</div>';
  if(mine&&open) html+='<div class="card pad" style="margin-bottom:14px" id="mt-rec">'+mtRecHTML(m)+'</div>';
  if(mine&&m.status==='review') html+='<div class="card pad" style="margin-bottom:14px;border-color:var(--indigo)" id="mt-min">'+mtMinEditHTML(m)+'</div>';
  else if(m.status!=='draft') html+='<div class="card pad" style="margin-bottom:14px" id="mt-min">'+mtMinReadHTML(m)+'</div>';
  else if(!mine) html+='<div class="card pad" style="margin-bottom:14px"><p class="hint" style="margin:0">No minutes have been written for this meeting yet.</p></div>';
  if(m.transcript) html+='<details class="card pad" id="mt-text"><summary style="cursor:pointer;font-weight:700">Full text of the meeting</summary><p class="hint" style="margin:8px 0">Written by the AI from the recording, in the languages spoken. It can contain mistakes.</p><div style="white-space:pre-wrap;line-height:1.6;max-height:520px;overflow:auto">'+esc(m.transcript)+'</div></details>';
  return html+'</div>';
}
function mtRecHTML(m){
  const w=mtW(m.id), here=REC.on&&REC.mid===m.id, other=REC.on&&REC.mid!==m.id, L=m.partList;
  const pend=L.filter(p=>p.status==='uploaded'&&!p.audio_gone).length, done=L.filter(p=>p.status==='done').length, running=!!mtRunning[m.id];
  let h='<h3 style="margin:0 0 8px">Recording</h3>';
  if(here) h+='<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><span style="width:12px;height:12px;border-radius:50%;background:var(--stop);'+(REC.paused?'opacity:.4':'animation:recblink 1.2s infinite')+'"></span><b id="mt-recword">'+(REC.paused?'Paused':'Recording')+'</b><b class="num" id="mt-rectime" style="font-size:18px">'+mtDur(REC.secs)+'</b>'+
      '<span style="flex:1"></span><button class="btn" id="mt-pause">'+(REC.paused?'Resume':'Pause')+'</button><button class="btn primary" id="mt-stop">Stop</button></div>'+
      '<p class="hint" style="margin:8px 0 0">Keep SETU open with the screen on, and the phone or laptop near the people speaking.</p>';
  else h+='<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary" id="mt-start" '+(other?'disabled':'')+'>● '+(L.length?'Record more':'Start recording')+'</button><button class="btn" id="mt-upbtn">Upload an audio file</button><input type="file" id="mt-up" accept="audio/*,.mp3,.m4a,.wav,.ogg,.webm,.aac" style="display:none"></div>'+
      '<p class="hint" style="margin:8px 0 0">'+(other?'Another meeting is being recorded now. Stop it first. ':'')+'The sound is saved in parts of 5 minutes and turned into text as you go. An uploaded file can be up to 12 MB. The audio is deleted after '+esc((DB.org&&DB.org.meet_audio_days)||7)+' days; the text and the minutes stay.</p>';
  if(L.length) h+='<div style="margin-top:12px;border:1px solid var(--line);border-radius:12px;overflow:hidden" id="mt-parts">'+L.map((p,i)=>{
      const st=mtBusy.has(p.id)?'<span class="tag t-prog"><span class="spin"></span> Writing the text…</span>':p.status==='done'?'<span class="tag t-ok">Text ready</span>':p.status==='failed'?'<span class="tag t-bad">Failed</span>':'<span class="tag t-wait">Waiting</span>';
      return '<div class="row" style="padding:9px 12px;gap:10px;flex-wrap:wrap;align-items:center'+(i?';border-top:1px solid var(--line)':'')+'" data-part="'+p.id+'"><b>Part '+p.n+'</b><span class="hint num">'+(p.secs?mtDur(p.secs):'')+'</span><span style="flex:1"></span>'+st+
        (p.status==='failed'&&!mtBusy.has(p.id)&&!p.audio_gone?'<button class="btn sm" data-mtretry="'+p.id+'">Try again</button>':'')+
        (p.status==='failed'&&p.error?'<div class="hint" style="flex-basis:100%;color:var(--stop)">'+esc(p.error)+'</div>':'')+'</div>'; }).join('')+'</div>';
  if(w.up) h+='<p class="hint" style="margin:10px 0 0"><span class="spin"></span> Saving the audio…</p>';
  if(w.err) h+='<p class="hint" id="mt-recerr" style="margin:10px 0 0;color:var(--stop)">'+esc(w.err)+'</p>'+(w.held.length?'<button class="btn sm" id="mt-resave" style="margin-top:6px">Save again</button>':'');
  if(L.length){
    h+='<div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap;align-items:center">';
    if(w.minutes) h+='<span class="hint"><span class="spin"></span> Writing the minutes… this can take a minute.</span>';
    else { if(pend&&!running&&!here) h+='<button class="btn" id="mt-cont">Turn the remaining '+pend+' part'+(pend===1?'':'s')+' into text</button>';
      h+='<button class="btn primary" id="mt-write" '+(done&&!pend&&!w.up&&!here&&!running?'':'disabled')+'>'+(m.status==='review'?'Write the minutes again':'Write the minutes')+'</button>'; }
    h+='<span class="hint" id="mt-prog">'+done+' of '+L.length+' part'+(L.length===1?'':'s')+' turned into text</span></div>';
  }
  if(m.status==='draft'&&!w.minutes) h+='<div style="margin-top:10px"><button class="btn sm ghost" id="mt-self">Write the minutes myself</button></div>';
  return h;
}
function mtPaintRec(){ const el=$('#mt-rec'), m=mtDet.d; if(!el||!m||ROUTE.name!=='meeting'||ROUTE.id!==m.id) return; el.innerHTML=mtRecHTML(m); mtRecWire(el,m); }
function mtRecWire(v,m){
  const id=m.id, w=mtW(id);
  if($('#mt-start',v)) $('#mt-start',v).onclick=()=>modal({title:'Start recording',
    body:'<p style="margin-top:0"><b>Tell everyone in the room that the meeting is being recorded.</b></p><p class="hint" style="margin:0">While it records, a red “Recording” sign stays at the top of SETU. Keep SETU open with the screen on. You can pause or stop at any time.</p>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="rec-yes">Start recording</button>',onOpen:(d,close)=>{ $('#rec-yes',d).onclick=()=>{ close(); setTimeout(()=>recStart(m),0); }; }});
  if($('#mt-pause',v)) $('#mt-pause',v).onclick=recPause;
  if($('#mt-stop',v)) $('#mt-stop',v).onclick=()=>recStop();
  const up=$('#mt-up',v);
  if(up){ $('#mt-upbtn',v).onclick=()=>up.click();
    up.onchange=async()=>{ const f=up.files&&up.files[0]; up.value=''; if(!f) return;
      const ext=(f.name.split('.').pop()||'').toLowerCase(), mime=(f.type&&/^audio\//.test(f.type)?f.type.split(';')[0]:({mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav',ogg:'audio/ogg',webm:'audio/webm',aac:'audio/aac'})[ext])||'';
      if(!mime){ w.err='That is not an audio file. Choose an mp3, m4a, wav, ogg, webm or aac file.'; return mtPaintRec(); }
      if(f.size>MT_MAX_FILE){ w.err='That file is '+(f.size/1048576).toFixed(1)+' MB. An uploaded file can be up to 12 MB — record the meeting in SETU instead, or cut the file into shorter pieces.'; return mtPaintRec(); }
      w.err=''; const secs=await mtAudioSecs(f); mtAddAudio(id,f,mime,secs); }; }
  $$('[data-mtretry]',v).forEach(b=>b.onclick=()=>{ w.err=''; mtRun(id,b.dataset.mtretry); });
  if($('#mt-resave',v)) $('#mt-resave',v).onclick=()=>{ const held=w.held.splice(0); w.err=''; held.forEach(x=>mtAddAudio(id,x.blob,x.mime,x.secs)); };
  if($('#mt-cont',v)) $('#mt-cont',v).onclick=()=>{ w.err=''; mtRun(id); };
  if($('#mt-write',v)) $('#mt-write',v).onclick=()=>{ if(m.status!=='review') return mtWrite(id);
    modal({title:'Write the minutes again?',body:'<p style="margin:0">The AI will write the minutes afresh from the full text. <b>What you have typed or corrected in the minutes below will be replaced.</b></p>',
      footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="mw-yes">Write again</button>',onOpen:(d,close)=>{ $('#mw-yes',d).onclick=()=>{ close(); mtWrite(id); }; }}); };
  if($('#mt-self',v)) $('#mt-self',v).onclick=async()=>{ try{ await rpc('mt_minutes_save',{p_meeting:id,p_summary:'',p_decisions:[],p_actions:[],p_ai:false}); mtEd=null; await Promise.all([loadMeetings(),mtLoad(id,true)]); paintNav(); render(); }catch(e){ fail(e); } };
}
const mtAudioSecs=f=>new Promise(res=>{ let done=false; const fin=s=>{ if(done) return; done=true; try{ URL.revokeObjectURL(a.src); }catch(_){} res(isFinite(s)&&s>0?Math.round(s):0); };
  const a=document.createElement('audio'); a.preload='metadata'; a.onloadedmetadata=()=>fin(a.duration); a.onerror=()=>fin(0); setTimeout(()=>fin(0),4000); try{ a.src=URL.createObjectURL(f); }catch(_){ fin(0); } });
/* save one piece of audio in my folder, add it to the meeting, then have it turned into text */
async function mtAddAudio(mid,blob,mime,secs){
  const w=mtW(mid); w.up++; mtPaintRec();
  const ext={'audio/webm':'webm','audio/mp4':'m4a','audio/ogg':'ogg','audio/mpeg':'mp3','audio/mp3':'mp3','audio/wav':'wav','audio/x-wav':'wav','audio/aac':'aac','audio/m4a':'m4a','audio/x-m4a':'m4a'}[mime]||'webm';
  const path=ME.id+'/meet-'+mid.slice(0,8)+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7)+'.'+ext;
  let ok=false, why='';
  for(let i=0;i<3&&!ok;i++){
    try{ const r=await SB.storage.from('documents').upload(path,blob,{contentType:mime,upsert:false}); if(r.error){ if(i>0&&/exist|duplicate/i.test(r.error.message||'')) ok=true; else throw r.error; } else ok=true; }
    catch(e){ why=mtErrText(e); if(i<2) await mtSleep(1500*(i+1)); } }
  if(ok){ try{ await rpc('mt_part_add',{p_meeting:mid,p_path:path,p_mime:mime,p_secs:Math.round(secs||0),p_bytes:blob.size}); }catch(e){ ok=false; why=mtErrText(e); } }
  w.up--;
  if(!ok){ w.held.push({blob,mime,secs}); w.err='A part of the recording could not be saved ('+why.slice(0,140)+'). Keep this page open and press “Save again”.'; }
  await Promise.all([mtLoad(mid,true),loadMeetings()]); mtRefresh(mid);
  if(ok) mtRun(mid);
}
/* call the edge function for a meeting; always answers {ok, message, retry} */
async function mtFn(body){
  try{ const r=await SB.functions.invoke('ask-setu',{body}); if(r.error) throw r.error; let d=r.data; if(typeof d==='string'){ try{ d=JSON.parse(d); }catch(_){ d=null; } }
    if(!d) return {ok:false,message:'The AI function did not answer properly. Please try again.'};
    if(!d.ok&&d.why==='empty') return {ok:false,message:'The ask-setu function in Supabase is an older version. The super admin has to deploy the latest one.'};
    return d; }
  catch(e){ return {ok:false,retry:true,message:'The AI function could not be reached. Check the internet and try again.'}; }
}
/* turn the waiting audio parts into text, one after another (only: also retry that failed part) */
async function mtRun(mid,only){
  if(mtRunning[mid]){ mtRunning[mid]=2; return; }
  mtRunning[mid]=1; const tried=new Set(), w=mtW(mid);
  try{ for(;;){
      const r=await SB.rpc('mt_get',{p_meeting:mid}); const m=r.data&&!r.error?mtMap(r.data):null; if(!m) break;
      const todo=m.partList.filter(p=>!p.audio_gone&&!tried.has(p.id)&&(p.status==='uploaded'||only===p.id)); only=null;
      if(!todo.length){ if(mtRunning[mid]===2){ mtRunning[mid]=1; continue; } break; }
      mtRunning[mid]=1; let stop=false;
      for(const p of todo){ tried.add(p.id); mtBusy.add(p.id); mtRefresh(mid);
        let d=await mtFn({meet:{id:mid,part:p.id}});
        for(let i=0;i<2&&!d.ok&&d.retry;i++){ await mtSleep(mtRun.wait); d=await mtFn({meet:{id:mid,part:p.id}}); }
        mtBusy.delete(p.id);
        if(!d.ok&&d.why!=='ai_down'){ w.err=d.message||'The text could not be written.'; stop=true; }   // a refusal (limit, switched off, old function): no point trying the next part
        await mtLoad(mid,true); mtRefresh(mid); if(stop) break; }
      if(stop) break; } }
  finally{ delete mtRunning[mid]; await loadMeetings(); mtRefresh(mid); }
}
mtRun.wait=20000;
async function mtWrite(mid){
  const w=mtW(mid); if(w.minutes) return; w.minutes=true; w.err=''; mtRefresh(mid);
  let d=await mtFn({meet:{id:mid,minutes:true}});
  for(let i=0;i<2&&!d.ok&&d.retry;i++){ await mtSleep(mtRun.wait); d=await mtFn({meet:{id:mid,minutes:true}}); }
  w.minutes=false;
  if(!d.ok){ w.err=d.message||'The minutes could not be written.'; return mtRefresh(mid); }
  mtEd=null; await Promise.all([loadMeetings(),mtLoad(mid,true)]); paintNav();
  if(ROUTE.name==='meeting'&&ROUTE.id===mid){ render(); const el=$('#mt-min'); if(el&&el.scrollIntoView) el.scrollIntoView({behavior:'smooth',block:'start'}); }
  toast('The minutes are written. Read and correct them, then confirm.','ok');
}
/* ---- minutes: the organiser's editor ---- */
const mtActNote=(a,m)=>{ if(a.user_id&&a.due_on) return a.due_on<DAY()?'<span style="color:var(--stop)">The due date is in the past.</span>':(a.user_id===ME.id?'Becomes a task for you':'Becomes a task for '+esc(user(a.user_id).name))+', due '+esc(dOn(a.due_on))+'.';
  return 'No task will be made: '+(a.user_id?'give a due date.':a.due_on?'choose a person from the meeting.':'choose a person from the meeting and a due date.')+' It stays in the minutes.'; };
function mtMinEditHTML(m){
  if(!mtEd||mtEd.id!==m.id) mtEd={id:m.id,dirty:false,summary:m.summary,decisions:m.decisions.slice(),actions:m.actions.map(a=>({text:a.text||'',user_id:a.user_id||'',name:a.name||'',due_on:a.due_on||''}))};
  const E=mtEd;
  return '<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:4px"><h3 style="margin:0;flex:1">Minutes — draft</h3><span class="tag t-hold">Not shared yet</span></div>'+
    '<p class="hint" style="margin:0 0 12px">'+(m.byAi?'Written by the AI from the recording. It can mishear names, numbers and dates — read it against what was said and correct it. ':'')+'The people present get the minutes, and the tasks are made, only when you press Confirm.</p>'+
    '<label for="mt-sum">Summary</label><textarea id="mt-sum" rows="5" maxlength="6000" placeholder="What the meeting was about and where it ended">'+esc(E.summary)+'</textarea>'+
    '<label style="margin-top:12px">Decisions</label><div id="mt-decs">'+E.decisions.map((d,i)=>'<div class="row" style="gap:6px;margin-bottom:6px"><input type="text" class="mt-dec" data-i="'+i+'" maxlength="600" value="'+esc(d)+'" style="flex:1"><button type="button" class="btn sm ghost" data-decrm="'+i+'" aria-label="Remove">✕</button></div>').join('')+'</div>'+
    '<button type="button" class="btn sm" id="mt-decadd">＋ Add a decision</button>'+
    '<label style="margin-top:14px">Action points</label><div id="mt-acts">'+E.actions.map((a,i)=>'<div class="mt-act" data-i="'+i+'" style="border:1px solid var(--line);border-radius:12px;padding:10px;margin-bottom:8px">'+
        '<div class="row" style="gap:6px"><input type="text" class="mt-atext" data-i="'+i+'" maxlength="500" placeholder="What has to be done" value="'+esc(a.text)+'" style="flex:1"><button type="button" class="btn sm ghost" data-actrm="'+i+'" aria-label="Remove">✕</button></div>'+
        '<div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><select class="mt-awho" data-i="'+i+'" style="flex:1;min-width:210px"><option value="">Nobody in SETU'+(a.name&&!a.user_id?' ('+esc(a.name)+')':'')+'</option>'+m.people.map(u=>'<option value="'+u+'" '+(a.user_id===u?'selected':'')+'>'+esc(user(u).name)+(u===ME.id?' (me)':'')+'</option>').join('')+'</select>'+
          '<input type="date" class="mt-adue" data-i="'+i+'" value="'+esc(a.due_on)+'" min="'+esc(DAY())+'" style="width:160px" title="Due date"></div>'+
        '<div class="hint mt-anote" style="margin-top:6px">'+mtActNote(a,m)+'</div></div>').join('')+'</div>'+
    '<button type="button" class="btn sm" id="mt-actadd">＋ Add an action point</button>'+
    '<div id="mt-err" class="hint" style="color:var(--stop);margin-top:10px"></div>'+
    '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" id="mt-save">Save draft</button><button class="btn primary" id="mt-confirm">Confirm and share</button></div>';
}
function mtMinSync(v){ const E=mtEd; if(!E||!$('#mt-sum',v)) return;
  E.summary=$('#mt-sum',v).value; $$('.mt-dec',v).forEach(i=>{ E.decisions[+i.dataset.i]=i.value; });
  $$('.mt-atext',v).forEach(i=>{ E.actions[+i.dataset.i].text=i.value; }); $$('.mt-adue',v).forEach(i=>{ E.actions[+i.dataset.i].due_on=i.value; });
  $$('.mt-awho',v).forEach(i=>{ const a=E.actions[+i.dataset.i]; a.user_id=i.value; if(i.value) a.name=user(i.value).name; }); }
function mtMinWire(v,m){
  const E=mtEd, id=m.id; if(!E||!$('#mt-sum',v)) return;
  const repaint=()=>{ const el=$('#mt-min'); if(el){ el.innerHTML=mtMinEditHTML(m); mtMinWire(el,m); } };
  $$('#mt-sum,.mt-dec,.mt-atext',v).forEach(i=>i.oninput=()=>{ E.dirty=true; mtMinSync(v); });
  $$('.mt-awho,.mt-adue',v).forEach(i=>i.onchange=()=>{ E.dirty=true; mtMinSync(v); const box=i.closest('.mt-act'); $('.mt-anote',box).innerHTML=mtActNote(E.actions[+i.dataset.i],m); });
  $$('[data-decrm]',v).forEach(b=>b.onclick=()=>{ mtMinSync(v); E.decisions.splice(+b.dataset.decrm,1); E.dirty=true; repaint(); });
  $$('[data-actrm]',v).forEach(b=>b.onclick=()=>{ mtMinSync(v); E.actions.splice(+b.dataset.actrm,1); E.dirty=true; repaint(); });
  $('#mt-decadd',v).onclick=()=>{ mtMinSync(v); E.decisions.push(''); E.dirty=true; repaint(); const L=$$('.mt-dec'); if(L.length) L[L.length-1].focus(); };
  $('#mt-actadd',v).onclick=()=>{ mtMinSync(v); E.actions.push({text:'',user_id:'',name:'',due_on:''}); E.dirty=true; repaint(); const L=$$('.mt-atext'); if(L.length) L[L.length-1].focus(); };
  const save=async()=>{ mtMinSync(v); await rpc('mt_minutes_save',{p_meeting:id,p_summary:E.summary,p_decisions:E.decisions.filter(d=>d.trim()),p_actions:E.actions.filter(a=>a.text.trim()).map(a=>({text:a.text,user_id:a.user_id||null,name:a.name||'',due_on:a.due_on||null})),p_ai:null}); mtEd=null; await mtLoad(id,true); };
  $('#mt-save',v).onclick=async()=>{ const err=$('#mt-err',v); err.textContent=''; try{ await save(); render(); toast('Draft saved.','ok'); }catch(e){ err.textContent=mtErrText(e); } };
  $('#mt-confirm',v).onclick=async()=>{ const err=$('#mt-err',v); err.textContent=''; mtMinSync(v);
    const acts=E.actions.filter(a=>a.text.trim()), tasks=acts.filter(a=>a.user_id&&a.due_on), past=tasks.find(a=>a.due_on<DAY());
    if(!E.summary.trim()&&!E.decisions.some(d=>d.trim())&&!acts.length){ err.textContent='The minutes are empty.'; return; }
    if(past){ err.textContent='The due date of “'+past.text.slice(0,60)+'” is in the past. Change it, or clear it.'; return; }
    const others=m.people.filter(u=>u!==ME.id).length;
    modal({title:'Confirm the minutes',body:'<ul id="mc-list" style="margin:0 0 10px 18px;padding:0;line-height:1.7"><li><b class="num">'+tasks.length+'</b> task'+(tasks.length===1?'':'s')+' will be made, given by you'+(acts.length>tasks.length?' ('+(acts.length-tasks.length)+' action point'+(acts.length-tasks.length===1?'':'s')+' without a person or date stay in the minutes only)':'')+'</li>'+
        '<li><b class="num">'+others+'</b> '+(others===1?'person':'people')+' present will be told and can read the minutes and the full text</li></ul><p class="hint" style="margin:0"><b>After this the minutes cannot be changed.</b></p>',
      footer:'<button class="btn" data-x>Go back</button><button class="btn primary" id="mc-yes">Confirm and share</button>',
      onOpen:(d,close)=>{ $('#mc-yes',d).onclick=async()=>{ $('#mc-yes',d).disabled=true;
        try{ await save(); const r=await rpc('mt_confirm',{p_meeting:id}); mtEd=null; await Promise.all([loadMeetings(),loadWTasks(),mtLoad(id,true)]); close(); render(); paintNav(); toast('Minutes confirmed.'+(r&&r.tasks?' '+r.tasks+' task'+(r.tasks===1?'':'s')+' made.':''),'ok'); }
        catch(e){ close(); await mtLoad(id,true); render(); const x=$('#mt-err'); if(x) x.textContent=mtErrText(e); else fail(e); } }; }});
  };
}
/* ---- minutes: read-only ---- */
function mtMinReadHTML(m){
  return '<h3 style="margin:0 0 8px">Minutes'+(m.status==='review'?' <span class="tag t-hold">Draft — not confirmed</span>':'')+'</h3>'+
    (m.summary?'<p style="margin:0 0 12px;white-space:pre-wrap;line-height:1.6">'+esc(m.summary)+'</p>':'')+
    (m.decisions.length?'<b>Decisions</b><ol style="margin:6px 0 12px 20px;padding:0;line-height:1.7">'+m.decisions.map(d=>'<li>'+esc(d)+'</li>').join('')+'</ol>':'')+
    (m.actions.length?'<b>Action points</b><div style="margin-top:6px" id="mt-actlist">'+m.actions.map(a=>'<div style="padding:9px 0;border-top:1px solid var(--line)"><div>'+esc(a.text)+'</div><div class="hint" style="margin-top:2px">'+
        (a.user_id?'<b data-person="'+esc(a.user_id)+'" style="cursor:pointer;color:var(--ink)">'+esc(user(a.user_id).name||a.name||'')+'</b>':a.name?esc(a.name):'Nobody named')+(a.due_on?' · by '+esc(dOn(a.due_on)):'')+
        (a.task_id&&wtFind(a.task_id)?' · <a href="#task/'+esc(a.task_id)+'" data-mttask="'+esc(a.task_id)+'">Open the task</a>':a.task_id?' · made into a task':'')+'</div></div>').join('')+'</div>':'')+
    (!m.summary&&!m.decisions.length&&!m.actions.length?'<p class="hint" style="margin:0">The minutes are empty.</p>':'');
}
function wireMeeting(v){
  const id=ROUTE.id, m=mtDet.id===id?mtDet.d:null;
  if($('#mt-back',v)) $('#mt-back',v).onclick=()=>go({name:'meetings'});
  if(!m) return;
  wirePersonLinks(v);
  $$('[data-mttask]',v).forEach(a=>a.onclick=e=>{ e.preventDefault(); go({name:'task',id:a.dataset.mttask}); });
  if($('#mt-edit',v)) $('#mt-edit',v).onclick=()=>{ if($('#mt-min',v)) mtMinSync(v); mtFormDialog(m); };
  if($('#mt-del',v)) $('#mt-del',v).onclick=()=>modal({title:'Delete this meeting?',body:'<p style="margin:0">The meeting, its audio, its text and the draft minutes will be deleted. Nothing has been shared with anyone yet.</p>',
    footer:'<button class="btn" data-x>Keep it</button><button class="btn" id="md-yes" style="'+GDEL_RED+'">Delete</button>',
    onOpen:(d,close)=>{ $('#md-yes',d).onclick=async()=>{ try{ if(REC.on&&REC.mid===id) recStop(); const r=await rpc('mt_delete',{p_meeting:id}); const paths=(r&&r.paths)||[]; if(paths.length){ try{ await SB.storage.from('documents').remove(paths); }catch(_){} }
        delete mtWork[id]; mtEd=null; await loadMeetings(); paintNav(); toast('Meeting deleted.','ok'); closeThen(close,()=>go({name:'meetings'})); }catch(e){ close(); fail(e); } }; }});
  if($('#mt-rec',v)) mtRecWire($('#mt-rec',v),m);
  if($('#mt-sum',v)) mtMinWire($('#mt-min',v),m);
}
/* ---- the recorder: lives outside the page, so moving around SETU does not stop it ---- */
const REC={on:false,paused:false,mid:null,ref:'',stream:null,mr:null,mime:'',secs:0,timer:null,wake:null};
let REC_PART_SECS=300;        // one audio part = 5 minutes
const recMime=()=>{ if(typeof MediaRecorder==='undefined') return null; return ['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'].find(t=>{ try{ return MediaRecorder.isTypeSupported(t); }catch(_){ return false; } })||''; };
function recPart(){     // a fresh recorder on the live microphone; what it hears becomes one audio part when it stops
  const mid=REC.mid, chunks=[], st={secs:0}; let mr;
  try{ mr=new MediaRecorder(REC.stream,REC.mime?{mimeType:REC.mime,audioBitsPerSecond:32000}:{audioBitsPerSecond:32000}); }catch(_){ mr=new MediaRecorder(REC.stream); }
  mr._st=st;
  mr.ondataavailable=e=>{ if(e.data&&e.data.size) chunks.push(e.data); };
  mr.onstop=()=>{ const type=(mr.mimeType||REC.mime||'audio/webm').split(';')[0]; const blob=new Blob(chunks,{type}); if(blob.size>600&&st.secs>=1) mtAddAudio(mid,blob,type,st.secs); };
  mr.start(); REC.mr=mr;
}
async function recStart(m){
  if(REC.on) return toast('A recording is already running.','');
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||recMime()===null) return modal({title:'This device cannot record here',body:'<p style="margin:0">Recording is not available in this browser or app. Record with the phone’s own recorder and use “Upload an audio file”.</p>',footer:'<button class="btn primary" data-x>OK</button>'});
  let stream;
  try{ stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}}); }
  catch(e){ return modal({title:'The microphone could not be opened',body:'<p style="margin-top:0">SETU needs the microphone to record the meeting. Allow the microphone for SETU in the phone or browser settings, then try again.</p><p class="hint" style="margin:0">If it still does not open inside the SETU app, record with the phone’s own recorder and use “Upload an audio file”. ('+esc((e&&e.name)||'')+')</p>',footer:'<button class="btn primary" data-x>OK</button>'}); }
  Object.assign(REC,{on:true,paused:false,mid:m.id,ref:m.ref,stream,mime:recMime(),secs:0});
  if(!$('#rec-css')){ const s=document.createElement('style'); s.id='rec-css'; s.textContent='@keyframes recblink{50%{opacity:.25}}'; document.head.appendChild(s); }
  try{ recPart(); }catch(e){ REC.on=false; try{ stream.getTracks().forEach(t=>t.stop()); }catch(_){} return fail(new Error('The recording could not start on this device. Use “Upload an audio file” instead.')); }
  REC.timer=setInterval(recTick,1000);
  recWake();
  stream.getAudioTracks().forEach(t=>{ t.onended=()=>{ if(REC.on) recStop('The microphone stopped. What was recorded so far is saved.'); }; });
  recPaint(); mtPaintRec();
}
async function recWake(){ try{ if(REC.on&&navigator.wakeLock&&document.visibilityState==='visible') REC.wake=await navigator.wakeLock.request('screen'); }catch(_){} }
function recTick(){
  if(!REC.on) return;
  if(!REC.paused){ REC.secs++; const st=REC.mr&&REC.mr._st; if(st){ st.secs++; if(st.secs>=REC_PART_SECS){ const old=REC.mr; try{ recPart(); old.stop(); }catch(_){ recStop('The recording stopped. What was recorded so far is saved.'); } } } }
  recPaint();
}
function recPause(){ if(!REC.on) return; try{ if(REC.paused){ REC.mr.resume(); REC.paused=false; } else { REC.mr.pause(); REC.paused=true; } }catch(_){} recPaint(); mtPaintRec(); }
function recStop(msg){
  if(!REC.on) return; REC.on=false; clearInterval(REC.timer);
  try{ REC.mr.stop(); }catch(_){} try{ REC.stream.getTracks().forEach(t=>t.stop()); }catch(_){} try{ if(REC.wake) REC.wake.release(); }catch(_){} REC.wake=null;
  recPaint(); if(msg) toast(msg,''); mtPaintRec();
}
function recPaint(){
  let p=$('#rec-pill');
  if(!REC.on){ if(p) p.remove(); return; }
  if(!p){ p=document.createElement('button'); p.id='rec-pill'; p.type='button'; p.title='Open the meeting being recorded';
    p.style.cssText='position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:96;background:var(--stop);color:#fff;border:0;border-radius:999px;padding:7px 14px;font-weight:700;font-size:13px;display:flex;gap:8px;align-items:center;box-shadow:0 6px 18px -6px rgba(0,0,0,.5);cursor:pointer;white-space:nowrap';
    if(window.innerWidth<=640) p.style.top='64px'; p.onclick=()=>go({name:'meeting',id:REC.mid}); document.body.appendChild(p); }
  p.innerHTML='<span style="width:9px;height:9px;border-radius:50%;background:#fff;'+(REC.paused?'opacity:.5':'animation:recblink 1.2s infinite')+'"></span>'+(REC.paused?'Paused ':'Recording ')+mtDur(REC.secs)+' · '+esc(REC.ref);
  const t=$('#mt-rectime'); if(t) t.textContent=mtDur(REC.secs);
}
document.addEventListener('visibilitychange',()=>{ if(REC.on&&document.visibilityState==='visible') recWake(); });
window.addEventListener('beforeunload',e=>{ if(REC.on||Object.keys(mtWork).some(k=>mtWork[k].up||mtWork[k].held.length)){ e.preventDefault(); e.returnValue=''; } });
/* ---- Org & profiles → Meetings (owner): who may record, how long audio is kept, AI use ---- */
function viewOrgMeet(){
  const o=DB.org||{}, on=DB.users.filter(u=>u.active&&u.canRecord&&!u.owner).sort((a,b)=>a.name.localeCompare(b.name));
  let html='<div class="card pad" style="margin-bottom:14px"><h3 style="margin:0 0 4px">Meeting settings</h3><p class="hint" style="margin:0 0 10px">A meeting’s audio is sent to Google Gemini to be turned into text. The audio is then deleted from SETU after the days set here; the text and the minutes stay.</p>'+
    '<div class="grid g2" style="gap:12px"><div><label for="om-days">Keep the audio for (days)</label><input id="om-days" type="number" min="1" max="30" value="'+esc(o.meet_audio_days||7)+'"></div>'+
    '<div><label for="om-daily">AI calls per person a day</label><input id="om-daily" type="number" min="10" max="2000" value="'+esc(o.meet_daily_ai||150)+'"><div class="hint">One call for every 5 minutes of audio, and one for the minutes.</div></div></div>'+
    '<div class="row" style="margin-top:12px;gap:10px;align-items:center"><button class="btn primary" id="om-save">Save</button><span id="om-err" class="hint" style="color:var(--stop)"></span></div></div>';
  html+='<div class="card" style="margin-bottom:14px"><div class="row" style="padding:12px 16px;gap:10px"><div style="flex:1"><b>Who can record meetings</b><div class="hint">You always can. Add or remove people here.</div></div><span class="tag t-prog">'+on.length+'</span></div>'+
    '<div style="padding:0 16px 12px"><div id="om-add"></div></div>'+
    (on.length?on.map(u=>'<div class="filerow" style="border-top:1px solid var(--line);border-radius:0;padding:10px 16px"><div style="min-width:0;flex:1"><b data-person="'+u.id+'" style="cursor:pointer">'+esc(u.name)+'</b><div class="hint">'+esc(u.role||'')+(u.dept?' · '+esc(u.dept):'')+'</div></div><button class="btn sm ghost" data-omoff="'+u.id+'">Remove</button></div>').join(''):'<p class="hint" style="padding:0 16px 14px;margin:0">Nobody else yet.</p>')+'</div>';
  html+='<div class="card"><div style="padding:12px 16px;border-bottom:1px solid var(--line)"><b>AI use for meetings</b><div class="hint">Calls made — today and in the last 30 days</div></div>'+
    (mtUse===null?'<p class="hint" style="padding:14px 16px;margin:0">Loading…</p>':!mtUse.length?'<p class="hint" style="padding:14px 16px;margin:0">No meeting has used the AI yet.</p>'
      :'<table class="cards"><thead><tr><th>Person</th><th>Today</th><th>Last 30 days</th></tr></thead><tbody>'+mtUse.map(x=>'<tr><td><b>'+esc(x.name)+'</b></td><td class="num">'+esc(x.today)+'</td><td class="num">'+esc(x.last30)+'</td></tr>').join('')+'</tbody></table>')+'</div>';
  return html;
}
function wireOrgMeet(v){
  if(!$('#om-save',v)) return;
  wirePersonLinks(v);
  $('#om-save',v).onclick=async()=>{ $('#om-err',v).textContent='';
    try{ await rpc('mt_settings_set',{p_days:parseInt($('#om-days',v).value,10)||0,p_daily:parseInt($('#om-daily',v).value,10)||0}); await load(['people']); render(); toast('Saved.','ok'); }
    catch(e){ $('#om-err',v).textContent=mtErrText(e); } };
  const set=async(id,on)=>{ try{ await rpc('mt_set_recorder',{p_user:id,p_on:on}); await load(['people']); render(); toast(user(id).name+(on?' can now record meetings.':' can no longer record meetings.'),'ok'); }catch(e){ fail(e); } };
  personPicker($('#om-add',v),{placeholder:'Search a name or employee ID to add',exclude:()=>DB.users.filter(u=>u.canRecord||u.owner).map(u=>u.id),onPick:id=>set(id,true)});
  $$('[data-omoff]',v).forEach(b=>b.onclick=()=>set(b.dataset.omoff,false));
  if(mtUse===null&&!mtUseBusy){ mtUseBusy=true; rpc('mt_usage_report',null,true).then(r=>{ mtUse=r||[]; mtUseBusy=false; if(ROUTE.name==='org'&&orgTab==='meet') render(); },()=>{ mtUse=[]; mtUseBusy=false; }); }
}
/* ---- Org & profiles → Chats (owner) ---- */
function viewOwnChats(){
  const C=ownChat;
  if(C.people==null){ if(!C.busy){ C.busy=true; rpc('ai_chat_people').then(r=>{ C.people=r||[]; C.busy=false; if(ROUTE.name==='org'&&orgTab==='chats') render(); },e=>{ C.people=[]; C.busy=false; fail(e); }); }
    return '<div class="card pad"><p class="hint" style="margin:0">Loading…</p></div>'; }
  let html='<div class="card" style="margin-bottom:14px"><div style="padding:12px 16px;border-bottom:1px solid var(--line)"><b>Ask SETU chats</b><div class="hint">Pick a person to read what they asked and what was answered.</div></div>'+
    (C.people.length?'<div style="padding:10px 16px;display:flex;gap:6px;flex-wrap:wrap">'+C.people.map(p=>'<button class="btn sm '+(C.uid===p.user_id?'primary':'')+'" data-ochat="'+esc(p.user_id)+'">'+esc(p.name)+' <span style="opacity:.75;font-weight:400">'+esc(p.questions)+'</span></button>').join('')+'</div>':'<p class="hint" style="padding:14px 16px;margin:0">Nobody has asked anything yet.</p>')+'</div>';
  if(C.uid){ html+='<div class="card pad" id="ochat-box"><div class="row" style="gap:10px;margin-bottom:10px"><b style="flex:1">'+esc(user(C.uid).name)+'</b>'+(C.msgs?'<span class="tag t-prog">'+C.msgs.filter(m=>m.role==='user').length+' questions</span>':'')+'</div>'+
      (C.msgs==null?'<p class="hint" style="margin:0">Loading…</p>':!C.msgs.length?'<p class="hint" style="margin:0">No chat.</p>'
        :'<div style="display:flex;flex-direction:column;gap:8px">'+C.msgs.map(m=>'<div class="ask-b '+(m.role==='user'?'me':'ai')+'" style="max-width:80%">'+askText(m.body)+'<div style="font-size:11px;opacity:.7;margin-top:3px">'+esc(fmtDT(ts(m.at)))+(m.hidden?' · before a “New chat”':'')+'</div></div>').join('')+'</div>')+'</div>'; }
  return html;
}
function wireOwnChats(v){
  $$('[data-ochat]',v).forEach(b=>b.onclick=async()=>{ const C=ownChat; C.uid=b.dataset.ochat; C.msgs=null; render();
    const r=await SB.from('ai_messages').select('*').eq('user_id',C.uid).order('id',{ascending:false}).limit(300); if(C.uid!==b.dataset.ochat) return;
    C.msgs=(r.data||[]).slice().reverse(); if(ROUTE.name==='org'&&orgTab==='chats') render(); });
}
/* ---- v152 (A5): tell a person when a newer SETU has been published (the app can stay open for days on a phone) ---- */
let verAt=0, verShown=false;
// v160: when a newer version is on the server, SETU stops and asks for one tap on Update, so nobody keeps working on old screens.
//   Checked when the app opens, whenever it comes back to the front, and every 5 minutes. Never in the middle of typing or recording.
async function verCheck(force){
  if(verShown||!ME||document.visibilityState!=='visible'||(force!==true&&Date.now()-verAt<5*60*1000)) return;
  if(force!==true&&typeof typingInView==='function'&&typingInView()) return;
  verAt=Date.now();
  try{ const r=await fetch('./sw.js?v='+Date.now(),{cache:'no-store'}); if(!r.ok) return;
    const m=(await r.text()).match(/setu-shell-v(\d+)/), cur=+APP_VER.slice(1); if(!m) return; const want=+m[1];
    if(want<=cur){ try{ sessionStorage.removeItem('setu-ver-try'); }catch(_){} return; }
    let tried=null; try{ tried=JSON.parse(sessionStorage.getItem('setu-ver-try')||'null'); }catch(_){}
    const stuck=!!(tried&&tried.v===want&&Date.now()-tried.at<10*60*1000);     // Update was just pressed for this version and the old files still came
    const doUpdate=async()=>{ if(REC.on) return toast('Stop the recording first, then update.','');
      try{ sessionStorage.setItem('setu-ver-try',JSON.stringify({v:want,at:Date.now()})); }catch(_){}
      try{ if(window.caches){ const ks=await caches.keys(); await Promise.all(ks.map(k=>caches.delete(k))); } }catch(_){}
      try{ if(navigator.serviceWorker){ const reg=await navigator.serviceWorker.getRegistration(); if(reg) await reg.update(); } }catch(_){}
      location.reload(); };
    verShown=true;
    if(REC.on){ const b=document.createElement('div'); b.id='ver-bar';
      b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:97;background:var(--ink);color:#fff;border-radius:999px;padding:8px 10px 8px 16px;display:flex;gap:10px;align-items:center;font-size:13.5px;box-shadow:0 8px 24px -8px rgba(0,0,0,.5);white-space:nowrap';
      b.innerHTML='<span>A new version of SETU is ready</span><button class="btn sm primary" id="ver-go">Update</button>'; document.body.appendChild(b); $('#ver-go',b).onclick=doUpdate; return; }
    const g=document.createElement('div'); g.id='ver-gate';
    g.style.cssText='position:fixed;inset:0;z-index:9999;background:var(--surface);display:flex;align-items:center;justify-content:center;padding:24px';
    g.innerHTML='<div style="max-width:380px;text-align:center"><div style="font-size:26px;font-weight:800;letter-spacing:.06em;color:var(--indigo)">SETU</div>'+
      '<h2 style="margin:18px 0 6px">SETU has been updated</h2><p class="hint" style="margin:0 0 18px">Tap Update to get the latest version (v'+want+'). It takes a few seconds. You are on '+esc(APP_VER)+'.</p>'+
      (stuck?'<p class="hint" id="ver-stuck" style="margin:0 0 14px;color:var(--hold)">The update has not reached this device yet. Try again in a few minutes.</p>':'')+
      '<button class="btn primary" id="ver-go" style="width:100%">Update</button>'+
      (stuck?'<button class="btn ghost" id="ver-later" style="width:100%;margin-top:8px">Continue for now</button>':'')+'</div>';
    document.body.appendChild(g);
    $('#ver-go',g).onclick=doUpdate;
    if($('#ver-later',g)) $('#ver-later',g).onclick=()=>{ g.remove(); verShown=false; verAt=Date.now(); };
  }catch(_){}
}
document.addEventListener('visibilitychange',()=>verCheck(true)); setInterval(verCheck,5*60*1000);
{ const vt=setInterval(()=>{ if(typeof ME!=='undefined'&&ME&&ME.id){ clearInterval(vt); verCheck(true); } },3000); }   // once, as soon as the person is signed in
/* ---- Org & profiles → Clean up (owner) ---- */
function viewOwnClean(){
  const K=ownClean, reqs=(DB.profReqs||[]);
  if(K.log==null&&!K.logBusy){ K.logBusy=true; SB.from('owner_delete_log').select('*').order('id',{ascending:false}).limit(60).then(r=>{ K.log=(r&&r.data)||[]; K.logBusy=false; if(ROUTE.name==='org'&&orgTab==='clean') render(); }); }
  let html='<div class="card pad" style="margin-bottom:14px"><h3 style="margin:0 0 4px">Tasks</h3><p class="hint" style="margin:0 0 10px">Every task in SETU is listed under My tasks → All tasks. Tick the ones to delete there.</p><button class="btn" id="oc-tasks">Open All tasks</button></div>';
  { const F=K.first;   // v153 (B2/B5): first passwords, upload limit
    html+='<div class="card pad" style="margin-bottom:14px" id="oc-first"><h3 style="margin:0 0 4px">First passwords</h3><p class="hint" style="margin:0 0 10px">Accounts that still have the password they were created with (or a temporary one from a reset). Until such a person chooses their own password they cannot set a PIN or sign anything. You can give all of them a fresh, different password and download the list to hand out.</p>'+
      '<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><button class="btn" id="oc-firstgo">'+(F&&F!=='busy'?'Count again':'Count them')+'</button>'+(F&&F!=='busy'&&F.count?'<button class="btn" id="oc-firstnew" style="'+GDEL_RED+'">Give '+F.count+' account'+(F.count===1?'':'s')+' a new password</button>':'')+'<span class="hint" id="oc-firsterr" style="color:var(--stop)"></span></div>';
    if(F==='busy') html+='<p class="hint" style="margin:10px 0 0">Counting…</p>';
    else if(F) html+='<p style="margin:10px 0 0"><b class="num">'+F.count+'</b> account'+(F.count===1?' is':'s are')+' still on a first or temporary password'+(F.count?' — <b class="num">'+F.never_signed_in+'</b> of them have never signed in.':'.')+'</p>'+
        (F.people&&F.people.length?'<details style="margin-top:8px"><summary class="hint" style="cursor:pointer">Show the names</summary><div style="max-height:260px;overflow:auto;margin-top:6px">'+F.people.map(x=>'<div style="padding:5px 0;border-top:1px solid var(--line)"><b data-person="'+esc(x.id)+'" style="cursor:pointer">'+esc(x.name)+'</b> <span class="hint">'+esc(x.emp_id)+(x.dept?' · '+esc(x.dept):'')+(x.last_login?'':' · never signed in')+'</span></div>').join('')+'</div></details>':'');
    html+='</div>';
    if(DB.org&&DB.org.upload_daily!=null) html+='<div class="card pad" style="margin-bottom:14px"><h3 style="margin:0 0 4px">Upload limit</h3><p class="hint" style="margin:0 0 10px">The most files one person can add in 24 hours (photos, PDFs, audio). Admins and you are not limited.</p>'+
      '<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><input id="oc-upl" type="number" min="50" max="20000" value="'+esc(DB.org.upload_daily)+'" style="width:130px"><button class="btn" id="oc-uplgo">Save</button><span class="hint" id="oc-uplerr" style="color:var(--stop)"></span></div></div>'; }
  { const N=K.names;   // v152 (A6): name checks
    html+='<div class="card pad" style="margin-bottom:14px" id="oc-names"><h3 style="margin:0 0 4px">Name checks</h3><p class="hint" style="margin:0 0 10px">Fixed flows find people by name. Two accounts with one name, or a name that starts like another, can send a step to the wrong account. Steps with nobody on them cannot move.</p>'+
      '<button class="btn" id="oc-namego">'+(N?'Check again':'Run the check')+'</button><span class="hint" id="oc-nameerr" style="color:var(--stop);margin-left:10px"></span>';
    if(N==='busy') html+='<p class="hint" style="margin:10px 0 0">Checking…</p>';
    else if(N){ const acc=p=>'<span class="tag '+(p.gate_only?'t-wait':'t-prog')+'" data-person="'+esc(p.id)+'" style="cursor:pointer;margin:2px 4px 2px 0">'+esc(p.emp_id||p.email||'account')+(p.gate_only?' · gate-pass only':'')+(p.last_login?'':' · never signed in')+'</span>';
      html+='<div style="margin-top:12px"><b>One name, two or more accounts</b> <span class="tag '+(N.same_name.length?'t-hold':'t-ok')+'">'+N.same_name.length+'</span>'+(N.same_name.length?N.same_name.slice(0,60).map(x=>'<div style="padding:8px 0;border-top:1px solid var(--line);margin-top:6px"><b>'+esc(x.name)+'</b><div style="margin-top:4px">'+x.people.map(acc).join('')+'</div></div>').join(''):'<div class="hint">None.</div>')+'</div>'+
        '<div style="margin-top:14px"><b>Names that start like another name</b> <span class="tag '+(N.look_alike.length?'t-hold':'t-ok')+'">'+N.look_alike.length+'</span>'+(N.look_alike.length?'<div class="hint" style="margin:4px 0">A flow step written for the short name goes to the short-name account; check that is the right person.</div>'+N.look_alike.slice(0,80).map(x=>'<div style="padding:6px 0;border-top:1px solid var(--line)"><b data-person="'+esc(x.short_id)+'" style="cursor:pointer">'+esc(x.short)+'</b> <span class="hint">and</span> <b data-person="'+esc(x.long_id)+'" style="cursor:pointer">'+esc(x.long)+'</b></div>').join(''):'<div class="hint">None.</div>')+'</div>'+
        '<div style="margin-top:14px"><b>Live flow steps with nobody on them</b> <span class="tag '+(N.empty_steps.length?'t-bad':'t-ok')+'">'+N.empty_steps.length+'</span>'+(N.empty_steps.length?N.empty_steps.slice(0,80).map(x=>'<div style="padding:6px 0;border-top:1px solid var(--line)"><a href="#flowdetail/'+esc(x.flow_id)+'" data-ocflow="'+esc(x.flow_id)+'">'+esc(x.title)+'</a> <span class="hint">· '+esc(x.ref)+' · '+esc(x.step)+'</span></div>').join('')+'<div class="hint" style="margin-top:6px">Open the file and use “Change approver” on that step.</div>':'<div class="hint">None.</div>')+'</div>'; }
    html+='</div>'; }
  html+='<div class="card" style="margin-bottom:14px"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line);gap:10px"><div style="flex:1"><b>Profile change requests</b><div class="hint">Removes the request only. A detail that was already changed stays as it is.</div></div><button class="btn sm" id="oc-reqgo" style="'+GDEL_RED+'" '+(K.sel.size?'':'disabled')+'>Remove '+(K.sel.size||'')+'</button></div>'+
    (reqs.length?'<table class="cards"><thead><tr><th style="width:34px"></th><th>Person</th><th>Detail</th><th>Status</th></tr></thead><tbody>'+reqs.map(q=>'<tr><td><input type="checkbox" class="oc-req" data-id="'+q.id+'" '+(K.sel.has(q.id)?'checked':'')+' style="width:18px;height:18px;accent-color:var(--stop)"></td><td><b>'+esc(user(q.userId).name)+'</b><div class="hint">'+esc(fmtD(q.createdAt))+'</div></td><td>'+esc(ME_FIELD[q.field]||q.field)+'<div class="hint">'+esc(q.oldValue||'—')+' → '+esc(q.newValue)+'</div></td><td class="hint">'+esc(q.status)+'</td></tr>').join('')+'</tbody></table>'
      :'<p class="hint" style="padding:14px 16px;margin:0">There are no change requests.</p>')+'</div>';
  html+='<div class="card pad" style="margin-bottom:14px"><h3 style="margin:0 0 4px">Ask SETU usage counts</h3><p class="hint" style="margin:0 0 10px">Resets the “questions asked” numbers. It also gives back today’s full limit.</p><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><div id="oc-usepick" style="flex:1;min-width:220px"></div><span id="oc-usesel" class="hint"></span><button class="btn" id="oc-useone" disabled>Reset this person</button><button class="btn" id="oc-useall" style="'+GDEL_RED+'">Reset everyone</button></div></div>';
  html+='<div class="card pad" style="margin-bottom:14px"><h3 style="margin:0 0 4px">Number register history</h3><p class="hint" style="margin:0 0 10px">Search a number or email, then tick the “earlier holder” lines to remove. Today’s holder cannot be removed here.</p>'+
    '<div class="row" style="gap:8px"><input id="oc-numq" type="text" placeholder="Mobile number or email (at least 4 characters)" value="'+esc(K.numQ)+'" style="flex:1;min-width:0" autocomplete="off"><button class="btn" id="oc-numgo">Search</button></div>'+
    (K.num?'<div style="margin-top:10px">'+(K.num.length?K.num.map(r=>'<div class="filerow"><input type="checkbox" class="oc-num" data-id="'+r.id+'" '+(r.to_at?'':'disabled')+' '+(K.numSel.has(String(r.id))?'checked':'')+' style="width:18px;height:18px;accent-color:var(--stop);flex:none"><div style="min-width:0;flex:1"><b class="num">'+esc(r.value)+'</b> — '+esc(r.holder_name)+'<div class="hint">'+(r.to_at?esc(fmtD(ts(r.from_at)))+' to '+esc(fmtD(ts(r.to_at))):'Today’s holder, since '+esc(fmtD(ts(r.from_at))))+'</div></div></div>').join('')+
        '<button class="btn sm" id="oc-numdel" style="margin-top:8px;'+GDEL_RED+'" '+(K.numSel.size?'':'disabled')+'>Remove '+(K.numSel.size||'')+' line'+(K.numSel.size===1?'':'s')+'</button>':'<p class="hint" style="margin:0">Nothing in the register matches.</p>')+'</div>':'')+'</div>';
  const W={tasks:'Tasks','profile change requests':'Profile change requests','Ask SETU usage counts':'Ask SETU usage counts','number register history':'Number register history'};
  html+='<div class="card"><div style="padding:12px 16px;border-bottom:1px solid var(--line)"><b>Delete log</b><div class="hint">Only you can see this.</div></div>'+
    (K.log==null?'<p class="hint" style="padding:14px 16px;margin:0">Loading…</p>':!K.log.length?'<p class="hint" style="padding:14px 16px;margin:0">Nothing has been deleted yet.</p>'
      :'<table class="cards"><thead><tr><th>When</th><th>What</th><th>How many</th></tr></thead><tbody>'+K.log.map(x=>'<tr><td class="hint meta">'+esc(fmtDT(ts(x.at)))+'</td><td>'+esc(W[x.what]||x.what)+(x.detail?'<div class="hint" style="word-break:break-word">'+esc(String(x.detail).slice(0,200))+'</div>':'')+'</td><td class="hint num">'+esc(Object.keys(x.counts||{}).filter(k=>x.counts[k]).map(k=>x.counts[k]+' '+k).join(' · ')||'—')+'</td></tr>').join('')+'</tbody></table>')+'</div>';
  return html;
}
function wireOwnClean(v){
  if($('#oc-firstgo',v)){ const K=ownClean, why=e=>(e&&e.code==='PGRST202')?'Run the latest database file first.':(e.message||'').replace(/^.*?: /,'');
    $('#oc-firstgo',v).onclick=async()=>{ K.first='busy'; render(); try{ K.first=await rpc('owner_first_passwords'); render(); }catch(e){ K.first=null; render(); const x=$('#oc-firsterr'); if(x) x.textContent=why(e); } };
    wirePersonLinks($('#oc-first',v));
    if($('#oc-firstnew',v)) $('#oc-firstnew',v).onclick=()=>modal({title:'Give new passwords',
      body:'<p style="margin-top:0">Every account still on a first or temporary password gets a <b>new, different password</b>. The old shared password stops working at once, and anyone signed in on those accounts is signed out.</p><p class="hint" style="margin:0">An Excel list (name, employee ID, new password) is downloaded <b>once</b>. SETU does not keep it — store it safely and hand each person their own line. They will be asked to choose their own password at first sign-in.</p>',
      footer:'<button class="btn" data-x>Cancel</button><button class="btn" id="fp-yes" style="'+GDEL_RED+'">Continue</button>',
      onOpen:(m,close)=>{ $('#fp-yes',m).onclick=()=>{ close(); setTimeout(()=>confirmPin('give new passwords',async pin=>{
        const r=await rpc('owner_reset_first_passwords',{p_pin:pin}); const L=(r&&r.list)||[];
        if(L.length){ const rows=[['Name','Employee ID','Department','Sign in with','New password']].concat(L.map(x=>[x.name,x.employee_id,x.department,x.sign_in_with,x.new_password]));
          const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(rows),'New passwords'); XLSX.writeFile(wb,'SETU-new-passwords-'+DAY()+'.xlsx'); }
        K.first=null; K.log=null; render(); toast(L.length?L.length+' account'+(L.length===1?'':'s')+' given a new password. The list is downloaded.':'No account needed a new password.','ok');
      }),0); }; }}); }
  if($('#oc-uplgo',v)) $('#oc-uplgo',v).onclick=async()=>{ $('#oc-uplerr',v).textContent=''; try{ await rpc('upload_limit_set',{p_daily:parseInt($('#oc-upl',v).value,10)||0}); await load(['people']); render(); toast('Saved.','ok'); }catch(e){ $('#oc-uplerr',v).textContent=(e.message||'').replace(/^.*?: /,''); } };
  if($('#oc-namego',v)){ $('#oc-namego',v).onclick=async()=>{ const K=ownClean; K.names='busy'; render();
      try{ K.names=await rpc('owner_name_checks'); }catch(e){ K.names=null; render(); const x=$('#oc-nameerr'); if(x) x.textContent=(e&&e.code==='PGRST202')?'Run the latest database file first.':(e.message||'').replace(/^.*?: /,''); return; }
      if(ROUTE.name==='org'&&orgTab==='clean') render(); };
    wirePersonLinks($('#oc-names',v)); $$('[data-ocflow]',v).forEach(a=>a.onclick=e=>{ e.preventDefault(); go({name:'flowdetail',id:a.dataset.ocflow}); }); }
  if(!$('#oc-tasks',v)) return;
  const K=ownClean, done=async(msg,part)=>{ K.log=null; if(part) await load([part]); render(); paintNav(); toast(msg,'ok'); };
  $('#oc-tasks',v).onclick=()=>{ wtTab='all'; DB.wtAll=null; wtDelSel.clear(); go({name:'tasks'}); };
  $$('.oc-req',v).forEach(c=>c.onchange=()=>{ if(c.checked) K.sel.add(c.dataset.id); else K.sel.delete(c.dataset.id); render(); });
  $('#oc-reqgo',v).onclick=()=>{ const ids=[...K.sel]; if(!ids.length) return; confirmPin('remove '+ids.length+' change request'+(ids.length===1?'':'s'),async pin=>{ const n=await rpc('owner_cleanup_change_requests',{p_ids:ids,p_pin:pin}); K.sel.clear(); await done(n+' request'+(n===1?'':'s')+' removed.','people'); }); };
  let who=null;
  personPicker($('#oc-usepick',v),{placeholder:'Search a person to reset only theirs',onPick:id=>{ who=id; $('#oc-usesel',v).textContent=user(id).name; $('#oc-useone',v).disabled=false; }});
  $('#oc-useone',v).onclick=()=>{ if(!who) return; confirmPin('reset the Ask SETU count of '+user(who).name,async pin=>{ await rpc('owner_cleanup_ai_usage',{p_user:who,p_pin:pin}); aiUse=null; await done('Reset for '+user(who).name+'.'); }); };
  $('#oc-useall',v).onclick=()=>confirmPin('reset the Ask SETU counts of everyone',async pin=>{ await rpc('owner_cleanup_ai_usage',{p_user:null,p_pin:pin}); aiUse=null; await done('Usage counts reset for everyone.'); });
  const search=async()=>{ K.numQ=$('#oc-numq',v).value; K.numSel.clear(); if(K.numQ.trim().length<4){ K.num=null; toast('Type at least 4 characters.','bad'); return; } try{ K.num=await rpc('owner_number_history',{p_q:K.numQ})||[]; }catch(e){ K.num=[]; fail(e); } render(); };
  $('#oc-numgo',v).onclick=search; $('#oc-numq',v).onkeydown=e=>{ if(e.key==='Enter') search(); };
  $$('.oc-num',v).forEach(c=>c.onchange=()=>{ if(c.checked) K.numSel.add(c.dataset.id); else K.numSel.delete(c.dataset.id); render(); });
  if($('#oc-numdel',v)) $('#oc-numdel',v).onclick=()=>{ const ids=[...K.numSel].map(Number); if(!ids.length) return; confirmPin('remove '+ids.length+' line'+(ids.length===1?'':'s')+' of register history',async pin=>{ const n=await rpc('owner_cleanup_number_history',{p_ids:ids,p_pin:pin}); K.numSel.clear(); try{ K.num=await rpc('owner_number_history',{p_q:K.numQ})||[]; }catch(_){ K.num=null; } await done(n+' line'+(n===1?'':'s')+' removed.'); }); };
}
/* ============================================================
   People & masters
   ============================================================ */
function profileDialog(){
  modal({title:'Complete your directory entry',body:'<p style="margin-top:0">Department decides where a request hands over from one team to the next, so it has to come from the official list.</p>'+
      '<div class="grid g2" style="gap:13px;margin-top:16px"><div><label for="q-r">Designation</label><input id="q-r" type="text" list="dl-role" value="'+esc(ME.role||'')+'"></div><div><label for="q-d">Department</label><select id="q-d">'+deptOptions(ME.dept)+'</select></div></div>'+lists()+
      '<div style="margin-top:13px"><label for="q-m">Reports to</label><select id="q-m">'+mgrOptions(ME.managerId,ME.id)+'</select><div class="hint">Your manager confirms this before they can assign you work.</div></div><div id="q-e" style="color:var(--stop);font-size:13px;margin-top:10px"></div>',
    footer:'<button class="btn" data-x>Later</button><button class="btn primary" id="q-g">Save and continue</button>',
    onOpen:(v,c)=>{$('#q-g',v).onclick=async()=>{const r=$('#q-r',v).value.trim(),d=$('#q-d',v).value,m=$('#q-m',v).value||null;
      if(r.length<2) return $('#q-e',v).textContent='Enter your designation.'; if(!d&&!ME.admin) return $('#q-e',v).textContent='Choose your department.';
      try{ await rpc('update_my_profile',{p_role:r,p_dept:d,p_manager:m}); await load(); c(); $('#me-role').textContent=ME.role; render(); paintNav(); toast('Directory entry updated.','ok'); if(!pinOK(ME))setTimeout(pinDialog,350) }
      catch(e){ $('#q-e',v).textContent=(e.message||'').replace(/^.*?: /,'') }}}});
}
let peopleQ='';
// Admin: map a flow/blueprint name to the right person, system-wide (migration 77).
async function renderNameMap(c){
  if(!(ME.admin||ME.owner)){ c.innerHTML=''; return; }
  let maps=[], stuck=[];
  try{
    const m=await SB.from('flow_actor_map').select('*').order('set_at',{ascending:false});
    if(m.error) throw m.error; maps=m.data||[];
    stuck=(await rpc('flow_unmapped_names',{}))||[];
  }catch(e){ c.innerHTML='<p class="hint" style="color:var(--stop)">Could not load corrections: '+esc((e&&e.message)||'')+'</p>'; return; }
  const opts='<option value="">— choose the real person —</option>'+DB.users.filter(u=>u.active).slice().sort((a,b)=>a.name.localeCompare(b.name))
    .map(u=>'<option value="'+u.id+'">'+esc(u.name)+(u.empId?' ('+esc(u.empId)+')':'')+(u.dept?' — '+esc(u.dept):'')+'</option>').join('');
  const stuckHtml=stuck.length
    ? '<div class="hint" style="margin-bottom:10px">Names in live flows with <b>no approver</b> — tap one to fill it in below: '+stuck.map(x=>'<button class="btn ghost sm nm-stuck" data-nm="'+esc(x.nm)+'" style="margin:3px 2px">'+esc(x.nm)+' · '+x.stuck_flows+' file'+(x.stuck_flows===1?'':'s')+'</button>').join(' ')+'</div>'
    : '<div class="hint" style="margin-bottom:10px;color:var(--seal)">✓ No live flow is stuck on an unmatched name.</div>';
  const rows=maps.length
    ? '<table class="cards"><thead><tr><th>Flow name</th><th>Maps to</th><th>Note</th><th></th></tr></thead><tbody>'+maps.map(m=>{const u=user(m.user_id);
        return '<tr><td><b>'+esc(m.src_name)+'</b></td><td>'+esc(u&&u.id?u.name:'(account removed)')+'</td><td class="hint meta">'+esc(m.note||'')+'</td><td style="text-align:right"><button class="btn sm nm-del" data-src="'+esc(m.src_name)+'" style="color:var(--stop)">Remove</button></td></tr>'}).join('')+'</tbody></table>'
    : '<p class="hint">No corrections set yet.</p>';
  c.innerHTML=stuckHtml+
    '<div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-end;margin:4px 0 12px">'+
      '<div style="flex:1;min-width:180px"><label for="nm-src">Name as it appears in the flow</label><input id="nm-src" type="text" placeholder="e.g. Pawnit Batra" autocomplete="off"></div>'+
      '<div style="flex:1;min-width:210px"><label for="nm-u">Real person</label><select id="nm-u">'+opts+'</select></div>'+
      '<button class="btn primary" id="nm-go">Apply to all flows</button></div>'+
    '<div id="nm-err" class="hint" style="color:var(--stop);margin-bottom:12px"></div>'+rows;
  $$('.nm-stuck',c).forEach(b=>b.onclick=()=>{ $('#nm-src',c).value=b.dataset.nm; const sel=$('#nm-u',c); sel.focus(); $('#nm-err',c).textContent=''; });
  $('#nm-go',c).onclick=async()=>{ const src=($('#nm-src',c).value||'').trim(), uid=$('#nm-u',c).value;
    if(!src) return $('#nm-err',c).textContent='Enter the name as it appears in the flow.';
    if(!uid) return $('#nm-err',c).textContent='Choose the real person.';
    $('#nm-go',c).disabled=true; $('#nm-err',c).textContent='';
    try{ const n=await rpc('admin_map_actor',{p_src:src,p_user:uid}); await load(['flows','notif']);
      toast('Saved for the whole system. '+(n?('Corrected '+n+' live step'+(n===1?'':'s')+' — open the file to see the new approver.'):'No file currently needed fixing.'),'ok');
      renderNameMap(c); }
    catch(e){ $('#nm-go',c).disabled=false; $('#nm-err',c).textContent=(e&&e.message)||'Could not save.'; } };
  $$('.nm-del',c).forEach(b=>b.onclick=()=>modal({title:'Remove this correction?',
    body:'<p style="margin-top:0">New flows will go back to matching “<b>'+esc(b.dataset.src)+'</b>” by name. Files already corrected keep the approver they have now.</p>',
    footer:'<button class="btn" data-x>Keep it</button><button class="btn primary" id="nmd-go">Remove</button>',
    onOpen:(mv,cl)=>{ $('#nmd-go',mv).onclick=async()=>{ try{ await rpc('admin_unmap_actor',{p_src:b.dataset.src}); cl(); toast('Correction removed.','ok'); renderNameMap(c); }catch(e){ fail(e); } }; }}));
}
function viewPeople(){
  const typed={}; DB.requests.forEach(r=>{const n=r.f.siteName; if(n&&!byName.has(String(n).toLowerCase())) typed[n]=1}); const unlisted=Object.keys(typed);
  const stuck=DB.requests.filter(r=>r.status==='In Progress'&&r.chain[r.current]);
  const pq=peopleQ.trim().toLowerCase();
  const ulist=DB.users.filter(u=>!pq||((u.name+' '+(u.email||'')+' '+(u.empId||'')+' '+(u.role||'')+' '+(u.dept||'')).toLowerCase().includes(pq)));
  return '<div class="card pad" style="margin-bottom:16px"><div class="row" style="flex-wrap:wrap"><div><h3>'+DB.users.filter(u=>u.active).length+' people can be added to a chain</h3><p class="hint" style="margin-top:4px">Anyone registered shows up when a requester searches for approvers. Create accounts here, or let people register themselves from the sign-in screen and set their access afterwards.</p></div>'+
    '<div class="row hdr-actions" style="margin-left:auto;gap:8px">'+(CAN_CREATE()?'<button class="btn primary" id="p-new">Create an account</button>':'')+((ME.admin||ME.owner)?'<button class="btn" id="p-xls">Download emails (Excel)</button>':'')+(CAN_MANAGE()?'<button class="btn" id="p-resync" title="Re-resolve approvers on live flows after renaming an account">Re-sync flow approvers</button>':'')+((ME.owner||ME.admin)?'<button class="btn" id="p-unstick" title="Re-activate the live step on any flow that is In Progress but shows no open step">Repair stuck flows</button>':'')+'<button class="btn" id="p-pw">Change password</button><button class="btn" id="p-me">My directory entry</button></div></div></div>'+
   '<div class="card"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line);gap:10px;flex-wrap:wrap"><input id="p-search" type="text" placeholder="Search name, email, designation or department" value="'+esc(peopleQ)+'" style="flex:1;min-width:220px">'+(pq?'<span class="tag t-prog" style="align-self:center">'+ulist.length+' of '+DB.users.length+'</span><button class="btn ghost sm" id="p-search-clear">Clear</button>':'')+'</div>'+
   '<table class="cards people"><thead><tr><th>Name</th><th>Employee ID</th><th>Designation</th><th>Department</th><th>Reports to</th><th>Access</th><th>PIN</th><th></th></tr></thead><tbody>'+
   ulist.map(u=>{const mgr=u.managerId?user(u.managerId):null, badges=(u.owner?'<span class="tag" style="background:#1A1338;color:#fff;border-color:#1A1338">Super admin</span> ':'')+(u.admin&&!u.owner?'<span class="tag t-prog">Admin</span> ':'')+(!u.admin&&!u.owner&&(u.canCreateUsers||u.canManageUsers)?'<span class="tag t-prog">Sub-admin</span> ':'')+((u.unit&&u.unit!=='ALDS')?'<span class="tag t-hold">'+esc(u.unit)+'</span> ':'')+(u.manager?'<span class="tag t-ok">Manager</span> ':'')+(u.seeAll&&!u.admin?'<span class="tag t-wait">Sees all</span>':'');
     return '<tr'+(u.active?'':' style="opacity:.55"')+'><td><div class="row" style="gap:10px"><div class="av sm">'+inits(u.name)+'</div><div><b>'+esc(u.name)+'</b>'+(u.id===ME.id?' <span class="hint">(you)</span>':'')+(u.active?'':' <span class="tag t-bad">off</span>')+'<div class="hint">'+esc(u.email)+'</div></div></div></td><td class="meta num">'+esc(u.empId||'—')+'</td><td class="meta">'+esc(u.role||'')+'</td>'+
     '<td class="hint meta">'+esc(u.dept||(u.admin?'no department':''))+'</td><td class="hint meta">'+(mgr?'reports to '+esc(mgr.name)+(u.managerConfirmed?'':' <span class="tag t-hold">unconfirmed</span>'):'')+'</td><td class="meta">'+(badges||'')+'</td><td class="meta">'+(pinOK(u)?'<span class="tag t-ok">PIN set</span>':'<span class="tag t-wait">No PIN today</span>')+'</td>'+
     '<td class="acts" style="text-align:right;white-space:nowrap">'+(canEditUser(u)?'<button class="btn sm" data-ed="'+u.id+'">Edit</button>':(u.owner?'<span class="hint">only the owner</span>':''))+
     (ME.owner&&!u.owner?' <button class="btn sm" data-rmu="'+u.id+'" style="color:var(--stop)">Remove</button>':'')+'</td></tr>'}).join('')+
   (ulist.length?'':'<tr><td colspan="8"><div class="empty" style="padding:22px 8px"><h3>No one matches</h3><p class="hint">No person matches “'+esc(peopleQ)+'”.</p></div></td></tr>')+'</tbody></table></div>'+
   (ME.admin?'<div class="card pad" style="margin-top:16px"><h3>Departments</h3><p class="hint" style="margin-top:5px">A request shows a handover whenever it crosses from one of these to another, so keep the list tight.</p><div class="row" style="flex-wrap:wrap;gap:7px;margin-top:12px">'+
     DB.departments.map(d=>'<span class="tag t-wait">'+esc(d)+' <button class="btn ghost sm" data-dd="'+esc(d)+'" style="padding:0 4px" title="Remove">×</button></span>').join('')+'</div><div class="row" style="gap:8px;margin-top:14px"><input id="dp-new" type="text" placeholder="Add a department" style="max-width:280px"><button class="btn sm" id="dp-add">Add</button></div></div>':'')+
   (ME.admin?'<div class="card pad" style="margin-top:16px"><h3>Requests stuck on an absent approver</h3><p class="hint" style="margin-top:5px">Only an admin can move a request off someone who is unavailable. The original assignment stays in the trail.</p>'+
     (stuck.length?'<div style="margin-top:12px">'+stuck.map(r=>'<div class="filerow"><div style="min-width:0;flex:1"><b>'+esc(docTitle(r))+'</b><div class="hint">'+esc(r.ref)+' · with '+esc(user(r.chain[r.current].userId).name)+' for '+daysBetween(r.chain[r.current].actedAt||r.createdAt,Date.now())+' days</div></div><button class="btn sm" data-re="'+r.id+'">Reassign</button></div>').join('')+'</div>':'<p class="hint" style="margin-top:10px">Nothing is currently in progress.</p>')+'</div>':'')+
   ((ME.admin||ME.owner)?'<div class="card pad" style="margin-top:16px"><h3>Approver name corrections</h3>'+
     '<p class="hint" style="margin-top:5px">When a name used in the fixed PO / WO / CNG flows does not match a real account, that step gets <b>no approver</b> and the file stops. Map the flow name to the right person here — it applies to <b>every</b> flow, the ones running now and all new ones, until you change it again. (Different from “Change approver” on a single flow, which only fixes that one file.)</p>'+
     '<div id="p-namemap" style="margin-top:12px"><p class="hint">Loading…</p></div></div>':'')+
   (ME.admin?'<div class="card pad" style="margin-top:16px"><h3>Bulk set “Reports to”</h3><p class="hint" style="margin-top:5px">Upload a sheet with two columns — the <b>person</b> and their <b>manager</b> — each by employee code or name. Headers like “Employee”/“Name” and “Manager”/“Reports to” are detected automatically. This is what makes hierarchy-ordered tagging and teams work.</p><div id="p-mgrupload" style="margin-top:12px"></div><div id="p-mgrres" style="margin-top:10px"></div></div>':'')+
   (ME.admin?'<div class="card pad" style="margin-top:16px"><h3>Data departments (ALDS / CNG…)</h3><p class="hint" style="margin-top:5px">These decide what data each person sees. A person only sees their own department’s indents and PO/WO flows (gate pass stays open to everyone). Set a person’s department in their <b>Edit</b>, or in bulk below. ALDS is the default.</p><div class="row" style="flex-wrap:wrap;gap:7px;margin-top:12px">'+WALL_DEPTS().map(d=>'<span class="tag '+(d==='ALDS'?'t-wait':'t-hold')+'">'+esc(d)+'</span>').join('')+'</div><div class="row" style="gap:8px;margin-top:14px"><input id="un-new" type="text" placeholder="New department name" style="max-width:280px"><button class="btn sm" id="un-add">Create department</button></div></div>':'')+
   (ME.admin?'<div class="card pad" style="margin-top:16px"><h3>Bulk set department</h3><p class="hint" style="margin-top:5px">Move many people into a department at once. Paste their <b>emails</b> or <b>employee IDs</b> (or names), one per line — email or ID is safest when names repeat. Pick the department and apply.</p><div class="row" style="gap:8px;margin-top:12px;align-items:center;flex-wrap:wrap"><label style="margin:0;font-weight:600">Department</label><select id="bd-dept" style="max-width:220px">'+WALL_DEPTS().map(d=>'<option '+(d==='CNG'?'selected':'')+'>'+esc(d)+'</option>').join('')+'</select><button class="btn primary sm" id="bd-go">Set department</button></div><textarea id="bd-list" rows="5" placeholder="one email / employee ID / name per line" style="margin-top:10px;width:100%"></textarea><div id="bd-res" style="margin-top:8px"></div></div>':'')+
   '<div class="grid g2" style="margin-top:16px;align-items:start"><div class="card pad"><h3>Station master</h3><p class="hint" style="margin-top:5px">'+STATIONS.length+' stations loaded.'+(ME.admin?' Upload a replacement to refresh the list — the columns must stay ERP Code, Station Name, State.':'')+'</p>'+(ME.admin?'<div id="p-mast" style="margin-top:12px"></div>':'')+'</div>'+
   '<div class="card pad"><h3>Typed, not in the master</h3>'+(unlisted.length?'<p class="hint" style="margin-top:5px">Typed by requesters and not found in the station master. Worth adding.</p><ul style="margin:10px 0 0;padding-left:18px">'+unlisted.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>':'<p class="hint" style="margin-top:5px">Nothing so far — every site used has matched the master.</p>')+
     '<div class="sep"></div><h3>Project names</h3><p class="hint" style="margin-top:5px">'+DB.projects.map(esc).join(', ')+'</p></div></div>'+
   (ME.owner?'<div class="card pad" style="margin-top:16px;border-color:var(--stop)"><h3>Owner controls — testing and the go-live reset</h3>'+
     '<p class="hint" style="margin-top:5px">Only the system owner sees this. Deleting is the one exception to the permanent record and every use is logged where nobody, including you, can remove it. Use it to clear test data; once real requests exist, leave it alone.</p>'+
     '<div class="row" style="gap:9px;margin-top:12px;flex-wrap:wrap"><button class="btn bad sm" id="p-purge-all">Reset data — choose what to delete</button>'+
     '<span class="hint">Single requests are deleted from the request itself. Test accounts have a Remove button in the table above.</span></div></div>':'')+
   '<div class="card pad" style="margin-top:16px"><h3>The record is permanent</h3><p class="hint" style="margin-top:5px">Requests, approvals, conditions and the audit trail cannot be deleted or edited once recorded'+(ME.owner?', except by the system owner through the controls above, and those deletions are themselves recorded permanently':' — the database has no way to do it')+'. Corrections are added as new entries so the original stays visible.</p></div>';
}
/* Owner/admin: download the whole directory (names + emails + access) as Excel */
function accessLabel(u){
  const t=[]; if(u.owner)t.push('Owner'); if(u.admin)t.push('Admin');
  if(!u.admin&&!u.owner&&(u.canCreateUsers||u.canManageUsers)){const pr=[]; if(u.canCreateUsers)pr.push('create'); if(u.canManageUsers)pr.push('manage'); t.push('Sub-admin ('+pr.join('/')+')');}
  if(u.manager)t.push('Manager');
  if(u.seeAll)t.push('Sees all'); if(u.gateman)t.push('Gateman'); if(u.hrHead)t.push('HR Head'); if(u.gateOnly)t.push('Gate only'); if(u.canReq===false)t.push('No requisition'); if(u.reqAccounts)t.push('Requisition accounts');
  if(u.assistsId){const pr=DB.users.find(x=>x.id===u.assistsId); t.push('Assistant to '+(pr?pr.name:'—'));}
  return t.join(', ')||'User';
}
function exportUsersXlsx(){
  if(!(ME.admin||ME.owner)) return;
  const rows=DB.users.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(u=>({
    Name:u.name, 'Employee ID':u.empId||'', Email:u.email||'', Designation:u.role||'', Department:u.dept||'',
    'Reports to':u.managerId?(user(u.managerId).name||''):'', Access:accessLabel(u),
    Status:u.active?'Active':'Inactive', 'PIN today':pinOK(u)?'Set':'Not set'
  }));
  if(!window.XLSX){ toast('Spreadsheet engine still loading — try again in a moment.','bad'); return; }
  const ws=XLSX.utils.json_to_sheet(rows);
  ws['!cols']=[{wch:24},{wch:34},{wch:18},{wch:16},{wch:20},{wch:26},{wch:10},{wch:10}];
  const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Users');
  XLSX.writeFile(wb,'setu-users-'+new Date().toISOString().slice(0,10)+'.xlsx');
  toast(rows.length+' users downloaded.','ok');
}
function wirePeople(v){
  $('#p-me',v).onclick=()=>{ if(DB.orgReady) go({name:'me'}); else profileDialog(); };
  if($('#p-search',v)) $('#p-search',v).oninput=()=>{peopleQ=$('#p-search',v).value; const p=$('#p-search',v).selectionStart; render();
    const n=$('#p-search'); if(n){n.focus();n.setSelectionRange(p,p)}};
  if($('#p-search-clear',v)) $('#p-search-clear',v).onclick=()=>{peopleQ='';render()};
  if($('#p-new',v)) $('#p-new',v).onclick=createUserDialog;
  if($('#p-xls',v)) $('#p-xls',v).onclick=exportUsersXlsx;
  if($('#p-resync',v)) $('#p-resync',v).onclick=()=>modal({title:'Re-sync flow approvers',
    body:'<p style="margin-top:0">This re-checks every <b>live ALDS and CNG flow</b> and fills in any approval step that currently has no approver, matching the fixed hierarchy against the current directory.</p>'+
      '<p class="hint">Use it after renaming an account to match the hierarchy (e.g. “prachikhara” → “Prachi Khara”). It only adds missing approvers — it never changes steps already resolved.</p>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="rs-go">Re-sync now</button>',
    onOpen:(mv,cl)=>{$('#rs-go',mv).onclick=async()=>{$('#rs-go',mv).disabled=true;
      try{ const n=await rpc('flow_resync_actors',{}); cl(); await load(); toast(n?('Added approvers to '+n+' step'+(n===1?'':'s')+'. Refresh the flow to see them.'):'Nothing to fix — every live flow already has its approvers.','ok'); render(); }
      catch(e){ $('#rs-go',mv).disabled=false; fail(e); } }; }});
  if($('#p-unstick',v)) $('#p-unstick',v).onclick=()=>modal({title:'Repair stuck flows',
    body:'<p style="margin-top:0">Occasionally an older flow is left <b>In Progress</b> with no open step — the file shows “Nothing to do / no open step” for everyone and cannot move. This re-activates the correct live step on every such flow at once (and fills its approver). It does nothing to flows that are working normally.</p>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="us-go">Repair now</button>',
    onOpen:(mv,cl)=>{$('#us-go',mv).onclick=async()=>{$('#us-go',mv).disabled=true;
      try{ const rows=await rpc('flow_unstick',{}); cl(); await load(); const n=(rows||[]).length;
        toast(n?('Repaired '+n+' flow'+(n===1?'':'s')+'. Open them to see the live step.'):'Nothing to repair — every flow already has its live step.','ok'); render(); }
      catch(e){ $('#us-go',mv).disabled=false; fail(e); } }; }});
  if($('#p-namemap',v)) renderNameMap($('#p-namemap',v));
  if($('#p-purge-all',v)) $('#p-purge-all',v).onclick=purgeAllDialog;
  $$('[data-rmu]',v).forEach(b=>b.onclick=()=>purgeUserDialog(user(b.dataset.rmu)));
  $('#p-pw',v).onclick=()=>newPasswordDialog({title:'Change your password',cancellable:true});
  $$('[data-ed]',v).forEach(b=>b.onclick=()=>{const u=user(b.dataset.ed);
    modal({title:'Edit '+u.name,body:'<div class="grid" style="gap:13px">'+
        '<div><label for="e-name">Full name</label><input id="e-name" type="text" value="'+esc(u.name||'')+'"'+((u.owner&&u.id!==ME.id)?' disabled':'')+'>'+((u.owner&&u.id!==ME.id)?'<div class="hint">Only the system owner can rename their own account.</div>':'<div class="hint">Used across the app and to match ALDS flow approvers — spelling matters.</div>')+'</div>'+
        '<div><label for="e-emp">Employee code</label><input id="e-emp" type="text" value="'+esc(u.empId||'')+'" autocomplete="off" placeholder="e.g. CPIL1234"><div class="hint">Used to sign in (Employee ID or email) and shown on the People and Usage pages. Leave blank if none.</div></div>'+
        '<div class="grid g2"><div><label for="e-role">Designation</label><input id="e-role" type="text" value="'+esc(u.role||'')+'" list="dl-role"></div><div><label for="e-dept">Department</label><select id="e-dept">'+deptOptions(u.dept)+'</select></div></div>'+
        '<div><label for="e-mgr">Reports to</label><select id="e-mgr">'+mgrOptions(u.managerId,u.id)+'</select></div>'+
        '<div><label>Department <span class="hint" style="font-weight:400">which department’s data they work in — click to switch</span></label><div class="row" id="e-unitseg" style="flex-wrap:wrap;gap:6px;margin-top:4px">'+WALL_DEPTS().map(d=>'<button type="button" class="btn sm e-unitbtn'+(((u.unit||'ALDS')===d)?' primary':'')+'" data-unit="'+esc(d)+'">'+esc(d)+(d==='ALDS'?' (default)':'')+'</button>').join('')+'</div><div class="hint" id="e-unitnote">Switches straight away when you click — no need to Save.</div></div>'+
        (GRANTS_ROLES()?'<div><label>Also sees these departments <span class="hint" style="font-weight:400">cross-department access</span></label><div class="row" style="gap:12px;flex-wrap:wrap;margin-top:4px">'+WALL_DEPTS().filter(d=>d!=='ALDS').map(d=>'<label style="display:flex;align-items:center;gap:6px;margin:0;font-weight:400"><input type="checkbox" class="e-dv" value="'+esc(d)+'" style="width:auto" '+((u.deptsVisible||[]).indexOf(d)>-1?'checked':'')+'> '+esc(d)+'</label>').join('')+'</div><div class="hint">Tick the other departments this person may see as well — e.g. the ultimate purchaser. Their own department is always visible; gate pass is open to everyone.</div></div>':'')+
        '<div class="sep" style="margin:2px 0"></div>'+
        '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-man" style="width:auto" '+(u.manager?'checked':'')+'> <span><b>Manager</b><div class="hint">Can assign work to their team inside a request.</div></span></label>'+
        (GRANTS_ROLES()?'<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-see" style="width:auto" '+(u.seeAll?'checked':'')+'> <span><b>Can see every request</b><div class="hint">For audit or finance oversight, without full admin rights.</div></span></label>':'')+
        (GRANTS_ROLES()?'<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-garuda" style="width:auto" '+(u.garudaAccess?'checked':'')+'> <span><b>Garuda (CNG stock) access</b><div class="hint">Opens the Garuda page for this person. CNG people get it anyway; use this to give an ALDS person access.</div></span></label>'+(ME.owner?'<button type="button" class="btn sm" id="e-garpages" style="margin:-4px 0 4px 26px">Garuda pages &amp; roles…</button>':'')+
          '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-gstore" style="width:auto" '+(u.garudaStore?'checked':'')+'> <span><b>Garuda — Store role</b><div class="hint">Issues QRs out to a station, and accepts returns at the store.</div></span></label>'+
          '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-gsite" style="width:auto" '+(u.garudaSite?'checked':'')+'> <span><b>Garuda — Site role</b><div class="hint">At the station: allots (fits) a QR and marks it consumed.</div></span></label>'+
          '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-cngpo" style="width:auto" '+(u.cngPo?'checked':'')+'> <span><b>Can raise CNG PO/WO</b><div class="hint">The "Create PO / WO" step of every CNG file lands on the people ticked here (like the ALDS purchase team). Ticking someone puts the live CNG files on their desk at once; if nobody is ticked, admins get them.</div></span></label>'+
          '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-cngind" style="width:auto" '+(u.cngIndent?'checked':'')+'> <span><b>Can raise CNG indent</b><div class="hint">Only the people ticked here (and the super admin) can raise a CNG indent on Raise a request.</div></span></label>':'')+
        '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-gate" style="width:auto" '+(u.gateman?'checked':'')+'> <span><b>Gateman</b><div class="hint">Clears people out at the gate: sees the approval selfies and closes each gate pass.</div></span></label>'+
        (ME.owner?'<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-req" style="width:auto" '+(u.canReq!==false?'checked':'')+'> <span><b>Requisition</b><div class="hint">Can raise requisitions from the Requisition page. On for everyone by default; untick to switch it off for this person.</div></span></label>'+
          '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-reqacct" style="width:auto" '+(u.reqAccounts?'checked':'')+'> <span><b>Requisition accounts</b><div class="hint">After the last approver signs, a requisition comes to the people ticked here. Any one of them fills the approved amount, Cash / Cheque and the voucher / cheque no. If nobody is ticked, administrators do it.</div></span></label>':'')+
        '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-gateonly" style="width:auto" '+(u.gateOnly?'checked':'')+'> <span><b>Gate Pass only</b><div class="hint">This account signs in to the Gate Pass page and nothing else — no dashboard, requests or records.</div></span></label>'+
        '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-hrhead" style="width:auto" '+(u.hrHead?'checked':'')+'> <span><b>HR Head (Gate Pass reports)</b><div class="hint">Sees every gate pass (view only) and the Gate Pass Reports page. Restricted to those two pages.</div></span></label>'+
        '<div><label for="e-assist">Assistant to (proxy) <span class="hint" style="font-weight:400">optional</span></label><select id="e-assist"><option value="">— nobody —</option>'+DB.users.filter(x=>x.active&&x.id!==u.id&&!x.owner).slice().sort((a,b)=>a.name.localeCompare(b.name)).map(x=>'<option value="'+x.id+'" '+(u.assistsId===x.id?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select><div class="hint">Makes this a proxy for that person: a read-only view of their pending and approved items, no approval buttons, plus an “ERP entry done” button. Restricted to the Assisting page.</div></div>'+
        ((GRANTS_ROLES()&&!u.owner&&!u.admin)?'<div class="sep" style="margin:2px 0"></div><div class="hint" style="font-weight:600;color:var(--ink-soft)">Sub-admin — user-desk powers without full Admin</div>'+
          '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-cc" style="width:auto" '+(u.canCreateUsers?'checked':'')+'> <span><b>Can create users</b><div class="hint">Add new accounts. They make ordinary users only, never Admins.</div></span></label>'+
          '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-cm" style="width:auto" '+(u.canManageUsers?'checked':'')+'> <span><b>Can manage users</b><div class="hint">Edit existing people (not Admins or the owner) and reset their passwords. No access to requests, reports or masters.</div></span></label>':'')+
        (GRANTS_ROLES()?'<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-adm" style="width:auto" '+(u.admin?'checked':'')+' '+(u.id===ME.id||u.owner||!ME.owner?'disabled':'')+'> <span><b>Administrator</b><div class="hint">'+(u.owner?'The system owner is always an administrator. This cannot be changed by anyone.':(ME.owner?'A system role, separate from the flow: creates accounts, sets access, manages masters, sees every request.':'Only the system owner can grant or remove this.'))+'</div></span></label>':'')+
        '<label style="display:flex;align-items:center;gap:9px;margin:0"><input type="checkbox" id="e-act" style="width:auto" '+(u.active?'checked':'')+' '+(u.id===ME.id||u.owner?'disabled':'')+'> <span><b>Account active</b><div class="hint">'+(u.owner?'The system owner account cannot be switched off.':'Switched-off people cannot sign in or be added to chains.')+'</div></span></label>'+
        (u.admin||u.owner?'<div class="sep" style="margin:2px 0"></div><div class="hint">This account is an administrator, so it sees every page.</div>':'<div class="sep" style="margin:2px 0"></div>'+pagesChecklist('e-pages',allowedPages(u)))+'</div>'+lists()+'<div id="e-err" style="color:var(--stop);font-size:13px;margin-top:10px"></div>',
      footer:'<button class="btn bad" id="e-reset" style="margin-right:auto">Reset password</button><button class="btn" data-x>Cancel</button><button class="btn primary" id="eg">Save</button>',
      onOpen:(mv,cl)=>{
        $('#e-reset',mv).onclick=()=>{ cl(); resetPasswordDialog(u) };
        if($('#e-garpages',mv)) $('#e-garpages',mv).onclick=()=>garUserDialog(u);
        // Department quick-switch — persists on click, no Save needed
        $$('.e-unitbtn',mv).forEach(b=>b.onclick=async()=>{
          const nd=b.dataset.unit; if((u.unit||'ALDS')===nd) return;
          try{ await rpc('set_user_unit',{p_user:u.id,p_unit:(nd==='ALDS'?null:nd)});
            u.unit=(nd==='ALDS'?'':nd); const uu=DB.users.find(x=>x.id===u.id); if(uu) uu.unit=u.unit;
            $$('.e-unitbtn',mv).forEach(x=>x.classList.toggle('primary',(u.unit||'ALDS')===x.dataset.unit));
            const note=$('#e-unitnote',mv); if(note) note.textContent='Switched to '+nd+'.';
            reloadSoon(['people']);
          }catch(e){ fail(e); }
        });
        wirePagesChecklist('e-pages',mv);
        $('#eg',mv).onclick=async()=>{const d=$('#e-dept',mv).value;
        const admEl=$('#e-adm',mv), adm=u.id===ME.id?true:(admEl?admEl.checked:!!u.admin);
        const seeEl=$('#e-see',mv), see=seeEl?seeEl.checked:!!u.seeAll;
        if(!d&&!adm) return $('#e-err',mv).textContent='Choose a department, or make them an administrator.';
        const nameEl=$('#e-name',mv), newName=nameEl?nameEl.value.trim():u.name;
        if(nameEl&&!nameEl.disabled&&newName.length<2) return $('#e-err',mv).textContent='Enter a name of at least 2 characters.';
        const empEl=$('#e-emp',mv), empNew=empEl?empEl.value.trim():(u.empId||'');
        try{ if(nameEl&&!nameEl.disabled&&newName&&newName!==u.name) await rpc('admin_rename_user',{p_user:u.id,p_name:newName});
          if(empEl&&empNew!==(u.empId||'')) await rpc('set_emp_id',{p_user:u.id,p_emp:empNew});
          await rpc('admin_update_profile',{p_user:u.id,p_role:$('#e-role',mv).value.trim(),p_dept:d||null,p_manager:$('#e-mgr',mv).value||null,p_is_manager:$('#e-man',mv).checked,p_see_all:see,p_is_admin:adm,p_active:u.id===ME.id?true:$('#e-act',mv).checked});
          const ccEl=$('#e-cc',mv), cmEl=$('#e-cm',mv);
          if(ccEl&&cmEl&&(ccEl.checked!==!!u.canCreateUsers||cmEl.checked!==!!u.canManageUsers)) await rpc('set_subadmin',{p_user:u.id,p_create:ccEl.checked,p_manage:cmEl.checked});
          if($('#e-gate',mv)&&$('#e-gate',mv).checked!==!!u.gateman) await rpc('set_gateman',{p_user:u.id,p_on:$('#e-gate',mv).checked});
          if($('#e-gateonly',mv)&&$('#e-gateonly',mv).checked!==!!u.gateOnly) await rpc('set_gate_only',{p_user:u.id,p_on:$('#e-gateonly',mv).checked});
          if($('#e-req',mv)&&$('#e-req',mv).checked!==(u.canReq!==false)) await rpc('set_requisition',{p_user:u.id,p_on:$('#e-req',mv).checked});
          if($('#e-reqacct',mv)&&$('#e-reqacct',mv).checked!==!!u.reqAccounts) await rpc('set_req_accounts',{p_user:u.id,p_on:$('#e-reqacct',mv).checked});
          if($('#e-hrhead',mv)&&$('#e-hrhead',mv).checked!==!!u.hrHead) await rpc('set_hr_head',{p_user:u.id,p_on:$('#e-hrhead',mv).checked});
          if($('#e-assist',mv)){ const av=$('#e-assist',mv).value||null; if((av||null)!==(u.assistsId||null)) await rpc('set_assists',{p_user:u.id,p_principal:av}); }
          if(!adm&&$('#e-pages',mv)) await rpc('set_pages',{p_user:u.id,p_pages:readChecklist('e-pages',mv)});
          if(GRANTS_ROLES()){ const dv=[]; $$('.e-dv',mv).forEach(c=>{ if(c.checked) dv.push(c.value); });
            const cur=(u.deptsVisible||[]).slice().sort(); if(JSON.stringify(dv.slice().sort())!==JSON.stringify(cur)) await rpc('set_depts_visible',{p_user:u.id,p_depts:dv}); }
          if($('#e-garuda',mv)&&$('#e-garuda',mv).checked!==!!u.garudaAccess) await rpc('set_garuda_access',{p_user:u.id,p_on:$('#e-garuda',mv).checked});
          if($('#e-gstore',mv)&&($('#e-gstore',mv).checked!==!!u.garudaStore||$('#e-gsite',mv).checked!==!!u.garudaSite)) await rpc('set_garuda_role',{p_user:u.id,p_store:$('#e-gstore',mv).checked,p_site:$('#e-gsite',mv).checked});
          if($('#e-cngpo',mv)&&$('#e-cngpo',mv).checked!==!!u.cngPo){ const n=await rpc('set_cng_po',{p_user:u.id,p_on:$('#e-cngpo',mv).checked}); if(n) toast(n+' live CNG file'+(n===1?'':'s')+' updated.','ok'); }
          if($('#e-cngind',mv)&&$('#e-cngind',mv).checked!==!!u.cngIndent) await rpc('set_cng_indent',{p_user:u.id,p_on:$('#e-cngind',mv).checked});   // 144
          await load(); cl(); render(); toast(u.name+' updated.','ok') }catch(e){ $('#e-err',mv).textContent=(e.message||'').replace(/^.*?: /,'') }}}})});
  if($('#dp-add',v)) $('#dp-add',v).onclick=async()=>{const n=$('#dp-new',v).value.trim(); if(n.length<2) return toast('Type a department name.','bad');
    const {error}=await SB.from('departments').insert({name:n}); if(error) return fail(error); await load(); render(); toast('Added.','ok')};
  $$('[data-dd]',v).forEach(b=>b.onclick=async()=>{const d=b.dataset.dd, inUse=DB.users.filter(u=>u.dept===d).length; if(inUse) return toast(inUse+' '+(inUse===1?'person is':'people are')+' in '+d+'. Move them first.','bad');
    const {error}=await SB.from('departments').delete().eq('name',d); if(error) return fail(error); await load(); render(); toast('Removed.','ok')});
  $$('[data-re]',v).forEach(b=>b.onclick=()=>{const r=DB.requests.find(x=>x.id===b.dataset.re), s=r.chain[r.current], cur=user(s.userId);
    modal({title:'Reassign this step',body:'<p style="margin-top:0"><b>'+esc(docTitle(r))+'</b> is sitting with '+esc(cur.name)+'.</p><p class="hint">Reassigning moves only this step. Everything already approved stands, and the original assignment stays in the trail.</p>'+
        (openTasks(s).length?'<div class="banner hold" style="margin-top:12px"><div>'+openTasks(s).length+' task given to their team is still open. Reassigning withdraws those tasks.</div></div>':'')+
        '<div style="margin-top:14px"><label for="rs">Move it to</label><select id="rs"><option value="">Choose…</option>'+DB.users.filter(u=>u.active&&u.id!==s.userId).map(u=>'<option value="'+u.id+'">'+esc(u.name)+' — '+esc(u.role||'')+', '+esc(u.dept||'')+'</option>').join('')+'</select></div><div style="margin-top:12px"><label for="rw">Why</label><textarea id="rw" placeholder="e.g. On leave until the 20th."></textarea></div><div id="r-err" style="color:var(--stop);font-size:13px;margin-top:10px"></div>',
      footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="rg">Reassign</button>',
      onOpen:(mv,cl)=>{$('#rg',mv).onclick=async()=>{const id=$('#rs',mv).value, why=$('#rw',mv).value.trim(); if(!id) return $('#r-err',mv).textContent='Pick who it moves to.';
        try{ await rpc('reassign_step',{p_request:r.id,p_user:id,p_why:why}); await load(); cl(); render(); toast('Moved to '+user(id).name+'.','ok') }catch(e){ $('#r-err',mv).textContent=(e.message||'').replace(/^.*?: /,'') }}}})});
  if($('#un-add',v)) $('#un-add',v).onclick=async()=>{
    const nm=($('#un-new',v).value||'').trim(); if(nm.length<2) return toast('Enter a department name.','bad');
    try{ await rpc('add_unit',{p_name:nm}); await load(['people']); toast('Department “'+nm+'” created.','ok'); render(); }catch(e){ fail(e); } };
  if($('#bd-go',v)) $('#bd-go',v).onclick=async()=>{
    const dept=$('#bd-dept',v).value;
    const people=($('#bd-list',v).value||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    if(!people.length) return toast('Paste at least one person (email, ID or name).','bad');
    const res=$('#bd-res',v); res.innerHTML='<span class="hint">Applying '+people.length+'…</span>';
    try{ const {data,error}=await SB.rpc('bulk_set_unit',{p_dept:dept,p_people:people}); if(error){ res.innerHTML=''; return fail(error); }
      await load(['people']); const um=(data&&data.unmatched)||[]; res.innerHTML='';
      modal({title:'Department updated',
        body:'<p style="margin-top:0"><b>'+(data.set||0)+'</b> '+((data.set||0)===1?'person':'people')+' set to <b>'+esc(data.dept||'')+'</b>.'+(um.length?' <b>'+um.length+'</b> could not be matched:':' Everyone matched.')+'</p>'+
          (um.length?'<ul style="margin:8px 0 0;padding-left:18px;font-size:13px">'+um.slice(0,40).map(x=>'<li>'+esc(x)+'</li>').join('')+(um.length>40?'<li>…and '+(um.length-40)+' more</li>':'')+'</ul>':''),
        footer:'<button class="btn primary" data-x>Done</button>'});
      render();
    }catch(e){ res.innerHTML=''; fail(e); } };
  if($('#p-mgrupload',v)) localPicker($('#p-mgrupload',v),'Upload the Reports-to sheet (.xlsx)',async(file)=>{
    const res=$('#p-mgrres',v);
    if(['xlsx','xls'].indexOf(extOf(file.name))<0) return toast('Upload an Excel file.','bad');
    if(!window.XLSX){ return toast('Spreadsheet engine still loading — try again.','bad'); }
    try{ const wb=XLSX.read(await file.arrayBuffer(),{type:'array'}), grid=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1});
      let hi=-1; for(let i=0;i<Math.min(grid.length,10);i++){ const r=(grid[i]||[]).map(c=>String(c||'').toLowerCase()); if(r.some(c=>/manager|reports?\s*to/.test(c))){ hi=i; break; } }
      if(hi<0) return res.innerHTML='<span style="color:var(--stop);font-size:13px">Could not find a “Manager” or “Reports to” column.</span>';
      const hdr=grid[hi].map(c=>String(c||'').toLowerCase());
      const mi=hdr.findIndex(c=>/manager|reports?\s*to/.test(c));
      let pi=hdr.findIndex((c,idx)=>idx!==mi&&/employee|emp|person|staff|name/.test(c));
      if(pi<0) pi=hdr.findIndex((c,idx)=>idx!==mi&&String(c).trim()!=='');
      if(pi<0) return res.innerHTML='<span style="color:var(--stop);font-size:13px">Could not find the person column.</span>';
      const rows=[]; for(let i=hi+1;i<grid.length;i++){ const r=grid[i]; if(!r) continue; const person=String(r[pi]||'').trim(); if(!person) continue; rows.push({person, manager:String(r[mi]||'').trim()}); }
      if(!rows.length) return res.innerHTML='<span class="hint">No rows found below the header.</span>';
      res.innerHTML='<span class="hint">Applying '+rows.length+' rows…</span>';
      const {data,error}=await SB.rpc('bulk_set_managers',{p_rows:rows}); if(error){ res.innerHTML=''; return fail(error); }
      await load(); const um=(data&&data.unmatched)||[]; res.innerHTML='';
      modal({title:'Reports-to updated',
        body:'<p style="margin-top:0"><b>'+(data.set||0)+'</b> reporting line'+((data.set||0)===1?'':'s')+' set.'+(um.length?' <b>'+um.length+'</b> could not be matched:':' Every row matched.')+'</p>'+
          (um.length?'<ul style="margin:8px 0 0;padding-left:18px;font-size:13px">'+um.slice(0,40).map(x=>'<li>'+esc(x)+'</li>').join('')+(um.length>40?'<li>…and '+(um.length-40)+' more</li>':'')+'</ul>':''),
        footer:'<button class="btn primary" data-x>Done</button>'});
      render();
    }catch(e){ res.innerHTML=''; fail(e); }
  });
  if($('#p-mast',v)) localPicker($('#p-mast',v),'Upload a replacement station master (.xlsx)',async(file)=>{
    if(['xlsx','xls'].indexOf(extOf(file.name))<0) return toast('The master must be an Excel file.','bad');
    try{ const wb=XLSX.read(await file.arrayBuffer(),{type:'array'}), rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1});
      const hi=rows.findIndex(r=>r&&r.some(c=>/ERP\s*Code/i.test(String(c||'')))); if(hi<0) return toast('Could not find an "ERP Code" header row in that file.','bad');
      const hdr=rows[hi].map(c=>String(c||'').toLowerCase()), ci=hdr.findIndex(c=>c.indexOf('erp')>-1), ni=hdr.findIndex(c=>c.indexOf('station')>-1), si=hdr.findIndex(c=>c.indexOf('state')>-1);
      const out=[]; for(let i=hi+1;i<rows.length;i++){const r=rows[i]; if(!r||!r[ci]||!r[ni])continue; out.push({code:String(r[ci]).trim(),name:String(r[ni]).trim(),state:String(r[si]||'').trim()})}
      if(!out.length) return toast('No station rows found in that file.','bad');
      const {error}=await SB.from('stations').upsert(out,{onConflict:'code'}); if(error) return fail(error);
      await load(); toast(out.length+' stations loaded.','ok'); render() }catch(e){ fail(e) }
  });
}
/* ============================================================
   Garuda — CNG stock (Stage 2a: masters browser; GRN/QR/Processed next)
   ============================================================ */
let garudaTab='processed', garudaItemQ='', garudaStnQ='', garudaStockQ='', garudaStockF='all', garudaProcQ='', garudaHistTab='issued', garudaHistQ='', garudaTraceQ='', garudaTraceSel='', garudaStationSel='', garudaItemSel='', garudaItemType='', garudaItemDetQ='', garudaStnItemQ='', garudaStnMin='', garudaStnMax='', garudaAdminTab='items', garudaAdmQ='', garudaAdmType='', garudaRepRange='all', garudaRepQ='', garudaRepStn='', garudaRepFrom='', garudaRepTo='', garudaQrTab='tags', garudaIssueMode='issue', garudaIssueInput='scan', garudaConsumeStage='onsite', garudaLoaded=false, garudaLoading=false, garudaLoadError='';
const garSeg=(cur,opts,attr)=>'<div class="row" style="gap:8px;margin-bottom:12px;flex-wrap:wrap">'+opts.map(o=>'<button class="btn sm '+(cur===o[0]?'primary':'')+'" '+attr+'="'+o[0]+'">'+esc(o[1])+'</button>').join('')+'</div>';
function garRepRange(){
  if(garudaRepFrom||garudaRepTo) return {from:garudaRepFrom||'',to:garudaRepTo||''};
  const today=istDay(Date.now()); const back=n=>istDay(Date.now()-n*864e5);
  if(garudaRepRange==='today') return {from:today,to:today};
  if(garudaRepRange==='7')     return {from:back(6),to:today};
  if(garudaRepRange==='30')    return {from:back(29),to:today};
  if(garudaRepRange==='month') return {from:today.slice(0,7)+'-01',to:today};
  return {from:'',to:''};   // all time / all dates
}
function garReportRows(){
  const items=DB.garudaItems||[], {from,to}=garRepRange();
  const q=garudaRepQ.trim().toLowerCase(), stn=garudaRepStn.trim();
  const filtered=!!(stn||from||to), inRange=d=>(!from||d>=from)&&(!to||d<=to);
  // only when a station or date filter is set do we need to look at each tag; group once
  let byCode=null;
  if(filtered){ byCode={}; for(const x of (DB.garudaTags||[])){ (byCode[x.item_code]=byCode[x.item_code]||[]).push(x); } }
  return items.filter(i=>!q||(i.code+' '+i.name).toLowerCase().includes(q)).map(i=>{
    const opening=i.opening||0, received=garCount(i.code).received;
    let issued;
    if(!filtered){ const s=garCount(i.code).s; issued=(s.issued||0)+(s.allotted||0)+(s.consumed||0); }
    else { issued=(byCode[i.code]||[]).filter(x=>(x.status==='issued'||x.status==='allotted'||x.status==='consumed')&&(!stn||x.station_no===stn)&&(x.issued_at?inRange(String(x.issued_at).slice(0,10)):(!from&&!to))).length; }
    return {code:i.code,name:i.name,opening,received,issued,total:opening+received,remaining:opening+received-issued};
  });
}
// Count every QR once, grouped by item code, and cache it against the current
// tags/items arrays. Scanning all tags for each of 1,300+ items on every render
// (and on every keystroke) was what made the Garuda page feel frozen.
let _garIdx=null, _garIdxTags=null, _garIdxItems=null;
function garIndex(){
  const tags=DB.garudaTags||[], items=DB.garudaItems||[];
  if(_garIdx&&_garIdxTags===tags&&_garIdxItems===items) return _garIdx;
  const idx={};
  for(const i of items){ idx[i.code]={opening:i.opening||0,received:0,s:{}}; }
  for(const t of tags){ let e=idx[t.item_code]; if(!e) e=idx[t.item_code]={opening:0,received:0,s:{}};
    e.received++; e.s[t.status]=(e.s[t.status]||0)+1; }
  _garIdx=idx; _garIdxTags=tags; _garIdxItems=items; return idx;
}
const garCount=code=>garIndex()[code]||{opening:0,received:0,s:{}};
// is this code a real CNG master item? (used to keep PO/GRN lines to the master)
const resolveCngCode=code=>{ const t=String(code||'').trim().toUpperCase(); return (DB.garudaItems||[]).some(x=>x.code===t); };
// live stock for an item: Opening (imported) + Received (minted QR) − Issued (out of store)
const garStock=code=>{ const e=garCount(code), s=e.s;
  // out of store = issued, allotted, consumed, AND returned (old part back, not new stock) and
  // replaced (retired sticker; its replacement carries the unit) — otherwise each exchange adds +1
  const issued=(s.issued||0)+(s.allotted||0)+(s.consumed||0)+(s.returned||0)+(s.replaced||0);
  return {opening:e.opening,received:e.received,issued,total:e.opening+e.received,remaining:e.opening+e.received-issued}; };
const garTile=(label,val)=>'<div class="card pad" style="padding:13px"><div class="hint" style="font-size:11px;letter-spacing:.05em;text-transform:uppercase">'+esc(label)+'</div><div style="font-size:24px;font-weight:800;margin-top:4px">'+esc(val)+'</div></div>';
const garField=(label,val)=>'<div style="padding:10px 12px;border:1px solid var(--line);border-radius:8px"><div class="hint" style="font-size:10.5px;letter-spacing:.04em;text-transform:uppercase">'+esc(label)+'</div><div style="margin-top:3px;font-weight:600">'+esc(val||'—')+'</div></div>';
function garTagFields(t){  // the full item-in-station detail card (image 1)
  const lot=(DB.garudaLots||[]).find(l=>l.id===t.lot_id)||{};
  const qty=(lot.accepted_qty!=null&&lot.accepted_qty!=='')?lot.accepted_qty+' NOS':'';
  return '<div class="grid g3" style="gap:8px">'+
    garField('Item name',t.item_name)+garField('ERP code',t.item_code)+(garMachineType(t.item_code)?garField('Machine type',garMachineType(t.item_code)):'')+garField('Purchase order',t.po_no)+
    garField('GRN no',t.grn_no)+garField('GRN date',lot.grn_date)+garField('Vendor name',t.vendor)+
    garField('Qty',qty)+garField('Rate',t.rate?'₹'+t.rate:'')+garField('Invoice no',lot.invoice_no)+
    garField('Issue date',t.issued_at?String(t.issued_at).slice(0,10):'')+garField('Issue station no',t.station_no)+garField('Issued to',t.issued_to)+
    garField('Issued by',t.issued_by_name)+'</div>';
}
const GAR_COLS=[['procurement','Procurement'],['inward','Inward & GRN'],['approvals','Approvals'],['processed','Processed'],['issue','Issue'],['consumed','Consumed'],['items','Items'],['stations','Stations'],['qr','QR management'],['trace','Trace'],['history','History'],['admin','Admin']];
// a QR encodes a URL so a random phone camera opens the public page; the in-app
// scanner pulls the GAR-… code back out of whatever it reads (URL or bare code)
const garTagUrl=id=>APP_URL+'#g/'+encodeURIComponent(id);
const GAR_TAG_COLS='id,lot_id,request_id,item_code,item_name,item_type,vendor,rate,po_no,grn_no,status,station_no,issued_to,issued_by,issued_by_name,issued_at,allotted_by,allotted_by_name,allotted_at,allot_photo,consumed_by,consumed_by_name,consume_remark,consumed_at,returned_by,returned_by_name,returned_at,replaced_from,replaced_at';
const GAR_TAG_ALLOT=',allot_status,allot_decided_by_name,allot_decided_at,allot_reject_reason,allot_rejected_by_name,allot_rejected_at';   // 142
const garTagCode=s=>{ s=String(s||'').trim(); const m=s.match(/GAR-[A-Z]+-\d+/i); return (m?m[0]:s).toUpperCase(); };
async function loadGaruda(force){
  if(garudaLoading) return; if(garudaLoaded&&!force) return;
  garudaLoading=true; garudaLoadError='';
  // abort + hard timeout so one stalled query can never hang the page on "Loading…"
  let timer=null; const ctrl=(typeof AbortController!=='undefined')?new AbortController():null, sig=ctrl?ctrl.signal:undefined;
  const q=b=>(sig&&typeof b.abortSignal==='function')?b.abortSignal(sig):b;
  const timeout=new Promise((_,rej)=>{ timer=setTimeout(()=>{ try{ctrl&&ctrl.abort();}catch(e){} rej(new Error('__timeout__')); },25000); });
  try{
    const [it,st,lots,tags]=await Promise.race([Promise.all([
      q(SB.from('cng_items').select('code,name,item_type,part_life,opening_qty').order('code')),
      q(SB.from('cng_stations').select('station_no,station_name').order('station_no')),
      q(SB.from('cng_lots').select('id,request_id,po_line_id,created_at,item_code,item_name,item_type,vendor,po_no,grn_no,grn_date,invoice_no,order_qty,delivered_qty,accepted_qty,rejected_qty,rate,series_prefix,series_from,series_to').eq('minted',true).order('created_at',{ascending:false})),
      q(SB.from('cng_tags').select(GAR_TAG_COLS+GAR_TAG_ALLOT).order('id')).then(r=>(r&&r.error&&/allot_/.test(r.error.message||''))?q(SB.from('cng_tags').select(GAR_TAG_COLS).order('id')):r)
    ]), timeout]);
    // a bad query comes back as {error}, not a throw — surface the first one instead of showing an empty page
    const bad=[['items',it],['stations',st],['GRN lots',lots],['QR tags',tags]].find(x=>x[1]&&x[1].error);
    if(bad) throw new Error(bad[0]+' — '+(bad[1].error.message||bad[1].error.code||'query failed'));
    DB.garudaItems=(it.data||[]).map(r=>({code:r.code,name:r.name||'',type:r.item_type||'',partLife:r.part_life||'',opening:Number(r.opening_qty)||0}));
    DB.garudaStations=(st.data||[]).map(r=>({no:r.station_no,name:r.station_name||''}));
    DB.garudaLots=(lots.data||[]);
    DB.garudaTags=(tags.data||[]);
    garudaLoaded=true; garudaLoadError='';
  }catch(e){
    garudaLoadError=(e&&e.message==='__timeout__')
      ? 'The data took too long to load (over 25 seconds). This is usually a slow connection or the free-plan egress limit. Tap Retry.'
      : ((e&&e.message)||'Could not load Garuda data.');
  }
  finally{ if(timer) clearTimeout(timer); garudaLoading=false; }
}
function garTopBar(){
  const title=(GAR_NAV().find(c=>c[0]===garudaTab)||['','CNG Garuda'])[1];
  return '<div class="gar-head"><h2>'+esc(title)+'</h2>'+
      '<div class="gar-actions gar-mob"><button class="btn sm" id="g-scan">📷 Scan</button><button class="btn sm" id="gar-exit">← SETU</button></div></div>'+
    '<button class="btn primary gar-fab" id="g-fab">📷 Scan</button>'+
    '<div class="gar-chips">'+GAR_NAV().map(c=>'<button data-garchip="'+c[0]+'" class="'+(garudaTab===c[0]?'on':'')+'">'+esc(c[1])+'</button>').join('')+'</div>';
}
function garDownloadReport(){
  const rows=garReportRows(), stations=DB.garudaStations||[];
  const chip=(v,lbl)=>'<button class="btn sm garrep-range'+(garudaRepRange===v&&!garudaRepFrom&&!garudaRepTo?' primary':'')+'" data-range="'+v+'">'+esc(lbl)+'</button>';
  const chips='<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:12px">'+chip('today','Today')+chip('7','7 days')+chip('30','30 days')+chip('month','This month')+chip('all','All time')+chip('alldates','All dates')+'</div>';
  const filters='<div class="grid g4" style="gap:10px;margin-bottom:12px">'+
    '<div><label for="rep-q">Search</label><input id="rep-q" type="text" placeholder="Item name or code" value="'+esc(garudaRepQ)+'"></div>'+
    '<div><label for="rep-stn">Station</label><input id="rep-stn" list="rep-stn-dl" placeholder="Search station or leave all" value="'+esc(garudaRepStn)+'"><datalist id="rep-stn-dl">'+stations.map(s=>'<option value="'+esc(s.no)+'">'+esc(s.name||'')+'</option>').join('')+'</datalist></div>'+
    '<div><label for="rep-from">From</label><input id="rep-from" type="date" value="'+esc(garudaRepFrom)+'"></div>'+
    '<div><label for="rep-to">To</label><input id="rep-to" type="date" value="'+esc(garudaRepTo)+'"></div></div>';
  const head='<div class="row" style="align-items:flex-start;margin-bottom:6px"><div><p class="hint" style="margin:0 0 10px;max-width:680px">Opening is the balance you imported. A new QR adds to Received. Issuing it to a station drops Remaining. Pick a station to see only what that station holds.</p></div><button class="btn sm" id="rep-export" style="margin-left:auto">Export Excel</button></div>';
  const body=rows.length?'<div class="card"><div class="hint" style="padding:10px 16px;border-bottom:1px solid var(--line)">'+rows.length+' items</div><table class="cards"><thead><tr><th>Item code</th><th>Item name</th><th>Opening</th><th>Received</th><th>Issued</th><th>Total</th><th>Remaining</th></tr></thead><tbody>'+
    rows.slice(0,800).map(r=>'<tr><td class="num"><b>'+esc(r.code)+'</b></td><td>'+esc(r.name)+'</td><td class="num">'+r.opening+'</td><td class="num">'+r.received+'</td><td class="num">'+r.issued+'</td><td class="num">'+r.total+'</td><td class="num"><b>'+r.remaining+'</b></td></tr>').join('')+
    '</tbody></table>'+(rows.length>800?'<div class="hint" style="padding:10px 16px">Showing the first 800 — search to narrow. Export covers all.</div>':'')+'</div>':'<div class="card pad"><p class="hint" style="margin:0">No items match.</p></div>';
  return head+chips+filters+body;
}
function garRepExport(){
  const rows=garReportRows(); if(!rows.length) return toast('Nothing to export.','bad');
  const out=rows.map(r=>({'Item code':r.code,'Item name':r.name,'Opening':r.opening,'Received':r.received,'Issued':r.issued,'Total':r.total,'Remaining':r.remaining}));
  try{ const ws=XLSX.utils.json_to_sheet(out), wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Stock report'); XLSX.writeFile(wb,'garuda-stock-'+new Date().toISOString().slice(0,10)+'.xlsx'); toast('Report exported.','ok'); }catch(e){ fail(e); }
}
function garConfirmRemove(kind,key){
  modal({title:'Remove this '+kind+'?',
    body:'<p style="margin-top:0">Remove <b>'+esc(key)+'</b> from the '+kind+' master? Any QR already created is untouched.</p>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="gr-go" style="background:var(--stop);border-color:var(--stop)">Remove</button>',
    onOpen:(mv,cl)=>{ $('#gr-go',mv).onclick=async()=>{ $('#gr-go',mv).disabled=true;
      try{ await rpc(kind==='item'?'cng_item_remove':'cng_station_remove', kind==='item'?{p_code:key}:{p_no:key}); cl(); await cngReload(); toast((kind==='item'?'Item':'Station')+' removed.','ok'); render(); }
      catch(e){ $('#gr-go',mv).disabled=false; fail(e); } }; }});
}
function garItemsExport(){
  const items=DB.garudaItems||[];
  const rows=items.map(i=>{const s=garStock(i.code); return {'Item code':i.code,'Item name':i.name,'Type':i.type||'','Life':i.partLife||'','Opening':s.opening,'Received':s.received,'Issued':s.issued,'Closing':s.remaining};});
  try{ const ws=XLSX.utils.json_to_sheet(rows.length?rows:[{'Item code':'','Item name':''}]), wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Items'); XLSX.writeFile(wb,'garuda-items-'+new Date().toISOString().slice(0,10)+'.xlsx'); toast('Items exported.','ok'); }catch(e){ fail(e); }
}
function garStationsExport(){
  const rows=(DB.garudaStations||[]).map(s=>({'Station number':s.no,'Station name':s.name||''}));
  try{ const ws=XLSX.utils.json_to_sheet(rows.length?rows:[{'Station number':'','Station name':''}]), wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Stations'); XLSX.writeFile(wb,'garuda-stations-'+new Date().toISOString().slice(0,10)+'.xlsx'); toast('Stations exported.','ok'); }catch(e){ fail(e); }
}
function garImportExcel(kind){
  const inp=document.createElement('input'); inp.type='file'; inp.accept='.xlsx,.xls,.csv';
  inp.onchange=async()=>{ const f=inp.files&&inp.files[0]; if(!f) return;
    try{ const wb=XLSX.read(await f.arrayBuffer(),{type:'array'}), ws=wb.Sheets[wb.SheetNames[0]], data=XLSX.utils.sheet_to_json(ws,{defval:''});
      const norm=o=>{const m={}; Object.keys(o).forEach(k=>m[String(k).toLowerCase().replace(/[^a-z0-9]/g,'')]=o[k]); return m;};
      if(kind==='item'){ const rows=data.map(norm).map(m=>({code:String(m.itemcode||m.code||'').trim(),name:String(m.itemname||m.name||'').trim(),type:String(m.type||'').trim(),life:String(m.life||m.partlife||'').trim(),opening:parseInt(m.openingqty||m.opening||'0',10)||0})).filter(r=>r.code);
        if(!rows.length) return toast('No rows with an item code found — check the column headers.','bad');
        busy(true); const n=await rpc('cng_items_import',{p_rows:rows}); await cngReload(); busy(false); toast(n+' item'+(n===1?'':'s')+' imported.','ok'); render(); }
      else { const rows=data.map(norm).map(m=>({no:String(m.stationnumber||m.stationno||m.no||'').trim(),name:String(m.stationname||m.name||'').trim()})).filter(r=>r.no);
        if(!rows.length) return toast('No rows with a station number found — check the column headers.','bad');
        busy(true); const n=await rpc('cng_stations_import',{p_rows:rows}); await cngReload(); busy(false); toast(n+' station'+(n===1?'':'s')+' imported.','ok'); render(); }
    }catch(e){ busy(false); fail(e); } };
  inp.click();
}
function viewGaruda(){
  if(!GAR_NAV().length) return '<div class="card pad"><h3>No Garuda pages</h3><p class="hint" style="margin-top:6px">You have Garuda access but no page is switched on for you. Ask the super admin.</p><button class="btn sm" id="gar-exit">← Back to SETU</button></div>';
  if(!garPageOK(garudaTab)) garudaTab=GAR_NAV()[0][0];
  if(!garudaLoaded) return garTopBar()+(garudaLoadError
    ? '<div class="card pad"><p style="margin:0 0 8px"><b>Garuda could not load.</b></p><p class="hint" style="margin:0 0 12px">'+esc(garudaLoadError)+'</p><button class="btn primary" id="gar-retry">Retry</button></div>'
    : '<div class="card pad"><p class="hint" style="margin:0">Loading Garuda…</p></div>');
  let body;
  switch(garudaTab){
    case 'procurement': body=garProcurement(); break;
    case 'inward': body=garInward(); break;
    case 'approvals': body=garApprovals(); break;
    case 'issue': body=garIssue(); break;
    case 'consumed': body=garConsumed(); break;
    case 'items': body=garItems(); break;
    case 'stations': body=garStations(); break;
    case 'qr': body=garQR(); break;
    case 'trace': body=garTrace(); break;
    case 'history': body=garHistory(); break;
    case 'download': body=garDownloadReport(); break;
    case 'admin': body=garAdmin(); break;
    default: body=garProcessed();
  }
  return garTopBar()+'<div id="g-body">'+body+'</div>';
}
/* ============================================================
   Garuda direct procurement (SETU_integration_changes_4.docx)
   Procurement (raise / upload / mass-upload a PO) → Inward & GRN (take the
   GRN against open PO lines) → Approvals (Bangalore, Rohit HO) → Processed.
   A direct PO is a small CNG file marked division 'Direct'; it lives only
   inside Garuda (hidden from SETU's lists) but uses the same engine.
   ============================================================ */
const isDirectFlow=f=>!!f&&f.department==='CNG'&&f.division==='Direct';
// v167 (139): a CNG indent takes many POs / WOs; each one is its own file under the indent
const cngMulti=f=>!!(f&&f.department==='CNG'&&f.fields&&String(f.fields.po_multi)==='true');
const cngChild=f=>!!(f&&f.fields&&f.fields.parent_indent);
const cngStopped=f=>cngMulti(f)&&f.steps.some(s=>s.action==='pomulti'&&s.status==='done');
let cngKids={};   // indent id → {at, rows} from cng_po_children (also covers people who cannot load the PO files themselves)
function cngKidsLoad(id,force){ const c=cngKids[id]; if(!force&&c&&(c.busy||Date.now()-c.at<20000)) return; cngKids[id]={at:c?c.at:0,rows:c?c.rows:null,busy:true};
  rpc('cng_po_children',{p_indent:id},true).then(r=>{ cngKids[id]={at:Date.now(),rows:Array.isArray(r)?r:[],busy:false}; if(ROUTE.name==='flowdetail'&&ROUTE.id===id&&!typingInView()&&!$('.veil')) render(); },()=>{ cngKids[id]={at:Date.now(),rows:(c&&c.rows)||[],busy:false}; }); }
function cngKidsHTML(f){ cngKidsLoad(f.id); const c=cngKids[f.id], rows=(c&&c.rows)||null, stop=f.fields.po_stopped, stopped=cngStopped(f), live=f.steps.find(s=>s.action==='pomulti'&&s.status==='pending');
  const st=r=>r.status==='completed'?'<span class="tag t-ok">Completed</span>':r.status==='cancelled'?'<span class="tag t-bad">Cancelled</span>':r.held?'<span class="tag t-hold">On hold</span>':'<span class="tag t-prog">In progress</span>';
  return '<div class="card" id="fl-pos" style="margin-bottom:12px"><div class="row" style="padding:12px 16px;gap:8px;flex-wrap:wrap;align-items:center"><b style="flex:1">PO / WO under this indent</b>'+
      (stopped?'<span class="tag t-wait">Upload stopped</span>':live?'<span class="tag t-prog">Upload open</span>':'')+(rows?'<span class="tag t-wait">'+rows.length+'</span>':'')+'</div>'+
    '<div class="hint" style="padding:0 16px 10px">'+(stopped?'No more PO / WO can be added'+(stop&&stop.by_name?' — stopped by '+esc(stop.by_name)+(stop.at?' on '+esc(fmtDT(ts(stop.at))):''):'')+'. The indent closes by itself when every PO / WO below has finished.'
        :live?'Each PO / WO has its own approvals and its own GRN. More can be added until the uploader presses “Stop PO upload”.':'PO / WO can be added once the indent is approved.')+'</div>'+
    (rows==null?'<div class="hint" style="padding:0 16px 12px">Loading…</div>':rows.length?rows.map(r=>{ const mine=DB.flows.some(x=>x.id===r.id);
        return '<'+(mine?'button type="button" data-pogo="'+esc(r.id)+'"':'div')+' class="filerow" style="width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--line);border-radius:0;padding:10px 16px;align-items:flex-start'+(mine?';cursor:pointer':'')+'"><div style="min-width:0;flex:1"><b>'+esc(r.po_no||r.ref)+'</b>'+(r.vendor?' <span class="hint">'+esc(r.vendor)+'</span>':'')+
          '<div class="hint">'+esc(r.ref)+' · added '+esc(fmtD(ts(r.created_at)))+' · '+r.lines+' item line'+(r.lines===1?'':'s')+(r.garuda_lines!=null&&r.garuda_lines<r.lines?' ('+r.garuda_lines+' to Garuda, '+(r.lines-r.garuda_lines)+' not a Garuda item)':'')+'</div>'+(r.status==='running'&&r.where?'<div class="hint">'+esc(r.where)+(r.with?' — with '+esc(r.with):'')+'</div>':'')+'</div><div style="flex:none">'+st(r)+'</div></'+(mine?'button':'div')+'>'; }).join('')
      :'<div class="hint" style="padding:0 16px 12px">None added yet.</div>')+
    (stopped&&ME.owner&&f.status!=='cancelled'?'<div class="row" style="padding:10px 16px;border-top:1px solid var(--line)"><button class="btn sm" id="fl-poreopen">Open PO upload again</button><span class="hint" style="margin:0">Super admin only — use when Stop was pressed by mistake.</span></div>':'')+'</div>'; }
/* v170 (142): every item on a PO / WO under an indent — Garuda items and the ones that stay in SETU only */
let cngItems={};
function cngItemsLoad(id,force){ const c=cngItems[id]; if(!force&&c&&(c.busy||Date.now()-c.at<30000)) return; cngItems[id]={at:c?c.at:0,rows:c?c.rows:null,busy:true};
  rpc('cng_po_items',{p_request:id},true).then(r=>{ cngItems[id]={at:Date.now(),rows:Array.isArray(r)?r:[],busy:false}; if(ROUTE.name==='flowdetail'&&ROUTE.id===id&&!typingInView()&&!$('.veil')) render(); },()=>{ cngItems[id]={at:Date.now(),rows:(c&&c.rows)||[],busy:false}; }); }
function cngItemsHTML(f){ cngItemsLoad(f.id); const c=cngItems[f.id], rows=(c&&c.rows)||null; if(rows&&!rows.length) return '';
  const g=rows?rows.filter(r=>r.garuda).length:0;
  return '<div class="card" id="fl-poitems" style="margin-bottom:12px"><div class="row" style="padding:12px 16px;gap:8px;flex-wrap:wrap;align-items:center"><b style="flex:1">Items on this PO / WO</b>'+(rows?'<span class="tag t-ok">'+g+' to Garuda</span>'+(rows.length-g?'<span class="tag t-hold">'+(rows.length-g)+' not a Garuda item</span>':''):'')+'</div>'+
    (rows==null?'<div class="hint" style="padding:0 16px 12px">Loading…</div>'
      :'<table class="cards"><thead><tr><th>Item</th><th>Qty</th><th>Rate</th><th></th></tr></thead><tbody>'+rows.map(r=>'<tr><td><b>'+esc(r.item_name||r.item_code)+'</b>'+(r.item_code?'<div class="hint num">'+esc(r.item_code)+'</div>':'')+'</td><td class="num">'+esc(String(Number(r.qty)||0))+' '+esc(r.unit||'')+'</td><td class="num">'+esc(r.rate||'—')+'</td><td style="text-align:right">'+(r.garuda?'<span class="tag t-ok">Garuda</span>':'<span class="tag t-hold">Not a Garuda item</span>')+'</td></tr>').join('')+'</tbody></table>'+
       (rows.length-g?'<div class="hint" style="padding:8px 16px 12px">Items marked “Not a Garuda item” stay on this PO in SETU. They get no received quantity, no QR stickers and no stock.</div>':''))+'</div>'; }
const SETU_FLOWS=()=>DB.flows.filter(f=>!isDirectFlow(f));          // what SETU's own lists show
const canRaiseDirect=()=>!!(ME&&(ME.owner||ME.admin||ME.cngPo));    // "Can raise CNG PO/WO" tick
let garDock={inward:[],approvals:[],pos:[],grns:[],at:0,loading:false,err:''};
let garudaInwardQ='', garudaInwardVen='', garudaInwardFrom='', garudaInwardTo='', garudaPoQ='', garudaPoAll=false, garudaGrnAll=false;
const garDockTab=()=>['procurement','inward','approvals'].indexOf(garudaTab)>-1;
async function loadDock(force){
  if(garDock.loading) return;
  if(!force&&Date.now()-garDock.at<15000) return;
  garDock.loading=true; garDock.err='';
  try{ const [a,b,c,d]=await Promise.all([rpc('cng_inward_lines'),rpc('cng_garuda_approvals'),rpc('cng_po_list'),rpc('cng_grn_recent')]);
    garDock={inward:a||[],approvals:b||[],pos:c||[],grns:d||[],at:Date.now(),loading:false,err:''}; }
  catch(e){ garDock.loading=false; garDock.err=(e&&e.message)||'Could not load.'; garDock.at=Date.now(); }
  if(ROUTE.name==='garuda') render();
}
// best-effort match of a PDF line description to a master item (same rule as the flow step)
/* Matching a PO description to the CNG item master — shared by the SETU PO step, Garuda "Raise PO" and the
   mass upload. Scored word-by-word: sizes (1/4, 1/2, 3/4, 0.065) must match exactly, spelling slips
   (FERULE/FERRULE, GUAGE/GAUGE) and plurals still count. Only a sure match (≥0.7) is filled in; a weaker
   one is offered as "closest" for the preparer to tap; nothing is guessed silently. */
const PO_UNITS=['NOS','SET','PCS','KG','MTR','LTR','UNIT'];
const garNorm=s=>String(s||'').toUpperCase().replace(/½/g,' 1/2 ').replace(/¼/g,' 1/4 ').replace(/¾/g,' 3/4 ').replace(/[“”″"]|''|´´|``/g,' ').replace(/\bINCH(ES)?\b/g,' ').replace(/[^A-Z0-9\/.]+/g,' ').replace(/\s+/g,' ').trim();
const garToks=s=>garNorm(s).split(' ').filter(Boolean).map(t=>t.replace(/\.$/,'')).filter(t=>t&&!/^(AND|FOR|OF|THE|WITH)$/.test(t));
const garLev=(a,b)=>{ if(a===b) return 0; const m=a.length,n=b.length; if(Math.abs(m-n)>2) return 9; let p=[...Array(n+1).keys()]; for(let i=1;i<=m;i++){ const c=[i]; for(let j=1;j<=n;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; } return p[n]; };
const garSim=(a,b)=>{ if(a===b) return 1; if(/\d/.test(a)||/\d/.test(b)) return 0;
  const sa=a.replace(/S$/,''), sb=b.replace(/S$/,''); if(sa===sb&&sa.length>2) return 0.95;
  const L=Math.min(a.length,b.length); if(L>=5&&garLev(a,b)<=(L>=8?2:1)) return 0.85;
  if(L>=4&&(a.startsWith(b)||b.startsWith(a))) return 0.7; return 0; };
const garW=t=>/\d/.test(t)?1.6:t.length<=2?0.35:1;
const garIsSize=t=>/^\d+(\/\d+)?(\.\d+)?$/.test(t);
function garScore(A,B){
  if(!A.length||!B.length) return 0; if(A.join('')===B.join('')) return 1;   // same words (spacing ignored: MOTHER BOARD = MOTHERBOARD)
  const used=new Set(); let got=0,tot=0;
  for(const a of A){ const w=garW(a); tot+=w; let best=0,bi=-1; B.forEach((b,i)=>{ if(used.has(i)) return; const x=garSim(a,b); if(x>best){best=x;bi=i;} }); if(best>0){ got+=w*best; used.add(bi); } }
  let btot=0,bgot=0; B.forEach((b,i)=>{ const w=garW(b); btot+=w; if(used.has(i)) bgot+=w; });
  let sc=0.6*(got/tot)+0.4*(btot?bgot/btot:0);
  const sa=A.filter(garIsSize), sb=B.filter(garIsSize); if(sa.some(t=>!sb.includes(t))||sb.some(t=>!sa.includes(t))) sc=Math.min(sc,0.6);
  return sc;
}
let _garTok={src:null,map:null};
function garItemToks(list){ if(_garTok.src!==list){ _garTok={src:list,map:new Map(list.map(i=>[i.code,garToks(i.name)]))}; } return _garTok.map; }
function garMatchItem(desc){ const list=DB.garudaItems||[], A=garToks(desc); if(!A.length||!list.length) return null;
  const toks=garItemToks(list); let best=null,bs=0;
  for(const it of list){ const B=toks.get(it.code); if(!B||!B.length) continue; const x=garScore(A,B); if(x>bs||(x===bs&&best&&(it.name||'').length<(best.name||'').length)){bs=x;best=it;} }
  return best&&bs>=0.45?{item:best,score:bs,sure:bs>=0.7}:null; }
const garPoLineFrom=l=>{ const cm=String(l.desc||'').match(/\(([A-Z]\d{4,})\)/i), byCode=cm?garResolveItem(cm[1]):null;   // v170: an ERP code printed in the line wins
  const m=byCode?{item:byCode,score:1,sure:true}:garMatchItem(l.desc); return {code:m&&m.sure?m.item.code:'',name:m&&m.sure?m.item.name:'',desc:l.desc||'',qty:l.qty||'',unit:l.unit||'NOS',rate:l.rate||'',hint:m&&!m.sure?m.item:null}; };
/* one PO line as a labelled box: Item (master) · Order qty · Unit (drop-down) · Rate. cls = gpl | gm | po */
const garOtherNote=ln=>(ln.code||ln.desc)?'<span class="tag t-hold" style="font-size:10px">Not a Garuda item</span> stays on the PO in SETU only':'—';
function garPoLineHtml(cls,ln,at,dl,dis,canDel,other){
  const d=dis?' disabled':'', u=String(ln.unit||'NOS').toUpperCase(), units=PO_UNITS.includes(u)?PO_UNITS:PO_UNITS.concat([u]);
  return '<div class="po-line" style="border:1px solid var(--line);border-radius:8px;padding:8px;margin-top:6px">'+
    (ln.desc?'<div class="hint" style="margin-bottom:4px"><b>From PDF:</b> '+esc(ln.desc)+(ln.code?'':ln.hint?' <span class="tag t-hold" style="font-size:10px">not sure</span> closest: <button type="button" class="btn ghost sm '+cls+'-pick"'+at+' data-code="'+esc(ln.hint.code)+'" style="padding:0 6px">'+esc(ln.hint.name)+' ('+esc(ln.hint.code)+')</button>':(other?'':' <span class="tag t-hold" style="font-size:10px">pick the item</span>'))+'</div>':'')+
    '<div><label style="font-size:12px;margin:0 0 2px">'+(other?'Item — pick it from the Garuda master if it is there':'Item (CNG master)')+'</label><input class="'+cls+'-code"'+at+' type="text" list="'+dl+'" placeholder="'+(other?'Garuda code, or the item name':'code or name')+'" value="'+esc(ln.code)+'"'+d+'><div class="'+cls+'-name hint"'+at+' style="font-size:12px;min-height:16px">'+(ln.name?esc(ln.name)+(other?' <span class="tag t-ok" style="font-size:10px">Garuda</span>':''):other?garOtherNote(ln):'—')+'</div></div>'+
    '<div class="row" style="gap:8px;align-items:flex-end;flex-wrap:wrap;margin-top:4px">'+
    '<div><label style="font-size:12px;margin:0 0 2px">Order qty</label><input class="'+cls+'-qty"'+at+' type="number" min="0" step="any" value="'+esc(ln.qty)+'" style="width:96px"'+d+'></div>'+
    '<div><label style="font-size:12px;margin:0 0 2px">Unit</label><select class="'+cls+'-unit"'+at+' style="width:92px"'+d+'>'+units.map(x=>'<option'+(x===u?' selected':'')+'>'+x+'</option>').join('')+'</select></div>'+
    '<div><label style="font-size:12px;margin:0 0 2px">Rate</label><input class="'+cls+'-rate"'+at+' type="text" inputmode="decimal" placeholder="per unit" value="'+esc(ln.rate)+'" style="width:110px"'+d+'></div>'+
    (canDel?'<button class="btn ghost sm '+cls+'-del"'+at+' type="button" style="color:var(--stop);padding:0 8px;margin-bottom:8px">×</button>':'')+'</div></div>';
}
const garResolveItem=v=>{ const t=String(v||'').trim().toUpperCase(); return (DB.garudaItems||[]).find(x=>x.code===t)||null; };
const garStageTag=r=>'<span class="tag '+(r.status==='completed'?'t-ok':r.status==='running'?'t-prog':'t-wait')+'">'+esc(r.stage||r.status||'')+'</span>'+(r.direct?' <span class="tag t-hold" style="font-size:10px">DIRECT</span>':'');
const garDockHead=(title,sub)=>'<div style="margin-bottom:10px"><h3 style="margin:0">'+esc(title)+'</h3><p class="hint" style="margin:4px 0 0;max-width:720px">'+sub+'</p></div>';
function garDockState(){
  if(garDock.err) return '<div class="card pad"><p class="hint" style="margin:0;color:var(--stop)">'+esc(garDock.err)+'</p><button class="btn sm" id="gd-retry" style="margin-top:8px">Retry</button></div>';
  if(!garDock.at) return '<div class="card pad"><p class="hint" style="margin:0">Loading…</p></div>';
  return '';
}
const garNum=n=>esc(String(Number(n)||0));
/* ---- Procurement ---- */
function garProcurement(){
  const can=canRaiseDirect();
  let html=garDockHead('Purchase order','Raise a purchase order straight into Garuda — no indent needed. Raising a PO makes <b>no QR codes</b>; they are generated when the goods are received, for the quantity that actually came in. A raised PO appears under <b>Inward &amp; GRN</b>; after its GRN is approved the items show under <b>Processed</b>.');
  if(can) html+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:14px"><button class="btn primary" id="gp-raise">＋ Raise a PO</button><button class="btn" id="gp-upload">⬆ Upload a PO PDF</button><button class="btn" id="gp-mass">⬆ Mass upload — up to 10 PDFs</button><input type="file" id="gp-file" accept=".pdf" class="hide"></div>';
  else html+='<p class="hint" style="margin:0 0 12px">Only people ticked <b>Can raise CNG PO/WO</b> (and admins) can raise a PO here. You can still see what was raised.</p>';
  const st=garDockState(); if(st) return html+st;
  const today=DAY(), q=garudaPoQ.trim().toLowerCase();
  let rows=garDock.pos||[]; if(!garudaPoAll) rows=rows.filter(r=>istDay(r.raised_at)===today);
  if(q) rows=rows.filter(r=>((r.po_no||'')+' '+(r.item_name||'')+' '+(r.item_code||'')+' '+(r.vendor||'')+' '+(r.ref||'')).toLowerCase().includes(q));
  html+='<div class="card"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line);gap:10px;flex-wrap:wrap;align-items:center"><div><b>'+(garudaPoAll?'All purchase orders':'Raised today')+'</b><div class="hint">'+(garudaPoAll?'Every PO line on a CNG file, newest first.':'Only purchase orders raised today. Older ones are under View all.')+'</div></div><input id="gp-q" type="text" placeholder="Search PO, item, ERP or vendor" value="'+esc(garudaPoQ)+'" style="flex:1;min-width:200px"><button class="btn sm" id="gp-all">'+(garudaPoAll?'Today only':'View all')+'</button></div>'+
    '<table class="cards"><thead><tr><th>PO</th><th>Item</th><th>ERP</th><th>Vendor</th><th>In / ordered</th><th>Unit</th><th>Rate</th><th>Stage</th></tr></thead><tbody>'+
    (rows.length?rows.map(r=>'<tr data-del="po:'+esc(r.request_id)+'"><td><b class="num">'+esc(r.po_no||'—')+'</b><div class="hint">'+esc(r.ref||'')+'</div></td><td>'+esc(r.item_name||'')+'</td><td class="num hint">'+esc(r.item_code||'')+'</td><td class="hint">'+esc(r.vendor||'—')+'</td><td class="num">'+garNum(r.received)+' / '+garNum(r.ordered)+(Number(r.received)>0&&Number(r.received)<Number(r.ordered)?'<div><span class="tag t-hold" style="font-size:10px">Partly received</span></div>':'')+'</td><td class="hint">'+esc(r.unit||'')+'</td><td class="num hint">'+esc(r.rate||'—')+'</td><td>'+garStageTag(r)+'</td></tr>').join('')
    :'<tr><td colspan="8"><div class="empty" style="padding:18px"><p class="hint">'+(garudaPoAll?'No purchase orders yet.':'No purchase order raised today.')+'</p></div></td></tr>')+'</tbody></table></div>';
  return html;
}
/* ---- Inward & GRN ---- */
function garInward(){
  let html=garDockHead('Inward and GRN','A delivery can be part of the PO — 100 of 200 comes in now; the rest stays open, including other items on the same PO. Open a line to take its GRN. One QR sticker is made per unit received, once the GRN is approved.');
  html+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:12px"><button class="btn primary" id="gi-upload">⬆ Upload GRN</button><button class="btn" id="gi-allgrn">'+(garudaGrnAll?'GRN taken today':'View all GRN')+'</button><button class="btn sm" id="gd-refresh">↻ Refresh</button><input type="file" id="gi-file" accept=".pdf" class="hide"></div>';
  const st=garDockState(); if(st) return html+st;
  const q=garudaInwardQ.trim().toLowerCase(), ven=garudaInwardVen.trim().toLowerCase();
  let rows=garDock.inward||[];
  if(garudaInwardFrom) rows=rows.filter(r=>istDay(r.raised_at)>=garudaInwardFrom);
  if(garudaInwardTo) rows=rows.filter(r=>istDay(r.raised_at)<=garudaInwardTo);
  if(q) rows=rows.filter(r=>((r.po_no||'')+' '+(r.item_code||'')+' '+(r.item_name||'')+' '+(r.ref||'')).toLowerCase().includes(q));
  if(ven) rows=rows.filter(r=>(r.vendor||'').toLowerCase().includes(ven));
  const byReq={}, order=[]; rows.forEach(r=>{ if(!byReq[r.request_id]){ byReq[r.request_id]=[]; order.push(r.request_id); } byReq[r.request_id].push(r); });
  html+='<div class="card"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line);gap:8px;flex-wrap:wrap"><input id="gi-from" type="date" value="'+esc(garudaInwardFrom)+'" title="Raised from"><input id="gi-to" type="date" value="'+esc(garudaInwardTo)+'" title="Raised to"><input id="gi-q" type="text" placeholder="PO, Sr. no. or ERP" value="'+esc(garudaInwardQ)+'" style="flex:1;min-width:160px"><input id="gi-ven" type="text" placeholder="Vendor name" value="'+esc(garudaInwardVen)+'" style="flex:1;min-width:140px"></div>'+
    '<table class="cards"><thead><tr><th>PO</th><th>Item</th><th>ERP</th><th>Vendor</th><th>In / ordered</th><th>Unit</th><th>GRN by</th></tr></thead><tbody>'+
    (order.length?order.map(id=>{ const g=byReq[id]; return g.map((r,i)=>'<tr data-grnreq="'+esc(r.request_id)+'"'+(i===0?' data-del="po:'+esc(r.request_id)+'"':'')+' style="cursor:pointer">'+
        (i===0?'<td rowspan="'+g.length+'"><b class="num">'+esc(r.po_no||'—')+'</b><div class="hint">'+esc(r.ref||'')+(r.direct?' · Direct':'')+'</div><div class="hint">'+esc(fmtD(ts(r.raised_at)))+'</div></td>':'')+
        '<td>'+esc(r.item_name||'')+'</td><td class="num hint">'+esc(r.item_code||'')+'</td><td class="hint">'+esc(r.vendor||'—')+'</td><td class="num">'+garNum(r.received)+' / '+garNum(r.ordered)+(Number(r.received)>0&&Number(r.received)<Number(r.ordered)?'<div><span class="tag t-hold" style="font-size:10px">Partly received</span></div>':'')+'</td><td class="hint">'+esc(r.unit||'')+'</td>'+
        (i===0?'<td rowspan="'+g.length+'" class="hint">'+esc(r.taker||'—')+(r.can_take?'<div><span class="tag t-ok">tap to take the GRN</span></div>':'')+'</td>':'')+'</tr>').join(''); }).join('')
    :'<tr><td colspan="7"><div class="empty" style="padding:18px"><p class="hint">Nothing is waiting for a GRN.</p></div></td></tr>')+'</tbody></table></div>';
  const today=DAY(); let gr=garDock.grns||[]; if(!garudaGrnAll) gr=gr.filter(x=>istDay(x.taken_at)===today);
  html+='<div style="margin-top:18px"><b>'+(garudaGrnAll?'All GRNs taken':'GRN taken today')+'</b></div>'+
    (gr.length?'<div class="card" style="margin-top:8px"><table class="cards"><thead><tr><th>GRN</th><th>PO</th><th>Item</th><th>Qty</th><th>Taken</th><th>Stage</th></tr></thead><tbody>'+gr.map(x=>'<tr data-del="grn:'+esc(x.request_id+'|'+(x.grn_no||'')+'|'+(x.item_code||''))+'"><td><b class="num">'+esc(x.grn_no||'—')+'</b><div class="hint">'+esc(x.invoice_no||'')+'</div></td><td class="num hint">'+esc(x.po_no||'—')+'</td><td>'+esc(x.item_name||x.item_code||'')+' <span class="hint num">'+esc(x.item_code||'')+'</span></td><td class="num">'+garNum(x.accepted_qty)+(x.minted?' <span class="tag t-ok" style="font-size:10px">QR</span>':'')+'</td><td class="hint meta">'+esc(fmtDT(ts(x.taken_at)))+(x.taken_by?'<br>'+esc(x.taken_by):'')+'</td><td>'+garStageTag(x)+'</td></tr>').join('')+'</tbody></table></div>'
    :'<p class="hint" style="margin:6px 0 0">'+(garudaGrnAll?'No GRN taken yet.':'Nothing received today yet.')+'</p>');
  return html;
}
/* ---- Approvals ---- */
function garApprovals(){
  let html=garDockHead('Approvals','GRNs waiting for approval — Bangalore first, then Rohit (HO). Tap a GRN to see every item, quantity and photo before you act. After the final approval the QR codes are generated and the items appear under Processed.');
  html+='<div class="row" style="gap:8px;margin-bottom:12px"><button class="btn sm" id="gd-refresh">↻ Refresh</button></div>';
  const st=garDockState(); if(st) return html+st;
  const rows=garDock.approvals||[];
  html+='<div class="card"><table class="cards"><thead><tr><th>File</th><th>PO · GRN</th><th>Vendor</th><th>Items</th><th>Step</th><th>With</th><th></th></tr></thead><tbody>'+
    (rows.length?rows.map(r=>'<tr data-grev="'+esc(r.step_id)+'" data-del="req:'+esc(r.request_id)+'" style="cursor:pointer"><td><b class="num">'+esc(r.ref||'')+'</b>'+(r.direct?' <span class="tag t-hold" style="font-size:10px">DIRECT</span>':'')+'<div class="hint">'+esc(r.raised_by||'')+' · '+esc(fmtD(ts(r.raised_at)))+'</div></td><td class="num hint">'+esc(r.po_no||'—')+'<br>'+esc(r.grn_no||'—')+'</td><td class="hint">'+esc(r.vendor||'—')+'</td><td class="num">'+garNum(r.lines)+' line'+(Number(r.lines)===1?'':'s')+' · '+garNum(r.qty)+' pcs</td><td>'+esc(r.step_label||'')+(r.on_hold?'<div><span class="tag t-hold">On hold</span> <span class="hint">'+esc(r.hold_reason||'')+'</span></div>':'')+'</td><td class="hint">'+esc(r.approvers||'—')+'</td><td style="text-align:right">'+(r.mine?'<button class="btn sm primary" data-gact="'+esc(r.step_id)+'">Review &amp; act</button>':'<button class="btn sm" data-gact="'+esc(r.step_id)+'">View</button>')+'</td></tr>').join('')
    :'<tr><td colspan="7"><div class="empty" style="padding:18px"><p class="hint">Nothing is waiting for approval.</p></div></td></tr>')+'</tbody></table></div>';
  return html;
}
/* ---- dialogs ---- */
const garPoLine=()=>({code:'',name:'',desc:'',qty:'',unit:'NOS',rate:''});
function garPoDialog(pre){
  pre=pre||{};
  const po={no:pre.po_no||'',date:pre.po_date||'',vendor:pre.vendor||'',expected:pre.expected_date||'',lines:(pre.lines&&pre.lines.length?pre.lines:[garPoLine()]),pdf:pre.pdf||[]};
  modal({title:'Raise a purchase order',
    body:'<p class="hint" style="margin-top:0">Raising a PO makes no QR codes — those come at GRN, for the quantity received. Pick each item from the CNG master so the ERP code is set.</p>'+
      '<div class="grid g3" style="gap:10px"><div><label for="gp-no">PO number *</label><input id="gp-no" type="text" value="'+esc(po.no)+'" placeholder="PD26…"></div><div><label for="gp-ven">Vendor *</label><input id="gp-ven" type="text" value="'+esc(po.vendor)+'"></div><div><label for="gp-exp">Expected date</label><input id="gp-exp" type="date" value="'+esc(po.expected)+'"></div></div>'+
      '<div id="gp-lines" style="margin-top:10px"></div><button class="btn sm" id="gp-add" type="button" style="margin-top:8px">+ Add item</button>'+
      '<div style="margin-top:10px"><label>PO PDF <span class="hint">optional — attaching it fills the fields</span></label><div id="gp-pdf"></div></div>'+
      '<div id="gp-note" class="hint" style="margin-top:6px"></div><div id="gp-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div><datalist id="gp-items-dl"></datalist>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="gp-go">Raise PO</button>',
    onOpen:(mv,cl)=>{
      const dl=$('#gp-items-dl',mv), fillDl=()=>{ if(dl&&!dl.children.length) dl.innerHTML=(DB.garudaItems||[]).map(i=>'<option value="'+esc(i.code)+'">'+esc(i.name)+'</option>').join(''); };
      fillDl(); if(!garudaLoaded) loadGaruda().then(fillDl);
      $('#gp-no',mv).oninput=e=>po.no=e.target.value; $('#gp-ven',mv).oninput=e=>po.vendor=e.target.value; $('#gp-exp',mv).oninput=e=>po.expected=e.target.value;
      const paint=()=>{ const box=$('#gp-lines',mv); if(!box) return;
        box.innerHTML=po.lines.map((ln,i)=>garPoLineHtml('gpl',ln,' data-i="'+i+'"','gp-items-dl',false,po.lines.length>1)).join('');
        $$('.gpl-code',box).forEach(el=>el.oninput=e=>{ const i=+e.target.dataset.i, r=garResolveItem(e.target.value); po.lines[i].code=e.target.value.trim(); po.lines[i].name=r?r.name:''; const nm=box.querySelector('.gpl-name[data-i="'+i+'"]'); if(nm) nm.textContent=r?r.name:'—'; });
        $$('.gpl-pick',box).forEach(b=>b.onclick=()=>{ const ln=po.lines[+b.dataset.i]; ln.code=b.dataset.code; const r=garResolveItem(ln.code); ln.name=r?r.name:''; ln.hint=null; paint(); });
        $$('.gpl-qty',box).forEach(el=>el.oninput=e=>po.lines[+e.target.dataset.i].qty=e.target.value);
        $$('.gpl-unit',box).forEach(el=>el.onchange=el.oninput=e=>po.lines[+e.target.dataset.i].unit=e.target.value);
        $$('.gpl-rate',box).forEach(el=>el.oninput=e=>po.lines[+e.target.dataset.i].rate=e.target.value);
        $$('.gpl-del',box).forEach(el=>el.onclick=()=>{ po.lines.splice(+el.dataset.i,1); paint(); }); };
      paint();
      $('#gp-add',mv).onclick=()=>{ po.lines.push(garPoLine()); paint(); };
      uploader($('#gp-pdf',mv),po.pdf,{mode:'support',single:true,label:'Attach the PO PDF',onFile:async(file)=>{ if(!/\.pdf$/i.test(file.name)) return; const note=$('#gp-note',mv); if(note) note.textContent='Reading the PO…';
        try{ const r=await parseCngPO(file);
          if(r.po_no){ po.no=r.po_no; $('#gp-no',mv).value=r.po_no; } if(r.po_date) po.date=r.po_date;
          if(r.vendor){ po.vendor=r.vendor; $('#gp-ven',mv).value=r.vendor; }
          if(r.lines&&r.lines.length){ po.lines=r.lines.map(garPoLineFrom); paint(); }
          if(note) note.textContent=(r.lines&&r.lines.length?r.lines.length+' line(s) read — ':'Fields read — ')+'check each item is picked from the CNG master.'; }
        catch(e){ if(note) note.textContent='Could not read that PDF — enter the lines by hand.'; } }});
      $('#gp-go',mv).onclick=()=>{ const err=$('#gp-err',mv); err.textContent='';
        const bad=(DB.garudaItems||[]).length?po.lines.find(l=>l.code&&!garResolveItem(l.code)):null;
        if(bad) return err.textContent='"'+bad.code+'" is not in the CNG item master — pick an item from the list.';
        const lines=po.lines.filter(l=>l.code&&Number(l.qty)>0).map(l=>({item_code:String(l.code).trim().toUpperCase(),unit:l.unit||'NOS',order_qty:Number(l.qty),rate:l.rate||''}));
        if(!po.no.trim()) return err.textContent='Enter the PO number.';
        if(!po.vendor.trim()) return err.textContent='Enter the vendor.';
        if(!lines.length) return err.textContent='Add at least one item (from the CNG master) with an order quantity.';
        cl(); flowPinThen(async()=>{ busy(true);
          try{ await rpc('cng_direct_po_raise',{p_po:{po_no:po.no.trim(),vendor:po.vendor.trim(),po_date:po.date||'',expected_date:po.expected||'',site:''},p_lines:lines,p_pin:flowCall._pin,p_files:filesPayload(po.pdf)});
            toast('PO '+po.no.trim()+' raised — it is now under Inward & GRN.','ok'); garudaTab='inward'; paintNav(); await loadDock(true); try{ await load(['flows','notif']); }catch(_){} render(); }
          catch(e){ fail(e); } finally{ busy(false); } }); };
    }});
}
function garPoMassDialog(){
  const state={items:[]};
  const ready=p=>!p.done&&!!p.po_no.trim()&&!!p.vendor.trim()&&p.lines.length>0&&p.lines.every(l=>garResolveItem(l.code)&&Number(l.qty)>0);
  modal({title:'Mass upload — up to 10 PO PDFs',
    body:'<p class="hint" style="margin-top:0">Pick up to 10 PO PDFs. Each one is read and shown below with its items matched to the CNG master where possible — fill in any blank item or vendor before raising. Each PDF becomes its own purchase order; raising is signed once with your PIN.</p>'+
      '<input type="file" id="gm-files" accept=".pdf" multiple style="width:auto"><div id="gm-list" style="margin-top:10px"></div><div id="gm-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div><datalist id="gm-items-dl"></datalist>',
    footer:'<button class="btn" data-x>Close</button><button class="btn primary" id="gm-go" disabled>Raise all ready POs</button>',
    onOpen:(mv,cl)=>{
      const dl=$('#gm-items-dl',mv), fillDl=()=>{ if(dl&&!dl.children.length) dl.innerHTML=(DB.garudaItems||[]).map(i=>'<option value="'+esc(i.code)+'">'+esc(i.name)+'</option>').join(''); };
      fillDl(); if(!garudaLoaded) loadGaruda().then(fillDl);
      const paint=()=>{ const box=$('#gm-list',mv); if(!box) return;
        box.innerHTML=state.items.map((p,i)=>'<div class="card pad" style="margin-top:8px;padding:10px">'+
          '<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><b style="flex:1;min-width:160px">'+esc(p.file.name)+'</b><span class="tag gm-status '+(p.done?'t-ok':ready(p)?'t-prog':'t-hold')+'" data-i="'+i+'">'+(p.done?'raised':ready(p)?'ready':'needs attention')+'</span></div>'+
          (p.err?'<div class="hint" style="color:var(--stop);margin-top:4px">'+esc(p.err)+'</div>':'')+
          '<div class="grid g3" style="gap:8px;margin-top:6px"><input class="gm-no" data-i="'+i+'" placeholder="PO number *" value="'+esc(p.po_no)+'"'+(p.done?' disabled':'')+'><input class="gm-ven" data-i="'+i+'" placeholder="Vendor *" value="'+esc(p.vendor)+'"'+(p.done?' disabled':'')+'><input class="gm-exp" data-i="'+i+'" type="date" value="'+esc(p.expected)+'"'+(p.done?' disabled':'')+'></div>'+
          p.lines.map((l,j)=>garPoLineHtml('gm',l,' data-i="'+i+'" data-j="'+j+'"','gm-items-dl',p.done,false)).join('')+
          (p.done?'':'<button class="btn sm gm-addline" data-i="'+i+'" type="button" style="margin-top:6px">+ Add item</button>')+'</div>').join('');
        const on=(cls,fn)=>$$('.'+cls,box).forEach(el=>el.onchange=el.oninput=e=>{ const p=state.items[+el.dataset.i], l=el.dataset.j!==undefined?p.lines[+el.dataset.j]:null; fn(p,l,e.target.value,el); const go=$('#gm-go',mv); if(go) go.disabled=!state.items.some(ready);
          const st=box.querySelector('.gm-status[data-i="'+el.dataset.i+'"]'); if(st&&!p.done){ const r=ready(p); st.textContent=r?'ready':'needs attention'; st.className='tag gm-status '+(r?'t-prog':'t-hold'); } });
        $$('.gm-pick',box).forEach(b=>b.onclick=()=>{ const ln=state.items[+b.dataset.i].lines[+b.dataset.j]; ln.code=b.dataset.code; const r=garResolveItem(ln.code); ln.name=r?r.name:''; ln.hint=null; paint(); });
        on('gm-no',(p,l,v)=>p.po_no=v); on('gm-ven',(p,l,v)=>p.vendor=v); on('gm-exp',(p,l,v)=>p.expected=v);
        on('gm-code',(p,l,v,el)=>{ l.code=v.trim(); const r=garResolveItem(v); l.name=r?r.name:''; const nm=box.querySelector('.gm-name[data-i="'+el.dataset.i+'"][data-j="'+el.dataset.j+'"]'); if(nm) nm.textContent=r?r.name:'—'; });
        on('gm-qty',(p,l,v)=>l.qty=v); on('gm-unit',(p,l,v)=>l.unit=v); on('gm-rate',(p,l,v)=>l.rate=v);
        $$('.gm-addline',box).forEach(b=>b.onclick=()=>{ state.items[+b.dataset.i].lines.push(garPoLine()); paint(); });
        const go=$('#gm-go',mv); if(go) go.disabled=!state.items.some(ready); };
      $('#gm-files',mv).onchange=async e=>{ const files=Array.from(e.target.files||[]).filter(f=>/\.pdf$/i.test(f.name)); const err=$('#gm-err',mv); err.textContent=''; e.target.value=''; if(!files.length) return;
        if(state.items.length+files.length>10) return err.textContent='Up to 10 PDFs at a time — '+state.items.length+' already added.';
        busy(true);
        for(const f of files){ const p={file:f,po_no:'',vendor:'',expected:'',lines:[],err:'',done:false};
          try{ const r=await parseCngPO(f); p.po_no=r.po_no||''; p.po_date=r.po_date||''; p.vendor=r.vendor||''; p.lines=(r.lines||[]).map(garPoLineFrom); }
          catch(x){ p.err='Could not read this PDF — fill it in by hand.'; }
          if(!p.lines.length) p.lines=[garPoLine()];
          state.items.push(p); }
        busy(false); paint(); };
      $('#gm-go',mv).onclick=()=>{ const todo=state.items.filter(ready); if(!todo.length) return; $('#gm-go',mv).disabled=true;
        flowPinThen(async()=>{ busy(true); let ok=0;
          for(const p of todo){
            try{ let files=[]; try{ const up=await uploadFile(p.file,'primary'); files=[{name:up.name,path:up.path,size:up.size,kind:'primary'}]; }catch(_){}
              await rpc('cng_direct_po_raise',{p_po:{po_no:p.po_no.trim(),vendor:p.vendor.trim(),po_date:p.po_date||'',expected_date:p.expected||'',site:''},p_lines:p.lines.map(l=>({item_code:String(l.code).trim().toUpperCase(),unit:l.unit||'NOS',order_qty:Number(l.qty),rate:l.rate||''})),p_pin:flowCall._pin,p_files:files});
              p.done=true; p.err=''; ok++; }
            catch(e){ p.err=((e&&e.message)||'Could not raise.').replace(/^.*?: /,''); } }
          busy(false); paint(); toast(ok+' PO'+(ok===1?'':'s')+' raised.',ok?'ok':'bad'); await loadDock(true); try{ await load(['flows','notif']); }catch(_){} }); };
    }});
}
function garGrnDialog(reqId,pre){
  pre=pre||{};
  const src=(garDock.inward||[]).filter(r=>r.request_id===reqId); if(!src.length) return toast('No open PO lines on this file.','bad');
  if(!src[0].can_take) return toast('This GRN is with '+(src[0].taker||'someone else')+' — only they can take it.','bad');
  const po=src[0];
  const g={no:pre.grn_no||'',date:pre.grn_date||DAY(),invoice:pre.invoice_no||'',invDate:pre.invoice_date||'',invPhoto:[],ewayPhoto:[],pdf:pre.pdf||[],
    lines:src.map(r=>({po_line_id:r.po_line_id,item_code:r.item_code,item_name:r.item_name,unit:r.unit,rate:r.rate,ordered:Number(r.ordered)||0,remaining:Number(r.remaining)||0,take:'',photo:[]}))};
  (pre.lines||[]).forEach(rl=>{ const pl=g.lines.find(p=>p.item_code===rl.code&&!p.take); if(pl) pl.take=String(Math.min(rl.qty,pl.remaining)); });
  modal({title:'GRN — PO '+(po.po_no||po.ref),
    body:'<div class="card pad" style="margin:0 0 12px;border-color:var(--indigo);padding:12px"><b>⬆ Upload GRN PDF</b> <span class="hint">— reads the GRN and fills the GRN / invoice numbers, dates and the quantity of each item</span><div id="gg-pdf" style="margin-top:8px"></div><div id="gg-note" class="hint" style="margin-top:6px"></div></div>'+
      (src.some(r=>r.later)?'<div class="banner hold" style="margin-bottom:10px"><div><b>Later delivery on this PO.</b><div class="hint">'+src.map(r=>esc(r.item_name||r.item_code)+': '+garNum(r.received)+' of '+garNum(r.ordered)+' already received').join(' · ')+'. This GRN goes for its own approval (Bangalore → Rohit HO) and its QR codes are made when it is approved.</div></div></div>':'')+
      '<p class="hint" style="margin-top:0">For each item, enter how many came in <b>now</b> (max = still open) and take a <b>photo of the material</b>. One QR sticker is made per unit received, when the GRN is approved. A delivery can be partial — the rest stays open.</p>'+
      '<div id="gg-lines"></div>'+
      '<div class="grid g2" style="gap:10px;margin-top:10px"><div><label for="gg-no">GRN number *</label><input id="gg-no" value="'+esc(g.no)+'"></div><div><label for="gg-date">GRN date *</label><input id="gg-date" type="date" value="'+esc(g.date)+'"></div><div><label for="gg-inv">Invoice number *</label><input id="gg-inv" value="'+esc(g.invoice)+'"></div><div><label for="gg-invdate">Invoice date *</label><input id="gg-invdate" type="date" value="'+esc(g.invDate)+'"></div></div>'+
      '<div class="grid g2" style="gap:10px;margin-top:10px"><div><label>Invoice photo *</label><div id="gg-invphoto"></div></div><div><label>E-way bill photo <span class="hint">optional</span></label><div id="gg-ewayphoto"></div></div></div>'+
      '<div id="gg-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Back to list</button><button class="btn primary" id="gg-go">Update</button>',
    onOpen:(mv,cl)=>{
      const gi=(id,set)=>{ const el=$(id,mv); if(el) el.oninput=e=>set(e.target.value); };
      gi('#gg-no',v=>g.no=v); gi('#gg-date',v=>g.date=v); gi('#gg-inv',v=>g.invoice=v); gi('#gg-invdate',v=>g.invDate=v);
      uploader($('#gg-invphoto',mv),g.invPhoto,{mode:'support',single:true,label:'Take / attach invoice photo'});
      uploader($('#gg-ewayphoto',mv),g.ewayPhoto,{mode:'support',single:true,label:'Take / attach e-way photo'});
      const paint=()=>{ const box=$('#gg-lines',mv); if(!box) return;
        box.innerHTML=g.lines.map((ln,i)=>'<div id="ggl-'+i+'" style="border:1px solid var(--line);border-radius:8px;padding:8px;margin-top:6px">'+
            '<div class="row" style="gap:8px;align-items:baseline;flex-wrap:wrap"><b style="flex:1;min-width:120px">'+esc(ln.item_name||ln.item_code)+'</b><span class="hint num">'+esc(ln.item_code)+'</span><span class="tag '+(ln.remaining>0?'t-ok':'t-hold')+'">open '+ln.remaining+' / '+ln.ordered+' '+esc(ln.unit||'')+'</span></div>'+
            '<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px"><label style="margin:0;font-size:12px" for="ggt-'+i+'">Take now</label><input id="ggt-'+i+'" class="gg-take" data-i="'+i+'" type="number" min="0" max="'+ln.remaining+'" value="'+esc(ln.take)+'" placeholder="'+ln.remaining+'" style="width:100px"><span class="hint">QR stickers: <b class="gg-qr" data-i="'+i+'">'+(Number(ln.take)||0)+'</b></span></div>'+
            '<div style="margin-top:6px"><label style="font-size:12px">Material photo * <span class="hint">needed for every item you take now</span></label><div id="ggp-'+i+'"></div></div></div>').join('');
        g.lines.forEach((ln,i)=>{ const m=$('#ggp-'+i,box); if(m) uploader(m,ln.photo,{mode:'support',single:true,label:'Take / attach the material photo'}); });
        $$('.gg-take',box).forEach(el=>el.oninput=e=>{ const i=+e.target.dataset.i, max=g.lines[i].remaining; let n=Number(e.target.value)||0; if(n>max){ n=max; e.target.value=max; } g.lines[i].take=e.target.value; const q=box.querySelector('.gg-qr[data-i="'+i+'"]'); if(q) q.textContent=n; }); };
      paint();
      uploader($('#gg-pdf',mv),g.pdf,{mode:'support',single:true,label:'Upload the GRN PDF',onFile:async(file)=>{ if(!/\.pdf$/i.test(file.name)) return; const note=$('#gg-note',mv); if(note) note.textContent='Reading the GRN…';
        try{ const r=await parseCngGRN(file);
          if(r.grn_no){ g.no=r.grn_no; $('#gg-no',mv).value=r.grn_no; } if(r.grn_date){ g.date=r.grn_date; $('#gg-date',mv).value=r.grn_date; }
          if(r.invoice_no){ g.invoice=r.invoice_no; $('#gg-inv',mv).value=r.invoice_no; } if(r.invoice_date){ g.invDate=r.invoice_date; $('#gg-invdate',mv).value=r.invoice_date; }
          let m=0; (r.lines||[]).forEach(rl=>{ const pl=g.lines.find(p=>p.item_code===rl.code&&!p.take); if(pl){ pl.take=String(Math.min(rl.qty,pl.remaining)); m++; } }); paint();
          if(note) note.textContent=(m?m+' line(s) matched to the PO — ':'GRN details read — ')+'check the quantities, then Update.'; }
        catch(e){ if(note) note.textContent='Could not read that GRN — enter the details by hand.'; } }});
      $('#gg-go',mv).onclick=()=>{ const err=$('#gg-err',mv); err.textContent='';
        const take=g.lines.filter(l=>Number(l.take)>0); if(!take.length) return err.textContent='Enter a "take now" quantity for at least one item.';
        if(!g.no.trim()) return err.textContent='Enter the GRN number.'; if(!g.date) return err.textContent='Enter the GRN date.';
        if(!g.invoice.trim()) return err.textContent='Enter the invoice number.'; if(!g.invDate) return err.textContent='Enter the invoice date.';
        if(!g.invPhoto.length) return err.textContent='Attach the invoice photo.';
        const miss=take.find(l=>!l.photo.length);
        if(miss){ const card=$('#ggl-'+g.lines.indexOf(miss),mv); if(card){ card.style.borderColor='var(--stop)'; try{ card.scrollIntoView({behavior:'smooth',block:'center'}); }catch(_){} }
          return err.textContent='Add the material photo for '+(miss.item_name||miss.item_code)+' — use the photo box under that item (scroll up).'; }
        const pth=list=>list&&list[0]?list[0].path:''; const inv=pth(g.invPhoto), eway=pth(g.ewayPhoto);
        const lots=take.map(l=>({po_line_id:l.po_line_id,item_code:l.item_code,order_qty:0,delivered_qty:Number(l.take),accepted_qty:Number(l.take),rate:l.rate||'',grn_no:g.no.trim(),grn_date:g.date,invoice_no:g.invoice.trim(),invoice_date:g.invDate,material_photo:pth(l.photo),invoice_photo:inv,eway_photo:eway,po_no:po.po_no||''}));
        const files=filesPayload(g.invPhoto).concat(filesPayload(g.ewayPhoto),filesPayload(g.pdf));
        cl(); flowPinThen(async()=>{ busy(true);
          try{ await rpc('cng_grn_take',{p_request:reqId,p_lots:lots,p_pin:flowCall._pin,p_files:files,p_remark:''});
            toast('GRN '+g.no.trim()+' taken — sent for approval.','ok'); await loadDock(true); try{ await load(['flows','notif']); }catch(_){} render(); }
          catch(e){ fail(e); } finally{ busy(false); } }); };
    }});
}
async function garGrnUpload(file){
  busy(true);
  try{ const r=await parseCngGRN(file); const po=(r.po_no||'').toUpperCase();
    const row=(garDock.inward||[]).find(x=>(x.po_no||'').toUpperCase()===po);
    if(!row){ busy(false); return toast(po?('No open PO '+po+' is waiting for a GRN.'):'Could not read the PO number from that GRN — open the PO line and attach the PDF there.','bad'); }
    let up=[]; try{ up=[await uploadFile(file,'primary')]; }catch(_){}
    busy(false); garGrnDialog(row.request_id,{grn_no:r.grn_no,grn_date:r.grn_date,invoice_no:r.invoice_no,invoice_date:r.invoice_date,lines:r.lines,pdf:up}); }
  catch(e){ busy(false); fail(e); }
}
async function garPoUpload(file){
  busy(true);
  try{ const r=await parseCngPO(file); let up=[]; try{ up=[await uploadFile(file,'primary')]; }catch(_){}
    busy(false);
    garPoDialog({po_no:r.po_no,po_date:r.po_date,vendor:r.vendor,lines:(r.lines||[]).map(garPoLineFrom),pdf:up}); }
  catch(e){ busy(false); fail(e); }
}

/* Processed — goods past both approvals, grouped by item; open an item to see/print its QRs */
function garProcessed(){
  const lots=DB.garudaLots||[], tags=DB.garudaTags||[];
  if(!lots.length) return '<div class="card pad"><p class="hint" style="margin:0">No GRNs processed yet. When a CNG GRN passes final HO approval, its items and QR codes appear here.</p></div>';
  const q=garudaProcQ.trim().toLowerCase();
  const byItem={};
  // 135: newest first (was oldest first in 131); "QR made / total ordered" — the total comes from the PO lines (cng_po_list), else the GRN's own order qty
  if(!garDock.at&&!garDock.loading) loadDock();
  const ordered={}, seenLine=new Set();
  (garDock.pos||[]).forEach(r=>{ const k=r.item_code+'|'+r.po_no+'|'+r.request_id; if(seenLine.has(k)) return; seenLine.add(k); ordered[r.item_code]=(ordered[r.item_code]||0)+(Number(r.ordered)||0); });
  lots.slice().sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||''))).forEach(l=>{ const g=byItem[l.item_code]=byItem[l.item_code]||{code:l.item_code,name:l.item_name||'',grns:[],pos:[],first:l.created_at||'',lotOrd:0}; g.last=l.created_at||g.last||'';
    if(l.grn_no&&g.grns.indexOf(l.grn_no)<0)g.grns.push(l.grn_no); if(l.po_no&&g.pos.indexOf(l.po_no)<0)g.pos.push(l.po_no); if(!l.po_line_id) g.lotOrd+=Number(l.order_qty)||0; });
  let items=Object.values(byItem).map(g=>({code:g.code,name:g.name,grns:g.grns,pos:g.pos,first:g.first,last:g.last||g.first,qrs:garCount(g.code).received,total:(ordered[g.code]||0)+g.lotOrd,mt:garMachineType(g.code)}));
  if(q) items=items.filter(g=>(g.code+' '+g.name+' '+g.grns.join(' ')+' '+g.pos.join(' ')).toLowerCase().includes(q)||tags.some(t=>t.item_code===g.code&&t.id.toLowerCase().includes(q)));
  items.sort((a,b)=>String(b.last).localeCompare(String(a.last))||a.code.localeCompare(b.code));   // v135: newest GRN on top, the first-ever entry at the bottom
  const head='<div class="card"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line);gap:10px;flex-wrap:wrap"><input id="g-procsearch" type="text" placeholder="Search item, ERP, PO, GRN or QR" value="'+esc(garudaProcQ)+'" style="flex:1;min-width:220px"><span class="tag t-prog" style="align-self:center">'+items.length+' item'+(items.length===1?'':'s')+'</span></div>';
  const cell=(arr,n)=>esc(arr.slice(0,n).join(', ')||'—')+(arr.length>n?' +'+(arr.length-n):'');
  const anyMt=items.some(g=>g.mt);
  const rows=items.length?items.map(g=>'<tr data-procitem="'+esc(g.code)+'" data-del="item:'+esc(g.code)+'" style="cursor:pointer"><td><b class="num">'+esc(g.code)+'</b></td><td>'+esc(g.name)+'</td>'+(anyMt?'<td>'+(g.mt?'<span class="tag t-wait">'+esc(g.mt)+'</span>':'<span class="hint">—</span>')+'</td>':'')+'<td class="hint meta">'+cell(g.pos,3)+'</td><td class="hint meta">'+cell(g.grns,3)+'</td><td class="num"><b>'+g.qrs+'</b>'+(g.total?' / '+g.total+(g.qrs<g.total?'<div><span class="tag t-hold" style="font-size:10px">Partly received</span></div>':''):'')+'<div class="hint" style="font-size:10.5px">'+esc(g.first?fmtD(ts(g.first)):'')+'</div></td></tr>').join('')
    :'<tr><td colspan="6"><div class="empty" style="padding:18px"><p class="hint">No item matches.</p></div></td></tr>';
  return head+'<table class="cards"><thead><tr><th>Code</th><th>Item</th>'+(anyMt?'<th>Machine type</th>':'')+'<th>PO</th><th>GRN</th><th>QR made / total</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
/* Issue — send a QR out of the store (single or a range), and allot it at the station */
function garIssue(){
  const store=canGarudaStore()||ME.owner||ME.admin, site=canGarudaSite()||ME.owner||ME.admin;
  const tags=DB.garudaTags||[], inStore=tags.filter(t=>t.status==='in_store'), issued=tags.filter(t=>t.status==='issued');
  if(!store&&!site) return '<div class="card pad"><p class="hint" style="margin:0">You don’t have a Garuda work role. Ask an admin for <b>store</b> or <b>site</b> access to issue or allot.</p></div>';
  const mode=garudaIssueMode||'issue', inp=garudaIssueInput||'scan';
  let html='<p class="hint" style="margin:0 0 12px;max-width:680px">Issue sends the QR out of the warehouse. When it reaches the facility, scan it and mark it allotted. Issued history is under History.</p>';
  const wait=tags.filter(garAllotWait).length;
  html+=garSeg(mode,[['issue','Issue'],['allot','Allot at facility']].concat(allotOkCan()?[['approve','Approve allotments'+(allotOkRows().length?' ('+allotOkRows().length+')':'')]]:[]),'data-issmode');
  if(mode==='approve'&&allotOkCan()) return html+allotOkHTML();
  html+=garSeg(inp,[['scan','Scan'],['manual','Select manually']],'data-issinput');
  if(mode==='allot'&&wait&&!allotOkCan()) html+='<div class="banner hold" style="margin-bottom:12px"><div><b>'+wait+' allotment'+(wait===1?' is':'s are')+' waiting for approval</b><div class="hint" style="color:var(--hold)">'+esc((DB.allotOk&&DB.allotOk.approvers)||'Saurabh Pandey / Vivek Sharma')+' approve'+(((DB.allotOk&&DB.allotOk.approvers)||'/').indexOf('/')>-1?'':'s')+' them (either one). Until then they cannot be marked consumed.</div></div></div>';
  if(mode==='allot'){
    const issued=(DB.garudaTags||[]).filter(t=>t.status==='issued');
    if(inp==='scan') return html+'<div class="card pad"><button class="btn primary" id="g-scan2">📷 Scan an issued QR to allot</button><div class="hint" style="margin-top:6px">Scan the QR once it reaches the facility. The details page opens after the scan.</div></div>';
    return html+'<div class="card"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line)"><h3 style="margin:0">Issued — ready to allot</h3><span class="tag t-prog" style="margin-left:auto">'+issued.length+'</span></div>'+
      '<table class="cards"><thead><tr><th>QR</th><th>Item</th><th>Station</th><th></th></tr></thead><tbody>'+
      (issued.length?issued.slice(0,200).map(t=>'<tr data-del="tag:'+esc(t.id)+'"><td class="num"><b>'+esc(garTagCode(t.id))+'</b></td><td>'+esc(t.item_code)+'</td><td class="hint">'+esc(t.station_no||'—')+'</td><td style="text-align:right"><button class="btn sm" data-tag="'+esc(t.id)+'">Allot</button></td></tr>').join('')
        :'<tr><td colspan="4"><div class="empty" style="padding:16px"><p class="hint">Nothing waiting to be allotted.</p></div></td></tr>')+'</tbody></table></div>';
  }
  // mode === 'issue'
  if(inp==='scan') return html+'<div class="card pad"><button class="btn primary" id="g-scan2">📷 Scan a QR to issue</button><div class="hint" style="margin-top:6px">Scan the QR in the store. The details page opens after the scan.</div></div>';
  if(store){
    html+='<div class="card pad" style="margin-bottom:12px"><h3 style="margin:0 0 4px">Issue a range</h3><p class="hint" style="margin:0 0 10px">Same series, up to 100 codes, all still in store. Leave “To” blank to issue just one.</p>'+
      '<div class="grid g2" style="gap:10px"><div><label for="ir-from">From QR</label><input id="ir-from" placeholder="GAR-DSP-00001" autocomplete="off" style="text-transform:uppercase"></div><div><label for="ir-to">To QR (optional)</label><input id="ir-to" placeholder="GAR-DSP-00010" autocomplete="off" style="text-transform:uppercase"></div>'+
      '<div><label for="ir-stn">Station</label><input id="ir-stn" list="cng-stn-dl2" placeholder="Station number" autocomplete="off"><datalist id="cng-stn-dl2">'+(DB.garudaStations||[]).map(s=>'<option value="'+esc(s.no)+'">'+esc(s.name)+'</option>').join('')+'</datalist></div>'+
      '<div><label for="ir-to2">Issued to</label><input id="ir-to2" type="text" placeholder="Person / technician taking it"></div>'+
      '<div><label for="ir-by">Issued by</label><input id="ir-by" type="text" value="'+esc((ME&&ME.name)||'')+'" placeholder="Who is issuing"></div>'+
      '<div><label for="ir-date">Issue date</label><input id="ir-date" type="date" value="'+esc(DAY())+'"></div></div>'+
      '<div class="row" style="margin-top:12px;gap:10px;align-items:center"><button class="btn primary" id="ir-go">Issue</button><span id="ir-err" class="hint" style="color:var(--stop)"></span></div></div>';
  }
  if(site){
    html+='<div class="card" style="margin-top:12px"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line)"><h3 style="margin:0">Issued — ready to allot at the station</h3><span class="tag t-prog" style="margin-left:auto">'+issued.length+'</span></div>'+
      '<table class="cards"><thead><tr><th>QR</th><th>Item</th><th>Station</th><th></th></tr></thead><tbody>'+
      (issued.length?issued.slice(0,200).map(t=>'<tr data-del="tag:'+esc(t.id)+'"><td class="num"><b>'+esc(t.id)+'</b></td><td>'+esc(t.item_code)+'</td><td class="hint">'+esc(t.station_no||'—')+'</td><td style="text-align:right"><button class="btn sm" data-tag="'+esc(t.id)+'">Allot</button></td></tr>').join('')
        :'<tr><td colspan="4"><div class="empty" style="padding:16px"><p class="hint">Nothing waiting to be allotted.</p></div></td></tr>')+'</tbody></table></div>';
  }
  return html;
}
/* Exchange / Consumed — on site the old part is marked consumed, then the
   warehouse accepts the same QR back. Toggle picks which stage you are at. */
/* Item — every item with its warehouse counts */
function garItems(){
  if(garudaItemSel) return garItemDetail(garudaItemSel);
  const items=DB.garudaItems||[], tags=DB.garudaTags||[], q=garudaItemQ.trim().toLowerCase();
  const inStoreOf=code=>garCount(code).s.in_store||0;
  const totStore=tags.filter(t=>t.status==='in_store').length, totIssued=tags.filter(t=>t.status==='issued').length;
  const outTypes=items.filter(i=>inStoreOf(i.code)===0).length;
  const types=[...new Set(items.map(i=>i.type).filter(Boolean))].sort();
  let list=items.filter(i=>!q||(i.code+' '+i.name+' '+(i.type||'')).toLowerCase().includes(q));
  if(garudaItemType) list=list.filter(i=>i.type===garudaItemType);
  const shown=list.slice(0,400);
  const tiles='<div class="grid g4" style="gap:10px;margin-bottom:14px">'+garTile('Items',items.length)+garTile('In store',totStore)+garTile('Issued',totIssued)+garTile('Out of stock',outTypes)+'</div>';
  const bar='<div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:12px"><input id="g-isearch" type="text" placeholder="Search item name or code" value="'+esc(garudaItemQ)+'" style="flex:1;min-width:200px"><select id="g-itype" style="width:auto"><option value="">All types</option>'+types.map(t=>'<option '+(garudaItemType===t?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></div>';
  const mini=(lbl,val)=>'<div style="flex:1;min-width:0"><div style="font-size:16px;font-weight:800;line-height:1">'+val+'</div><div class="hint" style="font-size:9.5px;letter-spacing:.03em">'+lbl+'</div></div>';
  const cards=shown.length?('<div class="grid g4" style="gap:10px">'+shown.map(i=>{const s=garStock(i.code);
    return '<div class="gar-card" data-itemsel="'+esc(i.code)+'" style="cursor:pointer;border:1px solid var(--line);border-radius:12px;padding:13px;background:var(--surface)"><div class="hint num" style="font-size:11px">'+esc(i.code)+(garMachineType(i.code)?' · <span class="tag t-wait" style="font-size:10px">'+esc(garMachineType(i.code))+'</span>':'')+'</div><div style="font-weight:600;margin:3px 0 10px;min-height:38px">'+esc(i.name)+'</div><div class="row" style="gap:6px;text-align:center;border-top:1px solid var(--line);padding-top:9px">'+mini('OPENING',s.opening)+mini('RECV',s.received)+mini('ISSUED',s.issued)+'<div style="flex:1;min-width:0"><div style="font-size:16px;font-weight:800;line-height:1;color:'+(s.remaining>0?'var(--seal)':'var(--stop)')+'">'+s.remaining+'</div><div class="hint" style="font-size:9.5px;letter-spacing:.03em">REMAIN</div></div></div></div>';}).join('')+'</div>')
    :'<div class="card pad"><p class="hint" style="margin:0">No item matches.</p></div>';
  return tiles+bar+cards+(list.length>400?'<div class="hint" style="margin-top:10px">Showing the first 400 — search to narrow.</div>':'');
}
function garItemDetail(code){
  const tags=(DB.garudaTags||[]).filter(t=>t.item_code===code);
  const item=(DB.garudaItems||[]).find(i=>i.code===code)||{code:code,name:''};
  const s=garStock(code), c=st=>tags.filter(t=>t.status===st).length, consumed=c('consumed')+c('returned');
  const back='<button class="btn ghost sm" id="gi-back" style="margin-bottom:10px">← All items</button>';
  const hdr='<div class="hint" style="font-size:11px;letter-spacing:.06em">ALL ITEMS</div><h2 style="margin:2px 0 2px">'+esc(item.name||code)+'</h2><div class="hint num" style="margin-bottom:12px">'+esc(code)+(garMachineType(code)?' · Machine type: '+esc(garMachineType(code)):'')+'</div>';
  const tiles='<div class="grid g4" style="gap:10px;margin-bottom:8px">'+garTile('Opening',s.opening)+garTile('QR received',s.received)+garTile('QR issued',s.issued)+garTile('Remaining',s.remaining)+'</div>'+
    '<div class="grid g4" style="gap:10px;margin-bottom:14px">'+garTile('Consumed / back',consumed)+garTile('Still in store',c('in_store'))+garTile('Allotted',c('allotted'))+garTile('Total stock',s.total)+'</div>';
  const qd=garudaItemDetQ.trim().toLowerCase();
  const byGrn={}; tags.forEach(t=>{ const g=t.grn_no||'—'; (byGrn[g]=byGrn[g]||[]).push(t); });
  let groups=Object.keys(byGrn).map(g=>({grn:g,tags:byGrn[g]}));
  if(qd) groups=groups.map(gr=>({grn:gr.grn,tags:gr.tags.filter(t=>(gr.grn+' '+(t.station_no||'')+' '+t.id).toLowerCase().includes(qd))})).filter(gr=>gr.tags.length);
  const search='<input id="gi-search" type="text" placeholder="Search GRN, station or QR" value="'+esc(garudaItemDetQ)+'" style="width:100%;margin-bottom:12px">';
  const grp=groups.length?groups.map(gr=>'<div class="card pad" style="margin-bottom:12px"><div class="row" style="flex-wrap:wrap;gap:8px;align-items:center"><b>GRN '+esc(gr.grn)+' · '+gr.tags.length+' QR in</b><span class="tag t-ok" style="margin-left:auto">'+gr.tags.filter(t=>t.status==='in_store').length+' in store</span><button class="btn sm" data-grnqr="'+esc(code)+'~'+esc(gr.grn)+'">View / download QRs</button></div><div class="hint" style="margin-top:6px">'+gr.tags.map(t=>esc(garTagCode(t.id))).slice(0,14).join(', ')+(gr.tags.length>14?' +'+(gr.tags.length-14):'')+'</div></div>').join('')
    :'<div class="card pad"><p class="hint" style="margin:0">No QR codes for this item yet.</p></div>';
  return back+hdr+tiles+search+grp;
}
/* Station — a box per station; open to see the QRs issued there */
function garStations(){
  const stations=DB.garudaStations||[], tags=DB.garudaTags||[];
  const atStn=no=>tags.filter(t=>t.station_no===no&&t.status!=='in_store');
  if(garudaStationSel){
    const st=stations.find(s=>s.no===garudaStationSel)||{no:garudaStationSel,name:''}, rows=atStn(garudaStationSel);
    const q=garudaStnItemQ.trim().toLowerCase(), mn=garudaStnMin!==''?parseFloat(garudaStnMin):null, mx=garudaStnMax!==''?parseFloat(garudaStnMax):null;
    const byItem={}; rows.forEach(t=>{ (byItem[t.item_code]=byItem[t.item_code]||[]).push(t); });
    let groups=Object.keys(byItem).map(code=>({code,tags:byItem[code],rep:byItem[code][0]}));
    if(q) groups=groups.filter(g=>(g.code+' '+(g.rep.item_name||'')+' '+g.tags.map(t=>t.id).join(' ')).toLowerCase().includes(q));
    if(mn!=null) groups=groups.filter(g=>(parseFloat(g.rep.rate)||0)>=mn);
    if(mx!=null) groups=groups.filter(g=>(parseFloat(g.rep.rate)||0)<=mx);
    const hdr='<button class="btn ghost sm" id="g-stnback" style="margin-bottom:10px">← All stations</button>'+
      '<div class="hint" style="font-size:11px;letter-spacing:.06em">ALL STATIONS</div><h2 style="margin:2px 0 2px">'+esc(st.no)+' · '+esc(st.name||'')+'</h2>'+
      '<div class="hint" style="margin-bottom:12px">'+rows.length+' QR issued here.</div>'+
      '<div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:12px"><input id="g-stnisearch" type="text" placeholder="Search item, ERP or QR" value="'+esc(garudaStnItemQ)+'" style="flex:2;min-width:200px"><input id="g-stnmin" type="number" placeholder="Min price ₹" value="'+esc(garudaStnMin)+'" style="flex:1;min-width:110px"><input id="g-stnmax" type="number" placeholder="Max price ₹" value="'+esc(garudaStnMax)+'" style="flex:1;min-width:110px"></div>';
    const cards=groups.length?groups.map(g=>'<div class="card pad" style="margin-bottom:12px"><div class="row" style="gap:8px;flex-wrap:wrap;align-items:baseline"><b>'+esc(g.rep.item_name||g.code)+'</b><span class="hint">'+esc(g.code)+' · '+g.tags.length+' QR · '+(g.rep.rate?'₹'+esc(g.rep.rate):'—')+' · '+esc(g.rep.issued_to||'—')+' · '+esc(g.rep.issued_at?String(g.rep.issued_at).slice(0,10):'—')+'</span><button class="btn sm" data-stnitemqr="'+esc(g.code)+'" style="margin-left:auto">View QRs</button></div><div style="margin-top:10px">'+garTagFields(g.rep)+'</div></div>').join('')
      :'<div class="card pad"><p class="hint" style="margin:0">Nothing issued to this station'+(q||mn!=null||mx!=null?' matches the filter':' yet')+'.</p></div>';
    return hdr+cards;
  }
  const q=garudaStnQ.trim().toLowerCase(), rows=stations.filter(s=>!q||(s.no+' '+s.name).toLowerCase().includes(q));
  return '<div class="card pad" style="margin-bottom:12px"><input id="g-ssearch" type="text" placeholder="Search station number or name" value="'+esc(garudaStnQ)+'" style="width:100%"></div>'+
    '<div class="gar-box">'+(rows.length?rows.map(s=>{const n=atStn(s.no).length; return '<div class="gar-tile" data-stn="'+esc(s.no)+'"><b>'+esc(s.no)+'</b><div class="hint">'+esc(s.name||'')+'</div><div class="tag t-ok" style="margin-top:8px">'+n+' QR</div></div>';}).join('')
      :'<p class="hint">No station matches.</p>')+'</div>';
}
/* QR management — two sub-tabs: Tag management (every QR, act on one) and
   Generation history (when each batch of stickers was minted from a GRN). */
function garQR(){
  const tab=garudaQrTab||'tags';
  const sub=(k,l)=>'<button data-qrtab="'+k+'" class="btn sm '+(tab===k?'primary':'ghost')+'">'+l+'</button>';
  const bar='<div class="gar-subtabs">'+sub('tags','Tag management')+sub('gen','Generation history')+'</div>';
  return bar+(tab==='gen'?garQrGen():garQrTags());
}
function garQrTags(){
  const tags=DB.garudaTags||[], q=garudaStockQ.trim().toLowerCase();
  const counts={}; tags.forEach(t=>counts[t.status]=(counts[t.status]||0)+1);
  const rows=tags.filter(t=>(garudaStockF==='all'||t.status===garudaStockF)&&(!q||(t.id+' '+t.item_code+' '+(t.item_name||'')+' '+(t.station_no||'')+' '+(t.issued_to||'')+' '+(t.po_no||'')+' '+(t.grn_no||'')).toLowerCase().includes(q))).slice(0,400);
  const chip=(k,label)=>'<button data-sf="'+k+'" class="btn sm '+(garudaStockF===k?'primary':'ghost')+'">'+esc(label)+(k!=='all'&&counts[k]?' '+counts[k]:'')+'</button>';
  return '<div class="card"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line);gap:8px;flex-wrap:wrap">'+
    chip('all','All ('+tags.length+')')+chip('in_store','In store')+chip('issued','Issued')+chip('allotted','Allotted')+chip('consumed','Consumed')+chip('returned','Returned')+
    '<input id="g-stocksearch" type="text" placeholder="Search QR, item, station, person, PO, GRN" value="'+esc(garudaStockQ)+'" style="flex:1;min-width:200px"></div>'+
    '<table class="cards"><thead><tr><th>QR code</th><th>Item</th><th>Status</th><th>Where</th><th></th></tr></thead><tbody>'+
    (rows.length?rows.map(t=>{const s=garSt(t); return '<tr data-del="tag:'+esc(t.id)+'"><td class="num"><b>'+esc(t.id)+'</b></td><td>'+esc(t.item_code)+' <span class="hint">'+esc(t.item_name||'')+'</span></td><td><span class="tag '+s[0]+'" style="font-size:11px">'+s[1]+'</span></td><td class="hint meta">'+esc(t.station_no||'—')+(t.issued_to?' · '+esc(t.issued_to):'')+'</td><td style="text-align:right"><button class="btn sm" data-tag="'+esc(t.id)+'">Open</button></td></tr>';}).join('')
      :'<tr><td colspan="5"><div class="empty" style="padding:18px"><p class="hint">No QR matches.</p></div></td></tr>')+
    '</tbody></table></div>';
}
/* Generation history — each GRN lot that minted a run of stickers, newest first */
function garQrGen(){
  const lots=DB.garudaLots||[], tags=DB.garudaTags||[], q=garudaStockQ.trim().toLowerCase();
  let rows=lots.filter(l=>l.series_from||l.accepted_qty);
  if(q) rows=rows.filter(l=>((l.item_code||'')+' '+(l.item_name||'')+' '+(l.grn_no||'')+' '+(l.po_no||'')+' '+(l.series_from||'')+' '+(l.series_to||'')).toLowerCase().includes(q));
  rows.sort((a,b)=>(ts(b.grn_date||0)-ts(a.grn_date||0))||String(b.grn_no||'').localeCompare(String(a.grn_no||'')));
  const n=rows.length;
  const body=n?rows.slice(0,400).map(l=>{ const minted=tags.filter(t=>t.lot_id===l.id).length, series=esc(l.series_from||'—')+((l.accepted_qty||0)>1&&l.series_to?' … '+esc(l.series_to):'');
    return '<tr data-del="lot:'+esc(l.id)+'"><td class="hint meta">'+esc(l.grn_date||'—')+'</td><td class="num"><b>'+esc(l.item_code||'—')+'</b> <span class="hint">'+esc(l.item_name||'')+'</span></td><td class="hint meta">GRN '+esc(l.grn_no||'—')+' · PO '+esc(l.po_no||'—')+'</td><td class="num">'+series+'</td><td class="num">'+(minted||l.accepted_qty||0)+'</td><td style="text-align:right"><button class="btn sm" data-genqr="'+esc(l.item_code||'')+'~'+esc(l.grn_no||'—')+'">View QRs</button></td></tr>';}).join('')
    :'<tr><td colspan="6"><div class="empty" style="padding:18px"><p class="hint">No QR codes have been generated yet.</p></div></td></tr>';
  return '<div class="card"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line);gap:10px;flex-wrap:wrap"><input id="g-stocksearch" type="text" placeholder="Search item, GRN, PO or QR series" value="'+esc(garudaStockQ)+'" style="flex:1;min-width:220px"><span class="tag t-prog" style="align-self:center">'+n+' batch'+(n===1?'':'es')+'</span></div>'+
    '<table class="cards"><thead><tr><th>Generated</th><th>Item</th><th>GRN · PO</th><th>QR series</th><th>Count</th><th></th></tr></thead><tbody>'+body+'</tbody></table></div>';
}
/* History — Issued and Consumed records (read-only). Issued shows both the
   warehouse Issue and the on-facility Allot; Consumed shows both the on-site
   Consume and the Warehouse accept-back, so the two halves of each exchange
   are visible side by side. */
function garHistory(){
  const tags=DB.garudaTags||[], q=garudaHistQ.trim().toLowerCase();
  const kinds={issued:['Issued','issued_at','issued_by_name','Issued (warehouse)','Nothing issued yet.'],allotted:['Allotted','allotted_at','allotted_by_name','Allotted (facility)','Nothing allotted yet.'],
    consumed:['Consumed','consumed_at','consumed_by_name','Consumed (on site)','Nothing consumed yet.'],returned:['Returned','returned_at','returned_by_name','Returned (warehouse)','Nothing returned yet.']};
  if(!kinds[garudaHistTab]) garudaHistTab='issued';
  const K=kinds[garudaHistTab];
  const sub=(k)=>{ const n=tags.filter(t=>t[kinds[k][1]]).length; return '<button data-hist="'+k+'" class="btn sm '+(garudaHistTab===k?'primary':'ghost')+'">'+kinds[k][0]+' <span class="hint" style="font-weight:400;color:inherit;opacity:.8">'+n+'</span></button>'; };
  const bar='<div class="gar-subtabs">'+['issued','allotted','consumed','returned'].map(sub).join('')+'</div>'+
    '<div class="card pad" style="margin-bottom:10px"><input id="g-histsearch" type="text" placeholder="Search QR, item, station or person" value="'+esc(garudaHistQ)+'" style="width:100%"></div>';
  const dd=(d,by)=>d?('<div>'+esc(fmtDT(ts(d)))+'</div>'+(by?'<div class="hint" style="font-size:10.5px">'+esc(by)+'</div>':'')):'<span class="hint">—</span>';
  let rows=tags.filter(t=>t[K[1]]);
  if(q) rows=rows.filter(t=>(t.id+' '+t.item_code+' '+(t.item_name||'')+' '+(t.station_no||'')+' '+(t.issued_to||'')+' '+(t[K[2]]||'')).toLowerCase().includes(q));
  rows.sort((a,b)=>ts(b[K[1]])-ts(a[K[1]]));
  const extra=garudaHistTab==='issued'?['Issued to',t=>esc(t.issued_to||'—')]:garudaHistTab==='consumed'?['Remark',t=>esc(t.consume_remark||'—')]:garudaHistTab==='allotted'?['Photo',t=>t.allot_photo?'📷':'—']:['Consumed on',t=>t.consumed_at?esc(fmtD(ts(t.consumed_at))):'—'];
  return bar+'<div class="card"><table class="cards"><thead><tr><th>QR</th><th>Item</th><th>Station</th><th>'+esc(K[3])+'</th><th>'+esc(extra[0])+'</th><th></th></tr></thead><tbody>'+
    (rows.length?rows.map(t=>'<tr data-del="tag:'+esc(t.id)+'"><td class="num"><b>'+esc(garTagCode(t.id))+'</b></td><td>'+esc(t.item_code)+' <span class="hint">'+esc(t.item_name||'')+'</span></td><td class="hint meta">'+esc(t.station_no||'—')+'</td><td class="meta">'+dd(t[K[1]],t[K[2]])+'</td><td class="meta">'+extra[1](t)+'</td><td style="text-align:right"><button class="btn sm" data-tag="'+esc(t.id)+'">Open</button></td></tr>').join('')
      :'<tr><td colspan="6"><div class="empty" style="padding:18px"><p class="hint">'+esc(K[4])+'</p></div></td></tr>')+'</tbody></table></div>';
}
/* Trace — the full life of one PO, item by item */
function garResolvePO(q){ if(!q) return ''; const Q=q.trim().toLowerCase(); const lots=DB.garudaLots||[], tags=DB.garudaTags||[];
  let hit=lots.find(l=>(l.po_no||'').toLowerCase()===Q)||lots.find(l=>(l.po_no||'').toLowerCase().includes(Q)||(l.grn_no||'').toLowerCase()===Q||(l.item_code||'').toLowerCase()===Q);
  if(hit) return hit.po_no;
  const tg=tags.find(t=>t.id.toLowerCase()===Q||(t.grn_no||'').toLowerCase()===Q||(t.item_code||'').toLowerCase()===Q); if(tg) return tg.po_no;
  hit=lots.find(l=>(l.item_name||'').toLowerCase().includes(Q)); return hit?hit.po_no:'';
}
/* Admin — masters (add/edit arrives in a later update) */
function garAdmin(){
  let tab=garudaAdminTab||'items'; if((tab==='users'||tab==='delete')&&!ME.owner) tab='items';
  if(tab==='users') return garAdminTabs(tab)+garUsersAdmin();
  if(tab==='delete') return garAdminTabs(tab)+garDeleteAdmin();
  const sub='<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:14px">'+(ME.owner?'<button class="btn sm" data-admtab="users">Users &amp; access</button>':'')+'<button class="btn sm '+(tab==='items'?'primary':'')+'" data-admtab="items">Item master</button><button class="btn sm '+(tab==='stations'?'primary':'')+'" data-admtab="stations">Station master</button>'+(ME.owner?'<button class="btn sm" data-admtab="delete">Delete data</button>':'')+'</div>';
  return sub+(tab==='stations'?garStationMaster():garItemMaster());
}
function garItemMaster(){
  const admin=!!(ME&&(ME.owner||ME.admin));
  const items=DB.garudaItems||[], q=garudaAdmQ.trim().toLowerCase();
  const types=[...new Set(items.map(i=>i.type).filter(Boolean))].sort();
  let list=items.filter(i=>!q||(i.code+' '+i.name+' '+(i.type||'')).toLowerCase().includes(q));
  if(garudaAdmType) list=list.filter(i=>i.type===garudaAdmType);
  const shown=list.slice(0,500);
  const addForm=admin?'<div class="card pad" style="margin-bottom:12px"><div class="hint" style="margin:0 0 10px">Stock sheet columns: Item code, Item name, Opening qty. Name & ERP everywhere else come from here.</div>'+
    '<div class="row" style="gap:8px;flex-wrap:wrap"><input id="ai-code" placeholder="Item code (ERP)" autocomplete="off" style="flex:1;min-width:120px;text-transform:uppercase"><input id="ai-name" placeholder="Item name" autocomplete="off" style="flex:2;min-width:160px"><input id="ai-type" placeholder="Type" autocomplete="off" style="flex:1;min-width:90px"><input id="ai-open" type="number" placeholder="Opening" autocomplete="off" style="width:110px"><button class="btn primary" id="ai-go">Add / update</button></div><div id="ai-err" class="hint" style="color:var(--stop);margin-top:6px"></div></div>':'';
  const bar='<div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:10px"><input id="adm-isearch" type="text" placeholder="Search item name or code" value="'+esc(garudaAdmQ)+'" style="flex:1;min-width:200px"><select id="adm-itype" style="width:auto"><option value="">All types</option>'+types.map(t=>'<option '+(garudaAdmType===t?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>'+(admin?'<button class="btn sm" id="adm-iexport">Export Excel</button><button class="btn sm" id="adm-iimport">Import Excel</button>':'')+'</div>';
  const rows=shown.length?shown.map(i=>{const s=garStock(i.code);
    return '<tr><td class="num"><b>'+esc(i.code)+'</b></td><td>'+esc(i.name)+'</td><td class="hint meta">'+esc(i.type||'—')+'</td><td class="hint meta">'+esc(i.partLife||'—')+'</td><td class="num">'+s.opening+'</td><td class="num">'+s.issued+'</td><td class="num">'+s.remaining+'</td>'+(admin?'<td style="text-align:right"><button class="btn ghost sm adm-irm" data-code="'+esc(i.code)+'" style="color:var(--stop)">Remove</button></td>':'<td></td>')+'</tr>';}).join('')
    :'<tr><td colspan="8"><div class="empty" style="padding:18px"><p class="hint">No item matches.</p></div></td></tr>';
  return addForm+bar+'<div class="card"><table class="cards"><thead><tr><th>Code</th><th>Name</th><th>Type</th><th>Life</th><th>Opening</th><th>Issued</th><th>Closing</th><th></th></tr></thead><tbody>'+rows+'</tbody></table>'+(list.length>500?'<div class="hint" style="padding:10px 16px">Showing the first 500 — search to narrow.</div>':'')+'</div>';
}
function garStationMaster(){
  const admin=!!(ME&&(ME.owner||ME.admin));
  const stations=DB.garudaStations||[], q=garudaAdmQ.trim().toLowerCase();
  const list=stations.filter(s=>!q||(s.no+' '+(s.name||'')).toLowerCase().includes(q));
  const addForm=admin?'<div class="card pad" style="margin-bottom:12px"><div class="hint" style="margin:0 0 10px">Station name and station number only. The issue station has to be one of these.</div>'+
    '<div class="row" style="gap:8px;flex-wrap:wrap"><input id="as-no" placeholder="Station number" autocomplete="off" style="flex:1;min-width:120px"><input id="as-name" placeholder="Station name" autocomplete="off" style="flex:2;min-width:180px"><button class="btn primary" id="as-go">Add / update</button></div><div id="as-err" class="hint" style="color:var(--stop);margin-top:6px"></div></div>':'';
  const bar='<div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:10px"><input id="adm-ssearch" type="text" placeholder="Search station number or name" value="'+esc(garudaAdmQ)+'" style="flex:1;min-width:200px">'+(admin?'<button class="btn sm" id="adm-sexport">Export Excel</button><button class="btn sm" id="adm-simport">Import Excel</button>':'')+'</div>';
  const rows=list.length?list.map(s=>'<tr><td class="num"><b>'+esc(s.no)+'</b></td><td>'+esc(s.name||'')+'</td>'+(admin?'<td style="text-align:right"><button class="btn ghost sm adm-srm" data-no="'+esc(s.no)+'" style="color:var(--stop)">Remove</button></td>':'<td></td>')+'</tr>').join('')
    :'<tr><td colspan="3"><div class="empty" style="padding:18px"><p class="hint">No station matches.</p></div></td></tr>';
  return addForm+bar+'<div class="card"><table class="cards"><thead><tr><th>Station no.</th><th>Station name</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
/* show an arbitrary set of QR stickers — scan from screen, tap one to open it, or print all */
function garQrDialog(title,tags){
  if(!tags||!tags.length) return toast('No QR codes for this item.','bad');
  modal({title:title,
    body:'<div class="hint" style="margin:0 0 10px">'+tags.length+' sticker'+(tags.length>1?'s':'')+(tags.some(t=>t.status==='allotted')?' · <b style="color:#16A34A">'+tags.filter(t=>t.status==='allotted').length+' allotted</b> (green)':'')+'. Tap a code to open it, or print them together.</div>'+
      '<div id="qr-grid" class="row" style="gap:12px;flex-wrap:wrap;justify-content:center"></div>',
    footer:'<button class="btn" data-x>Close</button><button class="btn primary" id="qr-print">Download all / print</button>',
    onOpen:(mv,cl)=>{ const grid=$('#qr-grid',mv), printCells=[];
      ensureQR().then(()=>{ tags.forEach(t=>{ const cell=document.createElement('div'); cell.className='qr-cell'; cell.style.cssText='text-align:center;padding:8px;border:1px solid var(--line);border-radius:8px;cursor:pointer';
          const box=document.createElement('div'); cell.appendChild(box);
          try{ new QRCode(box,{text:garTagUrl(t.id),width:118,height:118,correctLevel:QRCode.CorrectLevel.M}); }catch(e){}
          const cap=document.createElement('div'); cap.className='num'; cap.style.cssText='margin-top:6px;font-size:12px;font-weight:600'; cap.textContent=t.id; cell.appendChild(cap);
          // 131: every sticker shows where it is; an allotted (fitted) one is highlighted
          const stl=garSt(t), lab=document.createElement('div'); lab.style.cssText='margin-top:4px';
          lab.innerHTML='<span class="tag '+stl[0]+'" style="font-size:10.5px">'+esc(stl[1])+(t.status==='allotted'&&t.station_no?' · '+esc(t.station_no):'')+'</span>'; cell.appendChild(lab);
          if(t.status==='allotted'){ cell.style.borderColor='#16A34A'; cell.style.borderWidth='3px'; cell.style.background='#ECFDF3'; }
          cell.onclick=()=>{ cl(); setTimeout(()=>cngTagPanel(t.id),0); };
          grid.appendChild(cell);
          let durl=''; try{ const cv=box.querySelector('canvas'); durl=cv?cv.toDataURL('image/png'):((box.querySelector('img')||{}).src||''); }catch(e){}
          printCells.push('<div class="qr-cell"><img src="'+durl+'"><div>'+esc(t.id)+'</div></div>'); }); })
        .catch(()=>{ grid.innerHTML='<p class="hint">Could not load the QR renderer — reopen.</p>'; });
      if($('#qr-print',mv)) $('#qr-print',mv).onclick=()=>{ if(!printCells.length) return toast('Still rendering — try again.','bad');
        const w=window.open('','_blank'); if(!w) return toast('Allow pop-ups to print.','bad');
        w.document.write('<html><head><title>QR codes</title><style>body{font-family:sans-serif;display:flex;flex-wrap:wrap;gap:12px;padding:12px}.qr-cell{text-align:center;border:1px solid #ccc;border-radius:8px;padding:8px}.qr-cell img{width:118px;height:118px}.qr-cell div{font-size:12px;margin-top:6px;font-weight:600}</style></head><body>'+printCells.join('')+'</body></html>');
        w.document.close(); setTimeout(()=>{ try{ w.print(); }catch(e){} },500); };
    }});
}
/* Public QR page — what a RANDOM scanner (no SETU login) sees: item, vendor,
   issue date only. The same code inside the signed-in app opens the full panel. */
async function garPublicView(id){
  let data=null; try{ const r=await SB.rpc('cng_public_tag',{p_tag:garTagCode(id)}); data=r.data; }catch(e){}
  let el=document.getElementById('gpub'); if(el) el.remove();
  el=document.createElement('div'); el.id='gpub';
  el.style.cssText='position:fixed;inset:0;z-index:130;display:grid;place-items:center;background:#f6f7f9;padding:20px;overflow:auto';
  const row=(k,val)=>'<tr><td style="color:#536471;padding:4px 12px 4px 0;white-space:nowrap">'+k+'</td><td style="font-weight:600">'+esc(val||'—')+'</td></tr>';
  const inner = data
    ? '<div style="font-weight:800;letter-spacing:.32em;color:#0c3aa6;font-size:22px">S E T U</div><div style="color:#536471;font-size:13px;margin-bottom:16px">CNG part · Garuda</div>'+
      '<div style="text-align:left;border:1px solid #e3e6ea;border-radius:12px;padding:18px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.06)">'+
        '<div style="font-weight:700;font-size:18px;letter-spacing:.02em">'+esc(data.id)+'</div>'+
        '<table style="margin-top:12px;font-size:14px;width:100%;border-collapse:collapse">'+row('Item',data.item_name)+row('Vendor',data.vendor)+row('Issue date',data.issue_date)+'</table>'+
        '<div style="color:#536471;font-size:12.5px;margin-top:16px;border-top:1px solid #eef0f2;padding-top:12px">Signed-in SETU users see the full record — PO, GRN, rate, station and who issued it.</div>'+
      '</div>'
    : '<div style="font-weight:800;letter-spacing:.32em;color:#0c3aa6;font-size:22px">S E T U</div><div style="border:1px solid #e3e6ea;border-radius:12px;padding:20px;background:#fff;margin-top:16px;color:#536471">This QR code was not found.</div>';
  el.innerHTML='<div style="text-align:center;max-width:360px;width:100%">'+inner+'<div style="margin-top:18px"><button class="btn primary" id="gpub-go" style="width:100%">Open SETU</button></div></div>';
  document.body.appendChild(el);
  const b=document.getElementById('gpub-go'); if(b) b.onclick=()=>{ el.remove(); try{ history.replaceState(null,'',APP_URL); }catch(e){} if(ME){ render(); } else { hideSplash(); paintSignIn(); } };
}
function wireGaruda(v){
  if(!garudaLoaded&&!garudaLoading&&!garudaLoadError){ loadGaruda().then(()=>{ if(ROUTE.name==='garuda') render(); }); }
  if($('#gar-retry',v)) $('#gar-retry',v).onclick=()=>{ garudaLoadError=''; loadGaruda(true).then(()=>{ if(ROUTE.name==='garuda') render(); }); render(); };
  $$('[data-garchip]',v).forEach(b=>b.onclick=()=>garGo(b.dataset.garchip));
  if($('#gar-exit',v)) $('#gar-exit',v).onclick=garExit;
  if($('#g-scan',v)) $('#g-scan',v).onclick=()=>cngScanDialog();
  if($('#g-fab',v)) $('#g-fab',v).onclick=()=>cngScanDialog();
  { const on=$('.gar-chips button.on',v); if(on){ try{ on.scrollIntoView({block:'nearest',inline:'center'}); }catch(_){} } }
  garWireMedia(v);
  $$('[data-trq]',v).forEach(b=>b.onclick=()=>{ garudaTraceQ=b.dataset.trq; garTraceRun(garudaTraceQ); render(); });
  $$('[data-trline]',v).forEach(b=>b.onclick=()=>{ garTraceLine=garTraceLine===b.dataset.trline&&(garTraceData.lines||[]).length>1?'':b.dataset.trline; garTraceTag=''; render(); });
  if($('#gtr-tag',v)) $('#gtr-tag',v).onchange=e=>{ garTraceTag=e.target.value; render(); };
  $$('[data-grev]',v).forEach(tr=>tr.onclick=e=>{ if(e.target.closest('button')) return; const row=(garDock.approvals||[]).find(x=>x.step_id===tr.dataset.grev); if(row) garGrnReview(row); });
  if($('#g-scan2',v)) $('#g-scan2',v).onclick=()=>cngScanDialog();
  if($('#ir-go',v)) $('#ir-go',v).onclick=async()=>{
    const from=($('#ir-from',v).value||'').trim(), to=($('#ir-to',v).value||'').trim(), stn=($('#ir-stn',v).value||'').trim(), who=($('#ir-to2',v).value||'').trim(), by=($('#ir-by',v).value||'').trim(), dt=($('#ir-date',v).value||'')||null, err=$('#ir-err',v);
    err.textContent='';
    if(!from) return err.textContent='Enter the first QR.';
    if(!stn) return err.textContent='Choose a station.';
    if(!who) return err.textContent='Enter who it is issued to.';
    busy(true);
    try{ const n=await rpc('cng_issue_range',{p_from:garTagCode(from),p_to:to?garTagCode(to):garTagCode(from),p_station:stn,p_to_person:who,p_by_name:by,p_issue_date:dt}); await cngReload(); toast(n+' QR'+(n>1?'s':'')+' issued.','ok'); }
    catch(e){ err.textContent=(e.message||'').replace(/^.*?: /,''); }
    busy(false);
  };
  const wireSearch=(id,set)=>{ const el=$('#'+id,v); if(el) el.oninput=()=>{ set(el.value); const p=el.selectionStart; render(); const n=document.getElementById(id); if(n){n.focus();try{n.setSelectionRange(p,p);}catch(e){}} }; };
  wireSearch('g-procsearch',x=>garudaProcQ=x);
  wireSearch('g-isearch',x=>garudaItemQ=x);
  wireSearch('g-ssearch',x=>garudaStnQ=x);
  wireSearch('g-stocksearch',x=>garudaStockQ=x);
  wireSearch('g-histsearch',x=>garudaHistQ=x);
  wireSearch('gi-search',x=>garudaItemDetQ=x);
  // #5 Items: open an item card -> its detail, and GRN group -> its QRs
  $$('[data-itemsel]',v).forEach(b=>b.onclick=()=>{ garudaItemSel=b.dataset.itemsel; garudaItemDetQ=''; render(); });
  if($('#gi-back',v)) $('#gi-back',v).onclick=()=>{ garudaItemSel=''; render(); };
  const itype=$('#g-itype',v); if(itype) itype.onchange=()=>{ garudaItemType=itype.value; render(); };
  $$('[data-grnqr]',v).forEach(b=>b.onclick=()=>{ const [code,grn]=b.dataset.grnqr.split('~'); garQrDialog('QR — '+code+' · GRN '+grn,(DB.garudaTags||[]).filter(t=>t.item_code===code&&(t.grn_no||'—')===grn)); });
  $$('[data-procitem]',v).forEach(b=>b.onclick=()=>{ const code=b.dataset.procitem; garQrDialog('QR codes — '+code,(DB.garudaTags||[]).filter(t=>t.item_code===code)); });
  $$('[data-tag]',v).forEach(b=>b.onclick=()=>cngTagPanel(b.dataset.tag));
  $$('[data-sf]',v).forEach(b=>b.onclick=()=>{ garudaStockF=b.dataset.sf; render(); });
  $$('[data-qrtab]',v).forEach(b=>b.onclick=()=>{ garudaQrTab=b.dataset.qrtab; garudaStockQ=''; render(); });
  $$('[data-genqr]',v).forEach(b=>b.onclick=()=>{ const [code,grn]=b.dataset.genqr.split('~'); garQrDialog('QR — '+code+' · GRN '+grn,(DB.garudaTags||[]).filter(t=>t.item_code===code&&(t.grn_no||'—')===grn)); });
  $$('[data-stn]',v).forEach(b=>b.onclick=()=>{ garudaStationSel=b.dataset.stn; render(); });
  if($('#g-stnback',v)) $('#g-stnback',v).onclick=()=>{ garudaStationSel=''; garudaStnItemQ=''; garudaStnMin=''; garudaStnMax=''; render(); };
  wireSearch('g-stnisearch',x=>garudaStnItemQ=x);
  const smn=$('#g-stnmin',v); if(smn) smn.oninput=()=>{ garudaStnMin=smn.value; const p=smn.selectionStart; render(); const n=$('#g-stnmin'); if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}} };
  const smx=$('#g-stnmax',v); if(smx) smx.oninput=()=>{ garudaStnMax=smx.value; const p=smx.selectionStart; render(); const n=$('#g-stnmax'); if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}} };
  $$('[data-stnitemqr]',v).forEach(b=>b.onclick=()=>{ const code=b.dataset.stnitemqr; garQrDialog('QR — '+code+' · station '+garudaStationSel,(DB.garudaTags||[]).filter(t=>t.item_code===code&&t.station_no===garudaStationSel&&t.status!=='in_store')); });
  $$('[data-hist]',v).forEach(b=>b.onclick=()=>{ garudaHistTab=b.dataset.hist; render(); });
  // Issue section toggles (Issue / Allot, Scan / Manual) and Consumed stage (On site / Warehouse)
  $$('[data-issmode]',v).forEach(b=>b.onclick=()=>{ garudaIssueMode=b.dataset.issmode; if(garudaIssueMode==='approve') loadAllotOk().then(()=>{ if(ROUTE.name==='garuda'&&!$('.veil')) render(); }); render(); });
  wireAllotOk(v);
  $$('[data-issinput]',v).forEach(b=>b.onclick=()=>{ garudaIssueInput=b.dataset.issinput; render(); });
  $$('[data-constage]',v).forEach(b=>b.onclick=()=>{ garudaConsumeStage=b.dataset.constage; render(); });
  // Garuda Admin masters (item / station)
  $$('[data-garcol]',v).forEach(b=>b.onclick=()=>garGo(b.dataset.garcol));
  $$('[data-admtab]',v).forEach(b=>b.onclick=()=>{ garudaAdminTab=b.dataset.admtab; garudaAdmQ=''; garudaAdmType=''; render(); });
  wireGarUsers(v);
  garDelWire(v);
  wireSearch('adm-isearch',x=>garudaAdmQ=x); wireSearch('adm-ssearch',x=>garudaAdmQ=x);
  const aty=$('#adm-itype',v); if(aty) aty.onchange=()=>{ garudaAdmType=aty.value; render(); };
  if($('#ai-go',v)) $('#ai-go',v).onclick=async()=>{ const code=($('#ai-code',v).value||'').trim(), name=($('#ai-name',v).value||'').trim(), err=$('#ai-err',v);
    err.textContent=''; if(!code) return err.textContent='Enter the item code.'; if(!name) return err.textContent='Enter the item name.';
    $('#ai-go',v).disabled=true;
    try{ await rpc('cng_item_save',{p_code:code,p_name:name,p_type:($('#ai-type',v).value||'').trim(),p_opening:parseInt($('#ai-open',v).value||'0',10)||0}); await cngReload(); toast('Item saved.','ok'); render(); }
    catch(e){ $('#ai-go',v).disabled=false; err.textContent=(e.message||'').replace(/^.*?: /,''); } };
  if($('#as-go',v)) $('#as-go',v).onclick=async()=>{ const no=($('#as-no',v).value||'').trim(), name=($('#as-name',v).value||'').trim(), err=$('#as-err',v);
    err.textContent=''; if(!no) return err.textContent='Enter the station number.';
    $('#as-go',v).disabled=true;
    try{ await rpc('cng_station_save',{p_no:no,p_name:name}); await cngReload(); toast('Station saved.','ok'); render(); }
    catch(e){ $('#as-go',v).disabled=false; err.textContent=(e.message||'').replace(/^.*?: /,''); } };
  $$('.adm-irm',v).forEach(b=>b.onclick=()=>garConfirmRemove('item',b.dataset.code));
  $$('.adm-srm',v).forEach(b=>b.onclick=()=>garConfirmRemove('station',b.dataset.no));
  if($('#adm-iexport',v)) $('#adm-iexport',v).onclick=garItemsExport;
  if($('#adm-sexport',v)) $('#adm-sexport',v).onclick=garStationsExport;
  if($('#adm-iimport',v)) $('#adm-iimport',v).onclick=()=>garImportExcel('item');
  if($('#adm-simport',v)) $('#adm-simport',v).onclick=()=>garImportExcel('station');
  // Download report page
  $$('.garrep-range',v).forEach(b=>b.onclick=()=>{ garudaRepRange=b.dataset.range; garudaRepFrom=''; garudaRepTo=''; render(); });
  wireSearch('rep-q',x=>garudaRepQ=x);
  const rstn=$('#rep-stn',v); if(rstn) rstn.oninput=()=>{ garudaRepStn=rstn.value; const p=rstn.selectionStart; render(); const n=$('#rep-stn'); if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}} };
  const rfrom=$('#rep-from',v); if(rfrom) rfrom.onchange=()=>{ garudaRepFrom=rfrom.value; render(); };
  const rto=$('#rep-to',v); if(rto) rto.onchange=()=>{ garudaRepTo=rto.value; render(); };
  if($('#rep-export',v)) $('#rep-export',v).onclick=garRepExport;
  const tgo=()=>{ const el=$('#g-tracesearch',v); const qq=(el?el.value:'').trim(); garudaTraceQ=qq; garTraceRun(qq); render(); };
  if($('#g-tracego',v)) $('#g-tracego',v).onclick=tgo;
  const tsel=$('#g-tracesearch',v); if(tsel) tsel.onkeydown=e=>{ if(e.key==='Enter') tgo(); };
  // ---- direct procurement pages (Procurement · Inward & GRN · Approvals) ----
  if(garDockTab()) loadDock();
  if($('#gd-retry',v)) $('#gd-retry',v).onclick=()=>{ garDock.err=''; loadDock(true); };
  if($('#gd-refresh',v)) $('#gd-refresh',v).onclick=()=>loadDock(true);
  if($('#gp-raise',v)) $('#gp-raise',v).onclick=()=>garPoDialog();
  if($('#gp-upload',v)) $('#gp-upload',v).onclick=()=>{ const i=$('#gp-file',v); if(i) i.click(); };
  if($('#gp-file',v)) $('#gp-file',v).onchange=e=>{ const f=e.target.files&&e.target.files[0]; e.target.value=''; if(f) garPoUpload(f); };
  if($('#gp-mass',v)) $('#gp-mass',v).onclick=()=>garPoMassDialog();
  if($('#gp-all',v)) $('#gp-all',v).onclick=()=>{ garudaPoAll=!garudaPoAll; render(); };
  wireSearch('gp-q',x=>garudaPoQ=x);
  if($('#gi-upload',v)) $('#gi-upload',v).onclick=()=>{ const i=$('#gi-file',v); if(i) i.click(); };
  if($('#gi-file',v)) $('#gi-file',v).onchange=e=>{ const f=e.target.files&&e.target.files[0]; e.target.value=''; if(f) garGrnUpload(f); };
  if($('#gi-allgrn',v)) $('#gi-allgrn',v).onclick=()=>{ garudaGrnAll=!garudaGrnAll; render(); };
  wireSearch('gi-q',x=>garudaInwardQ=x); wireSearch('gi-ven',x=>garudaInwardVen=x);
  const gif=$('#gi-from',v); if(gif) gif.onchange=()=>{ garudaInwardFrom=gif.value; render(); };
  const git=$('#gi-to',v); if(git) git.onchange=()=>{ garudaInwardTo=git.value; render(); };
  $$('[data-grnreq]',v).forEach(tr=>tr.onclick=()=>garGrnDialog(tr.dataset.grnreq));
  $$('[data-gact]',v).forEach(b=>b.onclick=()=>{ const row=(garDock.approvals||[]).find(x=>x.step_id===b.dataset.gact); if(row) garGrnReview(row); });
}

/* ---------- CNG QR lifecycle: scan / find a sticker, then act on it ---------- */
const garAllotWait=t=>!!(t&&t.status==='allotted'&&t.allot_status==='pending');
const garSt=t=>garAllotWait(t)?['t-hold','Allotted · waiting approval']:(CNG_ST[t.status]||['t-wait',t.status||'']);
const CNG_ST={in_store:['t-ok','In store'],issued:['t-prog','Issued'],allotted:['t-wait','Allotted'],consumed:['t-hold','Consumed'],returned:['t-bad','Returned'],replaced:['t-bad','Replaced']};
async function cngFetchTag(code){ const {data}=await SB.from('cng_tags').select('*').eq('id',(code||'').trim().toUpperCase()).maybeSingle(); return data||null; }
async function cngReload(tagId){
  // v132: after an action on one sticker, re-fetch that sticker only (was: every tag and lot again)
  if(tagId){ try{ const t=await cngFetchTag(tagId); if(t){ const i=(DB.garudaTags||[]).findIndex(x=>x.id===t.id); if(i>-1) DB.garudaTags[i]=t; else (DB.garudaTags=DB.garudaTags||[]).push(t); DB.garudaTags=DB.garudaTags.slice(); _garIdx=null; if(ROUTE.name==='garuda') render(); return; } }catch(e){} }
  await loadGaruda(true); if(ROUTE.name==='garuda') render();
}
function cngScanDialog(){
  let stream=null, raf=0, stopped=false;
  const stop=()=>{ stopped=true; if(raf)cancelAnimationFrame(raf); if(stream){try{stream.getTracks().forEach(t=>t.stop())}catch(e){}} };
  modal({title:'Scan or enter a QR',
    body:'<div style="text-align:center"><div class="scan-box"><video id="sc-vid" playsinline muted style="display:none"></video><div class="scan-idle" id="sc-idle">Tap “Use camera”, then place the QR inside the square</div><div class="scan-frame"></div><div class="scan-line" id="sc-line" style="display:none"></div></div>'+
      '<div id="sc-hint" class="hint" style="margin-top:8px">Point the camera at the sticker, or type the code below.</div></div>'+
      '<div style="margin-top:12px;display:flex;gap:8px"><input id="sc-code" type="text" placeholder="GAR-DSP-00001" autocomplete="off" style="flex:1;text-transform:uppercase"><button class="btn" id="sc-find">Find</button></div>'+
      '<div id="sc-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Close</button><button class="btn primary" id="sc-cam">Use camera</button>',
    onOpen:(mv,close)=>{
      let lastMiss='';
      const open=async(code)=>{ const raw=(code||$('#sc-code',mv).value||'').trim(); if(!raw){ $('#sc-err',mv).textContent='Type a QR code.'; return false; } const c=garTagCode(raw);
        if(c===lastMiss) return false;   // the same unknown sticker is still in front of the camera
        const t=await cngFetchTag(c); if(!t){ lastMiss=c; $('#sc-err',mv).textContent=(/^GAR-/.test(c)?'No QR found for '+c:'That is not a SETU QR')+' — keep scanning or type the code.'; return false; }
        stop(); close(); setTimeout(()=>cngTagPanel(t.id),0); return true; };
      $('#sc-find',mv).onclick=()=>open();
      $('#sc-code',mv).onkeydown=e=>{ if(e.key==='Enter') open(); };
      $('#sc-cam',mv).onclick=async()=>{
        const btn=$('#sc-cam',mv); btn.disabled=true; const errEl=$('#sc-err',mv); errEl.textContent='';
        const md=navigator.mediaDevices;
        if(!md||!md.getUserMedia){ btn.disabled=false;
          errEl.textContent=location.protocol==='https:'?'This browser blocks camera access — type the code instead.':'The camera only works over a secure (https) link — type the code instead.'; return; }
        // prefer the rear camera, then any camera, then the plainest request — each
        // level throws on devices that can't satisfy it, so try them in turn
        const getCam=async()=>{ try{ return await md.getUserMedia({video:{facingMode:{ideal:'environment'}}}); }
          catch(e){ try{ return await md.getUserMedia({video:true}); }
          catch(e2){ if(e2&&e2.name==='OverconstrainedError') return await md.getUserMedia({video:{}}); throw e2; } } };
        // 1) start the camera first, so a slow/blocked scanner library never stops the preview
        try{ stream=await getCam(); }
        catch(e){ btn.disabled=false; const n=(e&&e.name)||'', m=(e&&e.message)||'';
          errEl.textContent =
            n==='NotAllowedError'||n==='SecurityError' ? 'Camera permission is blocked. Allow the camera for SETU in the browser/app settings, then try again — or type the code.' :
            n==='NotFoundError'||n==='OverconstrainedError' ? 'No usable camera was found on this device — type the code instead.' :
            n==='NotReadableError'||n==='AbortError' ? 'The camera is busy in another app (close Camera, Zoom, Teams, Meet…) and try again — or type the code.' :
            ('Camera could not start'+(n?' ('+n+')':m?' ('+m+')':'')+' — type the code instead.');
          return; }
        // 2) show the live preview
        const vid=$('#sc-vid',mv); vid.style.display='block'; vid.setAttribute('playsinline',''); vid.srcObject=stream;
        if($('#sc-idle',mv)) $('#sc-idle',mv).style.display='none'; if($('#sc-line',mv)) $('#sc-line',mv).style.display='block';
        try{ await vid.play(); }catch(e){}
        // 3) load the QR reader; if it can't load (offline/CDN blocked) the preview still shows and they can type
        try{ await ensureJsQR(); }
        catch(e){ $('#sc-hint',mv).textContent='Live view is on, but the QR reader could not load — type the code below.'; return; }
        $('#sc-hint',mv).textContent='Scanning… place the QR inside the square and hold steady.';
        const cv=document.createElement('canvas'), ctx=cv.getContext('2d',{willReadFrequently:true}); let n=0, busyScan=false;
        // v132: decode a ~640px frame every 3rd tick (cooler phone), and keep scanning after an unknown QR
        const tick=()=>{ if(stopped) return; n++;
          if(!busyScan&&n%3===0&&vid.readyState===vid.HAVE_ENOUGH_DATA){ const sc=Math.min(1,640/Math.max(vid.videoWidth||640,vid.videoHeight||640)); cv.width=Math.round((vid.videoWidth||640)*sc); cv.height=Math.round((vid.videoHeight||640)*sc); ctx.drawImage(vid,0,0,cv.width,cv.height);
            try{ const img=ctx.getImageData(0,0,cv.width,cv.height); const r=window.jsQR&&jsQR(img.data,cv.width,cv.height,{inversionAttempts:'dontInvert'});
              if(r&&r.data){ busyScan=true; open(r.data).then(ok=>{ busyScan=false; if(ok) return; raf=requestAnimationFrame(tick); }); return; } }catch(e){} }
          raf=requestAnimationFrame(tick); };
        tick();
      };
      // closing the modal (X / back) must stop the camera
      const veil=mv.closest?mv.closest('.veil'):null; if(veil){ const mo=new MutationObserver(()=>{ if(!document.body.contains(veil)){ stop(); mo.disconnect(); } }); mo.observe(document.body,{childList:true,subtree:true}); }
    }});
}
// load a script by trying each source in turn until the global appears; the LOCAL
// copy is first so a network that blocks the CDN (that was the scanner bug) still works
function loadScriptChain(globalName, sources){
  if(window[globalName]) return Promise.resolve();
  return sources.reduce((p,src)=>p.catch(()=>new Promise((res,rej)=>{
    if(window[globalName]) return res();
    const sc=document.createElement('script'); sc.src=src;
    sc.onload=()=>window[globalName]?res():rej(new Error('loaded but '+globalName+' missing: '+src));
    sc.onerror=()=>rej(new Error('load failed: '+src)); document.head.appendChild(sc);
  })), Promise.reject()).then(()=>{ if(!window[globalName]) throw new Error(globalName+' could not load'); });
}
let _jsqrP=null;
function ensureJsQR(){ if(window.jsQR) return Promise.resolve();
  if(!_jsqrP) _jsqrP=loadScriptChain('jsQR',['./jsqr.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.min.js',
    'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js']).catch(e=>{ _jsqrP=null; throw e; });
  return _jsqrP; }
function cngIssueDialog(t,parentClose){
  modal({title:'Issue '+t.id,
    body:'<p class="hint" style="margin-top:0">Issue this QR from the store.</p>'+
      '<div class="grid g2" style="gap:10px"><div><label for="is-stn">Station</label><input id="is-stn" list="cng-stn-dl" placeholder="Station number" autocomplete="off"><datalist id="cng-stn-dl">'+(DB.garudaStations||[]).map(s=>'<option value="'+esc(s.no)+'">'+esc(s.name)+'</option>').join('')+'</datalist></div>'+
      '<div><label for="is-date">Issue date</label><input id="is-date" type="date" value="'+esc(DAY())+'"></div>'+
      '<div><label for="is-to">Issued to</label><input id="is-to" type="text" placeholder="Person / technician taking it"></div>'+
      '<div><label for="is-by">Issued by</label><input id="is-by" type="text" value="'+esc((ME&&ME.name)||'')+'" placeholder="Who is issuing it"></div></div>'+
      '<div id="is-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="is-go">Issue</button>',
    onOpen:(mv,cl)=>{ $('#is-go',mv).onclick=async()=>{ const stn=$('#is-stn',mv).value.trim(), to=$('#is-to',mv).value.trim(), by=$('#is-by',mv).value.trim(), dt=$('#is-date',mv).value||null;
      if(!stn) return $('#is-err',mv).textContent='Choose a station.'; if(!to) return $('#is-err',mv).textContent='Enter who it is issued to.';
      busy(true); try{ await rpc('cng_issue',{p_tag:t.id,p_station:stn,p_to:to,p_by_name:by,p_issue_date:dt}); cl(); if(parentClose)parentClose(); await cngReload(t.id); toast('Issued.','ok'); }
      catch(e){ busy(false); $('#is-err',mv).textContent=(e.message||'').replace(/^.*?: /,''); return; } busy(false); }; }});
}
/* v170 (142): allotments wait for Saurabh Pandey or Vivek Sharma (either one). DB.allotOk = {can, approvers, rows}. */
let allotSel=new Set(), allotBusy=false;
async function loadAllotOk(){ if(allotBusy) return; allotBusy=true;
  try{ const r=await rpc('cng_allot_pending',{},true); DB.allotOk={can:!!(r&&r.can),approvers:(r&&r.approvers)||'',rows:(r&&Array.isArray(r.rows))?r.rows:[],at:Date.now()}; }
  catch(e){ if(!DB.allotOk) DB.allotOk={can:false,approvers:'',rows:[],at:Date.now()}; }
  allotBusy=false; const ids=new Set((DB.allotOk.rows||[]).map(x=>x.id)); allotSel.forEach(id=>{ if(!ids.has(id)) allotSel.delete(id); }); }
const allotOkCan=()=>!!(DB.allotOk&&DB.allotOk.can);
const allotOkRows=()=>(DB.allotOk&&DB.allotOk.rows)||[];
function allotOkHTML(){
  if(!DB.allotOk) return '<div class="card pad"><p class="hint" style="margin:0">Loading…</p></div>';
  if(!allotOkCan()) return '<div class="card pad"><p class="hint" style="margin:0">Allotments are approved by <b>'+esc(DB.allotOk.approvers||'Saurabh Pandey / Vivek Sharma')+'</b>. There is nothing for you to approve here.</p></div>';
  const rows=allotOkRows(), n=allotSel.size, all=rows.length>0&&rows.every(r=>allotSel.has(r.id));
  return '<div class="card" id="ao-root"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line);gap:8px;flex-wrap:wrap;align-items:center"><h3 style="margin:0;flex:1">Allotments waiting for approval</h3><span class="tag t-hold">'+rows.length+'</span><button class="btn ghost sm" id="ao-refresh">Refresh</button></div>'+
    '<p class="hint" style="margin:10px 16px 0">A sticker marked allotted (fitted) at a station waits here. Either approver is enough. A rejected one goes back to “Issued”, so it can be allotted again.</p>'+
    (rows.length?'<div class="row" style="padding:10px 16px;gap:8px;flex-wrap:wrap;align-items:center"><label style="margin:0;display:flex;gap:6px;align-items:center;font-weight:500"><input type="checkbox" id="ao-all"'+(all?' checked':'')+' style="width:auto"> Select all</label><span class="hint" style="margin:0;flex:1">'+(n?n+' selected':'Tick the ones to decide')+'</span>'+
        '<button class="btn primary sm" id="ao-yes"'+(n?'':' disabled')+'>Approve'+(n?' '+n:'')+'</button><button class="btn bad sm" id="ao-no"'+(n?'':' disabled')+'>Reject'+(n?' '+n:'')+'</button></div>'+
      '<table class="cards"><thead><tr><th></th><th>QR</th><th>Item</th><th>Station</th><th>Allotted by</th><th>When</th></tr></thead><tbody>'+
      rows.map(r=>'<tr><td style="width:34px"><input type="checkbox" class="ao-tick" data-id="'+esc(r.id)+'"'+(allotSel.has(r.id)?' checked':'')+' style="width:auto" aria-label="Select '+esc(r.id)+'"></td><td class="num"><b>'+esc(garTagCode(r.id))+'</b></td><td>'+esc(r.item_name||r.item_code)+'<div class="hint num">'+esc(r.item_code||'')+'</div></td><td>'+esc(r.station_no||'—')+(r.issued_to?'<div class="hint">to '+esc(r.issued_to)+'</div>':'')+'</td><td>'+esc(r.allotted_by||'—')+(r.entered_by&&r.entered_by!==r.allotted_by?'<div class="hint">entered by '+esc(r.entered_by)+'</div>':'')+(r.photo?'<div class="hint">📷 photo attached</div>':'')+'</td><td class="hint">'+(r.allotted_at?esc(fmtDT(ts(r.allotted_at))):'—')+'</td></tr>').join('')+'</tbody></table>'
      :'<div class="empty" style="padding:22px 16px"><p class="hint" style="margin:0">Nothing is waiting for approval.</p></div>')+'</div>'; }
function wireAllotOk(v){
  const again=()=>{ if(ROUTE.name==='allotok'||ROUTE.name==='garuda') render(); else paintNav(); };
  if($('#ao-refresh',v)) $('#ao-refresh',v).onclick=async()=>{ await loadAllotOk(); again(); };
  if($('#ao-all',v)) $('#ao-all',v).onchange=e=>{ if(e.target.checked) allotOkRows().forEach(r=>allotSel.add(r.id)); else allotSel.clear(); again(); };
  $$('.ao-tick',v).forEach(c=>c.onchange=()=>{ if(c.checked) allotSel.add(c.dataset.id); else allotSel.delete(c.dataset.id); again(); });
  if($('#ao-yes',v)) $('#ao-yes',v).onclick=()=>allotDecide(Array.from(allotSel),true,again);
  if($('#ao-no',v)) $('#ao-no',v).onclick=()=>allotDecide(Array.from(allotSel),false,again); }
/* approve at once; a rejection asks for the reason first. Any number of taps = one action. */
function allotDecide(ids,ok,done){ if(!ids.length) return;
  const run=async(reason,onErr)=>{ if(allotDecide._busy) return; allotDecide._busy=true; busy(true);
    try{ const n=await rpc('cng_allot_decide',{p_tags:ids,p_ok:ok,p_reason:reason||''}); ids.forEach(id=>allotSel.delete(id));
      await loadAllotOk(); if(garudaLoaded){ if(ids.length===1) await cngReload(ids[0]); else await loadGaruda(true); }
      busy(false); allotDecide._busy=false; toast((Number(n)||ids.length)+' allotment'+((Number(n)||ids.length)===1?'':'s')+(ok?' approved.':' rejected — back to Issued.'),'ok'); if(done) done(); return true; }
    catch(e){ busy(false); allotDecide._busy=false; await loadAllotOk(); if(onErr) onErr(((e&&e.message)||'Could not save.').replace(/^.*?: /,'')); else fail(e); if(done) done(); return false; } };
  if(ok) return run('');
  modal({title:'Reject '+ids.length+' allotment'+(ids.length===1?'':'s'),
    body:'<p class="hint" style="margin-top:0">The sticker'+(ids.length===1?' goes':'s go')+' back to “Issued” and can be allotted again. The person who allotted is told the reason.</p><label for="ar-why">Reason</label><textarea id="ar-why" rows="3" placeholder="Why is this allotment not right?"></textarea><div id="ar-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn bad" id="ar-go">Reject</button>',
    onOpen:(mv,cl)=>{ $('#ar-go',mv).onclick=async()=>{ const why=$('#ar-why',mv).value.trim(), err=$('#ar-err',mv); err.textContent=''; if(why.length<3) return err.textContent='Write the reason for rejecting.';
      $('#ar-go',mv).disabled=true; const fine=await run(why,m=>{ err.textContent=m; const b=$('#ar-go',mv); if(b) b.disabled=false; }); if(fine) cl(); }; }}); }
function viewAllotOk(){ head('Garuda allotments','Approve or reject stickers marked allotted at a station');
  if(!DB.allotOk||Date.now()-DB.allotOk.at>20000){ loadAllotOk().then(()=>{ if(ROUTE.name==='allotok'&&!$('.veil')) render(); }); if(!DB.allotOk) return allotOkHTML(); }
  return (canUseGaruda()?'<div class="row" style="margin-bottom:12px"><button class="btn sm" id="ao-gar">← Open Garuda</button></div>':'')+allotOkHTML(); }
/* Allot at facility — who allotted it, and an optional item photo */
function cngAllotDialog(t,parentClose){
  modal({title:'Allot '+t.id,
    body:'<p class="hint" style="margin-top:0">Mark this QR fitted at the station. The time is saved automatically.'+(allotOkCan()?'':' It then goes to <b>'+esc((DB.allotOk&&DB.allotOk.approvers)||'Saurabh Pandey / Vivek Sharma')+'</b> for approval (either one).')+'</p>'+
      '<div><label for="al-by">Allotted by</label><input id="al-by" type="text" value="'+esc((ME&&ME.name)||'')+'" placeholder="Who fitted it"></div>'+
      '<div style="margin-top:10px"><label for="al-photo">Item photo <span class="hint" style="font-weight:400">optional</span></label><input id="al-photo" type="file" accept="image/*" capture="environment"></div>'+
      '<div id="al-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="al-go">Mark allotted</button>',
    onOpen:(mv,cl)=>{ $('#al-go',mv).onclick=async()=>{ const by=$('#al-by',mv).value.trim(); const f=$('#al-photo',mv).files[0]; const btn=$('#al-go',mv), err=$('#al-err',mv);
      if(btn.disabled) return; btn.disabled=true; err.textContent=''; let path='', note='';
      try{
        if(f){ btn.textContent='Saving the photo…';
          try{ let blob=f; try{ blob=(await downscaleToJpeg(f,1280,0.8))||f; }catch(_){ blob=f; }   // phone camera photos are 4–8 MB — shrink first
            const p=ME.id+'/garuda-'+t.id+'-'+uid()+'.jpg';
            const up=SB.storage.from('documents').upload(p,blob,{contentType:'image/jpeg',upsert:false});
            const r=await Promise.race([up,new Promise(res=>setTimeout(()=>res({error:{message:'timeout'}}),25000))]);
            if(r&&r.error) note=' (the photo could not be saved — allotted without it)'; else { path=p; (async()=>{ try{ const tb=await downscaleToJpeg(blob,240,0.7); if(tb) await SB.storage.from('documents').upload(thumbOf(p),tb,{contentType:'image/jpeg',upsert:false}); }catch(_){} })(); } }
          catch(_){ note=' (the photo could not be saved — allotted without it)'; } }
        btn.textContent='Saving…';
        await rpc('cng_allot',{p_tag:t.id,p_photo:path,p_by_name:by});
        cl(); if(parentClose)parentClose(); await cngReload(t.id); const now=(DB.garudaTags||[]).find(x=>x.id===t.id);
        toast(garAllotWait(now)?'Marked allotted'+note+'. It now waits for approval by '+((DB.allotOk&&DB.allotOk.approvers)||'Saurabh Pandey / Vivek Sharma')+'.':'Allotted'+note+'.','ok'); loadAllotOk().then(()=>{ if(ROUTE.name==='garuda'&&!$('.veil')) render(); });
      }catch(e){ btn.disabled=false; btn.textContent='Mark allotted'; err.textContent=((e&&e.message)||'Could not allot.').replace(/^.*?: /,''); } }; }});
}
/* Consume on site — who consumed it, and a short remark */
function cngConsumeDialog(t,parentClose){
  modal({title:'Consume '+t.id,
    body:'<p class="hint" style="margin-top:0">Mark the old part used on site.</p>'+
      '<div><label for="cs-by">Consumed by</label><input id="cs-by" type="text" value="'+esc((ME&&ME.name)||'')+'" placeholder="Who removed it"></div>'+
      '<div style="margin-top:10px"><label for="cs-rmk">Remark</label><input id="cs-rmk" type="text" placeholder="e.g. worn out, leaking"></div>'+
      '<div id="cs-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="cs-go">Mark consumed</button>',
    onOpen:(mv,cl)=>{ $('#cs-go',mv).onclick=async()=>{ const by=$('#cs-by',mv).value.trim(), rmk=$('#cs-rmk',mv).value.trim();
      busy(true); try{ await rpc('cng_consume',{p_tag:t.id,p_remark:rmk,p_by_name:by}); cl(); if(parentClose)parentClose(); await cngReload(t.id); toast('Consumed.','ok'); }
      catch(e){ busy(false); $('#cs-err',mv).textContent=(e.message||'').replace(/^.*?: /,''); return; } busy(false); }; }});
}
/* Warehouse accept — who accepted the old part back */
function cngReturnDialog(t,parentClose){
  modal({title:'Accept return '+t.id,
    body:'<p class="hint" style="margin-top:0">Accept the old part back at the warehouse. It is not put back as new stock.</p>'+
      '<div><label for="rt-by">Accepted by</label><input id="rt-by" type="text" value="'+esc((ME&&ME.name)||'')+'" placeholder="Who accepted it"></div>'+
      '<div id="rt-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="rt-go">Accept return</button>',
    onOpen:(mv,cl)=>{ $('#rt-go',mv).onclick=async()=>{ const by=$('#rt-by',mv).value.trim();
      busy(true); try{ await rpc('cng_return',{p_tag:t.id,p_by_name:by}); cl(); if(parentClose)parentClose(); await cngReload(t.id); toast('Return accepted.','ok'); }
      catch(e){ busy(false); $('#rt-err',mv).textContent=(e.message||'').replace(/^.*?: /,''); return; } busy(false); }; }});
}
function cngReplaceDialog(t,parentClose){
  modal({title:'Replace '+t.id,
    body:'<p class="hint" style="margin-top:0">Retire this damaged sticker and make a fresh QR for the same item. The new code carries the same item and its current state.</p>'+
      '<div><label for="rp-why">Why</label><textarea id="rp-why" placeholder="e.g. sticker torn / unreadable"></textarea></div><div id="rp-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="rp-go">Replace</button>',
    onOpen:(mv,cl)=>{ $('#rp-go',mv).onclick=async()=>{ const why=$('#rp-why',mv).value.trim(); if(why.length<3) return $('#rp-err',mv).textContent='Give a short reason.';
      busy(true); try{ const {data,error}=await SB.rpc('cng_replace',{p_tag:t.id,p_reason:why}); if(error) throw error;
        cl(); if(parentClose)parentClose(); await cngReload(); busy(false); toast('New QR: '+data,'ok'); setTimeout(()=>cngTagPanel(data),300); }
      catch(e){ busy(false); $('#rp-err',mv).textContent=(e.message||'').replace(/^.*?: /,''); } }; }});
}
/* load a QR renderer on demand (no change to index.html) */
function ensureQR(){ if(window.QRCode) return Promise.resolve();
  return loadScriptChain('QRCode',['./qrcode.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',
    'https://cdn.jsdelivr.net/npm/qrcodejs2@0.0.2/qrcode.min.js']); }

/* a plain picker for files that are read in the browser and never stored */
function localPicker(mount,label,onFile){
  mount.innerHTML='<div class="drop" tabindex="0" role="button">'+esc(label)+'</div><input type="file" class="hide" accept=".xlsx,.xls">';
  const inp=$('input',mount), drop=$('.drop',mount);
  drop.onclick=()=>inp.click(); drop.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inp.click()}};
  inp.onchange=async e=>{const f=e.target.files[0]; inp.value=''; if(f) await onFile(f)};
}

/* ============================================================
   Gate Pass
   A live selfie is the signature. There is no upload and no gallery:
   the camera opens, a frame is taken here and now, and the server
   stamps the time it arrives. Photos are wiped after 7 days; the
   record of who signed, and when, is permanent.
   ============================================================ */
let gpDraft=null, gateTab='desk', gateKindFilter='all';
async function selfieUpload(blob){
  const path=ME.id+'/gate-'+uid()+'.jpg';
  const {error}=await SB.storage.from('documents').upload(path,blob,{contentType:'image/jpeg',upsert:false});
  if(error) throw error;
  // the ~240px list thumbnail is made and uploaded IN THE BACKGROUND, so the person
  // isn't kept waiting for a second upload. If it isn't ready yet, lists just fall
  // back to the full photo. Best-effort.
  (async()=>{ try{ const tb=await downscaleToJpeg(blob,240,0.7);
    if(tb) await SB.storage.from('documents').upload(thumbOf(path),tb,{contentType:'image/jpeg',upsert:false}); }catch(e){} })();
  return path;
}
/* shrink any picked/captured image to a <=edge jpeg (strips EXIF, caps size) */
async function downscaleToJpeg(fileOrBlob,edge,q){
  const url=URL.createObjectURL(fileOrBlob);
  try{
    const img=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=()=>rej(new Error('image')); i.src=url; });
    const w=img.naturalWidth||img.width||720, h=img.naturalHeight||img.height||720, scale=Math.min(1,(edge||1000)/Math.max(w,h));
    const cv=document.createElement('canvas'); cv.width=Math.max(1,Math.round(w*scale)); cv.height=Math.max(1,Math.round(h*scale));
    cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
    return await new Promise(res=>cv.toBlob(res,'image/jpeg',q||0.82));
  } finally { URL.revokeObjectURL(url); }
}
/* fallback when the live WebView camera is blocked: take the photo with the
   phone's own camera app via a file input. This works even when the app was
   built without the WebRTC camera permission, because the OS camera app (not
   SETU) takes the picture. Resolves to a jpeg Blob, or null if cancelled. */
function nativeCameraCapture(){
  return new Promise(resolve=>{
    const inp=document.createElement('input');
    inp.type='file'; inp.accept='image/*'; inp.setAttribute('capture','user');
    inp.style.position='fixed'; inp.style.left='-9999px'; inp.style.top='0';
    let settled=false; const done=v=>{ if(settled)return; settled=true; window.removeEventListener('focus',onFocus); try{document.body.removeChild(inp)}catch(e){}; resolve(v); };
    inp.onchange=async()=>{ const f=inp.files&&inp.files[0]; if(!f) return done(null);
      try{ done(await downscaleToJpeg(f,1000,0.82)); }catch(e){ done(null); } };
    // if the picker is dismissed, the window regains focus with no file chosen
    const onFocus=()=>setTimeout(()=>{ if(!settled && !(inp.files&&inp.files.length)) done(null); },1200);
    window.addEventListener('focus',onFocus);
    document.body.appendChild(inp); inp.click();
  });
}
/* ---- selfie look: WYSIWYG, like the phone's normal camera ----
   The live view shows the raw front-camera feed and CAPTURE saves exactly that
   (mirror=false) — no flip, so what you frame is what you get and there is no
   mirror mismatch to "tilt" against (the user's repeated complaint). No face-oval
   guide, no flip button. Filters are mild light-and-colour looks only. The face
   stays usable as identity proof; only left/right of any text may read as a
   mirror, which is the trade-off the user asked for over the tilting. */
const SF_FILTERS=[
  {id:'natural',label:'Natural',css:''},
  {id:'bright', label:'Bright', css:'brightness(1.12) contrast(1.04) saturate(1.08)'},
  {id:'glow',   label:'Glow',   css:'brightness(1.08) contrast(0.94) saturate(1.12) blur(0.5px)',tint:'rgba(255,196,170,.24)'},
  {id:'warm',   label:'Warm',   css:'sepia(0.15) saturate(1.18) brightness(1.04)',tint:'rgba(255,166,77,.22)'},
  {id:'cool',   label:'Cool',   css:'saturate(0.96) contrast(1.06) brightness(1.04)',tint:'rgba(86,156,255,.22)'},
  {id:'vivid',  label:'Vivid',  css:'contrast(1.12) saturate(1.35)'},
  {id:'mono',   label:'B&W',    css:'grayscale(1) contrast(1.12) brightness(1.04)'},
  {id:'retro',  label:'Retro',  css:'sepia(0.35) contrast(0.92) brightness(1.06) saturate(0.9)',tint:'rgba(255,214,170,.2)'}
];
const sfFilter=id=>SF_FILTERS.find(f=>f.id===id)||SF_FILTERS[0];
const sfPref={ get(k,d){ try{ const v=localStorage.getItem('setu.selfie.'+k); return v==null?d:v; }catch(e){ return d; } },
               set(k,v){ try{ localStorage.setItem('setu.selfie.'+k,String(v)); }catch(e){} } };
// Android / Chrome draw CSS filters straight onto a canvas; older iPhones get the same look pixel by pixel
const SF_CTX_FILTER=typeof CanvasRenderingContext2D!=='undefined' && 'filter' in CanvasRenderingContext2D.prototype;
function sfPixelFilter(ctx,w,h,css){
  const steps=[]; css.replace(/(brightness|contrast|saturate|sepia|grayscale)\(([\d.]+)\)/g,(_,n,v)=>{ steps.push({n,a:parseFloat(v)}); return ''; });
  if(!steps.length) return;
  for(const s of steps){ const a=(s.n==='sepia'||s.n==='grayscale')?Math.min(1,s.a):s.a, r=1-a;
    s.m= s.n==='saturate'  ? [.213+.787*a,.715-.715*a,.072-.072*a, .213-.213*a,.715+.285*a,.072-.072*a, .213-.213*a,.715-.715*a,.072+.928*a]
       : s.n==='grayscale' ? [.2126+.7874*r,.7152-.7152*r,.0722-.0722*r, .2126-.2126*r,.7152+.2848*r,.0722-.0722*r, .2126-.2126*r,.7152-.7152*r,.0722+.9278*r]
       : s.n==='sepia'     ? [.393+.607*r,.769-.769*r,.189-.189*r, .349-.349*r,.686+.314*r,.168-.168*r, .272-.272*r,.534-.534*r,.131+.869*r]
       : null; }
  const img=ctx.getImageData(0,0,w,h), d=img.data, cl=v=>v<0?0:v>255?255:v;
  for(let i=0;i<d.length;i+=4){ let r=d[i],g=d[i+1],b=d[i+2];
    for(const s of steps){
      if(s.n==='brightness'){ r=cl(r*s.a); g=cl(g*s.a); b=cl(b*s.a); }
      else if(s.n==='contrast'){ r=cl((r-127.5)*s.a+127.5); g=cl((g-127.5)*s.a+127.5); b=cl((b-127.5)*s.a+127.5); }
      else { const m=s.m, R=r, G=g, B=b; r=cl(m[0]*R+m[1]*G+m[2]*B); g=cl(m[3]*R+m[4]*G+m[5]*B); b=cl(m[6]*R+m[7]*G+m[8]*B); }
    }
    d[i]=r; d[i+1]=g; d[i+2]=b; }
  ctx.putImageData(img,0,0);
}
/* draws a frame (camera, photo or canvas) with the chosen orientation and filter, <= edge px */
function sfRender(src,sw,sh,f,mirror,edge,fest){
  const sc=Math.min(1,(edge||1000)/Math.max(sw,sh));
  const cv=document.createElement('canvas'); cv.width=Math.max(1,Math.round(sw*sc)); cv.height=Math.max(1,Math.round(sh*sc));
  const ctx=cv.getContext('2d');
  if(mirror){ ctx.translate(cv.width,0); ctx.scale(-1,1); }
  ctx.drawImage(src,0,0,cv.width,cv.height);
  // the filtered frame goes over the plain one, so a soft (Glow) edge never turns dark
  if(f.css&&SF_CTX_FILTER){ ctx.filter=f.css; ctx.drawImage(src,0,0,cv.width,cv.height); ctx.filter='none'; }
  ctx.setTransform(1,0,0,1,0,0);
  if(f.css&&!SF_CTX_FILTER) sfPixelFilter(ctx,cv.width,cv.height,f.css);
  if(f.tint){ ctx.globalCompositeOperation='soft-light'; ctx.fillStyle=f.tint; ctx.fillRect(0,0,cv.width,cv.height); ctx.globalCompositeOperation='source-over'; }
  if(fest) sfFestiveFrame(ctx,cv.width,cv.height);
  return cv;
}
/* a small centre square of the frame, for the round filter previews */
function sfSnap(src,sw,sh){ const s=Math.min(sw,sh), cv=document.createElement('canvas'); cv.width=cv.height=96;
  cv.getContext('2d').drawImage(src,(sw-s)/2,(sh-s)/2,s,s,0,0,96,96); return cv.toDataURL('image/jpeg',0.7); }
const sfChips=cur=>'<div class="sf-filters" role="radiogroup" aria-label="Photo filter">'+SF_FILTERS.map(f=>
  '<button type="button" class="sf-chip'+(f.id===cur?' on':'')+'" data-sf="'+f.id+'" role="radio" aria-checked="'+(f.id===cur)+'">'+
  '<span class="sf-thumb"><img alt=""'+(f.css?' style="filter:'+f.css+'"':'')+'>'+(f.tint?'<i style="background:'+f.tint+'"></i>':'')+'</span>'+esc(f.label)+'</button>').join('')+'</div>';
const blobToImage=b=>new Promise((res,rej)=>{ const u=URL.createObjectURL(b), i=new Image();
  i.onload=()=>{ URL.revokeObjectURL(u); res(i); }; i.onerror=()=>{ URL.revokeObjectURL(u); rej(new Error('image')); }; i.src=u; });

/* opens the front camera, lets you capture and confirm one frame (choosing a
   look and the left–right orientation), uploads it, and resolves to the stored
   path (or null if the person backed out) */
function captureSelfie(title){
  return new Promise(resolve=>{
    let stream=null, path=null, done=false;
    let raw=null;              // the captured frame: true orientation, no filter
    let src='live';            // 'live' camera in the app, or 'native' (the phone's camera app)
    let mode='';               // 'live' view or 'preview' of the captured frame
    let filt=sfFilter(sfPref.get('filter','natural'));
    const LIVE_MSG='Look at the camera and tap Capture. The photo is live and time-stamped — it cannot be uploaded from the gallery.';
    const finish=v=>{ if(done)return; done=true; if(stream)stream.getTracks().forEach(t=>t.stop()); resolve(v); };
    modal({title:title||'Take a live selfie',cls:'selfie',
      body:'<div id="sf-stage" class="selfie-stage"><div class="selfie-hint"><span class="spin"></span> Starting the camera…</div></div>'+
           '<div id="sf-look" hidden>'+sfChips(filt.id)+'</div>'+
           '<div id="sf-msg" class="hint" style="margin-top:8px;text-align:center">'+LIVE_MSG+'</div>',
      footer:'<button class="btn" data-x>Cancel</button><button class="btn" id="sf-retake" style="display:none">Retake</button><button class="btn primary" id="sf-shoot" disabled>Capture</button>',
      onOpen:(v,cl)=>{
        const stage=$('#sf-stage',v), look=$('#sf-look',v), msg=$('#sf-msg',v), shoot=$('#sf-shoot',v), retake=$('#sf-retake',v);
        const obs=new MutationObserver(()=>{ if(!v.isConnected){ obs.disconnect(); finish(path) } });
        obs.observe(v.parentNode||document.body,{childList:true});
        const render=()=>sfRender(raw,raw.width,raw.height,filt,false,1000,!!FUN.selfie);
        // apply the current look to whatever is on screen
        const applyLook=()=>{
          look.querySelectorAll('.sf-chip').forEach(c=>{ const on=c.dataset.sf===filt.id; c.classList.toggle('on',on); c.setAttribute('aria-checked',String(on));
          });
          if(mode==='live'){
            const video=$('video.selfie-video',stage), tint=$('.sf-tint',stage);
            if(video){ video.style.transform=''; video.style.filter=filt.css||''; }
            if(tint) tint.style.background=filt.tint||'transparent';
          }else if(mode==='preview'&&raw){
            const img=$('img.selfie-video',stage); if(img) img.src=render().toDataURL('image/jpeg',0.85);
          }
        };
        // bring the remembered look into view the first time the row shows
        let centred=false; const centreChip=()=>{ if(centred) return; centred=true; const strip=$('.sf-filters',look), on=$('.sf-chip.on',look); if(!strip||!on) return;
          const a=strip.getBoundingClientRect(), b=on.getBoundingClientRect(); strip.scrollLeft+=(b.left+b.width/2)-(a.left+a.width/2); };
        const paintChips=(el,w,h)=>{ try{ const u=sfSnap(el,w,h); look.querySelectorAll('.sf-thumb img').forEach(im=>{ im.src=u; }); }catch(e){} };
        look.addEventListener('click',e=>{ const c=e.target.closest('.sf-chip'); if(!c) return;
          filt=sfFilter(c.dataset.sf); sfPref.set('filter',filt.id); applyLook(); });
        // the captured frame, ready to check: change the look or flip it, then use it
        const showPreview=()=>{ mode='preview';
          stage.innerHTML='<img class="selfie-video" alt="selfie preview">';
          look.hidden=false; centreChip(); paintChips(raw,raw.width,raw.height); applyLook();
          shoot.style.display=''; shoot.disabled=false; shoot.textContent='Use this photo'; shoot.dataset.mode='use'; retake.style.display='';
          if(msg) msg.textContent='This is exactly how the photo will be saved. Pick a look you like, then use the photo.';
        };
        // take the shot with the phone's camera app when the live camera can't start
        const useNative=async()=>{
          const blob=await nativeCameraCapture(); if(!blob) return;   // cancelled — leave what's on screen
          try{ const img=await blobToImage(blob); raw=sfRender(img,img.naturalWidth||img.width,img.naturalHeight||img.height,SF_FILTERS[0],false,1000); }
          catch(e){ return showCamErr('Could not read that photo. Try again.'); }
          src='native'; showPreview();
        };
        // render a camera error with a one-tap fallback to the phone camera app
        function showCamErr(html){ mode=''; look.hidden=true;
          stage.innerHTML='<div class="selfie-err">'+html+'</div>'+
            '<button class="btn primary" id="sf-native" style="margin-top:12px;width:100%">📷 Use phone camera</button>'+
            '<div class="hint" style="margin-top:7px;text-align:center">This opens your phone’s camera to take the selfie now. To get the live circle guide back, allow Camera for SETU and reopen the app.</div>';
          shoot.style.display='none'; retake.style.display='none'; if(msg) msg.textContent='';
          const nb=$('#sf-native',stage); if(nb) nb.onclick=useNative;
        }
        const showLive=()=>{ src='live'; mode='live';
          const video=document.createElement('video'); video.autoplay=true; video.playsInline=true; video.setAttribute('playsinline','');
          video.muted=true; video.className='selfie-video'; video.srcObject=stream; stage.innerHTML=''; stage.appendChild(video); video.play().catch(()=>{});
          const tint=document.createElement('div'); tint.className='sf-tint'; stage.appendChild(tint);   // colour wash for the Warm / Cool / Glow / Retro looks
          if(FUN.selfie){ const fr=document.createElement('div'); fr.className='sf-fest'; fr.innerHTML='<i>🪔</i><i>🪔</i><i>🪔</i><i>🪔</i><b>✨ Happy Diwali ✨</b>'; stage.appendChild(fr); }
          look.hidden=false; centreChip(); applyLook();
          // once real frames arrive, put a still of the person in each round filter preview
          video.addEventListener('playing',()=>setTimeout(()=>{ if(video.isConnected&&video.videoWidth) paintChips(video,video.videoWidth,video.videoHeight); },350),{once:true});
          if(msg) msg.textContent=LIVE_MSG;
          shoot.style.display=''; shoot.textContent='Capture'; shoot.dataset.mode='cap'; shoot.disabled=false; retake.style.display='none'; };
        (async()=>{
          const md=navigator.mediaDevices;
          if(!md||!md.getUserMedia){
            const secure=window.isSecureContext!==false && location.protocol==='https:';
            showCamErr('The live camera isn’t available to the app.'+
              '<div class="hint" style="margin-top:6px">'+(secure
                ? 'This app build was not given camera access, so the live view can’t start. Use the phone camera below for now; to restore the live circle, the app needs to be rebuilt with Camera enabled.'
                : 'The page must be opened over a secure (https) connection for the live camera to work.')+'</div>');
            return;
          }
          // try the front camera; fall back to any camera if the WebView rejects the constraints
          const tries=[{video:{facingMode:{ideal:'user'}},audio:false},{video:{facingMode:'user'},audio:false},{video:true,audio:false}];
          let err=null;
          for(const c of tries){ try{ stream=await md.getUserMedia(c); err=null; break; }catch(e){ err=e; } }
          if(done){ if(stream) stream.getTracks().forEach(t=>t.stop()); return; }   // closed while the camera was starting
          if(!stream){
            const name=(err&&(err.name||err.message))||'unknown';
            const why=/NotAllowed|Security|Permission/i.test(name)
                ? 'The live camera was blocked for this app build. Use the phone camera below for now. To restore the live circle, the app needs Camera enabled in its build (or, if a Camera toggle shows under phone Settings → Apps → SETU → Permissions, allow it and reopen).'
              : /NotFound|Overconstrained/i.test(name) ? 'No usable camera was found on this device.'
              : /NotReadable|InUse|Track/i.test(name) ? 'The camera is busy in another app. Close other camera apps and try again.'
              : 'The live camera could not start ('+esc(String(name))+').';
            showCamErr('Live camera didn’t open.<div class="hint" style="margin-top:6px">'+why+'</div>');
            return;
          }
          showLive();
        })();
        shoot.onclick=async()=>{
          if(shoot.dataset.mode==='use'){
            shoot.disabled=true; retake.style.display='none'; msg.textContent='Saving…';
            try{ const blob=await new Promise(res=>render().toBlob(res,'image/jpeg',0.85)); path=await selfieUpload(blob); cl(); }
            catch(e){ msg.textContent='Could not save the photo. Try again.'; shoot.disabled=false; retake.style.display=''; }
            return;
          }
          const video=$('video.selfie-video',stage); if(!video||!video.videoWidth) return;
          raw=sfRender(video,video.videoWidth,video.videoHeight,SF_FILTERS[0],false,1000);   // WYSIWYG: save exactly what the live view showed (no flip) so there is no mirror mismatch — like the phone's normal camera
          showPreview();
        };
        retake.onclick=()=>{ if(src==='native') useNative(); else showLive(); };
      }});
  });
}
async function showSelfie(path,label){
  if(!path){ toast('That photo was kept for 7 days and has since been wiped.','hold'); return; }
  const {el}=modal({title:label||'Selfie',cls:'selfie',body:'<div id="sv-stage" class="selfie-stage"><span class="spin"></span></div>'+
    '<div class="hint" style="margin-top:8px;text-align:center">Selfies are removed 7 days after the pass; the approval record stays.</div>'});
  try{ const url=await imgURL(path);   // full photo, downloaded once per session
    if($('#sv-stage',el)) $('#sv-stage',el).innerHTML='<img class="selfie-video" src="'+url+'" alt="selfie">'; }
  catch(e){ if($('#sv-stage',el)) $('#sv-stage',el).innerHTML='<div class="selfie-err">This photo is no longer available.</div>'; }
}
const gpDuration=(a,b)=>{ if(!a||!b) return ''; let s=Math.max(0,Math.round((b-a)/1000)); const h=Math.floor(s/3600), m=Math.floor(s%3600/60);
  return (h?h+'h ':'')+m+'m'; };
function gpTimeline(g){
  const row=(ok,label,who,when,selfie,slabel)=>'<div class="gp-step '+(ok?'done':'')+'"><span class="gp-dot"></span><div style="flex:1;min-width:0"><b>'+esc(label)+'</b>'+
    (who?'<div class="hint">'+esc(who)+(when?' · '+esc(fmtDT(when)):'')+'</div>':'')+'</div>'+
    (selfie!==undefined?'<button class="btn sm" data-selfie="'+esc(selfie||'')+'" data-slabel="'+esc(slabel||'')+'"'+(selfie?'':' disabled')+'>Selfie</button>':'')+'</div>';
  const gm=g.gateBy?user(g.gateBy):null, req=user(g.requesterId);
  const hodLbl=g.hodId?'HOD — '+user(g.hodId).name:'HOD sign', hrLbl=g.hrId?'HR — '+user(g.hrId).name:'HR sign';
  let h='<div class="gp-timeline">';
  h+=row(true,'Raised',req.name,g.createdAt,g.reqSelfie,req.name+' — at creation');
  h+=row(!!g.hodAt,hodLbl,g.hodAt?'Signed':(g.status==='rejected'&&g.rejectBy===g.hodId?'Declined':'Waiting'),g.hodAt,g.hodSelfie,(g.hodId?user(g.hodId).name:'HOD')+' — HOD');
  h+=row(!!g.hrAt,hrLbl,g.hrAt?'Signed':(g.status==='rejected'&&g.rejectBy===g.hrId?'Declined':'Waiting'),g.hrAt,g.hrSelfie,(g.hrId?user(g.hrId).name:'HR')+' — HR');
  if(g.kind==='official'){
    h+=row(!!g.outAt,'Out at gate',gm?gm.name:'',g.outAt);
    h+=row(!!g.returnAt,'Returned',g.returnAt?(gpDuration(g.outAt,g.returnAt)+' out'):'Not back yet',g.returnAt);
  }else{
    h+=row(!!g.outAt,'Signed out at gate',gm?gm.name:'',g.outAt);
  }
  if(g.status==='rejected') h+='<div class="banner bad" style="margin-top:8px"><div><b>Declined by '+esc(user(g.rejectBy).name)+'</b>'+(g.rejectReason?'<div class="hint" style="color:var(--stop)">'+esc(g.rejectReason)+'</div>':'')+'</div></div>';
  h+='</div>'; return h;
}
/* owner-only row on every pass card: change the pass type in place, or remove the pass.
   Wired once for the whole app (gpOwnerWire) so it works in every list and dialog. */
const gpOwnerActs=g=>ME&&ME.owner?'<div class="row" style="gap:9px;margin-top:10px;flex-wrap:wrap;align-items:center"><span class="hint">Super admin:</span>'+
  (g.status==='rejected'?'':'<button class="btn sm" data-gpkind="'+esc(g.id)+'" type="button">Change type</button>')+
  '<button class="btn bad sm" data-gpadel="'+esc(g.id)+'" type="button">Delete</button></div>':'';
let _gpOwnerWired=false;
function gpOwnerWire(){ if(_gpOwnerWired) return; _gpOwnerWired=true;
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-gpkind],[data-gpadel]'); if(!b||!ME||!ME.owner) return;
    e.preventDefault(); e.stopPropagation();
    const g=DB.passes.find(x=>x.id===(b.dataset.gpkind||b.dataset.gpadel)); if(!g) return toast('That pass is not loaded — refresh and try again.','bad');
    if(b.dataset.gpkind) gpAdminChangeKind(g); else gpAdminDelete(g); }, true); }
function gpCard(g,acts){
  return '<div class="card gp-card"><div class="row" style="padding:13px 16px;gap:10px;flex-wrap:wrap;border-bottom:1px solid var(--line)">'+
    '<div style="min-width:0"><b>'+esc(g.name||user(g.requesterId).name)+'</b> <span class="hint">'+esc(g.ref)+'</span>'+
    '<div class="hint">'+esc(gpKindLabel(g))+' · '+esc(fmtD(g.createdAt))+(g.dept?' · '+esc(g.dept):'')+'</div>'+
    '<div class="hint">'+gpSeqChip(g)+' · '+esc(gpMonthName(gpMonthKey(g)))+': '+gpMonthLine(g.requesterId,gpMonthKey(g))+'</div></div>'+
    '<span style="margin-left:auto">'+gpTag(g)+'</span></div>'+
    '<div style="padding:12px 16px"><div class="hint" style="margin-bottom:8px"><b>Purpose:</b> '+esc(g.purpose||'—')+'</div>'+
    gpTimeline(g)+(acts?'<div class="row" style="gap:9px;margin-top:12px;flex-wrap:wrap">'+acts+'</div>':'')+gpOwnerActs(g)+'</div></div>';
}
/* gateman console card — the two approval selfies shown side by side, live */
/* ---- photo data-transfer: each gate photo is downloaded at most ONCE per session
   (not on every screen refresh), and lists use a ~10 KB thumbnail instead of the
   full photo. Passes from before thumbnails existed fall back to the full photo. ---- */
function thumbOf(p){ return String(p||'').replace(/\.jpg$/i,'.t.jpg'); }
function withThumbs(paths){ const out=[]; (paths||[]).forEach(p=>{ if(!p) return; out.push(p); if(/\/gate-[^/]+\.jpg$/i.test(p)&&!/\.t\.jpg$/i.test(p)) out.push(thumbOf(p)); }); return out; }
const IMG_CACHE=new Map();   // storage path -> Promise<object URL>
const IMG_MISS=new Set();    // thumbnail paths known not to exist (older passes)
function imgURL(path){
  if(!IMG_CACHE.has(path)){
    const pr=fetchFile({path}).then(b=>URL.createObjectURL(b));
    pr.catch(()=>IMG_CACHE.delete(path));
    IMG_CACHE.set(path,pr);
  }
  return IMG_CACHE.get(path);
}
async function thumbURL(path){
  const t=thumbOf(path);
  if(t!==path&&!IMG_MISS.has(t)){ try{ return await imgURL(t); }catch(e){ IMG_MISS.add(t); } }
  return imgURL(path);
}
async function loadSelfieThumbs(v){
  for(const el of $$('[data-selfiethumb]',v)){
    const path=el.dataset.selfiethumb; if(!path){ continue; }   // no path = step not signed yet; keep its placeholder
    el.classList.remove('gp-th-retry');
    // a real photo exists at this path. try twice before showing anything scary —
    // with hundreds of users live a single storage call can blip.
    let url=null;
    for(let a=0;a<2&&!url;a++){
      try{ url=await thumbURL(path); }
      catch(e){ if(a===0) await new Promise(r=>setTimeout(r,500)); }
    }
    if(url){
      el.innerHTML='<img src="'+url+'" alt="selfie">'; el.classList.add('has');
      el.onclick=()=>showSelfie(path,el.dataset.slabel||'Selfie'); }
    else {   // the photo is really there in the record, it just didn't load — let them retry, don't imply it's gone
      el.classList.add('gp-th-retry'); el.classList.remove('has');
      el.innerHTML='<span class="gp-th-none">tap to retry</span>';
      el.onclick=()=>{ el.innerHTML='<span class="spin sm"></span>'; loadSelfieThumbs(el.parentElement||v); };
    }
  }
}
/* the requester collects one signature: pick whoever is available for this step,
   hand them the phone, they take a live selfie to approve — or decline */
function getSignFlow(g){
  const role=g.status==='pending_hod'?'HOD':'HR';
  let picked=null;
  const personRow=u=>'<button data-u="'+u.id+'"><div class="av sm">'+inits(u.name)+'</div><div style="min-width:0"><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.role||'')+(u.dept?' · '+esc(u.dept):'')+'</div></div></button>';
  const {el,close}=modal({title:'Get '+role+' signature',body:'<div id="gs-body"></div>',
    onOpen:(mv,cl)=>{ renderPick(mv,cl); }});
  function renderPick(mv,cl){
    const b=$('#gs-body',mv);
    b.innerHTML='<p style="margin-top:0" class="hint">Pick the '+role+' who is signing — whoever is available, not necessarily your own '+role+'.</p>'+
      '<div class="gp-pick"><input type="text" class="gp-search" placeholder="Search by name, department or email"><div class="gp-res"></div></div>';
    const inp=$('input',b), res=$('.gp-res',b); inp.focus();
    inp.oninput=()=>{ const q=inp.value.trim().toLowerCase(); if(!q){res.innerHTML='';return}
      const hits=DB.users.filter(u=>u.active&&u.id!==ME.id&&(g.status!=='pending_hr'||u.id!==g.hodId)&&(u.name+' '+u.email+' '+u.dept+' '+u.role).toLowerCase().includes(q)).slice(0,7);
      res.innerHTML=hits.length?'<div class="results inline">'+hits.map(personRow).join('')+'</div>':'<div class="results inline"><div class="hint" style="padding:12px 14px">Nobody matches that.</div></div>';
      $$('.results button',res).forEach(x=>x.onclick=()=>{picked=user(x.dataset.u);renderHandoff(mv,cl)});
    };
  }
  function renderHandoff(mv,cl){
    const b=$('#gs-body',mv);
    b.innerHTML='<div class="gp-picked"><div class="av sm">'+inits(picked.name)+'</div><div style="flex:1;min-width:0"><b>'+esc(picked.name)+'</b><div class="hint">'+esc(picked.role||'')+(picked.dept?' · '+esc(picked.dept):'')+'</div></div><button class="btn sm" data-change>Change</button></div>'+
      '<div class="card pad" style="margin-top:12px;padding:10px 12px"><div><b>'+esc(g.name||user(g.requesterId).name)+'</b> — '+gpSeqChip(g)+'</div><div class="hint" style="margin-top:3px">'+esc(gpMonthName(gpMonthKey(g)))+' so far: '+gpMonthLine(g.requesterId,gpMonthKey(g))+'</div></div>'+
      '<div class="banner live" style="margin-top:12px"><div>Hand the phone to <b>'+esc(picked.name)+'</b>. They approve by taking a live selfie, or decline. The time is recorded automatically.</div></div>'+
      '<div class="row" style="gap:9px;margin-top:12px"><button class="btn primary" id="gs-selfie">Take '+role+' selfie</button><button class="btn bad" id="gs-decline">Decline</button></div>'+
      '<div id="gs-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>';
    $('[data-change]',b).onclick=()=>{picked=null;renderPick(mv,cl)};
    $('#gs-selfie',b).onclick=async()=>{ const p=await captureSelfie(picked.name+' — '+role+' approval selfie'); if(!p) return;
      busy(true); try{ await rpc('gp_sign',{p_id:g.id,p_person:picked.id,p_selfie:p}); await load(['gate','notif']); cl(); toast(role+' signed.','ok'); render(); }
      catch(e){ $('#gs-err',b).textContent=(e.message||'').replace(/^.*?: /,''); }finally{ busy(false); } };
    $('#gs-decline',b).onclick=()=>renderDecline(mv,cl);
  }
  function renderDecline(mv,cl){
    const b=$('#gs-body',mv);
    b.innerHTML='<p style="margin-top:0"><b>'+esc(picked.name)+'</b> ('+role+') is declining this pass.</p><div><label for="gs-reason">Reason (optional)</label><textarea id="gs-reason" placeholder="e.g. Not required today."></textarea></div>'+
      '<div class="row" style="gap:9px;margin-top:12px"><button class="btn" id="gs-back">Back</button><button class="btn bad" id="gs-do">Confirm decline</button></div><div id="gs-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>';
    $('#gs-back',b).onclick=()=>renderHandoff(mv,cl);
    $('#gs-do',b).onclick=async()=>{ busy(true);
      try{ await rpc('gp_reject',{p_id:g.id,p_person:picked.id,p_reason:$('#gs-reason',b).value.trim()}); await load(['gate','notif']); cl(); toast('Pass declined.','ok'); render(); }
      catch(e){ $('#gs-err',b).textContent=(e.message||'').replace(/^.*?: /,''); }finally{ busy(false); } };
  }
}
/* ---- compact console row (used for 100s of entries) ---- */
function gpGateBtnLabel(g){ return g.status==='out'?'Return &amp; close':(g.kind==='official'?'Sign out':'Approve &amp; close'); }
function gpRow(g,opts){
  opts=opts||{};
  const names=['Requester','HOD','HR'], sels=[g.reqSelfie,g.hodSelfie,g.hrSelfie];
  const signedAt=[g.createdAt,g.hodAt,g.hrAt];
  const th=sels.map((p,i)=>'<span class="gp-mini'+(p?'':' gp-mini-empty')+'" data-selfiethumb="'+esc(p||'')+'" data-slabel="'+names[i]+' — '+esc(g.name||'')+'" title="'+esc(names[i]+(p?' selfie':(signedAt[i]?' — photo expired':' — not signed yet')))+'">'+(p?'<span class="spin sm"></span>':'<span class="gp-mini-x">'+(signedAt[i]?'·':names[i][0])+'</span>')+'</span>').join('');
  const hodN=g.hodId?user(g.hodId).name:'', hrN=g.hrId?user(g.hrId).name:'';
  const appr=(hodN||hrN)?('HOD '+esc(hodN||'—')+' · HR '+esc(hrN||'—')):'';
  const timeline=g.outAt?(g.returnAt?('out '+fmtT(g.outAt)+' → '+fmtT(g.returnAt)+' ('+gpDuration(g.outAt,g.returnAt)+')'):('out '+fmtT(g.outAt))):'';
  return '<tr data-gp="'+g.id+'"><td class="gp-rth">'+th+'</td>'+
    '<td style="min-width:0"><b>'+esc(g.name||user(g.requesterId).name)+'</b> <span class="hint">'+esc(g.ref)+'</span>'+
      '<div class="hint">'+esc(gpKindLabel(g))+(g.dept?' · '+esc(g.dept):'')+' · '+esc(fmtDT(g.createdAt))+' · '+gpSeqChip(g)+'</div>'+
      (appr?'<div class="hint">'+appr+'</div>':'')+(timeline?'<div class="hint">'+esc(timeline)+'</div>':'')+'</td>'+
    '<td class="meta">'+gpTag(g)+'</td>'+
    (opts.action?'<td class="meta">'+opts.action+'</td>':'')+'</tr>';
}
const gpSection=(title,count,inner)=>'<div class="card" style="margin-bottom:14px"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line)"><h3>'+esc(title)+'</h3><span class="tag '+(count?'t-ok':'t-wait')+'" style="margin-left:auto">'+count+'</span></div>'+inner+'</div>';
/* reactive bifurcation bar: one chip per pass type with a live count; tap to filter.
   `base` is the set the counts are drawn from (today's at-gate + cleared). */
function gpKindBar(base){
  const cnt=k=>base.filter(g=>g.kind===k).length;
  const chip=(val,label,n)=>{ const on=gateKindFilter===val;
    return '<button data-gk="'+val+'" style="display:inline-flex;align-items:center;gap:7px;border:1px solid '+(on?'var(--indigo)':'var(--line)')+';background:'+(on?'var(--indigo)':'var(--card,#fff)')+';color:'+(on?'#fff':'inherit')+';border-radius:999px;padding:7px 14px;font-size:13px;font-weight:600;cursor:pointer">'+
      '<span style="display:inline-flex;min-width:20px;height:20px;align-items:center;justify-content:center;border-radius:999px;font-size:12px;line-height:1;padding:0 6px;background:'+(on?'rgba(255,255,255,.26)':'var(--wash,#eef2ff)')+';color:'+(on?'#fff':'var(--indigo)')+'">'+n+'</span>'+esc(label)+'</button>'; };
  return '<div class="row" style="gap:9px;flex-wrap:wrap;align-items:center;margin-bottom:14px">'+
    chip('all','All',base.length)+GP_KINDS.map(k=>chip(k[0],k[1],cnt(k[0]))).join('')+
    '<button class="btn sm" id="gc-xlsx" style="margin-left:auto">⬇ Excel (this view)</button></div>';
}
/* download the currently selected console view (today, filtered by type) */
function gateConsoleExport(){
  if(!window.XLSX){ toast('Spreadsheet engine still loading — try again in a moment.','bad'); return; }
  const fk=gateKindFilter, base=gpAtGate().concat(gpClearedToday());
  const sel=base.filter(g=>fk==='all'||g.kind===fk);
  if(!sel.length) return toast('Nothing in this view to download.','bad');
  const rows=sel.map(gpToObj), ws=XLSX.utils.json_to_sheet(rows), wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,'Gate '+DAY());
  XLSX.writeFile(wb,'gate-today_'+DAY()+(fk==='all'?'':'_'+fk)+'.xlsx');
  toast('Downloaded '+sel.length+' entr'+(sel.length===1?'y':'ies')+'.','ok');
}
/* the gateman/HR-head console: dense rows, newest live at the top */
function gateConsole(){
  const gm=isGateman(ME);
  let h='';
  if(gm){
    const needsAll=gpAtGate(), doneAll=gpClearedToday();
    const fk=gateKindFilter, keep=g=>fk==='all'||g.kind===fk;
    const needs=needsAll.filter(keep), done=doneAll.filter(keep);
    const suffix=fk==='all'?'':' · '+gpKindLabel(fk);
    h+=gpKindBar(needsAll.concat(doneAll));
    h+=gpSection('At the gate'+suffix,needs.length,
      needs.length
        ? '<div style="padding:10px 16px 0" class="hint">Tap a photo to enlarge. New passes arrive here live.</div><table class="cards gp-dense"><tbody>'+needs.map(g=>gpRow(g,{action:'<button class="btn primary sm" data-gate="'+g.id+'">'+gpGateBtnLabel(g)+'</button>'})).join('')+'</tbody></table>'
        : '<div class="empty" style="padding:24px 16px"><h3>'+(fk==='all'?'No one at the gate right now':'No '+esc(gpKindLabel(fk).toLowerCase())+' at the gate right now')+'</h3><p class="hint">Cleared passes land here the moment HR signs — live.</p></div>');
    h+=gpSection('Cleared today'+suffix,done.length,
      done.length ? '<table class="cards gp-dense"><tbody>'+done.map(g=>gpRow(g,{})).join('')+'</tbody></table>'
        : '<div class="empty" style="padding:18px 16px"><p class="hint">Nothing cleared yet today'+(fk==='all'?'':' in this type')+'.</p></div>');
  } else {
    const all=gpAllToday();
    h+='<div class="hint" style="margin:-2px 0 12px">Live, read-only view of every gate pass today. Full history and graphs are under Reports.</div>'+
      gpSection("Today's gate passes",all.length,
      all.length ? '<table class="cards gp-dense"><tbody>'+all.map(g=>gpRow(g,{})).join('')+'</tbody></table>'
        : '<div class="empty" style="padding:22px 16px"><p class="hint">No passes today yet.</p></div>');
  }
  return h;
}
/* the create form + the signer's own passes (second tab for gatemen/HR heads) */
function gateCreateAndMine(){
  const mine=gpMine(); let h='';
  const next=gpMyNext();
  if(next.length) h+='<div class="card" style="margin-bottom:14px;border-color:var(--indigo)"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line)"><h3>Collect your signatures</h3><span class="tag t-prog" style="margin-left:auto">'+next.length+'</span></div>'+
    '<div style="padding:12px 16px" class="hint">Walk up to whichever HOD is free, pick them here and hand over your phone for their selfie. Then do the same with HR.</div>'+
    '<div class="gp-list">'+next.map(g=>gpCard(g,
      '<button class="btn primary" data-getsign="'+g.id+'">'+(g.status==='pending_hod'?'Get HOD sign':'Get HR sign')+'</button>'+
      (ME.owner?'':'<button class="btn bad" data-del="'+g.id+'">Delete</button>'))).join('')+'</div></div>';

  // passes I approved (as HOD or HR)
  const signed=gpSignedByMe();
  if(signed.length){
    const groups={}; signed.forEach(g=>{const t=g.hodId===ME.id?g.hodAt:g.hrAt; const k=new Date(t||g.createdAt).toISOString().slice(0,7);(groups[k]=groups[k]||[]).push(g)});
    const months=Object.keys(groups).sort().reverse();
    h+='<div class="card" style="margin-bottom:14px"><div class="row" style="padding:13px 16px;border-bottom:1px solid var(--line)"><h3>Passes you have approved</h3><span class="tag t-ok" style="margin-left:auto">'+signed.length+' signed</span></div>'+
      months.map(m=>{const label=new Date(m+'-01').toLocaleDateString('en-IN',{month:'long',year:'numeric'});const list=groups[m];
        return '<div class="gp-month"><div class="gp-month-h">'+esc(label)+' <span class="hint">· '+list.length+' approved</span></div>'+
          '<table class="cards"><tbody>'+list.map(g=>{const role=gpMyRole(g),when=g.hodId===ME.id?g.hodAt:g.hrAt,sel=g.hodId===ME.id?g.hodSelfie:g.hrSelfie;
            return '<tr><td><b>'+esc(g.name||user(g.requesterId).name)+'</b><div class="hint">'+esc(gpKindLabel(g))+' · '+esc(g.ref)+' · signed as '+role+' on '+esc(fmtDT(when))+'</div></td>'+
              '<td class="meta">'+gpTag(g)+'</td><td class="meta"><button class="btn sm" data-selfie="'+esc(sel||'')+'" data-slabel="'+esc((g.name||'')+' — your '+role+' selfie')+'"'+(sel?'':' disabled')+'>Selfie</button></td></tr>'}).join('')+'</tbody></table></div>'}).join('')+
      '</div>';
  }

  // create a pass
  const d=gpDraft||(gpDraft={kind:'early',half:'',employeeId:ME.empId||'',name:ME.name||'',dept:ME.dept||'',purpose:'',selfie:null});
  if(!d.employeeId&&ME.empId) d.employeeId=ME.empId;   // backfill if the draft was created before we knew the emp id
  h+='<div class="card pad"><h3>Create a pass</h3>'+
    '<div style="margin:12px 0"><label for="g-kind">Type of pass</label><select id="g-kind">'+
      GP_KINDS.map(k=>'<option value="'+k[0]+'" '+(d.kind===k[0]?'selected':'')+'>'+esc(k[1])+'</option>').join('')+'</select></div>'+
    '<div class="hint" id="g-kindnote" style="margin:-4px 0 12px">'+gpKindNote(d.kind)+'</div>'+
    '<div id="g-halfwrap" style="margin:-4px 0 12px'+(d.kind==='halfday'?'':';display:none')+'"><label for="g-half">Which half?</label>'+
      '<div class="seg" id="g-half"><button type="button" data-h="1st" class="'+(d.half==='1st'?'on':'')+'">1st half</button>'+
      '<button type="button" data-h="2nd" class="'+(d.half==='2nd'?'on':'')+'">2nd half</button></div></div>'+
    '<div class="grid g2"><div><label for="g-emp">Employee ID</label><input id="g-emp" type="text" value="'+esc(d.employeeId)+'" placeholder="Your employee code"></div>'+
      '<div><label for="g-name">Name</label><input id="g-name" type="text" value="'+esc(d.name)+'"></div></div>'+
    '<div class="grid g2" style="margin-top:12px"><div><label for="g-dept">Department</label><select id="g-dept">'+deptOptions(d.dept)+'</select></div>'+
      '<div><label>Date</label><input type="text" value="'+esc(fmtD(Date.now()))+'" disabled></div></div>'+
    '<div style="margin-top:12px"><label for="g-purpose">Purpose</label><textarea id="g-purpose" placeholder="Where are you going and why?">'+esc(d.purpose)+'</textarea></div>'+
    '<div style="margin-top:14px"><label>Your selfie (signature)</label><div id="g-selfie-wrap" class="gp-selfie-wrap"></div></div>'+
    '<div class="hint" style="margin-top:10px">After you create the pass, you take it to whichever HOD, then HR, is available for their selfie.</div>'+
    '<div id="g-err" style="color:var(--stop);font-size:13px;margin-top:12px"></div>'+
    '<div class="row" style="gap:9px;margin-top:12px"><button class="btn primary" id="g-send">Create pass</button><button class="btn" id="g-clear">Clear</button></div></div>';

  // history, month-wise
  const openMine=mine.filter(g=>['pending_hod','pending_hr','pending_gate','out'].includes(g.status));
  const groups={}; mine.forEach(g=>{const k=String(g.passDate||'').slice(0,7)||new Date(g.createdAt).toISOString().slice(0,7);(groups[k]=groups[k]||[]).push(g)});
  const months=Object.keys(groups).sort().reverse();
  h+='<div class="card" style="margin-top:16px"><div class="row" style="padding:13px 16px;border-bottom:1px solid var(--line)"><h3>My passes</h3><span class="hint" style="margin-left:auto">'+mine.length+' in all · '+openMine.length+' open</span></div>';
  if(!mine.length) h+='<div class="empty" style="padding:26px 16px"><h3>No passes yet</h3><p class="hint">Create one above.</p></div>';
  else h+=months.map(m=>{const label=new Date(m+'-01').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
    const list=groups[m];
    return '<div class="gp-month"><div class="gp-month-h">'+esc(label)+' <span class="hint">· '+list.length+' pass'+(list.length!==1?'es':'')+' · '+gpMonthLine(ME.id,m)+'</span></div>'+
      '<div class="gp-list" style="padding:0 12px 12px">'+list.map(g=>gpCard(g,gpCanDelete(g)&&!ME.owner?'<button class="btn bad" data-del="'+g.id+'">Delete</button>':null)).join('')+'</div></div>'}).join('');
  h+='</div>';
  return h;
}
function viewGate(){
  if(gateViewer()){
    head('Gate Pass',isGateman(ME)?'Clear people at the gate — photos side by side, updating live':'Live view of every gate pass');
    const tab=gateTab||'desk';
    return '<div class="tabs"><button data-gt="desk" class="'+(tab==='desk'?'on':'')+'">'+(isGateman(ME)?'At the gate':'All entries')+'</button>'+
      '<button data-gt="new" class="'+(tab==='new'?'on':'')+'">New pass</button></div>'+
      '<div id="gate-body">'+(tab==='desk'?gateConsole():gateCreateAndMine())+'</div>';
  }
  head('Gate Pass','Take an early-going pass or an outpass — a live selfie is your signature');
  return gateCreateAndMine();
}
function wireGate(v){
  // console tabs (gateman / HR head)
  $$('[data-gt]',v).forEach(b=>b.onclick=()=>{ gateTab=b.dataset.gt; render(); });
  // bifurcation chips (early / half day / outpass) + per-view Excel
  $$('[data-gk]',v).forEach(b=>b.onclick=()=>{ gateKindFilter=b.dataset.gk; render(); });
  if($('#gc-xlsx',v)) $('#gc-xlsx',v).onclick=()=>gateConsoleExport();
  // whole console/history row → open the pass's photos & timeline
  if($('#g-send',v)){
  const d=gpDraft;
  // selfie
  const paintSelfie=()=>{ const w=$('#g-selfie-wrap',v); if(!w) return;
    w.innerHTML=d.selfie
      ? '<div class="gp-selfie-done"><span class="gp-selfie-ok">✓ Selfie taken</span><button class="btn sm" id="g-selfie-view">View</button><button class="btn sm" id="g-selfie-redo">Retake</button></div>'
      : '<button class="btn" id="g-selfie-take">📷 Take live selfie</button>';
    if($('#g-selfie-take',w)) $('#g-selfie-take',w).onclick=async()=>{const p=await captureSelfie('Your selfie'); if(p){d.selfie=p; paintSelfie()}};
    if($('#g-selfie-redo',w)) $('#g-selfie-redo',w).onclick=async()=>{const p=await captureSelfie('Retake your selfie'); if(p){d.selfie=p; paintSelfie()}};
    if($('#g-selfie-view',w)) $('#g-selfie-view',w).onclick=()=>showSelfie(d.selfie,'Your selfie');
  };
  paintSelfie();
  // kind dropdown + half-day selector (1st / 2nd half)
  const paintHalf=()=>{ const wrap=$('#g-halfwrap',v); if(!wrap) return;
    wrap.style.display = d.kind==='halfday' ? '' : 'none';
    $$('#g-half button',v).forEach(b=>b.classList.toggle('on', b.dataset.h===d.half)); };
  $$('#g-half button',v).forEach(b=>b.onclick=()=>{ d.half=b.dataset.h; paintHalf(); });
  const gk=$('#g-kind',v); if(gk) gk.onchange=()=>{ d.kind=gk.value; if(d.kind!=='halfday') d.half=''; $('#g-kindnote',v).innerHTML=gpKindNote(d.kind); paintHalf(); };
  paintHalf();
  const bind=(id,key)=>{const el=$(id,v); if(el) el.oninput=()=>d[key]=el.value; if(el&&el.tagName==='SELECT') el.onchange=()=>d[key]=el.value;};
  bind('#g-emp','employeeId'); bind('#g-name','name'); bind('#g-dept','dept'); bind('#g-purpose','purpose');
  if($('#g-dept',v)) $('#g-dept',v).value=d.dept||'';
  $('#g-clear',v).onclick=()=>{gpDraft=null;render()};
  $('#g-send',v).onclick=async()=>{
    const err=$('#g-err',v); err.textContent='';
    if(!d.name.trim()) return err.textContent='Enter your name.';
    if(d.kind==='halfday'&&!d.half) return err.textContent='Choose the 1st half or the 2nd half.';
    if(!d.purpose.trim()) return err.textContent='Enter the purpose.';
    if(!d.selfie) return err.textContent='Take your live selfie — it is your signature.';
    if(d.kind==='early'&&gpEarlyUsed()>=2) return err.textContent='You have already used both early-going passes this month.';
    busy(true);
    try{ await rpc('gp_create',{p_kind:d.kind,p_employee_id:d.employeeId.trim(),p_name:d.name.trim(),p_dept:d.dept,p_purpose:d.purpose.trim(),p_selfie:d.selfie,p_half:(d.kind==='halfday'?d.half:null)});
      gpDraft=null; await load(['gate','notif']); toast('Pass created. Now take it to an HOD for their selfie.','ok'); render(); }
    catch(e){ err.textContent=(e.message||'').replace(/^.*?: /,''); }
    finally{ busy(false); }
  };
  } // end create-form wiring
  // collect an HOD / HR signature on my own pass
  $$('[data-getsign]',v).forEach(b=>b.onclick=()=>{ const g=DB.passes.find(x=>x.id===b.dataset.getsign); if(g) getSignFlow(g); });
  // delete my own pass while it has not reached the gate
  $$('[data-del]',v).forEach(b=>b.onclick=()=>{ const g=DB.passes.find(x=>x.id===b.dataset.del); if(!g) return;
    const signed=(g.hodAt?1:0)+(g.hrAt?1:0);
    modal({title:'Delete this pass',
      body:'<p style="margin-top:0">Delete <b>'+esc(g.ref)+'</b> ('+esc(gpKindLabel(g).toLowerCase())+')?</p>'+
        '<p class="hint">It is removed completely — it will not count'+(g.kind==='early'?' against your two early-going passes this month':'')+
        (signed?', and it disappears from the '+(signed===2?'HOD and HR':'approver')+' page too':'')+'. This cannot be undone.</p>',
      footer:'<button class="btn" data-x>Keep it</button><button class="btn bad" id="gd-do">Delete</button>',
      onOpen:(mv,cl)=>{$('#gd-do',mv).onclick=async()=>{ busy(true);
        try{ await rpc('gp_delete',{p_id:g.id});
          const ps=[g.reqSelfie,g.hodSelfie,g.hrSelfie].filter(Boolean);
          if(ps.length){ try{ await removeObjects(ps) }catch(_){} }   // best-effort; removeObjects also drops the .t.jpg thumbnails (item 15)
          await load(); cl(); toast('Pass deleted.','ok'); render(); }
        catch(e){ busy(false); cl(); fail(e); }finally{ busy(false); } }}}); });
  $$('[data-gate]',v).forEach(b=>b.onclick=async()=>{ const g=DB.passes.find(x=>x.id===b.dataset.gate); if(!g) return;
    busy(true); try{ const r=await rpc('gp_gate',{p_id:g.id}); await load(['gate','notif']); toast(r==='out'?'Out-time recorded.':'Closed.','ok'); render(); }catch(e){ fail(e); }finally{ busy(false); } });
  // selfie view buttons inside timelines
  $$('[data-selfie]',v).forEach(b=>b.onclick=()=>showSelfie(b.dataset.selfie||null,b.dataset.slabel||'Selfie'));
  loadSelfieThumbs(v);   // gateman console: load the side-by-side approval selfies
}

/* ============================================================
   Gate Pass Reports — interactive graphs + downloads
   ============================================================ */
let gpRepFilter=null, gpRepDrill=null;   // gpRepDrill={by,val} drills the entries list from a clicked bar/tile
function gpRepDefaults(){ const to=DAY(); const d=new Date(); d.setDate(d.getDate()-29);
  return {from:d.toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'}),to:to,type:'all',dept:'all',q:''}; }
function gpRepData(){ const f=gpRepFilter, q=(f.q||'').trim().toLowerCase();
  return DB.passes.filter(g=>{ const d=String(g.passDate||'').slice(0,10);
    if(f.from&&d<f.from) return false; if(f.to&&d>f.to) return false;
    if(f.type!=='all'&&g.kind!==f.type) return false;
    if(f.dept!=='all'&&(g.dept||'')!==f.dept) return false;
    if(q&&!((g.name||user(g.requesterId).name)+' '+(g.employeeId||'')+' '+(g.ref||'')+' '+(g.dept||'')).toLowerCase().includes(q)) return false;
    return true; }); }
const gpAgg=(rows,keyFn)=>{ const m={}; rows.forEach(g=>{const k=keyFn(g)||'—'; m[k]=(m[k]||0)+1}); return Object.entries(m).map(([label,value])=>({label,value})); };
/* a bar chart whose rows can be clicked to drill the entries list. dim names the
   dimension (dept/type/status/day/person); each row's key is what a pass is matched on. */
function gpBar(title,rows,color,dim){
  const max=Math.max(1,...rows.map(r=>r.value));
  const body=rows.length?rows.map(r=>{ const key=r.key!=null?r.key:r.label;
      const on=dim&&gpRepDrill&&gpRepDrill.by===dim&&String(gpRepDrill.val)===String(key);
      return '<div class="gpr-bar'+(dim?' gpr-click':'')+(on?' on':'')+'"'+(dim?' data-gpby="'+esc(dim)+'" data-gpval="'+esc(String(key))+'"':'')+'>'+
        '<div class="gpr-bar-l" title="'+esc(r.label)+'">'+esc(r.label)+'</div>'+
        '<div class="gpr-bar-t"><i style="width:'+Math.round(r.value/max*100)+'%'+(color?';background:'+color:'')+'"></i></div>'+
        '<div class="gpr-bar-v num">'+r.value+'</div></div>'; }).join('')
    :'<div class="hint" style="padding:12px 2px">No data in this range.</div>';
  return '<div class="card pad"><h3>'+esc(title)+'</h3>'+(dim?'<div class="hint" style="margin-top:3px">Tap a row to list those passes.</div>':'')+'<div style="margin-top:12px">'+body+'</div></div>';
}
function gpDrillMatch(g){ const d=gpRepDrill; if(!d) return true;
  if(d.by==='dept')   return (g.dept||'—')===d.val;
  if(d.by==='type')   return g.kind===d.val;
  if(d.by==='status') return g.status===d.val;
  if(d.by==='day')    return String(g.passDate||'').slice(0,10)===d.val;
  if(d.by==='person') return (g.name||user(g.requesterId).name)===d.val;
  return true; }
/* full detail of one pass, shown in-app (no download needed) */
function gpViewPass(g){
  const row=(k,val)=>val?'<div class="row" style="justify-content:space-between;gap:14px;padding:5px 0;border-bottom:1px solid var(--line)"><span class="hint">'+esc(k)+'</span><b style="text-align:right">'+esc(val)+'</b></div>':'';
  const selBtn=(p,lbl)=>p?'<button class="btn sm" data-selfieview="'+esc(p)+'" data-slabel="'+esc(lbl)+' — '+esc(g.name||'')+'">'+esc(lbl)+' selfie</button>':'';
  modal({title:g.ref+' · '+gpKindLabel(g),
    body:'<div>'+
      row('Name',g.name||user(g.requesterId).name)+row('Employee ID',g.employeeId)+row('Department',g.dept)+
      row('Type',gpKindLabel(g))+'<div class="row" style="justify-content:space-between;gap:14px;padding:5px 0;border-bottom:1px solid var(--line)"><span class="hint">This month</span><b style="text-align:right">'+gpSeqChip(g)+'<div class="hint" style="font-weight:400">'+gpMonthLine(g.requesterId,gpMonthKey(g))+'</div></b></div>'+row('Purpose',g.purpose)+row('Status',(GP_STATUS[g.status]||['',g.status])[1])+
      row('HOD',g.hodId?user(g.hodId).name:'')+row('HR',g.hrId?user(g.hrId).name:'')+row('Cleared by',g.gateBy?user(g.gateBy).name:'')+
      row('Pass date',g.passDate)+row('Created',g.createdAt?fmtDT(g.createdAt):'')+row('HOD signed',g.hodAt?fmtDT(g.hodAt):'')+
      row('HR signed',g.hrAt?fmtDT(g.hrAt):'')+row('Out',g.outAt?fmtDT(g.outAt):'')+row('Return',g.returnAt?fmtDT(g.returnAt):'')+
      ((g.reqSelfie||g.hodSelfie||g.hrSelfie)?'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px">'+selBtn(g.reqSelfie,'Requester')+selBtn(g.hodSelfie,'HOD')+selBtn(g.hrSelfie,'HR')+'</div><div class="hint" style="margin-top:6px">Selfies auto-expire 7 days after the pass.</div>':'')+
      '</div>',
    footer:(ME.owner?(g.status==='rejected'?'':'<button class="btn" id="gp-adminkind">Change type</button>')+'<button class="btn bad" id="gp-admindel" style="margin-right:auto">Delete</button>':'')+'<button class="btn" data-x>Close</button>',
    onOpen:(mv,cl)=>{ $$('[data-selfieview]',mv).forEach(b=>b.onclick=()=>showSelfie(b.dataset.selfieview,b.dataset.slabel));
      if($('#gp-admindel',mv)) $('#gp-admindel',mv).onclick=()=>gpAdminDelete(g,cl);
      if($('#gp-adminkind',mv)) $('#gp-adminkind',mv).onclick=()=>gpAdminChangeKind(g,cl); }});
}
/* owner-only: change a pass's type in place — selfies, signatures and times stay.
   Nothing is shown anywhere about the change (migration 97 keeps an owner-only row). */
function gpAdminChangeKind(g,closeParent){
  if(!ME.owner) return;
  const who=g.name||user(g.requesterId).name, month=String(g.passDate||'').slice(0,7)||DAY().slice(0,7);
  const earlyUsed=DB.passes.filter(x=>x.id!==g.id&&x.requesterId===g.requesterId&&x.kind==='early'&&x.status!=='rejected'&&String(x.passDate||'').slice(0,7)===month).length;
  const st={kind:g.kind,half:g.halfPart||''};
  modal({title:'Change pass type · '+g.ref,
    body:'<p class="hint" style="margin-top:0"><b>'+esc(who)+'</b> · now <b>'+esc(gpKindLabel(g))+'</b> · '+esc((GP_STATUS[g.status]||['',g.status])[1])+'<br>The selfies, signatures and times stay as they are — only the type changes.</p>'+
      '<label>New type</label><div id="gk-kinds" class="row" style="gap:8px;flex-wrap:wrap;margin-top:4px">'+GP_KINDS.map(k=>'<button class="btn'+(st.kind===k[0]?' primary':'')+'" data-k="'+k[0]+'" type="button">'+esc(k[1])+'</button>').join('')+'</div>'+
      '<div id="gk-half" style="margin-top:10px;'+(st.kind==='halfday'?'':'display:none')+'"><label>Which half</label><div class="row" style="gap:8px;margin-top:4px"><button class="btn'+(st.half==='1st'?' primary':'')+'" data-h="1st" type="button">1st half</button><button class="btn'+(st.half==='2nd'?' primary':'')+'" data-h="2nd" type="button">2nd half</button></div></div>'+
      '<div id="gk-note" class="hint" style="margin-top:10px"></div><div class="hint" style="margin-top:6px">The pass number follows the type (GP-O… becomes GP-E…), so nothing shows it was ever different.</div>'+
      '<div id="gk-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="gk-go">Change</button>',
    onOpen:(mv,cl)=>{
      const paint=()=>{ $$('#gk-kinds [data-k]',mv).forEach(b=>b.classList.toggle('primary',b.dataset.k===st.kind));
        $('#gk-half',mv).style.display=st.kind==='halfday'?'':'none'; $$('#gk-half [data-h]',mv).forEach(b=>b.classList.toggle('primary',b.dataset.h===st.half));
        const n=$('#gk-note',mv);
        n.innerHTML=st.kind==='early'?('Early goings this month for '+esc(who)+': <b>'+earlyUsed+' of 2</b> already'+(earlyUsed>=2?' — <b style="color:var(--stop)">this would be number '+(earlyUsed+1)+'</b>':'')+'.')
          :st.kind==='official'&&g.status==='closed'?'This pass is already closed; it will stay closed as an Outpass.'
          :g.status==='out'&&st.kind!=='official'?'The person is marked out on this Outpass. As '+esc(gpKindLabel(st.kind))+' no return is expected, so the pass closes.':''; };
      paint();
      $$('#gk-kinds [data-k]',mv).forEach(b=>b.onclick=()=>{ st.kind=b.dataset.k; if(st.kind!=='halfday') st.half=''; paint(); });
      $$('#gk-half [data-h]',mv).forEach(b=>b.onclick=()=>{ st.half=b.dataset.h; paint(); });
      $('#gk-go',mv).onclick=async()=>{ const err=$('#gk-err',mv); err.textContent='';
        if(st.kind==='halfday'&&!st.half) return err.textContent='Say which half: 1st or 2nd.';
        if(st.kind===g.kind&&(st.half||'')===(g.halfPart||'')) return err.textContent='The pass is already of that type.';
        $('#gk-go',mv).disabled=true;
        try{ await rpc('gp_admin_change_kind',{p_id:g.id,p_kind:st.kind,p_half:st.kind==='halfday'?st.half:null}); cl(); if(closeParent) closeParent();
          await load(['gate']); toast('Pass changed to '+gpKindLabel({kind:st.kind,halfPart:st.half})+'.','ok'); render(); }
        catch(e){ $('#gk-go',mv).disabled=false; err.textContent=(e&&e.message||'').replace(/^.*?: /,'')||'Could not change the pass.'; } }; }});
}
/* owner-only: remove one gate pass (a duplicate or wrong entry); logged permanently */
function gpAdminDelete(g,closeParent){
  if(!ME.owner) return;
  modal({title:'Delete this gate pass',
    body:'<p style="margin-top:0">Permanently remove <b>'+esc(g.ref)+'</b> — '+esc(g.name||user(g.requesterId).name)+' · '+esc(gpKindLabel(g))+'. '+(g.kind==='early'?'It will no longer count as an early going for the month. ':'')+'The selfies are deleted with it.</p>'+
      '<div style="margin-top:10px"><label for="gad-why">Reason (for your own record only)</label><input id="gad-why" type="text" placeholder="e.g. did not go / duplicate of GP-E1040"></div>'+
      '<div id="gad-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Keep it</button><button class="btn bad" id="gad-go">Delete</button>',
    onOpen:(mv,cl)=>{ $('#gad-go',mv).onclick=async()=>{ const why=$('#gad-why',mv).value.trim();
      if(why.length<3) return $('#gad-err',mv).textContent='Give a short reason for the record.';
      $('#gad-go',mv).disabled=true;
      const paths=[g.reqSelfie,g.hodSelfie,g.hrSelfie].filter(Boolean);
      try{ try{ await removeObjects(paths); }catch(e){}
        await rpc('gp_admin_delete',{p_id:g.id,p_why:why}); cl(); if(closeParent) closeParent(); await load(['gate','notif']); toast('Gate pass deleted.','ok'); render(); }
      catch(e){ $('#gad-go',mv).disabled=false; $('#gad-err',mv).textContent=(e.message||'').replace(/^.*?: /,''); } }; }});
}
function gpRepBody(){
  const rows=gpRepData(), byType=k=>rows.filter(g=>g.kind===k).length;
  const kpis='<div class="grid g4" style="margin:14px 0">'+
    stat('Total passes',rows.length,'In the selected range','var(--indigo)')+
    stat('Early / Half / Outpass',byType('early')+' / '+byType('halfday')+' / '+byType('official'),'By type','var(--cyan)')+
    '<div class="gpr-click" data-gpby="status" data-gpval="out">'+stat('Currently out',rows.filter(g=>g.status==='out').length,'Tap to list · not back yet',rows.some(g=>g.status==='out')?'var(--hold)':'var(--seal)')+'</div>'+
    '<div class="gpr-click" data-gpby="status" data-gpval="rejected">'+stat('Rejected',rows.filter(g=>g.status==='rejected').length,'Tap to list · declined','var(--stop)')+'</div>'+'</div>';
  const deptAgg=gpAgg(rows,g=>g.dept).sort((a,b)=>b.value-a.value);
  const typeAgg=GP_KINDS.map(k=>({label:k[1],value:byType(k[0]),key:k[0]}));
  const statusAgg=[['With HOD','pending_hod'],['With HR','pending_hr'],['At gate','pending_gate'],['Out','out'],['Closed','closed'],['Rejected','rejected']].map(([lbl,st])=>({label:lbl,value:rows.filter(g=>g.status===st).length,key:st}));
  const m={}; rows.forEach(g=>{const k=String(g.passDate||'').slice(0,10); m[k]=(m[k]||0)+1}); const dayAgg=Object.keys(m).sort().map(k=>({label:k.slice(5),value:m[k],key:k}));
  const personAgg=gpAgg(rows,g=>g.name||user(g.requesterId).name).sort((a,b)=>b.value-a.value).slice(0,10);
  const multi=personAgg.filter(p=>p.value>1).length;
  // the entries list — drilled by whatever bar/tile is selected, viewable in-app
  const erows=rows.filter(gpDrillMatch).sort((a,b)=>b.createdAt-a.createdAt);
  const dName={dept:'Department',type:'Type',status:'Status',day:'Day',person:'Person'};
  const drillHdr=gpRepDrill?'<span class="tag t-prog" style="margin-left:auto">'+esc(dName[gpRepDrill.by]+': '+gpRepDrill.val)+' · '+erows.length+'</span><button class="btn ghost sm" id="gpr-clear">Clear</button>'
    :'<span class="hint" style="margin-left:auto">'+erows.length+' entr'+(erows.length===1?'y':'ies')+'</span>';
  const entries='<div class="card" style="margin-top:14px"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line)"><h3>Gate pass entries</h3>'+drillHdr+'</div>'+
    (erows.length?'<table class="cards"><tbody>'+erows.map(g=>gpRow(g,{action:'<button class="btn sm" data-gpview="'+g.id+'">View</button>'})).join('')+'</tbody></table>'
      :'<div class="empty" style="padding:22px 16px"><h3>No passes</h3><p class="hint">Nothing matches this selection.</p></div>')+'</div>';
  return kpis+
    '<div class="grid g2" style="gap:14px;align-items:start">'+
      gpBar('Passes by department',deptAgg,'var(--indigo)','dept')+
      gpBar('Passes by type',typeAgg,'var(--cyan)','type')+
      gpBar('Passes by day',dayAgg,'var(--seal)','day')+
      gpBar('By status',statusAgg,'var(--hold)','status')+
    '</div>'+
    gpBar('People with the most passes'+(multi?' · '+multi+' took more than one':''),personAgg,'var(--indigo-deep)','person')+
    entries;
}
function viewGpReport(){
  head('Gate Pass Reports','Live analytics across every gate pass — filter, then download');
  if(!gpRepFilter) gpRepFilter=gpRepDefaults();
  const f=gpRepFilter, depts=Array.from(new Set(DB.passes.map(g=>g.dept).filter(Boolean))).sort();
  const filters='<div class="card pad"><div class="grid g4" style="gap:12px">'+
    '<div><label for="gr-from">From</label><input type="date" id="gr-from" value="'+esc(f.from)+'"></div>'+
    '<div><label for="gr-to">To</label><input type="date" id="gr-to" value="'+esc(f.to)+'"></div>'+
    '<div><label for="gr-type">Type</label><select id="gr-type"><option value="all">All types</option>'+GP_KINDS.map(k=>'<option value="'+k[0]+'" '+(f.type===k[0]?'selected':'')+'>'+esc(k[1])+'</option>').join('')+'</select></div>'+
    '<div><label for="gr-dept">Department</label><select id="gr-dept"><option value="all">All departments</option>'+depts.map(d=>'<option '+(f.dept===d?'selected':'')+'>'+esc(d)+'</option>').join('')+'</select></div>'+
    '</div><div style="margin-top:10px"><label for="gr-q">Search</label><input type="search" id="gr-q" placeholder="Name, employee ID, pass number or department" value="'+esc(f.q||'')+'"></div>'+
    '<div class="row" style="gap:9px;margin-top:12px;flex-wrap:wrap"><button class="btn" id="gr-reset">Reset to last 30 days</button><button class="btn primary" id="gr-xlsx">Download Excel</button><button class="btn" id="gr-csv">Download CSV</button></div></div>';
  return filters+'<div id="gpr-body">'+gpRepBody()+'</div>';
}
function gpToObj(g){ return {
  Ref:g.ref, Type:gpKindLabel(g), Half:(g.kind==='halfday'?gpHalfLabel(g.halfPart):''), 'No. this month':(g.status==='rejected'?'':gpSeqOf(g)), Name:g.name||user(g.requesterId).name, 'Employee ID':g.employeeId||'',
  Department:g.dept||'', Purpose:g.purpose||'', Status:(GP_STATUS[g.status]||['',g.status])[1],
  HOD:g.hodId?user(g.hodId).name:'', HR:g.hrId?user(g.hrId).name:'', 'Cleared by':g.gateBy?user(g.gateBy).name:'',
  Created:fmtDT(g.createdAt),'HOD signed':fmtDT(g.hodAt),'HR signed':fmtDT(g.hrAt),'Out':fmtDT(g.outAt),'Return':fmtDT(g.returnAt),'Pass date':g.passDate }; }
function gpRepRows(){ return gpRepData().map(gpToObj); }
function gpRepDownload(fmt){
  const rows=gpRepRows(); if(!rows.length) return toast('No entries in this range.','bad');
  const name='gate-passes_'+gpRepFilter.from+'_to_'+gpRepFilter.to;
  if(fmt==='xlsx'&&window.XLSX){ const ws=XLSX.utils.json_to_sheet(rows), wb=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb,ws,'Gate passes'); XLSX.writeFile(wb,name+'.xlsx'); return; }
  const cols=Object.keys(rows[0]);
  const csv=[cols.join(',')].concat(rows.map(r=>cols.map(c=>'"'+String(r[c]==null?'':r[c]).replace(/"/g,'""')+'"').join(','))).join('\n');
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download=name+'.csv'; a.click(); URL.revokeObjectURL(a.href);
}
function wireGpReport(v){
  const f=gpRepFilter;
  const paintBody=()=>{ const b=$('#gpr-body',v); if(!b) return; b.innerHTML=gpRepBody();
    const drill=(by,val)=>{ gpRepDrill=(gpRepDrill&&gpRepDrill.by===by&&String(gpRepDrill.val)===String(val))?null:{by,val}; paintBody(); };
    $$('[data-gpby]',b).forEach(el=>el.onclick=()=>drill(el.dataset.gpby,el.dataset.gpval));
    if($('#gpr-clear',b)) $('#gpr-clear',b).onclick=()=>{ gpRepDrill=null; paintBody(); };
    $$('[data-gpview]',b).forEach(btn=>btn.onclick=()=>{ const g=DB.passes.find(x=>x.id===btn.dataset.gpview); if(g) gpViewPass(g); });
    loadSelfieThumbs(b);
  };
  const set=(id,key)=>{const el=$(id,v); if(el) el.onchange=()=>{ f[key]=el.value; gpRepDrill=null; paintBody(); };};
  set('#gr-from','from'); set('#gr-to','to'); set('#gr-type','type'); set('#gr-dept','dept');
  const qi=$('#gr-q',v); if(qi) qi.oninput=()=>{ f.q=qi.value; gpRepDrill=null; paintBody(); };
  if($('#gr-reset',v)) $('#gr-reset',v).onclick=()=>{ gpRepFilter=gpRepDefaults(); gpRepDrill=null; render(); };
  if($('#gr-xlsx',v)) $('#gr-xlsx',v).onclick=()=>gpRepDownload('xlsx');
  if($('#gr-csv',v)) $('#gr-csv',v).onclick=()=>gpRepDownload('csv');
  paintBody();
}


/* ============================================================
   ALDS PO / WO fixed flows (Stage 2 UI)
   ============================================================ */
const flowHeadLabel=h=>h==='PO'?'ALDS PO (Indent)':h==='WO'?'ALDS WO (Work order)':h==='CNG'?'CNG (Indent)':h;
const flowHeadLabelF=f=>f&&f.department==='HO'?(f.head==='PO'?'HO PO (Indent)':'HO WO (Work order)'):flowHeadLabel(f&&f.head);
// 106: after Vendor Process a new PO/WO runs on two paths at once (payment + goods), so a file
// can have two live steps. flowLives = all of them; flowLive = the one that matters to ME
// (the one I picked on the file page, else one that is with me, else the first).
const flowLives=f=>f.steps.filter(s=>s.status==='pending');
const flowPick={};
const flowLive=f=>{ const L=f.steps.filter(s=>s.status==='pending'); if(L.length<2) return L[0];
  const p=flowPick[f.id]&&L.find(s=>s.id===flowPick[f.id]); if(p) return p;
  return L.find(s=>s.actors.indexOf(ME.id)>-1&&!s.infoRequested)||L.find(s=>s.actors.indexOf(ME.id)>-1)||L.find(s=>s.infoRequested)||L[0]; };
const FLOW_PATH={pay:'Payment path',goods:'Goods path'};
// v158 (128): Payment Advice 1 is the path 'pay'; PA 2, 3 … are 'pay2', 'pay3' …
const flowPaNo=b=>b==='pay'?1:(/^pay\d{1,2}$/.test(b||'')?+b.slice(3):0);
const flowPathLabel=(b,f)=>{ const k=flowPaNo(b); return k?(f&&f.paCount>1?'Payment Advice '+k+' of '+f.paCount:(k>1?'Payment Advice '+k:FLOW_PATH.pay)):(FLOW_PATH[b]||b||''); };
const flowPaStarted=f=>f.steps.filter(x=>x.action==='payment'&&x.status==='done'&&(flowPaNo(x.branch)||!x.branch)).length;
// the goods side of a new-rule file waits for the Payment Advice (always until the first is initiated; on Advance until all are paid)
const flowGoodsLock=f=>{ if(!f.paGate||f.status!=='running') return ''; const g=f.steps.filter(x=>x.branch==='goods'); if(!g.length||g.some(x=>x.status!=='waiting')) return '';
  if(!f.steps.some(x=>x.action==='payment')) return '';
  if(!flowPaStarted(f)) return 'Opens when the first Payment Advice is initiated.';
  return f.paTerms==='advance'?'Advance payment: locked until '+(f.paCount>1?'all '+f.paCount+' Payment Advices are':'the payment is')+' fully paid.':''; };
const flowIsMine=f=>{const s=flowLive(f); return !!(s&&s.actors.indexOf(ME.id)>-1)};
// a flow's first approval group = the division's Indent / Work Order approvers
// the raiser's HOD = the person the raiser reports to. Only they may escalate past CMD,
// and only on OLD flows whose step is still marked escalatable (new flows have no escalation).
const flowRaiserHod=f=>(user(f.requesterId)||{}).managerId||null;
const flowCanEscalate=f=>{const s=flowLive(f); return !!(s&&s.escalatable&&flowRaiserHod(f)===ME.id)};
// delete a flow: the requester may, but only before any approval; an admin/owner may anytime
const flowApprovedYet=f=>(f.steps||[]).some(s=>s.action==='approve'&&s.status==='done');
const flowCanDelete=f=>f.status!=='cancelled'&&((f.requesterId===ME.id&&!flowApprovedYet(f))||ME.admin||ME.owner);
// the person a parked step is CURRENTLY on (sequential: first tagged, in order, not yet replied)
const flowActiveTag=s=>{ if(!s||!s.infoRequested) return null; const tg=infoTargets(s); if(!tg.length) return null;
  return tg.find(id=>!(s.infoReplies||[]).some(e=>(e.user_id||e.userId)===id))||null; };
// item 8 — three buckets for a running flow's live step:
//   actionable  : it's with me and I can act now (not parked on an ask)
//   taggedToMe  : I'm the person it's currently parked on (my input needed)
//   awaitingMine: I asked / own the step but it's parked on someone else right now
const flowHeld=f=>!!(f&&f.held&&f.status==='running');   // v157 (127): the raiser put the whole file on hold — nobody has anything to do on it
const flowActionableByMe=f=>{const s=flowLive(f); return !!(!flowHeld(f)&&!f.amendId&&s&&s.actors.indexOf(ME.id)>-1&&!s.infoRequested)};
// an ask stays open on its step even when a cross-check was put in front of it (98)
const flowAskStep=f=>{const s=flowLives(f).find(x=>x.infoRequested); if(s) return s; return f.steps.find(x=>x.status==='waiting'&&x.infoRequested)||null};
const flowTaggedToMe=f=>{const s=flowAskStep(f); if(flowHeld(f)||!s||!s.infoRequested||s.status!=='pending') return false; const tg=infoTargets(s);   // 121: not while a cross-check is in front of the question
  return tg.length?(flowActiveTag(s)===ME.id):(f.requesterId===ME.id)};
const flowAwaitingMyReply=f=>{const s=flowLives(f).find(x=>x.infoRequested); if(!s) return false;
  return s.actors.indexOf(ME.id)>-1 && !flowTaggedToMe(f)};
const flowMyTurn=()=>SETU_FLOWS().filter(f=>f.status==='running'&&(flowActionableByMe(f)||flowCanEscalate(f)));
const flowTagged=()=>SETU_FLOWS().filter(f=>f.status==='running'&&flowTaggedToMe(f));
const flowAwaitingReply=()=>SETU_FLOWS().filter(f=>f.status==='running'&&flowAwaitingMyReply(f));
const flowMine=()=>SETU_FLOWS().filter(f=>f.requesterId===ME.id);
const flowStageList=f=>{const order=[],seen={}; f.steps.forEach(s=>{if(!seen[s.stage]){seen[s.stage]=1;order.push(s.stage)}}); return order;};
const flowWhere=f=>{ if(f.status==='completed') return 'Completed'; const L=flowLives(f); return L.length?L.map(s=>s.stage+' · '+s.label).join('  +  '):'—'; };
const flowStatusTag=f=>f.status==='completed'?'<span class="tag t-ok">Completed</span>':f.status==='cancelled'?'<span class="tag t-bad">Cancelled</span>':flowHeld(f)?'<span class="tag t-hold">On hold</span>':'<span class="tag t-prog">In progress</span>';

let flowWhoAll=false;   // "Pending by person" table: show all people or the top 8
/* days the live step has been waiting: since the previous step was signed, else since the file was raised */
const flowWaitDays=f=>{ const s=flowLives(f)[0]; if(!s) return 0; let t=0; f.steps.forEach(x=>{ if(x&&x.status==='done'&&x.actedAt&&x.actedAt>t) t=x.actedAt; }); return daysBetween(t||f.createdAt,Date.now()); };
function flowRow(f,opts){
  opts=opts||{};
  const s=flowLive(f), act=[...new Set(flowLives(f).reduce((a,x)=>a.concat(x.actors),[]))], withWho=act.length?act.map(id=>user(id).name).slice(0,3).join(', ')+(act.length>3?' +'+(act.length-3):''):'';
  const wait=opts.nudge&&s?flowWaitDays(f):0;
  return '<tr data-flow="'+f.id+'"'+(flowTaggedToMe(f)?' class="row-tagme"':flowAwaitingMyReply(f)?' class="row-await"':'')+'><td>'+(flowRemark(f)?'<b>'+esc(remarkShort(flowRemark(f)))+'</b><div class="hint">'+esc(f.ref)+' · '+esc(flowHeadLabelF(f))+' · '+esc(f.division)+'</div>':'<b>'+esc(f.ref)+'</b> <span class="tag t-ok" style="font-size:10.5px">Fixed flow</span> <span class="hint">'+esc(flowHeadLabelF(f))+' · '+esc(f.division)+'</span>')+
    '<div class="hint">'+esc(f.title||'(no title)')+' · by '+esc(user(f.requesterId).name)+' · '+esc(fmtD(f.createdAt))+'</div>'+
    '<div class="hint">'+esc(flowWhere(f))+(withWho?' — with '+esc(withWho):'')+'</div></td>'+
    '<td class="meta">'+flowStatusTag(f)+(flowActionableByMe(f)?'<div class="hint" style="color:var(--indigo)">Your turn</div>':flowTaggedToMe(f)?'<div class="hint tag-me">Your input needed</div>':flowAwaitingMyReply(f)?'<div class="hint" style="color:var(--steel)">Awaiting reply</div>':'')+
    (opts.nudge&&s?'<div class="hint" style="margin-top:2px">'+(wait?'waiting '+wait+' d':'today')+'</div><button class="btn ghost sm" data-nudge="'+f.id+'" type="button" style="margin-top:4px;padding:2px 9px;color:var(--indigo)">👉 Nudge</button>':'')+'</td></tr>';
}
/* ALDS flows surfaced inside the normal lists (Waiting on me / My requests / All).
   They are raised from the Raise-a-request page, so there is no separate raise tab.
   Each section carries a "requester" dropdown + search so an approver facing 100s of
   flows can narrow to one person who raised them and act on just those. */
let flowFilter={turn:{req:'',q:'',stage:''},mine:{req:'',q:'',stage:''},all:{req:'',q:'',stage:''}};
const STAGE_ORDER=['Indent','Purchase','Vendor Process','Payment Advice','Advice Submit','Vendor Confirm','SRN','GRN'];
function flowSection(ctx){
  let list;
  if(ctx==='turn') list=flowMyTurn();
  else if(ctx==='tagged') list=flowTagged();
  else if(ctx==='awaiting') list=flowAwaitingReply();
  else if(ctx==='mine') list=flowMine();
  else if(ctx==='running') list=SETU_FLOWS().filter(f=>f.status==='running');
  else if(ctx==='completed') list=SETU_FLOWS().filter(f=>f.status==='completed');
  else list=SETU_FLOWS();
  if(!list.length) return '';
  const ft=flowFilter[ctx]||(flowFilter[ctx]={req:'',q:'',stage:'',who:''});
  // the people who raised the flows in this section (so an approver sees only the
  // requesters whose requests actually reached them)
  const reqIds=[...new Set(list.map(f=>f.requesterId))].sort((a,b)=>user(a).name.localeCompare(user(b).name));
  if(ft.req&&reqIds.indexOf(ft.req)<0) ft.req='';   // stale pick no longer present
  let shown=list.slice();
  // on the All requests page, obey the page's type / status filter so it covers
  // both engines: Indent ↔ ALDS PO flows, Work order ↔ ALDS WO flows.
  if(ctx==='all'){
    if(allF.type==='indent') shown=shown.filter(f=>f.head==='PO');
    else if(allF.type==='workorder') shown=shown.filter(f=>f.head==='WO');
    if(allF.status){ const sm={'In Progress':'running','Approved':'completed'}[allF.status];
      shown = sm ? shown.filter(f=>f.status===sm) : []; }   // Info Requested / Rejected have no flow equivalent
    shown=shown.filter(f=>dateMatch(f.createdAt));   // #2: the top bar's month / date cover both engines
  }
  if(ft.req) shown=shown.filter(f=>f.requesterId===ft.req);
  // text search first (v135), so the stage / person counts below follow every filter that is set
  const q=((ctx==='all'?allF.q:ft.q)||'').trim().toLowerCase();
  if(q){ shown=shown.filter(f=>{
    const extra=Object.keys(f.fields||{}).map(k=>f.fields[k]).filter(v=>typeof v==='string'||typeof v==='number').join(' ');
    return ((f.ref||'')+' '+(f.title||'')+' '+user(f.requesterId).name+' '+(f.division||'')+' '+flowHeadLabelF(f)+' '+extra).toLowerCase().includes(q); }); }
  const base=shown.slice();
  // #1 stage filter: segregate pending files by the stage their LIVE step(s) are at (running flows only)
  const stageCount={}; base.forEach(f=>{ [...new Set(flowLives(f).map(s=>s.stage).filter(Boolean))].forEach(st=>{ stageCount[st]=(stageCount[st]||0)+1; }); });
  // the choices come from every file (so a pick never silently disappears); the counts follow the other filters
  const stageAll={}; list.forEach(f=>flowLives(f).forEach(s=>{ if(s.stage) stageAll[s.stage]=1; }));
  const stageOpts=Object.keys(stageAll).sort((a,b)=>{const ia=STAGE_ORDER.indexOf(a),ib=STAGE_ORDER.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib)||a.localeCompare(b);});
  if(ft.stage&&!stageAll[ft.stage]) ft.stage='';
  if(ft.stage) shown=shown.filter(f=>flowLives(f).some(s=>s.stage===ft.stage));
  // "Pending with": who holds how many files, at which stages, and for how long (running files)
  const who={}; if(ctx==='running') base.forEach(f=>{ const L=flowLives(f); if(!L.length) return; const d=flowWaitDays(f), seen={};
    L.forEach(s=>s.actors.forEach(id=>{ const w=who[id]||(who[id]={n:0,stages:{},oldest:0}); if(!seen[id]){ seen[id]=1; w.n++; } w.stages[s.stage]=(w.stages[s.stage]||0)+1; if(d>w.oldest) w.oldest=d; })); });
  const whoAll=new Set(); list.forEach(f=>flowLives(f).forEach(s=>s.actors.forEach(id=>whoAll.add(id))));
  if(ft.who&&!whoAll.has(ft.who)) ft.who='';
  if(ft.who&&!who[ft.who]&&ctx==='running') who[ft.who]={n:0,stages:{},oldest:0};   // keep a pick visible at 0
  const whoIds=Object.keys(who).sort((a,b)=>who[b].n-who[a].n||user(a).name.localeCompare(user(b).name));
  if(ft.who) shown=shown.filter(f=>flowLives(f).some(s=>s.actors.indexOf(ft.who)>-1&&(!ft.stage||s.stage===ft.stage)));
  // text search: on the All requests page the page's own search box drives it (so one
  // box covers both engines); elsewhere this section's own box does. It matches the
  // FLOW reference AND the real PO / WO / indent number (stored in the title and fields),
  // so searching "1052" or the document number "W326O08-001" / just "001" all work.
  shown.sort((a,b)=>b.createdAt-a.createdAt);
  const label=ctx==='turn'?'ALDS flows waiting on me':ctx==='tagged'?'Tagged to you — your input needed':ctx==='awaiting'?'Awaiting reply — you asked someone':ctx==='mine'?'My ALDS flows':ctx==='running'?'In progress':ctx==='completed'?'Completed':'ALDS PO / WO flows';
  const onAll=ctx==='all';
  const filtered=ft.req||ft.q||ft.stage||ft.who||(onAll&&(allF.type||allF.status||allF.q||allF.month||allF.date));
  const whoSel=whoIds.length
    ? '<select class="fl-who" data-ctx="'+ctx+'" title="Show only files pending with one person" style="width:auto"><option value="">Pending with — anyone ('+whoIds.length+' people)</option>'+
        whoIds.map(id=>'<option value="'+esc(id)+'" '+(ft.who===id?'selected':'')+'>Pending with: '+esc(user(id).name)+' ('+who[id].n+')</option>').join('')+'</select>'
    : '';
  // the summary table: tap a person to see just their files
  const whoMax=flowWhoAll?whoIds.length:8;
  const whoTable=whoIds.length
    ? '<div style="padding:10px 16px;border-bottom:1px solid var(--line)"><div class="row" style="gap:8px;align-items:baseline;flex-wrap:wrap"><b style="font-size:13.5px">Pending by person</b><span class="hint">tap a name to see all their files, or a stage to see just those</span></div>'+
      whoIds.slice(0,whoMax).map(id=>{ const w=who[id]; const st=Object.keys(w.stages).sort((a,b)=>{const ia=STAGE_ORDER.indexOf(a),ib=STAGE_ORDER.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib)||a.localeCompare(b);}).map(x=>'<button type="button" class="fl-whostage'+(ft.who===id&&ft.stage===x?' on':'')+'" data-ctx="'+ctx+'" data-who="'+esc(id)+'" data-stage="'+esc(x)+'">'+esc(x)+' <b>'+w.stages[x]+'</b></button>').join('');
        return '<div class="row fl-whorow" data-ctx="'+ctx+'" data-who="'+esc(id)+'" style="gap:10px;align-items:center;flex-wrap:wrap;padding:7px 8px;margin-top:4px;border:1px solid var(--line);border-radius:8px;cursor:pointer'+(ft.who===id?';background:var(--indigo-soft);border-color:var(--indigo)':'')+'">'+
          '<div style="flex:1;min-width:150px"><b>'+esc(user(id).name)+'</b>'+(user(id).dept?' <span class="hint">'+esc(user(id).dept)+'</span>':'')+'</div>'+
          '<span class="tag '+(ft.who===id?'t-prog':'t-wait')+'">'+w.n+' file'+(w.n===1?'':'s')+'</span>'+
          '<span class="fl-whostages" style="flex:1;min-width:120px">'+st+'</span>'+
          '<span class="hint">oldest '+(w.oldest?w.oldest+' d':'today')+'</span></div>'; }).join('')+
      (whoIds.length>8?'<button class="btn ghost sm fl-whoall" type="button" style="margin-top:6px">'+(flowWhoAll?'Show fewer':'Show all '+whoIds.length+' people')+'</button>':'')+'</div>'
    : '';
  const stageSel=stageOpts.length>1
    ? '<select class="fl-stage" data-ctx="'+ctx+'" title="Show only files pending at a stage" style="width:auto"><option value="">All stages ('+stageOpts.length+')</option>'+
        stageOpts.map(st=>'<option value="'+esc(st)+'" '+(ft.stage===st?'selected':'')+'>Stage: '+esc(st)+' ('+(stageCount[st]||0)+')</option>').join('')+'</select>'
    : '';
  const bar=reqIds.length>1||list.length>1||stageSel
    ? '<div class="row filters-row" style="gap:10px;padding:10px 16px;border-bottom:1px solid var(--line);flex-wrap:wrap">'+
        (reqIds.length>1||list.length>1?'<select class="fl-req" data-ctx="'+ctx+'" title="Show only files raised by one person" style="width:auto"><option value="">Raised by — anyone ('+reqIds.length+')</option>'+
          reqIds.map(id=>'<option value="'+id+'" '+(ft.req===id?'selected':'')+'>Raised by: '+esc(user(id).name)+'</option>').join('')+'</select>':'')+
        stageSel+whoSel+
        // the All page already has the top search box, so don't show a duplicate here
        (onAll?'<div class="hint" style="flex:1;min-width:140px;align-self:center">Use the search box at the top to find a number, title or division.</div>'
             :'<input class="fl-q" data-ctx="'+ctx+'" type="text" placeholder="Search number, title or division" value="'+esc(ft.q)+'" style="flex:1;min-width:180px">')+
        ((ft.req||ft.q||ft.stage||ft.who)?'<button class="btn ghost sm fl-clear" data-ctx="'+ctx+'">Clear</button>':'')+
      '</div>'
    : '';
  const rowOpts={nudge:ctx==='running'&&!ME.gateOnly};
  return '<div class="card" style="margin-top:16px"><div class="row" style="padding:14px 18px;border-bottom:1px solid var(--line)"><h3>'+label+'</h3>'+
      '<span class="tag t-prog" style="margin-left:auto">'+shown.length+(filtered?' of '+list.length:'')+'</span></div>'+
    bar+(ctx==='running'?whoTable:'')+
    (shown.length?'<table class="cards"><tbody>'+shown.map(f=>flowRow(f,rowOpts)).join('')+'</tbody></table>'
      :'<div class="empty" style="padding:22px 16px"><h3>Nothing matches</h3><p class="hint">'+(filtered?'No file matches all of these together: '+
          [ft.req?'raised by '+esc(user(ft.req).name):'',ft.stage?'stage '+esc(ft.stage):'',ft.who?'pending with '+esc(user(ft.who).name):'',ft.q?'search “'+esc(ft.q)+'”':''].filter(Boolean).join(' · ')+'. Tap Clear to start again.':'No flow matches the current filter.')+'</p></div>')+
    '</div>';
}
function wireFlowRows(v){
  $$('[data-flow]',v).forEach(tr=>tr.onclick=()=>go({name:'flowdetail',id:tr.dataset.flow}));
  // v135: a stage inside a "Pending by person" row → that person's files at that stage
  $$('.fl-whostage',v).forEach(b=>b.onclick=e=>{ e.stopPropagation(); const c=b.dataset.ctx, ft=flowFilter[c]||(flowFilter[c]={req:'',q:'',stage:''});
    const same=ft.who===b.dataset.who&&ft.stage===b.dataset.stage; ft.who=same?'':b.dataset.who; ft.stage=same?'':b.dataset.stage; render(); });
  $$('.fl-req',v).forEach(sel=>sel.onchange=()=>{const c=sel.dataset.ctx;(flowFilter[c]||(flowFilter[c]={req:'',q:'',stage:''})).req=sel.value;render()});
  $$('.fl-stage',v).forEach(sel=>sel.onchange=()=>{const c=sel.dataset.ctx;(flowFilter[c]||(flowFilter[c]={req:'',q:'',stage:''})).stage=sel.value;render()});
  $$('.fl-clear',v).forEach(b=>b.onclick=()=>{const c=b.dataset.ctx;flowFilter[c]={req:'',q:'',stage:'',who:''};render()});
  $$('.fl-who',v).forEach(sel=>sel.onchange=()=>{const c=sel.dataset.ctx;(flowFilter[c]||(flowFilter[c]={req:'',q:'',stage:''})).who=sel.value;render()});
  $$('.fl-whorow',v).forEach(tr=>tr.onclick=()=>{const c=tr.dataset.ctx, ft=(flowFilter[c]||(flowFilter[c]={req:'',q:'',stage:''})); ft.who=ft.who===tr.dataset.who?'':tr.dataset.who; render();});
  $$('.fl-whoall',v).forEach(b=>b.onclick=()=>{ flowWhoAll=!flowWhoAll; render(); });
  $$('[data-nudge]',v).forEach(b=>b.onclick=e=>{ e.stopPropagation(); nudgeDialog('flow',b.dataset.nudge); });
  $$('.fl-q',v).forEach(inp=>inp.oninput=()=>{const c=inp.dataset.ctx;(flowFilter[c]||(flowFilter[c]={req:'',q:''})).q=inp.value;
    const p=inp.selectionStart;render();const n=$('.fl-q[data-ctx="'+c+'"]');if(n){n.focus();n.setSelectionRange(p,p)}});
}
/* ---- detail: the stage → sub-step chain, visible to all, act only at your point ---- */
const FLOW_ST={waiting:['t-wait','Waiting'],pending:['t-prog','Now here'],done:['t-ok','Done'],skipped:['t-hold','Skipped']};
/* read-only timeline row — the actions live in the right-hand panel */
function flowStepRow(f,s){
  let st=FLOW_ST[s.status]||['t-wait',s.status];
  if(s.systemApproved) st=['t-ok','System approved'];
  // parked on an ask: the step is NOT with its approver right now — it's with the tagged
  // people. Show the approver's row muted and put the highlight on whoever has it.
  const parked=s.status==='pending'&&s.infoRequested;
  if(parked) st=['t-wait','Asked for more — waiting'];
  const held=s.status==='pending'&&s.onHold;
  if(held) st=['t-hold','On hold'];
  const actors=s.actorKind==='any'?'Anyone in the department':(s.actors.map(id=>user(id).name).join(', ')||'—');
  let meta='';
  if(held) meta+='<div class="hint" style="color:var(--hold)"><b>On hold</b>'+(s.holdBy?' by '+esc(user(s.holdBy).name):'')+(s.holdReason?' — '+esc(s.holdReason):'')+'</div>';
  if(s.status==='done'){
    if(s.systemApproved) meta='<div class="hint" style="color:var(--indigo)"><b>System Approved — by super admin</b> · '+esc(fmtDT(s.actedAt))+'</div>';
    else meta='<div class="hint">'+(s.actedBy?esc(user(s.actedBy).name):'—')+' · '+esc(fmtDT(s.actedAt))+(s.remark?' · '+esc(s.remark):'')+'</div>';
  }
  if(s.erpDone) meta+='<div class="hint" style="color:var(--seal)">ERP entered'+(s.erpDoneBy?' by '+esc(user(s.erpDoneBy).name):'')+(s.erpDoneAt?' · '+esc(fmtDT(s.erpDoneAt)):'')+'</div>';
  if(s.dataVal&&s.dataVal.condition) meta+='<div class="hint" style="color:var(--hold)">Condition: '+esc(s.dataVal.condition)+'</div>';
  if(s.datetimeVal) meta+='<div class="hint">Confirmed: '+esc(fmtDT(s.datetimeVal))+'</div>';
  if(s.dataVal&&s.action==='data') meta+='<div class="hint">'+Object.entries(s.dataVal).filter(([k])=>k!=='condition').map(([k,val])=>esc(k)+': '+esc(val)).join(' · ')+'</div>';
  if(s.dataVal&&s.action==='payment') meta+='<div class="hint">'+(s.dataVal.pa_type?esc(s.dataVal.pa_type==='multiple'?'Multiple ('+(s.dataVal.pa_count||'')+')':'Single')+' · '+esc(s.dataVal.pa_terms==='advance'?'Advance':'Credit'):esc((s.dataVal.mode||'').toUpperCase())+(s.dataVal.advices?' · '+s.dataVal.advices.map(a=>a.pct+'%').join(', '):''))+'</div>';
  // (who it's pending with is shown by the highlighted "Pending with" pill below; with
  //  several people tagged, the order chain shows who has it now and who is next)
  if(s.infoRequested){ const tg=infoTargets(s); if(tg.length>1) meta+='<div style="margin-top:6px">'+flowTagChain(s)+'</div>'; }
  meta+=flowCommentThread(s);
  // item 7: the people on this step, the raiser (and admins) can attach a file at ANY stage of a running flow
  const canAttach=f.status==='running'&&(s.actors.indexOf(ME.id)>-1||f.requesterId===ME.id||ME.admin||ME.owner);
  const attachBtn=canAttach?'<button class="btn ghost sm" data-fattach="'+s.id+'" style="padding:2px 9px">'+((isSiteStep(s)&&f.department!=='CNG')?'📷 Add site photos':'📎 Attach a file')+'</button>':'';
  // item 14: photos tagged with a station are shown grouped by station, each labelled with its date
  const tagged=s.files.filter(fl=>fl.station), plain=s.files.filter(fl=>!fl.station);
  let sitePhotos='';
  if(tagged.length){ const by={}; tagged.forEach(fl=>(by[fl.station]=by[fl.station]||[]).push(fl));
    const stations=Object.keys(by).sort((a,b)=>a.localeCompare(b)), short=n=>String(n||'').length>18?String(n).slice(0,16)+'…':String(n||'');
    sitePhotos='<div class="site-photos"><div class="sp-head">Site photos · '+tagged.length+' photo'+(tagged.length>1?'s':'')+' from '+stations.length+' station'+(stations.length>1?'s':'')+'</div>'+
      stations.map(st=>'<div class="sp-group"><div class="sp-st">📍 '+esc(st)+' <span class="hint">('+by[st].length+')</span></div><div class="row" style="gap:6px;flex-wrap:wrap">'+
        by[st].slice().sort((a,b)=>String(a.photoDate).localeCompare(String(b.photoDate))).map(fl=>'<button class="btn sm" data-ffile="'+fl.id+'" title="'+esc(fl.name)+'">'+esc(fmtD(fl.photoDate))+' · '+esc(short(fl.name))+'</button>').join('')+
        '</div></div>').join('')+'</div>'; }
  const files=sitePhotos+((plain.length||attachBtn)?'<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">'+plain.map(fl=>'<button class="btn sm" data-ffile="'+fl.id+'" title="'+esc(fl.name)+'">'+esc(fl.name)+'</button>').join('')+attachBtn+'</div>':'');
  let ownerBtn='';
  if(ME.owner&&f.status==='running'&&(s.status==='pending'||s.status==='waiting'))
    ownerBtn='<button class="btn ghost sm" data-fsys="'+s.id+'" style="color:var(--indigo);padding:2px 9px">⚡ System-approve to here</button>';
  else if(ME.owner&&(f.status==='running'||f.status==='completed')&&s.status==='done')
    ownerBtn='<button class="btn ghost sm" data-frwd="'+s.id+'" style="color:var(--hold);padding:2px 9px">↩ Reopen from here</button>';
  // admin/owner can map the right approver onto a not-yet-done step (fixes a name that didn't resolve)
  let assignBtn='';
  if((ME.owner||ME.admin)&&f.status==='running'&&s.status!=='done'&&s.actorKind!=='any'&&s.actorKind!=='raiser')
    assignBtn='<button class="btn ghost sm" data-fassign="'+s.id+'" style="color:var(--seal);padding:2px 9px">👤 Change approver</button>';
  // cross-check detour: the raiser or an admin can insert extra approver(s) after this step (not yet passed)
  let detourBtn='';
  const tagHere=s.status==='pending'&&s.infoRequested&&(flowActiveTag(s)===ME.id||(!infoTargets(s).length&&f.requesterId===ME.id));   // 121: I was asked for more at this step
  if(f.status==='running'&&!f.amendId&&(s.status==='pending'||s.status==='waiting')&&(f.requesterId===ME.id||ME.admin||ME.owner||tagHere))
    detourBtn='<button class="btn ghost sm" data-fdetour="'+s.id+'" style="color:var(--indigo);padding:2px 9px">↪ Add cross-check</button>';
  if(s.action==='pomulti'||s.action==='auto'){ ownerBtn=''; detourBtn=''; if(s.action==='auto') assignBtn=''; }     // v167: these two are closed by Stop / by themselves
  // 125: the super admin or an admin can take a cross-check off while it is still waiting or pending
  let rmDetourBtn='';
  if((ME.owner||ME.admin)&&s.isDetour&&f.status==='running'&&!f.amendId&&(s.status==='pending'||s.status==='waiting'))
    rmDetourBtn='<button class="btn ghost sm" data-frmdetour="'+s.id+'" style="color:var(--stop);padding:2px 9px">✕ Remove cross-check</button>';
  const sysBtn=(ownerBtn||assignBtn||detourBtn||rmDetourBtn)?'<div class="row" style="margin-top:6px;gap:6px;flex-wrap:wrap">'+ownerBtn+assignBtn+detourBtn+rmDetourBtn+'</div>':'';
  // item 9: show clearly WHO the live step is pending with (the tagged person when parked, else the actors)
  let pendingWith='';
  if(s.status==='pending'){
    let holder;
    if(s.infoRequested){ const tg=infoTargets(s); holder=tg.length?user(flowActiveTag(s)||tg[0]).name:'the requester'; }
    else holder=actors;
    pendingWith='<div class="pending-with'+(s.infoRequested?' tagged':'')+'">Pending with <b>'+esc(holder)+'</b>'+(s.infoRequested&&s.infoBy?' <span class="pw-sub">· asked by '+esc(user(s.infoBy).name)+'</span>':'')+'</div>';
  }
  return '<div class="flow-step '+(parked?'parked':s.status==='pending'?'live':'')+' '+(s.status==='done'?'done':'')+(s.isDetour?' detour':'')+'"'+(s.isDetour?' style="margin-left:24px;border-left:3px solid var(--indigo);padding-left:12px;border-radius:0 8px 8px 0"':'')+'>'+
    '<span class="flow-dot"></span><div style="flex:1;min-width:0"><div class="row" style="gap:8px;flex-wrap:wrap">'+(s.isDetour?'<span class="tag" style="font-size:10px;background:var(--indigo);color:#fff;border-color:var(--indigo)">↪ CROSS-CHECK</span>':'')+'<b>'+esc(s.label)+'</b><span class="tag '+st[0]+'" style="font-size:11px">'+st[1]+'</span>'+(s.erpDone?'<span class="tag t-ok" style="font-size:11px">ERP ✓</span>':'')+'</div>'+
    '<div class="hint">'+esc(actors)+'</div>'+pendingWith+meta+files+sysBtn+'</div></div>';
}
/* item 10: the order an ask travels — "1. A ✓ → 2. B (now) → 3. C → back to asker" */
function flowTagChain(s){
  const tg=infoTargets(s); if(!tg.length) return '';
  const active=flowActiveTag(s), rep=s.infoReplies||[];
  const done=id=>rep.some(e=>(e.user_id||e.userId)===id);
  const chips=tg.map((id,i)=>{ const st=done(id)?'done':(id===active?'now':'next');
    return '<span class="tchain-chip tc-'+st+'">'+(i+1)+'. '+esc(user(id).name)+(st==='done'?' ✓':st==='now'?' · now':'')+'</span>'; });
  chips.push('<span class="tchain-chip tc-back">back to '+esc(s.infoBy?user(s.infoBy).name:'the approver')+'</span>');
  return '<div class="tchain">'+chips.join('<span class="tchain-arr">→</span>')+'</div>';
}
/* a step's comment thread: the ask + every reply, each with author and date/time,
   one below the other (Facebook-style). Everyone who can see the flow can read it;
   only tagged people can reply (that box lives in the right-hand panel). */
function flowCommentThread(s){
  const items=[];
  if(s.infoText) items.push({name:s.infoBy?user(s.infoBy).name:'Approver', at:s.infoAt, text:s.infoText, ask:true, to:infoTargets(s).map(id=>user(id).name).join(', ')});
  (s.infoReplies||[]).forEach(e=>items.push({name:e.name||user(e.user_id||e.userId).name, at:e.at?ts(e.at):0, text:e.text, ask:false}));
  if(!items.length && s.infoReply) items.push({name:'Reply', at:s.infoReplyAt, text:s.infoReply, ask:false});
  if(!items.length) return '';
  const rows=items.map(it=>'<div class="cmt"><div class="cmt-h"><b>'+esc(it.name)+'</b>'+(it.ask&&it.to?' <span class="cmt-to">asked '+esc(it.to)+'</span>':'')+(it.at?'<span class="cmt-t">'+esc(fmtDT(it.at))+'</span>':'')+'</div><div class="cmt-b">'+esc(it.text)+'</div></div>').join('');
  return '<details class="cmt-thread"><summary>Comments · '+items.length+'</summary><div class="cmt-list">'+rows+'</div></details>';
}
const flowActLabel=s=>({initiate:'Submit & sign',upload:'Upload & sign',approve:'Approve',confirm:'Confirm',data:'Enter details & sign',payment:'Initiate advice'})[s.action]||'Submit';
/* left: the read-only stage/step timeline. right: the current person's options. */
function viewFlowDetail(id){
  const f=DB.flows.find(x=>x.id===id);
  if(!f&&DB.flowsPartial){ head('Opening the file…',''); return '<div class="card pad"><span class="spin" style="vertical-align:-3px;margin-right:8px"></span>This file is still loading. It will open by itself in a moment.</div>'; }
  if(!f){ head('Flow','Not found'); return '<div class="card pad">This flow could not be found.</div>'; }
  head(flowRemark(f)||f.ref,(flowRemark(f)?f.ref+' · ':'')+'Fixed flow · '+flowHeadLabelF(f)+' · '+f.division+(f.title?' · '+f.title:''));
  let left='<div class="row" style="margin-bottom:12px;flex-wrap:wrap;gap:6px"><button class="btn sm" id="fl-back">← Back</button><span style="margin-left:auto">'+flowStatusTag(f)+'</span>'+
    (ME.gateOnly?'':'<button class="btn sm" id="fl-nudge" title="Ask someone to move this file — they get a notification with your message">👉 Nudge</button>')+
    (f.status==='running'&&!f.held&&f.requesterId===ME.id&&DB.flowHoldOK!==false?'<button class="btn sm hold" id="fl-hold" title="Pause the whole file, whoever has it now">⏸ Put on hold</button>':'')+
    (flowCanDelete(f)?'<button class="btn bad sm" id="fl-del">Delete request</button>':'')+'</div>';
  if(flowHeld(f)) left+='<div class="banner hold" id="fl-heldbar"><div style="flex:1;min-width:0"><b>On hold</b> — put on hold by '+esc(user(f.heldBy||f.requesterId).name)+(f.heldAt?' on '+esc(fmtDT(f.heldAt)):'')+'.<div style="margin-top:4px">Reason: '+esc(f.heldReason||'—')+'</div><div class="hint" style="margin-top:4px">Nobody can act on this file until it is resumed. It will go on from the same stage.</div></div>'+
    (f.requesterId===ME.id||ME.owner?'<button class="btn primary sm" id="fl-resume">▶ Resume</button>':'')+'</div>';
  if(cngMulti(f)) left+=cngKidsHTML(f);
  if(cngChild(f)){ const par=DB.flows.find(x=>x.id===f.fields.parent_indent);
    left+='<div class="banner" id="fl-poparent" style="margin-bottom:12px"><div style="flex:1;min-width:0"><b>PO / WO '+esc(f.fields.po_no||'')+'</b> under indent <b>'+esc(f.fields.parent_ref||'')+'</b>'+(f.fields.indent_title?' · '+esc(f.fields.indent_title):'')+
      '<div class="hint" style="margin-top:3px">'+(f.fields.indent_remarks?esc(remarkShort(f.fields.indent_remarks))+' · ':'')+'This PO / WO has its own approvals and its own GRN. If it is rejected it comes back to the person who uploaded it.</div></div>'+(par?'<button class="btn sm" data-pogo="'+esc(par.id)+'">Open the indent</button>':'')+'</div>';
    left+=cngItemsHTML(f); }
  if(f.paGate&&f.paTerms){ const started=flowPaStarted(f), tot=f.paCount||1;
    left+='<div class="card pad" id="fl-pabar" style="margin-bottom:12px;padding:10px 16px"><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><b>Payment Advice</b>'+
      '<span class="tag '+(f.paTerms==='advance'?'t-hold':'t-ok')+'">'+(f.paTerms==='advance'?'Advance':'Credit')+'</span>'+
      '<span class="tag t-wait">'+(tot>1?'Multiple · '+started+' of '+tot+' initiated':'Single')+'</span>'+
      ((ME.admin||ME.owner)&&f.status==='running'?'<button class="btn ghost sm" id="fl-pacount" style="margin-left:auto;padding:2px 9px">Correct the number</button>':'')+'</div>'+
      '<div class="hint" style="margin-top:4px">'+(f.paTerms==='advance'?'SRN / GRN opens after '+(tot>1?'every Payment Advice is':'the payment is')+' fully paid.':'SRN / GRN runs alongside the payment. The file stays open until the payment is cleared.')+
        (tot>1&&started<tot&&f.status==='running'?' The next one (Payment Advice '+(started+1)+') is open for the purchase team to initiate.':'')+'</div></div>'; }
  flowStageList(f).forEach(stage=>{
    const steps=f.steps.filter(s=>s.stage===stage);
    const anyLive=steps.some(s=>s.status==='pending');
    const anyParked=steps.some(s=>s.status==='pending'&&s.infoRequested);   // with tagged people, not the approver
    const paths=[...new Set(steps.map(s=>s.branch).filter(Boolean))];
    left+='<div class="card" style="margin-bottom:12px'+(anyParked?';border-color:var(--hold)':anyLive?';border-color:var(--indigo)':'')+'"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line);gap:8px;flex-wrap:wrap"><h3>'+esc(stage)+'</h3>'+
      paths.map(b=>'<span class="tag '+(flowPaNo(b)?'t-prog':'t-ok')+'" style="font-size:11px">'+esc(flowPathLabel(b,f))+'</span>').join('')+(paths.indexOf('goods')>-1&&flowGoodsLock(f)?'<span class="tag t-hold" style="font-size:11px" data-goodslock>🔒 '+esc(flowGoodsLock(f))+'</span>':'')+'</div>'+
      '<div style="padding:10px 16px">'+steps.map(s=>flowStepRow(f,s)).join('')+'</div></div>';
  });
  if(f.audit.length) left+='<div class="card" style="margin-bottom:12px"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line)"><h3>History</h3></div><div style="padding:10px 16px">'+
    f.audit.slice().reverse().map(a=>'<div class="hint" style="padding:3px 0"><b>'+esc(a.actorName||'')+'</b> — '+esc(a.action)+(a.detail?' · '+esc(a.detail):'')+' · '+esc(fmtDT(a.ts))+'</div>').join('')+'</div></div>';
  const amh=amendHistoryHTML(amendsOf('flow',f.id));
  if(amh) left=left.replace('<div class="card" style="margin-bottom:12px"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line)"><h3>History</h3>',amh+'<div class="card" style="margin-bottom:12px"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line)"><h3>History</h3>');
  if(amh&&left.indexOf(amh)<0) left+=amh;
  return '<div class="detail-grid"><div>'+(f.amendId&&f.status==='running'?amendBannerHTML(amendOpen('flow',f.id)||{}):'')+left+'</div><div>'+flowSidePanel(f)+'</div></div>';
}
/* the right-hand options panel for whoever is viewing; with two live steps (payment + goods
   paths) a switcher on top picks which one the panel is about */
function flowSidePanel(f){
  if(flowHeld(f)) return '<div class="card pad" id="fl-heldside"><h3>This file is on hold</h3><p class="hint" style="margin-top:6px">'+esc(user(f.heldBy||f.requesterId).name)+' paused it: <b>'+esc(f.heldReason||'')+'</b></p><p class="hint" style="margin-top:8px">'+(f.requesterId===ME.id?'Press Resume when it should go on. It continues from the same stage.':'There is nothing to do on it until it is resumed. You will get a notification.')+'</p></div>';
  const L=flowLives(f);
  if(L.length<2||(f.amendId&&f.status==='running')) return flowSidePanelOne(f);
  const cur=flowLive(f);
  return '<div class="card pad" style="margin-bottom:10px"><div class="hint">This file is moving on '+(L.length>2?'several':'two')+' paths at once — pick one:</div>'+
    '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">'+L.map(s=>'<button class="btn sm'+(s===cur?' primary':'')+'" data-flpick="'+s.id+'">'+esc(flowPathLabel(s.branch,f)||s.stage)+(s.actors.indexOf(ME.id)>-1?' · with you':'')+'</button>').join('')+'</div></div>'+flowSidePanelOne(f);
}
function flowSidePanelOne(f){
  const am=amendOpen('flow',f.id); if(am&&f.status==='running') return amendPanelHTML(am);
  let s=flowLive(f);
  { const a=flowAskStep(f); if(a&&a!==s&&flowTaggedToMe(f)) s=a; }   // tagged on an ask that a cross-check went in front of
  if(!s) return '<div class="card pad"><h3>'+(f.status==='completed'?'Completed':f.status==='cancelled'?'Cancelled':'Nothing to do')+'</h3><p class="hint" style="margin-top:6px">This flow has no open step right now.</p></div>';
  const mine=s.actors.indexOf(ME.id)>-1||s.actorKind==='any', isReq=f.requesterId===ME.id;
  const canEsc=s.escalatable&&flowRaiserHod(f)===ME.id;
  const withWho=s.actors.map(id=>user(id).name).join(', ')||'—';
  const tg=infoTargets(s);
  // item 10: with several people tagged it travels in order — only the CURRENT one may reply
  const active=flowActiveTag(s);
  const amRecipient = s.infoRequested && (tg.length?(active===ME.id):isReq);
  const prevReplies=(s.infoReplies||[]);
  if(amRecipient){
    const asReq = !tg.length && isReq;
    return '<div class="card pad tagme-panel"><h3>'+(tg.length?'You were tagged to check':'The approver needs more')+'</h3>'+
      '<p class="hint" style="margin-top:6px">'+(s.infoBy?esc(user(s.infoBy).name):'An approver')+' asked on <b>'+esc(s.label)+'</b>:</p>'+
      '<div class="banner hold" style="margin-top:8px"><div>'+esc(s.infoText)+'</div></div>'+
      (tg.length>1?'<div style="margin-top:10px">'+flowTagChain(s)+'</div>':'')+
      (prevReplies.length?'<div style="margin-top:10px"><div class="hint" style="font-weight:600">Replied before you</div>'+prevReplies.map(e=>'<div class="banner" style="margin-top:6px"><div class="hint"><b>'+esc(e.name||user(e.user_id).name)+'</b>'+(e.at?' · '+esc(fmtDT(ts(e.at))):'')+': '+esc(e.text)+'</div></div>').join('')+'</div>':'')+
      '<div style="margin-top:12px"><label for="fr-text">Your response</label><textarea id="fr-text" placeholder="Answer, or note what you changed"></textarea></div>'+
      '<div style="margin-top:10px"><label>Attach <span class="hint">optional'+(asReq?' — e.g. the corrected indent':'')+'</span></label><div id="fr-files"></div></div>'+
      (asReq?'<label style="display:flex;align-items:center;gap:9px;margin:10px 0 0"><input type="checkbox" id="fr-replace" style="width:auto"> <span><b>This replaces the original indent document</b><div class="hint">The attached file becomes the new indent at step 1.</div></span></label>':'')+
      '<div id="fr-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>'+
      '<button class="btn primary" id="fr-go" style="margin-top:12px;width:100%">Send response</button></div>';
  }
  // tagged, but someone earlier in the sequence still has to reply first
  if(s.infoRequested && tg.indexOf(ME.id)>-1 && !iReplied(s.infoReplies) && active && active!==ME.id){
    return '<div class="card pad"><h3>You are tagged — not your turn yet</h3>'+
      '<p class="hint" style="margin-top:6px">'+(s.infoBy?esc(user(s.infoBy).name):'An approver')+' asked: <b>'+esc(s.infoText)+'</b></p>'+
      '<div style="margin-top:10px">'+flowTagChain(s)+'</div>'+
      '<p class="hint" style="margin-top:10px">It comes to you after <b>'+esc(user(active).name)+'</b> replies. You will get a notification.</p></div>';
  }
  if(mine){
    if(s.infoRequested){ const who=tg.length?user(active||tg[0]).name:'the requester', tot=tg.length;
      let w='<div class="card pad"><h3>Waiting on '+esc(who)+'</h3><p class="hint" style="margin-top:6px">You asked: <b>'+esc(s.infoText)+'</b>. '+
        (tot>1?'It goes to each person in turn, then comes back to you.':'It comes back to you once they respond.')+' It is off your “Waiting on me” until then.</p>';
      if(tot>1) w+='<div style="margin-top:10px">'+flowTagChain(s)+'</div>';
      if((s.infoReplies||[]).length) w+=s.infoReplies.map(e=>'<div class="banner" style="margin-top:8px"><div class="hint"><b>'+esc(e.name||user(e.user_id).name)+'</b>'+(e.at?' · '+esc(fmtDT(ts(e.at))):'')+': '+esc(e.text)+'</div></div>').join('');
      if(DB.flowWithdrawOK!==false) w+='<div style="margin-top:12px"><button class="btn sm" id="fw-go" data-step="'+esc(s.id)+'">Withdraw my question and decide now</button><div class="hint" id="fw-err" style="color:var(--stop);margin-top:6px"></div></div>';
      return w+'</div>'; }
    if(s.action==='pomulti'){ const n=((cngKids[f.id]||{}).rows||[]).length;
      return '<div class="card pad" id="fl-pomulti"><h3>Upload PO / WO</h3><p class="hint" style="margin-top:4px">'+esc(f.ref)+' · add every PO or WO raised against this indent, one at a time. Each one goes through its own approvals and its own GRN.</p>'+
        '<div class="grid" style="gap:9px;margin-top:14px"><button class="btn primary" data-fact="'+s.id+'">＋ Add a PO / WO</button><button class="btn bad" id="fl-postop">Stop PO upload</button></div>'+
        '<p class="hint" style="margin-top:12px">'+(n?n+' added so far. ':'')+'Press <b>Stop PO upload</b> only when there are no more: after that nothing can be added to this indent.</p></div>'; }
    const approving=(s.action==='approve'||s.action==='confirm');
    let body='<div class="card pad"><h3>'+esc(s.label)+'</h3><p class="hint" style="margin-top:4px">'+esc(f.ref)+' · '+esc(flowHeadLabelF(f))+' · '+esc(f.division)+'</p>';
    if(s.infoReplies&&s.infoReplies.length) body+=s.infoReplies.map(e=>'<div class="banner" style="margin-top:8px"><div class="hint"><b>'+esc(e.name||user(e.user_id).name)+'</b> replied: '+esc(e.text)+'</div></div>').join('');
    else if(s.infoReply) body+='<div class="banner" style="margin-top:8px"><div class="hint">Replied: '+esc(s.infoReply)+'</div></div>';
    if(s.onHold) body+='<div class="banner hold" style="margin-top:12px"><div><b>On hold</b>'+(s.holdReason?' — '+esc(s.holdReason):'')+'. Resume to continue, or approve to pass it on.</div></div>';
    body+='<div class="grid" style="gap:9px;margin-top:14px">';
    if(s.canHold){
      // CNG approvals: Approve or Hold (pause), per the CNG flow
      body+='<button class="btn primary" data-fact="'+s.id+'">'+(s.action==='confirm'?'Confirm and pass on':'Approve and pass on')+'</button>'+
        (s.onHold?'<button class="btn" data-frelease="'+s.id+'">Resume (lift the hold)</button>'
                 :'<button class="btn hold" data-fhold="'+s.id+'">Hold (pause here)</button>')+
        (s.canReject?'<button class="btn bad" data-freject="'+s.id+'">Reject — back to '+(cngChild(f)?'the PO uploader':'the start')+'</button>':'');
    } else if(approving&&s.cmdDual){
      // Nishant's dual step: sign for himself (CMD still signs next), or sign as CMD too (clears the CMD desk)
      body+='<button class="btn primary" data-fact="'+s.id+'">Approve — send to CMD desk</button>'+
        '<button class="btn primary" data-factcmd="'+s.id+'" style="background:var(--seal);border-color:var(--seal)">Approve as CMD — clear CMD desk too</button>'+
        '<button class="btn hold" data-fask="'+s.id+'">Ask the requester for more</button>'+
        (s.canReject?'<button class="btn bad" data-freject="'+s.id+'">Reject and close</button>':'');
    } else if(approving){
      body+='<button class="btn primary" data-fact="'+s.id+'">'+(s.action==='confirm'?'Confirm and pass on':'Approve and pass on')+'</button>'+
        '<button class="btn" data-fcond="'+s.id+'">Approve with a condition</button>'+
        '<button class="btn hold" data-fask="'+s.id+'">Ask the requester for more</button>'+
        (s.canReject?'<button class="btn bad" data-freject="'+s.id+'">Reject and close</button>':'');
    } else {
      body+='<button class="btn primary" data-fact="'+s.id+'">'+flowActLabel(s)+'</button>'+
        '<button class="btn hold" data-fask="'+s.id+'">Ask the requester for more</button>'+
        (s.canReject?'<button class="btn bad" data-freject="'+s.id+'">Reject</button>':'');
    }
    if(s.pos>0) body+='<button class="btn" data-famend="'+s.id+'">✎ Ask for an amendment</button>';
    if(canEsc) body+='<button class="btn hold" data-fesc="'+s.id+'">Escalate past CMD</button>';
    body+='</div>'+(s.cmdDual?'<p class="hint" style="margin-top:12px"><b>Approve</b> signs for you and the file still goes to the CMD desk. <b>Approve as CMD</b> signs for you and clears the CMD desk in one go, so the file moves straight on.</p>':'<p class="hint" style="margin-top:12px">The document cannot be changed from here. Ask the requester for more, or reject it and have it reissued.</p>')+'</div>';
    return body;
  }
  if(canEsc) return '<div class="card pad"><h3>'+esc(s.label)+'</h3><p class="hint" style="margin-top:6px">With '+esc(withWho)+'. As the raiser\'s HOD you can escalate it past CMD.</p><button class="btn hold" data-fesc="'+s.id+'" style="margin-top:12px;width:100%">Escalate past CMD</button></div>';
  return '<div class="card pad"><h3>With '+esc(withWho)+'</h3><p class="hint" style="margin-top:6px">Current step: <b>'+esc(s.label)+'</b>. You can watch its progress on the left.</p></div>';
}
function wireFlowDetail(v){
  if($('#fw-go',v)) $('#fw-go',v).onclick=async()=>{ const b=$('#fw-go',v), x=flowFindStep(b.dataset.step); b.disabled=true;
    try{ await rpc('flow_ask_withdraw',{p_step:b.dataset.step}); await load(['flows','notif'],x?[x.f.id]:null); render(); paintNav(); toast('Question withdrawn. The step is with you again.','ok'); }
    catch(e){ b.disabled=false; if(e&&e.code==='PGRST202'){ DB.flowWithdrawOK=false; render(); } else $('#fw-err',v).textContent=(e.message||'').replace(/^.*?: /,''); } };
  if($('#fl-back',v)) $('#fl-back',v).onclick=()=>history.back();
  $$('[data-flpick]',v).forEach(b=>b.onclick=()=>{ flowPick[ROUTE.id]=b.dataset.flpick; render(); });
  if($('#fl-del',v)) $('#fl-del',v).onclick=()=>flowCancelDialog(ROUTE.id);
  if($('#fl-nudge',v)) $('#fl-nudge',v).onclick=()=>nudgeDialog('flow',ROUTE.id);
  if($('#fl-hold',v)) $('#fl-hold',v).onclick=()=>flowRaiserHoldDialog(ROUTE.id);
  if($('#fl-pacount',v)) $('#fl-pacount',v).onclick=()=>{ const f=DB.flows.find(x=>x.id===ROUTE.id); if(!f) return; const started=flowPaStarted(f);
    modal({title:'Correct the number of Payment Advices',
      body:'<p class="hint" style="margin-top:0">Declared: <b>'+(f.paCount||1)+'</b>. Already initiated: <b>'+started+'</b>. The new number cannot be less than what is already initiated. The change is written to the trail.</p><label for="pc-n">Total number of Payment Advices</label><input id="pc-n" type="number" min="'+Math.max(1,started)+'" max="20" value="'+(f.paCount||1)+'"><div id="pc-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
      footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="pc-go">Save</button>',
      onOpen:(mv,cl)=>{ $('#pc-go',mv).onclick=async()=>{ const n=parseInt($('#pc-n',mv).value,10); if(!(n>=1&&n<=20)) return $('#pc-err',mv).textContent='Enter a number from 1 to 20.';
        $('#pc-go',mv).disabled=true;
        try{ await rpc('flow_pa_set_count',{p_request:f.id,p_count:n}); await load(['flows','notif'],[f.id]); cl(); toast('Number of Payment Advices is now '+n+'.','ok'); render(); }
        catch(e){ $('#pc-go',mv).disabled=false; $('#pc-err',mv).textContent=(e&&e.message)||'Could not change it.'; } }; }}); };
  if($('#fl-resume',v)) $('#fl-resume',v).onclick=async()=>{ const b=$('#fl-resume',v); b.disabled=true; try{ await rpc('flow_raiser_resume',{p_request:ROUTE.id}); await load(['flows','notif'],[ROUTE.id]); toast('Resumed. The file goes on from the same stage.','ok'); render(); paintNav(); }catch(e){ b.disabled=false; fail(e); } };
  wireAmend(v,'flow',ROUTE.id);
  $$('[data-famend]',v).forEach(b=>b.onclick=()=>amendAskDialog('flow',ROUTE.id,b.dataset.famend));
  $$('[data-ffile]',v).forEach(b=>b.onclick=()=>{ const id=b.dataset.ffile;
    let rec=null; DB.flows.forEach(f=>f.steps.forEach(s=>s.files.forEach(fl=>{if(fl.id===id)rec=fl}))); if(rec) openViewer(rec); });
  $$('[data-freject]',v).forEach(b=>b.onclick=()=>flowReject(b.dataset.freject));
  $$('[data-pogo]',v).forEach(b=>b.onclick=()=>go({name:'flowdetail',id:b.dataset.pogo}));
  if($('#fl-postop',v)) $('#fl-postop',v).onclick=()=>{ const fid=ROUTE.id, n=((cngKids[fid]||{}).rows||[]).length;
    modal({title:'Stop PO upload?',body:'<p style="margin-top:0"><b>'+(n?n+' PO / WO '+(n===1?'has':'have')+' been added':'No PO / WO has been added')+'</b> to this indent.</p><p class="hint">After this, no more PO / WO can be added to it. The ones already added carry on through their approvals and GRN. Only the super admin can open the upload again.</p>',
      footer:'<button class="btn" data-x>Not yet</button><button class="btn bad" id="pos-go">Stop PO upload</button>',
      onOpen:(m,close)=>{ $('#pos-go',m).onclick=()=>{ close(); flowPinThen(async()=>{ busy(true); try{ await rpc('cng_po_stop',{p_indent:fid,p_pin:flowCall._pin}); delete cngKids[fid]; await load(['flows','notif']); busy(false); toast('PO upload stopped for this indent.','ok'); render(); }catch(e){ busy(false); fail(e); } }); }; }}); };
  if($('#fl-poreopen',v)) $('#fl-poreopen',v).onclick=()=>{ const fid=ROUTE.id;
    modal({title:'Open PO upload again',body:'<p class="hint" style="margin-top:0">The uploader will be able to add PO / WO to this indent again, and must press Stop once more when done. This is written in the trail.</p><label for="por-why">Why is it opened again?</label><input id="por-why" type="text" maxlength="200" placeholder="e.g. Stop was pressed by mistake"><div id="por-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
      footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="por-go">Open it again</button>',
      onOpen:(m,close)=>{ $('#por-go',m).onclick=async()=>{ try{ $('#por-go',m).disabled=true; await rpc('cng_po_reopen',{p_indent:fid,p_reason:$('#por-why',m).value}); delete cngKids[fid]; await load(['flows','notif']); close(); toast('PO upload is open again.','ok'); render(); }catch(e){ $('#por-go',m).disabled=false; $('#por-err',m).textContent=(e.message||'').replace(/^.*?: /,''); } }; }}); };
  $$('[data-fesc]',v).forEach(b=>b.onclick=()=>flowEscalate(b.dataset.fesc));
  $$('[data-fact]',v).forEach(b=>b.onclick=()=>flowAct(b.dataset.fact));
  $$('[data-factcmd]',v).forEach(b=>b.onclick=()=>flowAct(b.dataset.factcmd,'approve_cmd'));
  $$('[data-fcond]',v).forEach(b=>b.onclick=()=>flowCondDialog(b.dataset.fcond));
  $$('[data-fask]',v).forEach(b=>b.onclick=()=>flowAskDialog(b.dataset.fask));
  $$('[data-fhold]',v).forEach(b=>b.onclick=()=>flowHoldDialog(b.dataset.fhold));
  $$('[data-frelease]',v).forEach(b=>b.onclick=()=>flowReleaseHold(b.dataset.frelease));
  $$('[data-fsys]',v).forEach(b=>b.onclick=()=>flowSysApprove(b.dataset.fsys));
  $$('[data-fattach]',v).forEach(b=>b.onclick=()=>flowAttachDialog(b.dataset.fattach));
  $$('[data-frwd]',v).forEach(b=>b.onclick=()=>flowRewind(b.dataset.frwd));
  $$('[data-fassign]',v).forEach(b=>b.onclick=()=>flowAssignActor(b.dataset.fassign));
  $$('[data-fdetour]',v).forEach(b=>b.onclick=()=>flowDetourDialog(b.dataset.fdetour));
  $$('[data-frmdetour]',v).forEach(b=>b.onclick=()=>flowRemoveDetourDialog(b.dataset.frmdetour));
  // requester's reply panel (answer an "ask for more")
  const reply={files:[]};
  if($('#fr-files',v)) uploader($('#fr-files',v),reply.files,{mode:'support',single:false,label:'Attach the corrected document or anything asked'});
  if($('#fr-go',v)) $('#fr-go',v).onclick=async()=>{ const t=$('#fr-text',v).value.trim(); if(t.length<2){ $('#fr-err',v).textContent='Write a short response.'; return; }
    const rep=$('#fr-replace',v)?$('#fr-replace',v).checked:false;
    if(rep && !reply.files.length){ $('#fr-err',v).textContent='Attach the new document to replace the original.'; return; }
    $('#fr-go',v).disabled=true;
    // the original document the replace will drop (remove from storage best-effort)
    const flow=DB.flows.find(x=>x.id===ROUTE.id); const oldPaths=(rep&&flow&&flow.steps[0])?flow.steps[0].files.map(fl=>fl.path).filter(Boolean):[];
    try{ await rpc('flow_reply',{p_request:ROUTE.id,p_text:t,p_files:filesPayload(reply.files),p_replace:rep});
      if(oldPaths.length){ try{ await removeObjects(oldPaths); }catch(e){} }
      await load(['flows','notif'],[ROUTE.id]); toast(rep?'New document sent and the original replaced.':'Sent to the approver.','ok'); render(); }
    catch(e){ $('#fr-go',v).disabled=false; $('#fr-err',v).textContent=(e.message||'').replace(/^.*?: /,''); } };
}
/* item 14: site-proof steps (SRN "Service / material received proof", GRN "Material
   image at site"). One PO/WO can cover work at many stations, so every photo gets the
   STATION it is from and the DATE it was taken. Photos can come from the gallery here
   (they're usually taken earlier, on site), not only the live camera. */
const isSiteStep=s=>!!s&&(s.stage==='SRN'||s.stage==='GRN')&&(s.action==='upload'||s.needsFile);
const IMG_RX=/\.(jpe?g|png|webp|heic|heif)$/i;
const istToday=()=>new Date(Date.now()+5.5*3600e3).toISOString().slice(0,10);
function sitePhotoTagger(mount,list,meta){
  const paint=()=>{
    const today=istToday(), imgs=list.filter(f=>IMG_RX.test(f.name||''));
    if(!imgs.length){ mount.innerHTML=''; return; }
    mount.innerHTML='<div class="site-tags"><div class="hint" style="margin:0 0 8px">For each photo, pick the <b>station</b> and the <b>date</b> it was taken.</div>'+
      imgs.map(f=>{ const m=meta[f.path]||(meta[f.path]={station:'',date:today});
        return '<div class="site-tag-row"><div class="st-name" title="'+esc(f.name)+'">'+esc(f.name)+'</div>'+
          '<input type="text" list="dl-st-site" placeholder="Station" autocomplete="off" value="'+esc(m.station)+'" data-st="'+esc(f.path)+'">'+
          '<input type="date" max="'+today+'" value="'+esc(m.date)+'" data-sd="'+esc(f.path)+'"></div>'; }).join('')+
      (imgs.length>1?'<button type="button" class="btn ghost sm" data-stsame style="margin-top:2px">Same station &amp; date as the first photo for all</button>':'')+'</div>'+
      '<datalist id="dl-st-site">'+STATIONS.map(st=>'<option value="'+esc(st.name)+'">'+esc(st.code+' · '+st.state)+'</option>').join('')+'</datalist>';
    $$('[data-st]',mount).forEach(i=>i.oninput=()=>{ meta[i.dataset.st].station=i.value; });
    $$('[data-sd]',mount).forEach(i=>i.onchange=()=>{ meta[i.dataset.sd].date=i.value; });
    const same=$('[data-stsame]',mount); if(same) same.onclick=()=>{ const first=meta[imgs[0].path]; imgs.forEach(f=>{ meta[f.path].station=first.station; meta[f.path].date=first.date; }); paint(); };
  };
  paint(); return paint;
}
/* every photo must be tagged; returns {items} for flow_photo_tags, or {err} */
function siteTagItems(list,meta){
  const imgs=list.filter(f=>IMG_RX.test(f.name||'')), today=istToday();
  for(const f of imgs){ const m=meta[f.path];
    if(!m||!String(m.station||'').trim()) return {err:'Choose the station for every photo.'};
    if(!m.date) return {err:'Choose the date for every photo.'};
    if(m.date>today) return {err:'A photo date cannot be in the future.'}; }
  return {items:imgs.map(f=>({path:f.path,station:String(meta[f.path].station).trim(),photo_date:meta[f.path].date}))};
}
/* item 7: attach supporting documents to ANY step (step's people, raiser, admins) */
function flowAttachDialog(stepId){
  const x=flowFindStep(stepId); if(!x) return; const s=x.s; const local={files:[]}; const site=isSiteStep(s)&&x.f.department!=='CNG', meta={};   // CNG GRN uses item photos, not per-station site tags
  modal({title:site?'Add site photos':'Attach a file',
    body:'<p style="margin-top:0">'+(site?'Add photos to <b>'+esc(s.label)+'</b> — each one with its station and date.':'Attach supporting documents to <b>'+esc(s.label)+'</b>.')+' Everyone who can see this flow will see them on this step.</p>'+
      '<div style="margin-top:8px"><div id="fat-files"></div></div><div id="fat-tags" style="margin-top:8px"></div>'+
      '<div id="fat-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="fat-go">Attach</button>',
    onOpen:(mv,cl)=>{
      const repaint=site?sitePhotoTagger($('#fat-tags',mv),local.files,meta):null;
      uploader($('#fat-files',mv),local.files,{mode:'support',single:false,gallery:site,onChange:repaint||undefined,
        label:site?'Add site photos from the gallery or camera — several at once is fine':'Add photos, PDF, Excel or Word — several at once is fine'});
      $('#fat-go',mv).onclick=async()=>{ if(!local.files.length) return $('#fat-err',mv).textContent='Pick at least one file.';
        let tags=null; if(site){ const r=siteTagItems(local.files,meta); if(r.err) return $('#fat-err',mv).textContent=r.err; tags=r.items; }
        $('#fat-go',mv).disabled=true;
        try{ if(tags&&tags.length) await rpc('flow_photo_tags',{p_items:tags});
          await rpc('flow_add_file',{p_step:stepId,p_files:filesPayload(local.files)}); cl(); await load(['flows','notif'],flowIdsOfStep(stepId)); toast(site?'Site photos added.':'File attached.','ok'); render(); }
        catch(e){ $('#fat-go',mv).disabled=false; $('#fat-err',mv).textContent=(e.message||'').replace(/^.*?: /,''); } }; }});
}
/* Approve with a condition — a normal approve whose condition rides in data_val */
function flowCondDialog(stepId){
  const x=flowFindStep(stepId); if(!x) return; const s=x.s; const local={files:[]}; let dt=''; const state={text:'',tagIds:[]};
  modal({title:'Approve with a condition',
    body:'<p style="margin-top:0">Approve <b>'+esc(s.label)+'</b> with a condition the people after you will see. Type <b>@</b> to tag a person in it.</p>'+
      '<div style="margin-top:8px"><label for="fcnd">Condition <span class="hint">type @ to tag</span></label>'+
      '<div style="position:relative"><textarea id="fcnd" placeholder="e.g. @Jai Singhal release only after the revised quote is attached"></textarea><div id="fcnd-sug" style="position:absolute;z-index:6;left:0;right:0;display:none"></div></div>'+
      '<div id="fcnd-tags" class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"></div></div>'+
      (s.needsDatetime?'<div style="margin-top:10px"><label for="fcnd-dt">Confirmation date & time</label><input type="datetime-local" id="fcnd-dt"></div>':'')+
      '<div style="margin-top:10px"><label>Supporting documents <span class="hint">optional</span></label><div id="fcnd-files"></div></div>'+
      '<div id="fcnd-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="fcnd-go">Continue</button>',
    onOpen:(mv,cl)=>{ uploader($('#fcnd-files',mv),local.files,{mode:'support',single:false,label:'Add supporting files (optional)'});
      wireMention(mv,'#fcnd','#fcnd-sug','#fcnd-tags',state);
      $('#fcnd-go',mv).onclick=()=>{ const cond=(state.text||$('#fcnd',mv).value).trim(); if(cond.length<3) return $('#fcnd-err',mv).textContent='Write the condition.';
        if(s.needsDatetime){ dt=$('#fcnd-dt',mv).value; if(!dt) return $('#fcnd-err',mv).textContent='Select the date & time.'; }
        const files=filesPayload(local.files); cl();
        flowPinThen(()=>flowCall(stepId,'act','Condition: '+cond, files.length?files:null, dt?new Date(dt).toISOString():null, {condition:cond}, 'Approved with a condition.')); }; }});
}
/* Ask the requester for more — soft send-back, nothing downstream resets */
/* Several tagged people travel in REPORTING ORDER: whoever reports (directly or
   indirectly) to another tagged person goes first; unrelated people keep the order
   they were tagged. Mirrors tag_order() in the database (which has the final say). */
function hierOrder(ids){
  ids=(ids||[]).slice(); if(ids.length<2) return ids;
  const under=(a,b)=>{ let u=user(a); const seen=new Set();
    for(let k=0;k<15&&u&&u.managerId&&!seen.has(u.managerId);k++){ if(u.managerId===b) return true; seen.add(u.managerId); u=DB.users.find(x=>x.id===u.managerId); }
    return false; };
  const below=id=>ids.filter(x=>x!==id&&under(x,id)).length;
  return ids.map((id,i)=>({id,i,n:below(id)})).sort((a,b)=>a.n-b.n||a.i-b.i).map(x=>x.id);
}
/* @-mention autocomplete: type @ to tag one or MANY people. state={text,tagIds:[]}. */
function wireMention(mv, taSel, sugSel, tagsSel, state, opts){
  const ta=$(taSel,mv), sug=$(sugSel,mv), tags=$(tagsSel,mv);
  if(!Array.isArray(state.tagIds)) state.tagIds=[];
  const paintTags=()=>{ if(!tags) return;
    const ordered=!!(opts&&opts.ordered)&&state.tagIds.length>1;   // item 10: show the travel order
    const shown=ordered?hierOrder(state.tagIds):state.tagIds;          // reporting order, same as the server uses
    tags.innerHTML=shown.map((id,i)=>'<span class="tag t-prog">'+(ordered?(i+1)+'. ':'@')+esc(user(id).name)+' <button class="btn ghost sm" data-untag="'+id+'" style="padding:0 5px">×</button></span>').join(ordered?' <span class="hint" style="align-self:center">→</span> ':' ')+
      (ordered?'<div class="hint" style="width:100%;margin-top:4px">It goes to them one at a time in <b>reporting order</b> — whoever reports to the other goes first, their manager checks after — then comes back to you. People with no “Reports to” link keep the order you tagged them.</div>':'');
    $$('[data-untag]',tags).forEach(b=>b.onclick=()=>{ state.tagIds=state.tagIds.filter(x=>x!==b.dataset.untag); paintTags(); }); };
  const token=()=>{ const v=ta.value, c=ta.selectionStart, up=v.slice(0,c), m=up.match(/@([A-Za-z0-9 .]*)$/); return m?{q:m[1],start:c-m[0].length}:null; };
  ta.oninput=()=>{ state.text=ta.value; const t=token(); if(!t||!sug){ if(sug)sug.style.display='none'; return; }
    const q=t.q.trim().toLowerCase(), hits=DB.users.filter(u=>u.active&&u.id!==ME.id&&state.tagIds.indexOf(u.id)<0&&u.name.toLowerCase().includes(q)).slice(0,6);
    if(!hits.length){ sug.style.display='none'; return; }
    sug.innerHTML='<div class="results">'+hits.map(u=>'<button data-mu="'+u.id+'"><div class="av sm">'+inits(u.name)+'</div><div style="min-width:0"><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.role||'')+(u.dept?' · '+esc(u.dept):'')+'</div></div></button>').join('')+'</div>';
    sug.style.display='block';
    $$('[data-mu]',sug).forEach(b=>b.onclick=()=>{ const u=user(b.dataset.mu), before=ta.value.slice(0,t.start), after=ta.value.slice(ta.selectionStart);
      ta.value=before+'@'+u.name+' '+after; state.text=ta.value; if(state.tagIds.indexOf(u.id)<0) state.tagIds.push(u.id); sug.style.display='none'; paintTags(); ta.focus(); }); };
  paintTags();
}
function flowAskDialog(stepId){
  const x=flowFindStep(stepId); if(!x) return; const s=x.s; const state={text:'',tagIds:[]};
  modal({title:'Ask for more / tag people',
    body:'<p style="margin-top:0">Send <b>'+esc(s.label)+'</b> back without rejecting — nothing already approved changes. Type <b>@</b> to tag one or more people to check it. With several people it goes to them <b>one at a time, in reporting order</b> (whoever reports to the other goes first, their manager checks after), then comes back to you; it leaves your “Waiting on me” meanwhile. Leave it untagged to send to the requester.</p>'+
      '<div style="margin-top:8px"><label for="fask">What do you need? <span class="hint">type @ to tag — add as many as you like</span></label>'+
      '<div style="position:relative"><textarea id="fask" placeholder="e.g. @T Rao @Jai Singhal please re-check the amount"></textarea><div id="fask-sug" style="position:absolute;z-index:6;left:0;right:0;display:none"></div></div>'+
      '<div id="fask-tags" class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"></div></div>'+
      '<div id="fask-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn hold" id="fask-go">Send</button>',
    onOpen:(mv,cl)=>{ wireMention(mv,'#fask','#fask-sug','#fask-tags',state,{ordered:true});
      $('#fask-go',mv).onclick=()=>{ const t=(state.text||$('#fask',mv).value).trim(); if(t.length<3) return $('#fask-err',mv).textContent='Say what you need.'; cl();
        flowPinThen(()=>flowAskCall(stepId,t,hierOrder(state.tagIds))); }; }});
}
async function flowAskCall(stepId,remark,toIds){ busy(true);
  const tos=(toIds&&toIds.length)?toIds:null;
  try{ await rpc('flow_ask',{p_step:stepId,p_remark:remark,p_pin:flowCall._pin,p_tos:tos}); await load(['flows','notif'],flowIdsOfStep(stepId));
    toast(tos?('Tagged '+tos.map(id=>user(id).name).join(', ')+' to check.'):'Sent to the requester.','ok'); render(); }
  catch(e){ fail(e); } finally{ busy(false); } }
/* Super-admin override: system-approve every step up to and including this one */
function flowSysApprove(stepId){
  const x=flowFindStep(stepId); if(!x||!ME.owner) return; const f=x.f, s=x.s;
  const span=f.steps.filter(st=>st.pos<=s.pos&&(st.status==='pending'||st.status==='waiting')&&(!st.branch||st.branch===s.branch)).length;
  const next=s.branch?f.steps.find(st=>st.pos>s.pos&&st.branch===s.branch):f.steps.find(st=>st.pos===s.pos+1);
  const otherOpen=!!s.branch&&f.steps.some(st=>st.branch&&st.branch!==s.branch&&st.status!=='done'&&st.status!=='skipped');
  modal({title:'System-approve as super admin',
    body:'<p style="margin-top:0">Approve every step up to and including <b>'+esc(s.label)+'</b> in one go.</p>'+
      '<div class="banner" style="margin-top:8px"><div class="hint"><b>'+span+' step'+(span===1?'':'s')+'</b> will be marked <b style="color:var(--indigo)">System Approved — by super admin</b> and locked. '+
      (next?('It then sits live with <b>'+esc(next.actors.map(id=>user(id).name).join(', ')||'—')+'</b> at “'+esc(next.label)+'”, whose action buttons go active.'):otherOpen?'This finishes the <b>'+esc(flowPathLabel(s.branch,x&&x.f)||'')+'</b>; the other path carries on.':'This <b>completes</b> the request.')+'</div></div>'+
      '<p class="hint" style="margin-top:8px">The full hierarchy stays visible to everyone. Signed with your PIN.</p>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="fsa-go">System-approve</button>',
    onOpen:(mv,cl)=>{ $('#fsa-go',mv).onclick=()=>{ cl(); flowPinThen(()=>flowSysCall(stepId)); }; }});
}
async function flowSysCall(stepId){ busy(true);
  try{ await rpc('flow_owner_approve',{p_step:stepId,p_pin:flowCall._pin}); await load(['flows','notif'],flowIdsOfStep(stepId)); toast('System-approved by super admin.','ok'); render(); }
  catch(e){ fail(e); } finally{ busy(false); } }
/* Super-admin step-back: reopen this step and clear every decision from here onward */
function flowRewind(stepId){
  const x=flowFindStep(stepId); if(!x||!ME.owner) return; const f=x.f, s=x.s;
  const cleared=f.steps.filter(st=>st.pos>=s.pos&&st.status!=='waiting').length;
  modal({title:'Reopen as super admin',
    body:'<p style="margin-top:0">Step back to <b>'+esc(s.label)+'</b> and make it live again.</p>'+
      '<div class="banner hold" style="margin-top:8px"><div class="hint">This clears <b>'+cleared+' decision'+(cleared===1?'':'s')+'</b> from this step onward — <b>system approvals and ordinary ones alike</b> — so the flow runs again from here. '+
      'It then sits live with <b>'+esc(s.actors.map(id=>user(id).name).join(', ')||'—')+'</b>, whose buttons go active.'+(f.status==='completed'?' The completed request reopens.':'')+'</div></div>'+
      '<p class="hint" style="margin-top:8px">Uploaded documents stay attached. Signed with your PIN.</p>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn hold" id="frw-go">Reopen from here</button>',
    onOpen:(mv,cl)=>{ $('#frw-go',mv).onclick=()=>{ cl(); flowPinThen(()=>flowRewindCall(stepId)); }; }});
}
async function flowRewindCall(stepId){ busy(true);
  try{ await rpc('flow_owner_rewind',{p_step:stepId,p_pin:flowCall._pin}); await load(['flows','notif'],flowIdsOfStep(stepId)); toast('Reopened from this step.','ok'); render(); }
  catch(e){ fail(e); } finally{ busy(false); } }
/* Admin/owner: map the right person onto a step whose approver didn't resolve (or needs changing) */
/* ============================================================
   Nudge — a person asks a person to move a file. Type @ to tag people; only the
   tagged people get the notification (bell + phone) with the message. With nobody
   tagged it goes to whoever the file is pending with. Rules (message compulsory,
   active accounts only, 2 nudges to the same person per 4 hours) are checked by
   the server (migration 96); the trail records every nudge.
   ============================================================ */
function nudgeDialog(engine,id){
  const isFlow=engine==='flow';
  const f=isFlow?DB.flows.find(x=>x.id===id):DB.requests.find(x=>x.id===id); if(!f) return toast('That file is not loaded — open it and try again.','bad');
  let dflt=[]; if(isFlow){ dflt=[...new Set(flowLives(f).reduce((a,x)=>a.concat(x.actors),[]))]; } else { const h=holder(f); if(h&&h.id) dflt=[h.id]; }
  const sel=dflt.filter(u=>u&&u!==ME.id);
  const people=DB.users.filter(u=>u.active&&u.id!==ME.id&&!u.gateOnly).slice().sort((a,b)=>a.name.localeCompare(b.name));
  const where=isFlow?flowWhere(f):(holder(f)?'with '+holder(f).name:f.status);
  modal({title:'Nudge · '+(f.ref||''),
    body:'<p class="hint" style="margin-top:0">A nudge is your message to the people who should move this file. <b>Only the people tagged get it</b> — on their phone and in the bell — and it is written into the file\'s trail. Max 2 nudges to the same person in 4 hours.</p>'+
      '<div class="hint" style="margin-bottom:8px">'+esc(f.title||'')+(where?' · '+esc(where):'')+'</div>'+
      '<label>Who gets it</label><div id="nd-to" style="margin:4px 0 8px"></div>'+
      '<div class="row" style="gap:8px;align-items:flex-end;flex-wrap:wrap;margin-bottom:8px"><div style="flex:1;min-width:200px"><label for="nd-add" style="font-size:12px;margin:0 0 2px">Tag someone (or type @ in the message)</label><select id="nd-add"><option value="">— choose a person —</option>'+people.map(u=>'<option value="'+esc(u.id)+'">'+esc(u.name)+(u.empId?' ('+esc(u.empId)+')':'')+(u.dept?' — '+esc(u.dept):'')+'</option>').join('')+'</select></div></div>'+
      '<label for="nd-msg">Message *</label><div style="position:relative"><textarea id="nd-msg" rows="3" placeholder="@Manish why is this pending from 1 week?" maxlength="500" style="width:100%"></textarea><div id="nd-sug" class="card" style="display:none;position:absolute;left:0;right:0;top:100%;z-index:5;max-height:200px;overflow:auto;margin-top:2px"></div></div>'+
      '<div id="nd-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="nd-go">Send nudge</button>',
    onOpen:(mv,cl)=>{
      const ta=$('#nd-msg',mv), sug=$('#nd-sug',mv);
      const paint=()=>{ $('#nd-to',mv).innerHTML=sel.length?sel.map(id=>'<span class="tag t-prog" style="display:inline-flex;align-items:center;margin:0 6px 6px 0;padding:6px 10px">'+esc(user(id).name)+' <button class="btn ghost sm" data-rm="'+esc(id)+'" type="button" style="padding:0 6px;margin-left:4px;color:var(--stop)">×</button></span>').join('')
          :'<span class="hint">— nobody yet — tag someone with @ or from the list</span>';
        $$('[data-rm]',mv).forEach(b=>b.onclick=()=>{ const i=sel.indexOf(b.dataset.rm); if(i>-1) sel.splice(i,1); paint(); }); };
      const add=id=>{ if(id&&sel.indexOf(id)<0) sel.push(id); paint(); };
      paint();
      $('#nd-add',mv).onchange=e=>{ add(e.target.value); e.target.value=''; };
      // @mention: the word being typed after an @ offers matching people; picking one inserts the name and tags them
      const atWord=()=>{ const v=ta.value, c=ta.selectionStart||0, before=v.slice(0,c), m=before.match(/(?:^|\s)@([^@\n]{0,40})$/); return m?{q:m[1],start:c-m[1].length-1,end:c}:null; };
      const hideSug=()=>{ sug.style.display='none'; sug.innerHTML=''; };
      ta.oninput=()=>{ const w=atWord(); if(!w) return hideSug(); const q=w.q.trim().toLowerCase();
        const hits=people.filter(u=>!q||u.name.toLowerCase().includes(q)||(u.empId||'').toLowerCase().includes(q)).slice(0,8);
        if(!hits.length) return hideSug();
        sug.innerHTML=hits.map(u=>'<div class="filerow" data-pick="'+esc(u.id)+'" style="cursor:pointer;border:0;border-bottom:1px solid var(--line);border-radius:0;padding:8px 12px"><div style="min-width:0;flex:1"><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.empId||'')+(u.dept?' · '+esc(u.dept):'')+'</div></div></div>').join('');
        sug.style.display='block';
        $$('[data-pick]',sug).forEach(d=>d.onmousedown=e=>{ e.preventDefault(); const u=user(d.dataset.pick); const w2=atWord()||w;
          ta.value=ta.value.slice(0,w2.start)+'@'+u.name+' '+ta.value.slice(w2.end); const pos=w2.start+u.name.length+2; ta.focus(); ta.setSelectionRange(pos,pos); add(u.id); hideSug(); }); };
      ta.onblur=()=>setTimeout(hideSug,150);
      $('#nd-go',mv).onclick=async()=>{ const err=$('#nd-err',mv); err.textContent='';
        const msg=ta.value.trim(); if(!msg) return err.textContent='Write the message — say what you need and by when.';
        if(!sel.length) return err.textContent='Tag at least one person (type @ or pick from the list).';
        $('#nd-go',mv).disabled=true;
        try{ const names=await rpc(isFlow?'flow_nudge':'legacy_nudge',{p_request:id,p_users:sel,p_message:msg});
          cl(); toast('Nudged '+(names||sel.map(u=>user(u).name).join(', '))+'.','ok');
          try{ if(isFlow) await load(['flows','notif'],[id]); else await load(['legacy','notif']); }catch(_){}
          render(); }
        catch(e){ $('#nd-go',mv).disabled=false; err.textContent=(e&&e.message)||'Could not send the nudge.'; } }; }});
}
function flowAssignActor(stepId){
  const x=flowFindStep(stepId); if(!x||!(ME.owner||ME.admin)) return; const s=x.s;
  // the blueprint name of this step (the part after the "—"), used to map it everywhere
  const mm=(s.label||'').match(/.*—\s*(.+)$/); const srcName=(mm?mm[1]:'').trim();
  const canAll=!!srcName && s.actorKind==='person';   // name→person map is unambiguous only for single-approver steps
  const sel=s.actors.slice();                           // the people on the step, edited here (case 3: several people, add / remove / swap)
  const opts=DB.users.filter(u=>u.active).slice().sort((a,b)=>a.name.localeCompare(b.name))
    .map(u=>'<option value="'+u.id+'">'+esc(u.name)+(u.empId?' ('+esc(u.empId)+')':'')+(u.dept?' — '+esc(u.dept):'')+'</option>').join('');
  modal({title:'Change approver'+(s.actorKind==='oneof'||s.actorKind==='team'?'s':''),
    body:'<p class="hint" style="margin-top:0"><b>'+esc(s.label)+'</b><br>The people on this step — any one of them can act. Remove with ×, add from the list. The change is recorded in the trail.</p>'+
      '<div id="fa-cur" style="margin-top:10px"></div>'+
      '<div class="row" style="gap:8px;margin-top:10px;align-items:flex-end"><div style="flex:1;min-width:200px"><label for="fa-u">Add a person</label><select id="fa-u"><option value="">— choose a person —</option>'+opts+'</select></div><button class="btn" id="fa-addp" type="button">Add</button></div>'+
      (canAll?'<label style="display:flex;align-items:flex-start;gap:9px;margin:14px 0 0"><input type="checkbox" id="fa-all" style="width:auto;margin-top:3px"> <span><b>Apply to every flow</b><div class="hint">Make “'+esc(srcName)+'” mean this person on <b>all</b> PO / WO / CNG flows — the ones running now and all new ones — until you change it again. (Only when exactly one person is on the step.)</div></span></label>':'')+
      '<div id="fa-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="fa-go">Save approvers</button>',
    onOpen:(mv,cl)=>{
      const paint=()=>{ $('#fa-cur',mv).innerHTML=sel.length?sel.map(id=>'<span class="tag t-prog" style="display:inline-flex;align-items:center;margin:0 6px 6px 0;padding:6px 10px">'+esc(user(id).name)+' <button class="btn ghost sm" data-rm="'+esc(id)+'" type="button" style="padding:0 6px;margin-left:4px;color:var(--stop)">×</button></span>').join(''):'<span class="hint">— nobody yet — add someone below</span>';
        $$('[data-rm]',mv).forEach(b=>b.onclick=()=>{ const i=sel.indexOf(b.dataset.rm); if(i>-1) sel.splice(i,1); paint(); }); };
      paint();
      $('#fa-addp',mv).onclick=()=>{ const uid=$('#fa-u',mv).value; if(!uid) return; if(sel.indexOf(uid)<0) sel.push(uid); $('#fa-u',mv).value=''; paint(); };
      $('#fa-go',mv).onclick=async()=>{ const err=$('#fa-err',mv); err.textContent='';
        if(!sel.length) return err.textContent='Keep at least one person on the step.';
        const all=canAll&&$('#fa-all',mv)&&$('#fa-all',mv).checked;
        if(all&&sel.length!==1) return err.textContent='"Apply to every flow" needs exactly one person on the step.';
        $('#fa-go',mv).disabled=true;
        try{
          if(all){ const n=await rpc('admin_map_actor',{p_src:srcName,p_user:sel[0]});
            try{ await rpc('flow_set_actors',{p_step:stepId,p_users:sel}); }catch(e){}   // make sure THIS step updates too
            await load(['flows','notif']); cl();
            toast('Set for every flow. '+(n?('Updated '+n+' live file'+(n===1?'':'s')+'.'):'This file updated.'),'ok'); render(); }
          else { await rpc('flow_set_actors',{p_step:stepId,p_users:sel}); await load(['flows','notif'],flowIdsOfStep(stepId)); cl(); toast('Approvers updated on this file.','ok'); render(); }
        }
        catch(e){ $('#fa-go',mv).disabled=false; err.textContent=(e&&e.message)||'Could not update.'; } }; }});
}
// cross-check detour (ALDS): insert ordered extra approvers after a step
function flowDetourDialog(stepId){
  const x=flowFindStep(stepId); if(!x) return; const s=x.s, f=x.f;
  if(!(f.requesterId===ME.id||ME.admin||ME.owner||(s.status==='pending'&&s.infoRequested&&flowActiveTag(s)===ME.id))) return;
  const chosen=[];
  const opts=DB.users.filter(u=>u.active).slice().sort((a,b)=>a.name.localeCompare(b.name))
    .map(u=>'<option value="'+u.id+'">'+esc(u.name)+(u.empId?' ('+esc(u.empId)+')':'')+(u.dept?' — '+esc(u.dept):'')+'</option>').join('');
  const paint=(mv)=>{ const list=$('#cd-list',mv);
    list.innerHTML=chosen.length?chosen.map((id,i)=>'<div class="row" style="gap:8px;align-items:center;margin-top:4px"><span class="tag t-prog">'+(i+1)+'</span><b style="flex:1">'+esc(user(id).name)+'</b><button class="btn ghost sm cd-rm" data-i="'+i+'" style="color:var(--stop)">Remove</button></div>').join('')
      :'<p class="hint" style="margin:6px 0 0">No one added yet.</p>';
    $$('.cd-rm',mv).forEach(b=>b.onclick=()=>{chosen.splice(+b.dataset.i,1);paint(mv);}); };
  modal({title:'Add a cross-check',
    body:'<p class="hint" style="margin-top:0">'+((s.status==='pending'&&s.actorKind!=='raiser'&&s.pos>0)
        ?'The file goes to these people <b>now</b> — one after another, in this order. <b>'+esc(s.label)+'</b> waits and gets it back once they approve.'
        :'The file will go to these people — one after another, in this order — right after <b>'+esc(s.label)+'</b>, then return to the normal flow.')+' Each can approve or reject (a reject sends it back to you to re-raise). Someone who already has an open cross-check on this file cannot be added again.</p>'+
      '<div class="row" style="gap:8px;margin-top:12px"><select id="cd-u" style="flex:1"><option value="">— choose a person —</option>'+opts+'</select><button class="btn sm" id="cd-add">Add</button></div>'+
      '<div id="cd-list" style="margin-top:8px"></div>'+
      '<div id="cd-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="cd-go">Insert cross-check</button>',
    onOpen:(mv,cl)=>{ paint(mv);
      $('#cd-add',mv).onclick=()=>{ const id=$('#cd-u',mv).value; if(!id) return; if(chosen.indexOf(id)>-1){$('#cd-err',mv).textContent='Already added.';return;} chosen.push(id); $('#cd-u',mv).value=''; $('#cd-err',mv).textContent=''; paint(mv); };
      $('#cd-go',mv).onclick=async()=>{ if(!chosen.length) return $('#cd-err',mv).textContent='Add at least one person.';
        $('#cd-go',mv).disabled=true;
        try{ const n=await rpc('flow_add_detour',{p_request:f.id,p_after_pos:s.pos,p_users:chosen}); await load(['flows','notif'],[f.id]); cl(); toast((s.status==='pending'&&s.actorKind!=='raiser'&&s.pos>0)?'Cross-check added — it is with '+user(chosen[0]).name+' now.'+(s.infoRequested?' It comes back for the reply after that.':''):'Cross-check added — '+n+' approver'+(n===1?'':'s')+' after '+s.label+'.','ok'); render(); }
        catch(e){ $('#cd-go',mv).disabled=false; $('#cd-err',mv).textContent=(e&&e.message)||'Could not add.'; } }; }});
}
// 125: remove a cross-check from a running file (super admin / admin)
function flowRemoveDetourDialog(stepId){
  const x=flowFindStep(stepId); if(!x) return; const s=x.s, f=x.f;
  if(!(ME.owner||ME.admin)) return;
  modal({title:'Remove this cross-check?',
    body:'<p style="margin-top:0"><b>'+esc(s.label)+'</b> will be taken off this file.</p>'+
      '<p class="hint">'+(s.status==='pending'?'The file is with this person now. It will move on to the next step straight away.':'The file has not reached this person yet. Nothing else changes.')+' The removal is written to the trail.</p>'+
      '<div id="rd-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="rd-go" style="background:var(--stop);border-color:var(--stop)">Remove</button>',
    onOpen:(mv,cl)=>{ $('#rd-go',mv).onclick=async()=>{ $('#rd-go',mv).disabled=true;
      try{ await rpc('flow_remove_detour',{p_step:stepId}); await load(['flows','notif'],[f.id]); cl(); toast('Cross-check removed.','ok'); render(); }
      catch(e){ $('#rd-go',mv).disabled=false; $('#rd-err',mv).textContent=(e&&e.message)||'Could not remove.'; } }; }});
}
function flowFindStep(id){ for(const f of DB.flows) for(const s of f.steps) if(s.id===id) return {f,s}; return null; }
async function flowCall(stepId,kind,remark,files,datetime,data,okMsg){
  busy(true);
  try{ await rpc('flow_act',{p_step:stepId,p_kind:kind,p_remark:remark||'',p_pin:flowCall._pin,p_files:files||null,p_datetime:datetime||null,p_data:data||null});
    await load(['flows','notif'],flowIdsOfStep(stepId)); toast(okMsg||'Done.','ok'); render(); if(ROUTE.name==='garuda') loadDock(true); }
  catch(e){ fail(e); }
  finally{ busy(false); }
}
function flowPinThen(run){
  if(!pinOK(ME)) return modal({title:'Set your PIN first',body:'<p style="margin-top:0">Every action is signed with your daily PIN. You have not set one for '+esc(fmtD(Date.now()))+'.</p>',
    footer:'<button class="btn" data-x>Not now</button><button class="btn primary" id="g">Set PIN</button>',onOpen:(v,c)=>{$('#g',v).onclick=()=>{c();pinDialog()}}});
  modal({title:'Confirm with your PIN',body:'<p style="margin-top:0">Enter today\'s PIN to sign.</p>'+pinBoxes('fpb')+'<div id="fpe" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="fpg">Sign</button>',
    onOpen:(v,close)=>{ const code=wirePinBoxes(v,'fpb',()=>$('#fpg',v).click());
      $('#fpg',v).onclick=()=>{ flowCall._pin=code(); close(); run(); }; }});
}
function flowReject(stepId){
  const x=flowFindStep(stepId); if(!x) return;
  modal({title:'Send back for changes',body:'<p style="margin-top:0">Rejecting <b>'+esc(x.s.label)+'</b>.</p><div><label for="frr">Reason</label><textarea id="frr" placeholder="What needs to change"></textarea></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn bad" id="frg">Reject</button>',
    onOpen:(mv,cl)=>{$('#frg',mv).onclick=()=>{const reason=$('#frr',mv).value.trim(); if(reason.length<3) return toast('Add a reason.','bad'); cl();
      flowPinThen(()=>flowCall(stepId,'reject',reason,null,null,null,'Sent back for changes.')); }}});
}
/* CNG "Hold": pause the step in place (reason + PIN). It does not go back to the raiser. */
// v157 (127): the raiser pauses the whole file
function flowRaiserHoldDialog(id){
  const f=DB.flows.find(x=>x.id===id); if(!f||f.requesterId!==ME.id) return;
  const live=flowLive(f), act=live?[...new Set(flowLives(f).reduce((a,x)=>a.concat(x.actors),[]))].map(u=>user(u).name).slice(0,4).join(', '):'';
  modal({title:'Put this file on hold',
    body:'<p style="margin-top:0">The whole file is paused'+(act?' — it is with <b>'+esc(act)+'</b> now':'')+'. Nobody can approve, reject or ask on it until you resume it, and reminders stop. It then goes on from the same stage.</p>'+
      '<div><label for="rh-why">Reason for the hold</label><textarea id="rh-why" maxlength="300" placeholder="Why it is being paused"></textarea></div><div id="rh-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn hold" id="rh-go">Put on hold</button>',
    onOpen:(mv,cl)=>{ $('#rh-go',mv).onclick=async()=>{ const why=$('#rh-why',mv).value.trim(); if(why.length<3) return $('#rh-err',mv).textContent='Give the reason for the hold.';
      $('#rh-go',mv).disabled=true;
      try{ await rpc('flow_raiser_hold',{p_request:id,p_reason:why}); await load(['flows','notif'],[id]); cl(); toast('On hold. Press Resume when it should go on.','ok'); render(); paintNav(); }
      catch(e){ $('#rh-go',mv).disabled=false; if(e&&e.code==='PGRST202'){ DB.flowHoldOK=false; cl(); toast('Hold is not switched on yet.','bad'); render(); return; } $('#rh-err',mv).textContent=(e&&e.message)||'Could not put it on hold.'; } }; }});
}
function flowHoldDialog(stepId){
  const x=flowFindStep(stepId); if(!x) return;
  modal({title:'Put this step on hold',
    body:'<p style="margin-top:0">Pausing <b>'+esc(x.s.label)+'</b>. It stays on this step (it does <b>not</b> go back to the raiser), reminders stop, and everyone can see it is on hold. You can resume it any time, or approve to pass it on.</p>'+
      '<div><label for="fhr">Reason for the hold</label><textarea id="fhr" placeholder="Why it is being paused"></textarea></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn hold" id="fhg">Hold</button>',
    onOpen:(mv,cl)=>{$('#fhg',mv).onclick=()=>{const reason=$('#fhr',mv).value.trim(); if(reason.length<3) return toast('Add a short reason.','bad'); cl();
      flowPinThen(()=>flowHoldCall(stepId,reason)); }}});
}
async function flowHoldCall(stepId,reason){ busy(true);
  try{ await rpc('flow_hold',{p_step:stepId,p_reason:reason,p_pin:flowCall._pin}); await load(['flows','notif'],flowIdsOfStep(stepId)); toast('Put on hold.','ok'); render(); }
  catch(e){ fail(e); } finally{ busy(false); } }
function flowReleaseHold(stepId){
  (async()=>{ busy(true);
    try{ await rpc('flow_release',{p_step:stepId}); await load(['flows','notif'],flowIdsOfStep(stepId)); toast('Resumed.','ok'); render(); }
    catch(e){ fail(e); } finally{ busy(false); } })();
}
function flowEscalate(stepId){
  const x=flowFindStep(stepId); if(!x) return;
  modal({title:'Escalate past CMD',body:'<p style="margin-top:0">This skips the CMD desk and sends it straight to <b>Nishant Bhandari</b> for approval, to speed up payment.</p>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn hold" id="feg">Escalate</button>',
    onOpen:(mv,cl)=>{$('#feg',mv).onclick=()=>{cl(); flowPinThen(()=>flowCall(stepId,'escalate','',null,null,null,'Escalated to Nishant.')); }}});
}
/* delete a whole flow: requester (before any approval) or an admin/owner (anytime) */
function flowCancelDialog(id){
  const f=DB.flows.find(x=>x.id===id); if(!f) return;
  const mine=f.requesterId===ME.id, approved=flowApprovedYet(f);
  modal({title:'Delete this request',
    body:'<p style="margin-top:0">Delete <b>'+esc(f.ref)+'</b> ('+esc(flowHeadLabelF(f))+' · '+esc(f.division)+(f.title?' · '+esc(f.title):'')+')?</p>'+
      '<p class="hint">'+(mine&&!approved?'You raised this and no one has approved it yet, so you can remove it.':'Admin delete — this request is removed for everyone.')+' Every step, document and history row on it goes, and the deletion is logged permanently.</p>'+
      '<div style="margin-top:12px"><label for="fc-why">Reason</label><input id="fc-why" type="text" placeholder="e.g. raised the wrong indent"></div><div id="fc-err" style="color:var(--stop);font-size:13px;margin-top:10px"></div>',
    footer:'<button class="btn" data-x>Keep it</button><button class="btn bad" id="fc-go">Delete</button>',
    onOpen:(mv,cl)=>{ $('#fc-go',mv).onclick=async()=>{ const why=$('#fc-why',mv).value.trim(); if(why.length<3) return $('#fc-err',mv).textContent='Give a short reason.';
      $('#fc-go',mv).disabled=true;
      const paths=[]; f.steps.forEach(s=>s.files.forEach(fl=>fl.path&&paths.push(fl.path))); (f._files||[]).forEach(fl=>fl.path&&paths.push(fl.path));
      try{ try{ await removeObjects(paths); }catch(e){}
        await rpc('flow_cancel',{p_request:id,p_why:why}); cl(); await load(['flows','notif'],[id]); toast('Request deleted.','ok'); go({name:'mine'}); }
      catch(e){ $('#fc-go',mv).disabled=false; $('#fc-err',mv).textContent=(e.message||'').replace(/^.*?: /,''); } }; }});
}
function flowAct(stepId,kind){
  const x=flowFindStep(stepId); if(!x) return; const s=x.s, f=x.f;
  // CNG GRN preparation: Prashant records the received lines here; QRs mint on final approval
  const cngGrn=!!(f&&f.department==='CNG'&&s.stage==='GRN'&&s.substep===1);
  const cngPO=!!(f&&f.department==='CNG'&&/^Purchase/.test(s.stage||'')&&s.substep===1);
  const poMulti=cngPO&&s.action==='pomulti';      // v167: adds one PO / WO under the indent (its own file)
  const poOther=cngPO&&(poMulti||cngChild(f));    // v170 (142): such a PO may carry items that are not in the Garuda master
  const grnNoGar=cngGrn&&cngChild(f)&&f.fields.garuda_lines!=null&&Number(f.fields.garuda_lines)===0;   // nothing on this PO goes to Garuda
  let poOtherOk=null;
  // the CNG PO/GRN steps use their own structured forms + photos, not the old per-station site-photo path
  const siteStep=isSiteStep(s)&&!cngGrn&&!cngPO;
  const grn={no:'',date:'',invoice:'',invDate:'',invPhoto:[],ewayPhoto:[],poLines:[],free:[{code:'',acc:'',rate:''}]};
  const po={no:'',vendor:'',expected:'',lines:[{code:'',name:'',desc:'',qty:'',unit:'NOS',rate:''}]};
  if((cngGrn||cngPO)&&!garudaLoaded) loadGaruda();
  const local={files:[],support:[]};   // uploaded file records
  let dt=''; const dataFields={}; let payMode='full'; const advices=[{pct:'',rec:null},{pct:'',rec:null},{pct:'',rec:null},{pct:'',rec:null}];
  let body='<p style="margin-top:0">'+esc(s.label)+'</p>';
  if(cngGrn){
    body+='<div class="card pad" style="margin:4px 0 2px"><div class="row" style="align-items:center;gap:8px;margin-bottom:6px"><h4 style="margin:0;font-size:13px;flex:1">Goods received (GRN)</h4><button class="btn sm primary" id="gr-upload" type="button">⬆ Upload GRN</button></div>'+
      '<p class="hint" style="margin:0 0 10px">'+(grnNoGar?'<b>This PO has no Garuda item.</b> Attach the GRN and fill in its number and date. No quantities are needed and no QR stickers are made.'
        :'Attach the GRN PDF to auto-fill, then enter how many of each item came in <b>now</b>. One QR sticker is made per unit received, when the GRN is finally approved. A delivery can be partial — the rest of the PO stays open for later.'+
          (cngChild(f)&&Number(f.fields.other_lines)>0?' <b>'+esc(String(f.fields.other_lines))+' other item'+(Number(f.fields.other_lines)===1?' on this PO is':'s on this PO are')+' not Garuda item'+(Number(f.fields.other_lines)===1?'':'s')+'</b> — no quantity is entered for '+(Number(f.fields.other_lines)===1?'it':'them')+'.':''))+'</p>'+
      '<div class="grid g2" style="gap:10px">'+
      '<div><label for="gr-no">GRN number</label><input id="gr-no" type="text"></div>'+
      '<div><label for="gr-date">GRN date</label><input id="gr-date" type="date"></div>'+
      '<div><label for="gr-inv">Invoice number</label><input id="gr-inv" type="text"></div>'+
      '<div><label for="gr-invdate">Invoice date</label><input id="gr-invdate" type="date"></div></div>'+
      '<div class="grid g2" style="gap:10px;margin-top:10px"><div><label>Invoice photo</label><div id="gr-invphoto"></div></div>'+
      '<div><label>E-way bill photo <span class="hint" style="font-weight:400">optional</span></label><div id="gr-ewayphoto"></div></div></div>'+
      '<div id="fa-grn-lines" style="margin-top:12px"></div>'+
      '<div id="gr-note" class="hint" style="margin-top:6px"></div>'+
      '<datalist id="cng-items-dl"></datalist></div>';
  }
  if(cngPO){
    body+='<div class="card pad" style="margin:4px 0 2px"><div class="row" style="align-items:center;gap:8px;margin-bottom:6px"><h4 style="margin:0;font-size:13px;flex:1">Purchase order</h4><button class="btn sm primary" id="po-upload" type="button">⬆ Upload PO</button></div>'+
      '<p class="hint" style="margin:0 0 10px">'+(poOther?'Attach the PO PDF below and its items fill in. An item found in the <b>Garuda master</b> goes to Garuda (GRN quantity, QR stickers, stock). An item that is not in the master stays on this PO in SETU only.'
        :'Raising a PO makes no QR codes — those are generated at GRN, for the quantity actually received. Attach the PO PDF below and its fields fill in; pick each item from the CNG master so the ERP code is set.')+'</p>'+
      '<div class="grid g3" style="gap:10px"><div><label for="po-no">PO number</label><input id="po-no" type="text" placeholder="PD26…"></div>'+
      '<div><label for="po-ven">Vendor</label><input id="po-ven" type="text"></div>'+
      '<div><label for="po-exp">Expected date <span class="hint" style="font-weight:400">optional</span></label><input id="po-exp" type="date"></div></div>'+
      '<div id="po-lines" style="margin-top:10px"></div>'+
      '<button class="btn sm" id="po-add" type="button" style="margin-top:8px">+ Add item</button>'+
      '<div id="po-sum" class="hint" style="margin-top:8px;font-weight:600"></div>'+
      '<div id="po-note" class="hint" style="margin-top:6px"></div>'+
      '<div id="po-confirm"></div>'+
      '<datalist id="cng-po-items-dl"></datalist></div>';
  }
  const paNew=!!(f&&f.paGate&&s.action==='payment'), paNo=flowPaNo(s.branch)||1;      // v158 (128): type and terms instead of full / partial
  if(paNew){
    body+=(paNo>1
      ?'<div class="banner live" style="margin:8px 0"><div><b>Payment Advice '+paNo+' of '+(f.paCount||paNo)+'</b><div class="hint">'+(f.paTerms==='advance'?'Advance':'Credit')+' · it goes through its own approvals. The one after it opens when you submit this.</div></div></div>'
      :'<div class="grid g2" style="gap:12px;margin:8px 0"><div><label for="pa-type">Payment Advice type</label><select id="pa-type"><option value="">— choose —</option><option value="single">Single</option><option value="multiple">Multiple</option></select></div>'+
        '<div><label for="pa-terms">Payment terms</label><select id="pa-terms"><option value="">— choose —</option><option value="advance">Advance</option><option value="credit">Credit</option></select></div></div>'+
        '<div id="pa-countbox" class="hide" style="margin-bottom:8px"><label for="pa-count">How many Payment Advices in total?</label><input id="pa-count" type="number" min="2" max="20" placeholder="2 to 20"><div class="hint">Exactly this many must be submitted. Each one has its own approvals, and they can run at the same time. This is the first.</div></div>'+
        '<div class="hint" id="pa-help" style="margin-bottom:8px"></div>')+
      '<div style="margin-top:10px"><label>Advice document</label><div id="fa-files"></div></div>';
  } else if(s.action==='payment'){
    body+='<div class="seg" id="fp-mode" style="margin:8px 0"><button data-m="full" class="on">Full advice</button><button data-m="partial">Partial advice</button></div>'+
      '<div id="fp-partial" class="hide"><div class="hint">Add up to 4 advices, each with its percentage and PDF.</div><div id="fp-adv"></div></div>'+
      '<div style="margin-top:10px"><label>Advice document</label><div id="fa-files"></div></div>';
  } else if(s.action==='data'){
    body+=s.fieldsSpec.map((lbl,i)=>'<div style="margin-top:8px"><label>'+esc(lbl)+'</label><input type="text" data-df="'+i+'"></div>').join('')+
      (s.needsFile?'<div style="margin-top:10px"><label>Attach copy</label><div id="fa-files"></div></div>':'');
  } else {
    if(s.needsFile||poMulti){ const multiPO=(s.stage==='Purchase'&&s.action==='initiate');
      body+='<div style="margin-top:10px"><label>'+(multiPO?'Attach purchase order(s) — one indent can have several':siteStep?'Site photos — add photos from every station where the work was done':(poMulti?'PO / WO document':'Upload document(s)'))+'</label><div id="fa-files"></div>'+
        (siteStep?'<div id="fa-sitetags" style="margin-top:8px"></div>':'')+'</div>'; }
  }
  if(s.needsDatetime) body+='<div style="margin-top:10px"><label for="fa-dt">Confirmation date & time</label><input type="datetime-local" id="fa-dt"></div>';
  // supporting documents are allowed on every step (quotations, comparisons, photos…)
  body+='<div style="margin-top:10px"><label>Supporting documents <span class="hint">optional</span></label><div id="fa-supp"></div></div>';
  body+='<div style="margin-top:10px"><label for="fa-rem">Remark <span class="hint">optional</span></label><input type="text" id="fa-rem"></div><div id="fa-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>';
  modal({title:poMulti?'Add a PO / WO':flowActLabel(s),body:body,footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="fa-go">Continue</button>',
    onOpen:(mv,cl)=>{
      // item 14: at the site-proof step each photo gets its station + date (gallery allowed)
      const siteMeta={}, siteRepaint=$('#fa-sitetags',mv)?sitePhotoTagger($('#fa-sitetags',mv),local.files,siteMeta):null;
      flowAct._siteMeta=siteMeta;
      let poFill=null, grnFill=null;
      if($('#fa-files',mv)) uploader($('#fa-files',mv),local.files,siteRepaint
        ?{mode:'support',single:false,gallery:true,onChange:siteRepaint,label:'Add site photos from the gallery or camera — several at once is fine'}
        :cngPO
        ?{mode:'support',single:false,label:'Attach the PO PDF — its fields auto-fill below',onFile:async(file)=>{ if(poFill&&/\.pdf$/i.test(file.name)) await poFill(file); }}
        :cngGrn
        ?{mode:'support',single:false,label:'Attach the GRN PDF — its fields auto-fill below',onFile:async(file)=>{ if(grnFill&&/\.pdf$/i.test(file.name)) await grnFill(file); }}
        :{mode:'support',single:false,label:'Tap to upload (PDF, image, Excel, Word) — add more than one if needed'});
      if($('#fa-supp',mv)) uploader($('#fa-supp',mv),local.support,{mode:'support',single:false,label:'Add supporting files (optional)'});
      if($('#fp-adv',mv)){ const paint=()=>{ $('#fp-adv',mv).innerHTML=advices.map((a,i)=>'<div class="row" style="gap:8px;margin-top:6px;align-items:center"><input type="number" min="0" max="100" placeholder="%" data-pct="'+i+'" value="'+esc(a.pct)+'" style="width:80px"><div style="flex:1" id="adv-f-'+i+'"></div></div>').join('');
        advices.forEach((a,i)=>{ $('[data-pct="'+i+'"]',mv).oninput=e=>a.pct=e.target.value; a._list=a._list||[]; uploader($('#adv-f-'+i,mv),a._list,{mode:'support',single:true,label:'Advice '+(i+1)+' PDF'}); }); };
        paint(); }
      if($('#pa-type',mv)){ const upd=()=>{ $('#pa-countbox',mv).classList.toggle('hide',$('#pa-type',mv).value!=='multiple'); const t=$('#pa-terms',mv).value;
          $('#pa-help',mv).textContent=t==='advance'?'Advance: SRN / GRN stays locked until the whole payment is completed.':t==='credit'?'Credit: SRN / GRN opens as soon as you submit this. The file stays open until the payment is cleared.':''; };
        $('#pa-type',mv).onchange=upd; $('#pa-terms',mv).onchange=upd; }
      $$('#fp-mode button',mv).forEach(b=>b.onclick=()=>{payMode=b.dataset.m; $$('#fp-mode button',mv).forEach(x=>x.classList.toggle('on',x.dataset.m===payMode)); $('#fp-partial',mv).classList.toggle('hide',payMode!=='partial'); });
      if(cngGrn){
        const dl=$('#cng-items-dl',mv), fillDl=()=>{ if(dl&&!dl.children.length) dl.innerHTML=(DB.garudaItems||[]).map(i=>'<option value="'+esc(i.code)+'">'+esc(i.name)+'</option>').join(''); };
        fillDl(); if(!garudaLoaded) loadGaruda().then(fillDl);
        const gi=(id,set)=>{ const el=$(id,mv); if(el) el.oninput=e=>set(e.target.value); };
        gi('#gr-no',v=>grn.no=v); gi('#gr-date',v=>grn.date=v); gi('#gr-inv',v=>grn.invoice=v); gi('#gr-invdate',v=>grn.invDate=v);
        if($('#gr-invphoto',mv)) uploader($('#gr-invphoto',mv),grn.invPhoto,{mode:'support',single:true,label:'Take / attach invoice photo'});
        if($('#gr-ewayphoto',mv)) uploader($('#gr-ewayphoto',mv),grn.ewayPhoto,{mode:'support',single:true,label:'Take / attach e-way photo'});
        if($('#gr-upload',mv)) $('#gr-upload',mv).onclick=()=>{ const i=$('#fa-files input',mv); if(i) i.click(); };
        const note=$('#gr-note',mv);
        const paintLines=()=>{ const box=$('#fa-grn-lines',mv); if(!box) return;
          if(grnNoGar){ box.innerHTML=''; return; }
          if(grn.poLines.length){
            box.innerHTML='<div class="hint" style="margin-bottom:6px">Receive against the purchase order — enter how many came in now (max = still open).</div>'+
              grn.poLines.map((ln,i)=>'<div style="border:1px solid var(--line);border-radius:8px;padding:8px;margin-top:6px">'+
                '<div class="row" style="gap:8px;align-items:baseline;flex-wrap:wrap"><b style="flex:1;min-width:120px">'+esc(ln.item_name||ln.item_code)+'</b><span class="hint num">'+esc(ln.item_code)+'</span><span class="tag t-ok">open '+ln.remaining+' / '+ln.ordered+'</span></div>'+
                '<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px"><label style="margin:0;font-size:12px">Take now</label><input class="gl-take" data-i="'+i+'" type="number" min="0" max="'+ln.remaining+'" value="'+esc(ln.take||'')+'" style="width:100px"><span class="hint">QR: <b class="gl-qr" data-i="'+i+'">'+(Number(ln.take)||0)+'</b></span><div style="flex:1;min-width:150px" id="grp-'+i+'"></div></div></div>').join('');
            grn.poLines.forEach((ln,i)=>{ ln.photo=ln.photo||[]; const m=$('#grp-'+i,box); if(m) uploader(m,ln.photo,{mode:'support',single:true,label:'Material photo'}); });
            $$('.gl-take',box).forEach(el=>el.oninput=e=>{ const i=+e.target.dataset.i, max=grn.poLines[i].remaining; let n=Number(e.target.value)||0; if(n>max){n=max;e.target.value=max;} grn.poLines[i].take=e.target.value; const q=box.querySelector('.gl-qr[data-i="'+i+'"]'); if(q) q.textContent=n; });
          } else {
            box.innerHTML='<div class="hint" style="margin-bottom:6px">No PO lines found for this flow — enter the received items directly (from the CNG master).</div>'+
              grn.free.map((ln,i)=>'<div class="row" style="gap:8px;margin-top:6px;align-items:center;flex-wrap:wrap">'+
                '<input class="gf-code" data-i="'+i+'" list="cng-items-dl" placeholder="Item code" value="'+esc(ln.code)+'" style="flex:2;min-width:150px">'+
                '<input class="gf-acc" data-i="'+i+'" type="number" min="0" placeholder="Qty received" value="'+esc(ln.acc)+'" style="width:130px">'+
                '<input class="gf-rate" data-i="'+i+'" placeholder="Rate" value="'+esc(ln.rate)+'" style="width:90px">'+
                (grn.free.length>1?'<button class="btn ghost sm gf-del" data-i="'+i+'" style="color:var(--stop);padding:0 8px">×</button>':'')+'</div>').join('')+
              '<button class="btn sm" id="gf-add" style="margin-top:8px">+ Add a line</button>';
            $$('.gf-code',box).forEach(el=>el.oninput=e=>grn.free[+e.target.dataset.i].code=e.target.value.trim());
            $$('.gf-acc',box).forEach(el=>el.oninput=e=>grn.free[+e.target.dataset.i].acc=e.target.value);
            $$('.gf-rate',box).forEach(el=>el.oninput=e=>grn.free[+e.target.dataset.i].rate=e.target.value);
            $$('.gf-del',box).forEach(el=>el.onclick=()=>{ grn.free.splice(+el.dataset.i,1); paintLines(); });
            if($('#gf-add',box)) $('#gf-add',box).onclick=()=>{ grn.free.push({code:'',acc:'',rate:''}); paintLines(); };
          } };
        paintLines();
        rpc('cng_po_open',{p_request:f.id}).then(rows=>{ grn.poLines=(rows||[]).filter(r=>Number(r.remaining)>0).map(r=>({po_line_id:r.po_line_id,item_code:r.item_code,item_name:r.item_name,unit:r.unit,rate:r.rate,ordered:Number(r.ordered),received:Number(r.received),remaining:Number(r.remaining),take:'',photo:[]})); paintLines(); if(note&&!grn.poLines.length&&!grnNoGar) note.textContent='No open PO lines for this flow — enter items by hand below.'; }).catch(()=>{});
        grnFill=async(file)=>{ if(note) note.textContent='Reading the GRN…';
          try{ const r=await parseCngGRN(file);
            if(r.grn_no){ grn.no=r.grn_no; const el=$('#gr-no',mv); if(el) el.value=r.grn_no; }
            if(r.grn_date){ grn.date=r.grn_date; const el=$('#gr-date',mv); if(el) el.value=r.grn_date; }
            if(r.invoice_no){ grn.invoice=r.invoice_no; const el=$('#gr-inv',mv); if(el) el.value=r.invoice_no; }
            if(r.invoice_date){ grn.invDate=r.invoice_date; const el=$('#gr-invdate',mv); if(el) el.value=r.invoice_date; }
            let matched=0;
            if(grn.poLines.length){ (r.lines||[]).forEach(rl=>{ const pl=grn.poLines.find(p=>p.item_code===rl.code&&!p.take); if(pl){ pl.take=String(Math.min(rl.qty,pl.remaining)); matched++; } }); }
            else if(r.lines&&r.lines.length){ const ff=r.lines.filter(x=>resolveCngCode(x.code)).map(x=>({code:x.code,acc:String(x.qty),rate:''})); if(ff.length){ grn.free=ff; matched=ff.length; } }
            paintLines();
            if(note) note.textContent=(matched?matched+' line(s) read'+(grn.poLines.length?' and matched to the PO':'')+' — ':'GRN details read — ')+'check the quantities, then Continue.'; }
          catch(e){ if(note) note.textContent='Could not read that GRN automatically — enter the details by hand.'; } };
      }
      if(cngPO){
        const its=()=>DB.garudaItems||[];
        const dl=$('#cng-po-items-dl',mv), fillDl=()=>{ if(dl&&!dl.children.length) dl.innerHTML=its().map(i=>'<option value="'+esc(i.code)+'">'+esc(i.name)+'</option>').join(''); };
        fillDl(); if(!garudaLoaded) loadGaruda().then(fillDl);
        const noI=$('#po-no',mv); if(noI) noI.oninput=e=>po.no=e.target.value;
        const venI=$('#po-ven',mv); if(venI) venI.oninput=e=>po.vendor=e.target.value;
        const expI=$('#po-exp',mv); if(expI) expI.oninput=e=>po.expected=e.target.value;
        const resolve=v=>{ const t=String(v||'').trim().toUpperCase(); return its().find(x=>String(x.code).toUpperCase()===t)||null; };
        // v170: how many lines go to Garuda and how many stay in SETU — shown all the time, and confirmed before upload
        const poSplit=()=>{ const live=po.lines.filter(l=>(l.code||l.desc)&&Number(l.qty)>0); return {gar:live.filter(l=>resolve(l.code)),oth:live.filter(l=>!resolve(l.code))}; };
        const poSum=()=>{ const el=$('#po-sum',mv); if(!el||!poOther) return; const x=poSplit(); const c=$('#po-confirm',mv); if(c&&poOtherOk!==null){ c.innerHTML=''; poOtherOk=null; const g=$('#fa-go',mv); if(g) g.textContent='Continue'; }
          el.innerHTML=(x.gar.length+x.oth.length)?'<span style="color:var(--seal)">'+x.gar.length+' item'+(x.gar.length===1?' goes':'s go')+' to Garuda</span>'+(x.oth.length?' · <span style="color:var(--hold)">'+x.oth.length+(x.oth.length===1?' does':' do')+' not (not in the Garuda master)</span>':''):''; };
        const paintPO=()=>{ const box=$('#po-lines',mv); if(!box) return;
          box.innerHTML=po.lines.map((ln,i)=>garPoLineHtml('po',ln,' data-i="'+i+'"','cng-po-items-dl',false,po.lines.length>1,poOther)).join('');
          $$('.po-code',box).forEach(el=>el.oninput=e=>{ const i=+e.target.dataset.i, r=resolve(e.target.value); po.lines[i].code=e.target.value.trim(); po.lines[i].name=r?r.name:''; const nm=box.querySelector('.po-name[data-i="'+i+'"]'); if(nm){ if(poOther) nm.innerHTML=r?esc(r.name)+' <span class="tag t-ok" style="font-size:10px">Garuda</span>':garOtherNote(po.lines[i]); else nm.textContent=r?r.name:'—'; } poSum(); });
          $$('.po-pick',box).forEach(b=>b.onclick=()=>{ const ln=po.lines[+b.dataset.i]; ln.code=b.dataset.code; const r=resolve(ln.code); ln.name=r?r.name:''; ln.hint=null; paintPO(); });
          $$('.po-qty',box).forEach(el=>el.oninput=e=>{ po.lines[+e.target.dataset.i].qty=e.target.value; poSum(); });
          $$('.po-unit',box).forEach(el=>el.onchange=el.oninput=e=>po.lines[+e.target.dataset.i].unit=e.target.value);
          $$('.po-rate',box).forEach(el=>el.oninput=e=>po.lines[+e.target.dataset.i].rate=e.target.value);
          $$('.po-del',box).forEach(el=>el.onclick=()=>{ po.lines.splice(+el.dataset.i,1); paintPO(); }); poSum(); };
        paintPO(); if(poOther&&!garudaLoaded) loadGaruda().then(()=>{ if($('#po-lines',mv)) paintPO(); });
        if($('#po-add',mv)) $('#po-add',mv).onclick=()=>{ po.lines.push({code:'',name:'',desc:'',qty:'',unit:'NOS',rate:''}); paintPO(); };
        if($('#po-upload',mv)) $('#po-upload',mv).onclick=()=>{ const i=$('#fa-files input',mv); if(i) i.click(); };
        poFill=async(file)=>{ const note=$('#po-note',mv); if(note) note.textContent='Reading the PO…';
          try{ const r=await parseCngPO(file);
            if(r.po_no){ po.no=r.po_no; if(noI) noI.value=r.po_no; }
            if(r.vendor){ po.vendor=r.vendor; if(venI) venI.value=r.vendor; }
            if(r.lines&&r.lines.length){ po.lines=r.lines.map(garPoLineFrom); paintPO(); }
            if(note) note.textContent=(r.lines&&r.lines.length?r.lines.length+' line(s) read — ':'Fields read — ')+(poOther?'check which items go to Garuda, then Continue.':'check each item is picked from the CNG master, then Continue.')+(r.site?' (PO site '+esc(r.site)+')':''); }
          catch(e){ if(note) note.textContent='Could not read that PDF automatically — enter the PO lines by hand.'; } };
      }
      $('#fa-go',mv).onclick=()=>{
        const err=$('#fa-err',mv); err.textContent='';
        const primary=filesPayload(local.files), supp=filesPayload(local.support);
        let files=primary.concat(supp), data=null;
        if((s.needsFile||poMulti) && !primary.length && s.action!=='payment') return err.textContent=poMulti?'Upload the PO / WO document.':'Upload the document first.';
        if(s.needsDatetime){ dt=$('#fa-dt',mv).value; if(!dt) return err.textContent='Select the date & time.'; }
        if(s.action==='data'){ let miss=false; s.fieldsSpec.forEach((lbl,i)=>{const val=$('[data-df="'+i+'"]',mv).value.trim(); if(!val)miss=true; dataFields[lbl]=val;}); if(miss) return err.textContent='Fill all the fields.'; data=dataFields; }
        if(paNew){ data={};
          if(paNo===1){ const ty=$('#pa-type',mv).value, tm=$('#pa-terms',mv).value, n=parseInt($('#pa-count',mv).value,10);
            if(!ty) return err.textContent='Choose the Payment Advice type: Single or Multiple.'; if(!tm) return err.textContent='Choose the payment terms: Advance or Credit.';
            if(ty==='multiple'&&!(n>=2&&n<=20)) return err.textContent='Enter how many Payment Advices there will be in total (2 to 20).';
            data={pa_type:ty,pa_terms:tm}; if(ty==='multiple') data.pa_count=n; }
          if(!primary.length) return err.textContent='Upload the advice document.';
        } else if(s.action==='payment'){ data={mode:payMode};
          if(payMode==='partial'){ const adv=[]; advices.forEach((a,i)=>{ if(a.pct&&a._list&&a._list.length){ adv.push({pct:Number(a.pct),name:a._list[0].name,path:a._list[0].path}); files=files.concat(filesPayload(a._list)); } });
            if(!adv.length) return err.textContent='Add at least one advice with a % and PDF.'; data.advices=adv; }
          else if(!primary.length) return err.textContent='Upload the advice document.';
        }
        const remark=$('#fa-rem',mv).value.trim();
        let siteTags=null;
        if(siteStep){ const r=siteTagItems(local.files,flowAct._siteMeta||{}); if(r.err) return err.textContent=r.err; siteTags=r.items; }
        let grnLots=null;
        if(cngGrn&&!grnNoGar){ const pth=list=>list&&list[0]?list[0].path:''; const inv=pth(grn.invPhoto), eway=pth(grn.ewayPhoto);
          if(grn.poLines.length){
            grnLots=grn.poLines.filter(l=>Number(l.take)>0).map(l=>({po_line_id:l.po_line_id,item_code:l.item_code,order_qty:0,delivered_qty:Number(l.take),accepted_qty:Number(l.take),rate:l.rate||'',grn_no:grn.no||'',grn_date:grn.date||'',invoice_no:grn.invoice||'',invoice_date:grn.invDate||'',material_photo:pth(l.photo),invoice_photo:inv,eway_photo:eway,po_no:''}));
          } else {
            const master=DB.garudaItems||[];
            const bad=master.length?grn.free.find(l=>l.code&&!master.some(x=>x.code===String(l.code).trim().toUpperCase())):null;
            if(bad) return err.textContent='"'+bad.code+'" is not in the CNG item master.';
            grnLots=grn.free.filter(l=>l.code&&Number(l.acc)>0).map(l=>({item_code:String(l.code).trim().toUpperCase(),order_qty:Number(l.acc)||0,delivered_qty:Number(l.acc)||0,accepted_qty:Number(l.acc)||0,rate:l.rate||'',grn_no:grn.no||'',grn_date:grn.date||'',invoice_no:grn.invoice||'',invoice_date:grn.invDate||'',invoice_photo:inv,eway_photo:eway}));
          }
          if(!grnLots.length) return err.textContent='Enter at least one item with a quantity received now.'; }
        let poData=null;
        if(cngPO&&poOther){
          // v170 (142): every item of the PO is kept; the ones in the Garuda master go to Garuda, the rest stay in SETU
          const master=DB.garudaItems||[]; if(!master.length){ loadGaruda(); return err.textContent='The Garuda item list is still loading. Wait a moment and press Continue again.'; }
          const find=v=>{ const t=String(v||'').trim().toUpperCase(); return master.find(x=>String(x.code).toUpperCase()===t)||null; };
          const live=po.lines.filter(l=>(l.code||l.desc)&&Number(l.qty)>0);
          const noQty=po.lines.find(l=>(l.code||l.desc)&&!(Number(l.qty)>0)); if(noQty) return err.textContent='Enter the order quantity for "'+(noQty.desc||noQty.code)+'", or remove that line.';
          if(!live.length) return err.textContent='Add at least one item with an order quantity.';
          if(!po.no.trim()) return err.textContent='Enter the PO number.';
          const lines=live.map(l=>{ const r=find(l.code), cm=String(l.desc||'').match(/\(([A-Z]\d{4,})\)/i), typed=String(l.code||'').trim();
            return r?{item_code:r.code,item_name:r.name,unit:l.unit||'NOS',order_qty:Number(l.qty)||0,rate:l.rate||''}
              :{item_code:/^[A-Za-z]\d{4,}$/.test(typed)?typed.toUpperCase():(cm?cm[1].toUpperCase():''),item_name:String(l.desc||typed).trim().slice(0,200),unit:l.unit||'NOS',order_qty:Number(l.qty)||0,rate:l.rate||'',other:true}; });
          const oth=lines.filter(x=>x.other), sig=JSON.stringify(lines);
          if(oth.length&&poOtherOk!==sig){ poOtherOk=sig; const c=$('#po-confirm',mv);
            if(c) c.innerHTML='<div class="banner hold" style="margin-top:10px"><div style="min-width:0"><b>'+(lines.length-oth.length)+' item'+(lines.length-oth.length===1?' goes':'s go')+' to Garuda, '+oth.length+(oth.length===1?' does':' do')+' not.</b>'+
              '<div class="hint" style="color:var(--hold);margin-top:4px">These are not in the Garuda master. They stay on this PO in SETU and get no stickers or stock:</div>'+
              '<ul style="margin:6px 0 0 18px;padding:0">'+oth.map(x=>'<li>'+esc(x.item_name||x.item_code)+' <span class="hint">× '+esc(String(x.order_qty))+'</span></li>').join('')+'</ul>'+
              '<div class="hint" style="margin-top:6px">If one of them should go to Garuda, pick it from the master above. If this is right, press <b>Yes, upload</b>.</div></div></div>';
            $('#fa-go',mv).textContent='Yes, upload'; return; }
          lines.forEach(x=>{ delete x.other; });
          poData={po:{po_no:po.no.trim(),vendor:(po.vendor||'').trim(),po_date:'',expected_date:po.expected||'',site:''},lines:lines}; }
        else if(cngPO){ const lines=po.lines.filter(l=>l.code&&Number(l.qty)>0).map(l=>({item_code:String(l.code).trim().toUpperCase(),item_name:l.name||'',unit:l.unit||'NOS',order_qty:Number(l.qty)||0,rate:l.rate||''}));
          const master=DB.garudaItems||[];
          const bad=master.length?po.lines.find(l=>l.code&&!master.some(x=>x.code===String(l.code).trim().toUpperCase())):null;
          if(bad) return err.textContent='"'+bad.code+'" is not in the CNG item master — pick an item from the list.';
          if(!lines.length) return err.textContent='Add at least one item (from the CNG master) with an order quantity.';
          if(!po.no.trim()) return err.textContent='Enter the PO number.';
          poData={po:{po_no:po.no.trim(),vendor:(po.vendor||'').trim(),po_date:'',expected_date:po.expected||'',site:''},lines:lines}; }
        if(poMulti){ cl(); flowPinThen(async()=>{ busy(true);
            try{ const id=await rpc('cng_po_add',{p_indent:f.id,p_po:poData.po,p_lines:poData.lines,p_pin:flowCall._pin,p_files:files});
              delete cngKids[f.id]; if(id) delete cngItems[id]; await load(['flows','notif']); busy(false); toast('PO / WO '+poData.po.po_no+' added. It has gone for its approvals.','ok'); render(); }
            catch(e){ busy(false); fail(e); } }); return; }
        cl(); flowPinThen(async()=>{
          // save each photo's station + date first; the database attaches them as the step records the files
          if(siteTags&&siteTags.length){ try{ await rpc('flow_photo_tags',{p_items:siteTags}); }catch(e){ fail(e); return; } }
          if(grnLots){ try{ await rpc('cng_save_lots',{p_request:f.id,p_lots:grnLots}); }catch(e){ fail(e); return; } }
          if(poData){ try{ await rpc('cng_save_po',{p_request:f.id,p_po:poData.po,p_lines:poData.lines}); delete cngItems[f.id]; }catch(e){ fail(e); return; } }
          flowCall(stepId,kind||'act',remark,files.length?files:null,dt?new Date(dt).toISOString():null,data,cngGrn?(grnNoGar?'GRN signed.':'GRN lines saved.'):cngPO?(poOther?'PO saved.':'PO saved to Garuda.'):(kind==='approve_cmd'?'Approved as CMD — the CMD desk is cleared.':'Signed.')); });
      };
    }});
}

/* ============================================================
   Boot
   ============================================================ */
window.addEventListener('offline',()=>{if(!$('#off')){const d=document.createElement('div');d.id='off';d.className='offline';d.textContent='You are offline — changes cannot be saved until the connection is back.';document.body.appendChild(d)}});
window.addEventListener('online',()=>{const d=$('#off');if(d)d.remove();if(ME) catchUp();});
/* When the app returns to the foreground: apply anything that arrived while it was
   in the background. It no longer re-downloads everything on every app switch (that
   was a big share of the data transfer) — only if the live connection dropped (the
   subscribe() handler catches that) or the app was away for more than 10 minutes.
   Keeps the requester's view in step with the gateman/HR after they sign. */
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='hidden'){ hiddenAt=Date.now(); return; }
  if(!ME) return;
  const away=hiddenAt?Date.now()-hiddenAt:0; hiddenAt=0;
  if(away>60*60000) pendingParts.add('people');
  if(away>10*60000&&navigator.onLine){ catchUp(); return; }
  if(pendingParts.size&&navigator.onLine){ clearTimeout(reloadT); reloadT=setTimeout(flushReload,300); }
  else if(renderSoon._due){ renderSoon._due=false; renderSoon(); }
});
if('serviceWorker' in navigator&&location.protocol==='https:') navigator.serviceWorker.register('sw.js').catch(()=>{});
document.title=CONFIG.APP_NAME||'SETU';
{ const cr=document.querySelector('.side-foot .credit'); if(cr) cr.insertAdjacentHTML('beforeend',' · <span style="opacity:.7">'+APP_VER+'</span>'); }

/* ============================================================
   v126 — Amendment (98) · Requisition + fixed hierarchies (99)
   ============================================================ */
/* a small "pick a person" box: type a name / employee ID / department, tap a result */
function personPicker(mount,opts){
  opts=opts||{};
  mount.innerHTML='<div class="finder"><input type="text" class="pp-in" placeholder="'+esc(opts.placeholder||'Type a name, employee ID or department')+'" autocomplete="off"><div class="pp-res"></div></div>';
  const inp=$('.pp-in',mount), res=$('.pp-res',mount);
  inp.oninput=()=>{ const q=inp.value.trim().toLowerCase(); if(!q){res.innerHTML='';return}
    const ex=(opts.exclude?opts.exclude():[]);
    const hits=DB.users.filter(u=>u.active&&ex.indexOf(u.id)<0&&(u.name+' '+(u.empId||'')+' '+(u.email||'')+' '+(u.dept||'')+' '+(u.role||'')).toLowerCase().includes(q)).slice(0,7);
    res.innerHTML='<div class="results">'+(hits.length?hits.map(u=>'<button type="button" data-u="'+u.id+'"><div class="av sm">'+inits(u.name)+'</div><div style="min-width:0"><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.role||'')+(u.dept?' · '+esc(u.dept):'')+(u.empId?' · '+esc(u.empId):'')+'</div></div></button>').join('')
      :'<div style="padding:10px 12px" class="hint">Nobody matches.</div>')+'</div>';
    $$('button[data-u]',res).forEach(b=>b.onclick=()=>{ inp.value=''; res.innerHTML=''; opts.onPick&&opts.onPick(b.dataset.u); });
  };
  return inp;
}
/* an ordered approver list with remove / move-up */
function chainChips(ids,editable){
  if(!ids.length) return '<p class="hint" style="margin:6px 0 0">No approvers yet.</p>';
  return ids.map((id,i)=>{ const u=user(id);
    return '<div class="filerow" style="gap:8px"><span class="tag t-prog">'+(i+1)+'</span><div style="flex:1;min-width:0"><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.role||'')+(u.dept?' · '+esc(u.dept):'')+'</div></div>'+
      (editable?(i>0?'<button type="button" class="btn ghost sm" data-up="'+i+'" title="Move up">↑</button>':'')+'<button type="button" class="btn ghost sm" data-rm="'+i+'" style="color:var(--stop)">Remove</button>':'')+'</div>'; }).join('');
}
function wireChainChips(scope,ids,repaint){
  $$('[data-rm]',scope).forEach(b=>b.onclick=()=>{ ids.splice(+b.dataset.rm,1); repaint(); });
  $$('[data-up]',scope).forEach(b=>b.onclick=()=>{ const i=+b.dataset.up; const t=ids[i-1]; ids[i-1]=ids[i]; ids[i]=t; repaint(); });
}

/* ---------------- Amendment ---------------- */
const amendFileBtns=(am,which)=>{ const L=(which==='old'?am.oldFiles:am.newFiles)||[];
  return L.length?L.map((x,i)=>'<button class="btn sm" data-amf="'+am.id+'|'+which+'|'+i+'" title="'+esc(x.name||'')+'">'+(which==='old'?'📄 ':'📝 ')+esc(x.name||'file')+'</button>').join(' '):'<span class="hint">—</span>'; };
function amendBannerHTML(am){
  if(!am||!am.id) return '<div class="banner hold" style="margin-bottom:12px"><div><b>Frozen for an amendment.</b></div></div>';
  const t=user(am.targetId), a=user(am.askedBy);
  return '<div class="banner hold" style="margin-bottom:12px"><div><b>Frozen for an amendment — with '+esc(t.name)+'.</b>'+
    '<div class="hint" style="color:var(--hold)">'+esc(a.name)+' asked at <b>'+esc(am.stepLabel||'the current step')+'</b> on '+esc(fmtDT(am.askedAt))+': “'+esc(am.reason)+'”. Nobody can sign until the amended PDF is uploaded; then every signature restarts from the first approver.</div></div></div>';
}
function amendPanelHTML(am){
  const t=user(am.targetId), a=user(am.askedBy), mineT=am.targetId===ME.id||ME.owner, canCancel=am.askedBy===ME.id||ME.admin||ME.owner;
  return '<div class="card pad" style="border-color:var(--hold)"><h3>'+(am.targetId===ME.id?'Amendment asked of you':'Frozen for an amendment')+'</h3>'+
    '<p class="hint" style="margin-top:6px">'+esc(a.name)+' asked <b>'+esc(t.name)+'</b> at <b>'+esc(am.stepLabel||'the current step')+'</b>:</p>'+
    '<div class="banner hold" style="margin-top:8px"><div>'+esc(am.reason)+'</div></div>'+
    '<div class="hint" style="margin-top:10px">Document as it stands: '+amendFileBtns(am,'old')+'</div>'+
    (mineT?'<button class="btn primary" data-amup="'+am.id+'" style="margin-top:12px;width:100%">⬆ Upload the amended PDF</button>':'<p class="hint" style="margin-top:10px">Waiting for '+esc(t.name)+' to upload the amended PDF.</p>')+
    (canCancel?'<button class="btn ghost sm" data-amcancel="'+am.id+'" style="margin-top:10px;color:var(--stop)">Cancel this amendment</button>':'')+
    '<p class="hint" style="margin-top:12px">When the amended PDF is uploaded, the old and the new PDF both stay on this file and every signature restarts from the first approver.</p></div>';
}
function amendHistoryHTML(list){
  if(!list||!list.length) return '';
  return '<div class="card pad" style="margin-bottom:12px;margin-top:16px"><h3>Amendments</h3>'+list.slice().sort((x,y)=>x.askedAt-y.askedAt).map((am,i)=>{
    const st=am.status==='done'?'<span class="tag t-ok">Amended</span>':am.status==='open'?'<span class="tag t-hold">Waiting for the amended PDF</span>':'<span class="tag t-wait">Cancelled</span>';
    return '<div style="padding:10px 0;border-top:'+(i?'1px solid var(--line)':'0')+'"><div class="row" style="gap:8px;flex-wrap:wrap"><b>Amendment '+(i+1)+'</b>'+st+'</div>'+
      '<div class="hint" style="margin-top:4px">'+esc(user(am.askedBy).name)+' asked '+esc(user(am.targetId).name)+' at '+esc(am.stepLabel||'—')+' · '+esc(fmtDT(am.askedAt))+'</div>'+
      '<div class="said" style="margin-top:6px">'+esc(am.reason)+'</div>'+
      '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px;align-items:center"><span class="hint" style="min-width:74px">Original</span>'+amendFileBtns(am,'old')+'</div>'+
      (am.status==='done'?'<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px;align-items:center"><span class="hint" style="min-width:74px">Amended</span>'+amendFileBtns(am,'new')+'</div>'+
        '<div class="hint" style="margin-top:4px">Uploaded by '+esc(user(am.doneBy).name)+' · '+esc(fmtDT(am.doneAt))+(am.note?' · “'+esc(am.note)+'”':'')+' — approvals restarted</div>':'')+
      (am.status==='cancelled'?'<div class="hint" style="margin-top:4px">Cancelled by '+esc(user(am.doneBy).name)+' · '+esc(fmtDT(am.doneAt))+(am.note?' · “'+esc(am.note)+'”':'')+'</div>':'')+
      '</div>'; }).join('')+'</div>';
}
function wireAmend(v,engine,id){
  $$('[data-amf]',v).forEach(b=>b.onclick=()=>{ const [aid,which,i]=b.dataset.amf.split('|'); const am=(DB.amends||[]).find(m=>m.id===aid); if(!am) return;
    const x=(which==='old'?am.oldFiles:am.newFiles)[+i]; if(!x) return;
    openViewer({id:'am-'+aid+'-'+which+'-'+i,name:x.name||'file',path:x.path,size:Number(x.size)||0,_tbl:'amend',reqId:id}); });
  $$('[data-amup]',v).forEach(b=>b.onclick=()=>{ const am=(DB.amends||[]).find(m=>m.id===b.dataset.amup); if(am) amendUploadDialog(am); });
  $$('[data-amcancel]',v).forEach(b=>b.onclick=()=>{ const am=(DB.amends||[]).find(m=>m.id===b.dataset.amcancel); if(am) amendCancelDialog(am); });
}
async function amendRefresh(engine,id){
  if(engine==='flow') await load(['flows','notif'],[id]); else await load(['legacy','notif'],null,[id]);   // load() fetches the amendments once
}
function amendAskDialog(engine,reqId,stepId){
  let target=null;
  const raiser=engine==='flow'?((DB.flows.find(f=>f.id===reqId)||{}).requesterId):((DB.requests.find(r=>r.id===reqId)||{}).requesterId);
  modal({title:'Ask for an amendment',
    body:'<p class="hint" style="margin-top:0">Tag the person who should correct the document. The file <b>freezes here</b> — nobody can sign it — until they upload the amended PDF. Then <b>every signature restarts</b> from the first approver, and the old and the amended PDF both stay on the file.</p>'+
      '<label style="margin-top:12px">Who should make the amendment</label><div id="am-picked" style="margin-top:4px"></div><div id="am-pick" style="margin-top:6px"></div>'+
      (raiser&&raiser!==ME.id?'<button type="button" class="btn ghost sm" id="am-raiser" style="margin-top:6px">Tag the raiser — '+esc(user(raiser).name)+'</button>':'')+
      '<div style="margin-top:12px"><label for="am-why">What needs to be amended</label><textarea id="am-why" placeholder="e.g. Rate on line 2 should be 610, not 650"></textarea></div>'+
      '<div id="am-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="am-go">Ask for amendment</button>',
    onOpen:(mv,cl)=>{
      const paint=()=>{ $('#am-picked',mv).innerHTML=target?'<div class="filerow"><div class="av sm">'+inits(user(target).name)+'</div><div style="flex:1"><b>'+esc(user(target).name)+'</b><div class="hint">'+esc(user(target).role||'')+'</div></div><button type="button" class="btn ghost sm" id="am-clear">Change</button></div>':'';
        $('#am-pick',mv).style.display=target?'none':''; if($('#am-clear',mv)) $('#am-clear',mv).onclick=()=>{target=null;paint();}; };
      personPicker($('#am-pick',mv),{onPick:id=>{target=id;paint();}}); paint();
      if($('#am-raiser',mv)) $('#am-raiser',mv).onclick=()=>{target=raiser;paint();};
      $('#am-go',mv).onclick=()=>{ const why=$('#am-why',mv).value.trim();
        if(!target) return $('#am-err',mv).textContent='Tag the person who should amend it.';
        if(why.length<3) return $('#am-err',mv).textContent='Say what needs to be amended.';
        cl(); setTimeout(()=>confirmPin('ask '+user(target).name+' for an amendment',async pin=>{
          if(engine==='flow') await rpc('flow_amend_ask',{p_step:stepId,p_target:target,p_reason:why,p_pin:pin});
          else await rpc('legacy_amend_ask',{p_request:reqId,p_target:target,p_reason:why,p_pin:pin});
          await amendRefresh(engine,reqId); toast('Frozen — sent to '+user(target).name+' for the amendment.','ok'); render();
        }),0); };
    }});
}
function amendUploadDialog(am){
  const files=[];
  modal({title:'Upload the amended PDF',
    body:'<p class="hint" style="margin-top:0">'+esc(user(am.askedBy).name)+' asked: <b>'+esc(am.reason)+'</b></p><div id="au-files" style="margin-top:10px"></div>'+
      '<div style="margin-top:12px"><label for="au-note">Note <span class="hint" style="font-weight:400">optional</span></label><textarea id="au-note" placeholder="What you changed"></textarea></div>'+
      '<p class="hint" style="margin-top:10px">The original stays on the file next to this one. Every signature restarts from the first approver.</p>'+
      '<div id="au-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="au-go">Upload and restart approvals</button>',
    onOpen:(mv,cl)=>{
      uploader($('#au-files',mv),files,{label:'Attach the amended PDF (Excel or Word also accepted)'});
      $('#au-go',mv).onclick=async()=>{ if(!files.length) return $('#au-err',mv).textContent='Attach the amended PDF.';
        $('#au-go',mv).disabled=true;
        try{ await rpc('amend_submit',{p_amend:am.id,p_files:filesPayload(files),p_note:$('#au-note',mv).value.trim()});
          cl(); await amendRefresh(am.engine,am.requestId); toast('Amended PDF uploaded — approvals restart from the first approver.','ok'); render(); }
        catch(e){ $('#au-go',mv).disabled=false; $('#au-err',mv).textContent=(e&&e.message||'Could not upload.').replace(/^.*?: /,''); } };
    }});
}
function amendCancelDialog(am){
  modal({title:'Cancel this amendment?',
    body:'<p style="margin-top:0">The file unfreezes and stays where it was (<b>'+esc(am.stepLabel||'the current step')+'</b>). No signature is undone.</p><div style="margin-top:10px"><label for="ac-why">Reason <span class="hint" style="font-weight:400">optional</span></label><textarea id="ac-why"></textarea></div><div id="ac-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Keep it</button><button class="btn bad" id="ac-go">Cancel the amendment</button>',
    onOpen:(mv,cl)=>{ $('#ac-go',mv).onclick=async()=>{ $('#ac-go',mv).disabled=true;
      try{ await rpc('amend_cancel',{p_amend:am.id,p_reason:$('#ac-why',mv).value.trim()}); cl(); await amendRefresh(am.engine,am.requestId); toast('Amendment cancelled — the file moves again.','ok'); render(); }
      catch(e){ $('#ac-go',mv).disabled=false; $('#ac-err',mv).textContent=(e&&e.message||'Could not cancel.').replace(/^.*?: /,''); } }; }});
}
/* "Needs my input": amendments asked of me */
function amendMineSection(){
  const L=myAmends(); if(!L.length) return '';
  return '<div class="card" style="margin-top:16px;margin-bottom:16px;border-color:var(--hold)"><div class="row" style="padding:14px 18px;border-bottom:1px solid var(--line)"><h3>Amendments asked of you</h3><span class="tag t-hold" style="margin-left:auto">'+L.length+'</span></div><table class="cards"><tbody>'+
    L.map(am=>'<tr data-amgo="'+am.engine+'|'+am.requestId+'" style="cursor:pointer"><td><b>'+esc(am.ref)+'</b><div class="hint">'+esc(user(am.askedBy).name)+' · '+esc(am.stepLabel||'')+'</div><div class="hint">“'+esc(am.reason)+'”</div></td><td class="meta"><span class="tag t-hold">Upload the amended PDF</span></td></tr>').join('')+
    '</tbody></table></div>';
}
function wireAmendRows(v){
  $$('[data-amgo]',v).forEach(tr=>tr.onclick=()=>{ const [e,id]=tr.dataset.amgo.split('|'); go(e==='flow'?{name:'flowdetail',id}:{name:'detail',id}); });
}

/* ---------------- Requisition ---------------- */
let reqDraft=null;
const reqNewDraft=()=>({work:'',amount:'',purpose:'',chain:[],files:[],acctUsers:[],unit:'',priority:'',division:'',payee:'',pcode:'',pdes:'',hod:null});
// v159 (129): the new requisition route (every department except HO)
const REQ_ALDS_ACCT={'Retail':'Pritam Warade, Akash Meshram','Project':'Narendra Meshram, Shilpa Shelare, Akshay Ingole','O&M':'Narendra Meshram, Shilpa Shelare, Akshay Ingole'};
const reqV2=r=>!!(r&&r.type==='requisition'&&r.f&&r.f.route==='v2');
const reqStepKind=r=>(r&&r.chain[r.current]&&r.chain[r.current].kind)||'';
const reqChainPick={};   // approvers being chosen at the raiser's step, kept across redraws
const reqIsBoss=()=>!!(ME&&/^daksh\s+sanjay\s+pipada$/i.test(String(ME.name||'').trim().replace(/\s+/g,' ')));
const myFixed=()=>(DB.reqHier||[]).filter(h=>h.userId===ME.id);
const fixedFor=w=>{ const k=String(w||'').trim().toLowerCase(); return k?myFixed().find(h=>h.work.toLowerCase()===k)||null:null; };
/* rupees in words, Indian style: 1,25,000.50 → "Rupees One Lakh Twenty Five Thousand and Fifty Paise Only" */
function numToWordsIN(n){
  n=Number(n); if(!isFinite(n)||n<=0) return '';
  const ones=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const tens=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  const two=x=>x<20?ones[x]:tens[Math.floor(x/10)]+(x%10?' '+ones[x%10]:'');
  const three=x=>(x>=100?ones[Math.floor(x/100)]+' Hundred'+(x%100?' '+two(x%100):''):two(x));
  let r=Math.floor(n), p=Math.round((n-r)*100); if(p===100){ r+=1; p=0; }
  const parts=[]; const cr=Math.floor(r/1e7); r%=1e7; const la=Math.floor(r/1e5); r%=1e5; const th=Math.floor(r/1e3); r%=1e3;
  if(cr) parts.push((cr>=1000?numToWordsIN(cr).replace(/^Rupees |\sOnly$/g,''):three(cr))+' Crore');
  if(la) parts.push(two(la)+' Lakh'); if(th) parts.push(two(th)+' Thousand'); if(r) parts.push(three(r));
  let w='Rupees '+(parts.join(' ')||'Zero'); if(p) w+=' and '+two(p)+' Paise'; return w+' Only';
}
const reqApproverRows=r=>r.chain.map(s=>{ const u=user(s.userId), signed=s.status==='approved'||s.status==='conditional';
  return {name:u.name,role:u.role||'',date:signed?fmtDT(s.actedAt):'',state:signed?(s.status==='conditional'?'Approved with a condition':'Approved'):s.status==='rejected'?'Rejected':s.status==='pending'?'With them now':s.status==='info'?'Asked for more':'Waiting'}; });
function reqFactsHTML(r){
  const f=r.f, ap=f.approval||null, raiser=user(r.requesterId);
  const row=(k,v)=>'<dt>'+esc(k)+'</dt><dd>'+v+'</dd>';
  return '<div class="card pad" style="margin-bottom:16px"><div class="row" style="gap:8px;align-items:center"><h3 style="margin:0">Requisition Slip</h3><span style="margin-left:auto">'+tagFor(r)+'</span></div>'+
    (r.amendId?'<div style="margin-top:6px"><span class="tag t-hold">Frozen for an amendment</span></div>':'')+
    '<dl class="kv" style="margin-top:12px">'+row('Reference','<span class="num">'+esc(r.ref)+'</span>')+row('Name',esc(f.name||raiser.name))+row('Designation',esc(f.designation||raiser.role||'—'))+
      row('Rupees','<b class="num">'+esc(money(f.amount))+'</b>')+row('In words',esc(numToWordsIN(f.amount)||'—'))+(f.work?row('Type of work',esc(f.work)):'')+
      (reqV2(r)?row('Payee',esc(f.payee_name||'—'))+row('Payee ERP code','<span class="num">'+esc(f.payee_code||'—')+'</span>')+row('Payee designation',esc(f.payee_designation||'—'))+row('Department',esc((f.department||'—')+(f.division?' · '+f.division:'')))+row('HOD',esc(f.hod?user(f.hod).name:'—')):'')+
      row('Sign',esc(f.name||raiser.name)+' <span class="hint">· signed on raising</span>')+row('Date',esc(fmtDT(r.createdAt)))+'</dl>'+
    '<div class="sep"></div><div class="hint" style="margin-bottom:5px">Purpose</div><div style="white-space:pre-wrap">'+esc(f.purpose||f.title||'—')+'</div>'+
    '<div class="sep"></div><h3 style="font-size:15px">Approval</h3><dl class="kv" style="margin-top:8px">'+
      (reqV2(r)?row('Ledger balance',f.ledger?'<b class="num">'+esc(money(f.ledger.balance))+' — '+(f.ledger.drcr==='dr'?'Debit':'Credit')+'</b><div class="hint">'+esc(f.ledger.by_name||'')+(f.ledger.at?' · '+esc(fmtDT(ts(f.ledger.at))):'')+'</div>':'<span class="hint">At the first Accounts approval</span>')+
        row('Payment',ap?'<b>Done</b> — UTR attached<div class="hint">'+esc(ap.by_name||'')+(ap.at?' · '+esc(fmtDT(ts(ap.at))):'')+'</div>':(f.acct_hold?'<span style="color:var(--hold)">On hold — '+esc(f.acct_hold.reason||'')+'</span>':'<span class="hint">'+(r.acctPending?'With Accounts':'After all approvals')+'</span>'))+
        (ap&&ap.files&&ap.files.length?row('Payment UTR',ap.files.map((x,i)=>'<button class="btn sm" data-apf="'+i+'" style="margin:0 6px 4px 0">📎 '+esc(x.name)+'</button>').join('')):''):
      row('Approved for amount',ap?'<b class="num">'+esc(money(ap.amount))+'</b><div class="hint">'+esc(numToWordsIN(ap.amount))+'</div>':'<span class="hint">'+(r.acctPending?'With Accounts':'After all approvals')+'</span>')+
      row('Disbursement',ap?esc(ap.method==='cheque'?'Cheque':'Cash'):'<span class="hint">Cash / Cheque</span>')+
      row(ap&&ap.method==='cheque'?'Cheque No.':'Voucher / Cheque No.',ap?'<span class="num">'+esc(ap.ref)+'</span>':'<span class="hint">—</span>')+
      (ap?row('By accounts',esc(ap.by_name||'')+(ap.at?' · '+esc(fmtDT(ap.at)):'')):'')+
      (ap&&ap.files&&ap.files.length?row('Payment proof',ap.files.map((x,i)=>'<button class="btn sm" data-apf="'+i+'" style="margin:0 6px 4px 0">📎 '+esc(x.name)+'</button>').join('')):''))+'</dl>'+
    '<table class="cards" style="margin-top:10px"><thead><tr><th>Approving authority</th><th>Designation</th><th>Date</th></tr></thead><tbody>'+
      reqApproverRows(r).map(x=>'<tr><td><b>'+esc(x.name)+'</b><div class="hint">'+esc(x.state)+'</div></td><td class="meta">'+esc(x.role||'—')+'</td><td class="meta">'+esc(x.date||'—')+'</td></tr>').join('')+'</tbody></table>'+
    (r.chainLocked&&!reqV2(r)?'<div class="hint" style="margin-top:8px">🔒 Approvers fixed by the super admin</div>':'')+
    (reqV2(r)?'<div class="hint" style="margin-top:8px">Route: HOD → Accounts → approvers chosen by the raiser → '+(r.f.department==='ALDS'?'Jai Singhal → ':'')+'Nishant Bhandari → Accounts ('+esc(acctNames(r))+').</div>':reqManageHTML(r))+
    '<button class="btn sm" id="d-slip" style="width:100%;margin-top:12px">🖨 Print / Download slip</button>'+
    (ME.owner?'<div class="sep"></div><button class="btn ghost sm" id="d-purge" style="color:var(--stop);padding:0">Delete this request (owner only)</button>':'')+'</div>';
}
/* the Accounts step panel (100) */
function reqAcctPanelHTML(r){
  if(reqV2(r)){ const hold=r.f.acct_hold, lg=r.f.ledger;
    if(!CAN_ACCT(r)) return '<div class="card pad" id="ra2-info"><h3>With Accounts — '+esc(acctNames(r))+'</h3><p class="hint" style="margin-top:6px">Every approver has signed. Accounts pays, attaches the payment UTR image and approves; then it is complete.</p>'+(hold?'<div class="banner hold" style="margin-top:10px"><div><b>On hold</b> — '+esc(hold.reason||'')+'<div class="hint">'+esc(hold.by_name||'')+(hold.at?' · '+esc(fmtDT(ts(hold.at))):'')+'</div></div></div>':'')+'</div>';
    return '<div class="card pad" style="border-color:var(--indigo)" id="ra2-panel"><h3>Accounts — second approval</h3><p class="hint" style="margin-top:5px">Requested '+esc(money(r.f.amount))+' for '+esc(r.f.payee_name||'')+(r.f.payee_code?' ('+esc(r.f.payee_code)+')':'')+'.'+(lg?' Ledger balance '+esc(money(lg.balance))+' — '+(lg.drcr==='dr'?'Debit':'Credit')+'.':'')+' Hold it with a reason, or attach the payment UTR image and approve.</p>'+
      (hold?'<div class="banner hold" style="margin-top:10px"><div><b>On hold</b> — '+esc(hold.reason||'')+'<div class="hint">You can approve it when the payment is made.</div></div></div>':'')+
      '<div style="margin-top:12px"><label>Payment UTR image <span style="color:var(--stop)">*</span> <span class="hint" style="font-weight:400">needed to approve</span></label><div id="ra2-files"></div></div>'+
      '<div style="margin-top:12px"><label for="ra2-why">Hold reason <span class="hint" style="font-weight:400">needed to hold</span></label><input id="ra2-why" type="text" maxlength="300" value="'+esc(hold?hold.reason||'':'')+'"></div>'+
      '<div id="ra2-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>'+
      '<div class="grid" style="gap:9px;margin-top:12px"><button class="btn primary" id="ra2-ok">Approve — payment done</button><button class="btn hold" id="ra2-hold">'+(hold?'Update the hold':'Hold')+'</button></div></div>'; }
  if(!CAN_ACCT(r)) return '<div class="card pad"><h3>'+(acctNeedsChoice(r)?'Accounts person not chosen yet':'With Accounts — '+esc(acctNames(r)))+'</h3><p class="hint" style="margin-top:6px">'+(acctNeedsChoice(r)?'Every approver has signed. The person who raised it chooses who in Accounts closes it.':'Every approver has signed. '+(acctList(r).length>1?'Any one of '+esc(acctNames(r))+' fills':esc(acctNames(r))+' fills')+' the approved amount and the voucher / cheque no., then it closes for everyone.')+'</p></div>';
  return '<div class="card pad" style="border-color:var(--indigo)"><h3>Accounts — complete the slip</h3><p class="hint" style="margin-top:5px">Requested '+esc(money(r.f.amount))+'. Fill the approval part and sign with your PIN; the requisition then closes as approved.</p>'+
    '<div style="margin-top:12px"><label for="ra-amt">Approved for amount (₹)</label><input id="ra-amt" type="number" min="0" step="0.01" value="'+esc(r.f.amount||'')+'"><div class="hint" id="ra-words" style="margin-top:4px">'+esc(numToWordsIN(r.f.amount))+'</div></div>'+
    '<div style="margin-top:12px"><label>Method of disbursement</label><div class="row" style="gap:8px;margin-top:4px"><button type="button" class="btn sm" data-ram="cash">Cash</button><button type="button" class="btn sm" data-ram="bank">Bank transfer</button><button type="button" class="btn sm" data-ram="cheque">Cheque</button></div></div>'+
    '<div style="margin-top:12px"><label for="ra-ref" id="ra-reflbl">Voucher / Cheque No.</label><input id="ra-ref" type="text"></div>'+
    '<div style="margin-top:12px"><label>Payment proof <span class="hint" style="font-weight:400">optional — UTR screenshot, PDF or any file</span></label><div id="ra-files"></div><div class="hint" style="margin-top:4px">Everyone on this requisition can open it.</div></div>'+
    '<div id="ra-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>'+
    '<button class="btn primary" id="ra-go" style="width:100%;margin-top:12px">Sign and close the requisition</button></div>';
}
const reqAcctFiles={}, reqBillFiles={};   // v139: files picked in the Accounts form survive a live redraw
function wireReqAcct(v,r){
  if($('#ra2-ok',v)){ const pf=reqAcctFiles[r.id]||(reqAcctFiles[r.id]=[]), er=$('#ra2-err',v);
    uploader($('#ra2-files',v),pf,{mode:'support',label:'Attach the payment UTR image'});
    $('#ra2-ok',v).onclick=()=>{ er.textContent=''; if(!pf.length) return er.textContent='Attach the payment UTR image before approving.';
      confirmPin('approve '+r.ref+' — payment done',async pin=>{ await rpc('req_acct2',{p_request:r.id,p_action:'approve',p_reason:'',p_pin:pin,p_files:filesPayload(pf)}); delete reqAcctFiles[r.id];
        await load(['legacy','notif']); toast('Requisition completed.','ok'); go({name:'detail',id:r.id}); }); };
    $('#ra2-hold',v).onclick=()=>{ er.textContent=''; const why=$('#ra2-why',v).value.trim(); if(why.length<3) return er.textContent='Give the reason for the hold.';
      confirmPin('hold '+r.ref,async pin=>{ await rpc('req_acct2',{p_request:r.id,p_action:'hold',p_reason:why,p_pin:pin,p_files:null});
        await load(['legacy','notif']); toast('On hold. It stays with you.','ok'); go({name:'detail',id:r.id}); }); };
    return; }
  if(!$('#ra-go',v)) return;
  let method='';
  const pf=reqAcctFiles[r.id]||(reqAcctFiles[r.id]=[]);
  if($('#ra-files',v)) uploader($('#ra-files',v),pf,{mode:'support',label:'Attach the UTR / payment proof'});
  const amt=$('#ra-amt',v); amt.oninput=()=>{ $('#ra-words',v).textContent=numToWordsIN(amt.value); };
  $$('[data-ram]',v).forEach(b=>b.onclick=()=>{ method=b.dataset.ram; $$('[data-ram]',v).forEach(x=>x.classList.toggle('primary',x===b));
    $('#ra-reflbl',v).textContent=method==='cash'?'Voucher No.':method==='bank'?'UTR No.':'Cheque No.'; });
  $('#ra-go',v).onclick=()=>{ const err=$('#ra-err',v), a=Number(amt.value), ref=$('#ra-ref',v).value.trim();
    if(!(a>0)) return err.textContent='Enter the approved amount.'; if(!method) return err.textContent='Choose Cash or Cheque.';
    if(!ref) return err.textContent=method==='cash'?'Enter the voucher number.':method==='bank'?'Enter the UTR number.':'Enter the cheque number.';
    confirmPin('close '+r.ref+' for '+money(a),async pin=>{
      await rpc('req_accounts_close',{p_request:r.id,p_amount:a,p_method:method,p_ref:ref,p_pin:pin,p_files:pf.length?filesPayload(pf):null}); delete reqAcctFiles[r.id];
      await load(['legacy','notif']); toast('Requisition closed — approved for '+money(a)+'.','ok'); go({name:'detail',id:r.id}); }); };
}
/* printable slip, laid out like the paper Requisition Slip */
function reqSlipHTML(r){
  const f=r.f, ap=f.approval||{}, raiser=user(r.requesterId), line=(k,v)=>'<div class="ln"><span class="k">'+esc(k)+'</span><span class="v">'+v+'</span></div>';
  const rows=reqApproverRows(r);
  return '<!doctype html><html><head><meta charset="utf-8"><title>'+esc(r.ref)+'</title><style>'+
    'body{font-family:Arial,Helvetica,sans-serif;color:#111;margin:0;padding:24px}.slip{max-width:720px;margin:0 auto;border:1px solid #999;padding:28px 32px}'+
    'h1{text-align:center;font-size:24px;margin:0 0 6px}.ref{text-align:center;color:#555;font-size:12px;margin-bottom:18px}'+
    '.ln{display:flex;gap:8px;align-items:flex-end;margin:10px 0}.k{font-weight:600;white-space:nowrap;font-size:14px}.v{flex:1;border-bottom:1px solid #333;min-height:20px;padding:0 4px 2px;font-size:14px;white-space:pre-wrap}'+
    'h2{font-size:16px;margin:22px 0 6px;border-top:1px solid #333;padding-top:12px}table{width:100%;border-collapse:collapse;margin-top:14px}td,th{border:1px solid #333;padding:8px;font-size:13px;text-align:left;vertical-align:top}th{background:#f2f2f2}'+
    '.foot{margin-top:14px;font-size:11px;color:#666}@media print{body{padding:0}.slip{border:0}}</style></head><body><div class="slip">'+
    '<h1>Requisition Slip</h1><div class="ref">Confidence Petroleum India Ltd · '+esc(r.ref)+' · SETU</div>'+
    line('NAME :',esc(f.name||raiser.name))+line('DESIGNATION :',esc(f.designation||raiser.role||''))+
    '<div style="display:flex;gap:16px">'+line('Rupees :',esc(money(f.amount)))+'</div>'+line('In Words',esc(numToWordsIN(f.amount)))+
    (f.work?line('Type of work :',esc(f.work)):'')+(f.route==='v2'?line('Payee :',esc((f.payee_name||'')+(f.payee_code?' ('+f.payee_code+')':'')+(f.payee_designation?' — '+f.payee_designation:'')))+line('Department :',esc((f.department||'')+(f.division?' · '+f.division:'')))+(f.ledger?line('Ledger balance :',esc(money(f.ledger.balance))+' — <b>'+(f.ledger.drcr==='dr'?'Debit':'Credit')+'</b>'):''):(f.department||f.unit||raiser.dept?line('Department :',esc(f.department||f.unit||raiser.dept||'')):''))+line('Purpose :',esc(f.purpose||f.title||''))+
    '<div style="display:flex;gap:24px">'+line('Sign.',esc(f.name||raiser.name)+' (signed in SETU)')+line('Date :',esc(fmtDT(r.createdAt)))+'</div>'+
    '<h2>APPROVAL</h2>'+line('Approved for Amount',ap.amount?esc(money(ap.amount))+' — '+esc(numToWordsIN(ap.amount)):'')+
    line('Method of disbursement :',f.route==='v2'?(ap.amount?'Bank — payment UTR attached':''):ap.method?(ap.method==='cheque'?'Cheque':'Cash'):'Cash / Cheque')+
    line('Details : Voucher / Cheque No.',esc(ap.ref||''))+
    (ap.files&&ap.files.length?line('Payment proof attached :',esc(ap.files.map(x=>x.name).join(', '))):'')+
    '<table><thead><tr><th>Approving authority</th><th>Designation</th><th>Date</th></tr></thead><tbody>'+
      rows.map(x=>'<tr><td>'+esc(x.name)+(x.date?'':' <i style="color:#777">('+esc(x.state)+')</i>')+'</td><td>'+esc(x.role)+'</td><td>'+esc(x.date)+'</td></tr>').join('')+
      (ap.by_name?'<tr><td>'+esc(ap.by_name)+' <i style="color:#777">(Accounts)</i></td><td>'+esc(ap.by_role||'')+'</td><td>'+esc(fmtDT(ap.at))+'</td></tr>':'')+
    '</tbody></table><div class="foot">Every signature above was made in SETU with that person\'s daily PIN. Printed '+esc(fmtDT(Date.now()))+'.</div></div></body></html>';
}
function reqSlipDialog(r){
  modal({title:'Requisition slip · '+r.ref,cls:'wide',
    body:'<iframe id="rs-frame" style="width:100%;height:65vh;border:1px solid var(--line);border-radius:8px;background:#fff"></iframe>',
    footer:'<button class="btn" data-x>Close</button><button class="btn primary" id="rs-print">🖨 Print / Save as PDF</button>',
    onOpen:(mv)=>{ const fr=$('#rs-frame',mv); fr.srcdoc=reqSlipHTML(r);
      $('#rs-print',mv).onclick=()=>{ try{ fr.contentWindow.focus(); fr.contentWindow.print(); }catch(e){ toast('Printing is not available here — open SETU in a browser to print.','bad'); } }; }});
}
function reqRows(list,empty){
  if(!list.length) return '<div class="hint" style="padding:12px 18px">'+esc(empty)+'</div>';
  return '<table class="cards"><tbody>'+list.map(r=>{ const h=holder(r);
    return '<tr data-rq="'+r.id+'" style="cursor:pointer"><td><b>'+esc(money(r.f.amount))+'</b> · '+esc(reqShort(r))+'<div class="hint">'+esc(r.ref)+(r.f.work?' · '+esc(r.f.work):'')+' · '+esc(user(r.requesterId).name)+' · '+esc(fmtD(r.createdAt))+'</div>'+
      (r.amendId?'<div class="hint" style="color:var(--hold)">Frozen for an amendment</div>':h&&r.status==='In Progress'?'<div class="hint">With <b>'+esc(h.name)+'</b></div>':'')+'</td><td class="meta">'+tagFor(r)+(r.priority?'<div style="margin-top:4px">'+reqPriTags(r)+'</div>':'')+'</td></tr>'; }).join('')+'</tbody></table>';
}
function viewReq(){
  head('Requisition','Raise a requisition and follow its signatures');
  if(!reqDraft) reqDraft=reqNewDraft();
  const d=reqDraft, fx=fixedFor(d.work), works=myFixed().map(h=>h.work), me=ME;
  let h='';
  if(CAN_REQ()){
    h+='<div class="card pad" style="margin-bottom:16px"><h3>Requisition Slip</h3>'+
      '<div class="grid g2" style="gap:13px;margin-top:12px">'+
        '<div><label>Name</label><input type="text" value="'+esc(me.name)+'" disabled></div>'+
        '<div><label>Designation</label><input type="text" value="'+esc(me.role||'')+'" disabled></div>'+
        '<div><label for="rq-amt">Rupees</label><input id="rq-amt" type="number" min="1" step="0.01" inputmode="decimal" value="'+esc(d.amount)+'" placeholder="Amount in ₹"></div>'+
        '<div><label for="rq-unit">Department <span style="color:var(--stop)">*</span></label><select id="rq-unit"><option value="">Choose…</option>'+DEPTS.map(x=>'<option '+((d.unit||'')===x?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></div>'+
        (d.unit==='HO'
          ?'<div><label for="rq-pri">Priority <span style="color:var(--stop)">*</span></label>'+(reqIsBoss()
              ?'<input type="text" value="Urgent — 2 days (always, for your requisitions)" disabled>'
              :'<select id="rq-pri"><option value="">Choose…</option>'+[['urgent','Urgent — 2 days (max 2 a month)'],['high','High — '+DB.reqTat.tat_high+' days'],['medium','Medium — '+DB.reqTat.tat_medium+' days'],['low','Low — '+DB.reqTat.tat_low+' days']].map(o=>'<option value="'+o[0]+'" '+(d.priority===o[0]?'selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>')+'</div>'
          :'')+
        (d.unit==='ALDS'?'<div><label for="rq-div">Division <span style="color:var(--stop)">*</span></label><select id="rq-div"><option value="">Choose…</option>'+['Retail','Project','O&M'].map(x=>'<option '+(d.division===x?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></div>':'')+
        (d.unit==='HO'?'':'<div><label for="rq-payee">Payee name <span style="color:var(--stop)">*</span></label><input id="rq-payee" type="text" maxlength="120" value="'+esc(d.payee)+'" placeholder="Who is to be paid"></div>'+
          '<div><label for="rq-pcode">Payee ERP code <span style="color:var(--stop)">*</span></label><input id="rq-pcode" type="text" maxlength="40" value="'+esc(d.pcode)+'"></div>'+
          '<div><label for="rq-pdes">Payee designation <span style="color:var(--stop)">*</span></label><input id="rq-pdes" type="text" maxlength="80" value="'+esc(d.pdes)+'" placeholder="e.g. Vendor, Driver, Employee"></div>')+
        (d.unit==='HO'?'':works.length
          ?'<div><label for="rq-work">Type of work</label><select id="rq-work"><option value="">Choose…</option>'+works.map(w=>'<option '+(d.work.toLowerCase()===w.toLowerCase()?'selected':'')+'>'+esc(w)+'</option>').join('')+'</select><div class="hint">🔒 Your types of work are fixed by the super admin.</div></div>'
          :'<div><label for="rq-work">Type of work <span class="hint" style="font-weight:400">optional</span></label><input id="rq-work" type="text" value="'+esc(d.work)+'" placeholder="Anything — e.g. Stationery, Travel advance"></div>')+
      '</div>'+
      '<div style="margin-top:8px"><label>In words</label><div id="rq-words" class="said" style="margin:4px 0 0;min-height:22px">'+esc(numToWordsIN(d.amount)||'—')+'</div></div>'+
      '<div style="margin-top:12px"><label for="rq-purpose">Purpose</label><textarea id="rq-purpose" rows="4" placeholder="What the money is for">'+esc(d.purpose)+'</textarea></div>'+
      '<div style="margin-top:12px"><label>Attachments <span class="hint" style="font-weight:400">optional</span></label><div id="rq-files"></div></div>'+
      '<div class="hint" style="margin-top:10px">Sign · Date — your name and the date are signed in when you send it.</div>'+
      (d.unit==='HO'?'<div class="sep"></div><div class="banner"><div><b>HO requisition — fixed path</b><div class="hint">It goes to <b>Nishant Bhandari</b> and <b>Prachi Khara</b> (either one signs) → you upload the bills → the <b>Payment Desk</b> (Gayatri Ghonge / Nishant Soni / Kurwesh Katre) pays and closes it.</div></div></div>':
      '<div class="sep"></div><h3 style="font-size:15px">Who it goes to</h3>'+
      '<div style="margin-top:10px"><label>Your HOD <span style="color:var(--stop)">*</span></label>'+(d.hod?'<div class="filerow" id="rq-hodsel"><div class="av sm">'+inits(user(d.hod).name)+'</div><div style="min-width:0;flex:1"><b>'+esc(user(d.hod).name)+'</b><div class="hint">'+esc(user(d.hod).role||'')+' · approves first</div></div><button type="button" class="btn sm ghost" id="rq-hodrm">Change</button></div>':'<div id="rq-hod"></div>')+'</div>'+
      '<div style="margin-top:12px"><label for="rq-acct">Accounts <span style="color:var(--stop)">*</span></label>'+
        (d.unit==='ALDS'?'<div class="banner" id="rq-aldsacct" style="margin:4px 0 0"><div>'+(d.division?'<b>'+esc(REQ_ALDS_ACCT[d.division])+'</b><div class="hint">Set for ALDS '+esc(d.division)+'. Any one of them acts.</div>':'<span class="hint">Choose the division; the ALDS accounts team comes by itself.</span>')+'</div></div>'
          :acctPickHTML('rq-acct',d.acctUsers||[],ME.id)+'<div class="hint" style="margin-top:4px">The accounts person for this requisition.</div>')+'</div>'+
      '<div class="banner" style="margin-top:12px"><div><b>The route</b><div class="hint">Your HOD approves → Accounts enters the ledger balance → '+(fx?'the approvers fixed for “'+esc(fx.work)+'” ('+fx.chain.map(id=>esc(user(id).name)).join(' → ')+')':'it comes back to you to choose the approvers')+' → '+(d.unit==='ALDS'?'<b>Jai Singhal</b> → ':'')+'<b>Nishant Bhandari</b> → Accounts pays and attaches the UTR.</div></div></div>')+
      '<div id="rq-err" style="color:var(--stop);font-size:13px;margin-top:10px"></div>'+
      '<div class="row" style="gap:8px;margin-top:12px"><button class="btn" id="rq-clear">Clear</button><button class="btn primary" id="rq-send" style="margin-left:auto">Send requisition</button></div></div>';
  } else {
    h+='<div class="card pad" style="margin-bottom:16px"><h3>Requisition is switched off for you</h3><p class="hint" style="margin-top:6px">You can still sign requisitions that reach you. Ask the super admin if you need to raise one.</p></div>';
  }
  const all=reqAll(), wait=reqWaiting(), mine=all.filter(r=>r.requesterId===ME.id), others=all.filter(r=>r.requesterId!==ME.id&&wait.indexOf(r)<0);
  h+='<div class="card" style="margin-bottom:16px"><div class="row" style="padding:14px 18px;border-bottom:1px solid var(--line)"><h3>Waiting on you</h3>'+(wait.length?'<span class="tag t-prog" style="margin-left:auto">'+wait.length+'</span>':'')+'</div>'+reqRows(wait,'Nothing is waiting on you.')+'</div>';
  h+='<div class="card" style="margin-bottom:16px"><div class="row" style="padding:14px 18px;border-bottom:1px solid var(--line)"><h3>Raised by you</h3></div>'+reqRows(mine,'You have not raised a requisition yet.')+'</div>';
  if(others.length) h+='<div class="card" style="margin-bottom:16px"><div class="row" style="padding:14px 18px;border-bottom:1px solid var(--line)"><h3>Others you can see</h3></div>'+reqRows(others,'')+'</div>';
  if(ME.owner){
    const T=DB.reqTat||{tat_high:3,tat_medium:5,tat_low:7};
    h+='<div class="card pad" style="margin-bottom:16px;border-color:var(--indigo)"><h3>HO requisition TAT <span class="hint" style="font-weight:400">· super admin</span></h3><p class="hint" style="margin-top:4px">Days allowed for each priority. Urgent is always 2 days. Past it, the slip shows “Overdue”.</p>'+
      '<div class="grid g3" style="gap:10px;margin-top:10px">'+[['tat-h','High',T.tat_high],['tat-m','Medium',T.tat_medium],['tat-l','Low',T.tat_low]].map(x=>'<div><label for="'+x[0]+'">'+x[1]+' (days)</label><input id="'+x[0]+'" type="number" min="1" max="60" value="'+esc(x[2])+'"></div>').join('')+'</div>'+
      '<div class="row" style="margin-top:10px"><span class="hint" id="tat-err" style="color:var(--stop)"></span><button class="btn primary sm" id="tat-save" style="margin-left:auto">Save TAT</button></div></div>';
    const H=(DB.reqHier||[]).slice().sort((a,b)=>user(a.userId).name.localeCompare(user(b.userId).name)||a.work.localeCompare(b.work));
    h+='<div class="card" style="margin-bottom:16px;border-color:var(--indigo)"><div class="row" style="padding:14px 18px;border-bottom:1px solid var(--line)"><h3>Fixed hierarchies <span class="hint" style="font-weight:400">· super admin</span></h3><button class="btn primary sm" id="rh-add" style="margin-left:auto">+ Add</button></div>'+
      '<p class="hint" style="padding:10px 18px 0;margin:0">Set the approver chain for one person and one kind of work. When they raise that work, this chain is used and they cannot change it.</p>'+
      (H.length?'<table class="cards"><tbody>'+H.map(x=>'<tr><td><b>'+esc(user(x.userId).name)+'</b> <span class="tag t-wait" style="font-size:11px">'+esc(x.work)+'</span><div class="hint">'+x.chain.map((id,i)=>(i+1)+'. '+esc(user(id).name)).join(' → ')+'</div></td><td class="acts" style="text-align:right;white-space:nowrap"><button class="btn sm" data-rhe="'+x.id+'">Edit</button> <button class="btn ghost sm" data-rhd="'+x.id+'" style="color:var(--stop)">Remove</button></td></tr>').join('')+'</tbody></table>'
        :'<div class="hint" style="padding:12px 18px">None yet.</div>')+'</div>';
  }
  return h;
}
function wireReq(v){
  // the page reads fresh rows when opened (gate-only accounts get no live updates)
  if(gateScopeOnly()&&(!wireReq._at||Date.now()-wireReq._at>60000)){ wireReq._at=Date.now(); load(['legacy']).then(()=>{ if(ROUTE.name==='req'&&!document.querySelector('.veil')) render(); }).catch(()=>{}); }
  $$('[data-rq]',v).forEach(tr=>tr.onclick=()=>go({name:'detail',id:tr.dataset.rq}));
  if(ME.owner){
    if($('#tat-save',v)) $('#tat-save',v).onclick=async()=>{ const g=id=>Number($('#'+id,v).value); try{ await rpc('req_tat_save',{p_high:g('tat-h'),p_medium:g('tat-m'),p_low:g('tat-l')}); await load(['people']); toast('TAT saved.','ok'); render(); }catch(e){ $('#tat-err',v).textContent=(e.message||'').replace(/^.*?: /,''); } };
    if($('#rh-add',v)) $('#rh-add',v).onclick=()=>reqHierDialog(null);
    $$('[data-rhe]',v).forEach(b=>b.onclick=()=>reqHierDialog((DB.reqHier||[]).find(x=>x.id===b.dataset.rhe)));
    $$('[data-rhd]',v).forEach(b=>b.onclick=()=>{ const x=(DB.reqHier||[]).find(y=>y.id===b.dataset.rhd); if(!x) return;
      modal({title:'Remove this fixed hierarchy?',body:'<p style="margin-top:0"><b>'+esc(user(x.userId).name)+'</b> · '+esc(x.work)+'. Requisitions already raised keep their chain.</p>',
        footer:'<button class="btn" data-x>Keep</button><button class="btn bad" id="rhd-go">Remove</button>',
        onOpen:(mv,cl)=>{ $('#rhd-go',mv).onclick=async()=>{ try{ await rpc('req_hier_delete',{p_id:x.id}); cl(); await load(['people']); toast('Removed.','ok'); render(); }catch(e){ fail(e); } }; }}); });
  }
  if(!CAN_REQ()) return;
  const d=reqDraft;
  const amt=$('#rq-amt',v); if(amt) amt.oninput=()=>{ d.amount=amt.value; $('#rq-words',v).textContent=numToWordsIN(amt.value)||'—'; };
  const pu=$('#rq-purpose',v); if(pu) pu.oninput=()=>{ d.purpose=pu.value; };
  if($('#rq-acct',v)) wireAcctPick($('#rq-acct',v),ME.id,d.acctUsers||[],L=>{ d.acctUsers=L; render(); });
  const un=$('#rq-unit',v); if(un) un.onchange=()=>{ d.unit=un.value; render(); };
  const dv=$('#rq-div',v); if(dv) dv.onchange=()=>{ d.division=dv.value; render(); };
  [['rq-payee','payee'],['rq-pcode','pcode'],['rq-pdes','pdes']].forEach(x=>{ const el=$('#'+x[0],v); if(el) el.oninput=()=>{ d[x[1]]=el.value; }; });
  if($('#rq-hod',v)) personPicker($('#rq-hod',v),{placeholder:'Search your HOD — name or employee ID',exclude:()=>[ME.id],onPick:id=>{ d.hod=id; const e=$('#rq-err',v); if(e) e.textContent=''; render(); }});
  if($('#rq-hodrm',v)) $('#rq-hodrm',v).onclick=()=>{ d.hod=null; render(); };
  const pri=$('#rq-pri',v); if(pri) pri.onchange=()=>{ d.priority=pri.value; };
  const w=$('#rq-work',v); if(w){ w.oninput=()=>{ d.work=w.value; }; w.onchange=()=>{ const was=!!fixedFor(w.dataset.prev||''), now=!!fixedFor(w.value); d.work=w.value; if(was!==now) render(); w.dataset.prev=w.value; }; w.dataset.prev=d.work; }
  uploader($('#rq-files',v),d.files,{mode:'support',label:'Bill, quotation, photo or anything the approvers should see'});
  const repaint=()=>{ const c=$('#rq-chain',v); if(!c) return; c.innerHTML=chainChips(d.chain,true); wireChainChips(c,d.chain,repaint); };
  if($('#rq-find',v)){ personPicker($('#rq-find',v),{placeholder:'Add an approver — name, employee ID or department',exclude:()=>d.chain.concat([ME.id]),onPick:id=>{ d.chain.push(id); repaint(); }}); repaint(); }
  $('#rq-clear',v).onclick=()=>{ reqDraft=reqNewDraft(); render(); };
  $('#rq-send',v).onclick=async()=>{ const err=$('#rq-err',v); err.textContent='';
    const fx=d.unit==='HO'?null:fixedFor(d.work), a=Number(d.amount);
    if(!(a>0)) return err.textContent='Enter the amount in rupees.';
    if(d.purpose.trim().length<3) return err.textContent='Write the purpose.';
    if(d.unit==='HO'){
      if(!reqIsBoss()&&!d.priority) return err.textContent='Choose the priority.';
      $('#rq-send',v).disabled=true;
      try{ const id=await rpc('requisition_create',{p_work:d.work.trim(),p_fields:{amount:a,purpose:d.purpose.trim(),unit:'HO',priority:reqIsBoss()?'urgent':d.priority},p_chain:[],p_files:filesPayload(d.files)});
        reqDraft=null; await load(['legacy']); toast('HO requisition sent to Nishant Bhandari / Prachi Khara.','ok'); go({name:'detail',id}); }
      catch(e){ $('#rq-send',v).disabled=false; err.textContent=(e&&e.message||'Could not send.').replace(/^.*?: /,''); }
      return;
    }
    if(!d.unit) return err.textContent='Choose the department.';
    if(d.unit==='ALDS'&&!d.division) return err.textContent='Choose the division: Retail, Project or O&M.';
    if(d.payee.trim().length<2) return err.textContent='Enter the payee name.';
    if(!d.pcode.trim()) return err.textContent='Enter the payee ERP code.';
    if(d.pdes.trim().length<2) return err.textContent='Enter the payee designation.';
    if(myFixed().length&&!fx) return err.textContent='Choose your type of work.';
    if(!d.hod) return err.textContent='Choose your HOD.';
    if(d.unit!=='ALDS'&&!(d.acctUsers&&d.acctUsers.length)) return err.textContent='Choose the accounts person for this requisition.';
    $('#rq-send',v).disabled=true;
    try{ const pf={amount:a,purpose:d.purpose.trim(),department:d.unit,payee_name:d.payee.trim(),payee_code:d.pcode.trim(),payee_designation:d.pdes.trim(),hod:d.hod};
      if(d.unit==='ALDS') pf.division=d.division; else pf.acct_users=d.acctUsers;
      const id=await rpc('requisition_create',{p_work:d.work.trim(),p_fields:pf,p_chain:[],p_files:filesPayload(d.files)});
      reqDraft=null; await load(['legacy']); const r=DB.requests.find(x=>x.id===id);
      toast('Requisition sent'+(r&&r.chain[0]?' to '+user(r.chain[0].userId).name:'')+'.','ok'); go({name:'detail',id}); }
    catch(e){ $('#rq-send',v).disabled=false; err.textContent=(e&&e.message||'Could not send.').replace(/^.*?: /,''); }
  };
}
/* super admin: build / edit one person's fixed chain for one kind of work */
function reqHierDialog(x){
  let who=x?x.userId:null; const chain=x?x.chain.slice():[];
  modal({title:x?'Edit fixed hierarchy':'Add a fixed hierarchy',
    body:'<label>Person</label><div id="rh-who" style="margin-top:4px"></div><div id="rh-whof" style="margin-top:6px"></div>'+
      '<div style="margin-top:12px"><label for="rh-work">Kind of work</label><input id="rh-work" type="text" value="'+esc(x?x.work:'')+'" placeholder="e.g. Stationery"></div>'+
      '<div style="margin-top:12px"><label>Approvers, in order</label><div id="rh-chain" style="margin-top:4px"></div><div id="rh-find" style="margin-top:6px"></div></div>'+
      '<p class="hint" style="margin-top:10px">When this person raises a requisition for this work, the chain above is used and they cannot change it.</p>'+
      '<div id="rh-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="rh-go">Save</button>',
    onOpen:(mv,cl)=>{
      const paintWho=()=>{ $('#rh-who',mv).innerHTML=who?'<div class="filerow"><div class="av sm">'+inits(user(who).name)+'</div><div style="flex:1"><b>'+esc(user(who).name)+'</b><div class="hint">'+esc(user(who).role||'')+(user(who).dept?' · '+esc(user(who).dept):'')+'</div></div><button type="button" class="btn ghost sm" id="rh-wc">Change</button></div>':'';
        $('#rh-whof',mv).style.display=who?'none':''; if($('#rh-wc',mv)) $('#rh-wc',mv).onclick=()=>{who=null;paintWho();}; };
      personPicker($('#rh-whof',mv),{placeholder:'Whose requisitions — name or employee ID',onPick:id=>{who=id;paintWho();}}); paintWho();
      const paint=()=>{ const c=$('#rh-chain',mv); c.innerHTML=chainChips(chain,true); wireChainChips(c,chain,paint); };
      personPicker($('#rh-find',mv),{placeholder:'Add an approver',exclude:()=>chain.concat(who?[who]:[]),onPick:id=>{chain.push(id);paint();}}); paint();
      $('#rh-go',mv).onclick=async()=>{ const err=$('#rh-err',mv), work=$('#rh-work',mv).value.trim();
        if(!who) return err.textContent='Pick the person.'; if(work.length<2) return err.textContent='Name the kind of work.'; if(!chain.length) return err.textContent='Add at least one approver.';
        $('#rh-go',mv).disabled=true;
        try{ await rpc('req_hier_save',{p_id:x?x.id:null,p_user:who,p_work:work,p_chain:chain}); cl(); await load(['people']); toast('Fixed hierarchy saved.','ok'); render(); }
        catch(e){ $('#rh-go',mv).disabled=false; err.textContent=(e&&e.message||'Could not save.').replace(/^.*?: /,''); } };
    }});
}

/* ============================================================
   v128 — Garuda changes 5 (partial GRN, approval review, scan box,
   QR card, Trace path, machine type, mobile polish)
   ============================================================ */
// machine type = the item master's type (Dispenser, Cascade Spares, ICL…) — shown only when there is one
const garMachineType=code=>{ const it=(DB.garudaItems||[]).find(i=>i.code===code); const t=String((it&&it.type)||'').trim(); return /^general$/i.test(t)?'':t; };
(function garCss(){ if(document.getElementById('gar-v128-css')) return; const st=document.createElement('style'); st.id='gar-v128-css';
  st.textContent=
   '.scan-box{position:relative;width:100%;max-width:340px;margin:0 auto;aspect-ratio:1/1;border-radius:14px;overflow:hidden;background:#111}'+
   '.scan-box video{width:100%;height:100%;object-fit:cover;display:block}'+
   '.scan-box .scan-frame{position:absolute;left:18%;top:18%;width:64%;height:64%;border:3px solid #fff;border-radius:18px;box-shadow:0 0 0 999px rgba(0,0,0,.45)}'+
   '.scan-box .scan-line{position:absolute;left:20%;width:60%;height:2px;background:#4ade80;box-shadow:0 0 8px #4ade80;top:20%;animation:scanmove 2.2s ease-in-out infinite}'+
   '@keyframes scanmove{0%{top:20%}50%{top:78%}100%{top:20%}}'+
   '.scan-box .scan-idle{position:absolute;left:22%;right:22%;top:22%;bottom:22%;z-index:2;display:flex;align-items:center;justify-content:center;color:#eee;font-size:12.5px;line-height:1.35;text-align:center}'+
   '.gtr-step{border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:14px 16px}'+
   '.gtr-step .gtr-n{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--steel);font-weight:700}'+
   '.gtr-arrow{height:26px;display:flex;align-items:center;padding-left:22px;color:var(--steel);font-size:18px}'+
   '.gtr-facts{display:grid;grid-template-columns:8.5rem 1fr;gap:3px 10px;font-size:13.5px;margin-top:8px}.gtr-facts dt{color:var(--steel)}.gtr-facts dd{margin:0}'+
   '.gtr-photos{display:flex;gap:10px;flex-wrap:wrap;margin-top:8px}.gtr-photos button{width:104px;border:0;background:none;padding:0;text-align:left;cursor:pointer}'+
   '.gtr-photos .ph{width:104px;height:78px;border-radius:8px;background:var(--line);display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:11px;color:var(--steel)}'+
   '.gtr-photos .ph img{width:100%;height:100%;object-fit:cover}.gtr-photos span.l{display:block;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--steel);margin-top:3px}'+
   '.gtr-qr.focus{background:#E8F6EE}.gtr-line.on{background:#F4F6FB}'+
   '@media(max-width:900px){.garuda-mode .btn{min-height:40px}.garuda-mode .btn.sm{min-height:34px}.gar-chips{position:sticky;top:52px;z-index:19;background:var(--bg,#F3F2EE);padding:6px 2px}'+
     '.gar-fab{position:fixed;right:16px;bottom:18px;z-index:30;border-radius:999px;padding:14px 18px;font-weight:700;box-shadow:0 6px 18px rgba(0,0,0,.25)}'+
     '.garuda-mode input,.garuda-mode select{font-size:16px}.gtr-facts{grid-template-columns:7rem 1fr}}'+
   '@media(min-width:901px){.gar-fab{display:none}}';
  document.head.appendChild(st); })();
// photo thumbnails (lazy): <span class="ph" data-ph="path">
function garLoadPhotos(scope){ $$('[data-ph]',scope).forEach(async el=>{ const p=el.dataset.ph; if(!p||el.dataset.done) return; el.dataset.done='1';
  try{ const u=await thumbURL(p); el.innerHTML='<img src="'+u+'" alt="">'; }catch(e){ el.textContent='photo'; } }); }
const garPhotoBtns=list=>{ const L=(list||[]).filter(x=>x&&x.path); if(!L.length) return '';
  return '<div class="gtr-photos">'+L.map(x=>'<button type="button" data-phopen="'+esc(x.path)+'" data-phname="'+esc(x.label)+'"><span class="ph" data-ph="'+esc(x.path)+'">…</span><span class="l">'+esc(x.label)+'</span></button>').join('')+'</div>'; };
const garFileBtns=list=>{ const L=(list||[]).filter(x=>x&&x.path); if(!L.length) return '';
  return '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">'+L.map(x=>'<button type="button" class="btn sm" data-fopen="'+esc(x.path)+'" data-fname="'+esc(x.name||'file')+'">📄 '+esc(x.name||'file')+'</button>').join('')+'</div>'; };
function garWireMedia(scope){
  garLoadPhotos(scope);
  $$('[data-phopen]',scope).forEach(b=>b.onclick=()=>openViewer({id:'ph-'+b.dataset.phopen,name:b.dataset.phname||'Photo',path:b.dataset.phopen,size:0,_tbl:'cng'}));
  $$('[data-fopen]',scope).forEach(b=>b.onclick=()=>openViewer({id:'f-'+b.dataset.fopen,name:b.dataset.fname||'File',path:b.dataset.fopen,size:0,_tbl:'cng'}));
}
const garDay=v=>{ if(!v) return ''; if(/^\d{4}-\d{2}-\d{2}$/.test(String(v))) return fmtD(new Date(v+'T00:00:00')); return fmtD(ts(v)); };
const garFacts=rows=>{ const r=rows.filter(x=>x[1]!==''&&x[1]!=null&&x[1]!=='—'); return r.length?'<dl class="gtr-facts">'+r.map(x=>'<dt>'+esc(x[0])+'</dt><dd>'+esc(String(x[1]))+'</dd>').join('')+'</dl>':''; };

/* ---- Approvals: open a GRN and check everything before acting ---- */
async function garGrnReview(row){
  let d=null; try{ d=await rpc('cng_grn_detail',{p_request:row.request_id}); }catch(e){ return fail(e); }
  const lots=d.lots||[], first=lots[0]||{};
  const lineHtml=lots.map(l=>'<div style="border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-top:8px">'+
      '<div class="row" style="gap:8px;flex-wrap:wrap;align-items:baseline"><b style="flex:1;min-width:140px">'+esc(l.item_name||l.item_code)+'</b><span class="hint num">'+esc(l.item_code)+'</span>'+(garMachineType(l.item_code)?'<span class="tag t-wait">'+esc(garMachineType(l.item_code))+'</span>':'')+'</div>'+
      garFacts([['Ordered',(l.ordered||0)+' '+(l.unit||'')],['Received before',(l.before||0)+' '+(l.unit||'')],['This GRN',(l.take||0)+' '+(l.unit||'')+' → '+(l.take||0)+' QR'],['Rate',l.rate?'₹'+l.rate:''],['Taken by',(l.taken_by||'')+(l.taken_at?' · '+fmtDT(ts(l.taken_at)):'')]])+
      garPhotoBtns([{path:l.material_photo,label:'Material'}])+'</div>').join('');
  const steps=(d.steps||[]).map(s=>'<div class="hint" style="margin-top:3px">'+(s.status==='done'?'✓':s.status==='pending'?'●':'○')+' <b>'+esc(s.label)+'</b> — '+(s.status==='done'?esc(s.by||'')+(s.at?' · '+esc(fmtDT(ts(s.at))):''):s.status==='pending'?'with '+esc(s.with||'—'):'waiting')+'</div>').join('');
  modal({title:'GRN '+(first.grn_no||'')+' · PO '+(d.po_no||''),
    body:garFacts([['File',d.ref+(d.parent_ref&&d.parent_ref!==d.ref?' (later delivery on '+d.parent_ref+')':'')],['Vendor',d.vendor],['GRN no.',first.grn_no],['GRN date',garDay(first.grn_date)],['Invoice no.',first.invoice_no],['Invoice date',garDay(first.invoice_date)]])+
      garPhotoBtns([{path:first.invoice_photo,label:'Invoice'},{path:first.eway_photo,label:'E-way bill'}])+
      '<div style="margin-top:12px"><b>Items in this GRN</b></div>'+(lineHtml||'<p class="hint">No lines.</p>')+
      ((d.files||[]).length?'<div style="margin-top:12px"><b>Documents</b></div>'+garFileBtns(d.files):'')+
      '<div style="margin-top:12px"><b>Approvals</b></div>'+steps,
    footer:'<button class="btn" data-x>Close</button>'+(row.mine?'<button class="btn primary" id="gr-act">Approve / act</button>':''),
    onOpen:(mv,cl)=>{ garWireMedia(mv);
      if($('#gr-act',mv)) $('#gr-act',mv).onclick=async()=>{ cl(); if(!flowFindStep(row.step_id)){ try{ await loadFlowsSome([row.request_id]); }catch(_){} }
        if(!flowFindStep(row.step_id)) return toast('Could not open this step — tap Refresh and try again.','bad'); setTimeout(()=>flowAct(row.step_id),0); }; }});
}

/* ---- Consumed: only the scan; the QR's details and the next action come after it ---- */
function garConsumed(){
  const store=canGarudaStore()||ME.owner||ME.admin, site=canGarudaSite()||ME.owner||ME.admin;
  if(!store&&!site) return '<div class="card pad"><p class="hint" style="margin:0">You don’t have a Garuda work role.</p></div>';
  return '<div class="card pad" style="text-align:center;padding:26px 16px"><div style="font-size:40px;line-height:1">📷</div><h3 style="margin:10px 0 6px">Scan the QR</h3>'+
    '<p class="hint" style="margin:0 auto 14px;max-width:420px">'+(site?'<b>On site</b>: scan the old part’s QR to mark it consumed. ':'')+(store?'<b>Warehouse</b>: scan the same QR when the old part comes back.':'')+' Its details and the next step open after the scan.</p>'+
    '<button class="btn primary" id="g-scan2" style="min-width:220px">Scan a QR</button></div>';
}

/* ---- the scanned QR: one card with everything about it ---- */
async function cngTagPanel(code){
  const t=await cngFetchTag(code); if(!t) return toast('QR not found.','bad');
  const st=garSt(t);
  const [evr,tr]=await Promise.all([SB.from('cng_tag_events').select('action,by_name,detail,at').eq('tag_id',t.id).order('at'),rpc('cng_trace',{p_q:t.id}).catch(()=>null)]);
  const evs=(evr&&evr.data)||[];
  let line=null, rec=null, tg=null;
  if(tr&&tr.lines) tr.lines.forEach(l=>{ const x=(l.tags||[]).find(z=>z.id===t.id); if(x){ line=l; tg=x; rec=(l.receipts||[]).find(r=>r.grn_no===t.grn_no)||(l.receipts||[])[0]||null; } });
  const po=(tr&&tr.po)||{}, mt=garMachineType(t.item_code);
  const hist=evs.map(e=>'<div class="hint" style="margin-top:3px">• <b>'+esc(e.action)+'</b>'+(e.by_name?' — '+esc(e.by_name):'')+(e.detail?' · '+esc(e.detail):'')+' <span style="opacity:.7">'+esc(fmtDT(ts(e.at)))+'</span></div>').join('');
  const replacedBy=(DB.garudaTags||[]).find(x=>x.replaced_from===t.id);
  let actions='';
  if(t.status==='in_store'&&canGarudaStore()) actions='<button class="btn primary" data-act="issue">Issue to a station</button>';
  else if(t.status==='issued'&&canGarudaSite()) actions='<button class="btn primary" data-act="allot">Mark allotted (fitted)</button>';
  else if(garAllotWait(t)) actions='<div class="banner hold" style="margin:0"><div><b>Waiting for approval</b><div class="hint" style="color:var(--hold)">'+esc((DB.allotOk&&DB.allotOk.approvers)||'Saurabh Pandey / Vivek Sharma')+' must approve this allotment (either one). It can be marked consumed after that.</div></div></div>'+
      (allotOkCan()?'<button class="btn primary" data-act="allotyes">Approve this allotment</button><button class="btn bad" data-act="allotno">Reject this allotment</button>':'');
  else if(t.status==='allotted'&&canGarudaSite()) actions='<button class="btn primary" data-act="consume">Mark consumed</button>';
  else if(t.status==='consumed'&&canGarudaStore()) actions='<button class="btn primary" data-act="return">Accept return at store</button>';
  const canReplace=['in_store','issued','allotted'].indexOf(t.status)>-1&&!garAllotWait(t)&&(canGarudaStore()||canGarudaSite());
  const sec=(title,inner)=>inner?'<div class="gtr-step" style="margin-top:10px"><div class="gtr-n">'+esc(title)+'</div>'+inner+'</div>':'';
  const appr=rec?(rec.approvals||[]).map(a=>[a.label.replace(/^Approve GRN — /,''),a.status==='done'?(a.by||'')+(a.at?' · '+fmtDT(ts(a.at)):''):a.status==='pending'?'With them now':'Waiting']):[];
  modal({title:t.id,
    body:'<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div id="tp-qr" style="background:#fff;padding:8px;border-radius:10px;border:1px solid var(--line);width:132px;height:132px"></div>'+
        '<div style="flex:1;min-width:160px"><div style="font-size:18px;font-weight:700">'+esc(t.item_name||'')+'</div><div class="hint num">'+esc(t.item_code||'')+'</div>'+
        '<div style="margin-top:6px"><span class="tag '+st[0]+'">'+st[1]+'</span>'+(mt?' <span class="tag t-wait">Machine type: '+esc(mt)+'</span>':'')+'</div></div></div>'+
      sec('PO info',garFacts([['PO',t.po_no||po.po_no],['Vendor',t.vendor||po.vendor],['PO raised',po.raised_at?fmtD(ts(po.raised_at)):''],['Rate',t.rate?'₹'+t.rate:(line&&line.rate?'₹'+line.rate:'')],['Ordered',line?(line.ordered+' '+(line.unit||'')):'']])+garFileBtns(tr&&tr.po_files))+
      sec('GRN info',garFacts([['GRN',t.grn_no||(rec&&rec.grn_no)],['GRN date',rec?garDay(rec.grn_date):''],['Invoice',rec?((rec.invoice_no||'')+(rec.invoice_date?' · '+garDay(rec.invoice_date):'')):''],['Taken by',rec?((rec.taken_by||'')+(rec.taken_at?' · '+fmtDT(ts(rec.taken_at)):'')):''],['QR range',rec&&rec.series_from?(rec.series_from+(rec.series_to&&rec.series_to!==rec.series_from?' → '+rec.series_to:'')):'']].concat(appr))+
        (rec?garPhotoBtns([{path:rec.material_photo,label:'Material'},{path:rec.invoice_photo,label:'Invoice'},{path:rec.eway_photo,label:'E-way bill'}]):''))+
      sec('Where it is now',garFacts([['Station',t.station_no],['Issued to',t.issued_to],['Issue date',t.issued_at?fmtD(ts(t.issued_at)):''],['Issued by',t.issued_by_name],['Allotted by',t.allotted_by_name],['Allotment',garAllotWait(t)?'Waiting for approval':(t.status!=='issued'&&t.allot_status==='approved'&&t.allot_decided_by_name)?'Approved by '+t.allot_decided_by_name+(t.allot_decided_at?' · '+fmtDT(ts(t.allot_decided_at)):''):''],
        ['Last allotment rejected',(t.status==='issued'&&t.allot_reject_reason)?(t.allot_rejected_by_name||'')+(t.allot_rejected_at?' · '+fmtDT(ts(t.allot_rejected_at)):'')+' — '+t.allot_reject_reason:''],
        ['Consumed by',t.consumed_by_name],['Remark',t.consume_remark],['Accepted back by',t.returned_by_name],['Replaces',t.replaced_from],['Replaced by',replacedBy?replacedBy.id:'']])+
        (t.allot_photo?garPhotoBtns([{path:t.allot_photo,label:'Allot photo'}]):''))+
      '<div class="grid" style="gap:9px;margin-top:14px">'+actions+(canReplace?'<button class="btn" data-act="replace">Replace a damaged sticker</button>':'')+'<button class="btn" data-act="trace">Open the full trace</button></div>'+
      (hist?'<div class="sep" style="margin:14px 0 8px"></div><div class="hint" style="font-weight:600">History</div>'+hist:''),
    footer:'<button class="btn" data-x>Close</button>',
    onOpen:(mv,cl)=>{ garWireMedia(mv);
      ensureQR().then(()=>{ const box=$('#tp-qr',mv); if(box&&window.QRCode){ box.innerHTML=''; new QRCode(box,{text:garTagUrl(t.id),width:116,height:116,correctLevel:QRCode.CorrectLevel.M}); } }).catch(()=>{ const box=$('#tp-qr',mv); if(box) box.innerHTML='<div class="hint" style="padding:30px 4px;text-align:center">'+esc(t.id)+'</div>'; });
      $$('[data-act]',mv).forEach(b=>b.onclick=()=>{const a=b.dataset.act;
        if(a==='issue') cngIssueDialog(t,cl); else if(a==='allot') cngAllotDialog(t,cl); else if(a==='consume') cngConsumeDialog(t,cl);
        else if(a==='return') cngReturnDialog(t,cl); else if(a==='replace') cngReplaceDialog(t,cl);
        else if(a==='allotyes'||a==='allotno'){ cl(); setTimeout(()=>allotDecide([t.id],a==='allotyes',()=>{ if(ROUTE.name==='garuda'||ROUTE.name==='allotok') render(); }),0); }
        else if(a==='trace'){ cl(); garudaTraceQ=t.id; garTraceRun(t.id); setTimeout(()=>{ garudaTab='trace'; if(ROUTE.name!=='garuda') go({name:'garuda'}); else render(); },0); } }); }});
}

/* ---- Trace: search a PO → its items → one item's path, step by step (as in the Garuda app) ---- */
let garTraceData=null, garTraceLine='', garTraceTag='', garTraceBusy=false;
async function garTraceRun(q){
  garTraceBusy=true; garTraceData=null; garTraceLine=''; garTraceTag='';
  try{ garTraceData=await rpc('cng_trace',{p_q:q||''}); }catch(e){ garTraceData={error:(e&&e.message)||'Could not trace.'}; }
  garTraceBusy=false;
  if(garTraceData&&garTraceData.focus_tag){ garTraceTag=garTraceData.focus_tag; const l=(garTraceData.lines||[]).find(x=>(x.tags||[]).some(t=>t.id===garTraceTag)); if(l) garTraceLine=l.id; }
  else if(garTraceData&&(garTraceData.lines||[]).length===1) garTraceLine=garTraceData.lines[0].id;
  if(ROUTE.name==='garuda'&&garudaTab==='trace'&&!document.querySelector('.veil')) render();
}
const garNowOf=t=>({in_store:'In store',issued:'Issued',allotted:'At station',consumed:'Consumed, not back',returned:'Back in warehouse',replaced:'Replaced'})[t.status]||t.status;
function garWhereNow(l){
  const tags=l.tags||[]; if(!(l.receipts||[]).length) return 'Ordered, not received';
  const waiting=(l.receipts||[]).filter(r=>!r.minted).reduce((a,r)=>a+(Number(r.qty)||0),0);
  const b=[['in store',tags.filter(t=>t.status==='in_store').length],['waiting approval',waiting],['issued',tags.filter(t=>t.status==='issued').length],['at station',tags.filter(t=>t.status==='allotted').length],
    ['consumed',tags.filter(t=>t.status==='consumed').length],['back',tags.filter(t=>t.status==='returned').length],['replaced',tags.filter(t=>t.replaced_from).length]].filter(x=>x[1]>0);
  return b.length?b.map(x=>x[1]+' '+x[0]).join(' · '):'Received';
}
function garTrace(){
  const head='<div class="card pad" style="margin-bottom:12px"><div class="hint" style="font-size:11px;letter-spacing:.12em;text-transform:uppercase">Purchase order</div>'+
    '<div class="row" style="gap:8px;margin-top:6px"><input id="g-tracesearch" type="text" placeholder="PO number — or item, GRN, QR, vendor, station" value="'+esc(garudaTraceQ)+'" style="flex:1;min-width:0"><button class="btn primary" id="g-tracego">Search</button></div>'+
    '<div class="hint" style="margin-top:6px">Search a PO number first. Open a PO to see every item and where it is now.</div></div>';
  if(garTraceData===null&&!garTraceBusy){ garTraceRun(garudaTraceQ); }
  if(garTraceBusy||garTraceData===null) return head+'<div class="card pad"><p class="hint" style="margin:0">Looking…</p></div>';
  const d=garTraceData;
  if(d.error) return head+'<div class="card pad"><p style="color:var(--stop);margin:0">'+esc(d.error)+'</p></div>';
  if(d.recent) return head+'<div class="hint" style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;margin:0 0 6px">Recent purchase orders</div><div class="card">'+
    (d.recent.length?d.recent.map(x=>'<button class="row gtr-pick" data-trq="'+esc(x.po_no||x.ref)+'" style="width:100%;border:0;border-top:1px solid var(--line);background:none;padding:12px 16px;text-align:left;cursor:pointer;gap:10px;font:inherit"><span style="flex:1;min-width:0"><b>'+esc(x.po_no||x.ref)+'</b><span class="hint" style="display:block">'+esc(x.vendor||'No vendor')+' · '+x.items+' item'+(x.items==1?'':'s')+'</span></span><span class="hint">'+esc(fmtD(ts(x.at)))+'</span></button>').join(''):'<div class="hint" style="padding:14px 16px">No purchase orders yet.</div>')+'</div>';
  if(d.hits) return head+(d.hits.length?'<div class="card"><table class="cards"><thead><tr><th>Match</th><th>PO</th><th>Vendor</th></tr></thead><tbody>'+d.hits.map(x=>'<tr data-trq="'+esc(x.po_no)+'" style="cursor:pointer"><td class="hint">'+esc(x.match)+'</td><td><b>'+esc(x.po_no)+'</b><div class="hint">'+esc(x.ref)+'</div></td><td class="hint">'+esc(x.vendor||'—')+'</td></tr>').join('')+'</tbody></table></div>'
    :'<div class="card pad"><p class="hint" style="margin:0">Nothing matches that search.</p></div>');
  const po=d.po||{}, lines=d.lines||[];
  let h=head+'<div class="card pad" style="margin-bottom:12px"><div class="hint" style="font-size:11px;letter-spacing:.12em;text-transform:uppercase">Purchase order</div><h2 style="margin:4px 0 2px">'+esc(po.po_no||'')+'</h2>'+
    '<div class="hint">'+esc(po.vendor||'No vendor')+(po.raised_at?' · raised '+esc(fmtD(ts(po.raised_at))):'')+(po.expected_date?' · expected '+esc(garDay(po.expected_date)):'')+' · '+lines.length+' item'+(lines.length===1?'':'s')+(po.ref?' · '+esc(po.ref):'')+'</div>'+garFileBtns(d.po_files)+'</div>';
  h+='<div class="card" style="margin-bottom:12px">'+lines.map(l=>{ const on=l.id===garTraceLine, mt=garMachineType(l.item_code)||l.item_type||'';
    return '<button class="gtr-line'+(on?' on':'')+'" data-trline="'+esc(l.id)+'" style="display:flex;width:100%;gap:10px;align-items:flex-start;border:0;border-top:1px solid var(--line);background:'+(on?'#F4F6FB':'none')+';padding:12px 16px;text-align:left;cursor:pointer;font:inherit">'+
      '<span style="flex:1;min-width:0"><span class="hint num" style="font-size:11px">'+esc(l.item_code)+'</span><b style="display:block">'+esc(l.item_name)+'</b><span class="hint">Ordered '+esc(l.ordered)+' '+esc(l.unit||'')+' · received '+esc(l.received)+(mt?' · Machine type: '+esc(mt):'')+'</span></span>'+
      '<span class="hint" style="max-width:46%;text-align:right;font-size:12px">'+esc(garWhereNow(l))+'</span></button>'; }).join('')+'</div>';
  const line=lines.find(l=>l.id===garTraceLine);
  if(!line) return h+'<p class="hint">Open an item to see its GRN, approvals, stock, issue and consumed path.</p>';
  let tags=line.tags||[];
  const qrPick='<div class="row" style="gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap"><label style="margin:0;font-weight:600">Show</label><select id="gtr-tag" style="width:auto;min-width:200px"><option value="">All '+tags.length+' QR</option>'+tags.map(t=>'<option value="'+esc(t.id)+'" '+(t.id===garTraceTag?'selected':'')+'>'+esc(t.id)+' · '+esc(garNowOf(t))+'</option>').join('')+'</select></div>';
  if(garTraceTag) tags=tags.filter(t=>t.id===garTraceTag);
  const recs=(line.receipts||[]).filter(r=>!garTraceTag||tags.some(t=>t.grn_no===r.grn_no));
  const qrTable=(L,cols,empty)=>L.length?'<div style="overflow-x:auto;margin-top:6px"><table style="width:100%;min-width:520px;font-size:13px"><thead><tr><th style="text-align:left">QR</th>'+cols.map(c=>'<th style="text-align:left">'+esc(c[0])+'</th>').join('')+'</tr></thead><tbody>'+
      L.map(t=>'<tr class="gtr-qr'+(t.id===d.focus_tag?' focus':'')+'"><td><button class="btn ghost sm" data-tag="'+esc(t.id)+'" style="padding:0;color:var(--indigo)">'+esc(t.id)+'</button></td>'+cols.map(c=>'<td>'+esc(c[1](t)||'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<p class="hint" style="margin:6px 0 0">'+esc(empty)+'</p>';
  const step=(n,title,inner)=>'<div class="gtr-step"><div class="gtr-n">'+n+' · '+esc(title)+'</div><div style="margin-top:6px">'+inner+'</div></div>';
  const arrow='<div class="gtr-arrow">↓</div>';
  const store=tags.filter(t=>t.status==='in_store'), issued=tags.filter(t=>t.issued_at), used=tags.filter(t=>t.consumed_at||t.returned_at), repl=tags.filter(t=>t.replaced_from||t.replaced_by);
  h+=qrPick+[
    step(1,'Purchase order',garFacts([['PO',po.po_no],['Vendor',po.vendor],['Raised',po.raised_at?fmtD(ts(po.raised_at)):''],['Expected',garDay(po.expected_date)],['Item',line.item_name+(line.item_code?' · '+line.item_code:'')],['Machine type',garMachineType(line.item_code)||line.item_type||''],['Ordered',line.ordered+' '+(line.unit||'')],['Rate',line.rate?'₹'+line.rate:''],['Received so far',line.received+' '+(line.unit||'')]])),
    step(2,'GRN',recs.length?recs.map(r=>'<div style="background:#F7F7F4;border-radius:10px;padding:10px 12px;margin-top:8px"><b>'+esc(r.grn_no||'—')+'</b> <span class="hint">'+esc(r.ref||'')+'</span>'+
        garFacts([['Date',garDay(r.grn_date)],['Qty',(r.qty||0)+' '+(line.unit||'')],['Invoice',(r.invoice_no||'—')+(r.invoice_date?' · '+garDay(r.invoice_date):'')],['QR',r.series_from?(r.series_from+(r.series_to&&r.series_to!==r.series_from?' to '+r.series_to:'')):(r.minted?'':'made when approved')],['Taken by',(r.taken_by||'')+(r.taken_at?' · '+fmtDT(ts(r.taken_at)):'')]])+
        garPhotoBtns([{path:r.material_photo,label:'Material'},{path:r.invoice_photo,label:'Invoice'},{path:r.eway_photo,label:'E-way bill'}])+garFileBtns(r.files)+'</div>').join(''):'<p class="hint" style="margin:0">No GRN for this item yet.</p>'),
    step(3,'Approvals',recs.length?recs.map(r=>'<div style="margin-top:6px"><b style="font-size:13px">'+esc(r.grn_no||'—')+'</b>'+garFacts((r.approvals||[]).map(a=>[a.label.replace(/^Approve GRN — /,''),a.status==='done'?(a.by||'')+(a.at?' · '+fmtDT(ts(a.at)):''):a.status==='pending'?'With them now':'Waiting']).concat([['In store',r.minted?'Yes — QR made':'']]))+'</div>').join(''):'<p class="hint" style="margin:0">Approvals start after a GRN.</p>'),
    step(4,'Inventory',qrTable(store,[['Now',garNowOf],['GRN',t=>t.grn_no]],'Nothing is in the warehouse for this item.')),
    step(5,'Issue and allot',qrTable(issued,[['Issued',t=>fmtD(ts(t.issued_at))+(t.issued_to?' · to '+t.issued_to:'')+(t.station_no?' · '+t.station_no:'')+(t.issued_by?' · by '+t.issued_by:'')],['Allotted',t=>t.allotted_at?fmtD(ts(t.allotted_at))+(t.allotted_by?' · '+t.allotted_by:''):'Not allotted']],'Not issued yet.')+
      garPhotoBtns(issued.filter(t=>t.allot_photo).map(t=>({path:t.allot_photo,label:t.id})))),
    step(6,'Consumed and warehouse',qrTable(used,[['Consumed',t=>t.consumed_at?fmtD(ts(t.consumed_at))+(t.consumed_by?' · '+t.consumed_by:'')+(t.consume_remark?' · '+t.consume_remark:''):''],['Warehouse',t=>t.returned_at?fmtD(ts(t.returned_at))+(t.returned_by?' · '+t.returned_by:''):'Not back']],'Not consumed, and not returned to the warehouse.')),
    step(7,'Replaced',repl.length?repl.map(t=>'<div class="hint" style="margin-top:4px"><b>'+esc(t.id)+'</b> '+(t.replaced_from?'replaces '+esc(t.replaced_from):'')+(t.replaced_by?' renewed as '+esc(t.replaced_by):'')+'</div>').join(''):'<p class="hint" style="margin:0">No replacement on this item.</p>')
  ].join(arrow);
  return h;
}

/* v129 — requisition: who is it with at Accounts, choose the accounts person, add an approver at any stage */
function reqManageHTML(r){
  if(r.status!=='In Progress'&&r.status!=='Info Requested') return '';
  const mine=r.requesterId===ME.id||ME.admin||ME.owner; if(!mine) return '<div class="hint" style="margin-top:10px">Accounts: '+esc(acctNames(r))+'</div>';
  const need=acctNeedsChoice(r);
  return '<div class="sep"></div><label>Accounts people'+(need?' <span style="color:var(--stop)">— choose now</span>':'')+'</label><div'+(need?' style="border:1px solid var(--hold);border-radius:var(--r);padding:8px;box-shadow:0 0 0 3px rgba(183,121,31,.18)"':'')+'>'+acctPickHTML('rq-acctp',acctList(r).map(u=>u.id),r.requesterId)+'</div>'+
    ((r.status==='In Progress'&&!r.amendId&&!(r.chainLocked&&!ME.owner))?'<button class="btn sm" id="rq-addappr" style="width:100%;margin-top:10px">＋ Add an approver'+(r.acctPending?' before Accounts':'')+'</button>':'');
}
function reqAddApproverDialog(r){
  const chosen=[];
  modal({title:'Add an approver',
    body:'<p class="hint" style="margin-top:0">'+(r.acctPending?'It is with Accounts now. The people you add sign first, in this order; then it goes back to Accounts.':'The people you add sign after the current approvers, in this order.')+'</p>'+
      '<div id="ra-list" style="margin-top:8px"></div><div id="ra-find" style="margin-top:8px"></div>'+
      '<div style="margin-top:12px"><label for="ra-why">Why</label><input id="ra-why" type="text" placeholder="e.g. Above ₹10,000 — needs HOD sign"></div>'+
      '<div id="ra-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn primary" id="ra-go">Add</button>',
    onOpen:(mv,cl)=>{
      const paint=()=>{ const c=$('#ra-list',mv); c.innerHTML=chainChips(chosen,true); wireChainChips(c,chosen,paint); };
      personPicker($('#ra-find',mv),{placeholder:'Name, employee ID or department',exclude:()=>chosen.concat([r.requesterId]).concat(r.chain.map(s=>s.userId)),onPick:id=>{chosen.push(id);paint();}}); paint();
      $('#ra-go',mv).onclick=async()=>{ const err=$('#ra-err',mv), why=$('#ra-why',mv).value.trim();
        if(!chosen.length) return err.textContent='Pick at least one person.'; if(why.length<4) return err.textContent='Say why, in a few words.';
        $('#ra-go',mv).disabled=true;
        try{ await rpc('requisition_add_approvers',{p_request:r.id,p_users:chosen,p_why:why}); cl(); await load(['legacy','notif']); toast('Added — it goes to '+user(chosen[0]).name+' next.','ok'); render(); }
        catch(e){ $('#ra-go',mv).disabled=false; err.textContent=(e&&e.message||'Could not add.').replace(/^.*?: /,''); } };
    }});
}
/* v130 — Garuda → Admin → Users & access (super admin only) */
let garUserQ='';
/* ============================================================
   v142 (113): Garuda delete — super admin only. Tick rows on a Garuda page,
   or delete by filter / clear everything from Admin → Delete data. The
   server (garuda_delete) decides; a dry run shows the counts first.
   ============================================================ */
let garDelSel=new Set(), garDelF={kind:'po',po:'',station:'',site:'',from:'',to:''}, garDelLog=null, garDelLogBusy=false;
const GDEL_RED='background:var(--stop);color:#fff;border-color:var(--stop)';
function garDelBar(){
  const v=$('#view'); let b=$('#gdel-bar'); const n=garDelSel.size;
  if(!n||!v){ if(b) b.remove(); return; }
  if(!b){ b=document.createElement('div'); b.id='gdel-bar'; b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:84px;z-index:55;background:var(--ink);color:#fff;border-radius:999px;padding:8px 10px 8px 18px;display:flex;gap:10px;align-items:center;box-shadow:0 8px 24px -8px rgba(0,0,0,.5);font-size:13.5px;white-space:nowrap'; v.appendChild(b); }
  b.innerHTML='<b>'+n+' selected</b><button class="btn sm" id="gdel-clear" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.55)">Clear</button><button class="btn sm" id="gdel-go" style="'+GDEL_RED+'">Delete selected</button>';
  $('#gdel-clear',b).onclick=()=>{ garDelSel.clear(); render(); };
  $('#gdel-go',b).onclick=()=>garDelRun({keys:[...garDelSel]});
}
function garDelWire(v){
  if(!ME||!ME.owner) return;
  const rows=$$('tr[data-del]',v), seen=new Set(rows.map(r=>r.dataset.del));
  garDelSel.forEach(k=>{ if(!seen.has(k)) garDelSel.delete(k); });          // only what is on screen can be ticked
  rows.forEach(tr=>{ const td=tr.firstElementChild; if(!td||td.querySelector('.gdel')) return; const k=tr.dataset.del;
    const c=document.createElement('input'); c.type='checkbox'; c.className='gdel'; c.checked=garDelSel.has(k); c.title='Tick to delete'; c.setAttribute('aria-label','Tick to delete');
    c.style.cssText='width:18px;height:18px;margin:0 8px 0 0;vertical-align:middle;accent-color:var(--stop);flex:none';
    c.onclick=e=>e.stopPropagation();
    c.onchange=()=>{ if(c.checked) garDelSel.add(k); else garDelSel.delete(k); rows.forEach(o=>{ if(o.dataset.del===k){ const x=o.querySelector('.gdel'); if(x) x.checked=c.checked; } }); garDelBar(); };
    td.insertBefore(c,td.firstChild); });
  garDelBar();
  // Admin → Delete data
  if(!$('#gdf-go',v)) return;
  const F=garDelF, bind=(id,key)=>{ const el=$('#'+id,v); if(el) el.onchange=()=>{ F[key]=el.value; if(key==='kind') render(); }; };
  bind('gdf-kind','kind'); bind('gdf-po','po'); bind('gdf-stn','station'); bind('gdf-site','site'); bind('gdf-from','from'); bind('gdf-to','to');
  $('#gdf-go',v).onclick=()=>{ $('#gdf-err',v).textContent=''; ['po','station','site','from','to'].forEach(k=>{ const el=$('#gdf-'+(k==='station'?'stn':k),v); if(el) F[k]=el.value; });
    const f={kind:F.kind,po_no:F.po.trim(),station:F.kind==='tag'?F.station.trim():'',site:F.kind==='po'?F.site.trim():'',from:F.from,to:F.to};
    if(!f.po_no&&!f.station&&!f.site&&!f.from&&!f.to){ $('#gdf-err',v).textContent='Choose at least one filter — a PO number, a station, a site or dates.'; return; }
    garDelRun({filter:f}); };
  $('#gda-go',v).onclick=()=>garDelRun({all:true});
  if(garDelLog===null&&!garDelLogBusy){ garDelLogBusy=true;
    SB.from('garuda_delete_log').select('*').order('id',{ascending:false}).limit(50).then(r=>{ garDelLog=(r&&r.data)||[]; garDelLogBusy=false; if(ROUTE.name==='garuda'&&garudaTab==='admin'&&garudaAdminTab==='delete') render(); }); }
}
const garDelCounts=c=>{ const L=[[c.pos,'PO'],[c.grns,'GRN'],[c.qrs,'QR'],[c.history,'history']].filter(x=>Number(x[0])>0).map(x=>x[0]+' '+x[1]); return L.join(' · ')||'—'; };
function garDeleteAdmin(){
  const F=garDelF, opt=(k,l)=>'<option value="'+k+'" '+(F.kind===k?'selected':'')+'>'+l+'</option>';
  let html='<div class="card pad" style="margin-bottom:12px"><h3 style="margin:0 0 4px">Tick and delete</h3><p class="hint" style="margin:0">On <b>Procurement</b>, <b>Inward &amp; GRN</b>, <b>Approvals</b>, <b>Processed</b>, <b>Issue</b>, <b>QR management</b> and <b>History</b> every row has a tick box (only you see it). Tick the rows, then press <b>Delete selected</b>. A PO takes its items, GRNs and QR stickers with it; a GRN takes its QR stickers; a QR takes its history.</p></div>';
  html+='<div class="card pad" style="margin-bottom:12px"><h3 style="margin:0 0 4px">Delete by filter</h3><p class="hint" style="margin:0 0 10px">Everything that matches is counted first; nothing is deleted until you confirm with your PIN.</p>'+
    '<div class="grid g2" style="gap:10px"><div><label for="gdf-kind">What to delete</label><select id="gdf-kind">'+opt('po','Purchase orders (with their GRNs and QRs)')+opt('grn','GRNs (with their QRs)')+opt('tag','QR stickers')+'</select></div>'+
    '<div><label for="gdf-po">PO number</label><input id="gdf-po" type="text" value="'+esc(F.po)+'" placeholder="Exact PO number" autocomplete="off"></div>'+
    (F.kind==='tag'?'<div><label for="gdf-stn">Station</label><input id="gdf-stn" type="text" list="gdf-stn-dl" value="'+esc(F.station)+'" placeholder="Station number" autocomplete="off"><datalist id="gdf-stn-dl">'+(DB.garudaStations||[]).map(x=>'<option value="'+esc(x.no)+'">'+esc(x.name)+'</option>').join('')+'</datalist></div>':'')+
    (F.kind==='po'?'<div><label for="gdf-site">Site</label><input id="gdf-site" type="text" value="'+esc(F.site)+'" placeholder="Site on the PO" autocomplete="off"></div>':'')+
    '<div><label for="gdf-from">'+(F.kind==='po'?'Raised':F.kind==='grn'?'GRN taken':'QR made')+' from</label><input id="gdf-from" type="date" value="'+esc(F.from)+'"></div>'+
    '<div><label for="gdf-to">to</label><input id="gdf-to" type="date" value="'+esc(F.to)+'"></div></div>'+
    '<div class="row" style="margin-top:12px;gap:10px;align-items:center"><button class="btn" id="gdf-go" style="'+GDEL_RED+'">Count and delete…</button><span id="gdf-err" class="hint" style="color:var(--stop)"></span></div></div>';
  html+='<div class="card pad" style="margin-bottom:12px;border-color:var(--stop)"><h3 style="margin:0 0 4px">Clear all Garuda data</h3><p class="hint" style="margin:0 0 10px">Removes every PO, GRN, QR sticker and history entry — a fresh start. The Item and Station masters stay, and so do the SETU approval files.</p><button class="btn" id="gda-go" style="'+GDEL_RED+'">Clear all Garuda data…</button></div>';
  const L=garDelLog;
  html+='<div class="card"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line)"><div><b>Delete log</b><div class="hint">Only you can see this.</div></div></div>'+
    (L===null?'<p class="hint" style="padding:14px 16px;margin:0">Loading…</p>':!L.length?'<p class="hint" style="padding:14px 16px;margin:0">Nothing has been deleted yet.</p>':
    '<table class="cards"><thead><tr><th>When</th><th>What</th><th>Deleted</th><th>Reason</th></tr></thead><tbody>'+L.map(x=>'<tr><td class="hint meta">'+esc(fmtDT(ts(x.at)))+'<br>'+esc(x.by_name||'')+'</td><td>'+esc(x.scope==='all'?'All Garuda data':x.scope==='filter'?'By filter':'Selected rows')+(x.scope!=='all'&&x.detail?'<div class="hint" style="word-break:break-word">'+esc(String(x.detail).slice(0,220))+'</div>':'')+'</td><td class="num hint">'+esc(garDelCounts(x.counts||{}))+'</td><td class="hint">'+esc(x.why||'—')+'</td></tr>').join('')+'</tbody></table>')+'</div>';
  return html;
}
async function garDelRun(o){
  const args=(dry,pin,conf,why)=>({p_keys:o.keys||null,p_filter:o.filter||null,p_all:!!o.all,p_pin:pin||'',p_confirm:conf||'',p_why:why||'',p_dry:dry});
  let c; try{ busy(true); c=((await rpc('garuda_delete',args(true)))||{}).counts||{}; busy(false); }catch(e){ busy(false); return fail(e); }
  const N=k=>Number(c[k])||0;
  if(!(N('po_lines')+N('grn_lines')+N('qrs')+N('history')+N('garuda_files'))) return toast('Nothing matches — there is nothing to delete.','bad');
  const li=(n,one,many)=>n?'<li><b class="num">'+n+'</b> '+(n===1?one:many)+'</li>':'';
  const kept=N('setu_files_kept');
  modal({title:o.all?'Clear all Garuda data':'Delete from Garuda',
    body:'<p style="margin:0 0 8px">This will delete, for good:</p><ul id="gdel-list" style="margin:0 0 10px 18px;padding:0;line-height:1.7">'+li(N('pos'),'purchase order','purchase orders')+li(N('po_lines'),'PO item line','PO item lines')+li(N('grns'),'GRN','GRNs')+li(N('qrs'),'QR sticker','QR stickers')+li(N('history'),'history entry','history entries')+li(N('garuda_files'),'Garuda-only file (Direct PO)','Garuda-only files (Direct PO)')+'</ul>'+
      (kept?'<p class="hint" style="margin:0 0 10px">'+kept+' SETU approval file'+(kept===1?' is':'s are')+' kept. Delete '+(kept===1?'it':'them')+' separately in SETU if you want.</p>':'')+
      '<p class="hint" style="margin:0 0 10px">Item and Station masters are not touched. A printed sticker of a deleted QR will scan as “not found”. <b>This cannot be undone.</b></p>'+
      '<label for="gdel-why">Reason (optional — kept in your delete log)</label><input id="gdel-why" type="text" maxlength="200" autocomplete="off">'+
      (o.all?'<label for="gdel-conf" style="margin-top:10px">Type DELETE to confirm</label><input id="gdel-conf" type="text" autocomplete="off" style="text-transform:uppercase">':'')+
      '<div id="gdel-err" class="hint" style="color:var(--stop);margin-top:8px"></div>',
    footer:'<button class="btn" data-x>Cancel</button><button class="btn" id="gdel-yes" style="'+GDEL_RED+'">Delete for good</button>',
    onOpen:(m,close)=>{ $('#gdel-yes',m).onclick=()=>{
      const why=$('#gdel-why',m).value.trim(), conf=o.all?$('#gdel-conf',m).value.trim().toUpperCase():'';
      if(o.all&&conf!=='DELETE'){ $('#gdel-err',m).textContent='Type DELETE to confirm.'; return; }
      close(); setTimeout(()=>confirmPin(o.all?'clear all Garuda data':'delete this Garuda data',async pin=>{
        const r=await rpc('garuda_delete',args(false,pin,conf,why));
        const paths=(r&&r.paths)||[]; if(paths.length){ try{ await SB.storage.from('documents').remove(withThumbs(paths)); }catch(_){} }
        garDelSel.clear(); garDelLog=null; _garIdx=null;
        try{ await loadGaruda(true); }catch(_){} try{ await loadDock(true); }catch(_){} try{ await load(['flows']); }catch(_){}
        toast('Deleted from Garuda: '+garDelCounts((r&&r.counts)||c)+'.','ok'); if(ROUTE.name==='garuda') render();
      }),0); }; }});
}
const garUsers=()=>DB.users.filter(u=>u.active&&(u.garudaAccess||u.garudaStore||u.garudaSite||u.cngPo||u.cngIndent||u.unit==='CNG'||(u.deptsVisible||[]).indexOf('CNG')>-1||u.admin||u.owner));
function garAdminTabs(tab){ return '<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:14px"><button class="btn sm '+(tab==='users'?'primary':'')+'" data-admtab="users">Users &amp; access</button><button class="btn sm '+(tab==='items'?'primary':'')+'" data-admtab="items">Item master</button><button class="btn sm '+(tab==='stations'?'primary':'')+'" data-admtab="stations">Station master</button><button class="btn sm '+(tab==='delete'?'primary':'')+'" data-admtab="delete">Delete data</button></div>'; }
const garPagesCount=u=>Array.isArray(u.garudaPages)?u.garudaPages.length:GAR_ALL().length;
function garUsersAdmin(){
  const q=garUserQ.trim().toLowerCase();
  let L=garUsers().slice().sort((a,b)=>a.name.localeCompare(b.name));
  if(q) L=L.filter(u=>(u.name+' '+(u.empId||'')+' '+(u.dept||'')+' '+(u.role||'')).toLowerCase().includes(q));
  const roles=u=>[u.owner?'Super admin':u.admin?'Admin':'',u.garudaStore?'Store':'',u.garudaSite?'Site':'',u.cngPo?'Raise CNG PO/WO':'',u.cngIndent?'Raise CNG indent':'',u.unit==='CNG'?'CNG dept':'',u.garudaAccess?'Garuda access':''].filter(Boolean);
  return '<div class="card pad" style="margin-bottom:12px"><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><b style="flex:1">Add a person to Garuda</b></div><div id="gu-add" style="margin-top:8px"></div>'+
      '<div class="hint" style="margin-top:6px">They get Garuda access with every page; untick pages after.</div></div>'+
    '<div class="card"><div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line);gap:8px"><input id="gu-q" type="text" placeholder="Search name, employee ID, department" value="'+esc(garUserQ)+'" style="flex:1;min-width:0"><span class="tag t-prog" style="align-self:center">'+L.length+'</span></div>'+
    '<table class="cards"><thead><tr><th>Person</th><th>Roles</th><th>Pages</th><th></th></tr></thead><tbody>'+
    (L.length?L.map(u=>'<tr><td><b>'+esc(u.name)+'</b><div class="hint">'+esc(u.role||'')+(u.dept?' · '+esc(u.dept):'')+(u.empId?' · '+esc(u.empId):'')+'</div></td>'+
      '<td>'+roles(u).map(r=>'<span class="tag t-wait" style="font-size:10.5px;margin:1px">'+esc(r)+'</span>').join(' ')+'</td>'+
      '<td class="num">'+(u.owner?'All':garPagesCount(u)+' / '+GAR_ALL().length)+'</td>'+
      '<td style="text-align:right">'+(u.owner?'<span class="hint">always all</span>':'<button class="btn sm" data-guedit="'+u.id+'">Edit</button>')+'</td></tr>').join('')
      :'<tr><td colspan="4"><div class="empty" style="padding:16px"><p class="hint">Nobody matches.</p></div></td></tr>')+'</tbody></table></div>';
}
function wireGarUsers(v){
  if(!$('#gu-q',v)) return;
  $('#gu-q',v).oninput=e=>{ garUserQ=e.target.value; const pos=e.target.selectionStart; render(); const el=$('#gu-q'); if(el){ el.focus(); try{ el.setSelectionRange(pos,pos); }catch(_){} } };
  personPicker($('#gu-add',v),{placeholder:'Search anyone in SETU',exclude:()=>garUsers().map(u=>u.id),onPick:async id=>{
    try{ await rpc('set_garuda_access',{p_user:id,p_on:true}); await load(['people']); toast(user(id).name+' added to Garuda.','ok'); render(); setTimeout(()=>garUserDialog(user(id)),0); }catch(e){ fail(e); } }});
  $$('[data-guedit]',v).forEach(b=>b.onclick=()=>garUserDialog(user(b.dataset.guedit)));
}
function garUserDialog(u){
  if(!u||!u.id||!ME.owner) return;
  const all=GAR_ALL(), on=new Set(Array.isArray(u.garudaPages)?u.garudaPages:all.map(c=>c[0]));
  const tick=(id,lbl,hint,val)=>'<label style="display:flex;align-items:flex-start;gap:9px;margin:6px 0"><input type="checkbox" id="'+id+'" style="width:auto;margin-top:3px" '+(val?'checked':'')+'><span><b>'+esc(lbl)+'</b>'+(hint?'<div class="hint">'+esc(hint)+'</div>':'')+'</span></label>';
  modal({title:'Garuda — '+u.name,
    body:tick('gu-acc','Garuda access','Can open Garuda.',u.garudaAccess||u.unit==='CNG')+(u.unit==='CNG'&&!u.garudaAccess?'<div class="hint" style="margin:-2px 0 6px 26px">In the CNG department, so Garuda opens for them anyway — use the page ticks below to limit what they see.</div>':'')+
      '<div class="sep"></div><b style="font-size:14px">Roles</b>'+
      tick('gu-store','Store','Issues QRs out and accepts returns.',u.garudaStore)+tick('gu-site','Site','Allots (fits) and consumes at the station.',u.garudaSite)+tick('gu-po','Can raise CNG PO/WO','Raises direct POs in Garuda and creates the PO/WO on CNG files.',u.cngPo)+tick('gu-ind','Can raise CNG indent','Raises a CNG indent on Raise a request.',u.cngIndent)+
      '<div class="sep"></div><div class="row" style="gap:8px;align-items:center"><b style="font-size:14px;flex:1">Pages</b><button type="button" class="btn sm" id="gu-allp">All pages</button><button type="button" class="btn sm" id="gu-nonep">None</button></div>'+
      '<div class="grid g2" style="gap:2px 12px;margin-top:6px">'+all.map(c=>'<label style="display:flex;align-items:center;gap:8px;margin:4px 0"><input type="checkbox" class="gu-pg" value="'+c[0]+'" style="width:auto" '+(on.has(c[0])?'checked':'')+'> '+esc(c[1])+'</label>').join('')+'</div>'+
      '<div class="hint" style="margin-top:6px">The server enforces these: without a page, its lists come back empty and its actions are refused.</div>'+
      '<div id="gu-err" style="color:var(--stop);font-size:13px;margin-top:8px"></div>',
    footer:'<button class="btn bad" id="gu-remove" style="margin-right:auto">Remove from Garuda</button><button class="btn" data-x>Cancel</button><button class="btn primary" id="gu-save">Save</button>',
    onOpen:(mv,cl)=>{
      $('#gu-allp',mv).onclick=()=>$$('.gu-pg',mv).forEach(x=>x.checked=true);
      $('#gu-nonep',mv).onclick=()=>$$('.gu-pg',mv).forEach(x=>x.checked=false);
      $('#gu-save',mv).onclick=async()=>{ const err=$('#gu-err',mv); $('#gu-save',mv).disabled=true;
        try{ const acc=$('#gu-acc',mv).checked, st=$('#gu-store',mv).checked, si=$('#gu-site',mv).checked, po=$('#gu-po',mv).checked;
          const pages=$$('.gu-pg',mv).filter(x=>x.checked).map(x=>x.value);
          if(acc!==!!u.garudaAccess) await rpc('set_garuda_access',{p_user:u.id,p_on:acc});
          if(st!==!!u.garudaStore||si!==!!u.garudaSite) await rpc('set_garuda_role',{p_user:u.id,p_store:st,p_site:si});
          if(po!==!!u.cngPo) await rpc('set_cng_po',{p_user:u.id,p_on:po});
          if($('#gu-ind',mv)&&$('#gu-ind',mv).checked!==!!u.cngIndent) await rpc('set_cng_indent',{p_user:u.id,p_on:$('#gu-ind',mv).checked});
          await rpc('set_garuda_pages',{p_user:u.id,p_pages:pages.length===all.length?null:pages});
          cl(); await load(['people']); toast('Garuda access saved for '+u.name+'.','ok'); render(); }
        catch(e){ $('#gu-save',mv).disabled=false; err.textContent=(e&&e.message||'Could not save.').replace(/^.*?: /,''); } };
      $('#gu-remove',mv).onclick=async()=>{ try{ await rpc('set_garuda_access',{p_user:u.id,p_on:false}); if(u.garudaStore||u.garudaSite) await rpc('set_garuda_role',{p_user:u.id,p_store:false,p_site:false}); if(u.cngPo) await rpc('set_cng_po',{p_user:u.id,p_on:false});
          cl(); await load(['people']); toast(u.name+' removed from Garuda'+(u.unit==='CNG'?' (still opens it as CNG department — untick pages to limit)':'')+'.','ok'); render(); }
        catch(e){ $('#gu-err',mv).textContent=(e&&e.message||'Could not remove.').replace(/^.*?: /,''); } };
    }});
}
(async function boot(){
  // If a session looks stored, raise the splash at once so the sign-in page never
  // flashes (and can't be tapped) while the token is restored. Departments are
  // public reference data, loaded with everyone else after sign-in (paintSignIn
  // falls back to the seeded list), so there's no need to fetch them up front.
  try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k&&k.indexOf('sb-')===0&&/-auth-token$/.test(k)){ showSplash('Signing you in…'); break; } } }catch(e){}
  SB.auth.onAuthStateChange((event,session)=>{
    if(session&&session.user&&session.user.email) AUTH_EMAIL=session.user.email;
    if(event==='SIGNED_OUT'){ leave(); return }
    if(event==='PASSWORD_RECOVERY'&&session){
      recovering=true;
      newPasswordDialog({title:'Set your new password',intro:'You arrived from a reset link. Choose a new password to finish.',
        onDone:()=>{ recovering=false; if(!ME) enter(session) }});
      return;
    }
    if(session&&!ME&&!recovering) enter(session);
  });
  const _pubTag=(location.hash.match(/^#g\/(.+)$/)||[])[1];   // a scanned public QR link
  gpOwnerWire();   // owner's Change type / Delete buttons on gate-pass cards (one listener for the whole app)
  const {data:{session}}=await SB.auth.getSession();
  if(session) enter(session);
  else if(_pubTag){ hideSplash(); garPublicView(decodeURIComponent(_pubTag)); }
  else { hideSplash(); paintSignIn(); }
})();



/* ============================================================
   v133 — Celebrations & Fun (105): welcome screen, thought of the day,
   festive theme, Diwali selfie frame, funny notifications + GIFs.
   Everything is decided by the server (fun_state); the app only paints it.
   ============================================================ */
let FUN={welcome:null,thought:null,theme:null,selfie:false,funny:false};
async function loadFun(){ try{ const st=await rpc('fun_state'); if(st&&typeof st==='object') FUN=st; }catch(e){} funApplyTheme(); }
function funApplyTheme(){ document.body.classList.toggle('theme-diwali',FUN.theme==='diwali'); }
function funThoughtHTML(){ return '<div class="card pad fun-thought"><span class="fun-bulb">💡</span><div><div class="hint" style="letter-spacing:.08em;text-transform:uppercase;font-size:11px">Thought of the day</div><div class="fun-thought-txt">'+esc(FUN.thought)+'</div></div></div>'; }
/* the welcome screen: once a day while it is on */
function funWelcomeMaybe(){
  const w=FUN.welcome; if(!w) return;
  const key=istToday()+':'+w.ver; let seen=''; try{ seen=localStorage.getItem('fun_welcome_seen')||''; }catch(e){}
  if(seen===key) return;
  setTimeout(()=>{ if($('.veil')) { setTimeout(funWelcomeMaybe,4000); return; } try{ localStorage.setItem('fun_welcome_seen',key); }catch(e){} funWelcomeShow(w); },700);
}
async function funWelcomeImage(ver){
  let c=null; try{ c=JSON.parse(localStorage.getItem('fun_wimg')||'null'); }catch(e){}
  if(c&&c.ver===ver&&c.data) return c.data;
  try{ const d=await rpc('fun_welcome_image'); if(d){ try{ localStorage.setItem('fun_wimg',JSON.stringify({ver,data:d})); }catch(e){} return d; } }catch(e){}
  return '';
}
function funWelcomeShow(w,preview){
  modal({title:'',cls:'fun-welcome',body:'<div class="fun-wel"><div class="fun-wel-img" id="fw-img"></div><h2>'+esc(w.title||'Welcome')+'</h2>'+(w.text?'<p>'+esc(w.text).replace(/\n/g,'<br>')+'</p>':'')+'</div>',
    footer:'<button class="btn primary" data-x style="width:100%">'+(preview?'Close preview':'Let’s go')+'</button>',
    onOpen:async(v)=>{ if(!w.has_img) return; const d=preview&&w.data?w.data:await funWelcomeImage(w.ver); const box=$('#fw-img',v); if(d&&box) box.innerHTML='<img src="'+esc(d)+'" alt="">'; }});
}
/* golden Diwali frame on a selfie canvas — the middle (the face) is untouched */
function sfFestiveFrame(ctx,w,h){
  const m=Math.min(w,h), b=Math.max(10,Math.round(m*0.045));
  const g=ctx.createLinearGradient(0,0,w,h); g.addColorStop(0,'#F7C94B'); g.addColorStop(.5,'#B8441F'); g.addColorStop(1,'#F7C94B');
  ctx.save(); ctx.fillStyle=g;
  ctx.fillRect(0,0,w,b); ctx.fillRect(0,h-b,w,b); ctx.fillRect(0,0,b,h); ctx.fillRect(w-b,0,b,h);
  ctx.strokeStyle='rgba(255,255,255,.75)'; ctx.lineWidth=Math.max(1,Math.round(b*0.18)); ctx.strokeRect(b*1.5,b*1.5,w-b*3,h-b*3);
  const fs=Math.round(m*0.085); ctx.font=fs+'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; ctx.textBaseline='middle'; ctx.textAlign='center';
  const o=b*1.1+fs*0.55; [[o,o],[w-o,o],[o,h-o],[w-o,h-o]].forEach(([x,y])=>ctx.fillText('🪔',x,y));
  const rh=Math.round(m*0.075), rw=Math.round(w*0.46), rx=(w-rw)/2, ry=h-b-rh-Math.round(m*0.02);
  ctx.fillStyle='rgba(122,31,31,.78)'; ctx.beginPath(); ctx.roundRect?ctx.roundRect(rx,ry,rw,rh,rh/2):ctx.rect(rx,ry,rw,rh); ctx.fill();
  ctx.fillStyle='#FFE7A3'; ctx.font='bold '+Math.round(rh*0.5)+'px -apple-system,"Segoe UI",Roboto,sans-serif'; ctx.fillText('✨ Happy Diwali ✨',w/2,ry+rh/2+1);
  ctx.restore();
}
/* ---------------- the owner's page ---------------- */
const FUN_KINDS=[['any','Any notification'],['landed','File reached my desk'],['flow','ALDS / CNG step'],['remind','Reminder'],['approved','Approved'],['nudge','Nudge'],['gate','Gate pass'],['reply','Reply'],['info','Asked for more'],['task','Task given']];
let funS=null;
function viewFun(){ head('Celebrations & Fun','Welcome screen, thought of the day, festive theme, selfie frame and funny mode — owner only'); return '<div id="fun-root"><div class="card pad hint">Loading…</div></div>'; }
async function wireFun(v){
  const root=$('#fun-root',v);
  try{ funS=await rpc('fun_settings_get'); }catch(e){ root.innerHTML='<div class="card pad"><b>Could not open.</b><div class="hint">'+esc((e&&e.message)||'')+'</div></div>'; return; }
  funPaint(root);
}
const funDate=(id,val,label)=>'<div><label for="'+id+'">'+label+' <span class="hint" style="font-weight:400">optional</span></label><input type="date" id="'+id+'" value="'+esc(val||'')+'"></div>';
const funOn=(id,on,label,hint)=>'<label class="fun-switch"><input type="checkbox" id="'+id+'" '+(on?'checked':'')+'><span><b>'+label+'</b>'+(hint?'<div class="hint">'+hint+'</div>':'')+'</span></label>';
const funDates=(k,S)=>'<div class="grid g2" style="gap:10px;margin-top:10px">'+funDate(k+'-from',S[k+'_from'],'From')+funDate(k+'-to',S[k+'_to'],'To')+'</div><div class="hint" style="margin-top:4px">Leave the dates empty to keep it on until you switch it off. Dates are Indian time.</div>';
function funPaint(root){
  const S=funS, live=d=>d?'<span class="tag t-ok" style="margin-left:8px">ON now</span>':'<span class="tag" style="margin-left:8px">off</span>';
  root.innerHTML=
    '<div class="card pad fun-sec"><h3>1. Welcome screen'+live(FUN.welcome)+'</h3><p class="hint">Shown once a day to everyone when they open SETU, while it is on.</p>'+
      funOn('fw-on',S.welcome_on,'Show the welcome screen')+funDates('welcome',S)+
      '<div style="margin-top:10px"><label for="fw-title">Title</label><input type="text" id="fw-title" maxlength="80" value="'+esc(S.welcome_title||'')+'" placeholder="Happy Diwali from Confidence Group"></div>'+
      '<div style="margin-top:10px"><label for="fw-text">Message</label><textarea id="fw-text" rows="3" maxlength="600" placeholder="A few warm lines…">'+esc(S.welcome_text||'')+'</textarea></div>'+
      '<div style="margin-top:10px"><label>Picture <span class="hint" style="font-weight:400">optional — a banner, poster or photo</span></label><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" id="fw-pick">'+(S.has_img?'Change picture':'Add a picture')+'</button>'+(S.has_img?'<button class="btn sm" id="fw-rmimg" style="color:var(--stop)">Remove picture</button>':'')+'<span class="hint" id="fw-imghint">'+(S.has_img?'A picture is set.':'')+'</span></div><input type="file" id="fw-file" accept="image/*" style="display:none"></div>'+
      '<div class="row" style="gap:8px;margin-top:12px"><button class="btn" id="fw-preview">Preview</button><button class="btn primary" id="fw-save" style="margin-left:auto">Save welcome</button></div><div class="hint" id="fw-err" style="color:var(--stop)"></div></div>'+
    '<div class="card pad fun-sec"><h3>2. Thought of the day'+live(FUN.thought)+'</h3><p class="hint">One line per row. A different line shows each day, in turn, on the Dashboard and Gate Pass screens.</p>'+
      funOn('ft-on',S.thought_on,'Show a thought of the day')+
      '<div style="margin-top:10px"><textarea id="ft-list" rows="6" placeholder="One thought per line">'+esc((S.thoughts||[]).join('\n'))+'</textarea></div>'+
      '<div class="row" style="gap:8px;margin-top:12px"><span class="hint" id="ft-today"></span><button class="btn primary" id="ft-save" style="margin-left:auto">Save thoughts</button></div><div class="hint" id="ft-err" style="color:var(--stop)"></div></div>'+
    '<div class="card pad fun-sec"><h3>3. Festive theme'+live(FUN.theme)+'</h3><p class="hint">The Diwali look — warm colours, a diya garland on the top bar. Off = the normal SETU look.</p>'+
      funOn('fh-on',S.theme_on,'Diwali theme')+funDates('theme',S)+
      '<div class="row" style="gap:8px;margin-top:12px"><button class="btn primary" id="fh-save" style="margin-left:auto">Save theme</button></div><div class="hint" id="fh-err" style="color:var(--stop)"></div></div>'+
    '<div class="card pad fun-sec"><h3>4. Diwali selfie frame'+live(FUN.selfie)+'</h3><p class="hint">A golden frame with diyas on <b>gate-pass selfies only</b>, and only on the days you keep this on. The face stays clear, so the photo remains proof of who signed.</p>'+
      funOn('fs-on',S.selfie_on,'Selfie frame on gate-pass selfies')+funDates('selfie',S)+
      '<div class="row" style="gap:8px;margin-top:12px"><button class="btn" id="fs-preview">See the frame</button><button class="btn primary" id="fs-save" style="margin-left:auto">Save selfie frame</button></div><div class="hint" id="fs-err" style="color:var(--stop)"></div></div>'+
    '<div class="card pad fun-sec"><h3>5. Funny mode'+live(FUN.funny)+'</h3><p class="hint">While on, notifications carry a filmy one-liner with emojis (and a GIF if you have picked some below). Rejections and amendments always stay plain. Staff cannot switch this themselves.</p>'+
      funOn('ff-on',S.funny_on,'Funny mode for everyone')+funDates('funny',S)+
      '<div style="margin-top:14px"><label>Always funny — these people get it even when the switch above is off</label><div id="ff-list"></div><div id="ff-find" style="margin-top:6px"></div></div>'+
      '<div style="margin-top:12px"><label>See a sample line</label><div class="row" style="gap:6px;flex-wrap:wrap">'+FUN_KINDS.filter(k=>k[0]!=='any').map(k=>'<button class="btn sm" data-fl="'+k[0]+'">'+esc(k[1])+'</button>').join('')+'</div><div class="fun-sample" id="ff-sample"></div></div>'+
      '<div class="row" style="gap:8px;margin-top:12px"><button class="btn primary" id="ff-save" style="margin-left:auto">Save funny mode</button></div><div class="hint" id="ff-err" style="color:var(--stop)"></div></div>'+
    '<div class="card pad fun-sec"><h3>6. GIFs <span class="hint" style="font-weight:400">(Tenor or GIPHY)</span></h3><p class="hint">Pick GIFs here; funny mode attaches a random one of the matching kind to each notification. The key is kept on the server and is never shown to staff.</p>'+
      '<div class="grid g2" style="gap:10px"><div><label for="fg-prov">Provider</label><select id="fg-prov"><option value="">— none —</option><option value="tenor" '+(S.gif_provider==='tenor'?'selected':'')+'>Tenor</option><option value="giphy" '+(S.gif_provider==='giphy'?'selected':'')+'>GIPHY</option></select></div>'+
      '<div><label for="fg-key">API key</label><input type="text" id="fg-key" autocomplete="off" value="'+esc(S.gif_key||'')+'" placeholder="Paste the key from the provider’s site"></div></div>'+
      '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn sm" id="fg-savekey">Save provider & key</button><button class="btn sm" id="fg-net">Check network</button><span class="hint" id="fg-nethint"></span></div>'+
      '<div class="sep"></div><div class="grid g2" style="gap:10px"><div><label for="fg-q">Search GIFs</label><input type="text" id="fg-q" placeholder="e.g. Hera Pheri, Mogambo, thumbs up"></div><div><label for="fg-kind">Use for</label><select id="fg-kind">'+FUN_KINDS.map(k=>'<option value="'+k[0]+'">'+esc(k[1])+'</option>').join('')+'</select></div></div>'+
      '<div class="row" style="gap:8px;margin-top:8px"><button class="btn sm primary" id="fg-go">Search</button><span class="hint" id="fg-hint">Tap a result to add it.</span></div><div class="fun-gifgrid" id="fg-res"></div>'+
      '<div class="sep"></div><label>Chosen GIFs</label><div id="fg-list"></div></div>';
  funWire(root);
}
function funWire(root){
  const S=funS, errOf=id=>$('#'+id,root);
  const save=async(patch,errId,btnId)=>{ const err=errOf(errId); err.textContent=''; const b=$('#'+btnId,root); if(b) b.disabled=true;
    try{ await rpc('fun_settings_save',{p:patch}); funS=await rpc('fun_settings_get'); await loadFun(); toast('Saved.','ok'); funPaint(root); }
    catch(e){ err.textContent=(e&&e.message||'Could not save.').replace(/^.*?: /,''); if(b) b.disabled=false; } };
  const val=id=>{ const el=$('#'+id,root); return el?el.value:''; }, chk=id=>!!($('#'+id,root)&&$('#'+id,root).checked);
  // 1 welcome
  let newImg=undefined;
  $('#fw-pick',root).onclick=()=>$('#fw-file',root).click();
  $('#fw-file',root).onchange=async()=>{ const f=$('#fw-file',root).files[0]; if(!f) return;
    try{ const blob=await downscaleToJpeg(f,900,0.8); if(blob.size>320000){ const b2=await downscaleToJpeg(f,640,0.7); newImg=await blobToDataURL(b2); } else newImg=await blobToDataURL(blob);
      $('#fw-imghint',root).textContent='New picture ready — tap Save welcome.'; }catch(e){ $('#fw-imghint',root).textContent='Could not read that picture.'; } };
  if($('#fw-rmimg',root)) $('#fw-rmimg',root).onclick=()=>{ newImg=''; $('#fw-imghint',root).textContent='Picture will be removed when you save.'; };
  $('#fw-preview',root).onclick=()=>funWelcomeShow({title:val('fw-title'),text:val('fw-text'),has_img:newImg!==undefined?!!newImg:S.has_img,ver:S.welcome_ver,data:newImg},true);
  $('#fw-save',root).onclick=()=>{ const p={welcome_on:chk('fw-on'),welcome_from:val('welcome-from'),welcome_to:val('welcome-to'),welcome_title:val('fw-title').trim(),welcome_text:val('fw-text').trim()}; if(newImg!==undefined) p.welcome_img=newImg; save(p,'fw-err','fw-save'); };
  // 2 thought
  const todayLine=()=>{ const L=val('ft-list').split('\n').map(x=>x.trim()).filter(Boolean); const d=new Date(Date.now()+5.5*3600e3), doy=Math.floor((d-Date.UTC(d.getUTCFullYear(),0,0))/864e5);
    $('#ft-today',root).textContent=L.length?'Today’s line: “'+L[doy%L.length]+'”':'No lines yet.'; };
  todayLine(); $('#ft-list',root).oninput=todayLine;
  $('#ft-save',root).onclick=()=>save({thought_on:chk('ft-on'),thoughts:val('ft-list').split('\n').map(x=>x.trim()).filter(Boolean)},'ft-err','ft-save');
  // 3 theme
  $('#fh-save',root).onclick=()=>save({theme_on:chk('fh-on'),theme_from:val('theme-from'),theme_to:val('theme-to'),theme:'diwali'},'fh-err','fh-save');
  // 4 selfie frame
  $('#fs-preview',root).onclick=()=>{ const cv=document.createElement('canvas'); cv.width=480; cv.height=640; const c=cv.getContext('2d'); c.fillStyle='#d9d4cc'; c.fillRect(0,0,480,640);
    c.fillStyle='#b8a999'; c.beginPath(); c.arc(240,290,110,0,Math.PI*2); c.fill(); c.fillStyle='#8b7b6a'; c.beginPath(); c.ellipse(240,560,170,120,0,0,Math.PI*2); c.fill(); sfFestiveFrame(c,480,640);
    modal({title:'The Diwali selfie frame',body:'<img src="'+cv.toDataURL('image/jpeg',0.85)+'" alt="" style="width:100%;border-radius:12px"><p class="hint" style="margin-top:8px">The person stays in the middle; only the edges are decorated.</p>',footer:'<button class="btn primary" data-x style="width:100%">Close</button>'}); };
  $('#fs-save',root).onclick=()=>save({selfie_on:chk('fs-on'),selfie_from:val('selfie-from'),selfie_to:val('selfie-to')},'fs-err','fs-save');
  // 5 funny mode
  const always=(S.funny_always||[]).slice();
  const paintAlways=()=>{ $('#ff-list',root).innerHTML=always.length?always.map(id=>{ const u=user(id); return '<span class="chip">'+esc(u.name)+' <button type="button" class="chip-x" data-rmf="'+id+'" aria-label="Remove">×</button></span>'; }).join(''):'<div class="hint">Nobody yet.</div>';
    $$('[data-rmf]',root).forEach(b=>b.onclick=()=>{ always.splice(always.indexOf(b.dataset.rmf),1); paintAlways(); }); };
  paintAlways(); personPicker($('#ff-find',root),{placeholder:'Add a person who is always funny',exclude:()=>always,onPick:id=>{ always.push(id); paintAlways(); }});
  $$('[data-fl]',root).forEach(b=>b.onclick=async()=>{ try{ const l=await rpc('fun_line_preview',{p_kind:b.dataset.fl}); $('#ff-sample',root).textContent=l||'(this kind stays plain)'; }catch(e){ $('#ff-sample',root).textContent='Could not fetch a sample.'; } });
  $('#ff-save',root).onclick=()=>save({funny_on:chk('ff-on'),funny_from:val('funny-from'),funny_to:val('funny-to'),funny_always:always},'ff-err','ff-save');
  // 6 gifs
  $('#fg-savekey',root).onclick=()=>save({gif_provider:val('fg-prov'),gif_key:val('fg-key').trim()},'fg-hint','fg-savekey');
  const search=async q=>{ const prov=val('fg-prov'), key=val('fg-key').trim(); if(!prov||!key) throw new Error('Choose a provider and paste its key first.');
    const u=prov==='tenor'?'https://tenor.googleapis.com/v2/search?q='+encodeURIComponent(q)+'&key='+encodeURIComponent(key)+'&client_key=setu&limit=16&contentfilter=medium&media_filter=gif,tinygif'
      :'https://api.giphy.com/v1/gifs/search?api_key='+encodeURIComponent(key)+'&q='+encodeURIComponent(q)+'&limit=16&rating=pg';
    const ctl=new AbortController(); const t=setTimeout(()=>ctl.abort(),9000);
    let r; try{ r=await fetch(u,{signal:ctl.signal}); } finally{ clearTimeout(t); }
    if(!r.ok) throw new Error(r.status===401||r.status===403?'The key was refused by '+(prov==='tenor'?'Tenor':'GIPHY')+'.':'The provider answered '+r.status+'.');
    const j=await r.json();
    return prov==='tenor'?(j.results||[]).map(x=>({url:(x.media_formats.gif||{}).url,thumb:(x.media_formats.tinygif||x.media_formats.gif||{}).url,caption:x.content_description||''})).filter(x=>x.url)
      :(j.data||[]).map(x=>({url:(x.images.downsized||x.images.original||{}).url,thumb:(x.images.fixed_height_small||x.images.fixed_height||{}).url,caption:x.title||''})).filter(x=>x.url); };
  $('#fg-net',root).onclick=async()=>{ const h=$('#fg-nethint',root); h.textContent='Checking…'; try{ const res=await search('hello'); h.textContent='Reachable from this network — '+res.length+' results came back.'; }catch(e){ h.textContent=(e.name==='AbortError'||/Failed to fetch|NetworkError/i.test(String(e.message)))?'Blocked or unreachable from this network (the office firewall may be stopping it). Try from the phone on mobile data.':(e.message||'Could not check.'); } };
  $('#fg-go',root).onclick=async()=>{ const q=val('fg-q').trim(); if(!q) return; const res=$('#fg-res',root), h=$('#fg-hint',root); h.textContent='Searching…'; res.innerHTML='';
    try{ const list=await search(q); h.textContent=list.length?'Tap a result to add it for “'+($('#fg-kind option:checked',root)||{}).textContent+'”.':'Nothing found.';
      res.innerHTML=list.map((x,i)=>'<button type="button" class="fun-gif" data-gi="'+i+'" title="'+esc(x.caption)+'"><img src="'+esc(x.thumb)+'" alt="" loading="lazy"></button>').join('');
      $$('[data-gi]',res).forEach(b=>b.onclick=async()=>{ const x=list[+b.dataset.gi]; b.disabled=true; try{ await rpc('fun_gif_add',{p_kind:val('fg-kind'),p_url:x.url,p_thumb:x.thumb,p_caption:x.caption}); funS=await rpc('fun_settings_get'); toast('GIF added.','ok'); paintGifs(); }catch(e){ b.disabled=false; h.textContent=(e.message||'Could not add.').replace(/^.*?: /,''); } }); }
    catch(e){ h.textContent=(e.name==='AbortError'||/Failed to fetch|NetworkError/i.test(String(e.message)))?'Could not reach the provider from this network.':(e.message||'Search failed.'); } };
  $('#fg-q',root).onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); $('#fg-go',root).click(); } };
  const paintGifs=()=>{ const L=funS.gifs||[]; const box=$('#fg-list',root);
    box.innerHTML=L.length?FUN_KINDS.filter(k=>L.some(g=>g.kind===k[0])).map(k=>'<div class="hint" style="margin-top:8px"><b>'+esc(k[1])+'</b></div><div class="fun-gifgrid">'+L.filter(g=>g.kind===k[0]).map(g=>'<span class="fun-gif has"><img src="'+esc(g.thumb||g.url)+'" alt="" loading="lazy"><button type="button" class="chip-x" data-rmg="'+g.id+'" aria-label="Remove">×</button></span>').join('')+'</div>').join(''):'<div class="hint">None yet — search above and tap a result.</div>';
    $$('[data-rmg]',box).forEach(b=>b.onclick=async()=>{ try{ await rpc('fun_gif_remove',{p_id:+b.dataset.rmg}); funS=await rpc('fun_settings_get'); paintGifs(); }catch(e){ fail(e); } }); };
  paintGifs();
}
const blobToDataURL=b=>new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=()=>rej(new Error('read')); r.readAsDataURL(b); });
