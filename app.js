<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#F97316">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Wheelon">
<link rel="apple-touch-icon" href="/icon-192.png">
<link rel="icon" type="image/png" href="/icon-192.png">
<script>if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){});});}</script>
<title>WHEELON — Fleet Intelligence</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js"></script>
<!-- Google Maps JavaScript API — async bootstrap loader.
     The API key is injected server-side: the server replaces __GOOGLE_MAPS_KEY__ with
     process.env.GOOGLE_MAPS_KEY at request time, so the key never lives in the repo. -->
<script>
  (g=>{var h,a,k,p="The Google Maps JavaScript API",c="google",l="importLibrary",q="__ib__",m=document,b=window;b=b[c]||(b[c]={});var d=b.maps||(b.maps={}),r=new Set,e=new URLSearchParams,u=()=>h||(h=new Promise(async(f,n)=>{await (a=m.createElement("script"));e.set("libraries",[...r]+"");for(k in g)e.set(k.replace(/[A-Z]/g,t=>"_"+t[0].toLowerCase()),g[k]);e.set("callback",c+".maps."+q);a.src=`https://maps.${c}apis.com/maps/api/js?`+e;d[q]=f;a.onerror=()=>h=n(Error(p+" could not load."));a.nonce=m.querySelector("script[nonce]")?.nonce||"";m.head.append(a)}));d[l]?console.warn(p+" only loads once. Ignoring:",g):d[l]=(f,...n)=>r.add(f)&&u().then(()=>d[l](f,...n))})({
    key: "__GOOGLE_MAPS_KEY__",
    v: "weekly",
  });
</script>
<!-- MarkerClusterer — clustering for Advanced Markers (exposes window.markerClusterer) -->
<script defer src="https://unpkg.com/@googlemaps/markerclusterer/dist/index.min.js"></script>
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js"></script>
<style>
:root{
  --bg:#EDF3F5;--bg2:#E4EEF1;--bg3:#DCE7EA;--white:#ffffff;
  --border:#DCE7EA;--border-l:#E8F0F2;
  --text1:#0C2B33;--text2:#3E5C64;--text3:#6B888F;
  --primary:#f97316;--primaryL:#fb923c;--primaryBg:rgba(249,115,22,0.10);
  --accent:#FDBA2D;--accentBg:rgba(253,186,45,0.12);
  --teal:#0E7C86;--tealBg:rgba(14,124,134,0.10);
  --green:#12805A;--greenBg:rgba(18,128,90,0.10);
  --red:#C0332C;--redBg:rgba(192,51,44,0.09);
  --amber:#A16207;--amberBg:rgba(161,98,7,0.11);
  --special:#5B45B8;--specialBg:rgba(91,69,184,0.10);
  --radius:12px;--shadow:0 1px 2px rgba(12,43,51,0.06);
  --shadow-md:0 6px 18px rgba(12,43,51,0.10);
}
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Inter',sans-serif;background:var(--bg);color:var(--text1);min-height:100vh;-webkit-font-smoothing:antialiased}
::-webkit-scrollbar{width:5px;height:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:var(--border);border-radius:3px}

/* ===== LOGIN — CINEMATIC GATE (dusk) ===== */
#loginPage{min-height:100vh;position:relative;overflow:hidden;background:#04101E;display:flex;align-items:center;justify-content:center;font-family:'Inter',sans-serif}
#loginPage .lg-gate{position:absolute;inset:0;overflow:hidden;transform-origin:50% 62%;transition:transform 1.1s cubic-bezier(.65,0,.35,1),opacity .5s}
#loginPage.lg-ignite .lg-gate{transform:scale(1.18) translateY(4%)}
#loginPage .lg-layer{position:absolute;inset:-4%;will-change:transform}
#loginPage .lg-sky{position:absolute;inset:-4%;background:linear-gradient(180deg,#150C2E 0%,#2A1B4A 18%,#5E3565 42%,#A94A55 64%,#E8703A 82%,#F79B3F 100%);animation:lgSky 60s ease-in-out infinite alternate}
@keyframes lgSky{to{filter:hue-rotate(-7deg) saturate(1.07)}}
#loginPage .lg-sun{position:absolute;left:50%;bottom:31%;width:min(300px,42vw);aspect-ratio:1;transform:translate(-50%,50%);border-radius:50%;background:radial-gradient(circle,#FFE0A8 0%,#FDBA2D 34%,#F97316 62%,rgba(249,115,22,0) 71%)}
#loginPage .lg-bloom{position:absolute;left:50%;bottom:31%;width:min(900px,120vw);aspect-ratio:1;transform:translate(-50%,50%);border-radius:50%;pointer-events:none;background:radial-gradient(circle,rgba(249,115,22,.36) 0%,transparent 62%)}
#loginPage .lg-cloud{position:absolute;border-radius:999px;filter:blur(14px);background:linear-gradient(180deg,rgba(255,213,180,.42),rgba(255,160,120,.10))}
#loginPage .lg-c1{animation:lgDrift 150s linear infinite}
#loginPage .lg-c2{animation:lgDrift 220s linear infinite}
#loginPage .lg-c3{animation:lgDrift 95s linear infinite}
@keyframes lgDrift{to{transform:translateX(38%)}}
#loginPage .lg-bird{position:absolute;color:rgba(20,10,25,.55);font-size:13px;line-height:1;opacity:0;animation:lgFly 17s linear infinite}
@keyframes lgFly{0%{opacity:0;transform:translate(-6vw,0) scale(.8)}8%{opacity:.75}50%{transform:translate(50vw,-3vh) scale(.9)}92%{opacity:.6}100%{opacity:0;transform:translate(108vw,2vh) scale(.8)}}
#loginPage .lg-ridge{position:absolute;left:0;right:0;bottom:0;width:100%}
#loginPage .lg-lake{position:absolute;left:0;right:0;bottom:22%;height:12%;background:linear-gradient(180deg,rgba(120,60,80,.55),rgba(10,20,40,.9))}
#loginPage .lg-road{position:absolute;left:0;right:0;bottom:0;height:34%}
#loginPage .lg-tarmac{position:absolute;inset:0;background:linear-gradient(180deg,#12182B 0%,#171C2E 22%,#1D2334 60%,#232A3D 100%)}
#loginPage .lg-sheen{position:absolute;inset:0;opacity:.5;background:radial-gradient(ellipse 60% 70% at 50% 0%,rgba(249,115,22,.30),transparent 70%)}
#loginPage .lg-lanes{position:absolute;left:0;right:0;bottom:11%;height:5px;opacity:.68;background:repeating-linear-gradient(90deg,rgba(255,255,255,.62) 0 60px,transparent 60px 130px);animation:lgLane 2.4s linear infinite}
#loginPage .lg-lanes.far{bottom:23%;height:3px;opacity:.34;background:repeating-linear-gradient(90deg,rgba(255,255,255,.5) 0 34px,transparent 34px 74px);animation-duration:3.6s}
@keyframes lgLane{to{background-position:-130px 0}}
#loginPage .lg-rail{position:absolute;left:0;right:0;height:3px;background:rgba(180,200,220,.30)}
#loginPage .lg-rail.top{top:14%}
#loginPage .lg-rail.bot{bottom:2%}
#loginPage .lg-truck{position:absolute;left:-24%;bottom:12%;width:min(420px,38vw);animation:lgDrive 20s linear infinite;will-change:transform;z-index:3}
@keyframes lgDrive{to{transform:translateX(calc(100vw + 46%))}}
#loginPage .lg-bob{animation:lgBob .85s ease-in-out infinite alternate}
@keyframes lgBob{to{transform:translateY(-2.5px)}}
#loginPage .lg-wheel{transform-box:fill-box;transform-origin:center;animation:lgSpin .55s linear infinite}
@keyframes lgSpin{to{transform:rotate(360deg)}}
#loginPage .lg-dust{position:absolute;bottom:2px;width:5px;height:5px;border-radius:50%;background:rgba(255,220,180,.55);animation:lgPuff 1.1s ease-out infinite}
@keyframes lgPuff{0%{opacity:.55;transform:translate(0,0) scale(.4)}100%{opacity:0;transform:translate(-42px,-16px) scale(2.4)}}
#loginPage .lg-station{position:absolute;right:3%;bottom:29%;width:min(300px,30vw);z-index:2}
#loginPage .lg-neon{animation:lgNeon 4s ease-in-out infinite}
@keyframes lgNeon{0%,100%{opacity:.62}50%{opacity:1}}
#loginPage .lg-card{position:relative;z-index:20;width:520px;max-width:calc(100vw - 32px);padding:38px 40px;border-radius:28px;background:rgba(255,255,255,.10);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.15);box-shadow:0 28px 70px rgba(0,0,0,.55);text-align:center;transition:opacity .3s,transform .3s,filter .3s}
#loginPage .lg-card.lg-out{opacity:0;transform:scale(.96);filter:blur(8px)}
#loginPage .lg-logo{width:172px;height:auto;margin:0 auto 2px;display:block;filter:drop-shadow(0 8px 22px rgba(0,0,0,.45))}
#loginPage .lg-logo svg{width:100%;height:auto;display:block}
#loginPage .lg-word{font-family:'Poppins',sans-serif;font-size:34px;font-weight:700;letter-spacing:.14em;color:#F5F8FC;margin-top:18px}
#loginPage .lg-tag{font-size:11.5px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:#FDBA74;margin-top:6px}
#loginPage .lg-welcome{font-family:'Poppins',sans-serif;font-size:23px;font-weight:600;color:#F5F8FC;margin-top:24px}
#loginPage .lg-subtext{font-size:14px;color:#B7C7D9;margin-top:6px}
#loginPage .lg-fld{margin-top:16px;text-align:left}
#loginPage .lg-fld label{display:block;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#7E95AC;margin-bottom:7px}
#loginPage .lg-fld input{width:100%;height:48px;padding:0 16px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.15);color:#F5F8FC;font:500 15px 'Inter';outline:none;transition:.15s}
#loginPage .lg-fld input::placeholder{color:#52697F}
#loginPage .lg-fld input:focus{border-color:#F97316;box-shadow:0 0 0 4px rgba(249,115,22,.18)}
#loginPage .lg-row{display:flex;align-items:center;justify-content:space-between;margin-top:16px;font-size:13px;color:#B7C7D9}
#loginPage .lg-row a{color:#FDBA74;text-decoration:none;font-weight:500}
#loginPage .lg-check{display:flex;align-items:center;gap:8px;cursor:pointer}
#loginPage .lg-check input{accent-color:#F97316;width:15px;height:15px}
#loginPage .lg-cta{width:100%;height:54px;margin-top:22px;border:0;border-radius:12px;background:linear-gradient(135deg,#F97316,#EF4444);color:#1A0A00;font:700 15px 'Inter';letter-spacing:.03em;cursor:pointer;transition:transform .16s,box-shadow .16s}
#loginPage .lg-cta:hover{transform:scale(1.02);box-shadow:0 8px 30px rgba(249,115,22,.35)}
#loginPage .lg-err{font-size:12px;color:#FCA5A5;margin-top:12px;min-height:16px;font-weight:600}
#loginPage .lg-foot{margin-top:16px;font-size:11px;color:#7E95AC;font-family:'IBM Plex Mono',monospace}
#loginPage .lg-foot span{color:#FDBA74}
#loginPage .lg-wash{position:absolute;inset:0;background:linear-gradient(135deg,#F97316,#EF4444);opacity:0;pointer-events:none;z-index:60;transition:opacity .45s}
#loginPage .lg-wash.on{opacity:.95}
@media(max-width:640px){#loginPage .lg-card{padding:26px 22px}#loginPage .lg-word{font-size:27px}#loginPage .lg-truck{width:52vw}#loginPage .lg-station{width:40vw}}
@media(prefers-reduced-motion:reduce){#loginPage *{animation:none !important}}


/* ===== HEADER ===== */
.header{display:flex;align-items:center;justify-content:space-between;padding:0 24px;height:56px;background:var(--white);border-bottom:1px solid var(--border);position:sticky;top:0;z-index:200;box-shadow:var(--shadow)}
.h-left{display:flex;align-items:center;gap:10px}
.h-logo{font-family:'Poppins',serif;font-size:20px;font-weight:700;font-style:italic;letter-spacing:2px;background:linear-gradient(135deg,var(--primary),var(--accent));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.h-logo-icon{width:38px;height:38px;display:inline-flex;align-items:center;justify-content:center;margin-right:4px;vertical-align:middle}
.h-logo-icon svg{width:100%;height:100%;display:block}
.h-role{font-size:8px;background:var(--primaryBg);color:var(--primary);padding:3px 8px;border-radius:20px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;font-family:'Poppins',sans-serif}
.nav{display:flex;gap:2px;background:var(--bg);border-radius:10px;padding:3px}
.nav-btn{padding:7px 14px;border-radius:8px;border:none;background:transparent;font-family:'Inter',sans-serif;font-size:11px;font-weight:600;color:var(--text3);cursor:pointer;transition:all .2s;white-space:nowrap}
.nav-btn.active{background:var(--white);color:var(--text1);box-shadow:var(--shadow)}
.nav-btn:hover:not(.active){color:var(--text2)}
.h-right{display:flex;align-items:center;gap:12px}
.h-user{font-size:11px;color:var(--text2);font-weight:600}
.h-logout{padding:5px 12px;border:1px solid var(--border);border-radius:8px;background:none;font-size:10px;font-weight:600;color:var(--text3);cursor:pointer;font-family:'Inter',sans-serif;transition:all .2s}
.h-logout:hover{border-color:var(--red);color:var(--red);background:var(--redBg)}

/* ===== PANELS ===== */
.panel{display:none;padding:24px;max-width:1280px;margin:0 auto}
.panel.active{display:block}
/* ===== LEFT SIDEBAR NAV (Trip Planner E2) ===== */
#app > .header{flex-direction:column;align-items:stretch;justify-content:flex-start;position:fixed;top:0;left:0;width:212px;height:100vh;padding:16px 12px;border-bottom:none;border-right:1px solid var(--border);overflow-y:auto;gap:12px}
#app > .header > div:first-child{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:0 4px}
#app > .header .nav{flex-direction:column;gap:4px;width:100%;background:transparent;padding:0}
#app > .header .nav-btn{width:100%;text-align:left;justify-content:flex-start;padding:9px 12px;font-size:12px}
#app > .header .h-right{flex-direction:column;align-items:stretch;gap:8px;width:100%;margin-top:auto}
#app > .header .h-logout{width:100%;text-align:center}
#app > .header .h-user{text-align:center}
#deptToggle{display:none !important}
#app .platform-footer{display:none}
#panelTripPlanner{max-width:100%;margin:0;padding:16px 18px}
#panelTripPlanner .tp-grid{max-width:100%}
.tp-subtab{appearance:none;border:none;background:transparent;padding:9px 12px;font-size:12.5px;font-weight:700;color:var(--text3);cursor:pointer;border-bottom:3px solid transparent;margin-bottom:-2px;font-family:'Poppins',sans-serif;white-space:nowrap}
.tp-subtab.on{color:var(--primary);border-bottom-color:var(--primary)}
.tp-subtab:hover{color:var(--text1)}
/* Drivers page (26 Oct): KYC, driver on each vehicle, status buttons, days driven */
.drv-tab{appearance:none;border:none;background:transparent;padding:9px 12px;font-size:12.5px;font-weight:700;color:var(--text3);cursor:pointer;border-bottom:3px solid transparent;margin-bottom:-2px;font-family:'Poppins',sans-serif;white-space:nowrap}
.drv-tab.on{color:var(--primary);border-bottom-color:var(--primary)}
.drv-tab:hover{color:var(--text1)}
.drv-tabs{display:flex;gap:2px;padding:0 14px;border-bottom:2px solid var(--border-l);overflow-x:auto}
.drv-tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}
.drv-tools .drv-q{flex:1 1 220px;min-width:0;margin:0;padding:9px 12px;font-size:13px}
.drv-note{font-size:11.5px;color:var(--text3);line-height:1.5;margin-bottom:10px}
.drv-empty{padding:22px;text-align:center;color:var(--text3);font-size:12px;line-height:1.6}
.drv-st{appearance:none;font-family:inherit;font-size:11px;font-weight:700;padding:5px 9px;border-radius:7px;border:1px solid var(--border);background:var(--white);color:var(--text2);cursor:pointer;white-space:nowrap;margin:2px 4px 2px 0}
.drv-st:hover:not(:disabled){background:var(--bg2)}
.drv-st.on{background:var(--primaryBg);color:#C2540B;border-color:#f3c79d;cursor:default}
.drv-st:disabled{opacity:.45;cursor:not-allowed}
.drv-st.on:disabled{opacity:1}
.drv-chip{display:inline-block;font-size:10px;font-weight:800;padding:2px 7px;border-radius:20px;white-space:nowrap;background:var(--bg2);color:var(--text3);border:1px solid var(--border-l)}
.drv-chip.red{background:#fee2e2;color:#b91c1c;border-color:#fecaca}
.drv-chip.amber{background:#fef3c7;color:#92400e;border-color:#fcd34d}
.drv-chip.ok{background:#dcfce7;color:#166534;border-color:#bbf7d0}
.drv-chip.st{background:#ede9fe;color:#5b21b6;border-color:#ddd6fe}
.drv-photo-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border:1px dashed var(--border);border-radius:10px;margin-bottom:8px}
.drv-photo-row .lbl{flex:1 1 150px;min-width:0;font-size:12px;font-weight:700;color:var(--text2)}
.drv-thumb{width:44px;height:44px;border-radius:8px;object-fit:cover;border:1px solid var(--border);cursor:pointer}
.drv-pick{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:700;padding:6px 10px;border-radius:8px;border:1px solid var(--border);background:var(--white);cursor:pointer;white-space:nowrap}
.drv-pick:hover{background:var(--bg2)}
.drv-vgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:10px}
@media(max-width:420px){.drv-vgrid{grid-template-columns:1fr}}
.drv-vcard{border:1px solid var(--border);border-radius:12px;background:var(--white);padding:10px 12px;box-shadow:var(--shadow);display:flex;flex-direction:column;gap:7px;min-width:0}
.drv-vhead{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.drv-vcard .veh{font-family:'IBM Plex Mono',monospace;font-weight:700;color:var(--text1);font-size:13.5px}
.drv-vdept{font-size:10px;color:var(--text3);font-weight:700}
.drv-vdrv{font-size:12px;color:var(--text2);line-height:1.45}
.drv-vact{display:flex;gap:6px;flex-wrap:wrap}
/* Trip Planner: type-to-search port-vehicle picker, manual entries, wrong-number reports (22 Oct) */
.tp-pick-list{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:60;background:var(--white);border:1px solid var(--border);border-radius:10px;box-shadow:var(--shadow-md);max-height:320px;overflow-y:auto}
.tp-pick-head{position:sticky;top:0;z-index:1;background:var(--bg2);padding:6px 10px;font-size:10.5px;color:var(--text3);border-bottom:1px solid var(--border);font-weight:600}
.tp-pick-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 10px;border-bottom:1px solid var(--border);cursor:pointer;font-size:12px}
.tp-pick-row:hover,.tp-pick-row.hl{background:#eef6ff}
.tp-pick-row .veh{font-weight:800;font-family:'Poppins',sans-serif;white-space:nowrap}
.tp-pick-row .meta{color:var(--text3);font-size:11px;flex:1 1 140px;min-width:0}
.tp-tag{display:inline-block;font-size:9.5px;font-weight:800;padding:2px 6px;border-radius:6px;white-space:nowrap}
.tp-tag.man{background:#e0f2fe;color:#075985}
.tp-tag.warn{background:#fef3c7;color:#92400e}
.tp-tag.flag{background:#fee2e2;color:#b91c1c}
.tp-tag.ok{background:#dcfce7;color:#166534}
.tp-flagbtn{border:1px solid #fca5a5;background:#fff;color:#b91c1c;border-radius:7px;font-size:10px;font-weight:700;padding:3px 7px;cursor:pointer;white-space:nowrap;font-family:inherit}
.tp-flagbtn:hover{background:#fee2e2}
/* Port screens: marks from the transport team (🚚 selected by transport · ⚠ differs · ⚠ No.? wrong number reported) */
.wlt-tp{display:inline-block;font-size:9px;font-weight:800;line-height:1.25;padding:1px 4px;border-radius:5px;margin-left:3px;vertical-align:middle;cursor:pointer;white-space:nowrap;background:#e0f2fe;color:#075985;border:none;font-family:inherit}
.wlt-tp.warn{background:#fef3c7;color:#92400e}
.wlt-tp.flag{background:#fee2e2;color:#b91c1c}
.rt-dot{display:none;width:8px;height:8px;border-radius:50%;background:var(--red);margin-left:3px;vertical-align:middle}
.rt-dot.on{display:inline-block;animation:rtblink 1s infinite}
#notifBell{position:fixed;top:10px;right:14px;z-index:300;width:40px;height:40px;border-radius:10px;border:1px solid var(--border);background:var(--white);box-shadow:var(--shadow-md);cursor:pointer;font-size:17px;display:flex;align-items:center;justify-content:center}
#notifCount{position:absolute;top:-4px;right:-4px;min-width:16px;height:16px;background:var(--red);color:#fff;border-radius:9px;font-size:9px;font-weight:800;display:none;align-items:center;justify-content:center;padding:0 3px}
#notifCount.on{display:flex}
#notifPanel{position:fixed;top:58px;right:14px;z-index:300;width:320px;max-height:64vh;overflow-y:auto;background:var(--white);border:1px solid var(--border);border-radius:12px;box-shadow:var(--shadow-md);padding:6px;display:none}
#notifPanel.on{display:block}
@keyframes rtblink{0%,100%{opacity:1}50%{opacity:.25}}
#panelTripPlanner > .tp-grid > .card{max-width:820px}
#panelTripPlanner .tp-grid{grid-template-columns:minmax(0,1fr) 520px}
.tp-map-full{position:fixed !important;inset:0 !important;top:0 !important;left:0 !important;width:100vw !important;height:100vh !important;z-index:400 !important;border-radius:0 !important}
@media(max-width:900px){#panelTripPlanner .tp-grid{grid-template-columns:1fr !important}.tp-rightcol{position:relative !important;top:0 !important;height:auto !important}#tpMapWrap{position:relative !important;top:0 !important;height:360px !important}#tpPortBand{max-height:none !important}}
#app > .header{box-sizing:border-box;padding-top:58px;transition:transform .25s ease;z-index:250}
#app{transition:padding-left .25s ease}
#navToggle{position:fixed;top:10px;left:12px;z-index:300;width:40px;height:40px;border-radius:10px;border:1px solid var(--border);background:var(--white);box-shadow:var(--shadow-md);cursor:pointer;font-size:16px;color:var(--primary);display:flex;align-items:center;justify-content:center}
body.nav-collapsed #app > .header{transform:translateX(-100%)}
body.nav-collapsed #app{padding-left:0}
#app > .header{box-sizing:border-box !important;width:212px}
body:not(.nav-collapsed) .panel{margin-left:236px !important;margin-right:auto !important}
@media(max-width:768px){body:not(.nav-collapsed) .panel{margin-left:auto !important}}
@media(max-width:768px){#navToggle{display:none}#app > .header{transform:none !important;padding-top:8px}}
@media(max-width:900px){.tp-grid{grid-template-columns:1fr !important}}
#app{padding-left:0}
@media(max-width:768px){
  #app > .header{position:static;flex-direction:row;align-items:center;justify-content:space-between;width:auto;height:auto;padding:8px 12px;border-right:none;border-bottom:1px solid var(--border);overflow-x:auto;gap:8px}
  #app > .header .nav{flex-direction:row;flex-wrap:nowrap;overflow-x:auto}
  #app > .header .nav-btn{width:auto}
  #app > .header .h-right{flex-direction:row;width:auto;margin-top:0}
  #app{padding-left:0}
}

.card{background:var(--white);border:1px solid var(--border);border-radius:14px;margin-bottom:18px;overflow:hidden;box-shadow:var(--shadow)}
.card-head{padding:16px 20px;border-bottom:1px solid var(--border-l);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px}
.card-head h3{font-size:14px;font-weight:700;color:var(--text1)}
.card-body{padding:18px 20px}

/* ===== BADGES ===== */
.badge{font-size:9px;font-weight:700;padding:3px 10px;border-radius:20px;text-transform:uppercase;letter-spacing:.4px;white-space:nowrap;display:inline-block;line-height:1.4}
.badge-green{background:var(--greenBg);color:var(--green)}
.badge-red{background:var(--redBg);color:var(--red)}
.badge-amber{background:var(--amberBg);color:var(--amber)}
.badge-blue{background:var(--primaryBg);color:var(--primary)}
.badge-gray{background:rgba(148,163,184,0.1);color:var(--text3)}

/* ===== TABLES ===== */
.tbl{width:100%;border-collapse:collapse;font-size:11px}
.tbl th{padding:10px 14px;text-align:left;font-size:9px;text-transform:uppercase;letter-spacing:.7px;color:var(--text3);font-weight:700;background:var(--bg);border-bottom:1px solid var(--border);font-family:'Poppins',sans-serif}
.tbl td{padding:10px 14px;border-bottom:1px solid var(--border-l)}
.tbl tr:hover td{background:rgba(249,115,22,0.02)}
.tbl .mono{font-family:'IBM Plex Mono',monospace;font-size:10px;font-weight:600}

/* ===== FORM ELEMENTS ===== */
.form-row{display:flex;gap:14px;margin-bottom:14px;flex-wrap:wrap}
.field{flex:1;min-width:150px}
.field label{display:block;font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;margin-bottom:5px;font-family:'Poppins',sans-serif}
.field input,.field select,.field textarea{width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:8px;font-family:'Inter',sans-serif;font-size:12px;color:var(--text1);outline:none;background:var(--white);transition:all .2s}
.field input:focus,.field select:focus,.field textarea:focus{border-color:var(--primaryL);box-shadow:0 0 0 3px rgba(249,115,22,0.1)}
.field input::placeholder{color:var(--text3)}

/* ===== BUTTONS ===== */
.btn{padding:8px 16px;border-radius:8px;font-family:'Inter',sans-serif;font-size:11px;font-weight:600;cursor:pointer;border:1px solid var(--border);background:var(--white);color:var(--text1);transition:all .2s;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.btn:hover{border-color:var(--text3);box-shadow:var(--shadow)}
.btn-primary{background:var(--primary);color:#fff;border-color:var(--primary)}
.btn-primary:hover{opacity:.9;box-shadow:0 4px 12px rgba(249,115,22,0.3)}
.btn-red{background:var(--redBg);color:var(--red);border-color:rgba(220,38,38,0.15)}
.btn-red:hover{border-color:rgba(220,38,38,0.3)}
.btn-green{background:var(--greenBg);color:var(--green);border-color:rgba(5,150,105,0.15)}
.btn-green:hover{border-color:rgba(5,150,105,0.3)}
.btn-wa{background:#25d366;color:#fff;border-color:#25d366}
.btn-wa:hover{opacity:.9;box-shadow:0 4px 12px rgba(37,211,102,0.25)}

/* ===== STAT CARDS ===== */
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin-bottom:18px}
.stat{background:var(--white);border:1px solid var(--border);border-radius:12px;padding:16px 18px;text-align:center;box-shadow:var(--shadow);transition:all .2s}
.stat:hover{box-shadow:var(--shadow-md);transform:translateY(-1px)}
.stat-val{font-family:'IBM Plex Mono',monospace;font-size:28px;font-weight:700;line-height:1.1}
.stat-label{font-size:9px;color:var(--text3);text-transform:uppercase;letter-spacing:1px;margin-top:4px;font-weight:700;font-family:'Poppins',sans-serif}

/* ===== VEHICLE LIST ===== */
.veh-row{display:grid;grid-template-columns:40px 110px 90px 96px 60px 70px 1fr 110px 90px;padding:10px 14px;font-size:11px;align-items:center;border-bottom:1px solid var(--border-l);transition:background .15s;cursor:pointer;gap:4px}
.veh-row:hover{background:rgba(249,115,22,0.03)}
.veh-row.delayed{background:var(--redBg);border-left:3px solid var(--red)}
.veh-head{font-size:9px;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;font-weight:700;cursor:default;background:var(--bg);font-family:'Poppins',sans-serif}
.veh-head:hover{background:var(--bg)}

/* ===== TEAM HIGHLIGHTS ===== */
.th-card{border:1px solid var(--border);border-radius:12px;padding:18px;margin-bottom:12px;background:var(--white);transition:all .2s;box-shadow:var(--shadow)}
.th-card:hover{box-shadow:var(--shadow-md)}
.th-card.has-delay{border-left:4px solid var(--red)}
.th-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;gap:8px}
.th-name{font-size:14px;font-weight:700}
.th-stats{display:flex;gap:6px;flex-wrap:wrap}
.th-stat{font-family:'IBM Plex Mono',monospace;font-size:10px;font-weight:700;padding:3px 8px;border-radius:20px}
.th-delayed-list{margin-top:10px;padding:10px 12px;background:var(--redBg);border-radius:8px;font-size:10px}
.th-delayed-row{display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid rgba(220,38,38,0.08);gap:8px}
.th-delayed-row:last-child{border-bottom:none}

/* ===== COMMENTS ===== */
.comment{padding:10px 14px;border-bottom:1px solid var(--border-l);font-size:11px}
.comment:last-child{border-bottom:none}
.comment-meta{font-size:9px;color:var(--text3);margin-bottom:3px;font-family:'Poppins',sans-serif}
.comment-meta strong{color:var(--text2)}
/* Feature A: per-comment delete (rendered only for super admin / admin with canDeleteComments) */
.comment-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
.comment-del{background:transparent;border:none;color:var(--text3);font-size:13px;line-height:1;cursor:pointer;padding:0 2px;border-radius:4px;transition:all .15s;flex-shrink:0}
.comment-del:hover{color:var(--red);background:var(--redBg)}
.comment-text{color:var(--text1);line-height:1.5}
.comment-input{display:flex;gap:8px;padding:12px 14px;border-top:1px solid var(--border)}
.comment-input input{flex:1;padding:8px 12px;border:1px solid var(--border);border-radius:8px;font-size:11px;outline:none;font-family:'Inter',sans-serif;transition:border .2s}
.comment-input input:focus{border-color:var(--primaryL)}

/* ===== MODAL OVERLAY ===== */
.modal-overlay{position:fixed;inset:0;background:rgba(15,23,42,0.5);backdrop-filter:blur(4px);z-index:900;display:flex;align-items:center;justify-content:center;padding:20px;opacity:0;pointer-events:none;transition:opacity .25s}
.modal-overlay.show{opacity:1;pointer-events:auto}
.modal{background:var(--white);border-radius:16px;padding:28px;width:100%;max-width:480px;max-height:calc(100vh - 40px);overflow-y:auto;box-shadow:0 20px 60px rgba(0,0,0,0.15);transform:translateY(20px);transition:transform .25s}
.modal-overlay.show .modal{transform:translateY(0)}
.modal h3{font-size:16px;font-weight:700;margin-bottom:6px}
.modal-sub{font-size:11px;color:var(--text3);margin-bottom:18px}
.modal-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:20px}
.modal-check{display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid var(--border);border-radius:8px;cursor:pointer;transition:all .15s;font-size:11px;font-weight:500}
.modal-check:hover{border-color:var(--primaryL);background:var(--primaryBg)}
.modal-check input{accent-color:var(--primary);width:15px;height:15px;cursor:pointer}
.modal-check.checked{border-color:var(--primary);background:var(--primaryBg)}
.modal-actions{display:flex;gap:10px;justify-content:flex-end}

/* ===== WHATSAPP TEMPLATE PICKER ===== */
.wa-picker{background:var(--white);border:1px solid var(--border);border-radius:12px;padding:18px;margin-top:12px}
.wa-picker h4{font-size:12px;font-weight:700;margin-bottom:10px;color:var(--text2)}
.wa-templates{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.wa-tpl{padding:10px 12px;border:1px solid var(--border);border-radius:8px;cursor:pointer;font-size:11px;transition:all .15s;text-align:left}
.wa-tpl:hover{border-color:#25d366;background:rgba(37,211,102,0.04)}
.wa-tpl.selected{border-color:#25d366;background:rgba(37,211,102,0.06);box-shadow:0 0 0 2px rgba(37,211,102,0.15)}
.wa-tpl-title{font-weight:700;margin-bottom:3px;color:var(--text1)}
.wa-tpl-desc{font-size:9px;color:var(--text3);line-height:1.4}

/* ===== COORDINATOR FILTER ===== */
.coord-filter{display:flex;align-items:center;gap:8px}
.coord-filter select{padding:7px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;font-family:'Inter',sans-serif;outline:none;min-width:160px;color:var(--text1);background:var(--white);transition:border .2s;cursor:pointer}
.coord-filter select:focus{border-color:var(--primaryL)}

/* ===== TOAST ===== */
.toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(60px);background:var(--primary);color:#fff;padding:11px 28px;border-radius:10px;font-size:12px;font-weight:600;z-index:999;opacity:0;transition:all .35s cubic-bezier(.4,0,.2,1);pointer-events:none;box-shadow:0 8px 24px rgba(249,115,22,0.3);display:flex;align-items:center;gap:12px}
.toast.show{pointer-events:auto}
.toast .undo-btn{background:rgba(255,255,255,0.25);border:1px solid rgba(255,255,255,0.5);color:#fff;padding:4px 12px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;font-family:'Poppins',sans-serif;transition:background .2s;white-space:nowrap}
.toast .undo-btn:hover{background:rgba(255,255,255,0.4)}
.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}

/* ===== RESPONSIVE ===== */
@media(max-width:900px){
  .header{padding:0 14px;height:auto;flex-wrap:wrap;gap:8px;padding:10px 14px}
  .nav{overflow-x:auto;-webkit-overflow-scrolling:touch}
  .h-right{width:100%;justify-content:flex-end}
}
@media(max-width:768px){
  .panel{padding:14px}
  .veh-row{grid-template-columns:30px 84px 62px 66px 1fr 78px;font-size:10px}
  .veh-row>div:nth-child(5){display:none}
  .veh-row>div:nth-child(6){display:none}
  .veh-row>div:nth-child(8){display:none}
  .veh-head>div:nth-child(5){display:none}
  .veh-head>div:nth-child(6){display:none}
  .veh-head>div:nth-child(8){display:none}
  .stats{grid-template-columns:repeat(auto-fit,minmax(90px,1fr))}
  .stat{padding:12px 10px}
  .stat-val{font-size:22px}
  .modal{padding:20px;max-width:calc(100vw - 40px)}
  .modal-grid{grid-template-columns:1fr}
  .wa-templates{grid-template-columns:1fr}
  .card-head{flex-direction:column;align-items:flex-start}
}
/* ===== MAP VIEW STYLES ===== */
.map-chip{transition:all .15s}
.map-chip:hover{transform:translateY(-1px)}
.map-chip-active{background:var(--text1) !important;color:#fff !important}
/* translateY(50%) centres the 34px icon on the anchor (AdvancedMarkerElement anchors content bottom-centre) */
.map-truck-marker{display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .15s;transform:translateY(50%)}
.map-truck-marker:hover{transform:translateY(50%) scale(1.18);z-index:1000 !important}
.map-popup{font-family:'Inter',sans-serif}
#mapSidePanel.open{right:0 !important}
.map-pulse{border-radius:50%;animation:mapPulse 2s infinite}
@keyframes mapPulse{0%{box-shadow:0 0 0 0 rgba(5,150,105,0.5)}70%{box-shadow:0 0 0 8px rgba(5,150,105,0)}100%{box-shadow:0 0 0 0 rgba(5,150,105,0)}}

/* Google Advanced Marker content wrappers have no default styling — reset gmp-advanced-marker */
gmp-advanced-marker{background:transparent;border:none}

/* Cluster bubble (custom MarkerClusterer renderer) */
.map-cluster-bubble{display:flex;align-items:center;justify-content:center;color:#fff;font-family:'IBM Plex Mono',monospace;font-weight:700;border:3px solid #fff;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3);cursor:pointer}

/* Facility markers + toggle buttons */
.map-facility-marker{display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .15s}
.map-facility-marker:hover{transform:scale(1.25);z-index:900 !important}
.map-fac-toggle{padding:6px 12px;border:none;border-radius:7px;cursor:pointer;font-weight:600;font-family:'Inter',sans-serif;font-size:11px;background:#f0f0f0;color:#555;transition:all .15s;display:flex;align-items:center;gap:5px}
.map-fac-toggle:hover{transform:translateY(-1px)}
.map-fac-toggle.on{color:#fff}
.map-fac-toggle.on[data-fac="plant"]{background:#7c3aed}
.map-fac-toggle.on[data-fac="station"]{background:#0891b2}
.map-fac-toggle.on[data-fac="dealer"]{background:#db2777}
/* Truck "near facility" badge overlaid on marker */
.map-prox-badge{position:absolute;top:-6px;right:-6px;width:14px;height:14px;background:#0ea5e9;border:2px solid #fff;border-radius:50%;font-size:8px;line-height:10px;text-align:center;color:#fff;box-shadow:0 1px 3px rgba(0,0,0,0.4)}

/* Follow mode indicator */
.map-following-banner{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);background:var(--primary);color:#fff;padding:8px 18px;border-radius:24px;font-size:11px;font-weight:700;font-family:'Inter',sans-serif;box-shadow:0 4px 12px rgba(249,115,22,0.4);z-index:550;display:flex;align-items:center;gap:8px;cursor:pointer}

/* Fullscreen mode */
#panelMapView.map-fullscreen{position:fixed;top:0;left:0;right:0;bottom:0;width:100vw;height:100vh;z-index:9999;padding:14px;background:var(--bg);overflow:hidden}
#panelMapView.map-fullscreen #mapTopBar{margin-bottom:8px}
#panelMapView.map-fullscreen > div:last-child{height:calc(100vh - 80px) !important}

/* Mobile bottom-sheet side panel */
@media (max-width: 768px) {
  #mapSidePanel{
    width:100% !important;
    right:0 !important;
    bottom:-100% !important;
    top:auto !important;
    height:60vh !important;
    border-radius:18px 18px 0 0;
    transition:bottom .25s ease-out !important;
  }
  #mapSidePanel.open{
    bottom:0 !important;
    right:0 !important;
  }
  #mapCounterOverlay{
    font-size:10px;
    min-width:140px !important;
    padding:8px 10px !important;
  }
  #mapTopBar{gap:6px !important}
}

/* ===== THEME v2 — DAYLIGHT DEPOT polish (Stage 1) ===== */
.h-logo{font-style:normal !important;letter-spacing:3px}
.card{border-radius:16px}
.btn-primary{background:linear-gradient(135deg,#F97316 0%,#EF4444 100%);border-color:transparent}
.btn-primary:hover{opacity:1;transform:translateY(-1px);box-shadow:0 8px 22px rgba(249,115,22,0.32)}
.stat-val{color:var(--text1)}
.tbl tr:hover td{background:var(--primaryBg)}
/* sidebar active item: orange left bar + tint (replaces the old white chip look) */
#app > .header .nav-btn{position:relative}
#app > .header .nav-btn.active{background:var(--primaryBg) !important;color:#C2540B !important;box-shadow:none !important}
#app > .header .nav-btn.active::before{content:"";position:absolute;left:-2px;top:7px;bottom:7px;width:3px;border-radius:2px;background:var(--primary)}
/* ===== OVERVIEW DASHBOARD (analytics landing) ===== */
#panelOverview .ov-hero{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:18px;flex-wrap:wrap}
#panelOverview .ov-hi{font-family:'Poppins',sans-serif;font-size:27px;font-weight:700;color:var(--text1);letter-spacing:-.02em}
#panelOverview .ov-sub{font-size:13px;color:var(--text3);margin-top:5px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
#panelOverview .ov-live{display:inline-flex;align-items:center;gap:6px;color:var(--green);font-weight:700;font-size:11px;letter-spacing:.6px}
#panelOverview .ov-live i{width:7px;height:7px;border-radius:50%;background:var(--green);animation:ovPulse 1.6s infinite}
@keyframes ovPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.3;transform:scale(.8)}}
#panelOverview .ov-attn{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px}
#panelOverview .ov-chip{display:flex;align-items:center;gap:11px;padding:12px 16px;border-radius:14px;border:1px solid var(--border);background:var(--white);box-shadow:var(--shadow);cursor:pointer;transition:all .15s}
#panelOverview .ov-chip:hover{box-shadow:var(--shadow-md);transform:translateY(-1px)}
#panelOverview .ov-chip b{font-family:'Poppins',sans-serif;font-size:22px;line-height:1}
#panelOverview .ov-chip.crit{border-left:3px solid var(--red)}
#panelOverview .ov-chip.warn{border-left:3px solid var(--amber)}
#panelOverview .ov-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
#panelOverview .ov-wide{grid-column:1 / -1}
#panelOverview .ov-cwrap{position:relative;height:270px}
#panelOverview .ov-cwrap.tall{height:360px}
#panelOverview .ov-note{font-size:10px;color:var(--text3);font-weight:600;text-transform:none;letter-spacing:0}
#panelOverview .ov-empty{display:flex;align-items:center;justify-content:center;height:100%;color:var(--text3);font-size:12px;text-align:center;padding:20px}
@media(max-width:900px){#panelOverview .ov-grid{grid-template-columns:1fr}#panelOverview .ov-cwrap{height:240px}}

/* ===== GATE SCENE — realistic mountains, stars, haze, pines ===== */
#loginPage .lg-mtn{position:absolute;left:0;right:0;bottom:0;width:100%}
#loginPage .lg-pine{position:absolute;left:0;right:0;bottom:31%;width:100%}
#loginPage .lg-haze{position:absolute;left:0;right:0;bottom:29%;height:20%;background:linear-gradient(180deg,rgba(255,180,120,0) 0%,rgba(255,150,92,.30) 62%,rgba(255,138,78,.10) 100%);filter:blur(7px);pointer-events:none}
#loginPage .lg-stars{position:absolute;left:-4%;right:-4%;top:-4%;bottom:44%;pointer-events:none;opacity:.55;animation:lgTwinkle 4.5s ease-in-out infinite alternate;background-image:radial-gradient(1.6px 1.6px at 12% 30%,#fff,transparent),radial-gradient(1.2px 1.2px at 22% 18%,#fff,transparent),radial-gradient(1px 1px at 33% 40%,#fff,transparent),radial-gradient(1.5px 1.5px at 46% 22%,#fff,transparent),radial-gradient(1px 1px at 58% 12%,#fff,transparent),radial-gradient(1.6px 1.6px at 67% 33%,#fff,transparent),radial-gradient(1.1px 1.1px at 78% 20%,#fff,transparent),radial-gradient(1.4px 1.4px at 88% 38%,#fff,transparent),radial-gradient(1px 1px at 94% 14%,#fff,transparent),radial-gradient(1px 1px at 6% 46%,#fff,transparent)}
@keyframes lgTwinkle{0%{opacity:.35}100%{opacity:.8}}

/* ===== PORT MODULE (dedicated simple app) ===== */
#portApp{position:fixed;inset:0;background:var(--bg);overflow:auto;z-index:100}
.port-top{position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;padding:0 22px;height:60px;background:var(--white);border-bottom:1px solid var(--border);box-shadow:var(--shadow);z-index:5}
.port-brand{font-family:'Poppins',sans-serif;font-weight:700;letter-spacing:2px;color:var(--text1);display:flex;align-items:center;gap:9px}
.port-mark{width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;flex:none}
.port-mark svg{width:100%;height:100%;display:block}
.port-subtag{font-size:10px;font-weight:700;letter-spacing:1px;color:#C2540B;background:var(--primaryBg);padding:3px 8px;border-radius:20px}
.port-user{font-size:12px;color:var(--text2);font-weight:600;margin-right:10px;max-width:46vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:inline-block;vertical-align:middle}
@media(max-width:520px){.port-top{padding:0 12px}.port-brand{letter-spacing:1px}.port-user{max-width:38vw;margin-right:6px}}
.port-body{max-width:900px;margin:0 auto;padding:24px 18px 60px}
.port-h{font-family:'Poppins',sans-serif;font-size:22px;font-weight:700;color:var(--text1);margin-bottom:4px}
.port-hint{font-size:12px;color:var(--text3);margin-bottom:18px}
.port-tabs{display:flex;gap:6px;margin-bottom:16px}
.port-tab{padding:8px 16px;border-radius:10px;border:1px solid var(--border);background:var(--white);font-size:12px;font-weight:600;color:var(--text2);cursor:pointer}
.port-tab.on{background:var(--primaryBg);color:#C2540B;border-color:transparent}
.port-card{background:var(--white);border:1px solid var(--border);border-radius:16px;box-shadow:var(--shadow);padding:20px;margin-bottom:16px}
.port-label{font-size:10px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--text3);margin-bottom:6px;font-family:'Poppins',sans-serif}
.port-input{width:100%;padding:12px 14px;border:1px solid var(--border);border-radius:10px;font-size:14px;color:var(--text1);outline:none;background:var(--white);font-family:'Inter',sans-serif}
.port-input:focus{border-color:var(--primaryL);box-shadow:0 0 0 3px rgba(249,115,22,.12)}
.port-btn{width:100%;padding:14px;border:0;border-radius:12px;background:linear-gradient(135deg,#F97316,#EF4444);color:#1A0A00;font-weight:700;font-size:15px;cursor:pointer;font-family:'Inter',sans-serif}
.port-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 0;border-bottom:1px solid var(--border-l);font-size:13px}
.port-row:last-child{border-bottom:none}
.port-veh{font-family:'IBM Plex Mono',monospace;font-weight:700;color:var(--text1)}
.port-dests{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}
.port-dest{padding:12px 8px;border:1px solid var(--border);border-radius:12px;background:var(--white);cursor:pointer;text-align:center;font-size:12px;font-weight:600;color:var(--text2);transition:all .15s;line-height:1.5}
.port-dest.on{background:var(--primaryBg);border-color:var(--primary);color:#C2540B}
.port-badge{font-size:10px;font-weight:700;padding:3px 10px;border-radius:20px;text-transform:uppercase;letter-spacing:.4px;white-space:nowrap}
.pb-pending{background:var(--amberBg);color:var(--amber)}
.pb-billed{background:var(--greenBg);color:var(--green)}
.pb-arr{background:var(--tealBg);color:var(--teal)}
.pb-reroute{background:var(--redBg);color:var(--red)}
@media(max-width:640px){.port-dests{grid-template-columns:1fr 1fr}}

.pa-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:11px 14px;border:1px solid var(--border);border-radius:12px;background:var(--white);box-shadow:var(--shadow);margin-bottom:8px}
.pa-chk{width:18px;height:18px;accent-color:var(--primary);flex:none;cursor:pointer}
.pa-veh{display:flex;align-items:center;gap:8px;min-width:150px;flex:1}
.pa-veh b{font-family:'IBM Plex Mono',monospace;color:var(--text1);font-size:13px}
.pa-type{padding:9px 10px;border:1px solid var(--border);border-radius:9px;font-size:13px;min-width:120px;background:var(--white);color:var(--text1)}
.pa-dest{flex:1;min-width:150px;padding:9px 12px;border:1px solid var(--border);border-radius:9px;font-size:13px;outline:none}
.pa-dest:focus{border-color:var(--primaryL);box-shadow:0 0 0 3px rgba(249,115,22,.12)}
.pa-go{padding:9px 16px;border:0;border-radius:9px;background:linear-gradient(135deg,#F97316,#EF4444);color:#1A0A00;font-weight:700;font-size:13px;cursor:pointer;flex:none}
.pa-bulk{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 14px;border:1px dashed var(--primary);border-radius:12px;background:var(--primaryBg);margin-bottom:12px}
@media(max-width:640px){.pa-veh{flex-basis:100%}.pa-type,.pa-dest{flex:1}}
.pa-item{border:1px solid var(--border);border-radius:12px;background:var(--white);box-shadow:var(--shadow);margin-bottom:8px;padding:12px 14px}
.pa-line{display:flex;align-items:center;gap:10px}
.pa-info{display:flex;flex-direction:column;gap:6px;flex:1;min-width:0}
.pa-info b{font-family:'IBM Plex Mono',monospace;font-size:14px;color:var(--text1)}
.pa-badge{white-space:normal !important;line-height:1.45;align-self:flex-start;max-width:100%;word-break:break-word;text-transform:none;letter-spacing:0}
.pa-panel{flex-direction:column;margin-top:12px;padding-top:12px;border-top:1px dashed var(--border);gap:8px}
.pa-panel .pa-type,.pa-panel .pa-dest{width:100%;min-width:0;flex:none;padding:11px 12px;font-size:14px}
.pa-submit{padding:12px;border:0;border-radius:10px;background:linear-gradient(135deg,#F97316,#EF4444);color:#1A0A00;font-weight:700;font-size:14px;cursor:pointer}
.pa-search{width:100%;padding:12px 14px;border:1px solid var(--border);border-radius:10px;font-size:14px;margin-bottom:12px;outline:none;box-sizing:border-box;-webkit-appearance:none;appearance:none}
.pa-search:focus{border-color:var(--primaryL);box-shadow:0 0 0 3px rgba(249,115,22,.12)}
.pa-search::-webkit-search-cancel-button,.pa-search::-webkit-search-decoration{-webkit-appearance:none;appearance:none;display:none}
#portApp{overflow-x:hidden}
.port-body{overflow-x:hidden}
.pa-bulk .pa-type,.pa-bulk .pa-dest{min-width:0}
/* ---- Port v2 (date bar, gate In/Out, stock, weighment, reports) ---- */
.port-datebar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}
.port-today{font-size:12px;color:var(--text2);font-weight:600}
.port-date-in{padding:8px 10px;border:1px solid var(--border);border-radius:9px;font-size:13px;color:var(--text1);background:var(--white);font-family:'Inter',sans-serif}
.port-portpill{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#C2540B;background:var(--primaryBg);border:1px solid var(--border);padding:6px 12px;border-radius:20px}
.port-tab .cnt{display:inline-block;min-width:18px;text-align:center;margin-left:4px;padding:0 5px;border-radius:20px;background:rgba(12,43,51,.10);font-size:11px}
.port-tab.on .cnt{background:rgba(249,115,22,.22)}
.pg-row{display:flex;align-items:center;gap:10px;padding:12px 14px;border:1px solid var(--border);border-radius:12px;background:var(--white);box-shadow:var(--shadow);margin-bottom:8px}
.pg-row .veh{font-family:'IBM Plex Mono',monospace;font-weight:700;font-size:14px;color:var(--text1);flex:0 0 auto;white-space:nowrap}
.pg-row .tm{font-size:11px;color:var(--text3);text-align:right;white-space:nowrap}
.pg-out{padding:9px 18px;border:0;border-radius:9px;background:linear-gradient(135deg,#F97316,#EF4444);color:#1A0A00;font-weight:700;font-size:13px;cursor:pointer;flex:none}
.pg-out.disabled{background:var(--bg2);color:var(--text3);cursor:not-allowed;box-shadow:none}
.pg-out.locked{background:var(--bg2);color:var(--text3);box-shadow:none}
.pg-row-col{display:block}
.pg-line{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:9px}
.pg-ticks{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.pg-tick{font-size:11px;font-weight:700;padding:4px 10px;border-radius:20px;background:rgba(107,136,143,.12);color:var(--text3)}
.pg-tick.ok{background:var(--greenBg);color:var(--green)}
.pg-outmark{font-size:11px;font-weight:700;color:var(--text3);white-space:nowrap}
.port-empty{color:var(--text3);font-size:13px;padding:16px 0;text-align:center}
.ps-toggle{display:flex;gap:10px}
.ps-state{flex:1;padding:12px;border:1px solid var(--border);border-radius:10px;background:var(--white);font-weight:700;font-size:14px;color:var(--text2);cursor:pointer}
.ps-state.on{background:var(--primaryBg);color:#C2540B;border-color:var(--primary)}
/* Allocation detail / weighment page */
.pd-back{display:inline-flex;align-items:center;gap:6px;background:none;border:0;color:var(--teal);font-weight:700;font-size:13px;cursor:pointer;padding:4px 0;margin-bottom:6px}
.pd-veh{font-family:'IBM Plex Mono',monospace;font-size:20px;font-weight:700;color:var(--text1)}
.pd-sec{font-size:10px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--text3);margin:2px 0 10px;font-family:'Poppins',sans-serif}
.pd-trip{border:1px solid var(--border);border-radius:12px;padding:11px 13px;margin-bottom:8px;background:var(--bg2);font-size:12px;color:var(--text2);line-height:1.5}
.pd-trip b{font-family:'IBM Plex Mono',monospace;color:var(--text1)}
.pd-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}
.pd-field label{display:block;font-size:11px;font-weight:700;color:var(--text2);margin-bottom:5px}
.pd-field .req{color:var(--red)}
.pd-field input,.pd-field select{width:100%;padding:11px 12px;border:1px solid var(--border);border-radius:10px;font-size:14px;color:var(--text1);background:var(--white);box-sizing:border-box;outline:none;font-family:'Inter',sans-serif}
.pd-field input:focus,.pd-field select:focus{border-color:var(--primary);box-shadow:0 0 0 3px rgba(249,115,22,.12)}
.pd-full{grid-column:1/-1}
.pd-net input{background:var(--greenBg);font-weight:700;color:var(--green)}
.pd-photos{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.pd-photo{position:relative;width:78px;height:78px;border-radius:10px;overflow:hidden;border:1px solid var(--border)}
.pd-photo img{width:100%;height:100%;object-fit:cover}
.pd-photo .x{position:absolute;top:2px;right:2px;width:20px;height:20px;border-radius:50%;background:rgba(12,43,51,.72);color:#fff;border:0;font-size:11px;cursor:pointer;line-height:1;display:grid;place-items:center}
.pd-addphoto{width:78px;height:78px;border-radius:10px;border:1.5px dashed var(--primary);background:var(--primaryBg);color:#C2540B;font-size:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;line-height:1}
.pd-addphoto small{font-size:9.5px;font-weight:700;letter-spacing:.3px;text-transform:uppercase;line-height:1}
.pd-two{display:flex;gap:8px;margin-top:10px}
.pd-two button{flex:1}
.pa-realloc{padding:10px 14px;border:1px solid var(--primary);border-radius:10px;background:var(--white);color:#C2540B;font-weight:700;font-size:13px;cursor:pointer}
.pa-end{padding:10px 14px;border:0;border-radius:10px;background:linear-gradient(135deg,#12805A,#0E7C86);color:#fff;font-weight:700;font-size:13px;cursor:pointer}
/* Port Management aligned rows */
.pm-row{display:grid;grid-template-columns:minmax(160px,230px) minmax(300px,1fr) 100px 250px;align-items:center;gap:12px;padding:9px 4px;border-bottom:1px solid var(--border-l);font-size:13px}
.pm-row .pm-actions{display:flex;gap:6px;justify-content:flex-end}
.pm-row .pm-badge{display:flex;justify-content:flex-start;flex-wrap:wrap;gap:4px}
.pm-row .pm-badge .port-badge{padding:2px 8px;font-size:9px;letter-spacing:.2px}
.pm-muted{color:var(--text3)}
.field input.pm-pg{width:16px;height:16px;padding:0;flex:none;margin:0;accent-color:#F97316;cursor:pointer}
#pePages label,#pmPages label,#peViewPages label,#pmViewPages label{display:flex;align-items:center;gap:8px;text-transform:none;font-size:13px;font-weight:600;color:var(--text1);letter-spacing:0;margin-bottom:0;font-family:inherit;padding:8px 10px;border:1px solid var(--border);border-radius:8px;cursor:pointer}
#pePages label:hover,#pmPages label:hover,#peViewPages label:hover,#pmViewPages label:hover{border-color:var(--primary);background:var(--bg2)}
.pm-master-row{display:grid;grid-template-columns:1fr auto;align-items:center;gap:12px;padding:11px 4px;border-bottom:1px solid var(--border-l);font-size:13px}
.pm-master-row .pm-actions{display:flex;gap:6px;justify-content:flex-end}
.pm-head{display:grid;grid-template-columns:minmax(160px,230px) minmax(300px,1fr) 100px 250px;gap:12px;padding:0 4px 6px;font-size:10px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--text3)}
.pm-head span:last-child{text-align:right}
@media(max-width:760px){.pm-row{grid-template-columns:1fr;gap:6px}.pm-row .pm-actions,.pm-row .pm-badge{justify-content:flex-start}.pm-head{display:none}}
/* Reports & Data */
.pm-rcounts{font-size:12px;color:var(--text2);margin-bottom:10px}
.pm-rcounts b{color:var(--text1)}
.pm-rrow{border:1px solid var(--border);border-radius:12px;padding:11px 13px;margin-bottom:8px;background:var(--white);box-shadow:var(--shadow)}
.pm-rmain{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.pm-rmain b{font-family:'IBM Plex Mono',monospace;font-size:14px;color:var(--text1)}
.pm-rsub{font-size:12px;color:var(--text2);margin-top:5px}
.pm-thumb{width:56px;height:56px;object-fit:cover;border-radius:8px;border:1px solid var(--border);cursor:pointer;background:var(--bg2);margin:8px 6px 0 0}
.pm-rfilters{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0}
@media(max-width:640px){.pm-rfilters>.btn{flex:1 1 46%;justify-content:center}.pm-rfilters #pmRptQ{flex:1 1 100%;min-width:0}}
.pm-chip{display:flex;gap:10px;flex-wrap:wrap;margin:6px 0 12px}
.pm-stat{background:var(--white);border:1px solid var(--border);border-radius:10px;padding:8px 16px;font-size:11px;color:var(--text3);font-weight:700;text-transform:uppercase;letter-spacing:.4px}
.pm-stat b{font-family:'Poppins',sans-serif;font-size:18px;color:var(--text1);display:block;letter-spacing:0}
.pm-tblwrap{overflow-x:auto;border:1px solid var(--border);border-radius:12px;background:var(--white);box-shadow:var(--shadow)}
.pm-tbl{width:100%;border-collapse:collapse;font-size:12px;white-space:nowrap}
.pm-tbl th{position:sticky;top:0;background:var(--bg2);text-align:left;font-size:10px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:var(--text3);padding:10px 12px;border-bottom:1px solid var(--border)}
.pm-tbl td{padding:9px 12px;border-bottom:1px solid var(--border-l);color:var(--text2)}
.pm-tbl tr:last-child td{border-bottom:0}
.pm-tbl tr:hover td{background:var(--bg2)}
.pm-tbl .veh{font-family:'IBM Plex Mono',monospace;font-weight:700;color:var(--text1)}
.pm-tbl th.pm-frz,.pm-tbl td.pm-frz{position:sticky;left:0;z-index:2;background:var(--white);box-shadow:2px 0 0 0 var(--border-l)}
.pm-tbl thead th.pm-frz{z-index:4;background:var(--bg2)}
.pm-tbl tr:hover td.pm-frz{background:var(--bg2)}
.pm-actbtn{padding:4px 9px;border:1px solid var(--border);border-radius:7px;background:var(--white);font-size:11px;cursor:pointer;color:var(--text2);font-weight:600}
.pm-actbtn:hover{background:var(--bg2)}
.pm-actbtn.del{color:var(--red);border-color:#f0cfcc}
.tp-routes{display:flex;flex-direction:column;gap:6px;margin-bottom:4px}
.tp-route-opt{text-align:left;padding:9px 12px;border:1px solid var(--border);border-radius:9px;background:var(--white);font-size:12px;font-weight:500;color:var(--text2);cursor:pointer;font-family:'Inter',sans-serif}
.tp-route-opt.on{background:var(--primaryBg);color:#C2540B;border-color:var(--primary)}
.tp-route-opt b{font-family:'Poppins',sans-serif}
.pa-ta-wrap{position:relative}
.pa-ta-results{position:absolute;left:0;right:0;top:100%;z-index:40;background:var(--white);border:1px solid var(--border);border-radius:10px;box-shadow:var(--shadow-md);max-height:240px;overflow-y:auto;margin-top:4px;display:none}
.pa-ta-opt{padding:10px 12px;font-size:13px;color:var(--text1);cursor:pointer;border-bottom:1px solid var(--border-l);word-break:break-word}
.pa-ta-opt:last-child{border-bottom:0}
.pa-ta-opt:active,.pa-ta-opt:hover{background:var(--primaryBg);color:#C2540B}
/* ===== WHEELON shared operational table (frozen Vehicle column) ===== */
.wlt-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--border);border-radius:12px;background:var(--white);box-shadow:var(--shadow);margin-bottom:10px}
.wlt{width:100%;border-collapse:separate;border-spacing:0;font-size:12px;white-space:nowrap}
.wlt thead th{position:sticky;top:0;z-index:3;background:var(--bg2);text-align:left;font-size:10px;font-weight:700;letter-spacing:.4px;text-transform:uppercase;color:var(--text3);padding:10px 12px;border-bottom:1px solid var(--border)}
.wlt tbody td{padding:9px 12px;border-bottom:1px solid var(--border-l);color:var(--text2);background:var(--white);vertical-align:middle}
.wlt tbody tr:last-child td{border-bottom:0}
.wlt tbody tr.wlt-data:hover td{background:var(--bg2)}
.wlt .wlt-frz{position:sticky;left:0;z-index:2;box-shadow:2px 0 0 0 var(--border-l)}
.wlt thead th.wlt-frz{z-index:5}
.wlt tbody tr.wlt-data:hover td.wlt-frz{background:var(--bg2)}
.wlt .veh{font-family:'IBM Plex Mono',monospace;font-weight:700;color:var(--text1);font-size:13px;display:inline-block}
.wlt-badge{display:inline-block;font-size:10px;font-weight:700;padding:2px 7px;border-radius:20px;background:var(--bg2);color:var(--text3);border:1px solid var(--border-l);white-space:nowrap}
.wlt-badge.fill{background:#fff2e0;color:#b45309;border-color:#f3d6a8}
.wlt-badge.billed{background:#dff5e6;color:#1a7a44;border-color:#b6e6c6}
.wlt-badge.pend{background:#fdeede;color:#b45309;border-color:#f3d6a8}
.wlt-badge.tok{background:#e2661e;color:#fff;border-color:#e2661e;font-weight:800;padding:2px 6px}
.wlt-badge-btn{cursor:pointer;padding:5px 11px;font-size:11.5px;user-select:none;transition:.12s}
.wlt-badge-btn:hover{filter:brightness(.96)}
.wlt-badge-btn.on{outline:2px solid var(--primary);outline-offset:1px;font-weight:800}
/* Token as a tiny trademark-style superscript on the vehicle number (full token is in the reports) */
.wlt-tk{font-size:8px;font-weight:800;color:#e2661e;vertical-align:super;line-height:0;margin-left:1px;letter-spacing:0;white-space:nowrap;text-transform:uppercase}
.wlt .port-selchk{margin-right:5px!important}
.wlt tbody td.wlt-frz{padding-left:10px;padding-right:10px}
@media (max-width:640px){
  .wlt thead th,.wlt tbody td{padding:8px 8px}
  .wlt .veh{font-size:12px}
  .wlt-btn{padding:6px 10px;font-size:11px}
}
/* Compact inline-form fields (easier to scroll/search/add, esp. on mobile) */
.wlt-form .port-input{padding:8px 10px;font-size:12.5px}
.wlt-form .pa-inl-lbl{margin-bottom:3px}
.wlt-form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.wlt-btn{font-family:inherit;font-weight:700;font-size:11.5px;padding:7px 13px;border-radius:8px;border:none;cursor:pointer;white-space:nowrap;color:#fff;line-height:1}
.wlt-btn.b-primary{background:linear-gradient(135deg,#e2661e,#e8531f)}
.wlt-btn.b-teal{background:#0f7d84}
.wlt-btn.b-purple{background:#7b5cd6}
.wlt-btn+.wlt-btn{margin-left:6px}
.wlt-btn.faded{background:var(--bg2);color:var(--text3);border:1px solid var(--border);cursor:not-allowed;opacity:.75}
.wlt tbody tr.wlt-formrow td{background:#fbfaf7;padding:0}
/* The expanded row spans the whole (scrollable) table; pin the form to the VISIBLE width so it never needs sideways scrolling */
.wlt-wrap{container-type:inline-size}
.wlt-form{padding:14px 16px;border-top:2px solid var(--primary);position:sticky;left:0;width:100cqw;max-width:100cqw;box-sizing:border-box}
@media (max-width:640px){ .wlt-form{padding:12px 12px} }
.wlt-form .port-label{margin-top:0}
.pa-inl-lbl{display:block;font-size:11px;font-weight:700;color:var(--text3);margin-bottom:4px;text-transform:uppercase;letter-spacing:.3px}
.pa-inl-res{border:1px solid var(--border);border-radius:8px;margin-top:4px;max-height:180px;overflow-y:auto;background:var(--white);box-shadow:var(--shadow-md,0 6px 18px rgba(0,0,0,.1))}
.pa-inl-opt{padding:8px 10px;font-size:12.5px;cursor:pointer;border-bottom:1px solid var(--border-l);white-space:normal;word-break:break-word}
.pa-inl-opt:last-child{border-bottom:0}
.pa-inl-opt:hover{background:var(--primaryBg);color:#C2540B}
.wlt-hfilter{display:block;margin-top:4px;font-size:10px;font-weight:600;padding:2px 4px;border:1px solid var(--border);border-radius:5px;background:var(--white);color:var(--text2);max-width:120px;cursor:pointer;text-transform:none;letter-spacing:0}
.wlt-hfilter.on{border-color:var(--primary);color:#C2540B;background:var(--primaryBg)}
/* 18 Nov: port name under every token / vehicle number; tanker-master note at the Gate; billing-person dropdown */
.wlt-vport{display:block;font-size:10px;font-weight:600;color:var(--text3);line-height:1.25;margin-top:2px;white-space:nowrap;letter-spacing:0;text-transform:none}
.ps-tk{font-size:12px;border-radius:8px;padding:7px 10px;margin:-6px 0 14px;line-height:1.5}
.ps-tk.ok{color:#0a6b46;background:#e7f7ef;border:1px solid #b6e3cc}
.ps-tk.warn{color:#8a5a00;background:#fff6e0;border:1px solid #f3d38a}
.ps-tk a{font-weight:700;color:#0b5cad;text-decoration:underline}
.pb-person{min-width:118px}
@media(max-width:560px){#portTopBtns .tb-l{display:none}#portTopBtns .btn{padding-left:10px;padding-right:10px}}
@media(max-width:520px){.port-top{height:auto;min-height:60px;flex-wrap:wrap;row-gap:4px;padding-top:6px;padding-bottom:6px}.port-top>div:last-child{margin-left:auto}}
</style>
</head>
<body>

<div class="login-page" id="loginPage">
  <div class="lg-gate" id="lgGate">
    <div class="lg-sky lg-layer" data-depth="1"></div>
    <div class="lg-stars lg-layer" data-depth="1"></div>
    <div class="lg-layer" data-depth="2"><div class="lg-bloom"></div><div class="lg-sun"></div></div>
    <div class="lg-layer" data-depth="4">
      <div class="lg-cloud lg-c1" style="left:6%;top:12%;width:300px;height:34px"></div>
      <div class="lg-cloud lg-c2" style="left:30%;top:20%;width:440px;height:26px"></div>
      <div class="lg-cloud lg-c1" style="left:60%;top:9%;width:250px;height:30px"></div>
      <div class="lg-cloud lg-c3" style="left:76%;top:26%;width:320px;height:20px"></div>
    </div>
    <div class="lg-layer" data-depth="6">
      <div class="lg-bird" style="top:18%;animation-delay:2s">&#65049; &#65049;</div>
      <div class="lg-bird" style="top:14%;animation-delay:9s;animation-duration:22s">&#65049; &#65049; &#65049;</div>
      <div class="lg-bird" style="top:23%;animation-delay:15s">&#65049;</div>
    </div>
    <div class="lg-layer" data-depth="2">
      <svg class="lg-mtn" viewBox="0 0 1440 500" preserveAspectRatio="none" style="height:72%">
        <path d="M0 250 L160 150 L320 214 L480 120 L640 202 L820 132 L1000 208 L1180 140 L1330 212 L1440 168 L1440 500 L0 500Z" fill="#4a3a68" opacity=".45"/>
      </svg>
    </div>
    <div class="lg-layer" data-depth="2.6">
      <svg class="lg-mtn" viewBox="0 0 1440 500" preserveAspectRatio="none" style="height:66%">
        <path d="M0 300 L140 224 L300 288 L460 208 L620 282 L800 216 L980 288 L1160 226 L1320 292 L1440 244 L1440 500 L0 500Z" fill="#372a55" opacity=".72"/>
      </svg>
    </div>
    <div class="lg-layer" data-depth="3.3">
      <svg class="lg-mtn" viewBox="0 0 1440 500" preserveAspectRatio="none" style="height:60%">
        <path d="M0 352 L120 300 L240 348 L360 250 L520 342 L680 272 L820 350 L960 258 L1120 344 L1280 286 L1440 350 L1440 500 L0 500Z" fill="#241a3f"/>
        <path d="M360 250 L338 282 L384 282Z" fill="#e9e2f2" opacity=".85"/>
        <path d="M960 258 L940 288 L982 288Z" fill="#e9e2f2" opacity=".8"/>
        <path d="M680 272 L664 296 L698 296Z" fill="#dfd7ee" opacity=".6"/>
      </svg>
    </div>
    <div class="lg-haze lg-layer" data-depth="2"></div>
        <div class="lg-layer" data-depth="3.8">
      <svg class="lg-pine" viewBox="0 0 1440 100" preserveAspectRatio="xMidYMax slice" style="height:17%">
        <path d="M-8.5 67.9 L-3.8 76.3 L-5.9 76.3 L0.3 85.3 L-2.8 85.3 L4.5 96.0 L-21.4 96.0 L-14.1 85.3 L-17.3 85.3 L-11.0 76.3 L-13.1 76.3 Z M41.6 68.6 L46.0 76.8 L44.0 76.8 L49.9 85.6 L46.9 85.6 L53.8 96.0 L29.3 96.0 L36.2 85.6 L33.2 85.6 L39.1 76.8 L37.2 76.8 Z M88.4 68.8 L93.0 77.0 L90.9 77.0 L97.0 85.7 L94.0 85.7 L101.0 96.0 L75.8 96.0 L82.9 85.7 L79.8 85.7 L85.9 77.0 L83.9 77.0 Z M138.2 71.9 L142.5 79.1 L140.6 79.1 L146.3 86.8 L143.5 86.8 L150.2 96.0 L126.1 96.0 L132.9 86.8 L130.0 86.8 L135.8 79.1 L133.8 79.1 Z M184.5 72.9 L189.0 79.8 L187.0 79.8 L193.1 87.2 L190.0 87.2 L197.1 96.0 L171.9 96.0 L179.0 87.2 L175.9 87.2 L182.0 79.8 L180.0 79.8 Z M237.7 67.8 L241.6 76.3 L239.8 76.3 L245.0 85.3 L242.4 85.3 L248.5 96.0 L226.9 96.0 L232.9 85.3 L230.3 85.3 L235.5 76.3 L233.8 76.3 Z M279.9 72.6 L284.6 79.6 L282.5 79.6 L288.7 87.1 L285.6 87.1 L292.7 96.0 L267.2 96.0 L274.3 87.1 L271.2 87.1 L277.4 79.6 L275.3 79.6 Z M323.4 66.5 L328.6 75.3 L326.3 75.3 L333.2 84.8 L329.7 84.8 L337.8 96.0 L309.0 96.0 L317.1 84.8 L313.6 84.8 L320.5 75.3 L318.2 75.3 Z M382.1 66.1 L386.0 75.1 L384.3 75.1 L389.4 84.6 L386.8 84.6 L392.8 96.0 L371.5 96.0 L377.5 84.6 L374.9 84.6 L380.0 75.1 L378.3 75.1 Z M422.3 62.1 L427.1 72.3 L424.9 72.3 L431.4 83.1 L428.2 83.1 L435.6 96.0 L408.9 96.0 L416.4 83.1 L413.2 83.1 L419.6 72.3 L417.4 72.3 Z M475.8 70.5 L479.9 78.2 L478.1 78.2 L483.6 86.3 L480.9 86.3 L487.3 96.0 L464.4 96.0 L470.8 86.3 L468.0 86.3 L473.5 78.2 L471.7 78.2 Z M527.5 62.3 L531.1 72.4 L529.5 72.4 L534.4 83.2 L532.0 83.2 L537.7 96.0 L517.3 96.0 L523.0 83.2 L520.5 83.2 L525.4 72.4 L523.8 72.4 Z M565.0 69.4 L570.0 77.4 L567.8 77.4 L574.4 85.9 L571.1 85.9 L578.9 96.0 L551.2 96.0 L559.0 85.9 L555.7 85.9 L562.3 77.4 L560.1 77.4 Z M615.2 65.3 L619.9 74.5 L617.8 74.5 L624.1 84.3 L620.9 84.3 L628.2 96.0 L602.1 96.0 L609.4 84.3 L606.3 84.3 L612.6 74.5 L610.5 74.5 Z M666.0 62.4 L670.4 72.5 L668.5 72.5 L674.2 83.2 L671.3 83.2 L678.1 96.0 L654.0 96.0 L660.7 83.2 L657.8 83.2 L663.6 72.5 L661.7 72.5 Z M712.4 69.1 L717.0 77.1 L715.0 77.1 L721.0 85.8 L718.0 85.8 L725.1 96.0 L699.8 96.0 L706.9 85.8 L703.9 85.8 L709.9 77.1 L707.9 77.1 Z M762.3 63.1 L766.6 73.0 L764.7 73.0 L770.5 83.5 L767.6 83.5 L774.3 96.0 L750.3 96.0 L757.1 83.5 L754.2 83.5 L759.9 73.0 L758.0 73.0 Z M813.5 63.0 L817.4 72.9 L815.6 72.9 L820.9 83.5 L818.3 83.5 L824.3 96.0 L802.6 96.0 L808.7 83.5 L806.1 83.5 L811.3 72.9 L809.6 72.9 Z M862.9 62.2 L866.6 72.4 L864.9 72.4 L869.9 83.2 L867.4 83.2 L873.3 96.0 L852.5 96.0 L858.3 83.2 L855.8 83.2 L860.8 72.4 L859.1 72.4 Z M910.7 72.8 L914.4 79.8 L912.7 79.8 L917.8 87.2 L915.3 87.2 L921.1 96.0 L900.2 96.0 L906.0 87.2 L903.5 87.2 L908.6 79.8 L906.9 79.8 Z M945.8 62.4 L951.2 72.5 L948.8 72.5 L956.0 83.2 L952.4 83.2 L960.8 96.0 L930.9 96.0 L939.3 83.2 L935.7 83.2 L942.9 72.5 L940.5 72.5 Z M996.0 70.1 L1001.1 77.9 L998.8 77.9 L1005.6 86.2 L1002.2 86.2 L1010.1 96.0 L981.8 96.0 L989.7 86.2 L986.3 86.2 L993.1 77.9 L990.9 77.9 Z M1044.5 64.1 L1049.5 73.7 L1047.3 73.7 L1054.0 83.9 L1050.6 83.9 L1058.5 96.0 L1030.5 96.0 L1038.3 83.9 L1034.9 83.9 L1041.7 73.7 L1039.4 73.7 Z M1091.8 69.2 L1097.0 77.3 L1094.7 77.3 L1101.5 85.8 L1098.1 85.8 L1106.1 96.0 L1077.6 96.0 L1085.6 85.8 L1082.2 85.8 L1089.0 77.3 L1086.7 77.3 Z M1141.2 65.2 L1146.1 74.4 L1143.9 74.4 L1150.5 84.3 L1147.2 84.3 L1154.9 96.0 L1127.4 96.0 L1135.1 84.3 L1131.8 84.3 L1138.4 74.4 L1136.2 74.4 Z M1196.6 62.6 L1200.6 72.6 L1198.9 72.6 L1204.2 83.3 L1201.5 83.3 L1207.8 96.0 L1185.5 96.0 L1191.7 83.3 L1189.0 83.3 L1194.4 72.6 L1192.6 72.6 Z M1234.2 69.3 L1239.5 77.3 L1237.2 77.3 L1244.3 85.9 L1240.7 85.9 L1249.0 96.0 L1219.4 96.0 L1227.7 85.9 L1224.2 85.9 L1231.3 77.3 L1228.9 77.3 Z M1287.6 64.4 L1292.3 73.9 L1290.2 73.9 L1296.4 84.0 L1293.3 84.0 L1300.5 96.0 L1274.7 96.0 L1282.0 84.0 L1278.9 84.0 L1285.1 73.9 L1283.0 73.9 Z M1341.3 66.9 L1345.2 75.6 L1343.5 75.6 L1348.7 84.9 L1346.1 84.9 L1352.2 96.0 L1330.3 96.0 L1336.4 84.9 L1333.8 84.9 L1339.1 75.6 L1337.3 75.6 Z M1388.9 62.0 L1392.9 72.2 L1391.1 72.2 L1396.5 83.1 L1393.8 83.1 L1400.0 96.0 L1377.9 96.0 L1384.1 83.1 L1381.4 83.1 L1386.7 72.2 L1384.9 72.2 Z M1430.8 65.0 L1435.6 74.3 L1433.4 74.3 L1439.8 84.2 L1436.6 84.2 L1444.0 96.0 L1417.6 96.0 L1425.0 84.2 L1421.8 84.2 L1428.2 74.3 L1426.1 74.3 Z" fill="#2a2046" opacity=".7"/>
        <path d="M-0.7 62.7 L4.1 72.7 L2.0 72.7 L8.3 83.3 L5.1 83.3 L12.6 96.0 L-14.0 96.0 L-6.5 83.3 L-9.7 83.3 L-3.3 72.7 L-5.5 72.7 Z M46.5 63.1 L53.1 73.0 L50.2 73.0 L58.9 83.5 L54.6 83.5 L64.8 96.0 L28.3 96.0 L38.5 83.5 L34.1 83.5 L42.9 73.0 L40.0 73.0 Z M111.8 58.8 L117.6 69.9 L115.0 69.9 L122.8 81.8 L118.9 81.8 L128.0 96.0 L95.6 96.0 L104.6 81.8 L100.8 81.8 L108.5 69.9 L105.9 69.9 Z M174.6 56.2 L180.0 68.2 L177.6 68.2 L184.9 80.9 L181.3 80.9 L189.7 96.0 L159.5 96.0 L168.0 80.9 L164.3 80.9 L171.6 68.2 L169.2 68.2 Z M233.5 62.9 L239.1 72.8 L236.6 72.8 L244.1 83.4 L240.3 83.4 L249.0 96.0 L218.0 96.0 L226.7 83.4 L222.9 83.4 L230.4 72.8 L227.9 72.8 Z M293.3 58.4 L298.9 69.7 L296.4 69.7 L303.9 81.7 L300.1 81.7 L308.9 96.0 L277.7 96.0 L286.4 81.7 L282.7 81.7 L290.2 69.7 L287.7 69.7 Z M345.2 53.3 L351.9 66.1 L348.9 66.1 L357.9 79.8 L353.4 79.8 L364.0 96.0 L326.4 96.0 L336.9 79.8 L332.4 79.8 L341.4 66.1 L338.4 66.1 Z M409.6 53.1 L415.8 66.0 L413.0 66.0 L421.2 79.7 L417.1 79.7 L426.7 96.0 L392.6 96.0 L402.1 79.7 L398.1 79.7 L406.2 66.0 L403.5 66.0 Z M474.0 62.4 L479.5 72.5 L477.1 72.5 L484.4 83.2 L480.8 83.2 L489.3 96.0 L458.7 96.0 L467.3 83.2 L463.6 83.2 L470.9 72.5 L468.5 72.5 Z M538.9 61.8 L543.7 72.1 L541.6 72.1 L548.0 83.0 L544.8 83.0 L552.3 96.0 L525.4 96.0 L532.9 83.0 L529.7 83.0 L536.2 72.1 L534.0 72.1 Z M592.6 63.1 L598.3 72.9 L595.8 72.9 L603.4 83.5 L599.6 83.5 L608.5 96.0 L576.8 96.0 L585.7 83.5 L581.8 83.5 L589.5 72.9 L586.9 72.9 Z M653.2 54.3 L658.9 66.8 L656.4 66.8 L663.9 80.1 L660.1 80.1 L668.9 96.0 L637.6 96.0 L646.4 80.1 L642.6 80.1 L650.1 66.8 L647.6 66.8 Z M704.9 63.6 L711.7 73.3 L708.7 73.3 L717.7 83.7 L713.2 83.7 L723.8 96.0 L686.0 96.0 L696.6 83.7 L692.1 83.7 L701.1 73.3 L698.1 73.3 Z M778.0 50.8 L782.9 64.4 L780.7 64.4 L787.4 78.8 L784.1 78.8 L791.8 96.0 L764.2 96.0 L771.9 78.8 L768.6 78.8 L775.2 64.4 L773.0 64.4 Z M822.9 47.3 L830.0 61.9 L826.9 61.9 L836.3 77.5 L831.6 77.5 L842.6 96.0 L803.3 96.0 L814.3 77.5 L809.6 77.5 L819.0 61.9 L815.9 61.9 Z M899.6 50.2 L904.3 63.9 L902.2 63.9 L908.5 78.6 L905.4 78.6 L912.7 96.0 L886.4 96.0 L893.8 78.6 L890.6 78.6 L897.0 63.9 L894.9 63.9 Z M947.6 56.1 L954.0 68.1 L951.1 68.1 L959.7 80.8 L955.4 80.8 L965.4 96.0 L929.7 96.0 L939.7 80.8 L935.4 80.8 L944.0 68.1 L941.1 68.1 Z M1009.3 55.9 L1015.4 68.0 L1012.7 68.0 L1020.9 80.8 L1016.8 80.8 L1026.4 96.0 L992.1 96.0 L1001.7 80.8 L997.6 80.8 L1005.8 68.0 L1003.1 68.0 Z M1074.0 47.4 L1079.5 62.0 L1077.1 62.0 L1084.4 77.5 L1080.8 77.5 L1089.3 96.0 L1058.7 96.0 L1067.3 77.5 L1063.6 77.5 L1070.9 62.0 L1068.5 62.0 Z M1124.0 62.6 L1130.9 72.6 L1127.9 72.6 L1137.1 83.3 L1132.5 83.3 L1143.2 96.0 L1104.8 96.0 L1115.6 83.3 L1111.0 83.3 L1120.2 72.6 L1117.1 72.6 Z M1195.7 66.0 L1201.0 75.0 L1198.6 75.0 L1205.7 84.6 L1202.2 84.6 L1210.4 96.0 L1181.0 96.0 L1189.2 84.6 L1185.7 84.6 L1192.8 75.0 L1190.4 75.0 Z M1247.9 51.9 L1254.3 65.1 L1251.4 65.1 L1259.9 79.2 L1255.7 79.2 L1265.6 96.0 L1230.2 96.0 L1240.1 79.2 L1235.8 79.2 L1244.3 65.1 L1241.5 65.1 Z M1317.1 46.6 L1322.2 61.4 L1319.9 61.4 L1326.7 77.2 L1323.3 77.2 L1331.2 96.0 L1303.0 96.0 L1310.9 77.2 L1307.5 77.2 L1314.3 61.4 L1312.0 61.4 Z M1378.9 48.0 L1383.7 62.4 L1381.6 62.4 L1388.0 77.8 L1384.8 77.8 L1392.3 96.0 L1365.5 96.0 L1373.0 77.8 L1369.8 77.8 L1376.2 62.4 L1374.1 62.4 Z M1427.5 44.5 L1433.9 60.0 L1431.0 60.0 L1439.6 76.4 L1435.3 76.4 L1445.3 96.0 L1409.6 96.0 L1419.6 76.4 L1415.3 76.4 L1423.9 60.0 L1421.0 60.0 Z" fill="#130d24"/>
      </svg>
    </div>
    <div class="lg-layer" data-depth="3"><div class="lg-lake"></div></div>
    <div class="lg-layer" data-depth="6"><div class="lg-station"><svg viewBox="0 0 300 200" width="100%">
<rect x="4" y="52" width="52" height="86" rx="5" fill="#0A1420" stroke="#1B4165"/>
<rect x="26" y="138" width="7" height="44" fill="#0A1420"/>
<text x="30" y="68" text-anchor="middle" font-family="Inter" font-size="8.5" font-weight="700" fill="#9FB3C8" letter-spacing="1">WHEELON</text>
<text x="11" y="86" font-family="Inter" font-size="8" fill="#9FB3C8">DSL</text><text x="49" y="86" text-anchor="end" font-family="IBM Plex Mono" font-size="9" fill="#FDBA2D">94.20</text>
<text x="11" y="103" font-family="Inter" font-size="8" fill="#9FB3C8">PTL</text><text x="49" y="103" text-anchor="end" font-family="IBM Plex Mono" font-size="9" fill="#FDBA2D">106.4</text>
<text x="11" y="120" font-family="Inter" font-size="8" fill="#9FB3C8">CNG</text><text x="49" y="120" text-anchor="end" font-family="IBM Plex Mono" font-size="9" fill="#FDBA2D">88.10</text>
<rect x="70" y="56" width="220" height="17" rx="4" fill="#080D16"/>
<rect class="lg-neon" x="70" y="73" width="220" height="3.5" fill="#F97316"/>
<text x="180" y="68" text-anchor="middle" font-family="Poppins" font-size="10" font-weight="700" fill="#FDBA74" letter-spacing="4">WHEELON</text>
<rect x="84" y="76" width="8" height="106" fill="#0D141F"/><rect x="268" y="76" width="8" height="106" fill="#0D141F"/>
<rect x="196" y="112" width="76" height="70" fill="#0A111C"/>
<rect x="206" y="126" width="26" height="26" fill="#FDBA2D" opacity=".6" class="lg-neon"/>
<rect x="240" y="126" width="22" height="26" fill="#F97316" opacity=".38"/>
<rect x="112" y="140" width="18" height="42" rx="3" fill="#131B27"/><rect x="116" y="146" width="10" height="12" rx="2" fill="#F97316" opacity=".85" class="lg-neon"/>
<rect x="150" y="140" width="18" height="42" rx="3" fill="#131B27"/><rect x="154" y="146" width="10" height="12" rx="2" fill="#F97316" opacity=".85" class="lg-neon"/>
<ellipse cx="180" cy="184" rx="112" ry="9" fill="#F97316" opacity=".16"/>
</svg></div></div>
    <div class="lg-layer" data-depth="8">
      <div class="lg-road">
        <div class="lg-tarmac"></div><div class="lg-sheen"></div>
        <div class="lg-rail top"></div><div class="lg-lanes far"></div><div class="lg-lanes"></div><div class="lg-rail bot"></div>
        <div class="lg-truck" id="lgTruck">
          <div class="lg-bob"><svg viewBox="0 0 420 150" width="100%" overflow="visible"><g>
<path d="M404 96 L420 78 L420 118Z" fill="#FDE6B0" opacity=".55" filter="url(#lgSoft)"/>
<rect x="26" y="104" width="366" height="9" rx="3" fill="#1B2330"/>
<rect x="30" y="52" width="262" height="56" rx="26" fill="#F4F6F8"/>
<rect x="30" y="52" width="262" height="56" rx="26" fill="url(#lgTank)"/>
<ellipse cx="34" cy="80" rx="9" ry="28" fill="#DCE3EA"/>
<rect x="120" y="47" width="26" height="8" rx="3" fill="#C7D0D9"/>
<rect x="196" y="47" width="26" height="8" rx="3" fill="#C7D0D9"/>
<text x="160" y="86" text-anchor="middle" font-family="Poppins" font-size="19" font-weight="700" letter-spacing="4" fill="#F97316">WHEELON</text>
<rect x="30" y="99" width="262" height="4" fill="#F97316" opacity=".85"/>
<rect x="34" y="110" width="252" height="3" fill="#9FB3C8" opacity=".7"/>
<path d="M304 40 h58 a16 16 0 0 1 14 9 l24 40 a10 10 0 0 1 1 5 v18 a6 6 0 0 1-6 6 h-91 a6 6 0 0 1-6-6 V46 a6 6 0 0 1 6-6z" fill="#A3121B"/>
<path d="M304 40 h58 a16 16 0 0 1 14 9 l24 40 a10 10 0 0 1 1 5 v6 h-97z" fill="#C4161C"/>
<path d="M356 48 h8 l19 33 h-27z" fill="#7EA6C8" opacity=".9"/>
<path d="M312 48 h38 v33 h-38z" fill="#6E93B5" opacity=".85"/>
<rect x="392" y="86" width="12" height="20" rx="2" fill="#C9D6E2"/>
<rect x="388" y="108" width="20" height="8" rx="3" fill="#B8C7D6"/>
<rect x="298" y="34" width="7" height="72" rx="3" fill="#B8C7D6"/>
<circle cx="401" cy="96" r="6" fill="#FFF7DC"/>
<circle cx="401" cy="96" r="12" fill="#FDE6B0" opacity=".85" filter="url(#lgSoft)"/>
<g class="lg-wheel"><circle cx="82" cy="118" r="22" fill="#10151E"/><circle cx="82" cy="118" r="10" fill="#8FA3B8"/><rect x="80" y="98" width="4" height="40" fill="#5E7186"/><rect x="62" y="116" width="40" height="4" fill="#5E7186"/></g>
<g class="lg-wheel"><circle cx="140" cy="118" r="22" fill="#10151E"/><circle cx="140" cy="118" r="10" fill="#8FA3B8"/><rect x="138" y="98" width="4" height="40" fill="#5E7186"/><rect x="120" y="116" width="40" height="4" fill="#5E7186"/></g>
<g class="lg-wheel"><circle cx="348" cy="118" r="24" fill="#10151E"/><circle cx="348" cy="118" r="11" fill="#8FA3B8"/><rect x="346" y="96" width="4" height="44" fill="#5E7186"/><rect x="326" y="116" width="44" height="4" fill="#5E7186"/></g>
<defs><linearGradient id="lgTank" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#8FA3B8" stop-opacity=".38"/></linearGradient><filter id="lgSoft"><feGaussianBlur stdDeviation="4"/></filter></defs>
</g></svg></div>
          <div class="lg-dust" style="left:16%"></div><div class="lg-dust" style="left:22%;animation-delay:.35s"></div><div class="lg-dust" style="left:30%;animation-delay:.7s"></div>
        </div>
      </div>
    </div>
    <div class="lg-layer" data-depth="0.4" style="inset:0;display:flex;align-items:center;justify-content:center;padding:20px">
      <div class="lg-card" id="lgCard">
        <div class="lg-logo"><svg viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg">
        <path d="M 560 145 Q 75 130 90 118 Q 115 108 140 108 Q 120 95 145 80 Q 175 72 195 85 Q 200 60 230 55 Q 258 58 270 80 Q 285 50 320 52 Q 348 58 360 85 Q 380 55 415 60 Q 442 68 450 95 Q 475 65 505 70 Q 532 80 538 105 Q 555 90 575 100 Q 590 118 585 142 Q 580 155 575 165 Q 555 180 535 178 Q 545 195 520 198 Q 490 200 475 185 Q 470 205 440 205 Q 410 203 395 188 Q 385 210 355 210 Q 325 208 312 192 Q 300 212 270 212 Q 240 208 228 190 Q 215 208 188 205 Q 160 200 150 185 Q 130 195 105 185 Q 85 175 85 158 Q 75 148 90 140 Z" fill="#fbbf24"/>
        <path d="M 555 148 Q 95 140 108 130 Q 130 122 152 123 Q 138 108 160 98 Q 188 92 205 105 Q 212 80 238 78 Q 262 82 273 100 Q 288 75 318 77 Q 342 84 352 105 Q 375 80 405 85 Q 428 92 438 115 Q 460 90 488 95 Q 512 103 520 125 Q 538 115 555 125 Q 565 138 560 150 Q 555 162 548 170 Q 528 182 510 178 Q 520 192 495 194 Q 470 195 458 182 Q 455 200 428 200 Q 402 198 390 185 Q 382 205 355 205 Q 328 202 318 188 Q 305 208 278 208 Q 252 204 242 188 Q 225 204 200 200 Q 175 195 165 182 Q 145 190 122 182 Q 105 172 108 158 Q 95 150 108 142 Z" fill="#f97316"/>
        <path d="M 550 152 Q 112 145 125 138 Q 148 132 168 135 Q 155 122 175 115 Q 198 110 215 122 Q 222 98 245 98 Q 265 102 275 118 Q 290 98 315 100 Q 338 106 348 122 Q 370 100 398 105 Q 420 112 430 130 Q 452 110 478 115 Q 500 122 508 138 Q 525 130 538 138 Q 548 145 545 156 Q 540 168 530 174 Q 515 180 500 175 Q 505 188 485 190 Q 465 192 455 180 Q 450 195 425 195 Q 402 192 392 180 Q 385 200 358 200 Q 335 198 325 185 Q 312 202 288 202 Q 265 198 255 185 Q 240 200 218 195 Q 195 190 188 178 Q 170 185 148 178 Q 132 168 138 155 Q 125 148 138 142 Z" fill="#dc2626"/>
        <circle cx="565" cy="140" r="78" fill="#1a1a1a"/>
        <circle cx="565" cy="140" r="58" fill="#e5e7eb"/>
        <circle cx="565" cy="140" r="52" fill="#cbd5e1"/>
        <g stroke="#6b7280" stroke-width="1">
          <path d="M 565 92 L 555 140 L 575 140 Z" fill="#d1d5db"/>
          <path d="M 610 120 L 573 144 L 580 158 Z" fill="#d1d5db"/>
          <path d="M 590 180 L 567 145 L 555 155 Z" fill="#d1d5db"/>
          <path d="M 535 180 L 563 145 L 575 155 Z" fill="#d1d5db"/>
          <path d="M 520 120 L 557 144 L 550 158 Z" fill="#d1d5db"/>
        </g>
        <circle cx="565" cy="140" r="16" fill="#4b5563"/>
        <circle cx="565" cy="140" r="10" fill="#6b7280"/>
        <circle cx="565" cy="140" r="4" fill="#1f2937"/>
      </svg></div>
        <div class="lg-word">WHEELON</div>
        <div class="lg-tag">Fleet Intelligence Platform</div>
        <div class="lg-welcome">Welcome back</div>
        <div class="lg-subtext">Sign in to continue your journey.</div>
        <div class="lg-fld"><label>Username</label><input id="loginUser" placeholder="Enter your username" autocomplete="off"></div>
        <div class="lg-fld"><label>Password</label><input id="loginPass" type="password" placeholder="Enter your password" onkeydown="if(event.key==='Enter')doLogin()"></div>
        <div class="lg-row"><label class="lg-check"><input type="checkbox" checked> Keep me signed in</label></div>
        <button class="lg-cta" onclick="doLogin()">Sign In</button>
        <div class="lg-err" id="loginError"></div>
        <div class="lg-foot">Wheelon <span class="verNum">v4.5</span> &nbsp;&bull;&nbsp; Developer: <span>Sunny Gupta</span></div>
      </div>
    </div>
  </div>
  <div class="lg-wash" id="lgWash"></div>
</div>


<div id="portApp" style="display:none">
  <div class="port-top">
    <div class="port-brand"><span class="port-mark h-logo-icon"><svg viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg"><path d="M 560 145 Q 75 130 90 118 Q 115 108 140 108 Q 120 95 145 80 Q 175 72 195 85 Q 200 60 230 55 Q 258 58 270 80 Q 285 50 320 52 Q 348 58 360 85 Q 380 55 415 60 Q 442 68 450 95 Q 475 65 505 70 Q 532 80 538 105 Q 555 90 575 100 Q 590 118 585 142 Q 580 155 575 165 Q 555 180 535 178 Q 545 195 520 198 Q 490 200 475 185 Q 470 205 440 205 Q 410 203 395 188 Q 385 210 355 210 Q 325 208 312 192 Q 300 212 270 212 Q 240 208 228 190 Q 215 208 188 205 Q 160 200 150 185 Q 130 195 105 185 Q 85 175 85 158 Q 75 148 90 140 Z" fill="#fbbf24"/><path d="M 555 148 Q 95 140 108 130 Q 130 122 152 123 Q 138 108 160 98 Q 188 92 205 105 Q 212 80 238 78 Q 262 82 273 100 Q 288 75 318 77 Q 342 84 352 105 Q 375 80 405 85 Q 428 92 438 115 Q 460 90 488 95 Q 512 103 520 125 Q 538 115 555 125 Q 565 138 560 150 Q 555 162 548 170 Q 528 182 510 178 Q 520 192 495 194 Q 470 195 458 182 Q 455 200 428 200 Q 402 198 390 185 Q 382 205 355 205 Q 328 202 318 188 Q 305 208 278 208 Q 252 204 242 188 Q 225 204 200 200 Q 175 195 165 182 Q 145 190 122 182 Q 105 172 108 158 Q 95 150 108 142 Z" fill="#f97316"/><path d="M 550 152 Q 112 145 125 138 Q 148 132 168 135 Q 155 122 175 115 Q 198 110 215 122 Q 222 98 245 98 Q 265 102 275 118 Q 290 98 315 100 Q 338 106 348 122 Q 370 100 398 105 Q 420 112 430 130 Q 452 110 478 115 Q 500 122 508 138 Q 525 130 538 138 Q 548 145 545 156 Q 540 168 530 174 Q 515 180 500 175 Q 505 188 485 190 Q 465 192 455 180 Q 450 195 425 195 Q 402 192 392 180 Q 385 200 358 200 Q 335 198 325 185 Q 312 202 288 202 Q 265 198 255 185 Q 240 200 218 195 Q 195 190 188 178 Q 170 185 148 178 Q 132 168 138 155 Q 125 148 138 142 Z" fill="#dc2626"/><circle cx="565" cy="140" r="78" fill="#1a1a1a"/><circle cx="565" cy="140" r="58" fill="#e5e7eb"/><circle cx="565" cy="140" r="52" fill="#cbd5e1"/><g stroke="#6b7280" stroke-width="1"><path d="M 565 92 L 555 140 L 575 140 Z" fill="#d1d5db"/><path d="M 610 120 L 573 144 L 580 158 Z" fill="#d1d5db"/><path d="M 590 180 L 567 145 L 555 155 Z" fill="#d1d5db"/><path d="M 535 180 L 563 145 L 575 155 Z" fill="#d1d5db"/><path d="M 520 120 L 557 144 L 550 158 Z" fill="#d1d5db"/></g><circle cx="565" cy="140" r="16" fill="#4b5563"/><circle cx="565" cy="140" r="10" fill="#6b7280"/><circle cx="565" cy="140" r="4" fill="#1f2937"/></svg></span> WHEELON <span class="port-subtag">Port</span></div>
    <div style="display:flex;align-items:center;min-width:0"><span id="portUser" class="port-user"></span><button class="btn" style="flex:none" onclick="doLogout()">Logout</button></div>
  </div>
  <div class="port-body" id="portContent"></div>
</div>


<!-- ===== APP ===== -->
<div id="app" style="display:none">
<button id="navToggle" onclick="toggleNav()" title="Toggle menu" aria-label="Toggle menu">☰</button>
<button id="notifBell" onclick="toggleNotif()" title="Notifications">🔔<span id="notifCount"></span></button>
<div id="notifPanel"></div>

<!-- HEADER -->
<div class="header">
  <div class="h-left">
    <span class="h-logo-icon">
      <svg viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg">
        <path d="M 560 145 Q 75 130 90 118 Q 115 108 140 108 Q 120 95 145 80 Q 175 72 195 85 Q 200 60 230 55 Q 258 58 270 80 Q 285 50 320 52 Q 348 58 360 85 Q 380 55 415 60 Q 442 68 450 95 Q 475 65 505 70 Q 532 80 538 105 Q 555 90 575 100 Q 590 118 585 142 Q 580 155 575 165 Q 555 180 535 178 Q 545 195 520 198 Q 490 200 475 185 Q 470 205 440 205 Q 410 203 395 188 Q 385 210 355 210 Q 325 208 312 192 Q 300 212 270 212 Q 240 208 228 190 Q 215 208 188 205 Q 160 200 150 185 Q 130 195 105 185 Q 85 175 85 158 Q 75 148 90 140 Z" fill="#fbbf24"/>
        <path d="M 555 148 Q 95 140 108 130 Q 130 122 152 123 Q 138 108 160 98 Q 188 92 205 105 Q 212 80 238 78 Q 262 82 273 100 Q 288 75 318 77 Q 342 84 352 105 Q 375 80 405 85 Q 428 92 438 115 Q 460 90 488 95 Q 512 103 520 125 Q 538 115 555 125 Q 565 138 560 150 Q 555 162 548 170 Q 528 182 510 178 Q 520 192 495 194 Q 470 195 458 182 Q 455 200 428 200 Q 402 198 390 185 Q 382 205 355 205 Q 328 202 318 188 Q 305 208 278 208 Q 252 204 242 188 Q 225 204 200 200 Q 175 195 165 182 Q 145 190 122 182 Q 105 172 108 158 Q 95 150 108 142 Z" fill="#f97316"/>
        <path d="M 550 152 Q 112 145 125 138 Q 148 132 168 135 Q 155 122 175 115 Q 198 110 215 122 Q 222 98 245 98 Q 265 102 275 118 Q 290 98 315 100 Q 338 106 348 122 Q 370 100 398 105 Q 420 112 430 130 Q 452 110 478 115 Q 500 122 508 138 Q 525 130 538 138 Q 548 145 545 156 Q 540 168 530 174 Q 515 180 500 175 Q 505 188 485 190 Q 465 192 455 180 Q 450 195 425 195 Q 402 192 392 180 Q 385 200 358 200 Q 335 198 325 185 Q 312 202 288 202 Q 265 198 255 185 Q 240 200 218 195 Q 195 190 188 178 Q 170 185 148 178 Q 132 168 138 155 Q 125 148 138 142 Z" fill="#dc2626"/>
        <circle cx="565" cy="140" r="78" fill="#1a1a1a"/>
        <circle cx="565" cy="140" r="58" fill="#e5e7eb"/>
        <circle cx="565" cy="140" r="52" fill="#cbd5e1"/>
        <g stroke="#6b7280" stroke-width="1">
          <path d="M 565 92 L 555 140 L 575 140 Z" fill="#d1d5db"/>
          <path d="M 610 120 L 573 144 L 580 158 Z" fill="#d1d5db"/>
          <path d="M 590 180 L 567 145 L 555 155 Z" fill="#d1d5db"/>
          <path d="M 535 180 L 563 145 L 575 155 Z" fill="#d1d5db"/>
          <path d="M 520 120 L 557 144 L 550 158 Z" fill="#d1d5db"/>
        </g>
        <circle cx="565" cy="140" r="16" fill="#4b5563"/>
        <circle cx="565" cy="140" r="10" fill="#6b7280"/>
        <circle cx="565" cy="140" r="4" fill="#1f2937"/>
      </svg>
    </span>
    <span class="h-logo">Wheelon</span>
    <span class="h-role" id="hRole"></span>
  </div>
  <div class="nav" id="navBar"></div>
  <div id="deptToggle" style="display:none;align-items:center;gap:4px;background:var(--bg);border-radius:10px;padding:3px;margin-left:8px"></div>
  <div class="h-right">
    <span class="h-user" id="hUser"></span>
    <button class="h-logout" onclick="openPasswordModal()" style="border-color:var(--primaryL);color:var(--primary)">🔒 Password</button>
    <button class="h-logout" onclick="doLogout()">Logout</button>
  </div>
</div>

<!-- ===== DASHBOARD ===== -->
<div class="panel" id="panelOverview">
  <div class="ov-hero">
    <div>
      <div class="ov-hi" id="ovGreet">Welcome back</div>
      <div class="ov-sub"><span id="ovClock" class="mono"></span><span class="ov-live"><i></i>LIVE</span></div>
    </div>
    <button class="btn btn-primary" onclick="loadOverview()">&#8635; Refresh</button>
  </div>
  <div class="stats" id="ovKpis"></div>
  <div class="ov-attn" id="ovAttention"></div>
  <div class="ov-grid">
    <div class="card"><div class="card-head"><h3>Fleet Status</h3></div><div class="card-body"><div class="ov-cwrap"><canvas id="chStatus"></canvas></div></div></div>
    <div class="card"><div class="card-head"><h3>Platform Split</h3></div><div class="card-body"><div class="ov-cwrap"><canvas id="chPlatform"></canvas></div></div></div>
    <div class="card ov-wide"><div class="card-head"><h3>Coordinator-wise Fleet <span class="ov-note">&nbsp;— red = halted/idle</span></h3></div><div class="card-body"><div class="ov-cwrap tall"><canvas id="chCoord"></canvas></div></div></div>
    <div class="card ov-wide"><div class="card-head"><h3>Trip Volume <span class="ov-note">&nbsp;— last 14 days</span></h3></div><div class="card-body"><div class="ov-cwrap"><canvas id="chTrips"></canvas></div></div></div>
    <div class="card"><div class="card-head"><h3>Trip Cost <span class="ov-note">&nbsp;— diesel vs other</span></h3></div><div class="card-body"><div class="ov-cwrap"><canvas id="chCostSplit"></canvas></div></div></div>
    <div class="card"><div class="card-head"><h3>Cost by Coordinator</h3></div><div class="card-body"><div class="ov-cwrap"><canvas id="chCostCoord"></canvas></div></div></div>
  </div>
</div>


<div class="panel" id="panelPortMgmt">
  <div class="card"><div class="card-head"><h3>&#128674; Port Management</h3></div>
    <div class="card-body">
      <div style="font-size:12px;color:var(--text3);margin-bottom:14px">Create and manage the port logins (Gate / Allocation / Billing). Each user sees only their own screen.</div>
      <div style="font-weight:700;font-family:'Poppins',sans-serif;margin-bottom:8px">Port Users</div>
      <div id="pmUsers"></div>
      <div class="form-row" style="margin-top:14px">
        <div class="field"><label>Name</label><input id="pmName" placeholder="Full name"></div>
        <div class="field"><label>Username</label><input id="pmUser" placeholder="login id"></div>
        <div class="field"><label>Password</label><input id="pmPass" placeholder="password"></div>
        <div class="field"><label>Port (optional)</label><select id="pmExtra"><option value="">Any / pick per entry</option></select></div>
        <div class="field"><label>Depo name (for Depo logins)</label><input id="pmDepo" placeholder="e.g. Vaghasiya Depo"></div>
        <div class="field"><label>BA (for BA logins)</label><select id="pmBA"><option value="">— none —</option><option>Dharmesh</option><option>Jalpesh</option><option>Tulsi</option><option>Ravi</option><option>Cpil</option></select></div>
      </div>
      <div class="field" style="margin-top:10px"><label>Pages this login can use</label><div id="pmPages" style="display:flex;flex-wrap:wrap;gap:8px 16px;padding-top:8px"><label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px"><input type="checkbox" class="pm-pg" value="gate"> 🚪 Gate</label><label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px"><input type="checkbox" class="pm-pg" value="pregate"> 🛂 Pre Gate</label><label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px"><input type="checkbox" class="pm-pg" value="allocate"> 📦 Allocation</label><label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px"><input type="checkbox" class="pm-pg" value="bill"> 🧾 Billing</label><label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px"><input type="checkbox" class="pm-pg" value="tripend"> ✅ Trip End</label><label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px"><input type="checkbox" class="pm-pg" value="depo"> 🏬 Depo</label><label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px"><input type="checkbox" class="pm-pg" value="ba"> 🧑‍💼 BA</label></div></div>
      <div id="pmPermBox" style="display:none;margin-top:10px;background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:11px">
        <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;display:block;margin-bottom:8px;font-family:'Poppins',sans-serif">🔑 Permissions — owner only</label>
        <div style="display:flex;flex-wrap:wrap;gap:7px 20px">
          <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" id="pmCanPortDelete"> 🗑️ Can delete port records</label>
          <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" id="pmCanEditBilling"> ✏️ Can edit billing</label>
          <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" id="pmCanPortEdit"> 🛠️ Can correct entries</label>
          <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" id="pmCanBulkBill"> 🧾 Can bulk-upload bills</label>
          <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" id="pmCanManageVehicle"> 🛠 Can manage vehicles (reverse / delete)</label>
          <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" id="pmCanBulkAlloc"> 📦 Can bulk-upload on Allocation / BA</label>
          <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" id="pmCanRateMaster"> 💲 Can set the rate master</label>
        </div>
      </div>
      <div class="field" style="margin-top:10px"><label>👁 Pages this login can view (view only — its own pages above always show)</label><div id="pmViewPages" style="display:flex;flex-wrap:wrap;gap:8px 16px;padding-top:8px"></div></div>
      <button class="btn btn-primary" onclick="pmAddUser()" style="margin-top:12px">+ Add Port User</button>
    </div>
  </div>
  <div class="card"><div class="card-head"><h3>Masters</h3></div>
    <div class="card-body">
      <div style="font-size:12px;color:var(--text3);margin-bottom:12px">Upload each master (single column of names). Columns get mapped once you share the files.</div>
      <div id="pmMasters"></div>
    </div>
  </div>
</div>

<div class="panel" id="panelPortReports">
  <div class="card"><div class="card-head"><h3>&#128202; Reports &amp; Data</h3><span style="display:flex;gap:8px"><button class="btn" id="pmMvBtn" style="display:none;background:#7c2d12;color:#fff;border-color:#7c2d12" onclick="portMvOpen()">🛠 Manage vehicle</button><button class="btn" id="pmRateBtn" style="display:none" onclick="portRateOpen()">💲 Rate master</button><button class="btn" id="pmDzBtn" style="display:none;background:#991b1b;color:#fff;border-color:#991b1b" onclick="portDayZeroOpen()">🧹 Day zero</button><button class="btn" id="pmRptBtn" style="display:none" onclick="portReportOpen()">⬇ Report by dates</button><button class="btn btn-primary" onclick="pmExportExcel()">&#11015; Smart Report (Excel)</button><button class="btn" onclick="pmLoadReports()">&#8635; Refresh</button></span></div>
    <div class="card-body">
      <div style="font-size:12px;color:var(--text3);margin-bottom:12px">Drill into each part — pick Gate / Allocation / Billing / Stock Point, filter by port and date. Weighment-slip photos open on tap.</div>
      <div id="pmReports"><div style="color:var(--text3);font-size:12px">Loading…</div></div>
    </div>
  </div>
</div>


<div class="panel" id="panelUsage">
  <div class="card"><div class="card-head"><h3>&#128200; Usage</h3><button class="btn" onclick="loadUsage()">&#8635; Refresh</button></div>
    <div class="card-body">
      <div style="font-size:12px;color:var(--text3);margin-bottom:12px">How much the app is being used — system time is captured live; sorted by most active (30 days).</div>
      <div id="usageBody"><div style="color:var(--text3);font-size:12px">Loading…</div></div>
    </div>
  </div>
</div>

<div class="panel" id="panelGpsDirect">
  <div class="card"><div class="card-head"><h3>&#128225; GPS-Direct — own devices</h3>
    <button class="btn" onclick="loadGpsDirect()">&#8635; Refresh</button></div>
    <div class="card-body">
      <div id="gdMsg" style="font-size:12px;color:var(--text3);margin-bottom:10px">Live positions from your own GPS trackers (via Traccar).</div>
      <div id="gdMap" style="width:100%;height:380px;border-radius:12px;overflow:hidden;border:1px solid var(--border);margin-bottom:14px;background:var(--bg2)"></div>
      <div id="gdList"></div>
    </div>
  </div>
</div>

<div class="panel" id="panelDashboard">
  <!-- ===== VENDOR TOGGLE (WheelsEye integration) ===== -->
  <div id="vendorToggleBar" style="display:none;gap:10px;margin-bottom:14px;flex-wrap:wrap;align-items:center">
    <div style="display:flex;gap:6px;padding:5px;background:var(--white);border-radius:12px;box-shadow:var(--shadow);border:1px solid var(--border)">
      <button onclick="switchVendor('BLACKBUCK')" id="btnVendorBB" style="padding:9px 18px;border:none;border-radius:8px;cursor:pointer;font-weight:700;font-family:'Inter',sans-serif;font-size:12px;background:var(--primary);color:#fff;transition:all .2s;display:flex;align-items:center;gap:6px">
        <span style="font-size:14px">🚛</span>
        <span>BlackBuck</span>
        <span id="bbCountBadge" style="font-family:'IBM Plex Mono',monospace;font-size:10px;opacity:0.9"></span>
      </button>
      <button onclick="switchVendor('WHEELSEYE')" id="btnVendorWE" style="padding:9px 18px;border:none;border-radius:8px;cursor:pointer;font-weight:700;font-family:'Inter',sans-serif;font-size:12px;background:#f0f0f0;color:#555;transition:all .2s;display:flex;align-items:center;gap:6px">
        <span style="font-size:14px">🛞</span>
        <span>WheelsEye</span>
        <span id="weCountBadge" style="font-family:'IBM Plex Mono',monospace;font-size:10px;opacity:0.85"></span>
      </button>
    </div>
    <!-- WheelsEye vendor code filter (only visible when WheelsEye is active) -->
    <div id="weVendorFilterWrap" style="display:none;align-items:center;gap:6px;padding:5px 12px;background:var(--white);border-radius:12px;box-shadow:var(--shadow);border:1px solid var(--border)">
      <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;font-family:'Poppins',sans-serif">Filter:</label>
      <select id="weVendorFilter" onchange="onWeVendorChange()" style="padding:7px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;outline:none;font-family:'Inter',sans-serif;cursor:pointer;min-width:180px;background:var(--white)">
        <option value="CPIL">⏳ Loading...</option>
      </select>
    </div>
  </div>
  <div class="stats" id="dashStats"></div>
  <div class="card">
    <div class="card-head">
      <h3 id="dashTitle">Fleet Vehicles</h3>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <input type="text" placeholder="Search vehicle..." id="dashSearch" style="padding:7px 12px;border:1px solid var(--border);border-radius:8px;font-size:11px;width:180px;outline:none;font-family:'IBM Plex Mono',monospace;transition:border .2s" oninput="renderVehicles()">
        <div style="display:flex;flex-direction:column;gap:2px">
          <select id="dashFilter" onchange="renderVehicles()" style="padding:7px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;outline:none;font-family:'Inter',sans-serif;cursor:pointer">
            <option value="all">All Status</option><option value="moving">Moving</option><option value="break">Break</option><option value="halted">Halted</option><option value="idle">Idle</option><option value="notlisted">Not on GPS</option><option value="storage">Convert Storage</option>
          </select>
          <div id="statusDefn" style="font-size:9px;color:var(--text3);max-width:240px;line-height:1.3;font-family:'Inter',sans-serif"></div>
        </div>
        <select id="dashDeptFilter" onchange="renderVehicles()" style="padding:7px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;outline:none;font-family:'Inter',sans-serif;cursor:pointer;min-width:130px">
          <option value="ALL">All departments</option><option value="ALDS">ALDS</option><option value="PCD">PCD</option>
        </select>
        <select id="dashPlatformFilter" onchange="renderVehicles()" style="padding:7px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;outline:none;font-family:'Inter',sans-serif;cursor:pointer;min-width:140px">
          <option value="ALL">All platforms</option><option value="BLACKBUCK">BlackBuck</option><option value="WHEELSEYE">WheelsEye</option><option value="NOTLISTED">Not on GPS</option>
        </select>
        <!-- MOD 4: Coordinator filter dropdown -->
        <select id="dashCoordFilter" onchange="renderVehicles()" style="padding:7px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;outline:none;font-family:'Inter',sans-serif;cursor:pointer;min-width:150px">
          <option value="all">All Coordinators</option>
          <option value="unassigned">Unassigned</option>
        </select>
        <button class="btn" onclick="refreshVehicles()">↻ Refresh</button>
        <button class="btn" onclick="gpsDiag()" title="Why are vehicles Not on GPS?">🔍 GPS Check</button>
        <!-- MOD 2: Column-select download -->
        <button class="btn btn-green" onclick="openReportModal()">⬇ Download Report</button>
      </div>
    </div>
    <div>
      <div class="veh-row veh-head"><div>Sr</div><div>Vehicle</div><div>Status</div><div>Platform</div><div>Speed</div><div>Distance</div><div>Location</div><div>Coordinator</div><div>Updated</div></div>
      <div id="vehicleList" style="max-height:520px;overflow-y:auto"></div>
    </div>
  </div>
</div>

<!-- ===== TEAM HIGHLIGHTS ===== -->
<div class="panel" id="panelTeam">
  <div class="stats" id="teamStats"></div>
  <!-- MOD 4: Coordinator filter for team view -->
  <div style="margin-bottom:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">
    <div class="coord-filter">
      <label style="font-size:11px;font-weight:600;color:var(--text2)">Filter:</label>
      <select id="teamCoordFilter" onchange="filterTeamHighlights()" style="padding:7px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;outline:none;font-family:'Inter',sans-serif;cursor:pointer;min-width:180px">
        <option value="all">All Coordinators</option>
      </select>
    </div>
    <button class="btn btn-green" onclick="openReportModal('team')">⬇ Team Report</button>
  </div>
  <div id="teamHighlights"></div>
</div>

<!-- ===== USERS ===== -->
<div class="panel" id="panelUsers">
  <div class="card">
    <div class="card-head">
      <h3>User Management</h3>
      <button id="addUserBtn" class="btn btn-primary admin-only-btn" onclick="showAddUser()">+ Add User</button>
    </div>
    <div class="card-body" id="addUserForm" style="display:none">
      <div class="form-row">
        <div class="field"><label>Name</label><input id="nuName" placeholder="Full name"></div>
        <div class="field"><label>Username</label><input id="nuUser" placeholder="Login username"></div>
        <div class="field"><label>Password</label><input id="nuPass" type="password" placeholder="Set password"></div>
        <div class="field"><label>Phone</label><input id="nuPhone" type="tel" inputmode="numeric" maxlength="10" oninput="phoneInput(this)" placeholder="10-digit mobile"></div>
        <div class="field"><label>Role</label><select id="nuRole" onchange="nuDeptToggle()"><option value="individual">Individual — pick pages</option><option value="coordinator">Coordinator</option></select></div>
        <div class="field" id="nuDeptWrap"><label>Departments (coordinators only)</label>
          <div style="display:flex;gap:12px;align-items:center;padding-top:6px">
            <label style="display:flex;align-items:center;gap:4px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" id="nuDeptALDS" checked> 🏪 ALDS</label>
            <label style="display:flex;align-items:center;gap:4px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" id="nuDeptPCD"> 🛢️ PCD</label>
          </div>
        </div>
        <div class="field" id="nuPagesWrap" style="display:none;flex-basis:100%"><label>Pages this Individual can open — only the ticked pages will show</label>
          <div style="display:flex;flex-wrap:wrap;gap:8px 14px;padding-top:6px">
            <label style="display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" class="nu-dashpg" value="overview"> 📊 Dashboard</label>
            <label style="display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" class="nu-dashpg" value="dashboard"> Live Tracking</label>
            <label style="display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" class="nu-dashpg" value="mapView"> 🗺️ Map View</label>
            <label style="display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" class="nu-dashpg" value="tripPlanner"> 🧭 Trip Planner</label>
            <label style="display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" class="nu-dashpg" value="runningTrips"> 🚚 Running Trips</label>
            <label style="display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" class="nu-dashpg" value="drivers"> 🪪 Drivers</label>
            <label style="display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" class="nu-dashpg" value="team"> Team Highlights</label>
            <label style="display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" class="nu-dashpg" value="assign"> Assignments</label>
            <label style="display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" class="nu-dashpg" value="snapshots"> KM Snapshots</label>
            <label style="display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" class="nu-dashpg" value="travelHistory"> Travel History</label>
            <label style="display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" class="nu-dashpg" value="gpsDirect"> 🛰️ GPS-Direct</label>
            <label style="display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" class="nu-dashpg" value="portMgmt"> 📊 Port Reports</label>
          </div>
        </div>
        <div class="field" style="display:flex;align-items:flex-end;gap:6px">
          <button class="btn btn-primary" onclick="createUser()">Create</button>
          <button class="btn" onclick="cancelAddUser()">Cancel</button>
        </div>
      </div>
    </div>
    <div id="userList"></div>
  </div>
</div>

<!-- ===== ASSIGNMENTS ===== -->
<div class="panel" id="panelAssign">
  <div class="card">
    <div class="card-head">
      <h3>Vehicle → Coordinator Assignment</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap" id="assignActions">
        <select id="assignCoord" style="padding:7px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;outline:none;min-width:180px"><option value="">Select coordinator...</option></select>
        <button class="btn btn-primary" onclick="bulkAssign()">Assign Selected</button>
        <button class="btn btn-red" onclick="bulkUnassign()">Remove Selected</button>
        <button class="btn" onclick="restoreAllAssignments()" id="restoreAssignBtn" style="font-size:10px;background:var(--amberBg);color:var(--amber);border-color:var(--amber)">🔄 Restore Original</button>
        <button class="btn" onclick="downloadAssignTemplate()">⬇ Sample Template</button>
        <button class="btn btn-green" onclick="exportAssignments()">⬇ Export Current</button>
        <label class="btn" style="cursor:pointer"><input type="file" accept=".xlsx,.csv" onchange="uploadAssignMapping(this)" style="display:none">⬆ Upload Mapping</label>
      </div>
    </div>
    <div>
      <div style="padding:10px 14px;display:flex;gap:8px;border-bottom:1px solid var(--border);align-items:center;flex-wrap:wrap">
        <button class="btn" onclick="toggleSelectAll()" style="font-size:10px">Select All / None</button>
        <input type="text" placeholder="Search vehicle..." id="assignSearch" oninput="renderAssignments()" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;width:160px;outline:none;font-family:'IBM Plex Mono',monospace">
        <select id="assignCoordFilter" onchange="renderAssignments()" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;outline:none;min-width:140px">
          <option value="all">All Coordinators</option>
          <option value="unassigned">Unassigned Only</option>
        </select>
        <span id="assignCount" style="font-size:10px;color:var(--text3);margin-left:auto"></span>
      </div>
      <div id="assignList" style="max-height:500px;overflow-y:auto"></div>
    </div>
  </div>
</div>

<!-- ===== VEHICLE DETAIL ===== -->
<div class="panel" id="panelDetail">
  <div style="margin-bottom:14px"><button class="btn" onclick="showPanel('dashboard')">← Back to fleet</button></div>
  <div class="card">
    <div class="card-head"><h3 id="detailTitle">Vehicle</h3><span class="badge" id="detailStatus"></span></div>
    <div class="card-body" id="detailInfo"></div>
  </div>
  <!-- MOD 3: WhatsApp template picker in vehicle detail -->
  <div id="waPickerSection" style="display:none">
    <div class="wa-picker">
      <h4>📱 Send WhatsApp Message</h4>
      <div class="wa-templates" id="waTemplateList"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <input id="waCustomMsg" placeholder="Or type a custom message..." style="flex:1;padding:9px 12px;border:1px solid var(--border);border-radius:8px;font-size:11px;font-family:'Inter',sans-serif;outline:none;min-width:200px">
        <button class="btn btn-wa" onclick="sendWhatsAppFromPicker()">Send via WhatsApp</button>
      </div>
    </div>
  </div>
  <div class="card" style="margin-top:14px">
    <div class="card-head"><h3>Comments & Remarks</h3></div>
    <div id="commentList" style="max-height:300px;overflow-y:auto"></div>
    <div class="comment-input">
      <input id="commentText" placeholder="Add a comment or remark about this vehicle..." onkeydown="if(event.key==='Enter')addComment()">
      <button class="btn btn-primary" onclick="addComment()">Post</button>
    </div>
  </div>
</div>

<!-- ===== FLEET MANAGER ===== -->
<div class="panel" id="panelMaster">
  <div class="card">
    <div class="card-head">
      <h3>Vehicle & Driver Master Data</h3>
      <div style="display:flex;gap:8px">
        <label class="btn" id="btnReplaceMaster" style="cursor:pointer;display:none"><input type="file" accept=".xlsx,.csv" onchange="replaceMasterUpload(this)" style="display:none">⬆ Replace Master (Excel)</label>
        <button class="btn" onclick="downloadSampleMaster()">⬇ Sample Template</button>
        <button class="btn btn-green" onclick="exportMaster()">⬇ Export Current</button>
      </div>
    </div>
    <div class="card-body">
      <div class="form-row">
        <div class="field"><label>Vehicle No</label><input id="vmTruck" placeholder="GJ-06-AB-1234" style="font-family:'IBM Plex Mono',monospace"></div>
        <div class="field"><label>Model</label><input id="vmModel" placeholder="Tata LPT 1613"></div>
        <div class="field"><label>Capacity</label><input id="vmCap" placeholder="16 Ton"></div>
        <div class="field"><label>Driver Name</label><input id="vmDriver" placeholder="Ramesh Kumar"></div>
        <div class="field"><label>Driver Phone</label><input id="vmPhone" type="tel" inputmode="numeric" maxlength="10" oninput="phoneInput(this)" placeholder="10-digit mobile"></div>
        <div class="field" style="display:flex;align-items:flex-end"><button class="btn btn-primary" onclick="saveMasterVehicle()">Save</button></div>
      </div>
    </div>
    <div id="masterList"></div>
  </div>
</div>

<div class="panel" id="panelSnapshots">
  <div class="card">
    <div class="card-head">
      <h3>📊 Daily KM Snapshots</h3>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:6px">
          <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px">From</label>
          <input type="date" id="snapFrom" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;font-family:'IBM Plex Mono',monospace">
        </div>
        <div style="display:flex;align-items:center;gap:6px">
          <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px">To</label>
          <input type="date" id="snapTo" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;font-family:'IBM Plex Mono',monospace">
        </div>
        <button class="btn btn-primary" onclick="loadKmReport()">Load Report</button>
        <button class="btn btn-green" onclick="exportKmReport()">⬇ Export Excel</button>
      </div>
    </div>
    <div class="card-body">
      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-bottom:14px">
        <div id="snapSummary" style="font-size:12px;color:var(--text2)">Select a date range and click "Load Report" to see historical KM data.</div>
        <button class="btn" onclick="triggerSnapshot()" id="snapTriggerBtn" style="display:none;margin-left:auto;font-size:10px;background:var(--amberBg);color:var(--amber);border-color:var(--amber)">⚡ Take Snapshot Now</button>
      </div>
      <div id="snapQuickPicks" style="display:flex;gap:6px;margin-bottom:14px;flex-wrap:wrap;align-items:center">
        <button class="btn" onclick="setSnapRange(1)" style="font-size:10px">Today</button>
        <button class="btn" onclick="setSnapRange(7)" style="font-size:10px">Last 7 Days</button>
        <button class="btn" onclick="setSnapRange(15)" style="font-size:10px">Last 15 Days</button>
        <button class="btn" onclick="setSnapRange(30)" style="font-size:10px">Last 30 Days</button>
        <span style="margin-left:12px;font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px">Filter:</span>
        <select id="snapCoordFilter" onchange="filterKmReport()" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;outline:none;min-width:140px">
          <option value="all">All Coordinators</option>
        </select>
        <input type="text" id="snapVehicleSearch" placeholder="🔍 Search vehicle..." oninput="filterKmReport()" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;font-family:'IBM Plex Mono',monospace;width:160px;outline:none">
      </div>
    </div>
    <div id="kmReportBody" style="overflow-x:auto"></div>
  </div>
  <div class="card" id="snapLogCard" style="display:none">
    <div class="card-head"><h3>Snapshot Logs (Admin Only)</h3></div>
    <div id="snapLogs"></div>
  </div>
</div>

<div class="panel" id="panelTravelHistory">
  <div class="card">
    <div class="card-head">
      <h3>🗺️ Travel History</h3>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <div style="position:relative">
          <input type="text" id="thVehicleSearch" list="thVehicleList" placeholder="🔍 Search vehicle..." autocomplete="off" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;font-family:'IBM Plex Mono',monospace;min-width:200px;background:var(--white)">
          <datalist id="thVehicleList"></datalist>
        </div>
        <input type="date" id="thFrom" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;font-family:'IBM Plex Mono',monospace">
        <input type="date" id="thTo" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:11px;font-family:'IBM Plex Mono',monospace">
        <button class="btn btn-primary" onclick="loadTravelHistory()">Load History</button>
        <button class="btn btn-green" onclick="exportTravelHistory()">⬇ Export</button>
      </div>
    </div>
    <div class="card-body">
      <div style="display:flex;gap:6px;margin-bottom:14px;flex-wrap:wrap">
        <button class="btn" onclick="setThRange(1)" style="font-size:10px">Today</button>
        <button class="btn" onclick="setThRange(3)" style="font-size:10px">Last 3 Days</button>
        <button class="btn" onclick="setThRange(7)" style="font-size:10px">Last 7 Days</button>
      </div>
      <div id="thSummary" style="font-size:12px;color:var(--text2);margin-bottom:10px">Select a vehicle and date range to view travel history.</div>
      <div id="thAdminBtn" style="display:none;margin-bottom:10px"><button class="btn" onclick="manualCaptureBreadcrumbs()" id="thCaptureBtn" style="font-size:10px;background:var(--amberBg);color:var(--amber);border-color:var(--amber)">⚡ Capture GPS Now</button></div>
    </div>
  </div>

  <!-- Stats Cards -->
  <div id="thStats" style="display:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:18px"></div>

  <!-- Map -->
  <div class="card" id="thMapCard" style="display:none">
    <div class="card-head"><h3>Route Map</h3></div>
    <div id="thMap" style="height:400px;width:100%;border-radius:0 0 14px 14px"></div>
  </div>

  <!-- Timeline -->
  <div class="card" id="thTimelineCard" style="display:none">
    <div class="card-head"><h3>Travel Timeline</h3></div>
    <div id="thTimeline" style="max-height:400px;overflow-y:auto"></div>
  </div>

  <!-- Stoppages -->
  <div class="card" id="thStoppageCard" style="display:none">
    <div class="card-head"><h3>Stoppages</h3></div>
    <div id="thStoppages"></div>
  </div>
</div>

<div class="platform-footer">Wheelon <span class="verNum">v4.5</span> &nbsp;•&nbsp; Developer: <span>Sunny Gupta</span></div>

</div><!-- end app -->

<!-- ===== REPORT COLUMN MODAL (MOD 2) ===== -->
<div class="modal-overlay" id="reportModal">
  <div class="modal">
    <h3>Download Report</h3>
    <div class="modal-sub">Select columns to include in your Excel report</div>
    <div style="margin-bottom:14px;display:flex;gap:8px">
      <button class="btn" onclick="reportSelectAll(true)" style="font-size:10px">Select All</button>
      <button class="btn" onclick="reportSelectAll(false)" style="font-size:10px">Deselect All</button>
    </div>
    <div class="modal-grid" id="reportColumns"></div>
    <div class="modal-actions">
      <button class="btn" onclick="closeReportModal()">Cancel</button>
      <button class="btn btn-green" onclick="downloadWithColumns()">⬇ Download Excel</button>
    </div>
  </div>
</div>

<!-- ===== PASSWORD CHANGE MODAL ===== -->
<div class="modal-overlay" id="passwordModal">
  <div class="modal">
    <h3>Change Password</h3>
    <div class="modal-sub">Enter your current password and choose a new one</div>
    <div style="margin-bottom:12px">
      <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;display:block;margin-bottom:5px">Current Password</label>
      <input type="password" id="cpCurrent" placeholder="Enter current password" style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none">
    </div>
    <div style="margin-bottom:12px">
      <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;display:block;margin-bottom:5px">New Password</label>
      <input type="password" id="cpNew" placeholder="Min 6 characters" style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none">
    </div>
    <div style="margin-bottom:16px">
      <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;display:block;margin-bottom:5px">Confirm New Password</label>
      <input type="password" id="cpConfirm" placeholder="Re-enter new password" style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none">
    </div>
    <div id="cpError" style="font-size:11px;color:var(--red);min-height:16px;margin-bottom:10px"></div>
    <div class="modal-actions">
      <button class="btn" onclick="closePasswordModal()">Cancel</button>
      <button class="btn btn-primary" onclick="changePassword()">Change Password</button>
    </div>
  </div>
</div>

<!-- ===== RESET PASSWORD MODAL (Admin) ===== -->
<div class="modal-overlay" id="resetPwModal">
  <div class="modal">
    <h3>Reset User Password</h3>
    <div class="modal-sub">Set a new password for <strong id="rpUserName"></strong></div>
    <input type="hidden" id="rpUserId">
    <div style="margin-bottom:16px">
      <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;display:block;margin-bottom:5px">New Password</label>
      <input type="password" id="rpNew" placeholder="Min 6 characters" style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none">
    </div>
    <div id="rpError" style="font-size:11px;color:var(--red);min-height:16px;margin-bottom:10px"></div>
    <div class="modal-actions">
      <button class="btn" onclick="closeResetPwModal()">Cancel</button>
      <button class="btn btn-primary" onclick="resetUserPassword()">Reset Password</button>
    </div>
  </div>
</div>

<!-- ===== MAP VIEW (Phase A) ===== -->
<div class="panel" id="panelMapView">
  <!-- Top bar: vendor toggle (same as dashboard) + filters + search -->
  <div id="mapTopBar" style="display:flex;gap:10px;margin-bottom:12px;flex-wrap:wrap;align-items:center">
    <!-- Vendor toggle pills -->
    <div style="display:flex;gap:6px;padding:5px;background:var(--white);border-radius:12px;box-shadow:var(--shadow);border:1px solid var(--border)">
      <button onclick="mapSwitchVendor('BLACKBUCK')" id="mapBtnBB" style="padding:8px 16px;border:none;border-radius:8px;cursor:pointer;font-weight:700;font-family:'Inter',sans-serif;font-size:11px;background:var(--primary);color:#fff;transition:all .2s;display:flex;align-items:center;gap:6px">
        <span style="font-size:13px">🚛</span><span>BlackBuck</span><span id="mapBBCount" style="font-family:'IBM Plex Mono',monospace;font-size:10px;opacity:0.9"></span>
      </button>
      <button onclick="mapSwitchVendor('WHEELSEYE')" id="mapBtnWE" style="padding:8px 16px;border:none;border-radius:8px;cursor:pointer;font-weight:700;font-family:'Inter',sans-serif;font-size:11px;background:#f0f0f0;color:#555;transition:all .2s;display:flex;align-items:center;gap:6px">
        <span style="font-size:13px">🛞</span><span>WheelsEye</span><span id="mapWECount" style="font-family:'IBM Plex Mono',monospace;font-size:10px;opacity:0.85"></span>
      </button>
    </div>
    <!-- Status filter chips -->
    <div style="display:flex;gap:5px;padding:5px;background:var(--white);border-radius:12px;box-shadow:var(--shadow);border:1px solid var(--border)" id="mapStatusChips">
      <button onclick="mapSetStatusFilter('all')"     class="map-chip map-chip-active" data-status="all"     style="padding:6px 12px;border:none;border-radius:7px;cursor:pointer;font-weight:600;font-family:'Inter',sans-serif;font-size:11px;background:var(--text1);color:#fff;transition:all .15s">All</button>
      <button onclick="mapSetStatusFilter('moving')"  class="map-chip" data-status="moving"  style="padding:6px 12px;border:none;border-radius:7px;cursor:pointer;font-weight:600;font-family:'Inter',sans-serif;font-size:11px;background:#f0f0f0;color:#555;transition:all .15s">🟢 Moving</button>
      <button onclick="mapSetStatusFilter('halted')"  class="map-chip" data-status="halted"  style="padding:6px 12px;border:none;border-radius:7px;cursor:pointer;font-weight:600;font-family:'Inter',sans-serif;font-size:11px;background:#f0f0f0;color:#555;transition:all .15s">🔴 Halted</button>
      <button onclick="mapSetStatusFilter('idle')"    class="map-chip" data-status="idle"    style="padding:6px 12px;border:none;border-radius:7px;cursor:pointer;font-weight:600;font-family:'Inter',sans-serif;font-size:11px;background:#f0f0f0;color:#555;transition:all .15s">🟡 Idle</button>
      <button onclick="mapSetStatusFilter('stale')"   class="map-chip" data-status="stale"   style="padding:6px 12px;border:none;border-radius:7px;cursor:pointer;font-weight:600;font-family:'Inter',sans-serif;font-size:11px;background:#f0f0f0;color:#555;transition:all .15s">⚫ Stale</button>
    </div>
    <!-- Facility toggles (Plants / Stations / Dealers) — off by default; each reveals its markers + 1km geofence circles -->
    <div style="display:flex;gap:5px;padding:5px;background:var(--white);border-radius:12px;box-shadow:var(--shadow);border:1px solid var(--border)" id="mapFacilityToggles" title="Show facility locations + 1 km geofence circles">
      <button onclick="mapToggleFacilityType('plant')"   class="map-fac-toggle" data-fac="plant">🏭 Plants <span id="mapFacCntPlant" style="font-family:'IBM Plex Mono',monospace;font-size:9px;opacity:0.7"></span></button>
      <button onclick="mapToggleFacilityType('station')" class="map-fac-toggle" data-fac="station">⛽ Stations <span id="mapFacCntStation" style="font-family:'IBM Plex Mono',monospace;font-size:9px;opacity:0.7"></span></button>
      <button onclick="mapToggleFacilityType('dealer')"  class="map-fac-toggle" data-fac="dealer">🏪 Dealers <span id="mapFacCntDealer" style="font-family:'IBM Plex Mono',monospace;font-size:9px;opacity:0.7"></span></button>
    </div>
    <!-- Coordinator filter (admin/manager only) -->
    <select id="mapCoordFilter" onchange="mapApplyFilters()" style="padding:8px 12px;border:1px solid var(--border);border-radius:10px;font-size:11px;outline:none;font-family:'Inter',sans-serif;cursor:pointer;background:var(--white);box-shadow:var(--shadow);min-width:150px">
      <option value="all">👥 All Coordinators</option>
      <option value="unassigned">⚠️ Unassigned</option>
    </select>
    <!-- Search bar -->
    <input type="text" id="mapSearch" placeholder="🔍 Search truck (Enter to select)" oninput="mapApplyFilters()" onkeydown="if(event.key==='Enter'){event.preventDefault();mapSearchEnter();}" title="Type a truck number and press Enter to select it as the measure-from truck (works even if it's inside a cluster)" style="padding:9px 14px;border:1px solid var(--border);border-radius:10px;font-size:11px;width:220px;outline:none;font-family:'IBM Plex Mono',monospace;background:var(--white);box-shadow:var(--shadow);transition:border .2s">
    <!-- Refresh button -->
    <button class="btn" onclick="mapRefreshNow()" style="font-size:11px">↻ Refresh</button>
    <!-- Auto-refresh indicator -->
    <div id="mapRefreshStatus" style="font-size:10px;color:var(--text3);font-family:'IBM Plex Mono',monospace;display:flex;align-items:center;gap:6px">
      <span id="mapRefreshDot" style="display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--green)"></span>
      <span id="mapRefreshText">Auto 30s</span>
    </div>
    <!-- Fullscreen button -->
    <button onclick="mapToggleFullscreen()" id="mapFullscreenBtn" title="Toggle Fullscreen" style="padding:8px 10px;background:var(--white);border:1px solid var(--border);border-radius:10px;cursor:pointer;font-size:13px;box-shadow:var(--shadow)">⛶</button>
  </div>

  <!-- Map + side panel container -->
  <div style="position:relative;width:100%;height:calc(100vh - 250px);min-height:520px;border-radius:14px;overflow:hidden;box-shadow:var(--shadow-md);border:1px solid var(--border);background:var(--white)">
    <!-- The map itself -->
    <div id="mapCanvas" style="width:100%;height:100%;background:#f0f0f0"></div>

    <!-- Live counter overlay (top-right of map, away from zoom controls) -->
    <div id="mapCounterOverlay" style="position:absolute;top:14px;right:14px;background:rgba(255,255,255,0.95);border-radius:10px;padding:10px 14px;box-shadow:0 2px 8px rgba(0,0,0,0.12);font-family:'IBM Plex Mono',monospace;font-size:11px;z-index:500;backdrop-filter:blur(8px);border:1px solid rgba(0,0,0,0.05);min-width:180px">
      <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:var(--text3);margin-bottom:6px;font-family:'Poppins',sans-serif">Live Counter</div>
      <div style="display:flex;justify-content:space-between;padding:2px 0"><span>🟢 Moving</span><span id="mapCntMoving" style="font-weight:700;color:var(--green)">0</span></div>
      <div style="display:flex;justify-content:space-between;padding:2px 0"><span>🔴 Halted</span><span id="mapCntHalted" style="font-weight:700;color:var(--red)">0</span></div>
      <div style="display:flex;justify-content:space-between;padding:2px 0"><span>🟡 Idle</span><span id="mapCntIdle" style="font-weight:700;color:var(--amber)">0</span></div>
      <div style="display:flex;justify-content:space-between;padding:2px 0"><span>⚫ Stale</span><span id="mapCntStale" style="font-weight:700;color:#888">0</span></div>
      <div style="display:flex;justify-content:space-between;padding:4px 0;border-top:1px solid var(--border);margin-top:4px"><span style="font-weight:700">Total</span><span id="mapCntTotal" style="font-weight:700;color:var(--primary)">0</span></div>
    </div>

    <!-- Slide-in side panel (hidden by default) -->
    <div id="mapSidePanel" style="position:absolute;top:0;right:-380px;width:360px;height:100%;background:var(--white);box-shadow:-4px 0 16px rgba(0,0,0,0.12);z-index:600;overflow-y:auto;transition:right .25s ease-out">
      <div id="mapSidePanelContent" style="padding:18px"></div>
    </div>
  </div>
</div>

<!-- ===== USER PROFILE / EDIT MODAL ===== -->
<div class="modal-overlay" id="profileModal">
  <div class="modal" style="max-width:520px">
    <div id="profileModalBody"></div>
  </div>
</div>

<div class="panel" id="panelTripPlanner">
  <div id="tpPortBand" style="display:none;margin-bottom:16px;background:var(--white);border:1px solid var(--border);border-radius:14px;box-shadow:var(--shadow);padding:14px 18px"></div>
  <div id="tpGrid" style="display:grid;gap:16px;align-items:start" class="tp-grid">
    <div class="card">
      <div class="card-head">
        <h3>🧭 Trip Planner</h3>
        <div id="tpAdminTools" style="display:none;gap:6px">
          <button class="btn" onclick="downloadTripLocTemplate()" style="font-size:10px">⬇ Locations Template</button>
          <label class="btn" style="cursor:pointer;font-size:10px"><input type="file" accept=".xlsx,.csv" onchange="uploadTripLocations(this)" style="display:none">⬆ Upload Locations</label>
        </div>
      </div>
      <div class="card-body">
        <div class="field" style="margin-bottom:12px;background:#eef6ff;border:1px solid #bcd9f5;border-radius:10px;padding:10px 12px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <label style="color:var(--primary);margin:0">⚓ Pick a port vehicle (reached loading)</label>
            <button type="button" class="btn" id="tpManualBtn" onclick="tpManualOpen()" style="font-size:11px;padding:5px 10px" title="The vehicle has reached the loading point but the port has not entered it yet">＋ Manual entry</button>
          </div>
          <div id="tpPortPick" class="tp-pick" style="position:relative;margin-top:6px">
            <div style="display:flex;gap:6px">
              <input id="tpPortSearch" name="wlon-tp-search" type="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" readonly onfocus="this.removeAttribute('readonly');tpPickOpen()" oninput="tpPickFilter()" onkeydown="tpPickKey(event)" placeholder="🔍 Type vehicle no., port or stage…" style="flex:1;min-width:0;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none;background:var(--white)">
              <button type="button" class="btn" onclick="tpPickClear()" title="Clear the search" style="font-size:11px;padding:5px 10px">✕</button>
            </div>
            <div id="tpPortList" class="tp-pick-list" style="display:none"></div>
          </div>
          <div style="font-size:10px;color:var(--text3);margin-top:4px">Type part of the number to find a vehicle. Picking one auto-fills the start, weights and route from the live port data and shows the port flow above. You can still edit anything — it never changes the port.</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">
          <div class="field"><label>Trip Start Date</label><input type="date" id="tpDate" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></div>
          <div class="field"><label>Select Vehicle</label><input list="tpVehList" id="tpVehicle" placeholder="Search vehicle…" oninput="tpOnVehicle()" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"><datalist id="tpVehList"></datalist></div>
        </div>
        <div style="display:flex;gap:2px;border-bottom:2px solid var(--border);margin:2px 0 14px;flex-wrap:wrap">
          <button type="button" class="tp-subtab on" data-tp="plan" onclick="tpSetTab('plan')">🧭 Trip Planning</button>
          <button type="button" class="tp-subtab" data-tp="exp" onclick="tpSetTab('exp')">💰 Trip Expenses</button>
          <button type="button" class="tp-subtab" data-tp="unload" onclick="tpSetTab('unload')">🏭 Unloading / Plant</button>
          <button type="button" class="tp-subtab" data-tp="bill" onclick="tpSetTab('bill')">🧾 Billing</button>
        </div>
        <div id="tpTab_plan" class="tp-tabpane">
        <div style="font-size:9px;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;font-weight:700;margin:2px 0 4px;font-family:'Poppins',sans-serif">Vehicle Loaded Qty</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px;margin-bottom:4px">
          <div class="field"><label>Net Weight <span style="color:var(--red)">★</span></label><input id="tpNet" type="number" min="0" step="any" placeholder="from 1st bill" oninput="tpNetTyped()" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></div>
          <div class="field"><label>Gross (optional)</label><input id="tpGross" type="number" min="0" step="any" placeholder="0" oninput="tpGrossTare()" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></div>
          <div class="field"><label>Tare (optional)</label><input id="tpTare" type="number" min="0" step="any" placeholder="0" oninput="tpGrossTare()" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></div>
        </div>
        <div id="tpNetHint" style="font-size:10.5px;color:var(--text3);margin-bottom:14px;line-height:1.45">Net weight comes from the 1st bill. Not billed yet? Type it, or fill Gross and Tare (Gross − Tare = Net).</div>
        <div style="font-size:9px;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;font-weight:700;margin:2px 0 6px;font-family:'Poppins',sans-serif">Route</div>
        <div class="field"><label>Start point</label>
          <input list="tpLocList" id="tpStart" placeholder="Search location…" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></div>
        <div style="font-size:9px;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;font-weight:700;margin:12px 0 4px;font-family:'Poppins',sans-serif">Stops <span style="text-transform:none;letter-spacing:0;font-weight:500">— 1st bill place first; rename, add or remove if the tanker was rerouted</span></div>
        <div id="tpStops"></div>
        <button class="btn" onclick="tpAddStop()" style="font-size:11px;margin:4px 0 12px">＋ Add Stop</button>
        <div class="field"><label>Destination (customer)</label>
          <input list="tpLocList" id="tpEnd" placeholder="Search location…" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></div>
        <div class="field" style="margin-top:10px"><label>Empty return to <span style="text-transform:none;letter-spacing:0;font-weight:500;color:var(--text3)">— where the empty tanker goes after the customer (Empty KM)</span></label>
          <div style="display:flex;gap:6px"><input list="tpLocList" id="tpEmptyTo" placeholder="Last destination, decided by transport…" style="flex:1;min-width:0;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"><button type="button" class="btn" onclick="tpEmptyToPort()" title="Back to the loading port" style="font-size:11px;padding:5px 9px;white-space:nowrap">↩ Port</button></div></div>
        <button class="btn btn-primary" onclick="tpCalculate()" style="width:100%;margin-top:12px;justify-content:center;font-size:15px;font-weight:700;padding:13px 16px">Calculate Route</button>
        <div id="tpSummary" style="margin-top:14px"></div>
        <div id="tpLegs" style="margin-top:8px"></div>
        <hr style="border:none;border-top:1px solid var(--border);margin:16px 0">
        <div style="font-size:11px;font-weight:800;color:var(--text1);margin-bottom:8px;font-family:'Poppins',sans-serif">✅ KM Approval</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div class="field"><label>Route KM</label><input id="tpBaseKm" readonly placeholder="(from route)" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;background:var(--bg);outline:none"></div>
          <div class="field"><label>Approved KM</label><input id="tpApprovedKm" type="number" oninput="tpKmApprovalCheck()" placeholder="(route + buffer)" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></div>
        </div>
        <div id="tpKmHint" style="font-size:11px;margin-top:6px;color:var(--text3)">Up to +20 km is self-approved; more needs Manager (≤50) or HOD (&gt;50).</div>
        <div id="tpApproverWrap" style="display:none;margin-top:8px">
          <label style="font-size:9px;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;font-weight:700;font-family:'Poppins',sans-serif">Request approval from</label>
          <select id="tpApprover" style="width:100%;margin-top:3px;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></select>
        </div>
        </div><!-- /tpTab_plan -->
        <div id="tpTab_exp" class="tp-tabpane" style="display:none">
        <div style="font-size:11px;font-weight:800;color:var(--text1);margin-bottom:8px;font-family:'Poppins',sans-serif">⛽ Diesel Amount</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div class="field"><label>Vehicle Number</label><input id="tpDvVeh" readonly placeholder="(from selected vehicle)" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;background:var(--bg);outline:none"></div>
          <div class="field"><label>Vehicle Average</label><div style="display:flex;gap:6px"><select id="tpAvgType" onchange="tpRecalcCost()" style="padding:8px;border:1px solid var(--border);border-radius:8px;font-size:11px"><option value="laden">Laden</option><option value="empty">Empty</option></select><input id="tpAvg" type="number" placeholder="(master)" oninput="tpRecalcCost()" style="flex:1;min-width:0;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></div></div>
          <div class="field"><label>Rate (by state)</label><input id="tpRate" type="number" placeholder="(master)" oninput="tpRecalcCost()" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></div>
          <div class="field"><label>Total Trip KM</label><input id="tpKm" type="number" readonly placeholder="(from route)" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;background:var(--bg);outline:none"></div>
        </div>
        <div class="field" style="margin-top:8px"><label>Diesel Value (Amount)</label><input id="tpDieselAmt" type="number" placeholder="wired later" oninput="tpRecalcCost()" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></div>
        <div style="font-size:9px;color:var(--text3);margin-top:3px">Formula (Rate × Avg × KM) to be finalised — editable for now.</div>
        <div style="font-size:11px;font-weight:800;color:var(--text1);margin:16px 0 8px;font-family:'Poppins',sans-serif">➕ Others</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div class="field"><label>Urea Purchase</label><input class="tp-other" type="number" placeholder="0" oninput="tpRecalcCost()" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></div>
          <div class="field"><label>Police Entry Fees</label><input class="tp-other" type="number" placeholder="0" oninput="tpRecalcCost()" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></div>
          <div class="field"><label>Border Expense</label><input class="tp-other" type="number" placeholder="0" oninput="tpRecalcCost()" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></div>
          <div class="field"><label>RTO Challan</label><input class="tp-other" type="number" placeholder="0" oninput="tpRecalcCost()" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></div>
          <div class="field"><label>Cash Toll</label><input class="tp-other" type="number" placeholder="0" oninput="tpRecalcCost()" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none"></div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:16px 0 8px;flex-wrap:wrap">
          <div style="font-size:11px;font-weight:800;color:var(--text1);font-family:'Poppins',sans-serif">🧾 Added expenses <span style="font-weight:500;color:var(--text3);font-family:'Inter',sans-serif">— name, amount and remark</span></div>
          <button type="button" class="btn" id="tpAddExpBtn" onclick="tpAddExpense()" style="font-size:11px;padding:5px 10px">＋ Add expense</button>
        </div>
        <div id="tpExpRows"></div>
        <div style="margin-top:16px;padding:14px;background:var(--primaryBg);border-radius:12px;display:flex;justify-content:space-between;align-items:center">
          <div style="font-size:12px;font-weight:800;color:var(--primary);font-family:'Poppins',sans-serif">TOTAL TRIP COST</div>
          <div id="tpTotalCost" class="mono" style="font-size:22px;font-weight:800;color:var(--primary)">₹0</div>
        </div>
        </div><!-- /tpTab_exp -->
        <div id="tpTab_unload" class="tp-tabpane" style="display:none">
          <div id="tpUnloadPanel"><div style="padding:18px;text-align:center;color:var(--text3);font-size:12px">🏭 <b style="color:var(--text1)">Unloading / Plant</b><br>Pick a vehicle with a running trip to record its unloading and the final destination.</div></div>
        </div>
        <div id="tpTab_bill" class="tp-tabpane" style="display:none">
          <div id="tpBillPanel"><div style="padding:18px;text-align:center;color:var(--text3);font-size:12px">Pick a port vehicle (above) to see its bills &amp; documents.</div></div>
        </div>
        <button class="btn btn-primary" onclick="tpCreateTrip()" style="width:100%;margin-top:12px;justify-content:center;font-size:15px;font-weight:700;padding:13px 16px">Create Trip</button>

      </div>
    </div>
    <div class="tp-rightcol" style="position:sticky;top:16px;min-width:0;height:calc(100vh - 40px)">
      <div id="tpMapWrap" style="position:relative;width:100%;height:100%;min-width:0;min-height:320px;border-radius:14px;overflow:hidden;border:1px solid var(--border);box-shadow:var(--shadow-md);background:var(--white)"><button type="button" id="tpFullBtn" onclick="tpToggleMapFull()" style="position:absolute;top:10px;left:10px;z-index:5;padding:6px 11px;font-size:11px;font-weight:700;border:1px solid var(--border);background:var(--white);border-radius:8px;cursor:pointer;box-shadow:var(--shadow);color:var(--primary)">⛶ Full view</button>
        <div id="tpMap" style="width:100%;height:100%"></div>
      </div>
    </div>
  </div>
  <datalist id="tpLocList"></datalist>
</div>

<div class="panel" id="panelDataMasters">
  <div class="card" style="margin-bottom:14px"><div class="card-head"><h3>🗃️ Data Masters</h3><div style="font-size:11px;color:var(--text3);max-width:520px">Reference data the Trip Planner reads. Upload each as Excel; final column formats to be confirmed — the template uses placeholder columns for now.</div></div></div>
  <div class="card" style="margin-bottom:14px"><div class="card-head"><h3>Diesel Master</h3><div style="display:flex;gap:8px"><button class="btn" onclick="dmDownloadTemplate('diesel')">⬇ Template</button><label class="btn" style="cursor:pointer"><input type="file" accept=".xlsx,.csv" onchange="dmUpload('diesel',this)" style="display:none">⬆ Upload</label></div></div><div class="card-body"><div id="dmView_diesel" style="font-size:11px;color:var(--text3)">—</div></div></div>
  <div class="card" style="margin-bottom:14px"><div class="card-head"><h3>Rate Master</h3><div style="display:flex;gap:8px"><button class="btn" onclick="dmDownloadTemplate('rate')">⬇ Template</button><label class="btn" style="cursor:pointer"><input type="file" accept=".xlsx,.csv" onchange="dmUpload('rate',this)" style="display:none">⬆ Upload</label></div></div><div class="card-body"><div id="dmView_rate" style="font-size:11px;color:var(--text3)">—</div></div></div>
  <div class="card" style="margin-bottom:14px"><div class="card-head"><h3>Vehicle Average Master</h3><div style="display:flex;gap:8px"><button class="btn" onclick="dmDownloadTemplate('vehicleAvg')">⬇ Template</button><label class="btn" style="cursor:pointer"><input type="file" accept=".xlsx,.csv" onchange="dmUpload('vehicleAvg',this)" style="display:none">⬆ Upload</label></div></div><div class="card-body"><div id="dmView_vehicleAvg" style="font-size:11px;color:var(--text3)">—</div></div></div>
</div>
<div class="panel" id="panelRunningTrips">
  <div class="card" style="margin-bottom:14px"><div class="card-head"><h3>🚚 Running Trips</h3><button class="btn" onclick="loadRunningTrips()">↻ Refresh</button></div></div>
  <div style="font-size:11px;font-weight:800;color:var(--text1);margin:6px 0 8px;font-family:'Poppins',sans-serif">● Running</div>
  <div id="rtRunning"></div>
  <div style="font-size:11px;font-weight:800;color:var(--text1);margin:18px 0 8px;font-family:'Poppins',sans-serif">Completed</div>
  <div id="rtCompleted"></div>
</div>
<div class="panel" id="panelDrivers">
  <div class="card" style="margin-bottom:14px">
    <div class="card-head"><h3>🪪 Drivers</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" id="drvAddBtn" onclick="drvOpen('')">＋ Add driver</button><button class="btn" onclick="loadDrivers()">↻ Refresh</button></div></div>
    <div class="drv-tabs">
      <button class="drv-tab on" data-drv="kyc" onclick="drvSetTab('kyc')">🪪 Drivers (KYC)</button>
      <button class="drv-tab" data-drv="veh" onclick="drvSetTab('veh')">🚚 Vehicles &amp; status</button>
      <button class="drv-tab" data-drv="days" onclick="drvSetTab('days')">📅 Days driven</button>
    </div>
    <div class="card-body" id="drvBody"><div class="drv-empty">Loading…</div></div>
  </div>
</div>
<div class="toast" id="toast"></div>

<script>
/* 28 Oct: the DEMO copy of WHEELON (Render env APP_ENV=demo) shows a badge on every screen so nobody mistakes it for
   the live system. The server fills __APP_ENV__ in; on the live site it is empty and nothing shows. */
var WHEELON_ENV='__APP_ENV__';
(function(){
  if(WHEELON_ENV!=='demo') return;
  try{ document.title='DEMO · '+document.title; }catch(e){}
  try{ var b=document.createElement('div'); b.id='wlDemoBadge'; b.setAttribute('role','note');
    b.textContent='🧪 DEMO — test data only';
    b.title='This is the demo copy of WHEELON. Nothing here changes the live system.';
    b.style.cssText='position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:99999;background:#7c3aed;color:#fff;font:700 12px/1.2 Inter,Arial,sans-serif;padding:7px 14px;border-radius:20px;box-shadow:0 4px 14px rgba(0,0,0,.25);pointer-events:none;opacity:.93;white-space:nowrap';
    document.body.appendChild(b); }catch(e){}
})();
// SECURITY (audit H1): escape every user/server-supplied string before it is interpolated into
// innerHTML or Google Maps InfoWindow HTML. Without this, a malicious comment/driver name can run
// script in an admin's browser and steal the auth token from localStorage.
// Use ONLY on DATA — never on markup we build ourselves.
function escapeHtml(v){
  if(v === null || v === undefined) return '';
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
/* ===== Shared input rules: phone (digits only, max 10) + vehicle number (uniform hyphenated e.g. MH-49-AZ9222) ===== */
function fmtPhone(raw){ var d=String(raw==null?'':raw).replace(/\D/g,''); if(d.length>10&&d.slice(0,2)==='91')d=d.slice(2); if(d.length>10&&d.charAt(0)==='0')d=d.slice(1); return d.slice(0,10); }
function isValidPhone(raw){ return /^\d{10}$/.test(fmtPhone(raw)); }
function vehKey(raw){ return String(raw==null?'':raw).toUpperCase().replace(/[^A-Z0-9]/g,''); }
function fmtVehicleNo(raw){ return vehKey(raw); }   // plate format, NO hyphens (e.g. MH49AZ9222)
function isValidVehicleNo(raw){ return /^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{4}$/.test(vehKey(raw)); }   // 18 Nov (owner): 2 letters + 2 digits + 1-2 letters + exactly 4 digits (MH49AZ9222, HR55Q2234)
/* Attach as oninput to restrict a field to digits, max 10 characters, live. */
function phoneInput(el){ if(!el)return; var v=fmtPhone(el.value); if(el.value!==v) el.value=v; }
/* Live-format a vehicle field: uppercase, strip non-alphanumeric (no hyphens/spaces), cap at 10, then run the typeahead. */
function vehInput(el){ if(!el)return; var v=String(el.value||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,10); if(el.value!==v) el.value=v; try{ portTAFilter('psVeh','psVehRes'); }catch(e){} try{ if(el.id==='psVeh') portTankerFill(); }catch(e){} }
// For values placed inside a JS single-quoted string within an HTML attribute, e.g.
//   onclick="doThing('${jsAttr(v.truckNo)}')"
// The browser HTML-decodes the attribute BEFORE the JS is parsed, so escapeHtml() alone is not
// enough there (an escaped quote decodes back and breaks out of the JS string). Backslash-escape
// for the JS string first, then HTML-escape.
function jsAttr(v){
  if(v === null || v === undefined) return '';
  return escapeHtml(String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'"));
}

// Feature A: mirrors the SERVER guard (mayDeleteComments). This only decides what to RENDER —
// the real enforcement is server-side in DELETE /api/comments/:id. Never rely on this for security.
function uiMayDeleteComments(){
  return !!currentUser && (currentUser.isSuperAdmin === true ||
    (currentUser.role === 'admin' && currentUser.canDeleteComments === true));
}
// Only a super admin may grant/revoke the privilege flags (server enforces this too).
function uiIsSuperAdmin(){ return !!currentUser && currentUser.isSuperAdmin === true; }

const API = window.location.origin;
(function(){function setV(v){document.querySelectorAll('.verNum').forEach(function(e){if(v)e.textContent=v;});}try{fetch(window.location.origin+'/api/status').then(function(r){return r.json();}).then(function(d){var m=((d&&d.server)||'').match(/v[0-9.]+/);setV(m?m[0]:'');}).catch(function(){});}catch(e){}})();
let currentUser = null;
let authToken = null;
let allVehicles = [];
let fleetSummary = null;   // rolled-up counts from /api/fleet
let fleetUnmatched = [];   // live trucks not present in the master
let selectedTruck = null;
let assignSelected = new Set();
let allCoordinators = [];
let teamData = null;
let selectedWaTemplate = 'halt-query';
let reportSource = 'dashboard'; // or 'team'

// WheelsEye integration state
let currentVendor = localStorage.getItem('wheelonVendor') || 'BLACKBUCK';
let currentWeVendorCode = localStorage.getItem('wheelonWeVendorCode') || 'CPIL';
let weVendorList = []; // populated from /api/we-vendors
let bbVehicleCount = 0, weVehicleCount = 0;

// Phase D — department (ALDS / PCD) state
let currentDepartment = localStorage.getItem('wheelonDepartment') || 'ALDS';
let deptInfo = { counts:{ALDS:0,PCD:0}, userDepartments:['ALDS'], showToggle:false, pcdBlackbuckConfigured:false };

// ============ REPORT COLUMNS CONFIG (MOD 2) ============
const REPORT_COLUMNS = [
  { key: 'truckNo', label: 'Vehicle No', default: true },
  { key: 'status', label: 'Status', default: true },
  { key: 'speed', label: 'Speed (km/h)', default: true },
  { key: 'distToday', label: 'Distance Today (km)', default: true },
  { key: 'address', label: 'Location', default: true },
  { key: 'ignition', label: 'Ignition', default: false },
  { key: 'signal', label: 'Signal', default: false },
  { key: 'lastUpdate', label: 'Last Update', default: true },
  { key: 'coordinatorName', label: 'Coordinator', default: true },
  { key: 'driver', label: 'Driver Name', default: true },
  { key: 'driverPhone', label: 'Driver Phone', default: false },
  { key: 'vehicleModel', label: 'Vehicle Model', default: false },
  { key: 'capacity', label: 'Capacity', default: false }
];
let selectedReportCols = new Set(REPORT_COLUMNS.filter(c => c.default).map(c => c.key));

// ============ WHATSAPP TEMPLATES CONFIG (MOD 3) ============
const WA_TEMPLATES = [
  { id: 'halt-query', title: '🛑 Why Halted?', desc: 'Ask why a vehicle is stopped at its current location',
    msg: (d) => `Hi ${d.coord},\n\nVehicle *${d.truck}* has been halted at *${d.loc}*${d.dur ? ' for *'+d.dur+'*' : ''}.\n\nPlease update the status and reason for delay.\n\n— Wheelon Tracking` },
  { id: 'eta-needed', title: '⏱ ETA Update', desc: 'Request estimated time of arrival',
    msg: (d) => `Hi ${d.coord},\n\nPlease share the ETA for vehicle *${d.truck}*.\nCurrent location: ${d.loc}\n\n— Wheelon Tracking` },
  { id: 'delay-reason', title: '📋 Delay Reason?', desc: 'Ask for a detailed reason for delay',
    msg: (d) => `Hi ${d.coord},\n\nVehicle *${d.truck}* seems delayed. Current location: *${d.loc}*.\n\nPlease share the reason for delay and expected resolution time.\n\n— Wheelon Tracking` },
  { id: 'status-update', title: '📍 Share Status', desc: 'Request current vehicle status update',
    msg: (d) => `Hi ${d.coord},\n\nPlease share the current status for vehicle *${d.truck}*.\nLast known location: ${d.loc}\nLast updated: ${d.lastUpdate || 'Unknown'}\n\n— Wheelon Tracking` },
  { id: 'route-deviation', title: '🔀 Route Deviation', desc: 'Alert about possible route deviation',
    msg: (d) => `Hi ${d.coord},\n\n⚠️ ROUTE DEVIATION ALERT\nVehicle *${d.truck}* may have deviated from its planned route.\nCurrent location: ${d.loc}\n\nPlease verify and update.\n\n— Wheelon Tracking` },
  { id: 'urgent-call', title: '🚨 Urgent Call', desc: 'Request an urgent callback immediately',
    msg: (d) => `Hi ${d.coord},\n\nURGENT: Vehicle *${d.truck}* requires immediate attention. Please call back immediately.\n\n— Wheelon Tracking` }
];

// ===== AUTH =====
/* ---- 18 Nov: port saves — one at a time, with instant feedback, and no request that hangs for ever ----
   (1) While a save is running a second save is refused on the spot, so a double click can never make a second entry.
   (2) The clicked button shows "Saving…" and is locked until the reply arrives; a "Saving…" note shows on top.
   (3) A reply that carries the saved vehicle (`row`) is put into the list at once (portApplyRow) — the screen no longer
       waits for the whole list to download again.
   (4) Every request has a time limit; a lost connection gives a clear message instead of a button that does nothing. */
var _domReady=false; try{ document.addEventListener('DOMContentLoaded', function(){ _domReady=true; }); }catch(e){ _domReady=true; }
var _saveBusy=false, _saveBtn=null, _lastClickBtn=null, _lastClickAt=0;
try{ document.addEventListener('click', function(e){ try{ var b=(e.target&&e.target.closest)?e.target.closest('button, .wlt-btn, .port-btn'):null; if(b){ _lastClickBtn=b; _lastClickAt=Date.now(); } }catch(err){} }, true); }catch(e){}
function apiIsSave(path, method){ return method!=='GET' && /^\/api\/(port\/|trip\/manual)/.test(path) && !/^\/api\/port\/(photo|report-blob)/.test(path); }
/* How long the page waits for an answer (0 = as long as it takes).
   18 Nov (evening): on live the vehicle list can take more than a minute; the first version stopped waiting after 40 s
   and the port screen stayed blank. Reads are no longer cut off (the port's own reads only after 5 minutes). Only port
   saves keep a limit, so that a save can never hang silently: 90 s, uploads and other heavy ones 3 minutes. */
function apiTimeoutMs(path, method){
  var port=/^\/api\/port\//.test(path);
  if(method==='GET') return port ? 300000 : 0;
  if(!port && !apiIsSave(path, method)) return 0;
  return (/^\/api\/port\/(photo|report)/.test(path) || /bulk|replace|day-zero|delete/.test(path)) ? 180000 : 90000;
}
function saveUiOn(){
  try{
    var b=_lastClickBtn; _saveBtn=null;
    if(b && document.body.contains(b) && (Date.now()-_lastClickAt)<4000 && !b.disabled){ _saveBtn={ el:b, html:b.innerHTML }; b.disabled=true; b.innerHTML='⏳ Saving…'; }
    var p=document.getElementById('saveBusyPill');
    if(!p){ p=document.createElement('div'); p.id='saveBusyPill'; p.textContent='⏳ Saving…'; p.style.cssText='position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:900;background:#0c2b33;color:#fff;font:600 13px Inter,sans-serif;padding:8px 16px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.25);display:none;pointer-events:none'; document.body.appendChild(p); }
    p.style.display='block';
  }catch(e){}
}
function saveUiOff(){
  try{
    if(_saveBtn && _saveBtn.el && document.body.contains(_saveBtn.el)){ _saveBtn.el.disabled=false; _saveBtn.el.innerHTML=_saveBtn.html; }
    _saveBtn=null;
    var p=document.getElementById('saveBusyPill'); if(p) p.style.display='none';
  }catch(e){}
}
async function api(path, method='GET', body=null){
  const save = apiIsSave(path, method);
  if(save){
    if(_saveBusy) return { success:false, busy:true, error:'Still saving the previous entry — please wait a moment' };
    _saveBusy=true; saveUiOn();
  }
  const opts = { method, cache:'no-store', headers: {'Content-Type':'application/json'} };
  if(authToken) opts.headers['Authorization'] = 'Bearer '+authToken;
  if(body) opts.body = JSON.stringify(body);
  let timer=null;
  try{
    const waitMs=apiTimeoutMs(path, method);
    if(waitMs>0 && typeof AbortController!=='undefined'){ const ctl=new AbortController(); opts.signal=ctl.signal; timer=setTimeout(function(){ try{ ctl.abort(); }catch(e){} }, waitMs); }
    const res = await fetch(API+path, opts);
    const data = await res.json();
    if(res.status===401 && path!=='/api/login'){ doLogout(); }
    if(save && data && data.success && data.row && typeof portApplyRow==='function'){ try{ portApplyRow(data.row, data.ps, data.pi); }catch(e){} }
    return data;
  } catch(e){
    if(save) return { success:false, error:'No reply from the server — check the network, look at the list, then try again' };
    throw e;
  } finally {
    if(timer) clearTimeout(timer);
    if(save){ _saveBusy=false; saveUiOff(); }
  }
}

function showLoginPage(){
  document.getElementById('loginPage').style.display='flex';
  setTimeout(()=>document.getElementById('loginUser').focus(),100);
}

async function doLogin(){
  const u=document.getElementById('loginUser').value.trim();
  const p=document.getElementById('loginPass').value;
  const err=document.getElementById('loginError');
  if(!u||!p){err.textContent='Enter username and password';return}
  if(!_domReady){ err.textContent='Loading… one moment'; document.addEventListener('DOMContentLoaded', function(){ doLogin(); }); return; }
  err.textContent='Signing in...';
  const data=await api('/api/login','POST',{username:u,password:p});
  if(data.success){
    authToken=data.token;currentUser={name:data.name,role:data.role,username:data.username,departments:data.departments||['ALDS'],isSuperAdmin:data.isSuperAdmin===true,canDeleteComments:data.canDeleteComments===true,canPortDelete:data.canPortDelete===true,canManageUsers:data.canManageUsers===true,canViewUsage:data.canViewUsage===true,canEditBilling:data.canEditBilling===true,canPortEdit:data.canPortEdit===true,canBulkBill:data.canBulkBill===true,canManageVehicle:data.canManageVehicle===true,canBulkAlloc:data.canBulkAlloc===true,canRateMaster:data.canRateMaster===true,portViewPages:(Array.isArray(data.portViewPages)?data.portViewPages:null),dashHide:(Array.isArray(data.dashHide)?data.dashHide:[]),port:data.port||'',stockLocation:data.stockLocation||'',depoName:data.depoName||'',ba:data.ba||'',portPages:data.portPages||[],dashPages:data.dashPages||[]};
    try{ localStorage.setItem('wheelon_token', authToken); localStorage.setItem('wheelon_user', JSON.stringify(currentUser)); }catch(e){}
    igniteToApp();
  } else {err.textContent=data.error||'Login failed';}
}

function doLogout(){
  if(authToken)api('/api/logout','POST');
  authToken=null;currentUser=null;
  try{ if(typeof portResetState==='function') portResetState(); }catch(e){}   // 18 Nov: the next login never sees the previous login's vehicles
  try{ localStorage.removeItem('wheelon_token'); localStorage.removeItem('wheelon_user'); }catch(e){}
  document.getElementById('app').style.display='none';
  var _pa=document.getElementById('portApp');if(_pa)_pa.style.display='none';
  document.getElementById('loginPage').style.display='flex';
  document.getElementById('loginPage').classList.remove('lg-ignite');
  var _w=document.getElementById('lgWash');if(_w)_w.classList.remove('on');
  var _c=document.getElementById('lgCard');if(_c)_c.classList.remove('lg-out');
  document.getElementById('loginPass').value='';
  document.getElementById('loginError').textContent='';
}

// ===== APP INIT =====
function updateNavBtn(){var b=document.getElementById('navToggle');if(b)b.textContent=document.body.classList.contains('nav-collapsed')?'☰':'✕';}
function toggleNav(){var c=document.body.classList.toggle('nav-collapsed');try{localStorage.setItem('wheelonNav',c?'collapsed':'open');}catch(e){}updateNavBtn();}
// Individual user type: page key -> nav tab. Only these pages can be granted to an Individual.
var DASH_TAB={overview:{id:'overview',label:'📊 Dashboard'},dashboard:{id:'dashboard',label:'Live Tracking'},mapView:{id:'mapView',label:'🗺️ Map View'},tripPlanner:{id:'tripPlanner',label:'🧭 Trip Planner'},runningTrips:{id:'runningTrips',label:'🚚 Running Trips <span id=rtDot class=rt-dot></span>'},drivers:{id:'drivers',label:'🪪 Drivers'},team:{id:'team',label:'Team Highlights'},assign:{id:'assign',label:'Assignments'},snapshots:{id:'snapshots',label:'KM Snapshots'},travelHistory:{id:'travelHistory',label:'Travel History'},gpsDirect:{id:'gpsDirect',label:'🛰️ GPS-Direct'},portMgmt:{id:'portReports',label:'📊 Port Reports'}};
var INDIV_PAGES=[['overview','📊 Dashboard'],['dashboard','Live Tracking'],['mapView','🗺️ Map View'],['tripPlanner','🧭 Trip Planner'],['runningTrips','🚚 Running Trips'],['drivers','🪪 Drivers'],['team','Team Highlights'],['assign','Assignments'],['snapshots','KM Snapshots'],['travelHistory','Travel History'],['gpsDirect','🛰️ GPS-Direct'],['portMgmt','📊 Port Reports']];
function initApp(){
  document.getElementById('hUser').textContent=currentUser.name;
  document.getElementById('hRole').textContent=currentUser.role;
  document.body.classList.toggle('nav-collapsed', (function(){try{return localStorage.getItem('wheelonNav')!=='open';}catch(e){return true;}})());
  updateNavBtn();

  const nav=document.getElementById('navBar');
  let tabs=[{id:'overview',label:'📊 Dashboard'},{id:'dashboard',label:'Live Tracking'},{id:'mapView',label:'🗺️ Map View'},{id:'tripPlanner',label:'🧭 Trip Planner'},{id:'runningTrips',label:'🚚 Running Trips <span id=rtDot class=rt-dot></span>'},{id:'drivers',label:'🪪 Drivers'}];
  if(currentUser.role==='individual'){
    // Individual: sees EXACTLY the pages ticked for them — nothing auto-granted.
    var _idp=Array.isArray(currentUser.dashPages)?currentUser.dashPages:[];
    tabs=INDIV_PAGES.filter(function(g){return _idp.indexOf(g[0])>=0;}).map(function(g){return DASH_TAB[g[0]];});
  } else {
  if(currentUser.role==='admin'||currentUser.role==='manager'){
    tabs.push({id:'team',label:'Team Highlights'});
    tabs.push({id:'users',label:'Users'});
    tabs.push({id:'assign',label:'Assignments'});
    // Fleet Manager reads /api/vehicle-master (admin/manager only since audit C3) — hide it from
    // coordinators so they don't get an empty/403 tab.
    tabs.push({id:'master',label:'Fleet Manager'});
    tabs.push({id:'dataMasters',label:'🗃️ Data Masters'});
    if(currentUser.role==='admin') tabs.push({id:'portMgmt',label:'🚢 Port Management'});
    tabs.push({id:'portReports',label:'📊 Port Reports'});
    tabs.push({id:'gpsDirect',label:'🛰️ GPS-Direct'});
    tabs.push({id:'snapshots',label:'KM Snapshots'});
    tabs.push({id:'travelHistory',label:'Travel History'});
    if(currentUser.role==='admin') tabs.push({id:'usage',label:'📈 Usage'});
  }
  // Users granted port-delete (but not admin/manager) still get the Port Reports page.
  if(currentUser.canPortDelete && !tabs.some(function(t){return t.id==='portReports';})){ tabs.push({id:'portReports',label:'📊 Port Reports'}); }
  // Per-user granted dashboard pages (coordinators / hod given extra pages by an admin).
  var GRANT_TABS={portMgmt:{id:'portReports',label:'📊 Port Reports'},gpsDirect:{id:'gpsDirect',label:'🛰️ GPS-Direct'},team:{id:'team',label:'Team Highlights'},assign:{id:'assign',label:'Assignments'},snapshots:{id:'snapshots',label:'KM Snapshots'},travelHistory:{id:'travelHistory',label:'Travel History'},users:{id:'users',label:'Users'},master:{id:'master',label:'Fleet Manager'},dataMasters:{id:'dataMasters',label:'🗃️ Data Masters'}};
  if(Array.isArray(currentUser.dashPages)){ currentUser.dashPages.forEach(function(k){ var t=GRANT_TABS[k]; if(t && !tabs.some(function(x){return x.id===t.id;})) tabs.push(t); }); }
  if(currentUser.canManageUsers && !tabs.some(function(t){return t.id==='users';})){ tabs.push({id:'users',label:'Users'}); }
  if(currentUser.canViewUsage && !tabs.some(function(t){return t.id==='usage';})){ tabs.push({id:'usage',label:'📈 Usage'}); }
  // 4 Nov (C7): pages the owner UNTICKED for this login (User Management → Page access) are not shown.
  var _hide=Array.isArray(currentUser.dashHide)?currentUser.dashHide:[];
  if(_hide.length) tabs=tabs.filter(function(t){ return _hide.indexOf(t.id)<0 && !(t.id==='portReports' && _hide.indexOf('portMgmt')>=0); });
  }

  nav.innerHTML=tabs.map(t=>`<button class="nav-btn" data-panel="${t.id}" onclick="showPanel('${t.id}')">${t.label}</button>`).join('');

  updateRunningBadge();
  updateNotif();
  if(currentUser.role==='admin'){
    document.getElementById('nuRole').innerHTML='<option value="individual">Individual — pick pages</option><option value="coordinator">Coordinator</option><option value="manager">Manager</option><option value="hod">HOD</option>';
  }

  // Hide admin-only buttons for non-admin users
  if(currentUser.role!=='admin'){
    document.querySelectorAll('.admin-only-btn').forEach(el => el.style.display='none');
  }
  // Users granted "add / remove users" still get the + Add User button back.
  if(currentUser.canManageUsers){ var _ab=document.getElementById('addUserBtn'); if(_ab) _ab.style.display=''; }

  // Hide coordinator filter for coordinators
  if(currentUser.role==='coordinator'){
    document.getElementById('dashCoordFilter').style.display='none';
  }

  var _sp=''; try{ _sp=localStorage.getItem('wheelon_lastPanel')||''; }catch(e){}
  var _spOk = _sp && document.getElementById('panel'+_sp.charAt(0).toUpperCase()+_sp.slice(1)) && document.querySelector('.nav-btn[data-panel="'+_sp+'"]');
  showPanel(_spOk?_sp:'overview');
  applyInitialVendor();
  loadDepartmentInfo();
  refreshVehicles();
  loadCoordinators();
}

// ===== PHASE D: DEPARTMENT TOGGLE =====
async function loadDepartmentInfo(){
  try{
    const data = await api('/api/department-stats');
    if(!data || !data.success) return;
    deptInfo = {
      counts: data.counts || {ALDS:0,PCD:0},
      userDepartments: data.userDepartments || ['ALDS'],
      showToggle: !!data.showToggle,
      pcdBlackbuckConfigured: !!data.pcdBlackbuckConfigured
    };
  }catch(e){ console.error('dept info failed', e); }

  // Coordinators are confined to departments they belong to.
  const allowed = (currentUser.role==='admin'||currentUser.role==='manager')
    ? ['ALDS','PCD']
    : (deptInfo.userDepartments.length ? deptInfo.userDepartments : ['ALDS']);
  if(!allowed.includes(currentDepartment)){
    currentDepartment = allowed[0];
    localStorage.setItem('wheelonDepartment', currentDepartment);
  }
  buildDeptToggle(allowed);
}

function buildDeptToggle(allowed){
  const wrap = document.getElementById('deptToggle');
  if(!wrap) return;
  // Show toggle only when the user can access more than one department.
  if(!deptInfo.showToggle || allowed.length < 2){ wrap.style.display='none'; return; }
  const meta = {
    ALDS: { icon:'🏪', label:'ALDS' },
    PCD:  { icon:'🛢️', label:'PCD' }
  };
  wrap.innerHTML = allowed.map(d=>{
    const active = d===currentDepartment;
    const cnt = deptInfo.counts[d]!=null ? deptInfo.counts[d] : '';
    return `<button class="nav-btn ${active?'active':''}" data-dept="${d}" onclick="switchDepartment('${d}')" style="display:flex;align-items:center;gap:5px">
      <span>${meta[d].icon}</span><span>${meta[d].label}</span>${cnt!==''?`<span style="font-family:'IBM Plex Mono',monospace;font-size:9px;opacity:.7">${cnt}</span>`:''}
    </button>`;
  }).join('');
  wrap.style.display='flex';
}

function switchDepartment(dept){
  if(dept===currentDepartment) return;
  currentDepartment = dept;
  localStorage.setItem('wheelonDepartment', dept);
  // Update toggle visuals
  document.querySelectorAll('#deptToggle .nav-btn').forEach(b=>{
    b.classList.toggle('active', b.dataset.dept===dept);
  });
  // PCD now has both BlackBuck and WheelsEye trucks — no vendor restriction needed.
  allVehicles=[];
  document.getElementById('vehicleList').innerHTML='<div style="padding:30px;text-align:center;color:var(--text3);font-size:12px">Loading '+dept+' vehicles...</div>';
  refreshVehicles();
  // If map view is open, refresh it too
  const mp=document.getElementById('panelMapView');
  if(mp && mp.classList.contains('active') && typeof mapFetchVehicles==='function'){ mapFetchVehicles(); }
}

function showPanel(id){
  // Cleanup previous panel (stop map auto-refresh if leaving map)
  const prevPanel = document.querySelector('.panel.active');
  if(prevPanel && prevPanel.id === 'panelMapView' && id !== 'mapView'){
    mapOnClose();
  }

  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
  try{ localStorage.setItem('wheelon_lastPanel', id); }catch(e){}
  const panel=document.getElementById('panel'+id.charAt(0).toUpperCase()+id.slice(1));
  if(panel)panel.classList.add('active');
  const btn=document.querySelector(`.nav-btn[data-panel="${id}"]`);
  if(btn)btn.classList.add('active');

  if(id==='overview')loadOverview();
  if(id==='team')loadTeamHighlights();
  if(id==='users')loadUsers();
  if(id==='assign')loadAssignments();
  if(id==='master')loadMaster();
  if(id==='dataMasters')loadDataMasters();
  if(id==='portMgmt')loadPortMgmt();
  if(id==='portReports')loadPortReports();
  if(id==='usage')loadUsage();
  if(id==='gpsDirect')loadGpsDirect();
  if(id==='snapshots')initSnapshotPanel();
  if(id==='travelHistory')initTravelHistory();
  if(id==='mapView')mapOnOpen();
  if(id==='tripPlanner')initTripPlanner();
  if(id==='drivers')loadDrivers();
  if(id==='runningTrips')loadRunningTrips();
  if(window.innerWidth>768){ document.body.classList.add('nav-collapsed'); try{localStorage.setItem('wheelonNav','collapsed');}catch(e){} if(typeof updateNavBtn==='function')updateNavBtn(); }
}

/* ===== Usage analytics (owner / granted access) ===== */
function usageFmtDur(sec){ sec=Math.max(0,Math.floor(sec||0)); var h=Math.floor(sec/3600), m=Math.floor((sec%3600)/60), s=sec%60; return (h<10?'0':'')+h+'h '+(m<10?'0':'')+m+'m '+(s<10?'0':'')+s+'s'; }
function usageFmtLogin(d){ if(!d)return '—'; try{ return new Date(d).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true}); }catch(e){ return '—'; } }
var usageData=null, usageQuery='';
async function loadUsage(){
  var host=document.getElementById('usageBody'); if(host)host.innerHTML='<div style="color:var(--text3);font-size:12px">Loading…</div>';
  var d=await api('/api/usage/summary');
  if(!d||!d.success){ if(host)host.innerHTML='<div style="color:var(--red);font-size:12px">'+((d&&d.error)||'Could not load usage')+'</div>'; return; }
  usageData=d; usageRender();
}
function usageSearch(){ var e=document.getElementById('usageQ'); usageQuery=e?e.value:''; usageRenderTable(); }
function usageCard(label,val,sub,dot){ return '<div class="pm-stat" style="min-width:150px;align-items:flex-start">'+(dot?'<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--green);margin-right:5px;vertical-align:middle"></span>':'')+'<b style="font-size:22px">'+val+'</b><span style="display:block;font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:.4px;margin-top:2px">'+label+'</span>'+(sub?'<span style="display:block;font-size:10px;color:var(--text3);margin-top:2px">'+sub+'</span>':'')+'</div>'; }
function usageRender(){
  var host=document.getElementById('usageBody'); if(!host||!usageData)return;
  var d=usageData;
  var cards='<div class="pm-chip" style="flex-wrap:wrap;gap:10px">'+
    usageCard('Users', (d.office+' + '+d.plants), 'office + port')+
    usageCard('Reports', d.reportsAll, 'all-time')+
    usageCard('Live sessions', d.live, 'online now', true)+
    usageCard('Reports today', d.reportsToday, 'submitted today')+
    usageCard('Today (team)', usageFmtDur(d.teamToday), 'time on app')+
    usageCard('30 days (team)', usageFmtDur(d.team30), 'time on app')+
  '</div>';
  host.innerHTML=cards+
    '<div style="display:flex;justify-content:flex-end;margin:12px 0"><input id="usageQ" class="port-date-in" placeholder="🔍 Search name / role…" value="'+escapeHtml(usageQuery)+'" oninput="usageSearch()" style="min-width:220px"></div>'+
    '<div id="usageTbl"></div>';
  usageRenderTable();
}
function usageRenderTable(){
  var el=document.getElementById('usageTbl'); if(!el||!usageData)return;
  var q=usageQuery.trim().toLowerCase();
  var rows=usageData.rows.filter(function(r){ return !q || (String(r.name||'')+' '+String(r.role||'')+' '+String(r.port||'')).toLowerCase().indexOf(q)>=0; });
  var head='<tr><th>User</th><th>Role</th><th>Last login</th><th>Status</th><th>Today</th><th>7 days</th><th>30 days</th><th>Reports (30d · total)</th></tr>';
  var body=rows.map(function(r){
    var stat=r.online?'<span style="color:var(--green);font-weight:700">● Online</span>':'<span style="color:var(--text3)">Offline</span>';
    return '<tr><td class="veh">'+escapeHtml(r.name||'')+'</td><td>'+escapeHtml(r.role||'')+(r.port?(' · '+escapeHtml(r.port)):'')+'</td><td>'+usageFmtLogin(r.lastLoginAt)+'</td><td>'+stat+'</td><td>'+usageFmtDur(r.todaySec)+'</td><td>'+usageFmtDur(r.sevenSec)+'</td><td>'+usageFmtDur(r.thirtySec)+'</td><td>'+(r.postings30d||0)+' · '+(r.postingsTotal||0)+'</td></tr>';
  }).join('');
  el.innerHTML= rows.length? '<div class="pm-tblwrap"><table class="pm-tbl"><thead>'+head+'</thead><tbody>'+body+'</tbody></table></div>' : '<div class="port-empty">No users match.</div>';
}
/* Heartbeat — keeps time-on-app + online status live while the app is open (any logged-in user). */
var _wheelonPing=null;
function startUsagePing(){
  if(_wheelonPing) return;
  function ping(){ if(document.hidden) return; try{ var _p=api('/api/usage/ping','POST',{}); if(_p&&_p.catch)_p.catch(function(){}); }catch(e){} }
  ping();
  _wheelonPing=setInterval(ping, 45000);
  try{ document.addEventListener('visibilitychange', function(){ if(!document.hidden) ping(); }); }catch(e){}
}

let toastTimer=null;
function toast(msg,color,actionId){
  const t=document.getElementById('toast');
  if(toastTimer)clearTimeout(toastTimer);
  
  let html = `<span>${msg}</span>`;
  if(actionId && currentUser.role==='admin'){
    html += `<button class="undo-btn" onclick="undoAction('${actionId}')">↩ Undo</button>`;
  }
  t.innerHTML=html;
  t.style.background=color||'var(--primary)';
  t.classList.add('show');
  const timeout = actionId ? 8000 : 2800; // Longer timeout when undo is available
  toastTimer=setTimeout(()=>t.classList.remove('show'),timeout);
}

async function undoAction(actionId){
  const t=document.getElementById('toast');
  t.innerHTML='<span>⏳ Undoing...</span>';
  
  const data = await api('/api/undo','POST',{actionId});
  if(data.success){
    toast('✅ ' + data.message);
    // Refresh relevant data
    loadAssignments();
    loadUsers();
    loadCoordinators();
    refreshVehicles();
  } else {
    toast(data.error||'Undo failed','var(--red)');
  }
}

// ===== LOAD COORDINATORS (for MOD 4 filters) =====
async function loadCoordinators(){
  if(currentUser.role==='coordinator') return;
  const data=await api('/api/users');
  if(!data.success)return;
  allCoordinators=(data.users||[]).filter(u=>u.role==='coordinator');
  populateCoordFilters();
}

function populateCoordFilters(){
  const opts = allCoordinators.map(c=>`<option value="${escapeHtml(c._id)}">${escapeHtml(c.name)}</option>`).join('');
  
  // Dashboard filter
  const df=document.getElementById('dashCoordFilter');
  df.innerHTML='<option value="all">All Coordinators</option><option value="unassigned">Unassigned</option>'+opts;

  // Team highlights filter
  const tf=document.getElementById('teamCoordFilter');
  if(tf) tf.innerHTML='<option value="all">All Coordinators</option>'+opts;

  // Map View coordinator filter
  if(typeof mapPopulateCoordFilter === 'function') mapPopulateCoordFilter();
}

// ===== VEHICLES =====
async function refreshVehicles(){
  // Master-first: ONE call returns the entire vehicleMaster joined with all live feeds (Stage A).
  const data = await api('/api/fleet');
  if(data && data.success){
    allVehicles = data.vehicles || [];
    fleetSummary = data.summary || null;
    fleetUnmatched = data.unmatchedLive || [];
  }
  populateFleetFilters();
  renderDashboard();
}

// Fill the Department + Platform dropdowns with live counts (kept as whole-fleet totals).
function populateFleetFilters(){
  const all = allVehicles || [];
  const nAlds = all.filter(v=>v.department==='ALDS').length;
  const nPcd  = all.filter(v=>v.department==='PCD').length;
  const nBB   = all.filter(v=>v.gpsVendor==='BLACKBUCK').length;
  const nWE   = all.filter(v=>v.gpsVendor==='WHEELSEYE').length;
  const nNo   = all.filter(v=>!v.onGps).length;
  const dep = document.getElementById('dashDeptFilter');
  if(dep){ const cur=dep.value||'ALL';
    dep.innerHTML = `<option value="ALL">All departments (${all.length})</option><option value="ALDS">ALDS (${nAlds})</option><option value="PCD">PCD (${nPcd})</option>`;
    dep.value=cur; if(!dep.value) dep.value='ALL'; }
  const plat = document.getElementById('dashPlatformFilter');
  if(plat){ const cur=plat.value||'ALL';
    plat.innerHTML = `<option value="ALL">All platforms (${all.length})</option><option value="BLACKBUCK">BlackBuck (${nBB})</option><option value="WHEELSEYE">WheelsEye (${nWE})</option><option value="NOTLISTED">Not on GPS (${nNo})</option>`;
    plat.value=cur; if(!plat.value) plat.value='ALL'; }
}

// Update count pills on vendor toggle buttons
function updateVendorBadges(){
  const bb=document.getElementById('bbCountBadge'), we=document.getElementById('weCountBadge');
  if(bb) bb.textContent = bbVehicleCount ? '('+bbVehicleCount+')' : '';
  if(we) we.textContent = weVehicleCount ? '('+weVehicleCount+')' : '';
}

// Toggle between BlackBuck and WheelsEye
function switchVendor(vendor){
  if(vendor === currentVendor){ return; }
  currentVendor = vendor;
  localStorage.setItem('wheelonVendor', vendor);

  // Update button visuals
  const bb=document.getElementById('btnVendorBB'), we=document.getElementById('btnVendorWE');
  if(bb && we){
    if(vendor === 'BLACKBUCK'){
      bb.style.background='var(--primary)'; bb.style.color='#fff';
      we.style.background='#f0f0f0'; we.style.color='#555';
      document.getElementById('weVendorFilterWrap').style.display='none';
    } else {
      we.style.background='var(--primary)'; we.style.color='#fff';
      bb.style.background='#f0f0f0'; bb.style.color='#555';
      document.getElementById('weVendorFilterWrap').style.display='flex';
      // Load vendor list if not loaded yet
      if(!weVendorList.length) loadWeVendorList();
    }
  }
  // Reset view + reload
  allVehicles = [];
  document.getElementById('vehicleList').innerHTML='<div style="padding:30px;text-align:center;color:var(--text3);font-size:12px">Loading '+vendor+' vehicles...</div>';
  refreshVehicles();
}

// Fetch the list of WheelsEye vendor codes for the filter dropdown
async function loadWeVendorList(){
  try {
    const data = await api('/api/we-vendors');
    if(!data.success) return;
    weVendorList = data.vendors || [];
    populateWeVendorFilter();
  } catch(e){ console.error('Failed to load WE vendors:', e); }
}

function populateWeVendorFilter(){
  const sel = document.getElementById('weVendorFilter');
  if(!sel) return;
  const cpilCount = weVendorList.filter(v => v.isCpil).reduce((s,v) => s + v.count, 0);
  const otherCount = weVendorList.filter(v => !v.isCpil).reduce((s,v) => s + v.count, 0);
  const totalCount = weVendorList.reduce((s,v) => s + v.count, 0);

  let html = '';
  // CPIL Only (default)
  html += `<option value="CPIL"${currentWeVendorCode==='CPIL'?' selected':''}>✅ CPIL Only (${cpilCount})</option>`;
  // Individual CPIL codes
  weVendorList.filter(v => v.isCpil).forEach(v => {
    html += `<option value="${escapeHtml(v.vendorCode)}"${currentWeVendorCode===v.vendorCode?' selected':''}>• ${escapeHtml(v.vendorCode)} - ${escapeHtml(v.vendorName)} (${escapeHtml(v.count)})</option>`;
  });
  // Other vendors aggregate
  if(otherCount > 0){
    html += `<option value="OTHER"${currentWeVendorCode==='OTHER'?' selected':''}>⚠️ Other Vendors (${otherCount})</option>`;
  }
  // Show all
  html += `<option value="ALL"${currentWeVendorCode==='ALL'?' selected':''}>🔵 All Vendors (${totalCount})</option>`;
  sel.innerHTML = html;
}

function onWeVendorChange(){
  const sel = document.getElementById('weVendorFilter');
  if(!sel) return;
  currentWeVendorCode = sel.value;
  localStorage.setItem('wheelonWeVendorCode', currentWeVendorCode);
  refreshVehicles();
}

// Apply saved vendor preference on app load
function applyInitialVendor(){
  const bb=document.getElementById('btnVendorBB'), we=document.getElementById('btnVendorWE');
  if(!bb || !we) return;
  if(currentVendor === 'WHEELSEYE'){
    we.style.background='var(--primary)'; we.style.color='#fff';
    bb.style.background='#f0f0f0'; bb.style.color='#555';
    document.getElementById('weVendorFilterWrap').style.display='flex';
    loadWeVendorList();
  } else {
    bb.style.background='var(--primary)'; bb.style.color='#fff';
    we.style.background='#f0f0f0'; we.style.color='#555';
  }
}

function renderDashboard(){
  renderVehicles();
}

// ============================================================
// MAP VIEW MODULE (Phase A + Phase B)
// ============================================================
// Google Map ID (NOT secret — required for Advanced Markers; created in Google Cloud → Map Management).
const WHEELON_MAP_ID = '98dc7bdf152b5ce376b912a2';

let mapInstance = null;
let mapCluster = null;          // @googlemaps/markerclusterer MarkerClusterer instance
let mapMarkers = {};            // truckNo -> AdvancedMarkerElement
let mapVehicles = [];
let mapVendor = 'BLACKBUCK';
let mapStatusFilter = 'all';
let mapRefreshTimer = null;
let mapSelectedTruck = null;
let mapInitialized = false;
let mapInitPromise = null;      // guards concurrent async init
let mapTrailOverlays = [];      // Google overlays (polylines + markers) for the trail view
let mapFollowTruck = null;      // Truck no being followed
let mapFullscreen = false;
let mapInfoWindow = null;       // single shared InfoWindow (trail markers, facilities)

// Loaded Google Maps library namespaces (populated by mapEnsureLibs).
let GMaps = null;   // { Map, InfoWindow, ... } from importLibrary("maps")
let GMarker = null; // { AdvancedMarkerElement, PinElement } from importLibrary("marker")

const MAP_STATUS_COLORS = {
  moving:  '#059669',
  halted:  '#dc2626',
  idle:    '#d97706',
  stale:   '#6b7280',
  offline: '#374151'
};

// Facility layer state — off by default; each type revealed independently via toolbar toggles.
const MAP_FACILITY_STYLE = {
  plant:   { color: '#7c3aed', glyph: '🏭', label: 'Plant' },
  station: { color: '#0891b2', glyph: '⛽', label: 'Station' },
  dealer:  { color: '#db2777', glyph: '🏪', label: 'Dealer' }
};
let mapFacilities = null;                                   // full list from /api/facilities (fetched once)
let mapFacilityOn = { plant:false, station:false, dealer:false };
let mapFacilityMarkers = { plant:[], station:[], dealer:[] }; // lazily-built AdvancedMarkerElements
let mapFacilityCircles = { plant:[], station:[], dealer:[] }; // lazily-built 1km geofence circles

// Measure tool: accumulate MULTIPLE straight-line distances from the selected truck to facilities.
// Keyed by the facility object (identity); value = { line, label }. Each line is colored by facility type.
let mapMeasures = new Map();
let mapDirSvc = null;

// Ensure the Google Maps "maps" + "marker" libraries are loaded (async, idempotent).
async function mapEnsureLibs(){
  if(!GMaps)   GMaps   = await google.maps.importLibrary('maps');
  if(!GMarker) GMarker = await google.maps.importLibrary('marker');
}

// Initialize the Google map + clusterer (async — awaits the Maps libraries; idempotent).
async function mapInitialize(){
  if(mapInitialized) return;
  if(mapInitPromise) return mapInitPromise;
  mapInitPromise = (async () => {
   try {
    await mapEnsureLibs();
    mapInstance = new GMaps.Map(document.getElementById('mapCanvas'), {
      center: { lat: 22.5, lng: 80.5 },
      zoom: 5,
      mapId: WHEELON_MAP_ID,        // REQUIRED for AdvancedMarkerElement — no mapId ⇒ markers won't render
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,     // we have our own fullscreen toggle
      clickableIcons: false,        // don't hijack clicks on Google POIs
      gestureHandling: 'greedy'
    });
    mapInfoWindow = new GMaps.InfoWindow();

    // Custom cluster renderer — status-colored bubble (replaces Leaflet iconCreateFunction).
    const renderer = {
      render: (cluster) => {
        const count = cluster.count;
        const markers = cluster.markers || [];
        const statusCounts = { moving:0, halted:0, idle:0, stale:0, offline:0 };
        markers.forEach(m => { const s = m._truckStatus; if(s && statusCounts[s] !== undefined) statusCounts[s]++; });
        let dom = 'idle', max = 0;
        Object.keys(statusCounts).forEach(s => { if(statusCounts[s] > max){ max = statusCounts[s]; dom = s; } });
        const color = MAP_STATUS_COLORS[dom] || '#f97316';
        const size = count < 10 ? 32 : count < 50 ? 38 : 48;
        const div = document.createElement('div');
        div.className = 'map-cluster-bubble';
        div.style.cssText = `background:${color};width:${size}px;height:${size}px;font-size:12px`;
        div.textContent = count;
        const bubble = new GMarker.AdvancedMarkerElement({ position: cluster.position, content: div, zIndex: 1000 + count, gmpClickable: true });
        // Click a cluster → zoom to its spread so individual trucks become clickable/selectable.
        bubble.addListener('gmp-click', () => {
          const b = new google.maps.LatLngBounds();
          markers.forEach(m => { if(m.position) b.extend(m.position); });
          mapInstance.fitBounds(b, 48);
          google.maps.event.addListenerOnce(mapInstance, 'idle', () => {
            if(mapInstance.getZoom() > 16) mapInstance.setZoom(16);  // don't over-zoom tightly-stacked trucks
          });
        });
        return bubble;
      }
    };
    mapCluster = new markerClusterer.MarkerClusterer({
      map: mapInstance,
      markers: [],
      renderer,
      onClusterClick: () => {},  // disable the library default; our renderer handles the zoom via gmp-click
      // maxZoom = highest zoom at which points still cluster; beyond it markers show individually (~city level).
      algorithm: new markerClusterer.SuperClusterAlgorithm({ radius: 60, maxZoom: 11 })
    });

    // Click empty map → close side panel. Manual drag → release follow mode.
    mapInstance.addListener('click', () => mapCloseSidePanel());
    mapInstance.addListener('dragstart', () => { if(mapFollowTruck) mapStopFollow(); });

    mapInitialized = true;
    console.log('[Map] Google Maps initialized with clustering');
   } catch(e){
    mapInitPromise = null;  // allow a retry on next tab open
    console.error('[Map] init failed', e);
    toast('Map failed to load — check the Google Maps key / referrer', 'var(--red)');
    throw e;
   }
  })();
  return mapInitPromise;
}

// Called when user opens the Map View tab
async function mapOnOpen(){
  try { await mapInitialize(); } catch(e){ return; }  // init failed (already toasted) — don't proceed
  mapVendor = currentVendor || 'BLACKBUCK';
  mapUpdateVendorButtons();
  // Populate coordinator filter (if admin/manager)
  mapPopulateCoordFilter();
  mapLoadFacilities();       // fetch facility list once for the toggles (async, non-blocking)
  await mapRefreshNow();
  mapStartAutoRefresh();
}

function mapOnClose(){
  mapStopAutoRefresh();
  mapClearTrail();
  mapStopFollow();
}

// Build the DOM content for a truck's AdvancedMarkerElement.
// Heading rotation is a CSS transform on the inline SVG (was a Leaflet divIcon transform).
// A small badge is overlaid when the vehicle is within 1 km of a facility (facilityProximity set server-side).
function mapBuildTruckContent(vehicle){
  const color = MAP_STATUS_COLORS[vehicle.status] || MAP_STATUS_COLORS.idle;
  const isMoving = vehicle.status === 'moving';
  const rotation = vehicle.angle || 0;
  const wrap = document.createElement('div');
  wrap.className = 'map-truck-marker' + (isMoving ? ' map-pulse' : '');
  wrap.style.position = 'relative';
  wrap.style.width = '34px';
  wrap.style.height = '34px';
  // Proper truck SVG: cabin + cargo container + wheels, points UP (north) by default; rotates by heading.
  wrap.innerHTML = `
    <svg width="34" height="34" viewBox="0 0 34 34" style="transform:rotate(${rotation}deg);transition:transform .3s;filter:drop-shadow(0 2px 3px rgba(0,0,0,0.4))">
      <rect x="9" y="12" width="16" height="14" rx="1.5" fill="${color}" stroke="#fff" stroke-width="1.5"/>
      <rect x="10.5" y="6" width="13" height="8" rx="1.5" fill="${color}" stroke="#fff" stroke-width="1.5"/>
      <rect x="12" y="7.5" width="10" height="3.5" rx="0.5" fill="rgba(255,255,255,0.85)"/>
      <rect x="8" y="13" width="2.2" height="4" rx="0.6" fill="#1f2937"/>
      <rect x="23.8" y="13" width="2.2" height="4" rx="0.6" fill="#1f2937"/>
      <rect x="8" y="20" width="2.2" height="4" rx="0.6" fill="#1f2937"/>
      <rect x="23.8" y="20" width="2.2" height="4" rx="0.6" fill="#1f2937"/>
      ${isMoving ? '<polygon points="17,2 14,6 20,6" fill="#fff" stroke="' + color + '" stroke-width="1"/>' : ''}
    </svg>
    ${vehicle.facilityProximity ? `<div class="map-prox-badge" title="Near ${(vehicle.facilityProximity.name||'').replace(/"/g,'')}"></div>` : ''}`;
  return wrap;
}

async function mapFetchVehicles(){
  let url = '/api/vehicles?vendor=' + mapVendor + '&department=' + currentDepartment;
  const data = await api(url);
  if(!data.success){
    toast('Failed to load vehicles for map', 'var(--red)');
    return [];
  }
  let v = data.vehicles || [];
  if(mapVendor === 'WHEELSEYE'){
    const code = currentWeVendorCode || 'CPIL';
    if(code === 'CPIL'){
      v = v.filter(x => x.vendorCode === 'WE4381728' || x.vendorCode === 'WE5429324');
    } else if(code === 'OTHER'){
      v = v.filter(x => x.vendorCode !== 'WE4381728' && x.vendorCode !== 'WE5429324');
    } else if(code !== 'ALL'){
      v = v.filter(x => x.vendorCode === code);
    }
  }
  return v;
}

async function mapRefreshNow(){
  document.getElementById('mapRefreshText').textContent = 'Loading...';
  document.getElementById('mapRefreshDot').style.background = 'var(--amber)';
  mapVehicles = await mapFetchVehicles();
  mapRender();
  mapUpdateCounters();
  // If following a truck, recenter on it
  if(mapFollowTruck){
    const v = mapVehicles.find(x => x.truckNo === mapFollowTruck);
    if(v && v.lat && v.lng) mapInstance.panTo({ lat: v.lat, lng: v.lng });
  }
  // If side panel open, refresh its content
  if(mapSelectedTruck){
    const stillExists = mapVehicles.find(x => x.truckNo === mapSelectedTruck);
    if(stillExists) mapBuildSidePanelContent(stillExists);
  }
  document.getElementById('mapRefreshText').textContent = 'Auto 30s';
  document.getElementById('mapRefreshDot').style.background = 'var(--green)';
}

function mapStartAutoRefresh(){
  mapStopAutoRefresh();
  mapRefreshTimer = setInterval(() => {
    if(document.getElementById('panelMapView').classList.contains('active')){
      mapRefreshNow();
    }
  }, 30000);
}
function mapStopAutoRefresh(){
  if(mapRefreshTimer){ clearInterval(mapRefreshTimer); mapRefreshTimer = null; }
}

function mapRender(){
  if(!mapInstance || !mapCluster) return;
  let visible = mapVehicles.filter(v => v.lat && v.lng);
  // Status filter
  if(mapStatusFilter === 'all'){
    visible = visible.filter(v => v.status !== 'stale' && v.status !== 'offline');
  } else {
    visible = visible.filter(v => v.status === mapStatusFilter);
  }
  // Search
  const q = (document.getElementById('mapSearch').value || '').trim().toUpperCase();
  if(q){
    visible = visible.filter(v =>
      (v.truckNo||'').toUpperCase().includes(q) ||
      (v.address||'').toUpperCase().includes(q) ||
      (v.coordinatorName||'').toUpperCase().includes(q) ||
      (v.driver||'').toUpperCase().includes(q)
    );
  }
  // Coordinator filter
  const cf = document.getElementById('mapCoordFilter');
  if(cf){
    const cv = cf.value;
    if(cv === 'unassigned') visible = visible.filter(v => !v.coordinatorName);
    else if(cv !== 'all') visible = visible.filter(v => v.coordinator && v.coordinator.toString() === cv);
  }

  const visibleSet = new Set(visible.map(v => v.truckNo));
  // Remove markers no longer visible
  Object.keys(mapMarkers).forEach(tn => {
    if(!visibleSet.has(tn)) delete mapMarkers[tn];
  });
  // Add new / update existing markers. Reuse marker objects (stable identity) and only
  // mutate position + content, so the clusterer can re-cluster cleanly after trucks move.
  visible.forEach(v => {
    let m = mapMarkers[v.truckNo];
    if(m){
      m.position = { lat: v.lat, lng: v.lng };
      m.content  = mapBuildTruckContent(v);
      m._truckStatus = v.status;
    } else {
      m = new GMarker.AdvancedMarkerElement({
        position: { lat: v.lat, lng: v.lng },
        content: mapBuildTruckContent(v),
        gmpClickable: true
      });
      m._truckStatus = v.status;
      m._truckNo = v.truckNo;
      m.addListener('gmp-click', () => mapOpenSidePanel(v.truckNo));
      mapMarkers[v.truckNo] = m;
    }
  });
  // Reset the clusterer with the current marker set — forces a correct re-cluster after position
  // changes (SuperCluster caches its index, so a full reset is the reliable way to reflect moves).
  mapCluster.clearMarkers(true);
  mapCluster.addMarkers(Object.values(mapMarkers));
}

function mapUpdateCounters(){
  const all = mapVehicles;
  const moving = all.filter(v => v.status === 'moving').length;
  const halted = all.filter(v => v.status === 'halted').length;
  const idle = all.filter(v => v.status === 'idle').length;
  const stale = all.filter(v => v.status === 'stale' || v.status === 'offline').length;
  document.getElementById('mapCntMoving').textContent = moving;
  document.getElementById('mapCntHalted').textContent = halted;
  document.getElementById('mapCntIdle').textContent = idle;
  document.getElementById('mapCntStale').textContent = stale;
  document.getElementById('mapCntTotal').textContent = all.length;
  const bb = document.getElementById('mapBBCount');
  const we = document.getElementById('mapWECount');
  if(mapVendor === 'BLACKBUCK' && bb) bb.textContent = '(' + all.length + ')';
  if(mapVendor === 'WHEELSEYE' && we) we.textContent = '(' + all.length + ')';
}

function mapSwitchVendor(vendor){
  if(vendor === mapVendor) return;
  mapVendor = vendor;
  mapUpdateVendorButtons();
  if(mapCluster) mapCluster.clearMarkers();
  mapMarkers = {};
  mapClearTrail();
  mapCloseSidePanel();
  mapRefreshNow();
}
function mapUpdateVendorButtons(){
  const bb = document.getElementById('mapBtnBB');
  const we = document.getElementById('mapBtnWE');
  if(!bb || !we) return;
  if(mapVendor === 'BLACKBUCK'){
    bb.style.background = 'var(--primary)'; bb.style.color = '#fff';
    we.style.background = '#f0f0f0'; we.style.color = '#555';
  } else {
    we.style.background = 'var(--primary)'; we.style.color = '#fff';
    bb.style.background = '#f0f0f0'; bb.style.color = '#555';
  }
}

function mapSetStatusFilter(status){
  mapStatusFilter = status;
  document.querySelectorAll('.map-chip').forEach(chip => {
    if(chip.dataset.status === status){
      chip.classList.add('map-chip-active');
      chip.style.background = 'var(--text1)';
      chip.style.color = '#fff';
    } else {
      chip.classList.remove('map-chip-active');
      chip.style.background = '#f0f0f0';
      chip.style.color = '#555';
    }
  });
  mapRender();
}

function mapApplyFilters(){ mapRender(); }

function mapPopulateCoordFilter(){
  const sel = document.getElementById('mapCoordFilter');
  if(!sel) return;
  if(!currentUser || currentUser.role === 'coordinator'){
    sel.style.display = 'none';
    return;
  }
  // Use allCoordinators loaded by loadCoordinators()
  const coords = allCoordinators || [];
  let html = '<option value="all">👥 All Coordinators</option><option value="unassigned">⚠️ Unassigned</option>';
  coords.forEach(c => {
    html += `<option value="${escapeHtml(c._id)}">${escapeHtml(c.name)}</option>`;
  });
  sel.innerHTML = html;
}

// ===== SIDE PANEL =====
function mapOpenSidePanel(truckNo){
  const v = mapVehicles.find(x => x.truckNo === truckNo);
  if(!v) return;
  mapClearMeasures();   // selecting a (possibly different) truck clears any prior measure lines
  mapSelectedTruck = truckNo;
  if(v.lat && v.lng && !mapFollowTruck){
    mapInstance.panTo({ lat: v.lat, lng: v.lng });
    if(mapInstance.getZoom() < 10) mapInstance.setZoom(10);
  }
  mapBuildSidePanelContent(v);
  document.getElementById('mapSidePanel').classList.add('open');
}

function mapBuildSidePanelContent(v){
  const stColor = MAP_STATUS_COLORS[v.status] || '#999';
  const stLabel = (v.status||'').charAt(0).toUpperCase() + (v.status||'').slice(1);
  const unmapped = (mapVendor === 'WHEELSEYE' && v.matched === false)
    ? '<span style="display:inline-block;font-size:9px;background:#fef3c7;color:#92400e;padding:2px 7px;border-radius:4px;margin-left:6px;font-weight:700;vertical-align:middle">UNMAPPED</span>'
    : '';
  const isFollowing = (mapFollowTruck === v.truckNo);
  const trailActive = mapTrailOverlays.length > 0;

  const html = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
      <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:var(--text3);font-family:'Poppins',sans-serif">Vehicle Details</div>
      <button onclick="mapCloseSidePanel()" style="background:transparent;border:none;font-size:20px;cursor:pointer;color:var(--text3);line-height:1;padding:0 4px">×</button>
    </div>
    <div style="margin-bottom:14px">
      <div class="mono" style="font-size:18px;font-weight:700;color:var(--text1);letter-spacing:.5px">${escapeHtml(v.truckNo)}${unmapped}</div>
      <div style="margin-top:6px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <span style="display:inline-flex;align-items:center;gap:4px;padding:3px 9px;background:${stColor};color:#fff;border-radius:5px;font-size:10px;font-weight:700;text-transform:uppercase">${stLabel}</span>
        <span class="mono" style="font-size:12px;color:var(--text2)">${v.speed||0} km/h</span>
        ${(v.distToday||0) > 0 ? `<span class="mono" style="font-size:10px;color:var(--text3)">${v.distToday} km today</span>` : ''}
      </div>
    </div>
    ${v.facilityProximity ? `
    <!-- Geofence proximity (server-computed: nearest facility within 1 km) -->
    <div style="display:flex;align-items:center;gap:9px;background:#ecfeff;border:1px solid #a5f3fc;border-radius:9px;padding:8px 11px;margin-bottom:12px">
      <span style="font-size:17px">${(MAP_FACILITY_STYLE[v.facilityProximity.type]||{}).glyph || '📍'}</span>
      <div style="min-width:0">
        <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:#0e7490;font-family:'Poppins',sans-serif">Near ${(MAP_FACILITY_STYLE[v.facilityProximity.type]||{}).label || 'Facility'}</div>
        <div style="font-size:12px;color:var(--text1);font-weight:600">${escapeHtml(v.facilityProximity.name)} <span class="mono" style="font-size:10px;color:var(--text3);font-weight:500">(${escapeHtml(v.facilityProximity.distance)} m)</span></div>
      </div>
    </div>` : ''}
    <!-- Action buttons row -->
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">
      <button onclick="mapToggleFollow('${jsAttr(v.truckNo)}')" style="flex:1;min-width:100px;padding:7px;background:${isFollowing?'var(--primary)':'var(--bg2)'};color:${isFollowing?'#fff':'var(--text1)'};border:1px solid ${isFollowing?'var(--primary)':'var(--border)'};border-radius:7px;font-size:10px;font-weight:600;cursor:pointer">${isFollowing?'⏹ Stop Following':'📌 Follow'}</button>
      <button onclick="mapToggleTrail('${jsAttr(v.truckNo)}')" ${mapVendor==='WHEELSEYE'?'disabled title="Trail history not available for WheelsEye yet"':''} style="flex:1;min-width:100px;padding:7px;background:${trailActive?'var(--primary)':'var(--bg2)'};color:${trailActive?'#fff':'var(--text1)'};border:1px solid ${trailActive?'var(--primary)':'var(--border)'};border-radius:7px;font-size:10px;font-weight:600;cursor:${mapVendor==='WHEELSEYE'?'not-allowed':'pointer'};${mapVendor==='WHEELSEYE'?'opacity:0.5':''}">${trailActive?'🚫 Hide Trail':'🛣️ Show Trail'}</button>
    </div>
    ${mapMeasures.size > 0 ? `
    <!-- Clear all measure lines -->
    <button onclick="mapClearMeasuresAndRefresh()" style="width:100%;padding:7px;margin-bottom:14px;background:#fff;color:var(--red);border:1px solid #fecaca;border-radius:7px;font-size:10px;font-weight:700;cursor:pointer">✕ Clear ${mapMeasures.size} distance line${mapMeasures.size > 1 ? 's' : ''}</button>` : ''}
    ${trailActive && v._trailStats ? `
    <!-- Trail Statistics Card -->
    <div style="background:linear-gradient(135deg,#fff7ed 0%,#ffedd5 100%);border:1px solid #fed7aa;border-radius:10px;padding:11px;margin-bottom:14px">
      <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:#9a3412;margin-bottom:8px;font-family:'Poppins',sans-serif;display:flex;align-items:center;gap:5px">🛣️ Trail Summary <span style="font-weight:500;color:#9a3412;opacity:0.7">(last 24h)</span></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <div style="background:rgba(255,255,255,0.6);padding:6px 8px;border-radius:6px">
          <div style="font-size:9px;color:#9a3412;font-weight:600;text-transform:uppercase;letter-spacing:.4px;font-family:'Poppins',sans-serif">Moving</div>
          <div class="mono" style="font-size:14px;font-weight:700;color:#1f2937">${v._trailStats.totalMovingHours||0}h</div>
        </div>
        <div style="background:rgba(255,255,255,0.6);padding:6px 8px;border-radius:6px">
          <div style="font-size:9px;color:#9a3412;font-weight:600;text-transform:uppercase;letter-spacing:.4px;font-family:'Poppins',sans-serif">Halted</div>
          <div class="mono" style="font-size:14px;font-weight:700;color:#1f2937">${v._trailStats.totalHaltedHours||0}h</div>
        </div>
        <div style="background:rgba(255,255,255,0.6);padding:6px 8px;border-radius:6px">
          <div style="font-size:9px;color:#9a3412;font-weight:600;text-transform:uppercase;letter-spacing:.4px;font-family:'Poppins',sans-serif">Stops</div>
          <div class="mono" style="font-size:14px;font-weight:700;color:#1f2937">${v._trailStats.stoppageCount||0}</div>
        </div>
        <div style="background:rgba(255,255,255,0.6);padding:6px 8px;border-radius:6px">
          <div style="font-size:9px;color:#9a3412;font-weight:600;text-transform:uppercase;letter-spacing:.4px;font-family:'Poppins',sans-serif">Max Speed</div>
          <div class="mono" style="font-size:14px;font-weight:700;color:#1f2937">${v._trailStats.maxSpeed||0} km/h</div>
        </div>
      </div>
      <div style="margin-top:8px;font-size:10px;color:#9a3412;line-height:1.4">
        🟢 Start &nbsp;🔴 Current &nbsp;🟠 Halt &gt;15m &nbsp;▲ Direction
      </div>
    </div>` : ''}
    <div style="display:grid;grid-template-columns:1fr;gap:10px;margin-bottom:14px">
      <div style="background:var(--bg2);padding:9px 11px;border-radius:8px">
        <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:var(--text3);margin-bottom:3px;font-family:'Poppins',sans-serif">📍 Location</div>
        <div style="font-size:11px;color:var(--text1);line-height:1.4">${v.address ? escapeHtml(v.address) : '<span style="color:var(--text3)">Not available</span>'}</div>
      </div>
      <div style="background:var(--bg2);padding:9px 11px;border-radius:8px">
        <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:var(--text3);margin-bottom:3px;font-family:'Poppins',sans-serif">🕐 Last Update</div>
        <div class="mono" style="font-size:11px;color:var(--text1)">${escapeHtml(v.lastUpdate || '—')}</div>
      </div>
      <div style="background:var(--bg2);padding:9px 11px;border-radius:8px">
        <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:var(--text3);margin-bottom:3px;font-family:'Poppins',sans-serif">👤 Coordinator</div>
        <div style="font-size:11px;color:var(--text1);font-weight:600">${v.coordinatorName ? escapeHtml(v.coordinatorName) : '<span style="color:var(--amber)">Unassigned</span>'}</div>
      </div>
      ${v.driver ? `<div style="background:var(--bg2);padding:9px 11px;border-radius:8px">
        <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:var(--text3);margin-bottom:3px;font-family:'Poppins',sans-serif">🚛 Driver</div>
        <div style="font-size:11px;color:var(--text1)">${escapeHtml(v.driver)}</div>
        ${v.driverPhone ? `<div class="mono" style="font-size:10px;color:var(--text2);margin-top:2px">${escapeHtml(v.driverPhone)}</div>` : ''}
      </div>` : ''}
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">
      ${v.driverPhone ? `<a href="tel:${escapeHtml(v.driverPhone)}" style="flex:1;min-width:90px;padding:8px;background:var(--primary);color:#fff;text-decoration:none;text-align:center;border-radius:7px;font-size:11px;font-weight:600">📞 Call</a>` : ''}
      ${v.driverPhone ? `<a href="https://wa.me/91${escapeHtml(v.driverPhone)}" target="_blank" style="flex:1;min-width:90px;padding:8px;background:#25d366;color:#fff;text-decoration:none;text-align:center;border-radius:7px;font-size:11px;font-weight:600">💬 WhatsApp</a>` : ''}
      <button onclick="mapViewFullDetail('${jsAttr(v.truckNo)}')" style="flex:1;min-width:90px;padding:8px;background:var(--text1);color:#fff;border:none;border-radius:7px;font-size:11px;font-weight:600;cursor:pointer">📋 Full Details</button>
    </div>
  `;
  document.getElementById('mapSidePanelContent').innerHTML = html;
}

function mapCloseSidePanel(){
  document.getElementById('mapSidePanel').classList.remove('open');
  mapSelectedTruck = null;
  mapClearMeasures();   // remove all measure lines when the truck panel closes
}

function mapViewFullDetail(truckNo){
  mapCloseSidePanel();
  allVehicles = mapVehicles;
  openDetail(truckNo);
}

// ===== TRAIL VIEW (enhanced: start/end markers, stoppages, color-coded segments) =====
// Register a Google overlay (Polyline / AdvancedMarkerElement) so mapClearTrail can remove them together.
function mapAddTrailOverlay(o){ mapTrailOverlays.push(o); return o; }

async function mapToggleTrail(truckNo){
  if(mapTrailOverlays.length){
    mapClearTrail();
    if(mapSelectedTruck) mapBuildSidePanelContent(mapVehicles.find(x => x.truckNo === mapSelectedTruck));
    return;
  }
  if(mapVendor === 'WHEELSEYE'){
    toast('Trail history not available for WheelsEye yet', 'var(--amber)');
    return;
  }
  // Fetch last 24 hours of breadcrumbs
  const today = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istToday = new Date(today.getTime() + istOffset);
  const dateStr = istToday.toISOString().slice(0, 10);
  const yesterday = new Date(istToday.getTime() - 24*60*60*1000);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  toast('Loading trail...', 'var(--text3)');
  const data = await api(`/api/travel-history?truck=${encodeURIComponent(truckNo)}&from=${yesterdayStr}&to=${dateStr}`);
  if(!data.success || !data.routePoints || data.routePoints.length < 2){
    toast('No trail data available (need 2+ breadcrumbs)', 'var(--amber)');
    return;
  }

  const points = data.routePoints; // array of {lat, lng, speed, status, time, address, distToday}
  const stoppages = data.stats?.stoppages || [];

  // ===== STAGE 3: reconcile the trail END with the LIVE position =====
  // Breadcrumbs are captured only every ~2h, so points[last] is a STALE fix and the
  // polyline used to stop there, short of the live truck marker. Treat the truck's
  // current live position (off mapVehicles) as "Current"; the last breadcrumb becomes
  // a normal intermediate point. Falls back to the last breadcrumb if there's no live fix.
  const liveV = mapVehicles.find(x => x.truckNo === truckNo);
  const hasLive = liveV && typeof liveV.lat === 'number' && typeof liveV.lng === 'number';
  const lastBc = points[points.length - 1];
  const currentPt = hasLive
    ? { lat: liveV.lat, lng: liveV.lng, status: lastBc.status }
    : { lat: lastBc.lat, lng: lastBc.lng, status: lastBc.status };
  const currentTimeStr = hasLive ? (liveV.lastUpdate || 'Live') : mapFormatTime(lastBc.time);
  const currentAddr = hasLive ? (liveV.address || 'Location unavailable') : (lastBc.address || 'Location unavailable');

  // Color-coded polyline segments through every breadcrumb (segment coloured by FROM-point status).
  for(let i = 0; i < points.length - 1; i++){
    mapAddTrailOverlay(new google.maps.Polyline({
      path: [{ lat: points[i].lat, lng: points[i].lng }, { lat: points[i+1].lat, lng: points[i+1].lng }],
      strokeColor: MAP_STATUS_COLORS[points[i].status] || '#888',
      strokeWeight: 5,
      strokeOpacity: 0.85,
      map: mapInstance
    }));
  }
  // Final leg: last breadcrumb -> LIVE current position, so the line always ends at the truck.
  if(hasLive && (lastBc.lat !== currentPt.lat || lastBc.lng !== currentPt.lng)){
    mapAddTrailOverlay(new google.maps.Polyline({
      path: [{ lat: lastBc.lat, lng: lastBc.lng }, { lat: currentPt.lat, lng: currentPt.lng }],
      strokeColor: MAP_STATUS_COLORS[lastBc.status] || '#888',
      strokeWeight: 5,
      strokeOpacity: 0.85,
      map: mapInstance
    }));
  }

  // ===== TRAIL ENDPOINTS — visual order: START -> (future END/destination) -> CURRENT =====
  // START marker (green teardrop) at the first breadcrumb of the window.
  const startP = points[0];
  mapAddTrailOverlay(mapTrailPin(startP, '#16a34a', '▶', 'START',
    `<div style="font-weight:700;color:#16a34a;margin-bottom:4px">🟢 TRAIL START</div>
     <div style="font-size:10px;color:#666;margin-bottom:4px">${escapeHtml(mapFormatTime(startP.time))}</div>
     <div style="font-size:11px">${escapeHtml(startP.address || 'Location unavailable')}</div>`));

  // END / planned destination — INTENTIONALLY NOT DRAWN YET (Stage 3 leaves the slot open).
  // When the Travel Planner lands, draw the destination pin RIGHT HERE, e.g.:
  //   mapAddTrailOverlay(mapTrailPin(destPt, '#2563eb', '✦', 'DESTINATION', `<div>...</div>`));
  // so the trail reads START -> END -> CURRENT.

  // CURRENT marker (red teardrop) at the LIVE position — coincides with the live truck marker.
  mapAddTrailOverlay(mapTrailPin(currentPt, '#dc2626', '■', 'CURRENT',
    `<div style="font-weight:700;color:#dc2626;margin-bottom:4px">🔴 CURRENT POSITION</div>
     <div style="font-size:10px;color:#666;margin-bottom:4px">${escapeHtml(currentTimeStr)}${hasLive ? '' : ' <span style="color:#d97706">(last breadcrumb — no live fix)</span>'}</div>
     <div style="font-size:11px">${escapeHtml(currentAddr)}</div>`));

  // ===== BREADCRUMB DOTS — one small dot per intermediate breadcrumb; hover shows time + location =====
  // Skip [0] (that's START); the old last breadcrumb is now an ordinary intermediate point.
  for(let i = 1; i < points.length; i++){
    const p = points[i];
    if(typeof p.lat !== 'number' || typeof p.lng !== 'number') continue;
    const dot = document.createElement('div');
    dot.style.transform = 'translate(-50%, -50%)';
    dot.innerHTML = `<div style="width:9px;height:9px;border-radius:50%;background:${MAP_STATUS_COLORS[p.status] || '#888'};border:1.5px solid #fff;box-shadow:0 0 2px rgba(0,0,0,0.45)"></div>`;
    // Hover tooltip via the native `title` DOM property — plain text, no HTML parsed,
    // so it is injection-safe by construction (do NOT escapeHtml a title: it would show &amp;).
    dot.title = `${mapFormatTime(p.time)} — ${p.address || 'Location unavailable'}`;
    mapAddTrailOverlay(new GMarker.AdvancedMarkerElement({ position: { lat: p.lat, lng: p.lng }, content: dot, gmpClickable: false }));
  }

  // ===== STOPPAGE MARKERS (amber/red circles, size = duration; only stops ≥ 15 min) =====
  stoppages.filter(s => s.durationMin >= 15).forEach(s => {
    const durHours = Math.floor(s.durationMin / 60);
    const durMins = s.durationMin % 60;
    const durStr = durHours > 0 ? `${durHours}h ${durMins}m` : `${durMins}m`;
    // Size: 18px for 15min, scales to 36px for 4hr+
    const size = Math.min(36, Math.max(18, 18 + (s.durationMin / 240) * 18));
    const haltColor = s.durationMin >= 120 ? '#dc2626' : '#d97706'; // red if >=2hr, else amber
    const wrap = document.createElement('div');
    wrap.style.transform = 'translateY(50%)'; // centre on the point
    wrap.innerHTML = `<div style="width:${size}px;height:${size}px;background:${haltColor};border:2.5px solid #fff;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:${size > 24 ? 11 : 9}px;font-family:'IBM Plex Mono',monospace">${durStr}</div>`;
    const marker = new GMarker.AdvancedMarkerElement({ position: { lat: s.lat, lng: s.lng }, content: wrap, gmpClickable: true });
    const popup = `<div style="font-family:'Inter',sans-serif;font-size:12px;min-width:200px">
      <div style="font-weight:700;color:${haltColor};margin-bottom:4px">⏸️ STOPPAGE</div>
      <div style="font-size:14px;font-weight:700;color:#1f2937;margin-bottom:2px">${durStr}</div>
      <div style="font-size:10px;color:#666;margin-bottom:4px">Started ${escapeHtml(mapFormatTime(s.startTime))}</div>
      <div style="font-size:11px">${escapeHtml(s.address || 'Location unavailable')}</div></div>`;
    marker.addListener('gmp-click', () => { mapInfoWindow.setContent(popup); mapInfoWindow.open({ anchor: marker, map: mapInstance }); });
    mapAddTrailOverlay(marker);
  });

  // ===== DIRECTION ARROWS (small chevrons every ~5 points to show travel direction) =====
  for(let i = 4; i < points.length - 1; i += 5){
    const a = points[i], b = points[i+1];
    if(!a.lat || !b.lat) continue;
    const angle = Math.atan2(b.lng - a.lng, b.lat - a.lat) * 180 / Math.PI; // bearing from north
    const wrap = document.createElement('div');
    wrap.style.transform = 'translateY(50%)';
    wrap.innerHTML = `<div style="transform:rotate(${angle}deg);font-size:18px;color:#1f2937;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 3px #fff;line-height:1">▲</div>`;
    mapAddTrailOverlay(new GMarker.AdvancedMarkerElement({ position: { lat: a.lat, lng: a.lng }, content: wrap, gmpClickable: false }));
  }

  // Fit map to trail bounds INCLUDING the live current point (Google fitBounds has no maxZoom — cap it ourselves).
  const bounds = new google.maps.LatLngBounds();
  points.forEach(p => bounds.extend({ lat: p.lat, lng: p.lng }));
  if(hasLive) bounds.extend({ lat: currentPt.lat, lng: currentPt.lng });
  mapFitBounds(bounds, 13);

  // Show success toast with summary
  const stats = data.stats || {};
  toast(`Trail: ${points.length} points, ${stats.stoppageCount || 0} stops, ${stats.totalMovingHours || 0}h moving`, 'var(--green)');

  // Refresh side panel to show "Hide Trail" button + trail stats card
  if(mapSelectedTruck){
    const v = mapVehicles.find(x => x.truckNo === mapSelectedTruck);
    if(v){
      v._trailStats = stats; // attach stats so side panel can render them
      mapBuildSidePanelContent(v);
    }
  }
}

// Build a teardrop pin AdvancedMarkerElement (green start / red current) with a floating label + click InfoWindow.
function mapTrailPin(pt, color, glyph, label, popupHtml){
  const wrap = document.createElement('div');
  wrap.style.position = 'relative';
  wrap.innerHTML = `
    <div style="width:32px;height:32px;background:${color};border:3px solid #fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 3px 8px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center">
      <span style="transform:rotate(45deg);font-size:14px;color:#fff;font-weight:700">${glyph}</span>
    </div>
    <div style="position:absolute;top:-22px;left:50%;transform:translateX(-50%);background:${color};color:#fff;font-size:9px;font-weight:700;padding:2px 6px;border-radius:4px;white-space:nowrap;font-family:'Inter',sans-serif">${label}</div>`;
  const marker = new GMarker.AdvancedMarkerElement({ position: { lat: pt.lat, lng: pt.lng }, content: wrap, gmpClickable: true });
  marker.addListener('gmp-click', () => {
    mapInfoWindow.setContent(`<div style="font-family:'Inter',sans-serif;font-size:12px;min-width:180px">${popupHtml}</div>`);
    mapInfoWindow.open({ anchor: marker, map: mapInstance });
  });
  return marker;
}

// Fit the map to bounds but never zoom past maxZoom (Google's fitBounds lacks a maxZoom option).
function mapFitBounds(bounds, maxZoom){
  mapInstance.fitBounds(bounds, { top: 60, right: 60, bottom: 60, left: 60 });
  const once = mapInstance.addListener('idle', () => {
    if(maxZoom && mapInstance.getZoom() > maxZoom) mapInstance.setZoom(maxZoom);
    google.maps.event.removeListener(once);
  });
}

function mapClearTrail(){
  mapTrailOverlays.forEach(o => { try { o.setMap ? o.setMap(null) : (o.map = null); } catch(e){} });
  mapTrailOverlays = [];
  if(mapInfoWindow) mapInfoWindow.close();
  // Clear trail stats from selected truck
  if(mapSelectedTruck){
    const v = mapVehicles.find(x => x.truckNo === mapSelectedTruck);
    if(v && v._trailStats) delete v._trailStats;
  }
}

// Helper: format a time string (ISO or readable) into nice display
function mapFormatTime(t){
  if(!t) return '—';
  try {
    const d = new Date(t);
    if(isNaN(d.getTime())) return t;
    return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true });
  } catch(e){ return t; }
}

// ===== FOLLOW MODE =====
function mapToggleFollow(truckNo){
  if(mapFollowTruck === truckNo){
    mapStopFollow();
  } else {
    mapFollowTruck = truckNo;
    const v = mapVehicles.find(x => x.truckNo === truckNo);
    if(v && v.lat && v.lng){
      mapInstance.panTo({ lat: v.lat, lng: v.lng });
      mapInstance.setZoom(14);
    }
    // Show banner
    if(!document.getElementById('mapFollowBanner')){
      const banner = document.createElement('div');
      banner.id = 'mapFollowBanner';
      banner.className = 'map-following-banner';
      banner.innerHTML = `📌 Following <span class="mono" style="font-weight:800">${escapeHtml(truckNo)}</span> <span style="opacity:0.8;font-weight:500">— pan map to release</span>`;
      banner.onclick = () => mapStopFollow();
      document.getElementById('mapCanvas').parentElement.appendChild(banner);
    }
    if(mapSelectedTruck) mapBuildSidePanelContent(v);
  }
}
function mapStopFollow(){
  mapFollowTruck = null;
  const banner = document.getElementById('mapFollowBanner');
  if(banner) banner.remove();
  if(mapSelectedTruck){
    const v = mapVehicles.find(x => x.truckNo === mapSelectedTruck);
    if(v) mapBuildSidePanelContent(v);
  }
}

// ===== FULLSCREEN =====
function mapToggleFullscreen(){
  const panel = document.getElementById('panelMapView');
  mapFullscreen = !mapFullscreen;
  if(mapFullscreen){
    panel.classList.add('map-fullscreen');
    document.getElementById('mapFullscreenBtn').innerHTML = '⛗';
  } else {
    panel.classList.remove('map-fullscreen');
    document.getElementById('mapFullscreenBtn').innerHTML = '⛶';
  }
  // Google Maps auto-resizes with its container, but nudge it after the size change.
  setTimeout(() => { if(mapInstance) google.maps.event.trigger(mapInstance, 'resize'); }, 120);
}

// ============================================================
// FACILITY LAYER (plants / stations / dealers) — off by default
// ============================================================
let mapGeofenceRadius = 1000; // metres; overwritten from /api/facilities response (GEOFENCE_RADIUS_M)

// Fetch the facility list once. Server returns {success, radius, counts, count, facilities:[{name,type,lat,lng}]}.
async function mapLoadFacilities(){
  if(mapFacilities){ mapUpdateFacilityCounts(); return; }
  try {
    const data = await api('/api/facilities');
    if(data && data.success){
      mapFacilities = data.facilities || [];
      mapGeofenceRadius = data.radius || 1000;
      mapUpdateFacilityCounts(data.counts);
    }
  } catch(e){ console.warn('[Map] facilities load failed', e); }
}

function mapUpdateFacilityCounts(counts){
  const c = counts || (mapFacilities||[]).reduce((a,f)=>{ a[f.type]=(a[f.type]||0)+1; return a; }, {});
  const set = (id,n) => { const el = document.getElementById(id); if(el) el.textContent = n ? '('+n+')' : ''; };
  set('mapFacCntPlant', c.plant||0);
  set('mapFacCntStation', c.station||0);
  set('mapFacCntDealer', c.dealer||0);
}

// Lazily build the AdvancedMarkerElements + 1 km geofence circles for one type (once), left detached (map:null).
function mapBuildFacilityType(type){
  if(mapFacilityMarkers[type].length || !mapFacilities || !GMarker) return;
  const style = MAP_FACILITY_STYLE[type];
  mapFacilities.filter(f => f.type === type).forEach(f => {
    if(typeof f.lat !== 'number' || typeof f.lng !== 'number') return;
    const pin = new GMarker.PinElement({ background: style.color, borderColor: '#ffffff', glyphColor: '#ffffff', glyph: style.label[0], scale: 0.8 });
    const marker = new GMarker.AdvancedMarkerElement({ position: { lat: f.lat, lng: f.lng }, content: pin.element, gmpClickable: true, map: null });
    marker.addListener('gmp-click', () => {
      // If a truck is actively selected, measure straight-line distance to this facility.
      const truck = mapSelectedTruck ? mapVehicles.find(x => x.truckNo === mapSelectedTruck) : null;
      const canMeasure = truck && typeof truck.lat === 'number' && typeof truck.lng === 'number';
      let html = `<div style="font-family:'Inter',sans-serif;font-size:12px;min-width:170px">
        <div style="font-weight:700;color:${style.color};margin-bottom:2px">${style.glyph} ${style.label}</div>
        <div style="font-size:13px;color:#1f2937;font-weight:600">${escapeHtml(f.name)}</div>
        <div style="font-size:10px;color:#888;margin-top:3px">1 km geofence</div>
        ${canMeasure?`<div id="mmDist" style="margin-top:6px;padding-top:6px;border-top:1px solid #eee;font-size:12px;font-weight:700;color:${style.color}">🛣️ calculating road route…</div>`:''}
      </div>`;
      mapInfoWindow.setContent(html);
      mapInfoWindow.open({ anchor: marker, map: mapInstance });
      if(canMeasure){
        mapToggleMeasure(truck, f).then(res => {
          mapBuildSidePanelContent(truck);         // refresh side panel so the "Clear lines" count updates
          const el = document.getElementById('mmDist');
          if(el){
            if(res && res.distStr){ el.innerHTML = (res.straight?'📏 ':'🛣️ ')+escapeHtml(res.distStr)+` <span style="font-weight:500;color:#888">${res.straight?'straight-line':'road'} to ${escapeHtml(truck.truckNo)}</span>`; }
            else { el.remove(); }
          }
        });
      }
    });
    mapFacilityMarkers[type].push(marker);
    mapFacilityCircles[type].push(new google.maps.Circle({
      center: { lat: f.lat, lng: f.lng }, radius: mapGeofenceRadius,
      strokeColor: style.color, strokeOpacity: 0.5, strokeWeight: 1,
      fillColor: style.color, fillOpacity: 0.06, clickable: false, map: null
    }));
  });
}

// Toggle a facility type on/off — reveals/hides its markers AND its 1 km circles together.
async function mapToggleFacilityType(type){
  if(!MAP_FACILITY_STYLE[type]) return;
  await mapInitialize();
  if(!mapFacilities) await mapLoadFacilities();
  if(!mapFacilities){ toast('Facilities not loaded yet — try again', 'var(--amber)'); return; }
  mapFacilityOn[type] = !mapFacilityOn[type];
  const on = mapFacilityOn[type];
  if(on) mapBuildFacilityType(type);
  mapFacilityMarkers[type].forEach(m => { m.map = on ? mapInstance : null; });
  mapFacilityCircles[type].forEach(c => c.setMap(on ? mapInstance : null));
  const btn = document.querySelector(`.map-fac-toggle[data-fac="${type}"]`);
  if(btn) btn.classList.toggle('on', on);
  // If any measured facility belongs to a type just turned OFF, remove those lines.
  if(!on && mapMeasures.size){
    [...mapMeasures.keys()].forEach(fac => { if(fac.type === type) mapRemoveMeasure(fac); });
    if(mapSelectedTruck){ const v = mapVehicles.find(x => x.truckNo === mapSelectedTruck); if(v) mapBuildSidePanelContent(v); }
  }
}

// ===== MEASURE TOOL — straight-line distance, selected truck → clicked facility =====
// Client-side haversine (works at ANY distance; independent of the 1 km server proximity flag).
function mapHaversineMeters(lat1, lng1, lat2, lng2){
  const R = 6371000, toRad = d => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1), dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng/2)**2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
// Metres under 1 km, else km with one decimal.
function mapFmtDistance(m){ return m < 1000 ? Math.round(m) + ' m' : (m/1000).toFixed(1) + ' km'; }

// Remove ALL measure lines + labels.
function mapClearMeasures(){
  mapMeasures.forEach(m => { if(m.line) m.line.setMap(null); if(m.label) m.label.map = null; });
  mapMeasures.clear();
}

// Remove one facility's measure line (if present).
function mapRemoveMeasure(facility){
  const m = mapMeasures.get(facility);
  if(!m) return;
  if(m.line) m.line.setMap(null);
  if(m.label) m.label.map = null;
  mapMeasures.delete(facility);
}

// Toggle the measure line for one facility. If already drawn ⇒ remove it (returns null).
// Otherwise draw a line colored by facility type + a midpoint distance label (returns the formatted distance).
async function mapToggleMeasure(truck, facility){
  if(mapMeasures.has(facility)){ mapRemoveMeasure(facility); return { removed:true }; }
  const color = (MAP_FACILITY_STYLE[facility.type] || {}).color || '#f97316';
  function label(pos, txt, icon){
    const el = document.createElement('div'); el.style.transform = 'translateY(50%)';
    el.innerHTML = `<div style="background:${color};color:#fff;padding:3px 9px;border-radius:12px;font-size:11px;font-weight:800;white-space:nowrap;font-family:'IBM Plex Mono',monospace;box-shadow:0 2px 8px rgba(0,0,0,0.35);border:1.5px solid #fff">${icon} ${txt}</div>`;
    return new GMarker.AdvancedMarkerElement({ position: pos, content: el, map: mapInstance, zIndex: 6 });
  }
  function drawStraight(){
    const dist = mapHaversineMeters(truck.lat, truck.lng, facility.lat, facility.lng);
    const distStr = mapFmtDistance(dist);
    const line = new google.maps.Polyline({
      path: [{ lat: truck.lat, lng: truck.lng }, { lat: facility.lat, lng: facility.lng }],
      strokeOpacity: 0, icons: [{ icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, strokeColor: color, scale: 3 }, offset: '0', repeat: '11px' }],
      map: mapInstance, zIndex: 5
    });
    const mid = { lat: (truck.lat + facility.lat) / 2, lng: (truck.lng + facility.lng) / 2 };
    mapMeasures.set(facility, { line, label: label(mid, distStr, '📏') });
    return { distStr, straight:true };
  }
  // Real road route via Directions (falls back to straight-line if unavailable)
  if(!mapDirSvc){ try{ const r = await google.maps.importLibrary('routes'); mapDirSvc = new r.DirectionsService(); }catch(e){ try{ mapDirSvc = new google.maps.DirectionsService(); }catch(e2){ mapDirSvc = null; } } }
  if(!mapDirSvc) return drawStraight();
  return new Promise(resolve => {
    mapDirSvc.route({ origin:{lat:truck.lat,lng:truck.lng}, destination:{lat:facility.lat,lng:facility.lng}, travelMode: google.maps.TravelMode.DRIVING }, (result, status) => {
      if(status==='OK' && result && result.routes[0]){
        const route = result.routes[0];
        const meters = route.legs.reduce((a,l)=>a+(l.distance?l.distance.value:0),0);
        const distStr = mapFmtDistance(meters);
        const path = route.overview_path || [];
        const line = new google.maps.Polyline({ path, strokeColor: color, strokeWeight: 4, strokeOpacity: 0.85, map: mapInstance, zIndex: 5 });
        const mp = path.length ? path[Math.floor(path.length/2)] : { lat:(truck.lat+facility.lat)/2, lng:(truck.lng+facility.lng)/2 };
        mapMeasures.set(facility, { line, label: label(mp, distStr, '🛣️') });
        resolve({ distStr, straight:false });
      } else {
        resolve(drawStraight());
      }
    });
  });
}

// Clear all measure lines and refresh the side panel (so the "Clear lines" button/count updates).
function mapClearMeasuresAndRefresh(){
  mapClearMeasures();
  if(mapSelectedTruck){ const v = mapVehicles.find(x => x.truckNo === mapSelectedTruck); if(v) mapBuildSidePanelContent(v); }
}

// Select a truck as the measure-from vehicle even if it's currently inside a cluster:
// pan + zoom past the clustering threshold so it's individually visible, then open its side panel.
function mapSelectTruck(truckNo){
  const v = mapVehicles.find(x => x.truckNo === truckNo);
  if(!v || typeof v.lat !== 'number' || typeof v.lng !== 'number'){ toast('That truck has no live position', 'var(--amber)'); return; }
  mapInstance.panTo({ lat: v.lat, lng: v.lng });
  if(mapInstance.getZoom() < 14) mapInstance.setZoom(14);  // > cluster maxZoom (11) ⇒ truck un-clusters
  mapOpenSidePanel(truckNo);
}

// Enter in the map search box ⇒ pick the matching truck as the measure-from vehicle.
function mapSearchEnter(){
  const q = (document.getElementById('mapSearch').value || '').trim().toUpperCase();
  if(!q) return;
  const matches = mapVehicles.filter(v => v.lat && v.lng && (v.truckNo||'').toUpperCase().includes(q));
  if(!matches.length){ toast('No truck matches "' + q + '"', 'var(--amber)'); return; }
  const exact = matches.find(v => (v.truckNo||'').toUpperCase() === q);
  mapSelectTruck((exact || matches[0]).truckNo);
}

async function gpsDiag(){
  toast('Running GPS diagnostic…');
  var d=await api('/api/fleet/diag');
  if(!d||!d.success){ toast((d&&d.error)||'Diagnostic failed','var(--red)'); return; }
  var f=d.feeds;
  function warn(x){ return x.error?' <span style="color:var(--red);font-weight:700">⚠ ERROR</span>':(x.count===0?' <span style="color:var(--amber);font-weight:700">⚠ EMPTY</span>':''); }
  var html='<div style="font-size:12px;line-height:1.7;max-height:70vh;overflow:auto">'+
    '<b>Live feeds returning right now:</b><br>'+
    'BlackBuck ALDS: <b>'+f.blackbuckAlds.count+'</b>'+warn(f.blackbuckAlds)+'<br>'+
    'BlackBuck PCD: <b>'+f.blackbuckPcd.count+'</b>'+warn(f.blackbuckPcd)+'<br>'+
    'WheelsEye: <b>'+f.wheelseye.count+'</b>'+warn(f.wheelseye)+'<br>'+
    'Live total: <b>'+d.liveTotal+'</b><br><br>'+
    '<b>Master:</b> '+d.master.total+' total · matched to GPS <b style="color:var(--green)">'+d.matched+'</b> · Not on GPS <b style="color:var(--red)">'+d.notOnGps+'</b><br>'+
    'Master by vendor: '+Object.keys(d.master.byVendor).map(function(k){return escapeHtml(k)+' '+d.master.byVendor[k];}).join(' · ')+'<br>'+
    'Master by dept: '+Object.keys(d.master.byDepartment).map(function(k){return k+' '+d.master.byDepartment[k];}).join(' · ')+'<br><br>'+
    '<b>Sample live plates (BlackBuck):</b><br><span class="mono" style="font-size:11px">'+d.sampleLiveBlackbuck.map(escapeHtml).join(', ')+'</span><br><br>'+
    '<b>Sample live plates (WheelsEye):</b><br><span class="mono" style="font-size:11px">'+d.sampleLiveWheelsEye.map(escapeHtml).join(', ')+'</span><br><br>'+
    '<b>Sample "Not on GPS" master trucks:</b><br>'+
    '<table style="width:100%;font-size:11px;border-collapse:collapse;margin-top:4px"><tr style="text-align:left;color:var(--text3)"><th>Master plate</th><th>Normalized</th><th>Vendor</th></tr>'+
    d.sampleUnmatched.map(function(u){return '<tr><td class="mono">'+escapeHtml(u.truckNo)+'</td><td class="mono">'+escapeHtml(u.norm)+'</td><td>'+escapeHtml(u.gpsVendor)+'</td></tr>';}).join('')+'</table>'+
  '</div>';
  portModal('🔍 GPS Diagnostic', html);
}
function fleetStatusLabel(s){ return ({moving:'Moving','break':'Break',halted:'Halted',idle:'Idle',notlisted:'Not on GPS'})[s] || '—'; }
function fleetStatusBadge(s){ return ({moving:'badge-green','break':'badge-amber',halted:'badge-red',idle:'badge-gray',notlisted:'badge-gray'})[s] || 'badge-gray'; }
function fleetPlatformLabel(v){ if(v.gpsVendor==='BLACKBUCK') return 'BlackBuck'; if(v.gpsVendor==='WHEELSEYE') return 'WheelsEye'; if(!v.onGps) return 'Not on GPS'; return v.gpsVendor || '—'; }
function setDashStatus(s){ const el=document.getElementById('dashFilter'); if(el) el.value=s; renderVehicles(); }

function renderVehicles(){
  const q=(document.getElementById('dashSearch').value||'').toUpperCase();
  const f=document.getElementById('dashFilter').value;
  const cf=document.getElementById('dashCoordFilter').value;
  const dept=(document.getElementById('dashDeptFilter')||{}).value||'ALL';
  const plat=(document.getElementById('dashPlatformFilter')||{}).value||'ALL';
  let list=allVehicles||[];

  const STATUS_DEFS={
    all:'Showing all vehicles in the master, regardless of status.',
    moving:'Moving — reporting fresh GPS (within 24h) and in motion.',
    'break':'Break — stopped, last GPS within 24h (a short stop, under a day).',
    halted:'Halted — no GPS for 24–72 hours (a long stop, or GPS disconnected over a day).',
    idle:'Idle — no GPS for more than 72 hours (stopped / GPS dead for 3+ days).',
    notlisted:'Not listed on GPS — in the master but not present on any GPS platform.',
    storage:'Convert Storage — flagged in the master as not running but used as cylinder storage.'
  };
  const defnEl=document.getElementById('statusDefn');
  if(defnEl) defnEl.textContent = STATUS_DEFS[f] || '';

  if(dept && dept!=='ALL') list=list.filter(v=>v.department===dept);
  if(plat && plat!=='ALL'){
    if(plat==='NOTLISTED') list=list.filter(v=>!v.onGps);
    else list=list.filter(v=>v.gpsVendor===plat);
  }
  if(f==='storage') list=list.filter(v=>v.convertStorage);
  else if(f!=='all') list=list.filter(v=>v.status===f);
  if(cf==='unassigned') list=list.filter(v=>!v.coordinatorName);
  else if(cf!=='all') list=list.filter(v=>v.coordinator && v.coordinator.toString()===cf);
  if(q) list=list.filter(v=>(v.truckNo||'').toUpperCase().includes(q)||(v.address||'').toUpperCase().includes(q)||(v.coordinatorName||'').toUpperCase().includes(q));

  // Tiles recompute from the filtered set — with no filter they show whole-master totals.
  const c=(s)=>list.filter(v=>v.status===s).length;
  const moving=c('moving'), brk=c('break'), halted=c('halted'), idle=c('idle'), notlisted=c('notlisted');
  const storage=list.filter(v=>v.convertStorage).length;
  const totalKm=Math.round(list.reduce((s,v)=>s+(v.distToday||0),0));
  const isFiltered=(f!=='all'||cf!=='all'||dept!=='ALL'||plat!=='ALL'||!!q);
  const fl=isFiltered?' (filtered)':'';
  const tile=(val,label,color,fv)=>`<div class="stat" style="cursor:pointer" onclick="setDashStatus('${fv}')"><div class="stat-val" style="color:${color}">${val}</div><div class="stat-label">${label}</div></div>`;
  document.getElementById('dashStats').innerHTML=
    `<div class="stat" style="cursor:pointer" onclick="setDashStatus('all')"><div class="stat-val" style="color:var(--primary)">${list.length}</div><div class="stat-label">Total${fl}</div></div>`+
    tile(moving,'Moving','var(--green)','moving')+
    tile(brk,'Break','var(--amber)','break')+
    tile(halted,'Halted','var(--red)','halted')+
    tile(idle,'Idle','#6b7280','idle')+
    tile(notlisted,'Not on GPS','#94a3b8','notlisted')+
    tile(storage,'Convert Storage','var(--accent)','storage')+
    `<div class="stat"><div class="stat-val" style="color:var(--accent)">${totalKm.toLocaleString()}</div><div class="stat-label">km Today</div></div>`;

  document.getElementById('vehicleList').innerHTML=list.map((v,idx)=>{
    const cls=(v.status==='halted'||v.status==='idle'||v.status==='notlisted')?'delayed':'';
    const storageTag=v.convertStorage?' <span style="font-size:8px;background:#ede9fe;color:#6d28d9;padding:1px 5px;border-radius:3px;margin-left:4px;font-weight:700">STORAGE</span>':'';
    const plabel=fleetPlatformLabel(v);
    const pcolor=v.gpsVendor==='BLACKBUCK'?'#0891b2':v.gpsVendor==='WHEELSEYE'?'#7c3aed':'#94a3b8';
    return `<div class="veh-row ${cls}" onclick="openDetail('${jsAttr(v.truckNo)}')">
      <div style="font-size:10px;color:var(--text3);font-weight:700">${idx+1}</div>
      <div class="mono">${escapeHtml(v.truckNo)}${storageTag}</div>
      <div><span class="badge ${fleetStatusBadge(v.status)}">${fleetStatusLabel(v.status)}</span></div>
      <div style="font-size:10px;font-weight:700;color:${pcolor}">${escapeHtml(plabel)}</div>
      <div class="mono">${escapeHtml(v.speed)} km/h</div>
      <div class="mono">${escapeHtml(v.distToday)} km</div>
      <div style="font-size:10px;color:var(--text2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(v.address||'—')}</div>
      <div style="font-size:10px;color:var(--text3)">${v.coordinatorName?escapeHtml(v.coordinatorName):'<span style="color:var(--amber)">Unassigned</span>'}</div>
      <div style="font-size:9px;color:var(--text3)">${escapeHtml(v.lastUpdate||'—')}</div>
    </div>`;
  }).join('')||'<div style="padding:30px;text-align:center;color:var(--text3);font-size:12px">No vehicles found</div>';

  document.getElementById('dashTitle').textContent=`Fleet Vehicles (${list.length})`;
}

// ================= NOTIFICATIONS + KM APPROVAL =================
async function updateNotif(){
  try{ var d=await api('/api/notifications'); var c=document.getElementById('notifCount');
    if(c){ if(d&&d.count>0){ c.textContent=d.count; c.classList.add('on'); } else c.classList.remove('on'); }
    window._notifs=(d&&d.notifications)||[]; }catch(e){}
}
async function toggleNotif(){
  var pnl=document.getElementById('notifPanel'); if(!pnl) return;
  var open=pnl.classList.toggle('on');
  if(open){ if(!window._notifs) await updateNotif(); renderNotif();
    api('/api/notifications/read','POST',{}).then(function(){ var c=document.getElementById('notifCount'); if(c) c.classList.remove('on'); }); }
}
function renderNotif(){
  var pnl=document.getElementById('notifPanel'); var list=window._notifs||[];
  if(!list.length){ pnl.innerHTML='<div style="padding:16px;color:var(--text3);font-size:12px">No notifications.</div>'; return; }
  pnl.innerHTML=list.map(function(n){
    var act = n.type==='km_request'
      ? '<div style="display:flex;gap:6px;margin-top:6px"><button class="btn btn-green" style="font-size:10px;padding:4px 8px" onclick="kmDecide(\''+jsAttr(n.tripId)+'\',\'approve\')">Approve</button><button class="btn btn-red" style="font-size:10px;padding:4px 8px" onclick="kmDecide(\''+jsAttr(n.tripId)+'\',\'reject\')">Reject</button></div>'
      : '';
    return '<div style="padding:8px;border-bottom:1px solid var(--border-l)"><div style="font-size:11px;color:var(--text1)'+(n.read?'':';font-weight:700')+'">'+escapeHtml(n.message||'')+'</div>'+act+'</div>';
  }).join('');
}
async function kmDecide(tripId,decision){
  var d=await api('/api/trips/km-decision','POST',{id:tripId,decision:decision});
  if(d&&d.success){ toast('KM '+d.kmStatus,'var(--green)'); await updateNotif(); renderNotif(); if(document.getElementById('rtRunning')) loadRunningTrips(); }
  else toast((d&&d.error)||'Could not decide','var(--red)');
}
async function loadApprovers(){ try{ var d=await api('/api/approvers'); window._approvers=(d&&d.approvers)||[]; }catch(e){ window._approvers=[]; } }
/* Approved KM follows the route KM until someone types their own (higher) value — and is never left below the route
   (26 Oct: picking a vehicle plots port → customer first; adding the empty return then recalculates a longer route). */
function tpSetBaseKm(km){
  var b=document.getElementById('tpBaseKm'), a=document.getElementById('tpApprovedKm'), prev=b?String(b.value||''):'';
  if(b) b.value=km;
  if(a && (!a.value || a.value===prev || !(parseFloat(a.value)>=parseFloat(km)))) a.value=km;
  tpKmApprovalCheck();
}
function tpKmApprovalCheck(){
  var hint=document.getElementById('tpKmHint'); if(!hint) return;
  var base=parseFloat((document.getElementById('tpBaseKm')||{}).value)||0;
  var appr=parseFloat((document.getElementById('tpApprovedKm')||{}).value)||0;
  var extra=Math.max(0,appr-base);
  var wrap=document.getElementById('tpApproverWrap'), sel=document.getElementById('tpApprover');
  if(extra<=20){ hint.innerHTML='<span style="color:var(--green)">✓ Within +20 km — self-approved by you.</span>'; if(wrap) wrap.style.display='none'; return; }
  var role=extra>50?'hod':'manager';
  var lbl=extra>50?'HOD (above +50 km)':'Manager (up to +50 km)';
  hint.innerHTML='<span style="color:var(--amber)">+'+extra.toFixed(0)+' km needs '+lbl+' approval.</span>';
  if(wrap){ wrap.style.display='block';
    var opts=(window._approvers||[]).filter(function(a){return a.role===role;});
    sel.innerHTML='<option value="">Select '+role.toUpperCase()+'…</option>'+opts.map(function(a){return '<option value="'+escapeHtml(a._id)+'">'+escapeHtml(a.name)+'</option>';}).join('');
    if(!opts.length) hint.innerHTML+=' <span style="color:var(--red)">(no '+role.toUpperCase()+' users exist yet — add one in Users)</span>';
  }
}
// ================= RUNNING TRIPS =================
async function updateRunningBadge(){
  try{ var d=await api('/api/trips?status=running'); var dot=document.getElementById('rtDot');
    if(dot){ if(d&&d.success&&d.count>0){ dot.classList.add('on'); dot.title=d.count+' running'; } else { dot.classList.remove('on'); } } }catch(e){}
}
function rtTripCard(t,running){
  var stops=(t.stops&&t.stops.length)?(' → '+t.stops.map(escapeHtml).join(' → ')):'';
  var after = running ? (t.emptyReturn?(' ⇢ '+escapeHtml(t.emptyReturn)+' <span style="color:var(--text3)">(empty)</span>'):'')
                      : (t.finalDestination?(' ⇢ '+escapeHtml(t.finalDestination)+' <span style="color:var(--text3)">(empty)</span>'):'');
  var route=escapeHtml(t.start||'—')+stops+' → '+escapeHtml(t.end||'—')+after;
  var head='<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">'
    +'<div style="font-weight:800;font-family:\'Poppins\',sans-serif">🚚 '+escapeHtml(t.vehicleNo||'—')+(running?' <span class="rt-dot on"></span>':'')+'</div>'
    +'<div style="font-size:10px;color:var(--text3)">'+escapeHtml(t.date||'')+' • '+escapeHtml(t.createdByName||'')+'</div></div>';
  var emptyKm = (!running && t.emptyKm!=null) ? t.emptyKm : t.emptyKmPlanned;
  var body='<div style="font-size:11px;color:var(--text2);margin:6px 0">'+route+'</div>'
    +'<div style="display:flex;gap:16px;flex-wrap:wrap;font-size:11px;margin-bottom:8px"><span>KM: <b class="mono">'+escapeHtml(t.totalKm||0)+'</b></span>'
    +(t.loadKm?('<span>Load: <b class="mono">'+escapeHtml(t.loadKm)+'</b></span>'):'')+(emptyKm?('<span>Empty: <b class="mono">'+escapeHtml(emptyKm)+'</b></span>'):'')
    +(t.netWeight?('<span>Net: <b class="mono">'+escapeHtml(t.netWeight)+'</b></span>'):'')
    +'<span>Cost: <b class="mono">₹'+Math.round(t.totalCost||0).toLocaleString('en-IN')+'</b></span>'
    +(t.driverName?('<span>Driver: <b>'+escapeHtml(t.driverName)+'</b></span>'):'')+'</div>'
    +((!running && (t.unloadedAt||t.unloadRemark))?('<div style="font-size:10.5px;color:var(--text3);margin-bottom:8px">Unloaded '+escapeHtml(t.unloadedAt?portManualFmt(t.unloadedAt):'')+(t.unloadRemark?(' · '+escapeHtml(t.unloadRemark)):'')+'</div>'):'');
  var actions = running
    ? '<button class="btn btn-red" onclick="endTrip(\''+jsAttr(t._id)+'\')">🏁 Unloading / End Trip</button>'
    : '<div style="display:flex;gap:6px;flex-wrap:wrap">'+[1,2,3,4].map(function(n){return '<button class="btn" style="font-size:10px" onclick="tripReport(\''+jsAttr(t._id)+'\','+n+')">Report '+n+'</button>';}).join('')+'</div>';
  return '<div class="card" style="margin-bottom:10px"><div class="card-body">'+head+body+actions+'</div></div>';
}
async function loadRunningTrips(){
  updateRunningBadge();
  var run=await api('/api/trips?status=running'); var done=await api('/api/trips?status=completed');
  var rc=document.getElementById('rtRunning'), dc=document.getElementById('rtCompleted');
  var rT=(run&&run.trips)||[], dT=(done&&done.trips)||[];
  if(rc) rc.innerHTML = rT.length? rT.map(function(t){return rtTripCard(t,true);}).join('') : '<div style="padding:18px;color:var(--text3);font-size:12px">No running trips right now.</div>';
  if(dc) dc.innerHTML = dT.length? dT.map(function(t){return rtTripCard(t,false);}).join('') : '<div style="padding:18px;color:var(--text3);font-size:12px">No completed trips yet.</div>';
}
/* 26 Oct: ending a trip = recording the unloading + final destination + Empty KM (same form as the Trip Planner's Unloading tab). */
async function endTrip(id){ return tpUnloadOpen(id); }
function tripReport(id,n){ toast('Report '+n+' — format & content coming soon','var(--text3)'); }
// ================= DRIVERS (26 Oct) =================
/* One record per driver (KYC: licence, Aadhaar LAST 4 digits only, PAN, a clear face photo), the driver on every vehicle
   with a dated history, the vehicle's status buttons (Leave / Idle / Loading / Unloading / Maintenance) and a days-driven
   report. Anyone with the page adds / edits KYC (e.g. the HR login). Changing a vehicle's driver or status is for the
   owner, managers, the HOD and that vehicle's coordinator — for everyone else those buttons show faded. */
var drvList=[], drvVehicles=[], drvCanRun=false, drvStatuses=['Leave','Idle','Loading','Unloading','Maintenance'], drvTab='kyc';
var drvQuery='', drvVehQuery='', drvVehFilter='', drvRepQuery='', drvReport=null, drvForm={}, drvLoaded=false;
var DRV_ST_ICON={Leave:'🌴',Idle:'⏸️',Loading:'⛽',Unloading:'🏭',Maintenance:'🔧'};
function drvDate(s){ var m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/); if(!m) return ''; var mo=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return m[3]+' '+mo[(+m[2]-1)]+' '+m[1]; }
function drvWhen(d){ if(!d) return ''; try{ var x=new Date(d); if(isNaN(x)) return ''; return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true}).format(x); }catch(e){ return ''; } }
function drvDay(d){ if(!d) return ''; try{ var x=new Date(d); if(isNaN(x)) return ''; return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric'}).format(x); }catch(e){ return ''; } }
/* Licence: red when expired, amber within 30 days. */
function drvLicState(d){
  if(!d || !d.licenceExpiry) return null;
  var exp=new Date(d.licenceExpiry+'T23:59:59+05:30').getTime(); if(!(exp>0)) return null;
  var left=exp-Date.now();
  if(left<0) return { c:'red', l:'Expired' };
  if(left<30*864e5) return { c:'amber', l:'Expires in '+Math.max(1,Math.ceil(left/864e5))+' day'+(Math.ceil(left/864e5)===1?'':'s') };
  return { c:'ok', l:'' };
}
function drvMissing(d){ var m=[]; if(!d.photoId) m.push('photo'); if(!d.licenceNo) m.push('licence'); if(!d.aadhaarLast4) m.push('Aadhaar'); if(!d.panNo) m.push('PAN'); return m; }
async function loadDrivers(){
  var body=document.getElementById('drvBody');
  if(body && !drvLoaded) body.innerHTML='<div class="drv-empty">Loading…</div>';
  var a=null, v=null;
  try{ var r=await Promise.all([ api('/api/drivers'), api('/api/driver/vehicles') ]); a=r[0]; v=r[1]; }catch(e){ a=null; }
  if(!(a && a.success)){ if(body) body.innerHTML='<div class="drv-empty">Could not load the drivers'+((a&&a.error)?(' — '+escapeHtml(a.error)):'')+'. Tap ↻ Refresh to try again.</div>'; return; }
  drvList=a.drivers||[]; drvCanRun=!!a.canRun; drvLoaded=true;
  drvVehicles=(v && v.success) ? (v.vehicles||[]) : [];
  if(v && v.statuses && v.statuses.length) drvStatuses=v.statuses;
  drvReport=null;
  drvRender();
}
function drvSetTab(t){ drvTab=t; drvRender(); }
function drvRender(){
  var body=document.getElementById('drvBody'); if(!body) return;
  document.querySelectorAll('.drv-tab').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-drv')===drvTab); });
  if(drvTab==='veh') drvRenderVehicles(body);
  else if(drvTab==='days') drvRenderDays(body);
  else drvRenderKyc(body);
}
/* ---- Tab 1: drivers + KYC ---- */
function drvRenderKyc(body){
  var exp=drvList.filter(function(d){ var s=drvLicState(d); return s && s.c!=='ok'; }).length;
  var inc=drvList.filter(function(d){ return d.active && drvMissing(d).length; }).length;
  var free=drvList.filter(function(d){ return d.active && !d.vehicleNo; }).length;
  body.innerHTML='<div class="drv-note">'+drvList.length+' driver'+(drvList.length===1?'':'s')+
      (free?(' · '+free+' without a vehicle'):'')+(exp?(' · <b style="color:#b91c1c">'+exp+' licence'+(exp===1?'':'s')+' expired / expiring</b>'):'')+(inc?(' · '+inc+' with KYC incomplete'):'')+
      '. Aadhaar: only the last 4 digits are kept.</div>'+
    '<div class="drv-tools"><input id="drvQ" class="port-input drv-q" type="search" placeholder="🔍 Search name, phone, licence, PAN or vehicle…" autocomplete="off" value="'+escapeHtml(drvQuery)+'" oninput="drvQuery=this.value;drvKycList()"></div>'+
    '<div id="drvKycList"></div>';
  drvKycList();
}
function drvKycList(){
  var el=document.getElementById('drvKycList'); if(!el) return;
  var q=String(drvQuery||'').trim().toLowerCase();
  var rows=drvList.filter(function(d){ return !q || [d.name,d.phone,d.licenceNo,d.panNo,d.vehicleNo].join(' ').toLowerCase().indexOf(q)>=0; });
  rows.sort(function(a,b){ return (b.active-a.active) || String(a.name).localeCompare(String(b.name)); });
  if(!rows.length){ el.innerHTML='<div class="drv-empty">'+(q?'No driver matches that search.':'No drivers yet. Tap <b>＋ Add driver</b> to add the first one.')+'</div>'; return; }
  el.innerHTML='<div class="wlt-wrap"><table class="wlt" data-drvkyc="1"><thead><tr><th class="wlt-frz">Driver</th><th>Phone</th><th>Photo</th><th>Licence</th><th>Licence expiry</th><th>Aadhaar</th><th>PAN</th><th>Vehicle now</th><th>Last update</th></tr></thead><tbody>'+
    rows.map(function(d){
      var ls=drvLicState(d), miss=drvMissing(d);
      return '<tr class="wlt-data" data-drvid="'+escapeHtml(d.id)+'"><td class="wlt-frz"><b style="color:var(--text1)">'+escapeHtml(d.name)+'</b>'+(d.active?'':' <span class="drv-chip">inactive</span>')+(miss.length&&d.active?(' <span class="drv-chip amber" title="Missing: '+escapeHtml(miss.join(', '))+'">KYC: '+miss.length+' missing</span>'):'')+
        '<div style="margin-top:5px;display:flex;gap:5px"><button class="wlt-btn b-primary" style="padding:5px 9px" onclick="drvOpen(\''+jsAttr(d.id)+'\')">✎ Edit</button><button class="wlt-btn b-teal" style="padding:5px 9px" onclick="drvHistoryOpen(\'drv\',\''+jsAttr(d.id)+'\')">🕘 History</button></div></td>'+
        '<td>📞 '+escapeHtml(d.phone)+'</td>'+
        '<td>'+(d.photoId?'<button class="drv-pick" onclick="drvViewDoc(\''+jsAttr(d.photoId)+'\')">📷 View</button>':'<span class="drv-chip amber">missing</span>')+'</td>'+
        '<td>'+(d.licenceNo?('<span class="mono">'+escapeHtml(d.licenceNo)+'</span>'+(d.licenceDocId?' <button class="drv-pick" style="padding:3px 7px" onclick="drvViewDoc(\''+jsAttr(d.licenceDocId)+'\')" title="Licence photo">📄</button>':'')):'—')+'</td>'+
        '<td>'+(d.licenceExpiry?(escapeHtml(drvDate(d.licenceExpiry))+(ls&&ls.c!=='ok'?(' <span class="drv-chip '+ls.c+'">'+escapeHtml(ls.l)+'</span>'):'')):'—')+'</td>'+
        '<td class="mono">'+(d.aadhaarLast4?('XXXX XXXX '+escapeHtml(d.aadhaarLast4)):'—')+'</td>'+
        '<td>'+(d.panNo?('<span class="mono">'+escapeHtml(d.panNo)+'</span>'+(d.panDocId?' <button class="drv-pick" style="padding:3px 7px" onclick="drvViewDoc(\''+jsAttr(d.panDocId)+'\')" title="PAN card photo">📄</button>':'')):'—')+'</td>'+
        '<td>'+(d.vehicleNo?('<span class="veh">'+escapeHtml(d.vehicleNo)+'</span><div style="font-size:10px;color:var(--text3)">since '+escapeHtml(drvDay(d.since))+'</div>'):'<span style="color:var(--text3)">—</span>')+'</td>'+
        '<td style="font-size:11px;color:var(--text3)">'+escapeHtml(d.updatedByName||d.createdByName||'')+(d.updatedAt?('<div>'+escapeHtml(drvDay(d.updatedAt))+'</div>'):'')+'</td></tr>';
    }).join('')+'</tbody></table></div>';
}
async function drvViewDoc(id){
  var d=null; try{ d=await api('/api/driver/doc?id='+encodeURIComponent(id)); }catch(e){ d=null; }
  if(!(d && d.success && d.data)){ toast('Could not load the photo','var(--red)'); return; }
  var m=document.getElementById('drvDocModal');
  if(!m){ m=document.createElement('div'); m.id='drvDocModal'; m.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.82);display:none;align-items:center;justify-content:center;z-index:720;padding:20px'; m.addEventListener('click',function(){ m.style.display='none'; }); document.body.appendChild(m); }
  m.innerHTML='<img src="'+d.data+'" alt="Driver document" style="max-width:95%;max-height:95%;border-radius:8px;box-shadow:0 12px 44px rgba(0,0,0,.5)">';
  m.style.display='flex';
}
/* ---- Add / edit a driver (KYC) ---- */
function drvPhotoRow(kind,label,capture){
  var id=drvForm[kind+'Id'], prev=drvForm[kind+'Prev'];
  var state = prev ? '<img class="drv-thumb" src="'+prev+'" alt="" onclick="drvViewDoc(\''+jsAttr(id||'')+'\')">'
            : (id ? '<button type="button" class="drv-pick" onclick="drvViewDoc(\''+jsAttr(id)+'\')">✓ saved · View</button>' : '<span class="drv-chip">not added</span>');
  return '<div class="drv-photo-row" id="drvPh_'+kind+'"><span class="lbl">'+label+'</span>'+state+
    '<label class="drv-pick" title="Take a photo">📷 Camera<input type="file" accept="image/*" capture="'+capture+'" style="display:none" onchange="drvPickPhoto(\''+kind+'\',this)"></label>'+
    '<label class="drv-pick" title="Upload from gallery or files">📁 Upload<input type="file" accept="image/*" style="display:none" onchange="drvPickPhoto(\''+kind+'\',this)"></label>'+
    (id?'<button type="button" class="drv-pick" style="color:var(--red)" onclick="drvClearPhoto(\''+kind+'\')" title="Remove this photo">✕</button>':'')+'</div>';
}
function drvPhotoRows(){
  var host=document.getElementById('drvPhotos'); if(!host) return;
  host.innerHTML=drvPhotoRow('photo','Face photo — clear, smiling','user')+drvPhotoRow('licenceDoc','Driving licence photo','environment')+drvPhotoRow('panDoc','PAN card photo','environment');
}
function drvPickPhoto(kind,input){
  var f=input.files&&input.files[0]; input.value=''; if(!f) return;
  drvForm.busy=(drvForm.busy||0)+1; toast('Uploading photo…');
  portResizeImage(f, function(dataUrl){
    api('/api/driver/doc','POST',{ data:dataUrl, kind:kind }).then(function(d){
      drvForm.busy=Math.max(0,(drvForm.busy||1)-1);
      if(d && d.success){ drvForm[kind+'Id']=d.id; drvForm[kind+'Prev']=dataUrl; drvPhotoRows(); toast('✓ Photo added'); }
      else toast((d&&d.error)||'Photo upload failed','var(--red)');
    }).catch(function(){ drvForm.busy=Math.max(0,(drvForm.busy||1)-1); toast('Photo upload failed','var(--red)'); });
  }, function(){ drvForm.busy=Math.max(0,(drvForm.busy||1)-1); });
}
function drvClearPhoto(kind){ drvForm[kind+'Id']=''; drvForm[kind+'Prev']=''; drvPhotoRows(); }
function drvOpen(id){
  var d=id ? drvList.find(function(x){ return String(x.id)===String(id); }) : null;
  if(id && !d){ toast('Driver not found','var(--red)'); return; }
  drvForm={ id:d?d.id:'', photoId:d?d.photoId:'', licenceDocId:d?d.licenceDocId:'', panDocId:d?d.panDocId:'', busy:0 };
  var v=function(k){ return escapeHtml((d && d[k]) || ''); };
  var fld=function(label,inner){ return '<div style="margin-bottom:10px"><label class="pa-inl-lbl">'+label+'</label>'+inner+'</div>'; };
  var html='<div style="font-size:12px;color:var(--text2);background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:8px 11px;margin-bottom:12px;line-height:1.5">One record per driver. <b>Aadhaar: only the last 4 digits are saved</b> — never the full number or the card. Photos are seen only by logins with the Drivers page.</div>'+
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:0 10px">'+
      fld('Driver name <span style="color:var(--red)">★</span>','<input id="drvName" class="port-input" maxlength="80" placeholder="Full name" value="'+v('name')+'">')+
      fld('Phone <span style="color:var(--red)">★</span>','<input id="drvPhone" type="tel" inputmode="numeric" maxlength="10" class="port-input" oninput="phoneInput(this)" placeholder="10-digit mobile" value="'+v('phone')+'">')+
      fld('Licence number','<input id="drvLic" class="port-input" maxlength="25" placeholder="e.g. MH4920190012345" oninput="this.value=String(this.value||\'\').toUpperCase().replace(/[^A-Z0-9-]/g,\'\').slice(0,25)" value="'+v('licenceNo')+'">')+
      fld('Licence valid till','<input id="drvLicExp" type="date" class="port-input" value="'+v('licenceExpiry')+'">')+
      fld('Aadhaar — last 4 digits','<input id="drvAadhaar" class="port-input" inputmode="numeric" maxlength="4" placeholder="e.g. 1234" oninput="this.value=String(this.value||\'\').replace(/\\D/g,\'\').slice(0,4)" value="'+v('aadhaarLast4')+'">')+
      fld('PAN','<input id="drvPan" class="port-input" maxlength="10" placeholder="ABCDE1234F" oninput="this.value=String(this.value||\'\').toUpperCase().replace(/[^A-Z0-9]/g,\'\').slice(0,10)" value="'+v('panNo')+'">')+
    '</div>'+
    '<div class="pa-inl-lbl" style="margin:4px 0 6px">Photos</div><div id="drvPhotos"></div>'+
    (d?'<label style="display:flex;align-items:center;gap:8px;font-size:12.5px;margin:6px 0 4px;cursor:pointer"><input type="checkbox" id="drvActive" '+(d.active?'checked':'')+' style="width:16px;height:16px;accent-color:var(--primary)"> Active driver <span style="color:var(--text3);font-size:11px">(untick when the driver leaves)</span></label>':'')+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn btn-primary" id="drvSaveBtn" onclick="drvSave()">'+(d?'💾 Save changes':'＋ Add driver')+'</button><button class="btn" onclick="tpModalClose()">Cancel</button></div>';
  portModal(d ? ('✎ Driver · '+escapeHtml(d.name)) : '＋ Add driver', html);
  drvPhotoRows();
}
async function drvSave(){
  if(drvForm.busy>0){ toast('Wait — a photo is still uploading','var(--amber)'); return; }
  var g=function(i){ var e=document.getElementById(i); return e ? String(e.value||'').trim() : ''; };
  var body={ id:drvForm.id||'', name:g('drvName'), phone:g('drvPhone'), licenceNo:g('drvLic'), licenceExpiry:g('drvLicExp'), aadhaar:g('drvAadhaar'), panNo:g('drvPan'),
    photoId:drvForm.photoId||'', licenceDocId:drvForm.licenceDocId||'', panDocId:drvForm.panDocId||'' };
  var act=document.getElementById('drvActive'); if(act) body.active=!!act.checked;
  if(!body.name){ toast('Enter the driver name','var(--red)'); return; }
  if(!isValidPhone(body.phone)){ toast('Phone must be a 10-digit number','var(--red)'); return; }
  if(body.aadhaar && body.aadhaar.length!==4){ toast('Aadhaar: enter the last 4 digits','var(--red)'); return; }
  if(body.panNo && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(body.panNo)){ toast('PAN must be like ABCDE1234F','var(--red)'); return; }
  var d=null; try{ d=await api('/api/drivers/save','POST',body); }catch(e){ d=null; }
  if(!(d && d.success)){ toast((d&&d.error)||'Could not save the driver','var(--red)'); return; }
  toast(body.id ? '✓ Driver updated' : ('✓ '+body.name+' added'),'var(--green)');
  tpModalClose(); await loadDrivers();
}
/* ---- Tab 2: vehicles — the driver on each one + status buttons ---- */
function drvVehCounts(){
  var c={ all:drvVehicles.length, none:0 }; drvStatuses.forEach(function(s){ c[s]=0; });
  drvVehicles.forEach(function(v){ if(!v.driverId) c.none++; if(v.status && c[v.status]!=null) c[v.status]++; });
  return c;
}
function drvRenderVehicles(body){
  var c=drvVehCounts();
  var chip=function(k,lbl){ return '<div class="port-tab'+(drvVehFilter===k?' on':'')+'" onclick="drvVehFilter=\''+k+'\';drvRenderVehicles(document.getElementById(\'drvBody\'))">'+lbl+' <span class="cnt">'+(k===''?c.all:c[k])+'</span></div>'; };
  body.innerHTML=
    (drvCanRun ? '' : '<div class="drv-note" style="background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:7px 10px">👁 View only — changing a vehicle\'s driver or status is done by the owner, managers, the HOD and the vehicle\'s coordinator.</div>')+
    (currentUser && currentUser.role==='coordinator' ? '<div class="drv-note">Showing your vehicles ('+c.all+').</div>' : '')+
    '<div class="port-tabs" style="flex-wrap:wrap;margin-bottom:10px">'+chip('','All')+drvStatuses.map(function(s){ return chip(s,(DRV_ST_ICON[s]||'')+' '+s); }).join('')+chip('none','No driver')+'</div>'+
    '<div class="drv-tools"><input id="drvVQ" class="port-input drv-q" type="search" placeholder="🔍 Search vehicle or driver…" autocomplete="off" value="'+escapeHtml(drvVehQuery)+'" oninput="drvVehQuery=this.value;drvVehList()"></div>'+
    '<div id="drvVehList"></div>';
  drvVehList();
}
function drvVehList(){
  var el=document.getElementById('drvVehList'); if(!el) return;
  var q=String(drvVehQuery||'').trim().toLowerCase(), f=drvVehFilter;
  var rows=drvVehicles.filter(function(v){
    if(f==='none' && v.driverId) return false;
    if(f && f!=='none' && v.status!==f) return false;
    return !q || [v.vehicleNo,v.driverName,v.driverPhone].join(' ').toLowerCase().indexOf(q)>=0 || vehKey(v.vehicleNo).toLowerCase().indexOf(q.replace(/[^a-z0-9]/g,''))>=0;
  });
  if(!rows.length){ el.innerHTML='<div class="drv-empty">'+(drvVehicles.length?'No vehicle matches.':'No vehicles in the vehicle master'+(currentUser&&currentUser.role==='coordinator'?' are assigned to you':'')+'.')+'</div>'; return; }
  var dis=drvCanRun?'':' disabled title="Only the owner, managers, the HOD and this vehicle\'s coordinator can change it"';
  // One card per vehicle (a grid on a computer, one column on a phone) so the status buttons are always in reach.
  el.innerHTML='<div class="drv-vgrid" data-drvvehs="1">'+
    rows.map(function(v){
      var vno=jsAttr(v.vehicleNo);
      var drv=v.driverId ? ('👤 <b style="color:var(--text1)">'+escapeHtml(v.driverName)+'</b>'+(v.driverPhone?(' · 📞 '+escapeHtml(v.driverPhone)):'')+' <span style="font-size:10.5px;color:var(--text3)">· since '+escapeHtml(drvDay(v.since))+'</span>') : '<span class="drv-chip amber">No driver</span>';
      var st=v.status ? ('<span class="drv-chip st">'+(DRV_ST_ICON[v.status]||'')+' '+escapeHtml(v.status)+'</span> <span style="font-size:10.5px;color:var(--text3)">'+escapeHtml(drvWhen(v.statusSince))+(v.statusBy?(' · '+escapeHtml(v.statusBy)):'')+(v.statusRemark?(' · '+escapeHtml(v.statusRemark)):'')+'</span>') : '<span class="drv-chip ok">On duty</span>';
      var btns=drvStatuses.map(function(s){ var on=v.status===s; return '<button class="drv-st'+(on?' on':'')+'"'+(on?' disabled':dis)+' onclick="drvSetStatus(\''+vno+'\',\''+jsAttr(s)+'\')">'+(DRV_ST_ICON[s]||'')+' '+escapeHtml(s)+'</button>'; }).join('')+
        (v.status?'<button class="drv-st" style="color:#166534;border-color:#bbf7d0"'+dis+' onclick="drvSetStatus(\''+vno+'\',\'\')">✓ On duty</button>':'');
      return '<div class="drv-vcard" data-drvveh="'+escapeHtml(v.vehicleNo)+'">'+
        '<div class="drv-vhead"><span class="veh">'+escapeHtml(v.vehicleNo)+'</span>'+(v.department?('<span class="drv-vdept">'+escapeHtml(v.department)+'</span>'):'')+'</div>'+
        '<div class="drv-vdrv">'+st+'</div><div class="drv-vdrv">'+drv+'</div>'+
        '<div>'+btns+'</div>'+
        '<div class="drv-vact"><button class="wlt-btn '+(drvCanRun?'b-primary':'faded')+'"'+dis+' onclick="drvAssignOpen(\''+vno+'\')">👤 Change driver</button><button class="wlt-btn b-teal" onclick="drvHistoryOpen(\'veh\',\''+vno+'\')">🕘 History</button></div></div>';
    }).join('')+'</div>';
}
async function drvSetStatus(vehNo, status){
  if(!drvCanRun){ toast('Only the owner, managers, the HOD and this vehicle\'s coordinator can change it','var(--amber)'); return; }
  var d=null; try{ d=await api('/api/vehicle/status','POST',{ vehicleNo:vehNo, status:status }); }catch(e){ d=null; }
  if(!(d && d.success)){ toast((d&&d.error)||'Could not change the status','var(--red)'); return; }
  toast('✓ '+vehNo+(status?(' · '+status):' · back on duty'),'var(--green)');
  await loadDrivers();
}
function drvDriverLabel(d){ return d.name+' · '+d.phone; }
function drvAssignOpen(vehNo){
  if(!drvCanRun){ toast('Only the owner, managers, the HOD and this vehicle\'s coordinator can change it','var(--amber)'); return; }
  var v=drvVehicles.find(function(x){ return x.vehicleNo===vehNo; }); if(!v){ toast('Vehicle not found','var(--red)'); return; }
  var act=drvList.filter(function(d){ return d.active; }).sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); });
  var html='<div style="font-size:12.5px;color:var(--text2);line-height:1.6;margin-bottom:10px">Vehicle <b>'+escapeHtml(v.vehicleNo)+'</b> — driver now: <b>'+(v.driverId?escapeHtml(v.driverName):'none')+'</b>'+(v.driverId?(' (since '+escapeHtml(drvDay(v.since))+')'):'')+'.</div>'+
    (act.length ? ('<label class="pa-inl-lbl">New driver <span style="color:var(--red)">★</span></label><input id="drvAsDrv" class="port-input" list="drvAsList" placeholder="Type a name or phone…" autocomplete="off" oninput="drvAssignHint()" style="margin-bottom:4px">'+
      '<datalist id="drvAsList">'+act.map(function(d){ return '<option value="'+escapeHtml(drvDriverLabel(d))+'">'+escapeHtml(d.vehicleNo?('on '+d.vehicleNo):'free')+'</option>'; }).join('')+'</datalist><div id="drvAsHint" style="font-size:11px;color:var(--text3);min-height:15px;margin-bottom:8px"></div>')
      : '<div class="drv-note">No active drivers yet — add the driver on the Drivers (KYC) tab first.</div>')+
    '<label class="pa-inl-lbl">Note</label><input id="drvAsNote" class="port-input" maxlength="200" placeholder="Optional — e.g. old driver on leave" style="margin-bottom:12px">'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap">'+(act.length?'<button class="btn btn-primary" onclick="drvAssignSave(\''+jsAttr(v.vehicleNo)+'\')">💾 Save</button>':'')+
      (v.driverId?'<button class="btn" style="color:var(--red)" onclick="drvAssignSave(\''+jsAttr(v.vehicleNo)+'\',true)">Remove driver</button>':'')+
      '<button class="btn" onclick="tpModalClose()">Cancel</button></div>';
  portModal('👤 Change driver · '+escapeHtml(v.vehicleNo), html);
}
function drvPickedDriver(){
  var e=document.getElementById('drvAsDrv'), val=e?String(e.value||'').trim():''; if(!val) return null;
  var ph=(val.match(/(\d{10})\s*$/)||[])[1];
  return drvList.find(function(d){ return d.active && (drvDriverLabel(d)===val || (ph && d.phone===ph)); }) || null;
}
function drvAssignHint(){
  var h=document.getElementById('drvAsHint'); if(!h) return; var d=drvPickedDriver();
  h.innerHTML = d ? (d.vehicleNo ? ('⚠ '+escapeHtml(d.name)+' is on <b>'+escapeHtml(d.vehicleNo)+'</b> now — saving moves them to this vehicle.') : ('✓ '+escapeHtml(d.name)+' is free.')) : '';
}
async function drvAssignSave(vehNo, remove){
  var note=String((document.getElementById('drvAsNote')||{}).value||'').trim(), body={ vehicleNo:vehNo, note:note };
  if(!remove){ var d=drvPickedDriver(); if(!d){ toast('Pick a driver from the list','var(--red)'); return; } body.driverId=d.id; }
  var r=null; try{ r=await api('/api/driver/assign','POST',body); }catch(e){ r=null; }
  if(!(r && r.success)){ toast((r&&r.error)||'Could not change the driver','var(--red)'); return; }
  toast(remove?('✓ Driver removed from '+vehNo):'✓ Driver changed','var(--green)'); tpModalClose(); await loadDrivers();
}
/* ---- History: the drivers of a vehicle (with its status changes), or the vehicles of a driver ---- */
async function drvHistoryOpen(kind, key){
  var r=null; try{ r=await api('/api/driver/history?'+(kind==='veh'?'vehicleNo=':'driverId=')+encodeURIComponent(key)); }catch(e){ r=null; }
  if(!(r && r.success)){ toast((r&&r.error)||'Could not load the history','var(--red)'); return; }
  var d=kind==='drv' ? drvList.find(function(x){ return String(x.id)===String(key); }) : null;
  var st=r.stints||[], ss=r.statuses||[], cell='padding:4px 6px;border-bottom:1px solid var(--border-l)';
  var h='<div style="font-size:11px;font-weight:800;color:var(--text3);text-transform:uppercase;letter-spacing:.4px;margin-bottom:6px">'+(kind==='veh'?'Drivers on this vehicle':'Vehicles driven')+'</div>'+
    (st.length ? ('<table data-drvhist="1" style="width:100%;font-size:11.5px;border-collapse:collapse;margin-bottom:12px"><tr style="color:var(--text3);text-align:left"><th style="'+cell+'">'+(kind==='veh'?'Driver':'Vehicle')+'</th><th style="'+cell+'">From</th><th style="'+cell+'">To</th><th style="'+cell+'">Days</th><th style="'+cell+'">By</th></tr>'+
      st.map(function(a){ return '<tr><td style="'+cell+';font-weight:700">'+escapeHtml(kind==='veh'?a.driverName:a.vehicleNo)+'</td><td style="'+cell+'">'+escapeHtml(drvWhen(a.from))+'</td><td style="'+cell+'">'+(a.to?escapeHtml(drvWhen(a.to)):'<b style="color:#166534">now</b>')+'</td><td style="'+cell+'">'+a.days+'</td><td style="'+cell+';color:var(--text3)">'+escapeHtml(a.byName||'')+(a.note?(' · '+escapeHtml(a.note)):'')+'</td></tr>'; }).join('')+'</table>')
      : '<div class="drv-note">No driver changes recorded yet.</div>');
  if(kind==='veh'){
    h+='<div style="font-size:11px;font-weight:800;color:var(--text3);text-transform:uppercase;letter-spacing:.4px;margin-bottom:6px">Status changes</div>'+
      (ss.length ? ('<table style="width:100%;font-size:11.5px;border-collapse:collapse"><tr style="color:var(--text3);text-align:left"><th style="'+cell+'">Status</th><th style="'+cell+'">When</th><th style="'+cell+'">By</th></tr>'+
        ss.map(function(s){ return '<tr><td style="'+cell+';font-weight:700">'+(DRV_ST_ICON[s.status]||'')+' '+escapeHtml(s.status)+'</td><td style="'+cell+'">'+escapeHtml(drvWhen(s.at))+'</td><td style="'+cell+';color:var(--text3)">'+escapeHtml(s.byName||'')+(s.remark?(' · '+escapeHtml(s.remark)):'')+'</td></tr>'; }).join('')+'</table>')
        : '<div class="drv-note">No status changes recorded yet.</div>');
  }
  portModal('🕘 '+(kind==='veh'?escapeHtml(key):escapeHtml(d?d.name:'Driver')), h);
}
/* ---- Tab 3: days each driver drove each vehicle (calendar days, IST; a part day counts) ---- */
async function drvRenderDays(body){
  if(!drvReport){
    body.innerHTML='<div class="drv-empty">Loading…</div>';
    var r=null; try{ r=await api('/api/driver/report'); }catch(e){ r=null; }
    if(!(r && r.success)){ body.innerHTML='<div class="drv-empty">Could not load the report.</div>'; return; }
    drvReport=r.rows||[];
    if(drvTab!=='days') return;
  }
  body.innerHTML='<div class="drv-note">Days = calendar days the driver was on the vehicle (a part day counts as a day). Trips = Trip Planner trips created while the driver was on it.</div>'+
    '<div class="drv-tools"><input id="drvRQ" class="port-input drv-q" type="search" placeholder="🔍 Search driver or vehicle…" autocomplete="off" value="'+escapeHtml(drvRepQuery)+'" oninput="drvRepQuery=this.value;drvDaysList()"><button class="btn" onclick="drvDaysExport()">⬇ Export Excel</button></div>'+
    '<div id="drvDaysList"></div>';
  drvDaysList();
}
function drvDaysRows(){
  var q=String(drvRepQuery||'').trim().toLowerCase();
  return (drvReport||[]).filter(function(r){ return !q || [r.driverName,r.vehicleNo].join(' ').toLowerCase().indexOf(q)>=0; });
}
function drvDaysList(){
  var el=document.getElementById('drvDaysList'); if(!el) return;
  var rows=drvDaysRows();
  if(!rows.length){ el.innerHTML='<div class="drv-empty">'+((drvReport||[]).length?'Nothing matches.':'No driver has been put on a vehicle yet. Use 🚚 Vehicles &amp; status → Change driver.')+'</div>'; return; }
  el.innerHTML='<div class="wlt-wrap"><table class="wlt" data-drvdays="1"><thead><tr><th class="wlt-frz">Driver</th><th>Vehicle</th><th>Days on vehicle</th><th>Trips</th><th>From</th><th>To</th><th>Total days (all vehicles)</th></tr></thead><tbody>'+
    rows.map(function(r){ return '<tr class="wlt-data"><td class="wlt-frz"><b style="color:var(--text1)">'+escapeHtml(r.driverName)+'</b></td><td><span class="veh">'+escapeHtml(r.vehicleNo)+'</span></td><td class="mono"><b>'+r.days+'</b></td><td class="mono">'+r.trips+'</td><td>'+escapeHtml(drvDay(r.firstFrom))+'</td><td>'+(r.current?'<b style="color:#166534">now</b>':escapeHtml(drvDay(r.lastTo)))+'</td><td class="mono">'+(r.totalDays||r.days)+'</td></tr>'; }).join('')+
    '</tbody></table></div>';
}
function drvDaysExport(){
  var rows=drvDaysRows(); if(!rows.length){ toast('Nothing to export','var(--amber)'); return; }
  try{
    var aoa=[['Driver','Vehicle','Days on vehicle','Trips','From','To','Total days (all vehicles)']].concat(rows.map(function(r){ return [r.driverName,r.vehicleNo,r.days,r.trips,drvDay(r.firstFrom),r.current?'now':drvDay(r.lastTo),r.totalDays||r.days]; }));
    var ws=XLSX.utils.aoa_to_sheet(aoa), wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Days driven');
    XLSX.writeFile(wb,'WHEELON_Driver_days_'+new Date().toISOString().slice(0,10)+'.xlsx');
  }catch(e){ toast('Export failed','var(--red)'); }
}
// ================= DATA MASTERS =================
async function loadDataMasters(){
  const data=await api('/api/data-masters'); if(!data||!data.success) return;
  const m=data.masters||{};
  ['diesel','rate','vehicleAvg'].forEach(k=>{
    const el=document.getElementById('dmView_'+k); if(!el) return;
    const info=m[k];
    if(!info||!info.count){ el.innerHTML='<span style="color:var(--amber)">No data uploaded yet.</span>'; return; }
    const rows=(info.rows||[]).slice(0,5); const cols=Object.keys(rows[0]||{});
    let html='<div style="font-size:10px;color:var(--text2);margin-bottom:6px">'+info.count+' rows • updated '+(info.updatedAt?new Date(info.updatedAt).toLocaleString('en-IN'):'—')+'</div>';
    html+='<table class="tbl"><thead><tr>'+cols.map(c=>'<th>'+escapeHtml(c)+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(r=>'<tr>'+cols.map(c=>'<td>'+escapeHtml(r[c]==null?'':r[c])+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    if(info.count>5) html+='<div style="font-size:9px;color:var(--text3);margin-top:4px">…and '+(info.count-5)+' more rows</div>';
    el.innerHTML=html;
  });
}
function dmDownloadTemplate(key){
  const T={diesel:[{state:'Maharashtra',pricePerLitre:92.5,effectiveDate:'2026-08-01'}],rate:[{state:'Maharashtra',ratePerKm:2.5}],vehicleAvg:[{vehicleNo:'MH40AB1234',ladenAvg:3.5,emptyAvg:4.2}]};
  const names={diesel:'Diesel',rate:'Rate',vehicleAvg:'VehicleAverage'};
  const ws=XLSX.utils.json_to_sheet(T[key]); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,names[key]);
  XLSX.writeFile(wb,'Wheelon_'+names[key]+'_TEMPLATE.xlsx');
  toast('Template downloaded (placeholder columns — final format later)','var(--green)');
}
async function dmUpload(key,input){
  const file=input.files[0]; if(!file) return;
  const reader=new FileReader();
  reader.onload=async function(e){
    let rows;
    try{ const wb=XLSX.read(new Uint8Array(e.target.result),{type:'array'}); rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]); }
    catch(err){ toast('Could not read that file','var(--red)'); input.value=''; return; }
    if(!rows||!rows.length){ toast('No rows found in the file','var(--red)'); input.value=''; return; }
    const data=await api('/api/data-master/replace','POST',{key,rows});
    if(data&&data.success){ toast(key+' master saved: '+data.count+' rows','var(--green)'); loadDataMasters(); }
    else toast((data&&data.error)||'Save failed','var(--red)');
    input.value='';
  };
  reader.readAsArrayBuffer(file);
}
// ================= TRIP PLANNER =================
let tpMap=null, tpDir=null, tpRenderer=null, tpFallback=[], tpLocations=[], tpLocByLabel={};

async function initTripPlanner(){
  const canEdit = currentUser && (currentUser.role==='admin' || currentUser.role==='manager');
  const tools=document.getElementById('tpAdminTools'); if(tools) tools.style.display = canEdit ? 'flex' : 'none';
  if(!tpLocations.length) await tpLoadLocations();
  await tpInitForm();
  tpLoadPortFeed();
  if(!tpMap){
    try{
      const { Map } = await google.maps.importLibrary('maps');
      const routes = await google.maps.importLibrary('routes');
      tpMap = new Map(document.getElementById('tpMap'), { center:{lat:22.9,lng:78.6}, zoom:5, mapId: WHEELON_MAP_ID, mapTypeControl:false, streetViewControl:false });
      tpDir = new routes.DirectionsService();
      tpRenderer = new routes.DirectionsRenderer({ map: tpMap, draggable: true });
      tpRenderer.addListener('directions_changed', function(){
        if(tpApplying) return;   // ignore our own programmatic route changes
        try{
          var dir=tpRenderer.getDirections(); if(!dir||!dir.routes||!dir.routes.length) return;
          var idx=(typeof tpRenderer.getRouteIndex==='function')?tpRenderer.getRouteIndex():0;
          tpShowNumbers(dir.routes[idx]||dir.routes[0], tpLastResult && tpLastResult.routes.length>1);
        }catch(e){}
      });
    }catch(e){ console.log('[TP] map init error', e && e.message); }
  } else { google.maps.event.trigger(tpMap,'resize'); }
}

async function tpLoadLocations(){
  const [tl, fac] = await Promise.all([ api('/api/trip-locations').catch(()=>({})), api('/api/facilities').catch(()=>({})) ]);
  const list = [];
  (tl && tl.locations || []).forEach(l => list.push({ name:l.name, type:(l.type||'location'), lat:+l.lat, lng:+l.lng, src:'trip' }));
  (fac && fac.facilities || []).forEach(f => list.push({ name:f.name, type:f.type, lat:+f.lat, lng:+f.lng, src:'facility' }));
  tpLocations = list.filter(x => isFinite(x.lat) && isFinite(x.lng));
  // Build unique labels + lookup
  tpLocByLabel = {}; const seen={};
  const dl = document.getElementById('tpLocList'); let opts='';
  tpLocations.forEach(x => {
    let label = x.name + ' · ' + (x.type||'location');
    if(seen[label]!==undefined){ seen[label]++; label = label + ' #' + seen[label]; } else seen[label]=0;
    tpLocByLabel[label] = { lat:x.lat, lng:x.lng, name:x.name };
    opts += '<option value="'+escapeHtml(label)+'"></option>';
  });
  if(dl) dl.innerHTML = opts;
}

function tpToggleMapFull(){var w=document.getElementById('tpMapWrap');if(!w)return;var full=w.classList.toggle('tp-map-full');var b=document.getElementById('tpFullBtn');if(b)b.textContent=full?'✕ Close full view':'⛶ Full view';setTimeout(function(){try{google.maps.event.trigger(tpMap,'resize');if(window._tpBounds)tpMap.fitBounds(window._tpBounds);}catch(e){}},80);}
async function tpInitForm(){
  var d=document.getElementById('tpDate');
  if(d && !d.value){ var t=new Date(); d.value=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'); }
  if(!allVehicles || !allVehicles.length){ try{ var r=await api('/api/fleet'); if(r&&r.success) allVehicles=r.vehicles||[]; }catch(e){} }
  var dl=document.getElementById('tpVehList');
  if(dl) dl.innerHTML=(allVehicles||[]).map(function(v){return '<option value="'+escapeHtml(v.truckNo)+'"></option>';}).join('');
  loadApprovers();
  tpRecalcCost();
}
function tpOnVehicle(){ var v=document.getElementById('tpVehicle').value.trim(); var t=document.getElementById('tpDvVeh'); if(t) t.value=v; tpPortApply(v); }
/* ===== Trip Planner ↔ Port link (READ-ONLY): pick a port vehicle at loading, auto-fill start/weights/route, and show
   the live Gate→Trip-End flow + bill documents. Nothing here writes to the port. ===== */
var tpPortVehicles=[], tpPortByVeh={}, tpManualList=[], tpManualByVeh={}, tpFeedAt=0, tpCurSel=null, tpPickHl=-1, tpPickMatches=[], tpManualMeta=null;
function tpVk(s){ return String(s==null?'':s).trim().toUpperCase(); }
function tpStripLoc(s){ try{ return (typeof stripLocCodes==='function')?stripLocCodes(s):String(s||''); }catch(e){ return String(s||''); } }
function tpPortTime(iso){ if(!iso) return ''; try{ var d=new Date(iso); if(isNaN(d))return ''; return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',hour12:true}).format(d); }catch(e){ return ''; } }
async function tpLoadPortFeed(){
  var r=null; try{ r=await api('/api/trip/port-feed'); }catch(e){ r=null; }
  tpPortVehicles=(r&&r.success)?(r.rows||[]):[];
  tpManualList=(r&&r.success)?(r.manual||[]):[];
  tpFeedAt=Date.now();
  tpPortByVeh={}; tpPortVehicles.forEach(function(v){ tpPortByVeh[tpVk(v.vehicleNo)]=v; });
  tpManualByVeh={}; tpManualList.forEach(function(m){ tpManualByVeh[tpVk(m.vehicleNo)]=m; });
  tpPickRender();
}
/* ===== Type-to-search vehicle picker (22 Oct): replaces the long scroll dropdown. Lists the port vehicles (from loading
   onwards, plus any the transport team added manually) and the transport's own manual entries still waiting for the
   port. Every port vehicle has a "⚠ Wrong no." button to report a wrongly registered number to the port team. ===== */
function tpStageLabel(v){
  if(v.billStatus==='billed') return (v.depoName && v.depoStage==='arrived') ? 'at depot' : 'billed';
  if(v.status==='allocated') return 'allocated';
  if(v.source==='transport' && v.status==='arrived') return 'waiting for allocation';
  if(v.loadingIn) return 'at loading';
  if(v.status==='arrived') return 'inside (pre-gate)';
  if(v.status==='pregate') return 'at gate';
  return v.status||'';
}
function tpPickItems(){
  var items=[];
  tpManualList.forEach(function(m){ items.push({ key:'m:'+m.id, kind:'m', veh:String(m.vehicleNo||''), m:m, hay:[m.vehicleNo,m.port,'manual waiting',m.productType,m.byName].join(' ').toLowerCase() }); });
  tpPortVehicles.forEach(function(v){ var stg=tpStageLabel(v); items.push({ key:'p:'+v._id, kind:'p', veh:String(v.vehicleNo||''), v:v, stg:stg,
    hay:[v.vehicleNo,v.port,stg,v.productType,v.customerName,v.destinationName,v.depoName,v.ba,(v.manual?'manual':''),((v.flag&&v.flag.status==='open')?'wrong number reported':'')].join(' ').toLowerCase() }); });
  return items;
}
function tpPickMatch(it,q){
  if(!q) return true;
  var veh=it.veh.toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every(function(t){ var t2=t.replace(/[^a-z0-9]/g,''); return it.hay.indexOf(t)>=0 || (t2 && veh.indexOf(t2)>=0); });
}
function tpPickRow(it,i){
  var cls='tp-pick-row'+(i===tpPickHl?' hl':'');
  if(it.kind==='m'){
    var m=it.m;
    return '<div class="'+cls+'" data-key="'+escapeHtml(it.key)+'" onmousedown="event.preventDefault()" onclick="tpPickChoose(\''+jsAttr(it.key)+'\')"><span class="veh">'+escapeHtml(m.vehicleNo)+'</span>'+
      '<span class="meta">'+escapeHtml([m.port, m.reachedAt?('reached '+portManualFmt(m.reachedAt)):'', 'by '+(m.byName||'—')].filter(Boolean).join(' · '))+'</span>'+
      '<span class="tp-tag man" title="Older manual entry — not in the port system yet; open it and send it to the port">🚚 Manual · not sent to port</span></div>';
  }
  var v=it.v, tags='';
  if(v.manual) tags+='<span class="tp-tag man" title="Added manually by the transport team before the port entered it">🚚 Manual</span>';
  if(v.manual && v.manual.diffs && v.manual.diffs.length) tags+='<span class="tp-tag warn" title="The port entry differs from the transport entry">⚠ '+v.manual.diffs.length+' differ</span>';
  if(v.manual && v.manual.corrected && v.manual.corrected.length) tags+='<span class="tp-tag ok" title="The port corrected details of the transport entry — the port\'s details are used">✎ corrected</span>';
  if(v.flag && v.flag.status==='open') tags+='<span class="tp-tag flag" title="Reported to the port team as a wrong vehicle number">⚠ No. reported</span>';
  else if(v.flag && v.flag.status==='fixed') tags+='<span class="tp-tag ok">✓ No. corrected</span>';
  return '<div class="'+cls+'" data-key="'+escapeHtml(it.key)+'" onmousedown="event.preventDefault()" onclick="tpPickChoose(\''+jsAttr(it.key)+'\')"><span class="veh">'+escapeHtml(v.vehicleNo)+'</span>'+
    '<span class="meta">'+escapeHtml([v.productType, it.stg, v.port].filter(Boolean).join(' · '))+'</span>'+tags+
    '<button type="button" class="tp-flagbtn" onmousedown="event.preventDefault()" onclick="event.stopPropagation();tpFlagOpen(\''+jsAttr(v._id)+'\')" title="The port registered a wrong vehicle number — report it">⚠ Wrong no.</button></div>';
}
function tpPickRender(){
  var host=document.getElementById('tpPortList'); if(!host) return;
  var qEl=document.getElementById('tpPortSearch'), q=qEl?String(qEl.value||'').trim():'';
  if(q && q===tpPickSelText) q='';   // the box still shows the picked vehicle: list everything until the user types
  var all=tpPickItems();
  tpPickMatches=all.filter(function(it){ return tpPickMatch(it,q); });
  if(tpPickHl>=tpPickMatches.length) tpPickHl=tpPickMatches.length-1;
  var nP=tpPortVehicles.length, nM=tpManualList.length;
  var head='<div class="tp-pick-head">'+(q ? (tpPickMatches.length+' of '+all.length+' match') : (nP+' port vehicle'+(nP===1?'':'s')+(nM?(' · '+nM+' manual, waiting for the port'):'')))+'</div>';
  host.innerHTML=head+(tpPickMatches.length ? tpPickMatches.map(tpPickRow).join('')
    : '<div style="padding:12px;font-size:12px;color:var(--text3);line-height:1.5">'+(all.length?('No vehicle matches “'+escapeHtml(q)+'”.'):'No port vehicles right now.')+' If a vehicle has reached the loading point but the port has not entered it yet, use <b>＋ Manual entry</b>.</div>');
}
var tpPickSelText='';
function tpPickOpen(){
  var l=document.getElementById('tpPortList'); if(!l) return;
  if(Date.now()-tpFeedAt>60000) tpLoadPortFeed();
  var s=document.getElementById('tpPortSearch'); if(s && s.value && s.value===tpPickSelText){ try{ s.select(); }catch(e){} }   // typing replaces the picked number
  tpPickRender(); l.style.display='block';
}
function tpPickClose(){ var l=document.getElementById('tpPortList'); if(l) l.style.display='none'; tpPickHl=-1; }
function tpPickFilter(){ tpPickHl=0; tpPickRender(); var l=document.getElementById('tpPortList'); if(l) l.style.display='block'; }
function tpPickClear(){ var s=document.getElementById('tpPortSearch'); if(s) s.value=''; tpPickSelText=''; tpPickHl=-1; tpPickRender(); }
function tpPickKey(e){
  if(e.key==='Escape'){ tpPickClose(); return; }
  if(e.key==='ArrowDown' || e.key==='ArrowUp'){
    e.preventDefault(); var n=tpPickMatches.length; if(!n) return;
    tpPickHl = (tpPickHl<0) ? 0 : (tpPickHl+(e.key==='ArrowDown'?1:-1)+n)%n;
    tpPickRender(); var l=document.getElementById('tpPortList'); if(l){ l.style.display='block'; var rw=l.querySelectorAll('.tp-pick-row')[tpPickHl]; if(rw && rw.scrollIntoView) rw.scrollIntoView({block:'nearest'}); }
    return;
  }
  if(e.key==='Enter'){ e.preventDefault(); var it=tpPickMatches[tpPickHl>=0?tpPickHl:0]; if(it) tpPickChoose(it.key); }
}
document.addEventListener('mousedown', function(e){ var p=document.getElementById('tpPortPick'); if(p && !p.contains(e.target)) tpPickClose(); });
function tpSetVeh(no){ var vi=document.getElementById('tpVehicle'); if(vi) vi.value=no; var dv=document.getElementById('tpDvVeh'); if(dv) dv.value=no; }
function tpPickChoose(key){
  key=String(key||''); var kind=key.charAt(0), id=key.slice(2), s=document.getElementById('tpPortSearch');
  if(kind==='m'){ var m=tpManualList.find(function(x){ return String(x.id)===id; }); if(!m) return; if(s) s.value=m.vehicleNo; tpPickSelText=m.vehicleNo; tpSetVeh(m.vehicleNo); tpManualApply(m); }
  else { var v=tpPortVehicles.find(function(x){ return String(x._id)===id; }); if(!v) return; if(s) s.value=v.vehicleNo; tpPickSelText=v.vehicleNo; tpSetVeh(v.vehicleNo); tpPortApplyRow(v); }
  tpPickClose();
}
/* Re-draw the band for the current selection after a refresh (a manual entry may have been joined to the port's entry). */
function tpReapply(){
  var band=document.getElementById('tpPortBand');
  if(tpCurSel && tpCurSel.kind==='p'){ var v=tpPortVehicles.find(function(x){ return String(x._id)===String(tpCurSel.v._id); }); if(v){ tpCurSel.v=v; tpPortRenderBand(v); if(typeof tpRenderBillTab==='function') tpRenderBillTab(); return; } }
  if(tpCurSel && tpCurSel.kind==='m'){
    var m=tpManualList.find(function(x){ return String(x.id)===String(tpCurSel.m.id); }); if(m){ tpCurSel.m=m; tpManualRenderBand(m); return; }
    var lv=tpPortByVeh[tpVk(tpCurSel.m.vehicleNo)]; if(lv && lv.manual){ tpPortApplyRow(lv); return; }
  }
  tpCurSel=null; if(band){ band.style.display='none'; band.innerHTML=''; }
}
function tpModalClose(){ var m=document.getElementById('portModal'); if(m) m.style.display='none'; }

/* ===== Manual entry (22 Oct): the vehicle has reached the loading point but the port has not entered it yet. Pick the
   vehicle from the vehicle master; every other detail is optional. When the port enters the same number WHEELON joins
   the two, the band follows the port's real steps, and any detail that differs from the port's entry is highlighted. ===== */
async function tpManualLoadMeta(){
  if(tpManualMeta) return tpManualMeta;
  var r=null; try{ r=await api('/api/trip/manual-meta'); }catch(e){ r=null; }
  if(r && r.success){ tpManualMeta={ vehicles:r.vehicles||[], ports:r.ports||[] }; return tpManualMeta; }
  return { vehicles:[], ports:[] };
}
function tpManualOptions(list,val){
  var items=(list||[]).slice(); if(val && !items.some(function(x){ return portKey(x)===portKey(val); })) items.unshift(val);
  return '<option value="">— not known —</option>'+items.map(function(x){ return '<option value="'+escapeHtml(x)+'"'+(val && portKey(x)===portKey(val)?' selected':'')+'>'+escapeHtml(x)+'</option>'; }).join('');
}
async function tpManualOpen(editId){
  var meta=await tpManualLoadMeta();
  var m=editId ? tpManualList.find(function(x){ return String(x.id)===String(editId); }) : null;
  if(editId && !m){ toast('Manual entry not found','var(--red)'); return; }
  var v=function(k){ return escapeHtml((m && m[k]) || ''); };
  var fld=function(label,inner){ return '<div style="margin-bottom:10px"><label class="pa-inl-lbl">'+label+'</label>'+inner+'</div>'; };
  var html='<div style="font-size:12px;color:var(--text2);background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:8px 11px;margin-bottom:12px;line-height:1.5">Use this when the vehicle has reached the loading point but the port has not entered it yet. It goes <b>straight into the port system at the Allocation stage</b> (the port\'s Transport Team page), so the vehicle and the loading port are needed — fill whatever else you know.</div>'+
    fld('Vehicle (from the vehicle master) <span style="color:var(--red)">★</span>', m
      ? '<div class="port-input" style="background:var(--bg2);font-weight:700">'+escapeHtml(m.vehicleNo)+'</div>'
      : '<input id="tpmVeh" class="port-input" list="tpmVehList" placeholder="Type to search…" autocomplete="off" oninput="this.value=String(this.value||\'\').toUpperCase().replace(/[^A-Z0-9]/g,\'\').slice(0,10)"><datalist id="tpmVehList">'+(meta.vehicles||[]).map(function(x){ return '<option value="'+escapeHtml(x)+'"></option>'; }).join('')+'</datalist>')+
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:0 10px">'+
      fld('Loading port <span style="color:var(--red)">★</span>','<select id="tpmPort" class="port-input">'+tpManualOptions(meta.ports,m&&m.port)+'</select>')+
      fld('Reached loading at','<input id="tpmReached" type="datetime-local" class="port-input" value="'+v('reachedAt')+'">')+
      fld('Product','<select id="tpmProduct" class="port-input">'+tpManualOptions(PORT_PRODUCTS,m&&m.productType)+'</select>')+
      fld('Capacity','<select id="tpmCap" class="port-input">'+tpManualOptions(PORT_CAPS,m&&m.vehicleCapacity)+'</select>')+
      fld('Driver phone','<input id="tpmDriver" type="tel" inputmode="numeric" maxlength="10" class="port-input" oninput="phoneInput(this)" placeholder="10-digit mobile" value="'+v('driverPhone')+'">')+
      fld('Transporter','<input id="tpmTrans" class="port-input" placeholder="e.g. CPIL" value="'+v('transporterName')+'">')+
    '</div>'+
    fld('Remark','<input id="tpmRemarks" class="port-input" maxlength="200" placeholder="Optional" value="'+v('remarks')+'">')+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button class="btn btn-primary" onclick="tpManualSave(\''+(m?jsAttr(m.id):'')+'\')">'+(m?'💾 Save changes':'🚚 Add &amp; send to the port')+'</button>'+
      (m?'<button class="btn" style="color:var(--red)" onclick="tpManualRemoveConfirm(\''+jsAttr(m.id)+'\')">🗑 Remove</button>':'')+
      '<button class="btn" onclick="tpModalClose()">Cancel</button></div>';
  portModal(m ? ('✎ Edit manual entry · '+escapeHtml(m.vehicleNo)) : '＋ Manual entry', html);
}
async function tpManualSave(id){
  var g=function(i){ var e=document.getElementById(i); return e ? String(e.value||'').trim() : ''; };
  var body={ port:g('tpmPort'), reachedAt:g('tpmReached'), productType:g('tpmProduct'), vehicleCapacity:g('tpmCap'), driverPhone:g('tpmDriver'), transporterName:g('tpmTrans'), remarks:g('tpmRemarks') };
  if(body.driverPhone && !isValidPhone(body.driverPhone)){ toast('Driver phone must be a 10-digit number (or leave it empty)','var(--red)'); return; }
  if(!id && !body.port){ toast('Select the loading port','var(--red)'); return; }
  var d;
  if(id){ body.id=id; d=await api('/api/trip/manual/update','POST',body); }
  else {
    var veh=g('tpmVeh').toUpperCase().replace(/[^A-Z0-9]/g,'');
    if(!veh){ toast('Select the vehicle','var(--red)'); return; }
    var list=(tpManualMeta && tpManualMeta.vehicles) || [];
    if(list.length && list.indexOf(veh)<0){ toast(veh+' is not in the vehicle master — pick a vehicle from the list','var(--red)'); return; }
    body.vehicleNo=veh; d=await api('/api/trip/manual','POST',body);
  }
  if(!(d && d.success)){ toast((d&&d.error)||'Could not save the manual entry','var(--red)'); return; }
  toast(id ? '✓ Manual entry updated' : ('✓ '+body.vehicleNo+' sent to the port — waiting for allocation'),'var(--green)');
  tpModalClose();
  await tpLoadPortFeed();
  if(!id && d.portId && tpSelectPortRow(d.portId)) return;
  tpReapply();
}
/* Select a port record in the picker by its id (after a manual entry was sent into the port flow). */
function tpSelectPortRow(portId){
  var nv=tpPortVehicles.find(function(x){ return String(x._id)===String(portId); }); if(!nv) return false;
  var s=document.getElementById('tpPortSearch'); if(s) s.value=nv.vehicleNo; tpPickSelText=nv.vehicleNo; tpSetVeh(nv.vehicleNo); tpPortApplyRow(nv); return true;
}
async function tpManualSend(id){
  var d=await api('/api/trip/manual/send','POST',{id:id});
  if(!(d && d.success)){ toast((d&&d.error)||'Could not send it to the port','var(--red)'); return; }
  toast('✓ Sent to the port — waiting for allocation','var(--green)');
  await tpLoadPortFeed();
  if(d.portId && tpSelectPortRow(d.portId)) return;
  tpReapply();
}
function tpManualRemoveConfirm(id, vehNo, inPort){
  var m=tpManualList.find(function(x){ return String(x.id)===String(id); }) || {};
  var no=m.vehicleNo||vehNo||'this vehicle';
  var msg=inPort ? ('Take <b>'+escapeHtml(no)+'</b> back from the port? It is removed from the port\'s Allocation list. This works only until the port allocates it — do it only if it was added by mistake.')
                 : ('Remove the manual entry for <b>'+escapeHtml(no)+'</b>? Do this only if it was added by mistake.');
  portModal(inPort?'🗑 Take back from the port':'🗑 Remove manual entry','<div style="font-size:13px;color:var(--text2);line-height:1.6">'+msg+'</div>'+
    '<div style="display:flex;gap:8px;margin-top:14px"><button class="btn" style="background:var(--red);color:#fff" onclick="tpManualRemove(\''+jsAttr(id)+'\')">🗑 Remove</button><button class="btn" onclick="tpModalClose()">Cancel</button></div>');
}
async function tpManualRemove(id){
  var d=await api('/api/trip/manual/remove','POST',{id:id});
  if(!(d && d.success)){ toast((d&&d.error)||'Could not remove','var(--red)'); return; }
  toast(d.removedFromPort ? '✓ Taken back from the port' : '✓ Manual entry removed'); tpModalClose(); await tpLoadPortFeed(); tpReapply();
}
function tpManualApply(m){
  tpCurSel={ kind:'m', m:m };
  var dv=document.getElementById('tpDvVeh'); if(dv) dv.value=m.vehicleNo;
  var g=document.getElementById('tpGross'); if(g) g.value='';
  var ta=document.getElementById('tpTare'); if(ta) ta.value='';
  tpSetNet('', false);
  var et=document.getElementById('tpEmptyTo'); if(et) et.value='';
  var st=document.getElementById('tpStart'); if(st) st.value=m.port ? tpMatchLoc(tpStripLoc(m.port)) : '';
  tpSetStops([]); var en=document.getElementById('tpEnd'); if(en) en.value='';
  if(typeof tpRecalcCost==='function') tpRecalcCost();
  tpManualRenderBand(m);
  if(typeof tpRenderBillTab==='function') tpRenderBillTab();
  tpRefreshUnloadIfOpen();
}
function tpStep(label,isDone,isActive,timeTxt,colDone){
  var col=isDone?(colDone||'#0a7d4f'):(isActive?'#b45309':'#cbd5e1');
  var dot='<div style="width:22px;height:22px;border-radius:50%;background:'+(isDone?col:'#fff')+';border:3px solid '+col+';display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:700">'+(isDone?'✓':(isActive?'•':''))+'</div>';
  return '<div style="display:flex;flex-direction:column;align-items:center;flex:0 0 auto;width:82px">'+dot+'<div style="font-size:10px;font-weight:700;margin-top:5px;text-align:center;line-height:1.2;color:'+((isDone||isActive)?'var(--text1)':'var(--text3)')+'">'+escapeHtml(label)+'</div><div style="font-size:9px;color:var(--text3);margin-top:1px">'+escapeHtml(timeTxt||'')+'</div></div>';
}
function tpStepLine(done,col){ return '<div style="flex:1 1 16px;min-width:14px;height:3px;background:'+(done?(col||'#0a7d4f'):'#e2e8f0')+';margin-top:10px;border-radius:2px"></div>'; }
function tpManualRenderBand(m){
  var band=document.getElementById('tpPortBand'); if(!band) return;
  var parts=[tpStep('🚚 Manual entry',true,false,m.reachedAt?portManualFmt(m.reachedAt):tpPortTime(m.createdAt),'#0369a1')];
  ['Allocation','Billing','Trip End'].forEach(function(l,i){ parts.push(tpStepLine(false)); parts.push(tpStep(l,false,i===0,'')); });
  function chip(lbl,val){ return val ? '<span style="font-size:11px;color:var(--text2)"><b style="color:var(--text3);font-weight:700">'+lbl+':</b> '+escapeHtml(val)+'</span>' : ''; }
  var info=chip('Added by',(m.byName||'—')+' · '+tpPortTime(m.createdAt))+chip('Reached loading',m.reachedAt?portManualFmt(m.reachedAt):'')+chip('Loading port',m.port)+chip('Product',m.productType)+
    chip('Capacity',m.vehicleCapacity?fmtCap(m.vehicleCapacity):'')+chip('Driver',m.driverPhone)+chip('Transporter',m.transporterName)+chip('Remark',m.remarks)+chip('Last edited',m.updatedByName?(m.updatedByName+' · '+tpPortTime(m.updatedAt)):'');
  band.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:4px">'+
      '<div style="font-family:\'Poppins\',sans-serif;font-weight:800;font-size:14px">🚚 '+escapeHtml(m.vehicleNo)+' <span style="font-size:11px;font-weight:600;color:#0369a1">· older manual entry — not in the port system yet</span></div>'+
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-primary" style="font-size:11px;padding:5px 10px" onclick="tpManualSend(\''+jsAttr(m.id)+'\')">🚚 Send to the port →</button><button class="btn" style="font-size:11px;padding:5px 10px" onclick="tpManualOpen(\''+jsAttr(m.id)+'\')">✎ Edit details</button><button class="btn" style="font-size:11px;padding:5px 10px;color:var(--red)" onclick="tpManualRemoveConfirm(\''+jsAttr(m.id)+'\')">🗑 Remove</button></div></div>'+
    '<div data-tpflow="h" style="display:flex;align-items:flex-start;overflow-x:auto;padding:6px 2px 2px">'+parts.join('')+'</div>'+
    '<div style="display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:10px;padding-top:10px;border-top:1px dashed var(--border)">'+info+'</div>'+
    '<div style="margin-top:10px;font-size:11px;color:var(--text3)">Added before 26 Oct, when manual entries waited for the Gate. <b>Send to the port</b> puts it on the port\'s Allocation list (the loading port is needed).</div>';
  band.style.display='block';
  setTimeout(function(){ try{ if(window.tpMap && window.google && google.maps) google.maps.event.trigger(tpMap,'resize'); }catch(e){} }, 60);
}

/* ===== "Wrong vehicle number" report (22 Oct): the transport team cannot change a port entry; it reports the wrong
   number (with the right one, if known) and the port team corrects it. ===== */
function tpFlagOpen(id){
  var v=tpPortVehicles.find(function(x){ return String(x._id)===String(id); });
  if(!v){ toast('Vehicle not found','var(--red)'); return; }
  var fl=(v.flag && v.flag.status==='open') ? v.flag : null;
  var html='<div style="font-size:12.5px;color:var(--text2);line-height:1.6;margin-bottom:10px">The port entered <b>'+escapeHtml(v.vehicleNo)+'</b>'+(v.port?(' at '+escapeHtml(v.port)):'')+(v.tokenNo?(' (TK'+v.tokenNo+')'):'')+'. If this number is wrong, report it here and the port team will correct it. You cannot change it yourself.</div>'+
    (fl?'<div style="font-size:11.5px;background:#fee2e2;color:#b91c1c;border-radius:8px;padding:7px 10px;margin-bottom:10px">Already reported by '+escapeHtml(fl.byName||'—')+' on '+tpPortTime(fl.createdAt)+'. Sending again updates that report.</div>':'')+
    '<label class="pa-inl-lbl">Correct vehicle number (if you know it)</label><input id="tpFlagNo" class="port-input" maxlength="10" placeholder="e.g. MH49AZ9222" autocomplete="off" oninput="this.value=String(this.value||\'\').toUpperCase().replace(/[^A-Z0-9]/g,\'\').slice(0,10)" value="'+escapeHtml(fl?fl.suggestedNo:'')+'" style="margin-bottom:10px">'+
    '<label class="pa-inl-lbl">Remark</label><input id="tpFlagRemark" class="port-input" maxlength="200" placeholder="e.g. RC shows a different number" value="'+escapeHtml(fl?fl.remark:'')+'" style="margin-bottom:14px">'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" onclick="tpFlagSend(\''+jsAttr(v._id)+'\')">⚠ Send to the port team</button><button class="btn" onclick="tpModalClose()">Cancel</button></div>';
  portModal('⚠ Wrong vehicle number', html);
}
async function tpFlagSend(id){
  var noEl=document.getElementById('tpFlagNo'), rmEl=document.getElementById('tpFlagRemark');
  var no=String(noEl?noEl.value:'').toUpperCase().replace(/[^A-Z0-9]/g,''), rm=String(rmEl?rmEl.value:'').trim();
  if(no && !isValidVehicleNo(no)){ toast('The correct number must be like MH49AZ9222 or HR55Q2234 — or leave it empty','var(--red)'); return; }
  var d=await api('/api/trip/flag','POST',{ id:id, suggestedNo:no, remark:rm });
  if(!(d && d.success)){ toast((d&&d.error)||'Could not send the report','var(--red)'); return; }
  toast(d.updated ? '✓ Report updated' : '✓ Reported to the port team'); tpModalClose();
  await tpLoadPortFeed(); tpReapply();
}

/* ===== 26 Oct: for the transport team the trip ends at UNLOADING. Record when it unloaded, the final destination
   (where the empty tanker went next — transport decides) and the Empty KM from the customer to there. ===== */
var tpRunTrips=null, tpRunAt=0;
async function tpLoadRunTrips(force){
  if(!force && tpRunTrips && Date.now()-tpRunAt<30000) return tpRunTrips;
  var d=null; try{ d=await api('/api/trips?status=running'); }catch(e){ d=null; }
  tpRunTrips=(d&&d.success)?(d.trips||[]):[]; tpRunAt=Date.now(); return tpRunTrips;
}
function tpVehKey(s){ return String(s==null?'':s).toUpperCase().replace(/[^A-Z0-9]/g,''); }
function tpTripFor(vehNo){ var k=tpVehKey(vehNo); return (tpRunTrips||[]).find(function(t){ return tpVehKey(t.vehicleNo)===k; })||null; }
function tpKmTxt(v){ var n=parseFloat(v); return isFinite(n)&&n>0 ? n.toFixed(1)+' km' : '—'; }
async function tpRenderUnloadTab(){
  var host=document.getElementById('tpUnloadPanel'); if(!host) return;
  var veh=((document.getElementById('tpVehicle')||{}).value||'').trim();
  var box=function(h){ return '<div style="padding:18px;text-align:center;color:var(--text3);font-size:12px;line-height:1.7">'+h+'</div>'; };
  if(!veh){ host.innerHTML=box('🏭 <b style="color:var(--text1)">Unloading / Plant</b><br>Pick a vehicle with a running trip to record its unloading and the final destination.'); return; }
  await tpLoadRunTrips(true);
  var t=tpTripFor(veh);
  if(!t){ host.innerHTML=box('No running trip for <b style="color:var(--text1)">'+escapeHtml(veh)+'</b>. Create the trip first (Trip Planning tab). When the tanker unloads, record it here.'); return; }
  var stops=(t.stops&&t.stops.length)?(' → '+t.stops.map(escapeHtml).join(' → ')):'';
  host.innerHTML='<div style="padding:12px 14px;border:1px solid var(--border);border-radius:12px;background:var(--bg2)" data-tpunload="1">'+
    '<div style="font-weight:800;font-family:\'Poppins\',sans-serif;margin-bottom:4px">🚚 '+escapeHtml(t.vehicleNo)+' <span style="font-size:11px;font-weight:600;color:var(--green)">· running</span></div>'+
    '<div style="font-size:12px;color:var(--text2);margin-bottom:8px">'+escapeHtml(t.start||'—')+stops+' → <b>'+escapeHtml(t.end||'—')+'</b>'+(t.emptyReturn?(' ⇢ '+escapeHtml(t.emptyReturn)+' <span style="color:var(--text3)">(planned empty return)</span>'):'')+'</div>'+
    '<div style="display:flex;gap:14px;flex-wrap:wrap;font-size:11.5px;margin-bottom:10px"><span>Net: <b class="mono">'+escapeHtml(t.netWeight||'—')+'</b></span><span>Load: <b class="mono">'+tpKmTxt(t.loadKm)+'</b></span><span>Empty (planned): <b class="mono">'+tpKmTxt(t.emptyKmPlanned)+'</b></span>'+(t.driverName?('<span>Driver: <b>'+escapeHtml(t.driverName)+'</b></span>'):'')+'</div>'+
    '<button class="btn btn-primary" onclick="tpUnloadOpen(\''+jsAttr(t._id)+'\')">🏁 Record unloading &amp; end trip</button></div>';
}
async function tpUnloadOpen(id){
  var list=await tpLoadRunTrips(true);
  var t=list.find(function(x){ return String(x._id)===String(id); });
  if(!t){ toast('This trip is no longer running','var(--amber)'); return; }
  if(!tpLocations.length){ try{ await tpLoadLocations(); }catch(e){} }
  var fld=function(label,inner){ return '<div style="margin-bottom:10px"><label class="pa-inl-lbl">'+label+'</label>'+inner+'</div>'; };
  var html='<div style="font-size:12px;color:var(--text2);background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:8px 11px;margin-bottom:12px;line-height:1.5">For the transport team the trip ends at unloading at <b>'+escapeHtml(t.end||'the customer')+'</b>. Add where the empty tanker went next — the KM from the customer to there is the <b>Empty KM</b>.</div>'+
    fld('Unloaded at','<input id="tuAt" type="datetime-local" class="port-input" value="'+portNowLocalInput()+'">')+
    fld('Final destination <span style="color:var(--red)">★</span>','<input id="tuDest" class="port-input" list="tpLocList" placeholder="Search location…" value="'+escapeHtml(t.emptyReturn||'')+'">')+
    fld('Empty KM <span style="color:var(--red)">★</span>','<div style="display:flex;gap:6px"><input id="tuKm" class="port-input" type="number" min="0" step="any" value="'+escapeHtml(t.emptyKmPlanned||'')+'" style="flex:1;min-width:0"><button type="button" class="btn" onclick="tpUnloadCalc(\''+jsAttr(t._id)+'\')">Calculate</button></div><div id="tuKmNote" style="font-size:10.5px;color:var(--text3);margin-top:4px"></div>')+
    fld('Remark','<input id="tuRemark" class="port-input" maxlength="200" placeholder="Optional">')+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button class="btn btn-primary" onclick="tpUnloadSave(\''+jsAttr(t._id)+'\')">🏁 Save &amp; end trip</button><button class="btn" onclick="tpModalClose()">Cancel</button></div>';
  portModal('🏁 Unloading · '+escapeHtml(t.vehicleNo), html);
}
/* KM between two saved places: Google road distance when the map service is ready, else straight-line × 1.3. */
function tpLegKm(fromLabel, toLabel){
  var a=tpResolve(fromLabel), b=tpResolve(toLabel);
  if(!a||!b) return Promise.resolve(null);
  var est={ km:Math.round(tpHaversine(a,b)*1.3*10)/10, road:false };
  if(!(tpDir && window.google && google.maps)) return Promise.resolve(est);
  return new Promise(function(res){
    try{ tpDir.route({ origin:{lat:a.lat,lng:a.lng}, destination:{lat:b.lat,lng:b.lng}, travelMode:google.maps.TravelMode.DRIVING }, function(r,status){
      if(status==='OK' && r && r.routes && r.routes[0]){ var d=0; r.routes[0].legs.forEach(function(l){ d+=l.distance.value; }); res({ km:Math.round(d/100)/10, road:true }); }
      else res(est); }); }catch(e){ res(est); }
  });
}
async function tpUnloadCalc(id){
  var t=(tpRunTrips||[]).find(function(x){ return String(x._id)===String(id); }); if(!t) return;
  var to=((document.getElementById('tuDest')||{}).value||'').trim(), note=document.getElementById('tuKmNote');
  var r=await tpLegKm(t.end, to);
  if(!r){ if(note) note.innerHTML='<span style="color:var(--amber)">Pick both places from the list to calculate, or type the KM.</span>'; return; }
  var k=document.getElementById('tuKm'); if(k) k.value=r.km;
  if(note) note.textContent=(r.road?'Road distance':'Estimate (straight line × 1.3)')+' from '+(t.end||'the customer')+'.';
}
async function tpUnloadSave(id){
  var g=function(i){ var e=document.getElementById(i); return e?String(e.value||'').trim():''; };
  var body={ id:id, unloadedAt:g('tuAt'), finalDestination:g('tuDest'), emptyKm:g('tuKm'), unloadRemark:g('tuRemark') };
  if(!body.finalDestination){ toast('Add the final destination','var(--red)'); return; }
  if(body.emptyKm===''){ toast('Enter or calculate the Empty KM','var(--red)'); return; }
  var d=await api('/api/trips/end','POST',body);
  if(!(d&&d.success)){ toast((d&&d.error)||'Could not end the trip','var(--red)'); return; }
  toast('✓ Unloading recorded — trip ended','var(--green)'); tpModalClose(); tpRunTrips=null;
  try{ updateRunningBadge(); }catch(e){}
  if(document.getElementById('rtRunning') && document.getElementById('panelRunningTrips') && document.getElementById('panelRunningTrips').classList.contains('active')) loadRunningTrips();
  if(document.getElementById('tpUnloadPanel')) tpRenderUnloadTab();
}
/* Match a port name (plant / depot / port) to a saved Trip-Planner location label so the route can resolve on the map;
   falls back to the raw name (still useful text — the planner user can map it). */
function tpMatchLoc(name){
  if(!name) return ''; var n=String(name).trim().toLowerCase();
  var keys=Object.keys(tpLocByLabel||{});
  for(var i=0;i<keys.length;i++){ if(keys[i].split(' · ')[0].trim().toLowerCase()===n) return keys[i]; }
  for(var j=0;j<keys.length;j++){ var base=keys[j].split(' · ')[0].trim().toLowerCase(); if(base&&(base.indexOf(n)>=0||n.indexOf(base)>=0)) return keys[j]; }
  return name;
}
function tpSetStops(vals){
  var host=document.getElementById('tpStops'); if(!host) return; host.innerHTML='';
  (vals||[]).forEach(function(val){ if(!val) return; tpAddStop(); var ins=host.querySelectorAll('.tp-stop'); if(ins.length) ins[ins.length-1].value=val; });
}
function tpPortApply(vehNo){
  var v=tpPortByVeh[tpVk(vehNo)];
  if(v){ tpPortApplyRow(v); return; }
  var m=tpManualByVeh[tpVk(vehNo)];
  if(m){ tpManualApply(m); return; }
  tpCurSel=null;
  if(tpNetLocked) tpSetNet('', false);   // a billed vehicle's net never carries over to another vehicle
  var band=document.getElementById('tpPortBand');
  if(band){ band.style.display='none'; band.innerHTML=''; }
}
function tpPortApplyRow(v){
  tpCurSel={ kind:'p', v:v };
  var dv=document.getElementById('tpDvVeh'); if(dv) dv.value=v.vehicleNo;
  var w=v.weighment||{};
  var g=document.getElementById('tpGross'); if(g) g.value=w.grossWeight||'';
  var ta=document.getElementById('tpTare'); if(ta) ta.value=w.tareWeight||'';
  // Net weight = the 1st bill's quantity (never changes); editable only while the vehicle has no bill yet.
  var b1net=(v.bill1 && v.bill1.net) ? v.bill1.net : '';
  tpSetNet(b1net, !!b1net);
  var et=document.getElementById('tpEmptyTo'); if(et) et.value='';
  // Route: Start = loading port; first leg = the allotment (depot, or a non-BA destination); final = customer (2nd bill) else the allotment.
  var loading=tpStripLoc(v.port||'');
  var firstLeg = v.depoName ? tpStripLoc(v.depoName) : ((v.destinationType && v.destinationType!=='ba' && v.destinationName) ? tpStripLoc(v.destinationName) : '');
  var customer = v.customerName||'';
  var st=document.getElementById('tpStart'); if(st) st.value=tpMatchLoc(loading);
  var en=document.getElementById('tpEnd');
  if(customer){ tpSetStops(firstLeg?[tpMatchLoc(firstLeg)]:[]); if(en) en.value=tpMatchLoc(customer); }
  else { tpSetStops([]); if(en) en.value=tpMatchLoc(firstLeg); }
  if(typeof tpRecalcCost==='function') tpRecalcCost();
  tpPortRenderBand(v);
  if(typeof tpRenderBillTab==='function') tpRenderBillTab();
  tpRefreshUnloadIfOpen();
  tpAutoPlot();
}
function tpRefreshUnloadIfOpen(){ var u=document.getElementById('tpTab_unload'); if(u && u.style.display!=='none') tpRenderUnloadTab(); }
/* When a port vehicle is picked, draw its journey on the map automatically — start → depot/1st-bill → customer —
   but only when every point resolves to a known map location, so selecting a vehicle never pops an error toast. */
function tpAutoPlot(){
  try{
    var s=document.getElementById('tpStart'), e=document.getElementById('tpEnd');
    if(!s||!e||!s.value||!e.value) return;
    if(!tpResolve(s.value) || !tpResolve(e.value)) return;
    var stopInputs=[].slice.call(document.querySelectorAll('.tp-stop'));
    for(var i=0;i<stopInputs.length;i++){ if(stopInputs[i].value.trim() && !tpResolve(stopInputs[i].value)) return; }
    var et=document.getElementById('tpEmptyTo'); if(et && et.value.trim() && !tpResolve(et.value)) return;
    tpCalculate();
  }catch(err){}
}
/* ===== Trip Planner sub-tabs: Trip Planning / Trip Expenses / Unloading-Plant / Billing. Purely a view switch — every
   field keeps its id and lives in the DOM in all tabs, so Calculate Route / Create Trip / cost totals work regardless of
   which tab is open. The Billing tab is read-only, showing the selected port vehicle's bills + documents. ===== */
function tpSetTab(t){
  ['plan','exp','unload','bill'].forEach(function(k){ var p=document.getElementById('tpTab_'+k); if(p) p.style.display=(k===t)?'':'none'; });
  document.querySelectorAll('.tp-subtab').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-tp')===t); });
  if(t==='bill') tpRenderBillTab();
  if(t==='unload') tpRenderUnloadTab();
}
function tpCurrentPortVeh(){
  var vi=document.getElementById('tpVehicle'), key=vi?tpVk(vi.value):'';
  if(tpCurSel && tpCurSel.kind==='p' && tpVk(tpCurSel.v.vehicleNo)===key) return tpCurSel.v;
  return key ? (tpPortByVeh[key]||null) : null;
}
function tpBillRow(label, b){
  if(!b) return '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border:1px solid var(--border);border-radius:9px;margin-bottom:8px;font-size:12px;color:var(--text3)"><span style="font-weight:700">'+label+'</span><span>— not billed yet —</span></div>';
  return '<div style="padding:10px 12px;border:1px solid var(--border);border-radius:9px;margin-bottom:8px;background:var(--bg2)"><div style="font-size:11px;font-weight:800;color:var(--text1);margin-bottom:3px">'+label+(b.kind?(' <span style="font-weight:600;color:var(--text3)">· '+escapeHtml(b.kind)+'</span>'):'')+'</div><div style="font-size:12px;color:var(--text2)">Qty <b>'+escapeHtml(b.net||'—')+'</b>'+(b.invoice?(' · Invoice '+escapeHtml(b.invoice)):'')+(b.at?(' · '+tpPortTime(b.at)):'')+'</div></div>';
}
function tpRenderBillTab(){
  var host=document.getElementById('tpBillPanel'); if(!host) return;
  var v=tpCurrentPortVeh();
  if(!v && tpCurSel && tpCurSel.kind==='m'){ host.innerHTML='<div style="padding:18px;text-align:center;color:var(--text3);font-size:12px">'+escapeHtml(tpCurSel.m.vehicleNo)+' is a manual entry — the port has not entered it yet, so there are no bills. They appear here once the port bills it.</div>'; return; }
  if(!v){ host.innerHTML='<div style="padding:18px;text-align:center;color:var(--text3);font-size:12px">Pick a port vehicle (above) to see its bills &amp; documents.</div>'; return; }
  var docs = (v.docIds&&v.docIds.length)
    ? v.docIds.map(function(id,i){ return '<span style="display:inline-flex;align-items:center;gap:4px;background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:4px 8px;font-size:11px;margin:0 6px 6px 0">🧾 Bill doc '+(i+1)+' <button class="btn" style="font-size:10px;padding:3px 7px" onclick="tpPortDocOpen(\''+id+'\')">View</button><button class="btn" style="font-size:10px;padding:3px 7px" onclick="tpPortDocDownload(\''+id+'\',\''+jsAttr(v.vehicleNo+'_bill'+(i+1))+'\')">⬇</button></span>'; }).join('')
    : '<span style="font-size:11px;color:var(--text3)">No documents uploaded against the bills yet.</span>';
  host.innerHTML='<div style="font-size:11px;color:var(--text3);margin-bottom:10px">Billing for <b style="color:var(--text1)">'+escapeHtml(v.vehicleNo)+'</b> — read-only from the Port. The port team manages these; the transport team can view &amp; download.</div>'+
    tpBillRow('1st bill · Dispatch / Depo', v.bill1)+
    tpBillRow('2nd bill · Customer', v.bill2)+
    '<div style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;margin:14px 0 7px">Bill documents</div><div style="display:flex;flex-wrap:wrap">'+docs+'</div>';
}
/* Transport-team boxes under the port flow: who added it manually + the cross-check (differences highlighted), and
   the state of a "wrong vehicle number" report. */
function tpBandTransport(v){
  var h='';
  var mm=v.manual;
  if(mm){
    var d=mm.diffs||[];
    var filled=['port','productType','vehicleCapacity','driverPhone','transporterName'].some(function(k){ return !!mm[k]; });
    var takeBack = (v.source==='transport' && mm.untouched) ? ' <button type="button" class="btn" style="font-size:10.5px;padding:3px 8px;color:var(--red);margin-left:6px" onclick="tpManualRemoveConfirm(\''+jsAttr(mm.id)+'\',\''+jsAttr(v.vehicleNo)+'\',true)" title="Only until the port allocates it">🗑 Take back</button>' : '';
    h+='<div style="margin-top:10px;padding:9px 11px;border-radius:9px;background:#f0f9ff;border:1px solid #bae6fd;font-size:11.5px;color:#075985;line-height:1.5">🚚 Added manually by <b>'+escapeHtml(mm.byName||'—')+'</b> on '+tpPortTime(mm.createdAt)+
      (mm.reachedAt?(' · reached loading '+escapeHtml(portManualFmt(mm.reachedAt))):'')+
      (v.source==='transport' ? ' — sent straight to the port\'s Allocation stage.' : (' — before the port entered it'+((v.ts&&v.ts.registeredAt)?(' (port entry '+tpPortTime(v.ts.registeredAt)+')'):'')+'.'))+takeBack+'</div>';
    var cor=mm.corrected||[], lc=mm.lastCorrection||null;
    if(v.source==='transport'){
      // The port owns this record now: its Correct entry changes are shown as corrections (the port's data is used).
      if(cor.length){
        var fv=function(x,val){ return x.field==='reachedAt' ? portManualFmt(val) : val; };
        h+='<div data-tpcorr="1" style="margin-top:8px;padding:9px 11px;border-radius:9px;background:#f5f3ff;border:1px solid #ddd6fe">'+
          '<div style="font-size:11.5px;font-weight:800;color:#5b21b6;margin-bottom:6px">✎ Corrected by the port'+((lc&&lc.by)?(' — '+escapeHtml(lc.by)+(lc.at?(', '+tpPortTime(lc.at)):'')):'')+'</div>'+
          '<table style="width:100%;font-size:11.5px;border-collapse:collapse"><tr style="color:var(--text3);text-align:left"><th style="padding:3px 6px">Detail</th><th style="padding:3px 6px">Transport entered</th><th style="padding:3px 6px">Port now</th></tr>'+
          cor.map(function(x){ return '<tr><td style="padding:3px 6px;font-weight:700">'+escapeHtml(x.label)+'</td><td style="padding:3px 6px;color:var(--text3);text-decoration:line-through">'+escapeHtml(fv(x,x.transport))+'</td><td style="padding:3px 6px;font-weight:700;color:#5b21b6">'+escapeHtml(fv(x,x.port))+'</td></tr>'; }).join('')+
          '</table><div style="font-size:10.5px;color:var(--text3);margin-top:4px">The port\'s corrected details are used from now on.</div></div>';
      }
    } else if(d.length){
      h+='<div data-tpdiff="1" style="margin-top:8px;padding:9px 11px;border-radius:9px;background:#fffbeb;border:1px solid #fcd34d">'+
        '<div style="font-size:11.5px;font-weight:800;color:#92400e;margin-bottom:6px">⚠ Check — the port\'s entry differs from the transport\'s</div>'+
        '<table style="width:100%;font-size:11.5px;border-collapse:collapse"><tr style="color:var(--text3);text-align:left"><th style="padding:3px 6px">Detail</th><th style="padding:3px 6px">Transport said</th><th style="padding:3px 6px">Port entered</th></tr>'+
        d.map(function(x){ return '<tr><td style="padding:3px 6px;font-weight:700">'+escapeHtml(x.label)+'</td><td style="padding:3px 6px;color:#92400e;font-weight:700">'+escapeHtml(x.transport)+'</td><td style="padding:3px 6px">'+escapeHtml(x.port)+'</td></tr>'; }).join('')+
        '</table></div>';
    } else if(filled){
      h+='<div style="margin-top:8px;font-size:11px;color:#166534">✓ The port\'s entry matches the details the transport team filled in.</div>';
    }
  }
  var f=v.flag;
  if(f && f.status==='open'){
    h+='<div data-tpflag="open" style="margin-top:8px;padding:9px 11px;border-radius:9px;background:#fef2f2;border:1px solid #fecaca;font-size:11.5px;color:#b91c1c;line-height:1.5">⚠ Wrong vehicle number reported by <b>'+escapeHtml(f.byName||'—')+'</b> on '+tpPortTime(f.createdAt)+
      (f.suggestedNo?(' — correct number: <b>'+escapeHtml(f.suggestedNo)+'</b>'):'')+(f.remark?(' · '+escapeHtml(f.remark)):'')+'. Waiting for the port team to correct it.</div>';
  } else if(f && f.status==='fixed'){
    h+='<div data-tpflag="fixed" style="margin-top:8px;padding:9px 11px;border-radius:9px;background:#f0fdf4;border:1px solid #bbf7d0;font-size:11.5px;color:#166534">✓ Vehicle number corrected by <b>'+escapeHtml(f.fixedByName||'the port team')+'</b> on '+tpPortTime(f.fixedAt)+': '+escapeHtml(f.vehicleNoAtFlag||'')+' → <b>'+escapeHtml(f.newNo||v.vehicleNo)+'</b>.</div>';
  } else if(f && f.status==='dismissed'){
    h+='<div data-tpflag="dismissed" style="margin-top:8px;padding:9px 11px;border-radius:9px;background:var(--bg2);border:1px solid var(--border);font-size:11.5px;color:var(--text2)">The port team kept this number (<b>'+escapeHtml(f.dismissedByName||'—')+'</b>, '+tpPortTime(f.dismissedAt)+'): '+escapeHtml(f.dismissRemark||'')+'</div>';
  }
  return h;
}
function tpPortRenderBand(v){
  var band=document.getElementById('tpPortBand'); if(!band) return;
  var ts=v.ts||{};
  // A vehicle the transport team added (26 Oct) skips Gate / Pre-Gate / Loading and starts at Allocation.
  var stages = (v.source==='transport') ? [
    {l:'🚚 Transport entry', done:true, t:ts.registeredAt},
    {l:'Allocation', done:(!!ts.allocatedAt||v.status==='allocated'), t:ts.allocatedAt},
    {l:'Billing', done:(v.billStatus==='billed'||!!v.bill1), t:ts.billedAt}
  ] : [
    {l:'Gate', done:!!ts.registeredAt, t:ts.registeredAt},
    {l:'Pre-Gate', done:!!ts.arrivedAt, t:ts.arrivedAt},
    {l:'Loading', done:!!ts.loadingInAt, t:ts.loadingInAt},
    {l:'Allocation', done:(!!ts.allocatedAt||v.status==='allocated'), t:ts.allocatedAt},
    {l:'Billing', done:(v.billStatus==='billed'||!!v.bill1), t:ts.billedAt}
  ];
  if(v.depoName){ stages.push({l:'Depot'+(v.depoName?(' · '+tpStripLoc(v.depoName)):''), done:!!ts.depoOutSystemAt, active:(!!ts.depoInSystemAt&&!ts.depoOutSystemAt), t:ts.depoInSystemAt||ts.depoOutSystemAt}); }
  stages.push({l:'Trip End', done:!!ts.endedAt, t:ts.endedAt});
  var lastDone=-1; stages.forEach(function(s,i){ if(s.done) lastDone=i; });
  var parts=[];
  stages.forEach(function(s,i){
    var isDone=s.done, isActive=s.active||(i===lastDone+1);
    var col=isDone?'#0a7d4f':(isActive?'#b45309':'#cbd5e1');
    var dot='<div style="width:22px;height:22px;border-radius:50%;background:'+(isDone?col:'#fff')+';border:3px solid '+col+';display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:700">'+(isDone?'✓':(isActive?'•':''))+'</div>';
    parts.push('<div style="display:flex;flex-direction:column;align-items:center;flex:0 0 auto;width:82px">'+dot+'<div style="font-size:10px;font-weight:700;margin-top:5px;text-align:center;line-height:1.2;color:'+((isDone||isActive)?'var(--text1)':'var(--text3)')+'">'+escapeHtml(s.l)+'</div><div style="font-size:9px;color:var(--text3);margin-top:1px">'+(s.t?tpPortTime(s.t):'')+'</div></div>');
    if(i<stages.length-1) parts.push('<div style="flex:1 1 16px;min-width:14px;height:3px;background:'+(isDone?'#0a7d4f':'#e2e8f0')+';margin-top:10px;border-radius:2px"></div>');
  });
  var stepper='<div data-tpflow="h" style="display:flex;align-items:flex-start;overflow-x:auto;padding:6px 2px 2px">'+parts.join('')+'</div>';
  function chip(lbl,val){ return val? '<span style="font-size:11px;color:var(--text2)"><b style="color:var(--text3);font-weight:700">'+lbl+':</b> '+escapeHtml(val)+'</span>' : ''; }
  var w=v.weighment||{};
  var wt=[w.grossWeight?('G '+w.grossWeight):'',w.tareWeight?('T '+w.tareWeight):'',w.netWeight?('N '+w.netWeight):''].filter(Boolean).join(' / ');
  var destTxt=v.destinationType?((PORTMETA[v.destinationType]?PORTMETA[v.destinationType].l:v.destinationType)+(v.destinationName?(' · '+tpStripLoc(v.destinationName)):'')):'';
  var info='<div style="display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:10px;padding-top:10px;border-top:1px dashed var(--border)">'+
    chip('Loading port',v.port)+chip('Weighbridge',wt)+chip('Destination',destTxt)+chip('BA',v.ba)+chip('Customer',v.customerName)+
    chip('Bill 1',v.bill1?((v.bill1.net||'')+(v.bill1.invoice?(' · inv '+v.bill1.invoice):'')):'')+
    chip('Bill 2',v.bill2?((v.bill2.net||'')+(v.bill2.invoice?(' · inv '+v.bill2.invoice):'')):'')+'</div>';
  var docs;
  if(v.docIds&&v.docIds.length){
    docs=v.docIds.map(function(id,i){ return '<span style="display:inline-flex;align-items:center;gap:4px;background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:4px 8px;font-size:11px">🧾 Bill doc '+(i+1)+' <button class="btn" style="font-size:10px;padding:3px 7px" onclick="tpPortDocOpen(\''+id+'\')">View</button><button class="btn" style="font-size:10px;padding:3px 7px" onclick="tpPortDocDownload(\''+id+'\',\''+jsAttr(v.vehicleNo+'_bill'+(i+1))+'\')">⬇</button></span>'; }).join(' ');
  } else { docs='<span style="font-size:11px;color:var(--text3)">No bill / weighbridge documents uploaded yet.</span>'; }
  band.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:4px">'+
      '<div style="font-family:\'Poppins\',sans-serif;font-weight:800;font-size:14px">🚚 '+escapeHtml(v.vehicleNo)+' <span style="font-size:11px;font-weight:600;color:var(--text3)">· live port flow</span></div>'+
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span style="font-size:10px;color:var(--text3)">read-only — reflects the port team\'s data</span>'+
        '<button type="button" class="tp-flagbtn" onclick="tpFlagOpen(\''+jsAttr(v._id)+'\')" title="The port registered a wrong vehicle number — report it">⚠ Report wrong vehicle number</button></div></div>'+
    stepper+info+tpBandTransport(v)+
    '<div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--border)"><div style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;margin-bottom:6px">🧾 Bill documents</div><div style="display:flex;flex-wrap:wrap;gap:6px">'+docs+'</div></div>';
  band.style.display='block';
  // the map shares the column — let Google re-measure now that the band takes part of the height
  setTimeout(function(){ try{ if(window.tpMap && window.google && google.maps) google.maps.event.trigger(tpMap,'resize'); }catch(e){} }, 60);
}
async function tpPortDocOpen(id){
  var d=await api('/api/trip/port-doc?id='+encodeURIComponent(id));
  if(!(d&&d.success&&d.data)){ toast('Could not load the document','var(--red)'); return; }
  var m=document.getElementById('tpDocModal');
  if(!m){ m=document.createElement('div'); m.id='tpDocModal'; m.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.82);display:none;align-items:center;justify-content:center;z-index:700;padding:20px'; m.addEventListener('click',function(){m.style.display='none';}); document.body.appendChild(m); }
  m.innerHTML='<img src="'+d.data+'" style="max-width:95%;max-height:95%;border-radius:8px;box-shadow:0 12px 44px rgba(0,0,0,.5)">';
  m.style.display='flex';
}
async function tpPortDocDownload(id,name){
  var d=await api('/api/trip/port-doc?id='+encodeURIComponent(id));
  if(!(d&&d.success&&d.data)){ toast('Could not download the document','var(--red)'); return; }
  var a=document.createElement('a'); a.href=d.data; a.download=(name||'bill-doc')+'.png'; document.body.appendChild(a); a.click(); setTimeout(function(){ try{a.remove();}catch(e){} },500);
}
function tpNum(id){ var el=document.getElementById(id); var n=el?parseFloat(el.value):0; return isFinite(n)?n:0; }
/* ===== 26 Oct: Net weight (mandatory; from the 1st bill, which never changes), added expenses, Load / Empty KM ===== */
var tpNetLocked=false, tpKmSplit={load:0,empty:0}, tpLoadLegCount=0;
function tpSetNet(val, fromBill){
  var n=document.getElementById('tpNet'); if(!n) return;
  var v=(val==null)?'':String(val).trim();
  n.value=v; n.dataset.src=fromBill&&v?'bill1':'';
  tpNetLocked=!!(fromBill && v); n.readOnly=tpNetLocked; n.style.background=tpNetLocked?'var(--bg)':'';
  var h=document.getElementById('tpNetHint');
  if(h) h.innerHTML = tpNetLocked
    ? '🔒 Net weight <b>'+escapeHtml(v)+'</b> comes from the <b>1st bill</b> and can\'t be changed here. Gross and Tare are optional.'
    : 'Net weight comes from the 1st bill. Not billed yet? Type it, or fill Gross and Tare (Gross − Tare = Net).';
}
function tpNetTyped(){ var n=document.getElementById('tpNet'); if(n && !tpNetLocked) n.dataset.src=n.value.trim()?'manual':''; }
function tpGrossTare(){
  if(tpNetLocked) return;
  var g=parseFloat((document.getElementById('tpGross')||{}).value), t=parseFloat((document.getElementById('tpTare')||{}).value), n=document.getElementById('tpNet');
  if(n && isFinite(g) && isFinite(t) && g>t){ n.value=String(Math.round((g-t)*1000)/1000); n.dataset.src='gross-tare'; }
}
function tpEmptyToPort(){ var s=document.getElementById('tpStart'), e=document.getElementById('tpEmptyTo'); if(s && e){ e.value=s.value; if(!s.value) toast('Set the start point first','var(--amber)'); } }
function tpAddExpense(name, amount, remark){
  var host=document.getElementById('tpExpRows'); if(!host) return;
  var row=document.createElement('div'); row.className='tp-exp-row';
  row.style.cssText='display:flex;gap:6px;margin-bottom:6px;align-items:center;flex-wrap:wrap';
  var st='padding:7px 9px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none;min-width:0';
  row.innerHTML='<input class="tp-exp-name" maxlength="60" placeholder="Expense name" style="flex:1 1 130px;'+st+'">'+
    '<input class="tp-exp-amt" type="number" min="0" step="any" placeholder="Amount ₹" oninput="tpRecalcCost()" style="flex:0 1 100px;'+st+'">'+
    '<input class="tp-exp-rem" maxlength="120" placeholder="Remark" style="flex:2 1 150px;'+st+'">'+
    '<button type="button" title="Remove" onclick="this.closest(\'.tp-exp-row\').remove();tpRecalcCost()" style="border:1px solid var(--border);background:var(--white);border-radius:6px;cursor:pointer;padding:4px 8px;font-size:11px;color:var(--red)">✕</button>';
  host.appendChild(row);
  if(name!=null) row.querySelector('.tp-exp-name').value=name;
  if(amount!=null) row.querySelector('.tp-exp-amt').value=amount;
  if(remark!=null) row.querySelector('.tp-exp-rem').value=remark;
  if(name==null) { try{ row.querySelector('.tp-exp-name').focus(); }catch(e){} }
  tpRecalcCost();
}
function tpExpenseRows(){
  return [].slice.call(document.querySelectorAll('#tpExpRows .tp-exp-row')).map(function(r){
    var a=parseFloat(r.querySelector('.tp-exp-amt').value);
    return { name:r.querySelector('.tp-exp-name').value.trim(), amount:isFinite(a)?a:0, remark:r.querySelector('.tp-exp-rem').value.trim() };
  }).filter(function(e){ return e.name || e.amount>0 || e.remark; });
}
function tpRecalcCost(){
  var total=tpNum('tpDieselAmt');
  document.querySelectorAll('.tp-other').forEach(function(i){ var n=parseFloat(i.value); if(isFinite(n)) total+=n; });
  document.querySelectorAll('#tpExpRows .tp-exp-amt').forEach(function(i){ var n=parseFloat(i.value); if(isFinite(n) && n>0) total+=n; });
  var el=document.getElementById('tpTotalCost'); if(el) el.textContent='₹'+Math.round(total).toLocaleString('en-IN');
  return total;
}
async function tpCreateTrip(){
  var veh=document.getElementById('tpVehicle').value.trim();
  var start=document.getElementById('tpStart').value.trim(), end=document.getElementById('tpEnd').value.trim();
  if(!veh){ toast('Select a vehicle first','var(--red)'); return; }
  var net=tpNum('tpNet');
  if(!(net>0)){ toast('Enter the Net weight — it comes from the 1st bill','var(--red)'); try{ tpSetTab('plan'); document.getElementById('tpNet').focus(); }catch(e){} return; }
  if(!start||!end){ toast('Set a start and destination','var(--red)'); return; }
  var stops=[]; document.querySelectorAll('.tp-stop').forEach(function(i){ if(i.value.trim()) stops.push(i.value.trim()); });
  var others=[]; document.querySelectorAll('.tp-other').forEach(function(i){ var f=i.closest('.field'); var lbl=f?f.querySelector('label').textContent:''; var v=parseFloat(i.value); if(isFinite(v)&&v) others.push({label:lbl,amount:v}); });
  var expenses=tpExpenseRows();
  if(expenses.some(function(e){ return !e.name; })){ toast('Enter the name of each added expense','var(--red)'); tpSetTab('exp'); return; }
  var total=tpRecalcCost();
  var base=tpNum('tpBaseKm')||tpNum('tpKm');
  var approved=tpNum('tpApprovedKm')||base;
  var extra=Math.max(0,approved-base);
  var apprId=extra>20?((document.getElementById('tpApprover')||{}).value||''):'';
  if(extra>20 && !apprId){ toast('Pick a '+(extra>50?'HOD':'Manager')+' to request KM approval','var(--red)'); return; }
  var netEl=document.getElementById('tpNet'), emptyTo=((document.getElementById('tpEmptyTo')||{}).value||'').trim();
  var body={ date:document.getElementById('tpDate').value, vehicleNo:veh, netWeight:net, netSource:tpNetLocked?'bill1':((netEl&&netEl.dataset.src)||'manual'),
    grossWeight:tpNum('tpGross'), tareWeight:tpNum('tpTare'),
    start:start, stops:stops, end:end, emptyReturn:emptyTo, totalKm:tpNum('tpKm'), loadKm:tpKmSplit.load||0, emptyKm:emptyTo?(tpKmSplit.empty||0):0,
    baseKm:base, approvedKm:approved, kmApproverId:apprId,
    diesel:{ avgType:document.getElementById('tpAvgType').value, avg:tpNum('tpAvg'), rate:tpNum('tpRate'), amount:tpNum('tpDieselAmt') },
    others:others, expenses:expenses, totalCost:total };
  var d=await api('/api/trips','POST',body);
  if(d&&d.success){
    toast(d.kmStatus==='pending'?'Trip created — KM sent for approval':'Trip created — moved to Running Trips','var(--green)');
    updateRunningBadge(); showPanel('runningTrips');
  } else toast((d&&d.error)||'Could not create trip','var(--red)');
}
function tpResolve(val){ const p = tpLocByLabel[(val||'').trim()]; return p ? { lat:p.lat, lng:p.lng, name:p.name } : null; }

function tpAddStop(){
  const row=document.createElement('div');
  row.className='tp-stop-row';
  row.style.cssText='display:flex;gap:5px;align-items:center;margin-bottom:6px';
  row.innerHTML='<input list="tpLocList" class="tp-stop" placeholder="Stop…" style="flex:1;padding:7px 9px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none">'
    +'<button onclick="tpMoveStop(this,-1)" title="Move up" style="border:1px solid var(--border);background:var(--white);border-radius:6px;cursor:pointer;padding:4px 7px;font-size:11px">▲</button>'
    +'<button onclick="tpMoveStop(this,1)" title="Move down" style="border:1px solid var(--border);background:var(--white);border-radius:6px;cursor:pointer;padding:4px 7px;font-size:11px">▼</button>'
    +'<button onclick="this.closest(\'.tp-stop-row\').remove()" title="Remove" style="border:1px solid var(--border);background:var(--white);border-radius:6px;cursor:pointer;padding:4px 8px;font-size:11px;color:var(--red)">✕</button>';
  document.getElementById('tpStops').appendChild(row);
}
function tpMoveStop(btn,dir){
  const row=btn.closest('.tp-stop-row'); if(!row) return;
  if(dir<0 && row.previousElementSibling) row.parentNode.insertBefore(row, row.previousElementSibling);
  if(dir>0 && row.nextElementSibling) row.parentNode.insertBefore(row.nextElementSibling, row);
}

function tpHaversine(a,b){
  const R=6371, toR=d=>d*Math.PI/180;
  const dLat=toR(b.lat-a.lat), dLng=toR(b.lng-a.lng);
  const s=Math.sin(dLat/2)**2 + Math.cos(toR(a.lat))*Math.cos(toR(b.lat))*Math.sin(dLng/2)**2;
  return R*2*Math.atan2(Math.sqrt(s), Math.sqrt(1-s));
}
function tpFmtDur(sec){ const h=Math.floor(sec/3600), m=Math.round((sec%3600)/60); return (h?h+'h ':'')+m+'m'; }

var tpLastResult=null, tpRouteIdx=0, tpCurrentPoints=[], tpApplying=false;
async function tpCalculate(){
  const start=tpResolve(document.getElementById('tpStart').value);
  const end=tpResolve(document.getElementById('tpEnd').value);
  if(!start){ toast('Pick a start point from the list','var(--red)'); return; }
  if(!end){ toast('Pick a destination from the list','var(--red)'); return; }
  const stopInputs=[...document.querySelectorAll('.tp-stop')];
  const stops=[]; for(const i of stopInputs){ if(!i.value.trim()) continue; const r=tpResolve(i.value); if(!r){ toast('Pick each stop from the list: "'+i.value+'"','var(--red)'); return; } stops.push(r); }
  // Empty return (26 Oct): the leg after the customer, to the place transport chooses, is counted as Empty KM.
  const emptyVal=((document.getElementById('tpEmptyTo')||{}).value||'').trim();
  const emptyTo=emptyVal?tpResolve(emptyVal):null;
  if(emptyVal && !emptyTo){ toast('Pick the empty-return place from the list','var(--red)'); return; }
  const points=emptyTo?[start,...stops,end,emptyTo]:[start,...stops,end];
  tpCurrentPoints=points; tpLoadLegCount=stops.length+1;
  document.getElementById('tpSummary').innerHTML='<div style="font-size:11px;color:var(--text3)">Calculating…</div>';
  document.getElementById('tpLegs').innerHTML='';
  if(!tpDir){ tpShowFallback(points, 'Map/route service not ready.'); return; }
  const wps=emptyTo?stops.concat([end]):stops, last=emptyTo||end;
  tpDir.route({
    origin:{lat:start.lat,lng:start.lng}, destination:{lat:last.lat,lng:last.lng},
    waypoints: wps.map(s=>({ location:{lat:s.lat,lng:s.lng}, stopover:true })),
    travelMode: google.maps.TravelMode.DRIVING,
    provideRouteAlternatives: true
  }, (result, status) => {
    if(status==='OK' && result){
      tpClearFallback();
      tpLastResult=result;
      tpApplyRoute(0);
    } else if(status==='REQUEST_DENIED'){
      tpShowFallback(points, 'Google Directions isn\'t enabled yet — showing a straight-line estimate. Enable the Directions API to get real road distance.');
    } else if(status==='ZERO_RESULTS'){
      document.getElementById('tpSummary').innerHTML='<div style="font-size:11px;color:var(--red)">No drivable route between these points.</div>';
    } else {
      tpShowFallback(points, 'Route service error ('+status+') — showing a straight-line estimate.');
    }
  });
}

function tpRoutePickerHtml(){
  if(!tpLastResult || tpLastResult.routes.length<2) return '';
  var opts=tpLastResult.routes.map(function(r,i){
    var d=0,t=0; r.legs.forEach(function(l){ d+=l.distance.value; t+=l.duration.value; });
    var via=r.summary?(' · via '+escapeHtml(r.summary)):'';
    return '<button class="tp-route-opt'+(i===tpRouteIdx?' on':'')+'" onclick="tpApplyRoute('+i+')"><b>Route '+(i+1)+'</b> · '+(d/1000).toFixed(0)+' km · '+tpFmtDur(t)+via+'</button>';
  }).join('');
  return '<div style="font-size:10px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:var(--text3);margin-bottom:6px">Choose route — '+tpLastResult.routes.length+' options (pick the bypass for tankers)</div><div class="tp-routes">'+opts+'</div>';
}
/* Load KM = start → … → customer (the first tpLoadLegCount legs); Empty KM = customer → empty-return place. */
function tpSplitKm(legKms){
  var n=tpLoadLegCount||legKms.length, load=0, empty=0;
  legKms.forEach(function(k,i){ if(i<n) load+=k; else empty+=k; });
  tpKmSplit={ load:Math.round(load*10)/10, empty:Math.round(empty*10)/10 };
  return tpKmSplit;
}
function tpKmStats(total, split, extraHtml){
  return '<div style="display:flex;gap:10px;flex-wrap:wrap" data-tpkm="1">'
    +'<div class="stat" style="flex:1 1 90px;padding:12px"><div class="stat-val" style="font-size:22px;color:var(--primary)">'+split.load.toFixed(1)+'</div><div class="stat-label">Load km</div></div>'
    +'<div class="stat" style="flex:1 1 90px;padding:12px"><div class="stat-val" style="font-size:22px;color:var(--text2)">'+split.empty.toFixed(1)+'</div><div class="stat-label">Empty km</div></div>'
    +'<div class="stat" style="flex:1 1 90px;padding:12px"><div class="stat-val" style="font-size:22px;color:var(--text1)">'+total+'</div><div class="stat-label">Total km</div></div>'
    +(extraHtml||'')+'</div>';
}
function tpShowNumbers(route, showPicker){
  if(!route) return;
  var dist=0, dur=0; route.legs.forEach(function(l){ dist+=l.distance.value; dur+=l.duration.value; });
  var split=tpSplitKm(route.legs.map(function(l){ return l.distance.value/1000; }));
  try{ var _k=(dist/1000).toFixed(1); document.getElementById('tpKm').value=_k; tpSetBaseKm(_k); tpRecalcCost(); }catch(e){}
  document.getElementById('tpSummary').innerHTML =
    (showPicker?tpRoutePickerHtml():'') +
    '<div style="font-size:10px;color:var(--text3);margin-bottom:6px">💡 Drag the blue line on the map onto the road you want (e.g. the bypass) — distance updates automatically.</div>'
    + tpKmStats((dist/1000).toFixed(1), split, '<div class="stat" style="flex:1 1 90px;padding:12px"><div class="stat-val" style="font-size:22px;color:var(--accent)">'+tpFmtDur(dur)+'</div><div class="stat-label">Drive time</div></div>');
  var pts=tpCurrentPoints||[], html='';
  route.legs.forEach(function(l,i){ var nm=(pts[i]&&pts[i+1])?(escapeHtml(pts[i].name)+' → '+escapeHtml(pts[i+1].name)):('Leg '+(i+1)); var emp=i>=(tpLoadLegCount||route.legs.length); html += '<div style="display:flex;justify-content:space-between;padding:6px 8px;border-bottom:1px solid var(--border-l);font-size:11px"><span style="color:var(--text2)">'+(i+1)+'. '+nm+(emp?' <b style="color:var(--text3)">(empty)</b>':'')+'</span><span class="mono" style="font-weight:700">'+(l.distance.value/1000).toFixed(1)+' km · '+tpFmtDur(l.duration.value)+'</span></div>'; });
  document.getElementById('tpLegs').innerHTML=html;
}
function tpApplyRoute(idx){
  if(!tpLastResult || !tpLastResult.routes[idx]) return;
  tpRouteIdx=idx; tpApplying=true;
  try{ tpRenderer.setDirections(tpLastResult); tpRenderer.setRouteIndex(idx); }catch(e){}
  try{ window._tpBounds = tpLastResult.routes[idx].bounds; if(tpMap) tpMap.fitBounds(tpLastResult.routes[idx].bounds); }catch(e){}
  tpShowNumbers(tpLastResult.routes[idx], true);
  setTimeout(function(){ tpApplying=false; }, 400);
}
function tpClearFallback(){ tpFallback.forEach(o=>{ try{ o.setMap(null); }catch(e){} }); tpFallback=[]; }
function tpShowFallback(points, note){
  if(tpRenderer) tpRenderer.setDirections({routes:[]});
  tpClearFallback();
  const path=points.map(p=>({lat:p.lat,lng:p.lng}));
  if(tpMap){
    const line=new google.maps.Polyline({ path, strokeColor:'#f97316', strokeWeight:4, strokeOpacity:0.7, map:tpMap });
    tpFallback.push(line);
    const b=new google.maps.LatLngBounds(); path.forEach(p=>b.extend(p)); window._tpBounds=b; tpMap.fitBounds(b);
  }
  let straight=0, html=''; const legKms=[];
  for(let i=0;i<points.length-1;i++){ const km=tpHaversine(points[i],points[i+1]); const road=km*1.3; straight+=road; legKms.push(road);
    const emp=i>=(tpLoadLegCount||points.length-1);
    html += '<div style="display:flex;justify-content:space-between;padding:6px 8px;border-bottom:1px solid var(--border-l);font-size:11px"><span style="color:var(--text2)">'+(i+1)+'. '+escapeHtml(points[i].name)+' → '+escapeHtml(points[i+1].name)+(emp?' <b style="color:var(--text3)">(empty)</b>':'')+'</span><span class="mono" style="font-weight:700">~'+road.toFixed(1)+' km</span></div>'; }
  const split=tpSplitKm(legKms);
  try{var _k=straight.toFixed(1);document.getElementById('tpKm').value=_k;tpSetBaseKm(_k);tpRecalcCost();}catch(e){}
  document.getElementById('tpSummary').innerHTML =
    '<div style="font-size:10px;color:var(--amber);margin-bottom:8px;line-height:1.4">'+escapeHtml(note)+' Estimates are straight-line × 1.3.</div>'
    + tpKmStats('~'+straight.toFixed(0), split);
  document.getElementById('tpLegs').innerHTML=html;
}

// ---- Trip Locations master: template + full-replace upload (admin/manager) ----
function downloadTripLocTemplate(){
  const ex=[{name:'Nagpur Plant',type:'plant',lat:21.1458,lng:79.0882},{name:'Pune Depot',type:'depot',lat:18.5204,lng:73.8567}];
  const ws=XLSX.utils.json_to_sheet(ex,{header:['name','type','lat','lng']});
  const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'TripLocations');
  XLSX.writeFile(wb,'Wheelon_TripLocations_TEMPLATE.xlsx');
  toast('Template downloaded','var(--green)');
}
async function uploadTripLocations(input){
  const file=input.files[0]; if(!file) return;
  const reader=new FileReader();
  reader.onload=async function(e){
    let rows;
    try{ const wb=XLSX.read(new Uint8Array(e.target.result),{type:'array'}); rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]); }
    catch(err){ toast('Could not read that file','var(--red)'); input.value=''; return; }
    if(!rows||!rows.length){ toast('No rows found','var(--red)'); input.value=''; return; }
    const keys=Object.keys(rows[0]||{});
    const f=(...n)=>keys.find(k=>n.some(x=>k.toLowerCase().replace(/[_\s-]/g,'').includes(x)));
    const cN=f('name','location','place'), cT=f('type','category'), cLa=f('lat','latitude'), cLng=f('lng','long','longitude');
    if(!cN||!cLa||!cLng){ toast('File needs name, lat and lng columns','var(--red)'); input.value=''; return; }
    const locations=rows.map(r=>({ name:String(r[cN]||'').trim(), type:String(r[cT]||'location').trim(), lat:parseFloat(r[cLa]), lng:parseFloat(r[cLng]) }))
      .filter(l=>l.name);
    const bad=locations.filter(l=>!isFinite(l.lat)||!isFinite(l.lng));
    if(!locations.length){ toast('No valid rows (need a name)','var(--red)'); input.value=''; return; }
    if(bad.length){ toast(bad.length+' row(s) have a bad lat/lng','var(--red)'); input.value=''; return; }
    if(!window.confirm('Replace ALL trip locations with '+locations.length+' from this file? (the current set is backed up first)')){ input.value=''; return; }
    const data=await api('/api/trip-locations/replace','POST',{locations});
    if(data && data.success){ toast('Trip locations replaced: '+data.replaced+' (backed up '+data.backedUp+')','var(--green)'); await tpLoadLocations(); }
    else { toast((data&&data.error)||'Upload failed','var(--red)'); }
    input.value='';
  };
  reader.readAsArrayBuffer(file);
}

// ===== VEHICLE DETAIL + COMMENTS =====
async function openDetail(truckNo){
  selectedTruck=truckNo;
  showPanel('detail');
  const v=allVehicles.find(x=>x.truckNo===truckNo);
  if(!v)return;

  document.getElementById('detailTitle').textContent=truckNo;
  const sb=document.getElementById('detailStatus');
  sb.textContent=fleetStatusLabel(v.status);
  sb.className='badge '+fleetStatusBadge(v.status);

  document.getElementById('detailInfo').innerHTML=`
    <div class="form-row">
      <div class="field"><label>Speed</label><div class="mono" style="font-size:18px;margin-top:4px">${v.speed} km/h</div></div>
      <div class="field"><label>Distance Today</label><div class="mono" style="font-size:18px;margin-top:4px">${v.distToday} km</div></div>
      <div class="field"><label>Ignition</label><div style="margin-top:4px"><span class="badge ${v.ignition==='ON'?'badge-green':'badge-gray'}">${v.ignition}</span></div></div>
      <div class="field"><label>Signal</label><div style="margin-top:4px">${escapeHtml(v.signal||'—')}</div></div>
    </div>
    <div class="form-row">
      <div class="field"><label>Location</label><div style="font-size:11px;margin-top:4px;line-height:1.5">${escapeHtml(v.address||'Unknown')}</div></div>
      <div class="field"><label>Last Update</label><div style="font-size:11px;margin-top:4px">${escapeHtml(v.lastUpdate||'—')}</div></div>
    </div>
    <div class="form-row">
      <div class="field"><label>Driver</label><div style="margin-top:4px">${escapeHtml(v.driver||'N/A')}</div></div>
      <div class="field"><label>Driver Phone</label><div class="mono" style="margin-top:4px">${escapeHtml(v.driverPhone||'N/A')}</div></div>
      <div class="field"><label>Coordinator</label><div style="margin-top:4px">${v.coordinatorName?escapeHtml(v.coordinatorName):'<span style="color:var(--amber)">Unassigned</span>'}</div></div>
      <div class="field"><label>Vehicle Model</label><div style="margin-top:4px">${escapeHtml(v.vehicleModel||'N/A')}</div></div>
    </div>
  `;

  // MOD 3: Show WhatsApp template picker if coordinator assigned
  const waSection=document.getElementById('waPickerSection');
  if(v.coordinatorName && currentUser.role!=='coordinator'){
    waSection.style.display='block';
    selectedWaTemplate='halt-query';
    renderWaTemplates(v);
  } else {
    waSection.style.display='none';
  }

  loadComments(truckNo);
}

// MOD 3: Render WhatsApp template cards
function renderWaTemplates(vehicle){
  document.getElementById('waTemplateList').innerHTML=WA_TEMPLATES.map(t=>`
    <div class="wa-tpl ${t.id===selectedWaTemplate?'selected':''}" onclick="selectWaTemplate('${t.id}')">
      <div class="wa-tpl-title">${t.title}</div>
      <div class="wa-tpl-desc">${t.desc}</div>
    </div>
  `).join('');
  document.getElementById('waCustomMsg').value='';
}

function selectWaTemplate(id){
  selectedWaTemplate=id;
  const v=allVehicles.find(x=>x.truckNo===selectedTruck);
  if(v) renderWaTemplates(v);
  document.getElementById('waCustomMsg').value='';
}

async function sendWhatsAppFromPicker(){
  const v=allVehicles.find(x=>x.truckNo===selectedTruck);
  if(!v||!v.coordinator){toast('No coordinator assigned','var(--red)');return}
  
  const users=await api('/api/users');
  const coord=users.users?.find(u=>u._id===v.coordinator);
  if(!coord?.phone){toast('Coordinator phone not set','var(--red)');return}

  const customMsg=document.getElementById('waCustomMsg').value.trim();
  let template=selectedWaTemplate;
  let message='';

  if(customMsg){
    template='custom';
    message=customMsg;
  }

  const data=await api('/api/whatsapp-link','POST',{
    phone:coord.phone,coordinatorName:v.coordinatorName||coord.name,
    truckNo:selectedTruck,location:v.address||'unknown',
    template,message,duration:''
  });
  if(data.success) window.open(data.link,'_blank');
  else toast(data.error||'Failed','var(--red)');
}

async function loadComments(truckNo){
  const data=await api(`/api/comments/${encodeURIComponent(truckNo)}`);
  const list=document.getElementById('commentList');
  if(data.success&&data.comments.length){
    const canDel=uiMayDeleteComments();
    list.innerHTML=data.comments.map(c=>{
      // id goes through jsAttr() (JS-string-in-attribute context), never raw
      const del=canDel?`<button class="comment-del" title="Delete this comment" onclick="deleteComment('${jsAttr(c._id)}')">✕</button>`:'';
      return `<div class="comment"><div class="comment-head"><div class="comment-meta"><strong>${escapeHtml(c.userName)}</strong> · ${escapeHtml(c.userRole)} · ${escapeHtml(c.createdAtStr)}</div>${del}</div><div class="comment-text">${escapeHtml(c.text)}</div></div>`;
    }).join('');
  } else {
    list.innerHTML='<div style="padding:20px;text-align:center;color:var(--text3);font-size:11px">No comments yet</div>';
  }
}

// Feature A: delete a comment. The button is only rendered for permitted users, but the SERVER is
// the real gate (403 otherwise) — we surface whatever it returns.
async function deleteComment(commentId){
  if(!commentId) return;
  if(!confirm('Delete this comment permanently? This cannot be undone.')) return;
  const data=await api(`/api/comments/${encodeURIComponent(commentId)}`,'DELETE');
  if(data.success){
    toast('Comment deleted');
    if(selectedTruck) loadComments(selectedTruck);
  } else {
    toast(data.error||'Failed to delete comment','var(--red)');
  }
}

async function addComment(){
  const input=document.getElementById('commentText');
  const text=input.value.trim();
  if(!text||!selectedTruck)return;
  await api('/api/comments','POST',{truckNo:selectedTruck,text});
  input.value='';
  loadComments(selectedTruck);
  toast('Comment added');
}

// ===== WHATSAPP (quick from team highlights) =====
async function sendWhatsApp(truckNo,coordName,location,template){
  const v=allVehicles.find(x=>x.truckNo===truckNo);
  if(!v||!v.coordinator){toast('No coordinator assigned','var(--red)');return}
  
  const users=await api('/api/users');
  const coord=users.users?.find(u=>u._id===v.coordinator);
  if(!coord?.phone){toast('Coordinator phone not set','var(--red)');return}

  const data=await api('/api/whatsapp-link','POST',{
    phone:coord.phone,coordinatorName:coordName,truckNo,location,template
  });
  if(data.success)window.open(data.link,'_blank');
  else toast(data.error||'Failed','var(--red)');
}

// ===== TEAM HIGHLIGHTS =====
async function loadTeamHighlights(){
  const data=await api('/api/team-highlights');
  if(!data.success)return;
  teamData=data;

  document.getElementById('teamStats').innerHTML=`
    <div class="stat"><div class="stat-val" style="color:var(--primary)">${data.totalVehicles}</div><div class="stat-label">Total Fleet</div></div>
    <div class="stat"><div class="stat-val" style="color:var(--green)">${data.highlights.reduce((s,h)=>s+h.moving,0)}</div><div class="stat-label">Moving</div></div>
    <div class="stat"><div class="stat-val" style="color:var(--red)">${data.highlights.reduce((s,h)=>s+h.delayed,0)}</div><div class="stat-label">Delayed</div></div>
    <div class="stat"><div class="stat-val" style="color:var(--amber)">${data.unassigned.count}</div><div class="stat-label">Unassigned</div></div>
  `;

  // Populate team coord filter
  const tf=document.getElementById('teamCoordFilter');
  tf.innerHTML='<option value="all">All Coordinators</option>'+data.highlights.map(h=>`<option value="${escapeHtml(h.coordinatorId)}">${escapeHtml(h.name)}</option>`).join('');

  renderTeamHighlights(data.highlights);
}

// MOD 4: Filter team highlights
function filterTeamHighlights(){
  if(!teamData)return;
  const cf=document.getElementById('teamCoordFilter').value;
  let list=teamData.highlights;
  if(cf!=='all') list=list.filter(h=>h.coordinatorId.toString()===cf);
  renderTeamHighlights(list);
}

function renderTeamHighlights(highlights){
  document.getElementById('teamHighlights').innerHTML=highlights.map(h=>`
    <div class="th-card ${h.delayed?'has-delay':''}">
      <div class="th-top">
        <div class="th-name">${escapeHtml(h.name)} ${h.phone?'<span style="font-size:10px;color:var(--text3);font-weight:400;margin-left:6px">'+escapeHtml(h.phone)+'</span>':''}</div>
        <div class="th-stats">
          <span class="th-stat badge-green">${h.moving} moving</span>
          <span class="th-stat badge-red">${h.halted} halted</span>
          <span class="th-stat badge-amber">${h.idle} idle</span>
          ${h.delayed?'<span class="th-stat" style="background:rgba(220,38,38,0.12);color:var(--red)">'+h.delayed+' DELAYED</span>':''}
        </div>
      </div>
      <div style="font-size:10px;color:var(--text3)">Total: ${h.total} vehicles assigned</div>
      ${h.delayedVehicles.length?'<div class="th-delayed-list">'+h.delayedVehicles.map(d=>`
        <div class="th-delayed-row">
          <span class="mono" style="color:var(--red);min-width:90px">${escapeHtml(d.truckNo)}</span>
          <span style="color:var(--text3);flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(d.address?.split(',')[0]||'—')}</span>
          <span style="color:var(--text3);max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(d.latestComment||'No update')}</span>
          <button class="btn btn-wa" style="padding:4px 10px;font-size:9px" onclick="event.stopPropagation();sendWhatsApp('${jsAttr(d.truckNo)}','${jsAttr(h.name)}','${jsAttr(d.address||'')}','halt-query')">WhatsApp</button>
        </div>`).join('')+'</div>':''}
    </div>
  `).join('')||'<div style="text-align:center;padding:40px;color:var(--text3);font-size:12px">No coordinators found. Create coordinators in Users tab and assign vehicles.</div>';
}

// ===== USER MANAGEMENT =====
function nuDeptToggle(){ var w=document.getElementById('nuDeptWrap'), r=document.getElementById('nuRole'), pg=document.getElementById('nuPagesWrap'); if(w&&r) w.style.display=(r.value==='coordinator')?'':'none'; if(pg&&r) pg.style.display=(r.value==='individual')?'':'none'; }
function showAddUser(){document.getElementById('addUserForm').style.display='block';nuDeptToggle();}
function cancelAddUser(){
  document.getElementById('addUserForm').style.display='none';
  ['nuName','nuUser','nuPass','nuPhone'].forEach(id=>document.getElementById(id).value='');
}

async function createUser(){
  const departments = [];
  if(document.getElementById('nuDeptALDS').checked) departments.push('ALDS');
  if(document.getElementById('nuDeptPCD').checked) departments.push('PCD');
  if(!departments.length) departments.push('ALDS');
  var nuPh=document.getElementById('nuPhone').value;
  if(nuPh && !isValidPhone(nuPh)){ toast('Phone must be a 10-digit number','var(--red)'); return; }
  var _nuRole=document.getElementById('nuRole').value;
  var _nuPages=(_nuRole==='individual')?[].slice.call(document.querySelectorAll('#nuPagesWrap input.nu-dashpg:checked')).map(function(x){return x.value;}):[];
  if(_nuRole==='individual' && !_nuPages.length){ toast('Tick at least one page for this Individual user','var(--red)'); return; }
  const data=await api('/api/users','POST',{
    name:document.getElementById('nuName').value,username:document.getElementById('nuUser').value,
    password:document.getElementById('nuPass').value,phone:fmtPhone(nuPh),
    role:_nuRole, dashPages:_nuPages,
    departments
  });
  if(data.success){toast('User created');loadUsers();loadCoordinators();document.getElementById('addUserForm').style.display='none';['nuName','nuUser','nuPass','nuPhone'].forEach(id=>document.getElementById(id).value='');document.getElementById('nuDeptALDS').checked=true;document.getElementById('nuDeptPCD').checked=false;}
  else toast(data.error||'Failed','var(--red)');
}

/* 4 Nov (C5): the user list keeps the last load and filters as you type (name / username / role / phone). */
var _usersAll=[], _usersQuery='';
function usersSearch(){ var e=document.getElementById('userSearch'); _usersQuery=e?e.value:''; renderUsersList(); }
async function loadUsers(){
  const data=await api('/api/users');
  if(!data.success)return;
  _usersAll=data.users||[];
  renderUsersList();
}
function renderUsersList(){
  const isAdmin=currentUser.role==='admin';
  const q=String(_usersQuery||'').trim().toLowerCase();
  const list=q?_usersAll.filter(function(u){ return [u.name,u.username,u.role,u.phone].some(function(v){ return String(v||'').toLowerCase().indexOf(q)>=0; }); }):_usersAll;
  const data={users:list};
  var host=document.getElementById('userList');
  if(!document.getElementById('userSearchBar')){ host.innerHTML='<div id="userSearchBar" style="display:flex;gap:8px;align-items:center;margin:0 0 10px"><input id="userSearch" placeholder="🔍 Search user by name…" value="'+escapeHtml(_usersQuery||'')+'" oninput="usersSearch()" autocomplete="off" style="flex:1;max-width:360px;padding:9px 12px;border:1px solid var(--border);border-radius:8px;font-size:12.5px;outline:none"><span id="userSearchCount" style="font-size:11px;color:var(--text3)"></span></div><div id="userTable"></div>'; }
  var cnt=document.getElementById('userSearchCount'); if(cnt) cnt.textContent=list.length+' of '+_usersAll.length;
  document.getElementById('userTable').innerHTML=
    (list.length?'':'<div style="font-size:12px;color:var(--text3);padding:6px 0 12px">No user matches “'+escapeHtml(q)+'”.</div>')+
    `<table class="tbl"><thead><tr><th>Sr</th><th>Name</th><th>Username</th><th>Role</th><th>Depts</th><th>Phone</th><th>Actions</th></tr></thead><tbody>`+
    data.users.map((u,idx)=>{
      const canManage = currentUser.role==='admin' || currentUser.canManageUsers===true;
      const isSuper = currentUser.isSuperAdmin===true;
      const isSelf = u.username===currentUser.username;
      const protectedTarget = u.role==='admin' || u.isSuperAdmin===true;
      let actions='';
      if(canManage){
        actions+=`<button class="btn" style="font-size:9px;padding:4px 10px;border-color:var(--primary);color:var(--primary);background:var(--primaryBg)" onclick="openUserProfile('${jsAttr(u._id)}')">👤 View / Edit</button> `;
      }
      if(canManage && !isSelf && (!protectedTarget || isSuper)){
        actions+=`<button class="btn btn-red" style="font-size:9px;padding:4px 10px" onclick="deleteUser('${jsAttr(u._id)}')">Delete</button> `;
        actions+=`<button class="btn" style="font-size:9px;padding:4px 10px;border-color:var(--primaryL);color:var(--primary)" onclick="openResetPwModal('${jsAttr(u._id)}','${jsAttr(u.name)}')">Reset PW</button>`;
      }
      const depts = (u.role==='admin'||u.role==='manager') ? 'All' : ((u.departments&&u.departments.length)?u.departments.join(', '):'ALDS');
      return `<tr><td style="font-size:10px;color:var(--text3);font-weight:700">${idx+1}</td><td style="font-weight:600">${escapeHtml(u.name)}</td><td class="mono">${escapeHtml(u.username)}</td><td><span class="badge badge-blue">${escapeHtml(u.role)}</span></td><td style="font-size:10px;font-weight:600;color:var(--text2)">${escapeHtml(depts)}</td><td class="mono">${escapeHtml(u.phone||'—')}</td><td style="white-space:nowrap">${actions}</td></tr>`;
    }).join('')+
    '</tbody></table>';
}

// ===== USER PROFILE / EDIT MODAL =====
let profileUserId=null;
let profileUserOriginal=null;

async function openUserProfile(userId){
  profileUserId=userId;
  const modal=document.getElementById('profileModal');
  const body=document.getElementById('profileModalBody');
  body.innerHTML='<div style="text-align:center;padding:30px;color:var(--text3)">Loading...</div>';
  modal.classList.add('show');
  
  const data=await api(`/api/users/${userId}`);
  if(!data.success){toast(data.error||'Failed','var(--red)');closeUserProfile();return;}
  profileUserOriginal=data.user;
  renderProfileView(data.user);
}

function renderProfileView(u){
  const roleColors={admin:'badge-red',manager:'badge-amber',coordinator:'badge-blue'};
  const createdAt=u.createdAt?new Date(u.createdAt).toLocaleString('en-IN'):'—';
  const updatedAt=u.updatedAt?new Date(u.updatedAt).toLocaleString('en-IN'):'Never';
  
  document.getElementById('profileModalBody').innerHTML=`
    <div style="display:flex;align-items:center;gap:16px;padding-bottom:20px;border-bottom:1px solid var(--border-l);margin-bottom:20px">
      <div style="width:60px;height:60px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--accent));display:flex;align-items:center;justify-content:center;color:#fff;font-size:22px;font-weight:700;font-family:'Poppins',sans-serif">${escapeHtml(u.name.charAt(0).toUpperCase())}</div>
      <div style="flex:1">
        <div style="font-size:18px;font-weight:700;color:var(--text1)">${escapeHtml(u.name)}</div>
        <div style="font-size:11px;color:var(--text3);margin-top:2px">@${escapeHtml(u.username)} &nbsp;•&nbsp; <span class="badge ${roleColors[u.role]||'badge-gray'}">${escapeHtml(u.role)}</span></div>
      </div>
    </div>
    
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:18px">
      <div>
        <div style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px">Full Name</div>
        <div style="font-size:13px;color:var(--text1);font-weight:600">${escapeHtml(u.name)}</div>
      </div>
      <div>
        <div style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px">Username</div>
        <div style="font-size:13px;color:var(--text1);font-weight:600;font-family:'IBM Plex Mono',monospace">${escapeHtml(u.username)}</div>
      </div>
      <div>
        <div style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px">Phone</div>
        <div style="font-size:13px;color:var(--text1);font-weight:600;font-family:'IBM Plex Mono',monospace">${escapeHtml(u.phone||'—')}</div>
      </div>
      <div>
        <div style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px">Role</div>
        <div style="font-size:13px;color:var(--text1);font-weight:600;text-transform:capitalize">${escapeHtml(u.role)}</div>
      </div>
      <div>
        <div style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px">Departments</div>
        <div style="font-size:13px;color:var(--text1);font-weight:600">${escapeHtml((u.role==='admin'||u.role==='manager')?'All (ALDS + PCD)':((u.departments&&u.departments.length)?u.departments.join(' + '):'ALDS'))}</div>
      </div>
      ${u.role==='admin'?`
      <div>
        <div style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px">Privileges</div>
        <div style="font-size:12px;color:var(--text1);font-weight:600">${u.isSuperAdmin===true?'⭐ Super admin':(u.canDeleteComments===true?'🗑️ Can delete comments':'<span style="color:var(--text3)">Standard admin</span>')}</div>
      </div>`:''}
      ${u.role==='coordinator'?`
      <div>
        <div style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px">Vehicles Assigned</div>
        <div style="font-size:13px;color:var(--primary);font-weight:700">${u.vehicleCount||0} vehicles</div>
      </div>`:''}
      <div>
        <div style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px">Created On</div>
        <div style="font-size:11px;color:var(--text2);font-family:'IBM Plex Mono',monospace">${createdAt}</div>
      </div>
      <div>
        <div style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px">Last Updated</div>
        <div style="font-size:11px;color:var(--text2);font-family:'IBM Plex Mono',monospace">${updatedAt}</div>
      </div>
    </div>
    
    <div class="modal-actions">
      <button class="btn" onclick="closeUserProfile()">Close</button>
      ${u.role!=='admin'||currentUser.username===u.username?`<button class="btn btn-primary" onclick="renderProfileEdit()">✏️ Edit Details</button>`:''}
    </div>
  `;
}

/* 4 Nov (C7): page access for EVERY dashboard role. Individual = only ticked pages (as before). Coordinator / HOD / Manager
   get their automatic pages (ticked; the owner can UNTICK one → dashHide, the page disappears) plus the extra grantable
   pages (dashPages, as before). */
var DASH_PAGE_LBL={overview:'📊 Dashboard',dashboard:'Live Tracking',mapView:'🗺️ Map View',tripPlanner:'🧭 Trip Planner',runningTrips:'🚚 Running Trips',drivers:'🪪 Drivers',team:'Team Highlights',assign:'Assignments',snapshots:'KM Snapshots',travelHistory:'Travel History',gpsDirect:'🛰️ GPS-Direct',portMgmt:'📊 Port Reports',users:'👥 Users',master:'🚗 Fleet Manager',dataMasters:'🗃️ Data Masters'};
var DASH_BASE_KEYS=['overview','dashboard','mapView','tripPlanner','runningTrips','drivers'];
function dashAutoPages(role){ return role==='manager' ? DASH_BASE_KEYS.concat(['team','users','assign','master','dataMasters','portMgmt','gpsDirect','snapshots','travelHistory']) : (role==='individual' ? [] : DASH_BASE_KEYS.slice()); }
function editPagesHtml(role, dashPages, dashHide){
  var box=function(cls,k,on){ return '<label style="display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" class="'+cls+'" value="'+k+'" '+(on?'checked':'')+'> '+(DASH_PAGE_LBL[k]||k)+'</label>'; };
  if(role==='individual') return INDIV_PAGES.map(function(g){ return box('edit-dashpg', g[0], (dashPages||[]).indexOf(g[0])>=0); }).join('');
  var auto=dashAutoPages(role), hide=dashHide||[];
  var extras=['portMgmt','gpsDirect','team','assign','snapshots','travelHistory','users','master','dataMasters'].filter(function(k){ return auto.indexOf(k)<0; });
  var h='<div style="flex-basis:100%;font-size:10px;color:var(--text3);margin-bottom:2px">Pages this role gets — untick to hide a page from this login</div>'+auto.map(function(k){ return box('edit-dashauto', k, hide.indexOf(k)<0); }).join('');
  if(extras.length) h+='<div style="flex-basis:100%;font-size:10px;color:var(--text3);margin:6px 0 2px">Extra pages — tick to add</div>'+extras.map(function(k){ return box('edit-dashpg', k, (dashPages||[]).indexOf(k)>=0); }).join('');
  return h;
}
/* 4 Nov: the main Edit-user form must never silently change a PORT login's role (its dropdown only knew the dashboard
   roles, so a port login showed "Coordinator" and Save turned it into one). A port login now shows its real role
   (read-only here — pages / port / BA / depot are edited in Port Management → Users), and the owner can move a login
   between the dashboard and the Port pages on purpose through the "Port logins" group of the dropdown. */
var PORT_ROLE_LIST=['portstock','portgate','portloading','portalloc','portbilling','portdepo','portba','porttripend','portbillmgr','portmulti','portsuper'];
function portRoleName(r){ return r==='portmulti'?'Multi-page (several stages)':(portRoleLabel(r)||r); }
function editPortRoleOptions(u){
  var saved=(u&&Array.isArray(u.portPages)&&u.portPages.length)?pmRoleFromPages(u.portPages.filter(function(k){return PORT_PAGE_KEYS.indexOf(k)>=0;})):'';
  return '<optgroup label="Port logins — opens the Port pages instead of the dashboard">'+PORT_ROLE_LIST.map(function(r){ return '<option value="'+r+'">🚢 '+escapeHtml(portRoleName(r))+(r===saved?' — its saved pages':'')+'</option>'; }).join('')+'</optgroup>';
}
function editRoleChanged(){
  var sel=document.getElementById('editUserRole'); if(!sel)return;
  var role=sel.value;
  var isPortRole=(typeof wheelonIsPort==='function')&&wheelonIsPort(role);
  var pn=document.getElementById('editPortRoleNote'); if(pn) pn.style.display=isPortRole?'':'none';
  var pw=document.getElementById('editPagesWrap'); if(pw) pw.style.display=isPortRole?'none':'';
  var checked=[].slice.call(document.querySelectorAll('.edit-dashpg:checked')).map(function(x){return x.value;});
  var box=document.getElementById('editPagesBox'); if(box) box.innerHTML=editPagesHtml(role, checked, (profileUserOriginal&&profileUserOriginal.dashHide)||[]);
  var lbl=document.getElementById('editPagesLabel'); if(lbl) lbl.textContent='📄 Page access — only the ticked pages show';
  var note=document.getElementById('editPagesNote'); if(note) note.textContent=(role==='individual'?'This Individual login sees ONLY the pages ticked here — nothing else is shown.':'Only the ticked pages show in this login\'s menu. Untick a page to hide it; tick an extra page to add it.');
  var deptBlk=document.getElementById('editDeptBlock'); if(deptBlk) deptBlk.style.display=(role==='coordinator')?'':'none';
}
function renderProfileEdit(){
  const u=profileUserOriginal;
  const isAdminUser=u.role==='admin';
  const isPortLogin=(typeof wheelonIsPort==='function')&&wheelonIsPort(u.role);
  
  document.getElementById('profileModalBody').innerHTML=`
    <div style="font-size:14px;font-weight:700;margin-bottom:16px;color:var(--text1)">Edit User Details</div>
    
    <div style="margin-bottom:14px">
      <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;display:block;margin-bottom:5px">Full Name</label>
      <input type="text" id="editUserName" value="${escapeHtml(u.name)}" style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none" placeholder="Full name">
    </div>
    <div style="margin-bottom:14px">
      <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;display:block;margin-bottom:5px">Username</label>
      <input type="text" id="editUserUsername" value="${escapeHtml(u.username)}" style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none;font-family:'IBM Plex Mono',monospace" placeholder="Login username">
    </div>
    <div style="margin-bottom:14px">
      <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;display:block;margin-bottom:5px">Phone</label>
      <input type="tel" inputmode="numeric" maxlength="10" oninput="phoneInput(this)" id="editUserPhone" value="${escapeHtml(u.phone||'')}" style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none;font-family:'IBM Plex Mono',monospace" placeholder="10-digit mobile">
    </div>
    ${isPortLogin?`
    <div style="margin-bottom:14px;padding:11px;background:var(--bg2);border:1px solid var(--border);border-radius:8px">
      <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;display:block;margin-bottom:5px">Role</label>
      <div id="editPortRoleFixed" style="font-size:12.5px;font-weight:600;color:var(--text1)">🚢 Port login — ${escapeHtml(portRoleName(u.role))} <span class="mono" style="font-size:10px;color:var(--text3);font-weight:500">(${escapeHtml(u.role)})</span></div>
      <div style="font-size:10px;color:var(--text3);margin-top:5px;line-height:1.4">Saving here keeps it a Port login. Its pages, port, BA or depot are changed in <b>Port Management → Users</b>.</div>
    </div>`:''}
    ${(!isAdminUser && !isPortLogin)?`
    <div style="margin-bottom:14px">
      <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;display:block;margin-bottom:5px">Role</label>
      <select id="editUserRole" onchange="editRoleChanged()" style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:8px;font-size:12px;outline:none">
        <option value="coordinator" ${u.role==='coordinator'?'selected':''}>Coordinator</option>
        <option value="manager" ${u.role==='manager'?'selected':''}>Manager</option>
        <option value="hod" ${u.role==='hod'?'selected':''}>HOD</option>
        <option value="individual" ${u.role==='individual'?'selected':''}>Individual — pick pages</option>
        ${uiIsSuperAdmin()?editPortRoleOptions(u):''}
      </select>
      <div style="font-size:10px;color:var(--text3);margin-top:4px">⚠️ Changing role from coordinator removes all vehicle assignments.</div>
      <div id="editPortRoleNote" style="display:none;font-size:10.5px;color:var(--amber,#b45309);margin-top:5px;line-height:1.4">🚢 After saving, this login opens the Port pages${(u.portPages&&u.portPages.length)?' with its saved pages':''}. Pages, port, BA or depot are set in Port Management → Users.</div>
    </div>
    <div id="editDeptBlock" style="margin-bottom:14px;display:${u.role==='coordinator'?'':'none'}">
      <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;display:block;margin-bottom:5px">Departments</label>
      <div style="display:flex;gap:16px;align-items:center">
        <label style="display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" id="editDeptALDS" ${(!u.departments||u.departments.includes('ALDS'))?'checked':''}> 🏪 ALDS</label>
        <label style="display:flex;align-items:center;gap:5px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" id="editDeptPCD" ${(u.departments&&u.departments.includes('PCD'))?'checked':''}> 🛢️ PCD</label>
      </div>
      <div style="font-size:10px;color:var(--text3);margin-top:4px">Controls which department's vehicles this coordinator can see.</div>
    </div>`:(isAdminUser?'<div style="font-size:10px;color:var(--text3);margin-bottom:14px">Admin role cannot be changed. Admins see all departments.</div>':'')}

    ${(!isAdminUser && !isPortLogin)?`
    <div id="editPagesWrap" style="margin-bottom:14px;padding:11px;background:var(--bg2);border:1px solid var(--border);border-radius:8px">
      <label id="editPagesLabel" style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;display:block;margin-bottom:8px;font-family:'Poppins',sans-serif">📄 Page access — only the ticked pages show</label>
      <div id="editPagesBox" style="display:flex;flex-wrap:wrap;gap:8px 14px">
        ${editPagesHtml(u.role, u.dashPages, u.dashHide)}
      </div>
      <div id="editPagesNote" style="font-size:10px;color:var(--text3);margin-top:7px;line-height:1.4">${u.role==='individual'?'This Individual login sees ONLY the pages ticked here — nothing else is shown.':'Only the ticked pages show in this login\'s menu. Untick a page to hide it; tick an extra page to add it.'}</div>
    </div>`:''}

    ${(uiIsSuperAdmin() && isAdminUser)?`
    <!-- Feature A: privilege flags — rendered ONLY for a super admin editing an admin.
         The server independently rejects these fields from any non-super caller. -->
    <div style="margin-bottom:14px;padding:11px;background:var(--bg2);border:1px solid var(--border);border-radius:8px">
      <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;display:block;margin-bottom:8px;font-family:'Poppins',sans-serif">🔐 Privileges — super admin only</label>
      <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer;margin-bottom:7px"><input type="checkbox" id="editCanDeleteComments" ${u.canDeleteComments===true?'checked':''}> 🗑️ Can delete comments</label>
      <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" id="editIsSuperAdmin" ${u.isSuperAdmin===true?'checked':''}> ⭐ Super admin</label>
      <div style="font-size:10px;color:var(--text3);margin-top:7px;line-height:1.4">A super admin can always delete comments and is the only role that can grant these flags. Enforced server-side.</div>
    </div>`:''}

    ${uiIsSuperAdmin()?`
    <div style="margin-bottom:14px;padding:11px;background:var(--bg2);border:1px solid var(--border);border-radius:8px">
      <label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;display:block;margin-bottom:8px;font-family:'Poppins',sans-serif">🔑 Permissions — owner only</label>
      <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer;margin-bottom:7px"><input type="checkbox" id="editCanManageUsers" ${u.canManageUsers===true?'checked':''}> 👥 Can add / remove users</label>
      <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer;margin-bottom:7px"><input type="checkbox" id="editCanViewUsage" ${u.canViewUsage===true?'checked':''}> 📈 Can view Usage</label>
      <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer;margin-bottom:7px"><input type="checkbox" id="editCanPortDelete" ${u.canPortDelete===true?'checked':''}> 🗑️ Can delete port records</label>
      <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer;margin-bottom:7px"><input type="checkbox" id="editCanEditBilling" ${u.canEditBilling===true?'checked':''}> ✏️ Can edit billing (correct a bill)</label>
      <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer;margin-bottom:7px"><input type="checkbox" id="editCanPortEdit" ${u.canPortEdit===true?'checked':''}> 🛠️ Can correct entries (manager — edit any stage)</label>
      <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" id="editCanBulkBill" ${u.canBulkBill===true?'checked':''}> 🧾 Can bulk-upload bills</label>
      <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer;margin-top:7px"><input type="checkbox" id="editCanManageVehicle" ${u.canManageVehicle===true?'checked':''}> 🛠 Can manage vehicles (reverse / delete)</label>
      <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer;margin-top:7px"><input type="checkbox" id="editCanBulkAlloc" ${u.canBulkAlloc===true?'checked':''}> 📦 Can bulk-upload on Allocation / BA (Bulk Allocation, BA bulk, Bulk assign customers)</label>
      <label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer;margin-top:7px"><input type="checkbox" id="editCanRateMaster" ${u.canRateMaster===true?'checked':''}> 💲 Can set the rate master (port × FOR / EX rates)</label>
      <div style="font-size:10px;color:var(--text3);margin-top:7px;line-height:1.4">"Add / remove users" lets this person manage other logins — but they can never touch your owner account, grant the admin role, or change these permission toggles. Only you can. "Can edit billing" lets this login correct the bill quantity, invoice no &amp; remark on a billed vehicle (until the trip ends). "Can correct entries" lets this login edit a vehicle's details at any stage (Gate → Trip End) to fix wrong data. "Can bulk-upload bills" lets this login bill many vehicles at once from an Excel (net weight + bill number).</div>
    </div>`:''}

    <div id="editUserError" style="font-size:11px;color:var(--red);min-height:16px;margin-bottom:10px"></div>
    
    <div class="modal-actions">
      <button class="btn" onclick="renderProfileView(profileUserOriginal)">Cancel</button>
      <button class="btn btn-primary" onclick="saveUserProfile()">💾 Save Changes</button>
    </div>
  `;
}

async function saveUserProfile(){
  const err=document.getElementById('editUserError');
  err.textContent='';
  const phRaw=document.getElementById('editUserPhone').value;
  if(phRaw && !isValidPhone(phRaw)){ err.textContent='Phone must be a 10-digit number'; return; }
  const updates={
    name:document.getElementById('editUserName').value.trim(),
    username:document.getElementById('editUserUsername').value.trim(),
    phone:fmtPhone(phRaw)
  };
  const roleEl=document.getElementById('editUserRole');
  if(roleEl)updates.role=roleEl.value;
  const dA=document.getElementById('editDeptALDS'), dP=document.getElementById('editDeptPCD');
  if(dA||dP){
    const depts=[];
    if(dA&&dA.checked)depts.push('ALDS');
    if(dP&&dP.checked)depts.push('PCD');
    updates.departments = depts.length?depts:['ALDS'];
  }
  // Feature A: only send the privilege flags when the toggles were rendered (super admin editing an
  // admin). A non-super admin never sends them, so they never hit the server's 403 guard.
  const cdc=document.getElementById('editCanDeleteComments');
  const isa=document.getElementById('editIsSuperAdmin');
  const cpd=document.getElementById('editCanPortDelete');
  if(cdc) updates.canDeleteComments = cdc.checked;
  if(isa) updates.isSuperAdmin = isa.checked;
  if(cpd) updates.canPortDelete = cpd.checked;
  const cmu=document.getElementById('editCanManageUsers');
  if(cmu) updates.canManageUsers = cmu.checked;
  const cvu=document.getElementById('editCanViewUsage');
  if(cvu) updates.canViewUsage = cvu.checked;
  const ceb=document.getElementById('editCanEditBilling');
  if(ceb) updates.canEditBilling = ceb.checked;
  const cpe=document.getElementById('editCanPortEdit');
  if(cpe) updates.canPortEdit = cpe.checked;
  const cbb=document.getElementById('editCanBulkBill');
  if(cbb) updates.canBulkBill = cbb.checked;
  const cmv=document.getElementById('editCanManageVehicle');
  if(cmv) updates.canManageVehicle = cmv.checked;
  const cba=document.getElementById('editCanBulkAlloc');
  if(cba) updates.canBulkAlloc = cba.checked;
  const crm=document.getElementById('editCanRateMaster');
  if(crm) updates.canRateMaster = crm.checked;
  var dpg=document.querySelectorAll('.edit-dashpg');
  if(dpg.length) updates.dashPages=[].slice.call(dpg).filter(function(x){return x.checked;}).map(function(x){return x.value;});
  // 4 Nov (C7): automatic pages the owner unticked → hidden for this login (owner only; the server refuses others)
  var dauto=document.querySelectorAll('.edit-dashauto');
  if(dauto.length && uiIsSuperAdmin()) updates.dashHide=[].slice.call(dauto).filter(function(x){return !x.checked;}).map(function(x){return x.value;});

  if(!updates.name){err.textContent='Name is required';return;}
  if(!updates.username){err.textContent='Username is required';return;}
  
  const data=await api(`/api/users/${profileUserId}`,'PUT',updates);
  if(data.success){
    toast('User updated successfully');
    loadUsers();
    loadCoordinators();
    // Reload profile view with fresh data
    const fresh=await api(`/api/users/${profileUserId}`);
    if(fresh.success){profileUserOriginal=fresh.user;renderProfileView(fresh.user);}
    else closeUserProfile();
  } else {
    err.textContent=data.error||'Failed to update';
  }
}

function closeUserProfile(){
  document.getElementById('profileModal').classList.remove('show');
  profileUserId=null;
  profileUserOriginal=null;
}

async function deleteUser(id){
  if(currentUser.role!=='admin'){ toast('Please contact Admin — Sunny Gupta to perform this action','var(--red)'); return; }
  if(!confirm('Delete this user? Their vehicle assignments will also be removed.\n\nYou can undo this within 8 seconds.'))return;
  const data=await api(`/api/users/${id}`,'DELETE');
  if(data.success){toast('User deleted',null,data.actionId);loadUsers();loadCoordinators();}
  else toast(data.error||'Failed','var(--red)');
}

// ===== PASSWORD MANAGEMENT =====
function openPasswordModal(){
  document.getElementById('passwordModal').classList.add('show');
  ['cpCurrent','cpNew','cpConfirm'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('cpError').textContent='';
}
function closePasswordModal(){document.getElementById('passwordModal').classList.remove('show')}

async function changePassword(){
  const curr=document.getElementById('cpCurrent').value;
  const newPw=document.getElementById('cpNew').value;
  const conf=document.getElementById('cpConfirm').value;
  const err=document.getElementById('cpError');

  if(!curr){err.textContent='Enter current password';return}
  if(newPw.length<6){err.textContent='New password must be at least 6 characters';return}
  if(newPw!==conf){err.textContent='Passwords do not match';return}

  const data=await api('/api/change-password','POST',{currentPassword:curr,newPassword:newPw});
  if(data.success){
    authToken=data.token;
    try{ localStorage.setItem('wheelon_token', authToken); }catch(e){}
    toast('Password changed successfully');
    closePasswordModal();
  } else {
    err.textContent=data.error||'Failed to change password';
  }
}

function openResetPwModal(userId,userName){
  document.getElementById('rpUserId').value=userId;
  document.getElementById('rpUserName').textContent=userName;
  document.getElementById('rpNew').value='';
  document.getElementById('rpError').textContent='';
  document.getElementById('resetPwModal').classList.add('show');
}
function closeResetPwModal(){document.getElementById('resetPwModal').classList.remove('show')}

async function resetUserPassword(){
  const userId=document.getElementById('rpUserId').value;
  const newPw=document.getElementById('rpNew').value;
  const err=document.getElementById('rpError');

  if(newPw.length<6){err.textContent='Password must be at least 6 characters';return}

  const data=await api('/api/reset-password','POST',{userId,newPassword:newPw});
  if(data.success){
    toast('Password reset successfully');
    closeResetPwModal();
  } else {
    err.textContent=data.error||'Failed to reset password';
  }
}

// Close modals on overlay click
document.getElementById('passwordModal').addEventListener('click',function(e){if(e.target===this)closePasswordModal()});
document.getElementById('profileModal').addEventListener('click',function(e){if(e.target===this)closeUserProfile()});
document.getElementById('resetPwModal').addEventListener('click',function(e){if(e.target===this)closeResetPwModal()});

// ===== ASSIGNMENTS =====
async function loadAssignments(){
  const [vData,aData,uData]=await Promise.all([api('/api/fleet'),api('/api/assignments'),api('/api/users')]);
  if(!vData.success)return;

  const coordSelect=document.getElementById('assignCoord');
  const coords=(uData.users||[]).filter(u=>u.role==='coordinator');
  coordSelect.innerHTML='<option value="">Select coordinator...</option>'+coords.map(c=>`<option value="${escapeHtml(c._id)}">${escapeHtml(c.name)}</option>`).join('');

  allVehicles=vData.vehicles;
  populateAssignCoordFilter();
  renderAssignments();
}

function renderAssignments(){
  const q=(document.getElementById('assignSearch').value||'').toUpperCase();
  const cf=document.getElementById('assignCoordFilter').value;
  let list=allVehicles;
  if(q)list=list.filter(v=>v.truckNo.toUpperCase().includes(q)||(v.coordinatorName||'').toUpperCase().includes(q));
  if(cf==='unassigned') list=list.filter(v=>!v.coordinatorName);
  else if(cf!=='all') list=list.filter(v=>v.coordinatorName===cf);

  document.getElementById('assignCount').textContent=`${list.length} vehicles`;

  document.getElementById('assignList').innerHTML=list.map((v,idx)=>{
    const checked=assignSelected.has(v.truckNo)?'checked':'';
    return `<div style="display:grid;grid-template-columns:30px 30px 110px 80px 1fr 120px;padding:8px 14px;font-size:11px;align-items:center;border-bottom:1px solid var(--border-l);transition:background .1s" onmouseenter="this.style.background='var(--bg)'" onmouseleave="this.style.background='transparent'">
      <input type="checkbox" ${checked} onchange="toggleAssignSelect('${jsAttr(v.truckNo)}',this.checked)" style="accent-color:var(--primary);width:15px;height:15px;cursor:pointer">
      <span style="font-size:10px;color:var(--text3);font-weight:700">${idx+1}</span>
      <span class="mono">${escapeHtml(v.truckNo)}</span>
      <span class="badge ${fleetStatusBadge(v.status)}">${fleetStatusLabel(v.status)}</span>
      <span style="color:var(--text3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(v.address?.split(',')[0]||'—')}</span>
      <span style="color:${v.coordinatorName?'var(--primary)':'var(--amber)'};font-weight:600;font-size:10px">${escapeHtml(v.coordinatorName||'Unassigned')}</span>
    </div>`;
  }).join('');
}

function populateAssignCoordFilter(){
  const sel=document.getElementById('assignCoordFilter');
  const coordNames=[...new Set(allVehicles.map(v=>v.coordinatorName).filter(Boolean))].sort();
  const current=sel.value;
  sel.innerHTML='<option value="all">All Coordinators</option><option value="unassigned">Unassigned Only</option>'+
    coordNames.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  sel.value=current||'all';
}

// ===== STAGE D: bulk vehicle->coordinator mapping (template / export / upload) =====
function _coordNameToId(){
  const m={};
  (allCoordinators||[]).forEach(c=>{ if(c && c.name) m[String(c.name).trim().toLowerCase()]=c._id; });
  return m;
}
function downloadAssignTemplate(){
  const names=(allCoordinators||[]).map(c=>c.name).filter(Boolean);
  const ex=[
    {truckNo:'MH40AB1234', coordinator: names[0] || 'Coordinator Name'},
    {truckNo:'KA05AF7267', coordinator: names[1] || names[0] || 'Coordinator Name'},
    {truckNo:'GJ06AX0000', coordinator: ''}   // blank coordinator = unassign
  ];
  const ws=XLSX.utils.json_to_sheet(ex,{header:['truckNo','coordinator']});
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,'Assignments');
  // Reference sheet: valid coordinator names (exact spelling matters for the match)
  const ref=[['Valid coordinator names — copy exactly (leave the coordinator cell blank to UNASSIGN)']].concat(names.map(n=>[n]));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(ref), 'ValidCoordinators');
  XLSX.writeFile(wb,'Wheelon_Assignment_TEMPLATE.xlsx');
  toast('Assignment template downloaded','var(--green)');
}
function exportAssignments(){
  const rows=(allVehicles||[]).map(v=>({truckNo:v.truckNo, coordinator:v.coordinatorName||''}));
  if(!rows.length){ toast('Nothing to export yet','var(--red)'); return; }
  const ws=XLSX.utils.json_to_sheet(rows,{header:['truckNo','coordinator']});
  const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Assignments');
  XLSX.writeFile(wb,'Wheelon_Assignments_Current.xlsx');
}
async function uploadAssignMapping(input){
  const file=input.files[0]; if(!file) return;
  const reader=new FileReader();
  reader.onload=async function(e){
    let rows;
    try{ const wb=XLSX.read(new Uint8Array(e.target.result),{type:'array'}); rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]); }
    catch(err){ toast('Could not read that file','var(--red)'); input.value=''; return; }
    if(!rows||!rows.length){ toast('No rows found in the file','var(--red)'); input.value=''; return; }
    const keys=Object.keys(rows[0]||{});
    const f=(...n)=>keys.find(k=>n.some(x=>k.toLowerCase().replace(/[_\s-]/g,'').includes(x)));
    const ct=f('truckno','vehicleno','vehicle','registration'), cc=f('coordinator','coord');
    if(!ct||!cc){ toast('File needs a truckNo column and a coordinator column','var(--red)'); input.value=''; return; }
    const nameToId=_coordNameToId();
    const groups={}; const removeList=[]; const unknown=new Set(); let n=0;
    rows.forEach(r=>{
      const tn=String(r[ct]||'').trim().toUpperCase(); if(!tn||tn==='UNDEFINED') return;
      const cn=String(r[cc]||'').trim();
      if(!cn || ['unassigned','none','-','na','n/a'].includes(cn.toLowerCase())){ removeList.push(tn); n++; return; }
      const id=nameToId[cn.toLowerCase()];
      if(!id){ unknown.add(cn); return; }
      (groups[id]=groups[id]||[]).push(tn); n++;
    });
    if(unknown.size){ toast('Unknown coordinator name(s): '+[...unknown].slice(0,6).join(', ')+(unknown.size>6?'…':'')+'. Check ValidCoordinators sheet.','var(--red)'); input.value=''; return; }
    if(!n){ toast('No valid rows found','var(--red)'); input.value=''; return; }
    const nCoords=Object.keys(groups).length;
    const ok=window.confirm('Apply this mapping?\n\nAssign '+(n-removeList.length)+' vehicle(s) across '+nCoords+' coordinator(s)'+(removeList.length?(', and unassign '+removeList.length):'')+'.\n\nEach change is individually undoable.');
    if(!ok){ input.value=''; return; }
    toast('Applying mapping…','var(--text3)');
    let done=0, failed=0;
    for(const id of Object.keys(groups)){
      const d=await api('/api/assignments','POST',{truckNos:groups[id],coordinatorId:id});
      if(d&&d.success) done+=groups[id].length; else failed+=groups[id].length;
    }
    if(removeList.length){ const d=await api('/api/assignments/remove','POST',{truckNos:removeList}); if(d&&d.success) done+=removeList.length; else failed+=removeList.length; }
    toast(done+' mapping change(s) applied'+(failed?(', '+failed+' failed'):''), failed?'var(--amber)':'var(--green)');
    loadAssignments(); refreshVehicles(); input.value='';
  };
  reader.readAsArrayBuffer(file);
}
function toggleAssignSelect(truckNo,checked){if(checked)assignSelected.add(truckNo);else assignSelected.delete(truckNo)}
function toggleSelectAll(){
  const q=(document.getElementById('assignSearch').value||'').toUpperCase();
  let list=allVehicles;if(q)list=list.filter(v=>v.truckNo.toUpperCase().includes(q));
  if(assignSelected.size===list.length){assignSelected.clear()}else{list.forEach(v=>assignSelected.add(v.truckNo))}
  renderAssignments();
}


// Original assignment data from TANKER_LIST-_ALDS.xlsx
const ORIG_ASSIGN=[{"t":"GJ06AX7053","c":"ashutosh"},{"t":"HR55Q2234","c":"ashutosh"},{"t":"HR55Q3826","c":"ashutosh"},{"t":"HR55M3473","c":"ashutosh"},{"t":"HR55Q3821","c":"ashutosh"},{"t":"HR55M2817","c":"ashutosh"},{"t":"HR55Q3829","c":"ashutosh"},{"t":"HR55M3474","c":"ashutosh"},{"t":"HR55Q3828","c":"ashutosh"},{"t":"HR55M3476","c":"ashutosh"},{"t":"HR55Q2226","c":"ashutosh"},{"t":"HR55Q3823","c":"ashutosh"},{"t":"HR55Q3827","c":"ashutosh"},{"t":"HR55Q3825","c":"ashutosh"},{"t":"KA01AH4190","c":"ashutosh"},{"t":"KA01AH4340","c":"ashutosh"},{"t":"KA01AH9303","c":"ashutosh"},{"t":"KA01AH9302","c":"ashutosh"},{"t":"KA01AH4036","c":"ashutosh"},{"t":"KA01AH4034","c":"ashutosh"},{"t":"KA01AH4250","c":"ashutosh"},{"t":"MH04HY2447","c":"ashutosh"},{"t":"MH48AY4361","c":"ashutosh"},{"t":"MH48AY4429","c":"ashutosh"},{"t":"MH40CM9639","c":"ashutosh"},{"t":"MP37GA1785","c":"ashutosh"},{"t":"MP37GA1786","c":"ashutosh"},{"t":"NL02Q4033","c":"ashutosh"},{"t":"NL01N6940","c":"ashutosh"},{"t":"NL01N7078","c":"ashutosh"},{"t":"TN88C3359","c":"ashutosh"},{"t":"HR55Q2233","c":"ashutosh"},{"t":"UP53ET4131","c":"ashutosh"},{"t":"HR55M2815","c":"ashutosh"},{"t":"TN88C5886","c":"ashutosh"},{"t":"UP53ET4128","c":"ashutosh"},{"t":"NL01N6949","c":"ashutosh"},{"t":"HR55Q2232","c":"ashutosh"},{"t":"TN88C5944","c":"ashutosh"},{"t":"UP53ET4124","c":"ashutosh"},{"t":"NL01N7071","c":"ashutosh"},{"t":"HR55Q2231","c":"ashutosh"},{"t":"TN88C3459","c":"ashutosh"},{"t":"UP53ET4137","c":"ashutosh"},{"t":"MP37GA2152","c":"ashutosh"},{"t":"AP31TH7653","c":"amit_coord"},{"t":"BR25G8397","c":"amit_coord"},{"t":"GJ06AU7423","c":"amit_coord"},{"t":"NL01Q6600","c":"amit_coord"},{"t":"KA01AH4270","c":"amit_coord"},{"t":"MH40AK7628","c":"amit_coord"},{"t":"MH40AK7629","c":"amit_coord"},{"t":"MH40AK7630","c":"amit_coord"},{"t":"MH40AK7631","c":"amit_coord"},{"t":"MH40AK7632","c":"amit_coord"},{"t":"MH40CD0428","c":"amit_coord"},{"t":"MH40CD0476","c":"amit_coord"},{"t":"MH04HS1971","c":"amit_coord"},{"t":"MH48AY4367","c":"amit_coord"},{"t":"MH43Y5820","c":"amit_coord"},{"t":"MH43CE1438","c":"amit_coord"},{"t":"MH43Y5826","c":"amit_coord"},{"t":"MH43Y5835","c":"amit_coord"},{"t":"MH43Y4707","c":"amit_coord"},{"t":"NL01N6955","c":"amit_coord"},{"t":"NL01AB5488","c":"amit_coord"},{"t":"NL01N7089","c":"amit_coord"},{"t":"NL01N7117","c":"amit_coord"},{"t":"NL01N6968","c":"amit_coord"},{"t":"NL01N7105","c":"amit_coord"},{"t":"NL01N7097","c":"amit_coord"},{"t":"NL01N7113","c":"amit_coord"},{"t":"NL01N6967","c":"amit_coord"},{"t":"NL01N7096","c":"amit_coord"},{"t":"NL01N7118","c":"amit_coord"},{"t":"NL01N7072","c":"amit_coord"},{"t":"NL01N7085","c":"amit_coord"},{"t":"NL01N7111","c":"amit_coord"},{"t":"NL01N6946","c":"amit_coord"},{"t":"NL01N7090","c":"amit_coord"},{"t":"NL01N7084","c":"amit_coord"},{"t":"NL01N7088","c":"amit_coord"},{"t":"NL01N7083","c":"amit_coord"},{"t":"NL01N7087","c":"amit_coord"},{"t":"AP31TH7647","c":"surendra"},{"t":"CG04MA8643","c":"surendra"},{"t":"CG04MA7901","c":"surendra"},{"t":"GJ06AX3742","c":"surendra"},{"t":"GJ06AV5897","c":"surendra"},{"t":"GJ06AX4970","c":"surendra"},{"t":"KA01AH4051","c":"surendra"},{"t":"MH40AK7634","c":"surendra"},{"t":"MH40AK7636","c":"surendra"},{"t":"MH40AK7637","c":"surendra"},{"t":"MH40CD0423","c":"surendra"},{"t":"MH40CD0427","c":"surendra"},{"t":"MH40CD0430","c":"surendra"},{"t":"MH40CD0499","c":"surendra"},{"t":"MH43CE1437","c":"surendra"},{"t":"MH48AY4366","c":"surendra"},{"t":"MH43CE1439","c":"surendra"},{"t":"MH48AY4434","c":"surendra"},{"t":"MH43Y4722","c":"surendra"},{"t":"MP37GA2388","c":"surendra"},{"t":"NL01AB5240","c":"surendra"},{"t":"NL01Q1532","c":"surendra"},{"t":"NL01N4596","c":"surendra"},{"t":"NL01N6969","c":"surendra"},{"t":"NL01N4630","c":"surendra"},{"t":"NL01N6948","c":"surendra"},{"t":"NL01Q1739","c":"surendra"},{"t":"NL01Q1738","c":"surendra"},{"t":"NL01N4612","c":"surendra"},{"t":"UP17T6761","c":"surendra"},{"t":"GJ06AV5598","c":"surendra"},{"t":"AP31TH7645","c":"jeevan"},{"t":"AP31TH7651","c":"jeevan"},{"t":"GJ06AV3096","c":"jeevan"},{"t":"GJ06AV3124","c":"jeevan"},{"t":"GJ06AV3334","c":"jeevan"},{"t":"GJ06AV5756","c":"jeevan"},{"t":"GJ06AV9722","c":"jeevan"},{"t":"GJ06AV9801","c":"jeevan"},{"t":"GJ06AX4891","c":"jeevan"},{"t":"KA01AH4240","c":"jeevan"},{"t":"KA01AH4035","c":"jeevan"},{"t":"KA01AH4042","c":"jeevan"},{"t":"KA01AH4047","c":"jeevan"},{"t":"KA01AH4050","c":"jeevan"},{"t":"KA01AH4260","c":"jeevan"},{"t":"KA01AH9301","c":"jeevan"},{"t":"MH04GF2943","c":"jeevan"},{"t":"MH43Y5808","c":"jeevan"},{"t":"MH43Y5817","c":"jeevan"},{"t":"MH43Y5829","c":"jeevan"},{"t":"MH43Y5838","c":"jeevan"},{"t":"MH43Y5847","c":"jeevan"},{"t":"MP37GA1998","c":"jeevan"},{"t":"MP37GA1782","c":"jeevan"},{"t":"MP37GA1997","c":"jeevan"},{"t":"MP37GA1783","c":"jeevan"},{"t":"MP37GA2038","c":"jeevan"},{"t":"MP37GA2160","c":"jeevan"},{"t":"MP37GA2166","c":"jeevan"},{"t":"MP37GA2169","c":"jeevan"},{"t":"NL01AA0906","c":"jeevan"},{"t":"NL01AA0907","c":"jeevan"},{"t":"NL01AA0908","c":"jeevan"},{"t":"NL01AB5245","c":"jeevan"},{"t":"NL01AB5246","c":"jeevan"},{"t":"NL01N4636","c":"jeevan"},{"t":"RJ09GC1060","c":"jeevan"},{"t":"RJ09GC1061","c":"jeevan"},{"t":"TN88C3259","c":"jeevan"},{"t":"UP53ET4138","c":"jeevan"},{"t":"UP53ET4126","c":"jeevan"},{"t":"UP53ET4136","c":"jeevan"},{"t":"TN88C5865","c":"jeevan"},{"t":"UP53ET4132","c":"jeevan"},{"t":"UP53ET4153","c":"jeevan"},{"t":"AP31TH7654","c":"jeevan"},{"t":"NL01N7119","c":"mandeep"},{"t":"UP15ET4145","c":"mandeep"},{"t":"NL01N6970","c":"mandeep"},{"t":"NL01N6954","c":"mandeep"},{"t":"UP53ET4127","c":"mandeep"},{"t":"AP31TH7643","c":"mandeep"},{"t":"AP31TH7644","c":"mandeep"},{"t":"AP31TH7650","c":"mandeep"},{"t":"AP31TH7665","c":"mandeep"},{"t":"AP31TH7670","c":"mandeep"},{"t":"AP31TH7671","c":"mandeep"},{"t":"CG07BL2871","c":"mandeep"},{"t":"CG07BL2873","c":"mandeep"},{"t":"CG07BL2875","c":"mandeep"},{"t":"CG07BL2876","c":"mandeep"},{"t":"CG07BL2877","c":"mandeep"},{"t":"GJ06AV8549","c":"mandeep"},{"t":"HR55M2819","c":"mandeep"},{"t":"HR55Q2227","c":"mandeep"},{"t":"HR55Q3822","c":"mandeep"},{"t":"KA01AH4041","c":"mandeep"},{"t":"KA01AH4043","c":"mandeep"},{"t":"KA01AH8362","c":"mandeep"},{"t":"KA01AH8364","c":"mandeep"},{"t":"KA01AH8365","c":"mandeep"},{"t":"KA01AH8367","c":"mandeep"},{"t":"KA01AH8370","c":"mandeep"},{"t":"KA01AH8372","c":"mandeep"},{"t":"KA01AH8373","c":"mandeep"},{"t":"KA01AH8374","c":"mandeep"},{"t":"KA01AH9310","c":"mandeep"},{"t":"MH43Y5850","c":"mandeep"},{"t":"MH48AY4363","c":"mandeep"},{"t":"MH48AY4365","c":"mandeep"},{"t":"MH48AY4430","c":"mandeep"},{"t":"MH48AY4432","c":"mandeep"},{"t":"MH48AY4433","c":"mandeep"},{"t":"MP37GA2035","c":"mandeep"},{"t":"NL01AD4592","c":"mandeep"},{"t":"NL01AD4793","c":"mandeep"},{"t":"NL01AD4794","c":"mandeep"},{"t":"NL01N4600","c":"mandeep"},{"t":"UP17T6765","c":"mandeep"},{"t":"KA01AH4045","c":"dipendra"},{"t":"MP04HE4281","c":"dipendra"},{"t":"NL01N6947","c":"dipendra"},{"t":"TN88C5873","c":"dipendra"},{"t":"TN88C5882","c":"dipendra"},{"t":"UP53ET4144","c":"dipendra"},{"t":"UP53ET4147","c":"dipendra"},{"t":"NL01N6961","c":"dipendra"},{"t":"NL01N6962","c":"dipendra"},{"t":"NL01N6963","c":"dipendra"},{"t":"NL01N6964","c":"dipendra"},{"t":"NL01N7073","c":"dipendra"},{"t":"NL01N7076","c":"dipendra"},{"t":"NL01N7077","c":"dipendra"},{"t":"NL01N7082","c":"dipendra"},{"t":"NL01N7086","c":"dipendra"},{"t":"NL01N7092","c":"dipendra"},{"t":"NL01N7093","c":"dipendra"},{"t":"NL01N7094","c":"dipendra"},{"t":"NL01N7098","c":"dipendra"},{"t":"NL01N7103","c":"dipendra"},{"t":"NL01N7104","c":"dipendra"},{"t":"NL01N7109","c":"dipendra"},{"t":"NL01N7112","c":"dipendra"},{"t":"NL01N7115","c":"dipendra"},{"t":"NL01N7116","c":"dipendra"},{"t":"NL01N7123","c":"dipendra"},{"t":"NL01Q0536","c":"dipendra"},{"t":"NL01Q5044","c":"dipendra"},{"t":"MH04GF8285","c":"dipendra"},{"t":"TN88C5941","c":"dipendra"},{"t":"MH04HY0769","c":"dipendra"},{"t":"MH04HY0761","c":"dipendra"},{"t":"MH04HY0762","c":"dipendra"},{"t":"MH04HY0765","c":"dipendra"},{"t":"UP53ET4125","c":"dipendra"},{"t":"NL01N7095","c":"dipendra"},{"t":"NL01N6951","c":"dipendra"},{"t":"KA01AH4062","c":"dipendra"},{"t":"AP31TH7652","c":"dipendra"},{"t":"HR55Q2228","c":"dipendra"},{"t":"HR55Q2229","c":"dipendra"},{"t":"MP37GA2168","c":"dipendra"},{"t":"TN88C6013","c":"dipendra"},{"t":"UP53ET4135","c":"dipendra"},{"t":"UP53ET4140","c":"dipendra"},{"t":"UP53ET4154","c":"dipendra"},{"t":"NL01N6952","c":"dipendra"},{"t":"GJ06BV2564","c":"rakesh"},{"t":"GJ06BV2711","c":"rakesh"},{"t":"GJ06BV2733","c":"rakesh"},{"t":"GJ06BV2762","c":"rakesh"},{"t":"GJ06BV2818","c":"rakesh"},{"t":"GJ06BV2914","c":"rakesh"},{"t":"GJ06BV2925","c":"rakesh"},{"t":"GJ06BV2953","c":"rakesh"},{"t":"GJ06BV2972","c":"rakesh"},{"t":"GJ06BV3019","c":"rakesh"},{"t":"GJ06BV3073","c":"rakesh"},{"t":"GJ06BV3126","c":"rakesh"},{"t":"GJ06BV3140","c":"rakesh"},{"t":"GJ06BV3155","c":"rakesh"},{"t":"GJ06BV3165","c":"rakesh"},{"t":"GJ06BV3189","c":"rakesh"},{"t":"GJ06BV3191","c":"rakesh"},{"t":"GJ06BV3258","c":"rakesh"},{"t":"GJ06BV3271","c":"rakesh"},{"t":"GJ06BV3273","c":"rakesh"},{"t":"GJ06BV3323","c":"rakesh"},{"t":"GJ06BV3325","c":"rakesh"},{"t":"GJ06BV3338","c":"rakesh"},{"t":"GJ06BV3348","c":"rakesh"},{"t":"GJ06BV3451","c":"rakesh"},{"t":"GJ06BV3453","c":"rakesh"},{"t":"GJ06BV3454","c":"rakesh"},{"t":"GJ06BV3455","c":"rakesh"},{"t":"GJ06BV3474","c":"rakesh"},{"t":"GJ06BV3497","c":"rakesh"},{"t":"GJ15AT7549","c":"rakesh"},{"t":"GJ06BV3491","c":"rakesh"},{"t":"GJ06BV2901","c":"rakesh"},{"t":"GJ06BV2996","c":"rakesh"},{"t":"GJ06BV2637","c":"rakesh"},{"t":"GJ06BV2662","c":"rakesh"},{"t":"GJ06BV2756","c":"rakesh"},{"t":"GJ06BV2885","c":"rakesh"},{"t":"GJ06BV3031","c":"rakesh"},{"t":"GJ06BV3214","c":"rakesh"},{"t":"GJ06BV3420","c":"rakesh"},{"t":"GJ06BV3476","c":"rakesh"},{"t":"MH40CD0429","c":"rakesh"},{"t":"GJ06BV2580","c":"rakesh"},{"t":"GJ06BV2609","c":"rakesh"},{"t":"GJ06BV2617","c":"rakesh"},{"t":"GJ06BV2626","c":"rakesh"},{"t":"GJ06BV2779","c":"rakesh"},{"t":"GJ06BV2798","c":"rakesh"},{"t":"GJ06BV2868","c":"rakesh"},{"t":"GJ06BV3237","c":"rakesh"},{"t":"GJ06BV3463","c":"rakesh"},{"t":"NL01Q9359","c":"ritik"},{"t":"GJ06AU2946","c":"ritik"},{"t":"MH43U8824","c":"ritik"},{"t":"MH04FP7302","c":"ritik"},{"t":"MH04HY9512","c":"ritik"},{"t":"MH04HY9539","c":"ritik"},{"t":"MH40BL3579","c":"ritik"},{"t":"MH40BL3654","c":"ritik"},{"t":"MH40BL3655","c":"ritik"},{"t":"MH40BL4427","c":"ritik"},{"t":"MP20HB5988","c":"ritik"},{"t":"MP20HB5989","c":"ritik"},{"t":"NL01N3894","c":"ritik"},{"t":"NL01N4503","c":"ritik"},{"t":"NL01N4505","c":"ritik"},{"t":"NL01N4875","c":"ritik"},{"t":"NL01Q5316","c":"ritik"},{"t":"NL01Q9358","c":"ritik"},{"t":"NL01N7081","c":"ritik"},{"t":"NL01N7102","c":"ritik"},{"t":"NL01N7110","c":"ritik"},{"t":"GJ06AX4904","c":"ritik"},{"t":"GJ06AX5293","c":"ritik"},{"t":"HR55Q2230","c":"ritik"},{"t":"KA01AH4046","c":"ritik"},{"t":"KA01AH4052","c":"ritik"},{"t":"KA01AH4060","c":"ritik"},{"t":"KA01AH4170","c":"ritik"},{"t":"MP04HE4282","c":"ritik"},{"t":"MP04HE4283","c":"ritik"},{"t":"MP04HE4405","c":"ritik"},{"t":"MP37GA2036","c":"ritik"},{"t":"NL01AB5241","c":"ritik"},{"t":"NL01AB5242","c":"ritik"},{"t":"NL01AB5243","c":"ritik"},{"t":"NL01AB5244","c":"ritik"},{"t":"NL01N4608","c":"ritik"},{"t":"NL01N4611","c":"ritik"},{"t":"NL01N4621","c":"ritik"},{"t":"NL01N7216","c":"ritik"},{"t":"GJ06AX5262","c":"sanjay"},{"t":"GJ06AV2133","c":"sanjay"},{"t":"GJ06AU7425","c":"sanjay"},{"t":"GJ06AU7426","c":"sanjay"},{"t":"GJ06AV9643","c":"sanjay"},{"t":"GJ06AX3617","c":"sanjay"},{"t":"GJ06AX3623","c":"sanjay"},{"t":"GJ06AX3642","c":"sanjay"},{"t":"GJ06AX3841","c":"sanjay"},{"t":"GJ06AX4565","c":"sanjay"},{"t":"GJ06AX4742","c":"sanjay"},{"t":"GJ06AX4849","c":"sanjay"},{"t":"GJ06AX7143","c":"sanjay"},{"t":"KA01AM0147","c":"sanjay"},{"t":"KA01AK5737","c":"sanjay"},{"t":"KA01AB5929","c":"sanjay"},{"t":"KA01AK0211","c":"sanjay"},{"t":"KA01AK5738","c":"sanjay"},{"t":"KA01AK5739","c":"sanjay"},{"t":"KA01AL1164","c":"sanjay"},{"t":"KA01AL1566","c":"sanjay"},{"t":"KA01AL7967","c":"sanjay"},{"t":"KA01AM2816","c":"sanjay"},{"t":"KA01AM2817","c":"sanjay"},{"t":"KA21A2530","c":"sanjay"},{"t":"KA21A3686","c":"sanjay"},{"t":"KA52B2075","c":"sanjay"},{"t":"KA01AL7965","c":"sanjay"},{"t":"KA01AL7966","c":"sanjay"},{"t":"KA01AL7968","c":"sanjay"},{"t":"MH04EY9003","c":"sanjay"},{"t":"MH04KU1210","c":"sanjay"},{"t":"MH40BL3656","c":"sanjay"},{"t":"MH40BL8122","c":"sanjay"},{"t":"MH40BL8123","c":"sanjay"},{"t":"MH40CD0478","c":"sanjay"},{"t":"MH04BU5446","c":"sanjay"},{"t":"MH04H6131","c":"sanjay"},{"t":"MH06AC9128","c":"sanjay"},{"t":"MH40CD0477","c":"sanjay"},{"t":"MH43Y5802","c":"sanjay"},{"t":"MP37GA2151","c":"sanjay"},{"t":"RJ27GD3187","c":"sanjay"},{"t":"TS08UE5956","c":"sanjay"},{"t":"TS12UB9676","c":"sanjay"},{"t":"TS12UB9677","c":"sanjay"},{"t":"GJ06AU5676","c":"sanjay"},{"t":"GJ06AX3829","c":"sanjay"},{"t":"MP13H0894","c":"sanjay"},{"t":"MP40HA0196","c":"sanjay"},{"t":"MH04HY0767","c":"sanjay"},{"t":"MP37GA2156","c":"sanjay"},{"t":"NL01N4590","c":"yogesh"},{"t":"NL01N4591","c":"yogesh"},{"t":"NL01N4593","c":"yogesh"},{"t":"NL01N4595","c":"yogesh"},{"t":"NL01N4603","c":"yogesh"},{"t":"NL01N4604","c":"yogesh"},{"t":"NL01N4605","c":"yogesh"},{"t":"NL01N4606","c":"yogesh"},{"t":"NL01N4607","c":"yogesh"},{"t":"NL01N4610","c":"yogesh"},{"t":"NL01N4613","c":"yogesh"},{"t":"NL01N4614","c":"yogesh"},{"t":"NL01N4615","c":"yogesh"},{"t":"NL01N4617","c":"yogesh"},{"t":"NL01N4618","c":"yogesh"},{"t":"NL01N4619","c":"yogesh"},{"t":"NL01N4620","c":"yogesh"},{"t":"NL01N4622","c":"yogesh"},{"t":"NL01N4623","c":"yogesh"},{"t":"NL01N4624","c":"yogesh"},{"t":"NL01N4626","c":"yogesh"},{"t":"NL01N4627","c":"yogesh"},{"t":"NL01N4629","c":"yogesh"},{"t":"NL01N4632","c":"yogesh"},{"t":"NL01N4634","c":"yogesh"},{"t":"NL01N4635","c":"yogesh"},{"t":"NL01N4637","c":"yogesh"},{"t":"NL01N4639","c":"yogesh"},{"t":"NL01N6950","c":"yogesh"},{"t":"NL01N6953","c":"yogesh"},{"t":"NL01N6965","c":"yogesh"},{"t":"NL01N6966","c":"yogesh"},{"t":"NL01Q0535","c":"yogesh"},{"t":"NL01AD4593","c":"yogesh"}];

async function restoreAllAssignments(){
  if(currentUser.role!=='admin'){ toast('Only admin can restore','var(--red)'); return; }
  if(!confirm('This will restore ALL 430 vehicle-coordinator assignments to the original mapping from TANKER_LIST-_ALDS.xlsx.\n\nAny current assignments will be overwritten.\n\nContinue?')) return;
  
  document.getElementById('restoreAssignBtn').textContent='⏳ Restoring...';
  document.getElementById('restoreAssignBtn').disabled=true;
  
  const assignments = ORIG_ASSIGN.map(a => ({ truckNo: a.t, coordinatorUsername: a.c }));
  
  try {
    const data = await api('/api/assignments/restore','POST',{ assignments });
    if(data.success){
      toast('✅ Restored ' + data.restored + ' assignments');
      loadAssignments();
      refreshVehicles();
    } else {
      toast(data.error||'Failed','var(--red)');
    }
  } catch(e){
    toast('Restore failed','var(--red)');
    console.error(e);
  }
  
  document.getElementById('restoreAssignBtn').textContent='🔄 Restore Original';
  document.getElementById('restoreAssignBtn').disabled=false;
}

async function bulkAssign(){
  if(currentUser.role!=='admin'){ toast('Please contact Admin — Sunny Gupta to modify assignments','var(--red)'); return; }
  const coordId=document.getElementById('assignCoord').value;
  if(!coordId){toast('Select a coordinator first','var(--red)');return}
  if(!assignSelected.size){toast('Select vehicles first','var(--red)');return}
  if(!confirm(`Assign ${assignSelected.size} vehicles to this coordinator?\n\nYou can undo this within 8 seconds.`))return;
  const data=await api('/api/assignments','POST',{truckNos:[...assignSelected],coordinatorId:coordId});
  if(data.success){toast(`${data.count} vehicles assigned`,null,data.actionId);assignSelected.clear();loadAssignments();refreshVehicles();}
}

async function bulkUnassign(){
  if(currentUser.role!=='admin'){ toast('Please contact Admin — Sunny Gupta to modify assignments','var(--red)'); return; }
  if(!assignSelected.size){toast('Select vehicles first','var(--red)');return}
  if(!confirm(`Remove assignments for ${assignSelected.size} vehicles?\n\nYou can undo this within 8 seconds.`))return;
  const data=await api('/api/assignments/remove','POST',{truckNos:[...assignSelected]});
  if(data.success){toast(`${data.removed} assignments removed`,null,data.actionId);assignSelected.clear();loadAssignments();refreshVehicles();}
}

// ===== VEHICLE MASTER =====
async function loadMaster(){
  const btn=document.getElementById('btnReplaceMaster');
  if(btn) btn.style.display=(currentUser && currentUser.role==='admin')?'inline-flex':'none';
  const data=await api('/api/vehicle-master');
  if(!data.success)return;
  document.getElementById('masterList').innerHTML=`<table class="tbl"><thead><tr><th>Sr</th><th>Vehicle</th><th>Dept</th><th>Platform</th><th>Plant</th><th>Region</th><th>Capacity</th><th>Driver</th><th>Phone</th><th>Storage</th></tr></thead><tbody>`+
    data.vehicles.map((v,idx)=>`<tr><td style="font-size:10px;color:var(--text3);font-weight:700">${idx+1}</td><td class="mono" style="font-weight:700">${escapeHtml(v.truckNo)}</td><td>${escapeHtml(v.department||'—')}</td><td>${escapeHtml(v.gpsVendor||'—')}</td><td>${escapeHtml(v.plant||'—')}</td><td>${escapeHtml(v.region||'—')}</td><td>${escapeHtml(v.capacity||'—')}</td><td>${escapeHtml(v.driverName||'—')}</td><td class="mono">${escapeHtml(v.driverPhone||'—')}</td><td>${(v.convertStorage===true||String(v.convertStorage).toLowerCase()==='yes')?'🏬 Yes':'—'}</td></tr>`).join('')+
    '</tbody></table>';
}

// ===== STAGE C: sample template + full-replace master upload =====
const MASTER_COLUMNS=['truckNo','department','gpsVendor','plant','region','capacity','fuelType','driverName','driverPhone','model','runningStatus','convertStorage'];

function downloadSampleMaster(){
  const examples=[
    {truckNo:'MH40AB1234',department:'ALDS',gpsVendor:'BLACKBUCK',plant:'Kalmeshwar',region:'West',capacity:'Bigg Vehicle (200 Cylinders)',fuelType:'LPG',driverName:'Ramesh Kumar',driverPhone:'9876543210',model:'Tata LPT 1613',runningStatus:'Operational',convertStorage:'No'},
    {truckNo:'KA05AF7267',department:'PCD',gpsVendor:'WHEELSEYE',plant:'Nelmangla',region:'South',capacity:'Bigg Vehicle (200 Cylinders)',fuelType:'Diesel',driverName:'',driverPhone:'',model:'',runningStatus:'Operational',convertStorage:'No'}
  ];
  const ws=XLSX.utils.json_to_sheet(examples,{header:MASTER_COLUMNS});
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'VehicleMaster');
  XLSX.writeFile(wb,'Wheelon_VehicleMaster_TEMPLATE.xlsx');
  toast('Sample template downloaded','var(--green)');
}

async function replaceMasterUpload(input){
  const file=input.files[0]; if(!file) return;
  const reader=new FileReader();
  reader.onload=async function(e){
    let rows;
    try{ const wb=XLSX.read(new Uint8Array(e.target.result),{type:'array'}); rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]); }
    catch(err){ toast('Could not read that file','var(--red)'); input.value=''; return; }
    if(!rows||!rows.length){ toast('No rows found in the file','var(--red)'); input.value=''; return; }
    const keys=Object.keys(rows[0]||{});
    const f=(...n)=>keys.find(k=>n.some(x=>k.toLowerCase().replace(/[_\s-]/g,'').includes(x)));
    const c={t:f('truckno','vehicleno','vehicle','registration'),dep:f('department','dept'),g:f('gpsvendor','vendor','platform'),pl:f('plant'),rg:f('region'),cap:f('capacity'),fu:f('fueltype','fuel'),d:f('drivername','driver'),p:f('driverphone','phone','mobile'),m:f('model'),rs:f('runningstatus','running'),cs:f('convertstorage','storage')};
    if(!c.t||!c.dep||!c.g){ toast('File must have truckNo, department and gpsVendor columns','var(--red)'); input.value=''; return; }
    const vehicles=rows.map(r=>({
      truckNo:String(r[c.t]||'').trim().toUpperCase(),
      department:String(r[c.dep]||'').trim().toUpperCase(),
      gpsVendor:String(r[c.g]||'').trim().toUpperCase(),
      plant:r[c.pl]||'',region:r[c.rg]||'',capacity:r[c.cap]||'',fuelType:r[c.fu]||'',
      driverName:r[c.d]||'',driverPhone:String(r[c.p]||''),model:r[c.m]||'',runningStatus:r[c.rs]||'',
      convertStorage:['yes','y','true','1'].includes(String(r[c.cs]||'').trim().toLowerCase())
    })).filter(v=>v.truckNo && v.truckNo!=='UNDEFINED');
    if(!vehicles.length){ toast('No valid rows (each needs a truckNo)','var(--red)'); input.value=''; return; }
    const bad=vehicles.filter(v=>(v.department!=='ALDS'&&v.department!=='PCD')||(v.gpsVendor!=='BLACKBUCK'&&v.gpsVendor!=='WHEELSEYE'));
    if(bad.length){ toast(bad.length+' row(s) have an invalid department or gpsVendor — must be ALDS/PCD and BLACKBUCK/WHEELSEYE','var(--red)'); input.value=''; return; }
    const ok=window.confirm('Replace the ENTIRE vehicle master?\n\nThe current master ('+ (allVehicles?allVehicles.length:'?') +' vehicles) will be BACKED UP, then replaced with '+vehicles.length+' vehicles from this file.\n\nProceed?');
    if(!ok){ input.value=''; return; }
    toast('Replacing master…','var(--text3)');
    const data=await api('/api/vehicle-master/replace','POST',{vehicles});
    if(data && data.success){
      toast('Master replaced: '+data.replaced+' vehicles (previous '+data.backedUp+' backed up)','var(--green)');
      loadMaster(); refreshVehicles();
    } else {
      toast((data&&data.error)||'Replace failed','var(--red)');
    }
    input.value='';
  };
  reader.readAsArrayBuffer(file);
}

async function saveMasterVehicle(){
  const truckNo=document.getElementById('vmTruck').value.trim().toUpperCase();
  if(!truckNo){toast('Enter vehicle number','var(--red)');return}
  var vmPh=document.getElementById('vmPhone').value;
  if(vmPh && !isValidPhone(vmPh)){toast('Driver phone must be a 10-digit number','var(--red)');return;}
  await api('/api/vehicle-master','POST',{
    truckNo,model:document.getElementById('vmModel').value,capacity:document.getElementById('vmCap').value,
    driverName:document.getElementById('vmDriver').value,driverPhone:fmtPhone(vmPh)
  });
  toast('Saved');loadMaster();['vmTruck','vmModel','vmCap','vmDriver','vmPhone'].forEach(id=>document.getElementById(id).value='');
}

async function bulkUploadMaster(input){
  const file=input.files[0];if(!file)return;
  const reader=new FileReader();
  reader.onload=async function(e){
    const wb=XLSX.read(new Uint8Array(e.target.result),{type:'array'});
    const rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
    const keys=Object.keys(rows[0]||{});
    const f=(...n)=>keys.find(k=>n.some(x=>k.toLowerCase().replace(/[_\s-]/g,'').includes(x)));
    const c={t:f('vehicleno','truckno','vehicle','registration'),m:f('model','vehiclemodel'),cap:f('capacity'),d:f('drivername','driver'),p:f('phone','driverphone','mobile')};
    const vehicles=rows.map(r=>({truckNo:String(r[c.t]||'').trim().toUpperCase(),model:r[c.m]||'',capacity:r[c.cap]||'',driverName:r[c.d]||'',driverPhone:String(r[c.p]||'')})).filter(v=>v.truckNo&&v.truckNo!=='UNDEFINED');
    if(!vehicles.length){toast('No valid data found','var(--red)');return}
    const data=await api('/api/vehicle-master/bulk','POST',{vehicles});
    if(data.success){toast(`${data.count} vehicles imported`);loadMaster();}
  };reader.readAsArrayBuffer(file);
}

async function exportMaster(){
  const data=await api('/api/vehicle-master');
  if(!data.success||!data.vehicles.length){toast('No data','var(--red)');return}
  const ws=XLSX.utils.json_to_sheet(data.vehicles.map(v=>({'Vehicle No':v.truckNo,Model:v.model,Capacity:v.capacity,'Driver Name':v.driverName,Phone:v.driverPhone})));
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Master');
  XLSX.writeFile(wb,'Wheelon_VehicleMaster.xlsx');
}

// ===== MOD 2: COLUMN-SELECT REPORT DOWNLOAD =====
function openReportModal(source){
  reportSource=source||'dashboard';
  const modal=document.getElementById('reportModal');
  renderReportColumns();
  modal.classList.add('show');
}

function closeReportModal(){
  document.getElementById('reportModal').classList.remove('show');
}

function renderReportColumns(){
  document.getElementById('reportColumns').innerHTML=REPORT_COLUMNS.map(c=>{
    const checked=selectedReportCols.has(c.key);
    return `<label class="modal-check ${checked?'checked':''}" onclick="setTimeout(()=>{const cb=this.querySelector('input');toggleReportCol('${c.key}',cb.checked);this.classList.toggle('checked',cb.checked)},0)">
      <input type="checkbox" ${checked?'checked':''} style="accent-color:var(--primary)">
      ${c.label}
    </label>`;
  }).join('');
}

function toggleReportCol(key,checked){
  if(checked) selectedReportCols.add(key);
  else selectedReportCols.delete(key);
}

function reportSelectAll(val){
  if(val) REPORT_COLUMNS.forEach(c=>selectedReportCols.add(c.key));
  else selectedReportCols.clear();
  renderReportColumns();
}

function downloadWithColumns(){
  if(!selectedReportCols.size){toast('Select at least one column','var(--red)');return}

  // Get filtered vehicles based on current view
  let data=allVehicles;
  const cf=document.getElementById('dashCoordFilter').value;
  const f=document.getElementById('dashFilter').value;
  if(f!=='all') data=data.filter(v=>v.status===f);
  if(cf==='unassigned') data=data.filter(v=>!v.coordinatorName);
  else if(cf!=='all') data=data.filter(v=>v.coordinator && v.coordinator.toString()===cf);

  if(!data.length){toast('No data to export','var(--red)');return}

  // Map columns
  const colMap = {
    truckNo:'Vehicle No', status:'Status', speed:'Speed (km/h)',
    distToday:'Distance Today (km)', address:'Location', ignition:'Ignition',
    signal:'Signal', lastUpdate:'Last Update', coordinatorName:'Coordinator',
    driver:'Driver Name', driverPhone:'Driver Phone',
    vehicleModel:'Vehicle Model', capacity:'Capacity'
  };

  const cols=[...selectedReportCols];
  const rows=data.map(v=>{
    const row={};
    cols.forEach(k=>{ row[colMap[k]||k]=v[k]||''; });
    return row;
  });

  const ws=XLSX.utils.json_to_sheet(rows);
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,'Fleet Report');
  
  const coordName=cf!=='all'&&cf!=='unassigned'?'_'+allCoordinators.find(c=>c._id===cf)?.name||'':'';
  XLSX.writeFile(wb,`Wheelon_Report${coordName}_${new Date().toISOString().slice(0,10)}.xlsx`);
  toast('Report downloaded');
  closeReportModal();
}

// Click outside modal to close
document.getElementById('reportModal').addEventListener('click',function(e){
  if(e.target===this)closeReportModal();
});

// ===== KM SNAPSHOT FUNCTIONS =====
let kmReportData = [];
let kmReportFiltered = [];

function initSnapshotPanel(){
  const today = new Date();
  const week = new Date(today);
  week.setDate(week.getDate() - 7);
  document.getElementById('snapTo').value = today.toISOString().slice(0,10);
  document.getElementById('snapFrom').value = week.toISOString().slice(0,10);
  
  // Populate coordinator filter
  const sel = document.getElementById('snapCoordFilter');
  sel.innerHTML = '<option value="all">All Coordinators</option>' +
    allCoordinators.map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join('');
  
  // Admin-only features
  if(currentUser.role==='admin'){
    document.getElementById('snapTriggerBtn').style.display='inline-block';
    document.getElementById('snapLogCard').style.display='block';
    loadSnapshotLogs();
  } else {
    document.getElementById('snapTriggerBtn').style.display='none';
    document.getElementById('snapLogCard').style.display='none';
  }
}

function setSnapRange(days){
  const today = new Date();
  const from = new Date(today);
  from.setDate(from.getDate() - (days - 1));
  document.getElementById('snapTo').value = today.toISOString().slice(0,10);
  document.getElementById('snapFrom').value = from.toISOString().slice(0,10);
  loadKmReport();
}

async function loadKmReport(){
  const from = document.getElementById('snapFrom').value;
  const to = document.getElementById('snapTo').value;
  if(!from || !to){ toast('Select both dates','var(--red)'); return; }
  
  document.getElementById('snapSummary').innerHTML = '<span style="color:var(--primary)">Loading...</span>';
  
  try {
    const r = await fetch(`/api/km-report?from=${from}&to=${to}`, { cache:'no-store', headers:{ 'Authorization':'Bearer '+authToken } });
    const data = await r.json();
    if(!data.success){ toast(data.error||'Failed','var(--red)'); return; }
    
    kmReportData = data.report;
    // Reset filters
    document.getElementById('snapCoordFilter').value = 'all';
    document.getElementById('snapVehicleSearch').value = '';
    filterKmReport();
    
  } catch(e) {
    toast('Error loading report','var(--red)');
    console.error(e);
  }
}

function filterKmReport(){
  const coordFilter = document.getElementById('snapCoordFilter').value;
  const searchQ = (document.getElementById('snapVehicleSearch').value||'').toUpperCase();
  const from = document.getElementById('snapFrom').value;
  const to = document.getElementById('snapTo').value;
  
  let filtered = kmReportData;
  
  if(coordFilter !== 'all'){
    filtered = filtered.filter(v => v.coordinatorName === coordFilter);
  }
  if(searchQ){
    filtered = filtered.filter(v => v.truckNo.toUpperCase().includes(searchQ));
  }
  
  kmReportFiltered = filtered;
  
  const totalKm = filtered.reduce((s,v) => s + v.totalKm, 0);
  const isFiltered = coordFilter !== 'all' || searchQ;
  const filterLabel = isFiltered ? ' (filtered)' : '';
  
  document.getElementById('snapSummary').innerHTML = `
    <span style="font-weight:700;color:var(--text1)">${filtered.length} vehicles${filterLabel}</span> &nbsp;|&nbsp;
    <span style="font-weight:700;color:var(--green)">${Math.round(totalKm).toLocaleString()} km total</span> &nbsp;|&nbsp;
    <span style="color:var(--text3)">${from} to ${to}</span>
    ${isFiltered ? `&nbsp;|&nbsp; <span style="color:var(--primary);cursor:pointer;font-weight:700" onclick="document.getElementById('snapCoordFilter').value='all';document.getElementById('snapVehicleSearch').value='';filterKmReport()">✕ Clear filter</span>` : ''}
  `;
  
  if(!filtered.length){
    document.getElementById('kmReportBody').innerHTML = `
      <div style="text-align:center;padding:40px;color:var(--text3);font-size:13px">
        No data found.${isFiltered?' Try clearing filters.':''}
      </div>`;
    return;
  }
  
  let html = `<table class="tbl"><thead><tr>
    <th>Sr</th><th>Vehicle No</th><th>Coordinator</th><th>Total KM</th><th>Days Tracked</th><th>Avg KM/Day</th>
    <th>Daily Breakdown</th></tr></thead><tbody>`;
  
  filtered.forEach((v, idx) => {
    const barMax = Math.max(...v.dailyData.map(d=>d.km), 1);
    const bars = v.dailyData.sort((a,b)=>a.date.localeCompare(b.date)).map(d => {
      const pct = Math.max((d.km/barMax)*100, 2);
      const color = d.km > 0 ? 'var(--green)' : 'var(--border)';
      return `<div title="${escapeHtml(d.date)}: ${escapeHtml(d.km)} km (${escapeHtml(d.status)})" style="display:inline-block;width:14px;height:${pct*0.3}px;min-height:3px;background:${color};border-radius:2px;margin-right:2px;vertical-align:bottom;cursor:help"></div>`;
    }).join('');

    html += `<tr>
      <td style="font-size:10px;color:var(--text3);font-weight:700">${idx+1}</td>
      <td class="mono">${escapeHtml(v.truckNo)}</td>
      <td>${v.coordinatorName?escapeHtml(v.coordinatorName):'<span style="color:var(--text3)">—</span>'}</td>
      <td style="font-weight:700;color:var(--green)">${Math.round(v.totalKm)} km</td>
      <td>${v.days}</td>
      <td>${v.avgKmPerDay} km</td>
      <td style="white-space:nowrap">${bars}</td>
    </tr>`;
  });
  html += '</tbody></table>';
  document.getElementById('kmReportBody').innerHTML = html;
}

async function triggerSnapshot(){
  if(!confirm('Take a manual KM snapshot now? This saves today\'s distance data for all vehicles.')) return;
  
  document.getElementById('snapTriggerBtn').textContent = '⏳ Taking snapshot...';
  document.getElementById('snapTriggerBtn').disabled = true;
  
  try {
    const r = await fetch('/api/snapshot/trigger', { method:'POST', headers:{ 'Authorization':'Bearer '+authToken } });
    const data = await r.json();
    if(data.success){
      toast(`Snapshot saved: ${data.vehiclesSnapped} vehicles for ${data.date}`);
      loadKmReport();
      loadSnapshotLogs();
    } else {
      toast(data.error||'Failed','var(--red)');
    }
  } catch(e) {
    toast('Snapshot failed','var(--red)');
  }
  
  document.getElementById('snapTriggerBtn').textContent = '⚡ Take Snapshot Now';
  document.getElementById('snapTriggerBtn').disabled = false;
}

async function loadSnapshotLogs(){
  try {
    const r = await fetch('/api/snapshot/logs', { cache:'no-store', headers:{ 'Authorization':'Bearer '+authToken } });
    const data = await r.json();
    if(!data.success) return;
    
    if(!data.logs.length){
      document.getElementById('snapLogs').innerHTML = '<div style="padding:20px;text-align:center;color:var(--text3);font-size:12px">No snapshots taken yet. First snapshot will run tonight at 11:55 PM IST.</div>';
      return;
    }
    
    let html = '<table class="tbl"><thead><tr><th>Date</th><th>Vehicles</th><th>Type</th><th>Captured At</th></tr></thead><tbody>';
    data.logs.forEach(l => {
      const type = l.manual ? `<span class="badge badge-amber">Manual</span> by ${escapeHtml(l.triggeredBy)}` : '<span class="badge badge-green">Auto</span>';
      html += `<tr><td class="mono">${escapeHtml(l.date)}</td><td>${escapeHtml(l.vehicleCount)}</td><td>${type}</td><td>${escapeHtml(new Date(l.capturedAt).toLocaleString('en-IN'))}</td></tr>`;
    });
    html += '</tbody></table>';
    document.getElementById('snapLogs').innerHTML = html;
  } catch(e) { console.error(e); }
}

function exportKmReport(){
  const exportData = kmReportFiltered.length ? kmReportFiltered : kmReportData;
  if(!exportData.length){ toast('Load a report first','var(--red)'); return; }
  
  const coordFilter = document.getElementById('snapCoordFilter').value;
  const rows = [];
  exportData.forEach((v, idx) => {
    const row = { 'Sr': idx+1, 'Vehicle No': v.truckNo, 'Coordinator': v.coordinatorName, 'Total KM': Math.round(v.totalKm), 'Days Tracked': v.days, 'Avg KM/Day': v.avgKmPerDay };
    v.dailyData.sort((a,b)=>a.date.localeCompare(b.date)).forEach(d => { row[d.date] = d.km; });
    rows.push(row);
  });
  
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'KM Report');
  const from = document.getElementById('snapFrom').value;
  const to = document.getElementById('snapTo').value;
  const suffix = coordFilter !== 'all' ? `_${coordFilter}` : '';
  XLSX.writeFile(wb, `Wheelon_KM_Report_${from}_to_${to}${suffix}.xlsx`);
  toast(`KM report exported (${exportData.length} vehicles)`);
}

// ===== AUTO-RESTORE SESSION ON PAGE LOAD =====
async function restoreSession(){
  try {
    const savedToken = localStorage.getItem('wheelon_token');
    const savedUser = localStorage.getItem('wheelon_user');
    if(!savedToken || !savedUser) return false;
    
    authToken = savedToken;
    // Verify token is still valid
    const r = await fetch('/api/me', { cache:'no-store', headers:{ 'Authorization':'Bearer '+authToken } });
    const data = await r.json();
    if(!data.success){ 
      localStorage.removeItem('wheelon_token'); 
      localStorage.removeItem('wheelon_user'); 
      authToken = null;
      return false;
    }
    
    currentUser = { name: data.user.name, role: data.user.role, username: data.user.username, departments: data.user.departments||['ALDS'], isSuperAdmin: data.user.isSuperAdmin === true, canDeleteComments: data.user.canDeleteComments === true, canPortDelete: data.user.canPortDelete === true, canManageUsers: data.user.canManageUsers === true, canViewUsage: data.user.canViewUsage === true, canEditBilling: data.user.canEditBilling === true, canPortEdit: data.user.canPortEdit === true, canBulkBill: data.user.canBulkBill === true, canManageVehicle: data.user.canManageVehicle === true, canBulkAlloc: data.user.canBulkAlloc === true, canRateMaster: data.user.canRateMaster === true, portViewPages: (Array.isArray(data.user.portViewPages)?data.user.portViewPages:null), dashHide: (Array.isArray(data.user.dashHide)?data.user.dashHide:[]), port: data.user.port||'', stockLocation: data.user.stockLocation||'', depoName: data.user.depoName||'', ba: data.user.ba||'', portPages: data.user.portPages||[], dashPages: data.user.dashPages||[] };
    document.getElementById('loginPage').style.display='none';
    routeAfterLogin();
    return true;
  } catch(e){ 
    console.error('Session restore failed:', e);
    return false;
  }
}

// 18 Nov: the saved session now starts at the very end of the page (last script block) — starting here ran before the
// later script blocks had loaded on a slow network ("routeAfterLogin is not defined") and left a blank screen.

// ===== TRAVEL HISTORY FUNCTIONS =====
let thMap = null;
let thOverlays = [];      // Google overlays (polylines + markers) for the travel-history map
let thInfoWindow = null;  // shared InfoWindow for travel-history markers
let thHistoryData = null;

function initTravelHistory(){
  const today = new Date();
  const threeDaysAgo = new Date(today);
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  document.getElementById('thTo').value = today.toISOString().slice(0,10);
  document.getElementById('thFrom').value = threeDaysAgo.toISOString().slice(0,10);
  
  if(currentUser.role==='admin'){
    document.getElementById('thAdminBtn').style.display='block';
  }
  
  // Populate vehicle dropdown from all vehicles
  loadThVehicleList();
}

async function loadThVehicleList(){
  const datalist = document.getElementById('thVehicleList');
  if(allVehicles.length){
    datalist.innerHTML = allVehicles.map(v => `<option value="${escapeHtml(v.truckNo)}">${escapeHtml(v.truckNo)}${v.coordinatorName?' — '+escapeHtml(v.coordinatorName):''}</option>`).join('');
  } else {
    try {
      const data = await api('/api/gps-history/vehicles');
      if(data.success && data.vehicles.length){
        datalist.innerHTML = data.vehicles.map(v => `<option value="${escapeHtml(v.truckNo)}">${escapeHtml(v.truckNo)} (${escapeHtml(v.totalPoints)} pts)</option>`).join('');
      }
    } catch(e){ console.error(e); }
  }
}

function setThRange(days){
  const today = new Date();
  const from = new Date(today);
  from.setDate(from.getDate() - (days - 1));
  document.getElementById('thTo').value = today.toISOString().slice(0,10);
  document.getElementById('thFrom').value = from.toISOString().slice(0,10);
  loadTravelHistory();
}

async function loadTravelHistory(){
  const truck = document.getElementById('thVehicleSearch').value.trim().toUpperCase();
  const from = document.getElementById('thFrom').value;
  const to = document.getElementById('thTo').value;
  
  if(!truck){ toast('Type a vehicle number','var(--red)'); return; }
  if(!from || !to){ toast('Select date range','var(--red)'); return; }
  
  document.getElementById('thSummary').innerHTML = '<span style="color:var(--primary)">Loading travel history...</span>';
  
  try {
    const data = await api(`/api/travel-history?truck=${encodeURIComponent(truck)}&from=${from}&to=${to}`);
    if(!data.success){ toast(data.error||'Failed','var(--red)'); return; }
    
    thHistoryData = data;
    
    if(!data.routePoints.length){
      document.getElementById('thSummary').innerHTML = `No GPS history found for <b>${escapeHtml(truck)}</b> between ${escapeHtml(from)} and ${escapeHtml(to)}.<br><span style="font-size:11px;color:var(--text3)">GPS breadcrumbs are captured every 2 hours. Data will accumulate over time.</span>`;
      document.getElementById('thStats').style.display='none';
      document.getElementById('thMapCard').style.display='none';
      document.getElementById('thTimelineCard').style.display='none';
      document.getElementById('thStoppageCard').style.display='none';
      return;
    }
    
    const s = data.stats;
    document.getElementById('thSummary').innerHTML = `<b>${escapeHtml(truck)}</b> &nbsp;|&nbsp; ${escapeHtml(from)} to ${escapeHtml(to)} &nbsp;|&nbsp; <span style="color:var(--primary)">${escapeHtml(s.totalBreadcrumbs)} GPS points</span>`;
    
    // Stats cards
    document.getElementById('thStats').style.display='grid';
    document.getElementById('thStats').innerHTML = `
      <div style="background:var(--greenBg);padding:14px 18px;border-radius:12px;text-align:center">
        <div style="font-size:9px;font-weight:700;color:var(--green);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px">Moving</div>
        <div style="font-size:22px;font-weight:800;color:var(--green)">${s.totalMovingHours}h</div>
      </div>
      <div style="background:var(--redBg);padding:14px 18px;border-radius:12px;text-align:center">
        <div style="font-size:9px;font-weight:700;color:var(--red);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px">Halted</div>
        <div style="font-size:22px;font-weight:800;color:var(--red)">${s.totalHaltedHours}h</div>
      </div>
      <div style="background:var(--amberBg);padding:14px 18px;border-radius:12px;text-align:center">
        <div style="font-size:9px;font-weight:700;color:var(--amber);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px">Idle</div>
        <div style="font-size:22px;font-weight:800;color:var(--amber)">${s.totalIdleHours}h</div>
      </div>
      <div style="background:var(--primaryBg);padding:14px 18px;border-radius:12px;text-align:center">
        <div style="font-size:9px;font-weight:700;color:var(--primary);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px">Avg Speed</div>
        <div style="font-size:22px;font-weight:800;color:var(--primary)">${s.avgSpeed} <span style="font-size:11px">km/h</span></div>
      </div>
      <div style="background:var(--accentBg);padding:14px 18px;border-radius:12px;text-align:center">
        <div style="font-size:9px;font-weight:700;color:var(--amber);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px">Max Speed</div>
        <div style="font-size:22px;font-weight:800;color:var(--amber)">${s.maxSpeed} <span style="font-size:11px">km/h</span></div>
      </div>
      <div style="background:var(--redBg);padding:14px 18px;border-radius:12px;text-align:center">
        <div style="font-size:9px;font-weight:700;color:var(--red);text-transform:uppercase;letter-spacing:.6px;margin-bottom:4px">Stoppages</div>
        <div style="font-size:22px;font-weight:800;color:var(--red)">${s.stoppageCount}</div>
      </div>
    `;
    
    // Render map
    await renderTravelMap(data.routePoints, data.stats.stoppages);

    // Render timeline
    renderTimeline(data.timeline);
    
    // Render stoppages
    renderStoppages(data.stats.stoppages);
    
  } catch(e){
    toast('Error loading history','var(--red)');
    console.error(e);
  }
}

async function renderTravelMap(points, stoppages){
  document.getElementById('thMapCard').style.display='block';
  await mapEnsureLibs();

  if(!thMap){
    thMap = new GMaps.Map(document.getElementById('thMap'), {
      center: { lat: 20.5937, lng: 78.9629 }, zoom: 5,
      mapId: WHEELON_MAP_ID, mapTypeControl: false, streetViewControl: false, fullscreenControl: false, clickableIcons: false
    });
    thInfoWindow = new GMaps.InfoWindow();
  }

  // Clear previous overlays
  thOverlays.forEach(o => { try { o.setMap ? o.setMap(null) : (o.map = null); } catch(e){} });
  thOverlays = [];
  if(thInfoWindow) thInfoWindow.close();

  if(!points.length) return;

  const thAdd = (o) => { thOverlays.push(o); return o; };
  const thPopup = (marker, html) => marker.addListener('gmp-click', () => {
    thInfoWindow.setContent(`<div style="font-family:'Inter',sans-serif;font-size:12px">${html}</div>`);
    thInfoWindow.open({ anchor: marker, map: thMap });
  });
  // Labelled pill marker (start / latest / stoppage). translateY(50%) centres it on the point.
  const thPill = (lat, lng, bg, text, fs) => {
    const el = document.createElement('div');
    el.style.transform = 'translateY(50%)';
    el.innerHTML = `<div style="background:${bg};color:#fff;padding:3px 8px;border-radius:12px;font-size:${fs}px;font-weight:800;white-space:nowrap;font-family:Poppins,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,0.3)">${text}</div>`;
    return new GMarker.AdvancedMarkerElement({ position: { lat, lng }, content: el, gmpClickable: true, map: thMap });
  };

  // Colored route segments (color = status of the point)
  for(let i = 1; i < points.length; i++){
    const color = points[i].status === 'moving' ? '#059669' : points[i].status === 'halted' ? '#dc2626' : '#d97706';
    thAdd(new google.maps.Polyline({
      path: [{ lat: points[i-1].lat, lng: points[i-1].lng }, { lat: points[i].lat, lng: points[i].lng }],
      strokeColor: color, strokeWeight: 4, strokeOpacity: 0.8, map: thMap
    }));
  }

  // Start marker (green flag)
  const sm = thAdd(thPill(points[0].lat, points[0].lng, '#059669', 'START', 9));
  thPopup(sm, `<b>Start</b><br>${escapeHtml(points[0].address || 'Unknown')}<br><small>${escapeHtml(points[0].time)}</small>`);

  // End marker (red flag)
  const last = points[points.length - 1];
  const em = thAdd(thPill(last.lat, last.lng, '#dc2626', 'LATEST', 9));
  thPopup(em, `<b>Latest Position</b><br>${escapeHtml(last.address || 'Unknown')}<br>Speed: ${escapeHtml(last.speed)} km/h<br><small>${escapeHtml(last.time)}</small>`);

  // Breadcrumb dots
  points.forEach((p, i) => {
    if(i === 0 || i === points.length - 1) return;
    if(typeof p.lat !== 'number' || typeof p.lng !== 'number') return;
    const dotColor = p.status === 'moving' ? '#059669' : p.status === 'halted' ? '#dc2626' : '#d97706';
    const el = document.createElement('div');
    el.style.transform = 'translateY(50%)';
    el.innerHTML = `<div style="width:9px;height:9px;border-radius:50%;background:${dotColor};border:1px solid #fff;box-shadow:0 0 2px rgba(0,0,0,0.4)"></div>`;
    const dot = thAdd(new GMarker.AdvancedMarkerElement({ position: { lat: p.lat, lng: p.lng }, content: el, gmpClickable: true, map: thMap }));
    thPopup(dot, `<b>${escapeHtml(p.time?.slice(11,16) || '')}</b><br>Status: ${escapeHtml(p.status)}<br>Speed: ${escapeHtml(p.speed)} km/h<br>KM Today: ${escapeHtml(p.distToday)}<br>${escapeHtml(p.address || '')}`);
  });

  // Stoppage markers (red pills)
  stoppages.forEach(s => {
    if(!s.lat || !s.lng) return;
    const sp = thAdd(thPill(s.lat, s.lng, '#dc2626', `🛑 ${s.durationMin}m`, 8));
    thPopup(sp, `<b>Stoppage: ${escapeHtml(s.durationMin)} min</b><br>${escapeHtml(s.address || 'Unknown location')}<br><small>Started: ${escapeHtml(new Date(s.startTime).toLocaleString('en-IN'))}</small>`);
  });

  // Fit map to route
  if(points.length > 1){
    const b = new google.maps.LatLngBounds();
    points.forEach(p => b.extend({ lat: p.lat, lng: p.lng }));
    thMap.fitBounds(b, { top: 30, right: 30, bottom: 30, left: 30 });
  } else {
    thMap.setCenter({ lat: points[0].lat, lng: points[0].lng });
    thMap.setZoom(14);
  }

  // Nudge Google to recompute size after the panel becomes visible
  setTimeout(() => { if(thMap) google.maps.event.trigger(thMap, 'resize'); }, 200);
}

function renderTimeline(timeline){
  if(!timeline.length){ document.getElementById('thTimelineCard').style.display='none'; return; }
  document.getElementById('thTimelineCard').style.display='block';
  
  let html = '<div style="padding:16px 20px">';
  let lastDate = '';
  
  timeline.forEach(t => {
    if(t.dateStr !== lastDate){
      lastDate = t.dateStr;
      html += `<div style="font-size:11px;font-weight:800;color:var(--primary);margin:12px 0 8px;font-family:'Poppins',sans-serif;letter-spacing:1px;text-transform:uppercase">${escapeHtml(t.dateStr)}</div>`;
    }
    
    const statusColor = t.status === 'moving' ? 'var(--green)' : t.status === 'halted' ? 'var(--red)' : 'var(--amber)';
    const statusBg = t.status === 'moving' ? 'var(--greenBg)' : t.status === 'halted' ? 'var(--redBg)' : 'var(--amberBg)';
    
    html += `
      <div style="display:flex;gap:12px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--border-l)">
        <div style="min-width:42px;font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:700;color:var(--text2)">${escapeHtml(t.timeStr)}</div>
        <div style="min-width:8px;min-height:8px;width:8px;height:8px;border-radius:50%;background:${statusColor};margin-top:4px;flex-shrink:0"></div>
        <div style="flex:1">
          <span class="badge" style="background:${statusBg};color:${statusColor};margin-right:6px">${escapeHtml(t.status)}</span>
          <span style="font-size:11px;color:var(--text2)">${escapeHtml(t.speed)} km/h &nbsp;•&nbsp; ${escapeHtml(t.distToday)} km today</span>
          <div style="font-size:10px;color:var(--text3);margin-top:3px">${escapeHtml(t.address || '—')}</div>
        </div>
      </div>
    `;
  });
  
  html += '</div>';
  document.getElementById('thTimeline').innerHTML = html;
}

function renderStoppages(stoppages){
  if(!stoppages.length){ document.getElementById('thStoppageCard').style.display='none'; return; }
  document.getElementById('thStoppageCard').style.display='block';
  
  let html = '<table class="tbl"><thead><tr><th>Location</th><th>Duration</th><th>Started At</th></tr></thead><tbody>';
  stoppages.forEach(s => {
    const durStr = s.durationMin >= 60 ? `${Math.floor(s.durationMin/60)}h ${s.durationMin%60}m` : `${s.durationMin}m`;
    const durColor = s.durationMin > 120 ? 'var(--red)' : s.durationMin > 30 ? 'var(--amber)' : 'var(--text2)';
    html += `<tr>
      <td style="max-width:250px">${escapeHtml(s.address || `${s.lat?.toFixed(4)}, ${s.lng?.toFixed(4)}`)}</td>
      <td style="font-weight:700;color:${durColor}">${escapeHtml(durStr)}</td>
      <td class="mono" style="font-size:10px">${escapeHtml(new Date(s.startTime).toLocaleString('en-IN'))}</td>
    </tr>`;
  });
  html += '</tbody></table>';
  document.getElementById('thStoppages').innerHTML = html;
}

async function manualCaptureBreadcrumbs(){
  if(!confirm('Capture GPS positions for all vehicles right now?')) return;
  document.getElementById('thCaptureBtn').textContent = '⏳ Capturing...';
  document.getElementById('thCaptureBtn').disabled = true;
  try {
    const data = await api('/api/gps-history/capture','POST');
    if(data.success) toast('GPS breadcrumbs captured');
    else toast(data.error||'Failed','var(--red)');
  } catch(e){ toast('Failed','var(--red)'); }
  document.getElementById('thCaptureBtn').textContent = '⚡ Capture GPS Now';
  document.getElementById('thCaptureBtn').disabled = false;
}

function exportTravelHistory(){
  if(!thHistoryData || !thHistoryData.timeline.length){ toast('Load history first','var(--red)'); return; }
  
  const rows = thHistoryData.timeline.map(t => ({
    'Vehicle': thHistoryData.stats.truckNo,
    'Date': t.dateStr,
    'Time (IST)': t.timeStr,
    'Status': t.status,
    'Speed (km/h)': t.speed,
    'KM Today': t.distToday,
    'Location': t.address,
    'Latitude': t.lat,
    'Longitude': t.lng
  }));
  
  // Add stoppages sheet
  const stopRows = thHistoryData.stats.stoppages.map(s => ({
    'Location': s.address,
    'Duration (min)': s.durationMin,
    'Started At': new Date(s.startTime).toLocaleString('en-IN'),
    'Latitude': s.lat,
    'Longitude': s.lng
  }));
  
  // Add summary sheet
  const summaryRows = [{
    'Vehicle': thHistoryData.stats.truckNo,
    'From': thHistoryData.stats.from,
    'To': thHistoryData.stats.to,
    'GPS Points': thHistoryData.stats.totalBreadcrumbs,
    'Moving Hours': thHistoryData.stats.totalMovingHours,
    'Halted Hours': thHistoryData.stats.totalHaltedHours,
    'Idle Hours': thHistoryData.stats.totalIdleHours,
    'Avg Speed (km/h)': thHistoryData.stats.avgSpeed,
    'Max Speed (km/h)': thHistoryData.stats.maxSpeed,
    'Stoppages': thHistoryData.stats.stoppageCount
  }];
  
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), 'Summary');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Timeline');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(stopRows), 'Stoppages');
  XLSX.writeFile(wb, `Wheelon_TravelHistory_${thHistoryData.stats.truckNo}_${thHistoryData.stats.from}_to_${thHistoryData.stats.to}.xlsx`);
  toast('Travel history exported');
}

// Auto-refresh every 30 seconds
setInterval(()=>{ if(authToken && !(currentUser && typeof wheelonIsPort==='function' && wheelonIsPort(currentUser.role))) refreshVehicles(); },30000);   // 18 Nov: not on port logins (they have no fleet page; the server refuses them)
</script>
<script>
/* ===== OVERVIEW / ANALYTICS DASHBOARD (landing) ===== */
var ovCharts={}, ovClock=null, ovToastShown=false;
var OVC={green:'#12805A',amber:'#A16207',red:'#C0332C',teal:'#0E7C86',gray:'#9CB2B7',special:'#5B45B8',primary:'#F97316',bb:'#0891b2',we:'#7c3aed',ink:'#0C2B33'};
function ovFmt(n){try{return Number(n||0).toLocaleString('en-IN');}catch(e){return n;}}
function ovGreetText(){var h=new Date().getHours();var g=h<12?'Good morning':h<17?'Good afternoon':'Good evening';var nm=(currentUser&&currentUser.name)?currentUser.name.split(' ')[0]:'there';return g+', '+nm+' 👋';}
function startOvClock(){function upd(){var el=document.getElementById('ovClock');if(!el)return;el.textContent=new Date().toLocaleString('en-IN',{weekday:'short',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',second:'2-digit'});}upd();if(!ovClock)ovClock=setInterval(upd,1000);}
function ovMk(id,cfg){if(typeof Chart==='undefined')return;var el=document.getElementById(id);if(!el)return;if(ovCharts[id]){ovCharts[id].destroy();}ovCharts[id]=new Chart(el,cfg);}
function ovDonut(){return {responsive:true,maintainAspectRatio:false,cutout:'60%',plugins:{legend:{position:'bottom',labels:{boxWidth:12,padding:12,font:{size:11,family:'Inter'}}}}};}
function ovBarOpts(horizontal,stacked){return {responsive:true,maintainAspectRatio:false,indexAxis:horizontal?'y':'x',plugins:{legend:{display:!!stacked,position:'bottom',labels:{boxWidth:12,font:{size:11,family:'Inter'}}}},scales:{x:{stacked:!!stacked,grid:{color:'rgba(12,43,51,.06)'},ticks:{font:{size:10,family:'Inter'}}},y:{stacked:!!stacked,grid:{color:'rgba(12,43,51,.06)'},ticks:{font:{size:10,family:'Inter'}}}}};}
function ovEmpty(id,msg){var el=document.getElementById(id);if(!el)return;var w=el.parentNode;if(ovCharts[id]){ovCharts[id].destroy();delete ovCharts[id];}w.innerHTML='<div class="ov-empty">'+msg+'</div>';}

async function loadOverview(){
  if(typeof Chart!=='undefined'){Chart.defaults.font.family='Inter';Chart.defaults.color='#6B888F';}
  var g=document.getElementById('ovGreet'); if(g)g.textContent=ovGreetText();
  startOvClock();
  var f=await api('/api/fleet');
  var vehicles=(f&&f.success)?(f.vehicles||[]):(allVehicles||[]);
  var st=(f&&f.success)?(f.summary||{}):(fleetSummary||{});
  var t=await api('/api/trips');
  var trips=(t&&t.success)?(t.trips||[]):[];
  ovKpis(st,trips); ovAttention(st,trips); ovRenderCharts(vehicles,st,trips);
}

function ovKpis(st,trips){
  var running=trips.filter(function(x){return x.status==='running';}).length;
  var cost=trips.reduce(function(s,x){return s+Number(x.totalCost||0);},0);
  var attn=(st.halted||0)+(st.idle||0);
  function k(l,v,c){return '<div class="stat"><div class="stat-val" style="color:'+c+'">'+v+'</div><div class="stat-label">'+l+'</div></div>';}
  var el=document.getElementById('ovKpis'); if(!el)return;
  el.innerHTML=k('Total Fleet',ovFmt(st.total||0),'var(--primary)')+k('Moving',ovFmt(st.moving||0),'var(--green)')+k('Needs Attention',ovFmt(attn),'var(--red)')+k('Running Trips',ovFmt(running),'var(--teal)')+k('Trip Cost (₹)',ovFmt(Math.round(cost)),'var(--text1)');
}

function ovAttention(st,trips){
  var el=document.getElementById('ovAttention'); if(!el)return;
  var running=trips.filter(function(x){return x.status==='running';}).length;
  var A=[];
  if((st.idle||0)>0)A.push({n:st.idle,l:'Idle · &gt;72h',cls:'crit',c:'var(--red)'});
  if((st.halted||0)>0)A.push({n:st.halted,l:'Halted · 24–72h',cls:'warn',c:'var(--amber)'});
  if((st.notlisted||0)>0)A.push({n:st.notlisted,l:'Not on GPS',cls:'',c:'var(--text3)'});
  if(running>0)A.push({n:running,l:'Running trips',cls:'',c:'var(--teal)'});
  if(!A.length)A.push({n:'✓',l:'All clear — nothing needs attention',cls:'',c:'var(--green)'});
  el.innerHTML=A.map(function(a){return '<div class="ov-chip '+a.cls+'" onclick="showPanel(\'dashboard\')"><b style="color:'+a.c+'">'+a.n+'</b><span style="font-size:12px;color:var(--text2);font-weight:600">'+a.l+'</span></div>';}).join('');
  var crit=(st.idle||0)+(st.halted||0);
  if(crit>0 && !ovToastShown && typeof toast==='function'){ toast('⚠ '+crit+' vehicle(s) need attention — halted or idle','var(--red)'); ovToastShown=true; }
}

function ovRenderCharts(vehicles,st,trips){
  if(typeof Chart==='undefined'){['chStatus','chPlatform','chCoord','chTrips','chCostSplit','chCostCoord'].forEach(function(id){ovEmpty(id,'Charts library did not load. Check your connection and Refresh.');});return;}
  // Fleet status
  ovMk('chStatus',{type:'doughnut',data:{labels:['Moving','Break','Halted','Idle','Not on GPS'],datasets:[{data:[st.moving||0,st['break']||0,st.halted||0,st.idle||0,st.notlisted||0],backgroundColor:[OVC.green,OVC.amber,OVC.red,OVC.special,OVC.gray],borderWidth:0}]},options:ovDonut()});
  // Platform split
  var plat={}; vehicles.forEach(function(v){var l=(typeof fleetPlatformLabel==='function')?fleetPlatformLabel(v):(v.gpsVendor||'—');plat[l]=(plat[l]||0)+1;});
  var pl=Object.keys(plat); var pcol=pl.map(function(l){return l==='BlackBuck'?OVC.bb:l==='WheelsEye'?OVC.we:l==='Not on GPS'?OVC.gray:OVC.primary;});
  if(pl.length)ovMk('chPlatform',{type:'doughnut',data:{labels:pl,datasets:[{data:pl.map(function(l){return plat[l];}),backgroundColor:pcol,borderWidth:0}]},options:ovDonut()});else ovEmpty('chPlatform','No vehicles.');
  // Coordinator-wise
  var byc={}; vehicles.forEach(function(v){var n=v.coordinatorName||'Unassigned';if(!byc[n])byc[n]={t:0,a:0};byc[n].t++;if(v.status==='halted'||v.status==='idle')byc[n].a++;});
  var names=Object.keys(byc).sort(function(a,b){return byc[b].t-byc[a].t;}).slice(0,12);
  if(names.length)ovMk('chCoord',{type:'bar',data:{labels:names,datasets:[{label:'Total',data:names.map(function(n){return byc[n].t;}),backgroundColor:OVC.teal,borderRadius:4},{label:'Halted / Idle',data:names.map(function(n){return byc[n].a;}),backgroundColor:OVC.red,borderRadius:4}]},options:ovBarOpts(true,false)});else ovEmpty('chCoord','No coordinator assignments yet.');
  // Trip volume last 14 days
  var days=14,labels=[],keys=[],today=new Date();
  for(var i=days-1;i>=0;i--){var d=new Date(today);d.setDate(d.getDate()-i);keys.push(d.toISOString().slice(0,10));labels.push(d.toLocaleDateString('en-IN',{day:'2-digit',month:'short'}));}
  var counts=keys.map(function(){return 0;});
  trips.forEach(function(tr){var c=tr.createdAt?new Date(tr.createdAt):(tr.date?new Date(tr.date):null);if(!c||isNaN(c.getTime()))return;var k=c.toISOString().slice(0,10);var idx=keys.indexOf(k);if(idx>=0)counts[idx]++;});
  if(trips.length)ovMk('chTrips',{type:'bar',data:{labels:labels,datasets:[{label:'Trips',data:counts,backgroundColor:'rgba(249,115,22,.55)',borderColor:OVC.primary,borderWidth:1,borderRadius:4}]},options:ovBarOpts(false,false)});else ovEmpty('chTrips','No trips created yet — this fills in as trips are planned.');
  // Trip cost diesel vs other
  var diesel=0,other=0;
  trips.forEach(function(tr){var d=Number((tr.diesel&&(tr.diesel.amount||tr.diesel.value))||0);diesel+=d;var tot=Number(tr.totalCost||0);var oth=Array.isArray(tr.others)?tr.others.reduce(function(s,o){return s+Number(o.amount||o.value||0);},0):0;if(!oth)oth=Math.max(0,tot-d);other+=oth;});
  if(trips.length&&(diesel+other)>0)ovMk('chCostSplit',{type:'doughnut',data:{labels:['Diesel','Other expenses'],datasets:[{data:[Math.round(diesel),Math.round(other)],backgroundColor:[OVC.primary,OVC.teal],borderWidth:0}]},options:ovDonut()});else ovEmpty('chCostSplit','No trip cost data yet.');
  // Cost by coordinator
  var cc={}; trips.forEach(function(tr){var n=tr.createdByName||'—';cc[n]=(cc[n]||0)+Number(tr.totalCost||0);});
  var cn=Object.keys(cc).sort(function(a,b){return cc[b]-cc[a];}).slice(0,10);
  if(cn.length&&trips.length)ovMk('chCostCoord',{type:'bar',data:{labels:cn,datasets:[{label:'₹ Cost',data:cn.map(function(n){return Math.round(cc[n]);}),backgroundColor:OVC.amber,borderRadius:4}]},options:ovBarOpts(true,false)});else ovEmpty('chCostCoord','No trip cost data yet.');
}
</script>

<script>
/* ===== PORT MODULE — client (routing + gate/allocation/billing + Port Management) ===== */
var PORTMETA={plant:{l:'Plant',i:'🏭'},pump:{l:'Pump',i:'⛽'},thirdparty:{l:'Third Party',i:'🤝'},stockpoint:{l:'Stock Point',i:'📦'},depo:{l:'Depo',i:'🏬'},ba:{l:'BA',i:'🧑‍💼'}};
/* Fixed pick-lists for Gate/Allocation. Edit these arrays to add options later. */
var PORT_PRODUCTS=['Propane','LPG'];
var PORT_CAPS=['7 MT','12 MT','16.5 MT','18 MT','18.5 MT','20 MT','21 MT'];   // 18 Nov: every MT in the tanker master
var PORT_BAS=['Dharmesh','Jalpesh','Tulsi','Ravi','Cpil'];
function fmtCap(v){ if(v==null)return''; var s=String(v).trim(); var m=s.match(/^(\d+(?:\.\d+)?)(.*)$/); if(!m)return s; var n=parseFloat(m[1]); if(isNaN(n))return s; var num=(Math.round(n*10)/10).toFixed(1).replace(/\.0$/,''); return num+m[2]; }
function stripLocCodes(s){ if(s==null)return''; return String(s).replace(/\s*\((?:\s*\d+\s*[,;]?\s*)+\)/g,'').replace(/\s{2,}/g,' ').trim(); }
function portSelectOptions(list,cur){ var o='<option value="">Select…</option>'; list.forEach(function(v){ o+='<option value="'+escapeHtml(v)+'"'+(String(cur||'')===v?' selected':'')+'>'+escapeHtml(v)+'</option>'; }); if(cur && list.indexOf(String(cur))<0){ o+='<option value="'+escapeHtml(cur)+'" selected>'+escapeHtml(cur)+' (existing)</option>'; } return o; }
/* ---- Export full vehicle history to Excel from any port screen (filter by port) ---- */
/* Export = the current view (chip + tab), with a column picker. */
function portExportOpen(){ portPickModal('excel'); }
/* Legacy full-journey export (kept for the owner report path; not used by the operational Export button). */
function portExportOpenJourney(){
  var set={}, order=[];
  (portRows||[]).forEach(function(x){ var p=x.port||''; if(p&&!set[p]){set[p]=1;order.push(p);} });
  var opts='<option value="">All ports</option>'+order.map(function(p){return '<option value="'+escapeHtml(p)+'">'+escapeHtml(p)+'</option>';}).join('');
  var today=istKey();
  portModal('⬇ Download my report','<div style="font-size:12px;color:var(--text3);margin-bottom:12px;line-height:1.5">Follows each vehicle in sequence up to your stage — the fixed vehicle block plus every step you handle.</div><div class="port-label" style="margin-bottom:6px">Filter by port</div><select id="pxPort" class="port-input" style="margin-bottom:14px">'+opts+'</select>'+
    '<div class="port-label" style="margin-bottom:6px">From date <span style="color:var(--text3);font-weight:400">(blank = all)</span></div><input type="date" id="pxFrom" class="port-input" value="" max="'+today+'" style="margin-bottom:14px">'+
    '<div class="port-label" style="margin-bottom:6px">To date <span style="color:var(--text3);font-weight:400">(blank = all)</span></div><input type="date" id="pxTo" class="port-input" value="" max="'+today+'" style="margin-bottom:14px">'+
    '<button class="port-btn" onclick="portExportDo()">⬇ Download Excel</button>');
}
/* Role-based cumulative journey: include the sections up to the login's furthest stage. */
function portMyStageOpts(){
  var pages=(typeof portMyPages==='function'?portMyPages():[])||[];
  var rank={gate:1,pregate:2,loading:2,allocate:3,bill:3,depo:4,ba:4,tripend:5}, max=0;
  pages.forEach(function(p){ var r=rank[p]||0; if(r>max)max=r; });
  if(!max)max=5;
  return { gate:1, pregate:max>=2?1:0, alloc:max>=3?1:0, depot:max>=4?1:0, customer:max>=4?1:0, tripEnd:max>=5?1:0, sysTimes:1, regTimes:1, variation:1 };
}
function portExportDo(){
  if(typeof XLSX==='undefined'){ toast('Excel not loaded','var(--red)'); return; }
  var port=pval('pxPort'), from=pval('pxFrom'), to=pval('pxTo');
  var rows=(portRows||[]).filter(function(x){
    if(port && (x.port||'')!==port) return false;
    if(from||to){ var dk=x.dateKey||istKey(x.registeredAt||x.createdAt); if(from && dk<from) return false; if(to && dk>to) return false; }
    return true;
  });
  if(!rows.length){ toast('No vehicles for that filter','var(--amber)'); return; }
  var aoa=pmJourneyAoa(rows, portMyStageOpts());
  try{
    var ws=XLSX.utils.aoa_to_sheet(aoa);
    var wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Journey');
    XLSX.writeFile(wb,'Wheelon_journey_'+(port||'all')+'_'+(from||'all')+(to?('_to_'+to):'')+'.xlsx');
    var m=document.getElementById('portModal'); if(m)m.style.display='none';
    toast('✓ Exported '+rows.length+' vehicles');
  }catch(e){ toast('Export failed','var(--red)'); }
}
/* ============================================================================
   Export / Share engine — the Excel download and the bulk "Share on WhatsApp"
   now act on EXACTLY what the page is showing (the bifurcation chip + the active
   tab), and the user ticks which columns/fields to include. Per-row WhatsApp
   buttons are unchanged.
   ============================================================================ */
function portCol(key,label,get){ return {key:key,label:label,get:get}; }
/* Load state on the port pages. 18 Nov (late night, owner): once Loading has pressed "Loaded" the vehicle shows as Loaded
   everywhere — until then the Gate's own Empty / Loaded entry (a transport-team record keeps what it was given). */
function portLoadKind(x){ if(!x) return ''; if(x.loadState==='filled' || (x.loadingIn===true && x.source!=='transport')) return 'filled'; return x.loadState==='empty'?'empty':''; }
function portLoadLabel(x){ var k=portLoadKind(x); return k==='filled'?'Loaded':(k==='empty'?'Empty':''); }
function portLoadBadge(x){ var k=portLoadKind(x); return k==='filled'?'<span class="wlt-badge fill">Loaded</span>':(k==='empty'?'<span class="wlt-badge">Empty</span>':'—'); }
function portBillQtyVal(x){ var pb=portPrevBill(x); return x.billingQty || (pb&&pb.net?pb.net:''); }
function portTokenVal(x){ return (x.tokenNo>0)?('TK'+x.tokenNo):''; }
function _pvCommon(){ return [portCol('token','Token',portTokenVal),portCol('vehicle','Vehicle',function(x){return x.vehicleNo||'';}),portCol('port','Port',function(x){return x.port||'';})]; }
function _pvDay(){ try{return new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});}catch(e){return'';} }
/* The rows + columns currently visible on the active operational page (chip + tab + search). */
function portCurrentView(){
  var role=portShareRole(), day=_pvDay();
  function V(label,rows,cols){ return {label:label,rows:rows,cols:cols,day:day}; }
  if(role==='portstock'){
    var rows=portGateScoped().filter(function(x){return x.status==='pregate' && !x.gateOut;});
    if(portStockPort) rows=rows.filter(function(x){return portKey(x.port)===portKey(portStockPort);});
    return V('Gate'+(portStockPort?(' · '+portStockPort):'')+' · Entered today', portSortNewest(rows), _pvCommon().concat([
      portCol('product','Product',function(x){return x.productType||'';}), portCol('capacity','Capacity',function(x){return fmtCap(x.vehicleCapacity)||'';}),
      portCol('load','Load',portLoadLabel), portCol('transporter','Transporter',function(x){return x.transporterName||'';}),
      portCol('driver','Driver',function(x){return x.driverPhone||'';}), portCol('time','Entry time',function(x){return portTime(x.registeredAt||x.createdAt);}),
      portCol('remarks','Remarks',function(x){return x.remarks||'';}) ]));
  }
  if(role==='portgate'){
    var base=portGateScoped(); if(portGatePort) base=base.filter(function(x){return portKey(x.port)===portKey(portGatePort);});
    var tab=portGateTab||'pending';
    var rows = tab==='out'?base.filter(function(x){return x.gateOut;}) : tab==='in'?base.filter(function(x){return x.status!=='pregate' && !x.gateOut;}) : base.filter(function(x){return x.status==='pregate' && !x.gateOut;});
    return V('Pre Gate'+(portGatePort?(' · '+portGatePort):'')+' · '+(tab==='out'?'Out':tab==='in'?'Inside':'To mark IN'), portSortNewest(rows), _pvCommon().concat([
      portCol('product','Product',function(x){return x.productType||'';}), portCol('capacity','Capacity',function(x){return fmtCap(x.vehicleCapacity)||'';}),
      portCol('load','Load',portLoadLabel), portCol('gatein','Gate IN',function(x){return x.arrivedAt?portTime(x.arrivedAt):'';}),
      portCol('gateout','Gate OUT',function(x){return x.gateOut?portTime(x.gateOutAt):'';}), portCol('transporter','Transporter',function(x){return x.transporterName||'';}),
      portCol('driver','Driver',function(x){return x.driverPhone||'';}) ]));
  }
  if(role==='portloading'){
    var base=portGateScoped(); if(portLoadPort) base=base.filter(function(x){return portKey(x.port)===portKey(portLoadPort);});
    var tab=portLoadTab||'pending';
    var rows = tab==='done'?base.filter(portLoadDone):base.filter(portLoadingPending);
    return V('Loading'+(portLoadPort?(' · '+portLoadPort):'')+' · '+(tab==='done'?'Loaded · at Allocation':'To load'), portSortNewest(rows), _pvCommon().concat([
      portCol('product','Product',function(x){return x.productType||'';}), portCol('capacity','Capacity',function(x){return fmtCap(x.vehicleCapacity)||'';}),
      portCol('load','Load',portLoadLabel), portCol('gatein','Gate IN',function(x){return x.arrivedAt?portTime(x.arrivedAt):'';}),
      portCol('loadin','Loading IN',function(x){return x.loadingIn?portTime(x.loadingInAt):'';}), portCol('transporter','Transporter',function(x){return x.transporterName||'';}),
      portCol('driver','Driver',function(x){return x.driverPhone||'';}) ]));
  }
  if(role==='portalloc'){
    var f=portAllocFilters||{};
    var rows=portRows.filter(function(x){
      if(!portAllocInStage(x)) return false;
      if(!(portAllocPort==='all'||(x.port||'')===portAllocPort)) return false;
      var alloc=portIsAllocated(x), billed=x.billStatus==='billed';
      if(f.stage==='toalloc' && alloc) return false; if(f.stage==='realloc' && !alloc) return false;
      if(f.product && (x.productType||'')!==f.product) return false; if(f.load && portLoadKind(x)!==f.load) return false;
      if(f.bill==='billed' && !(alloc&&billed)) return false; if(f.bill==='pending' && !(alloc&&!billed)) return false;
      return true;
    });
    return V('Allocation'+(portAllocPort!=='all'?(' · '+portAllocPort):''), portSortNewest(rows), _pvCommon().concat([
      portCol('product','Product',function(x){return x.productType||'';}), portCol('capacity','Capacity',function(x){return fmtCap(x.vehicleCapacity)||'';}),
      portCol('load','Load',portLoadLabel), portCol('desttype','Destination Type',portDestTypeLabel),portCol('destname','Destination Name',portDestNameOnly), portCol('ba','BA',function(x){return x.ba||'';}),
      portCol('billStatus','Bill Status',function(x){return portIsAllocated(x)?(x.billStatus==='billed'?'Billed':'Pending'):'';}),
      portCol('billremark','Bill Remark',function(x){return x.billingRemark||'';}), portCol('transporter','Transporter',function(x){return x.transporterName||'';}),
      portCol('driver','Driver',function(x){return x.driverPhone||'';}) ]));
  }
  if(role==='portbilling'){
    var base=portRows.filter(function(x){return x.status==='allocated' && !x.awaitingCustomer;});
    if(portBillPort) base=base.filter(function(x){return portKey(x.port)===portKey(portBillPort);});
    var tab=portBillTab||'pending';
    var rows=(tab==='billed')?base.filter(function(x){return x.billStatus==='billed';}):base.filter(function(x){return x.billStatus!=='billed';});
    return V('Billing'+(portBillPort?(' · '+portBillPort):'')+' · '+(tab==='billed'?'Billed':'To Bill'), portSortNewest(rows), _pvCommon().concat([
      portCol('product','Product',function(x){return x.productType||'';}), portCol('capacity','Capacity',function(x){return fmtCap(x.vehicleCapacity)||'';}),
      portCol('desttype','Destination Type',portDestTypeLabel),portCol('destname','Destination Name',portDestNameOnly), portCol('ba','BA',function(x){return x.ba||'';}), portCol('customer','Customer',function(x){return x.customerName||'';}),
      portCol('gst','GST Type',function(x){return x.gstType||'';}),
      portCol('billqty','Bill Qty',function(x){var w=x.weighment||{};return w.netWeight||'';}), portCol('invoice','Invoice',function(x){return x.customerInvoiceNo||'';}),
      portCol('rate','Rate',function(x){ var v=portRateVal(x); return (v&&v.rate!=null)?String(v.rate):''; }), portCol('billperson','Billing person',function(x){ return portBillPersonsOf(x).join(', '); }),
      portCol('billStatus','Bill Status',function(x){return x.billStatus==='billed'?'Billed':'Pending';}), portCol('billremark','Bill Remark',function(x){return x.billingRemark||'';}) ]));
  }
  if(role==='porttripend'){
    return V('Trip End', portSortNewest(portRows.filter(portTripEndReady)), _pvCommon().concat([
      portCol('product','Product',function(x){return x.productType||'';}), portCol('capacity','Capacity',function(x){return fmtCap(x.vehicleCapacity)||'';}),
      portCol('desttype','Destination Type',portDestTypeLabel),portCol('destname','Destination Name',portDestNameOnly), portCol('transporter','Transporter name',function(x){return x.transporterName||'';}), portCol('customer','Customer',function(x){return x.customerName||'';}),
      portCol('billqty','Bill Qty',portBillQtyVal) ]));
  }
  if(role==='portdepo'){
    var L=portDepoLists();
    var pick = (portDepoTab==='atdepo')?L.atDepo:(portDepoTab==='departed')?L.departed:L.inbound;
    if(portDepoPort) pick=pick.filter(function(x){return portKey(x.port)===portKey(portDepoPort);});
    return V('Depo'+(portDepoPort?(' · '+portDepoPort):'')+' · '+(portDepoTab==='atdepo'?'At depo':portDepoTab==='departed'?'Departed':'To mark IN'), portSortNewest(pick), _pvCommon().concat([
      portCol('product','Product',function(x){return x.productType||'';}), portCol('capacity','Capacity',function(x){return fmtCap(x.vehicleCapacity)||'';}),
      portCol('desttype','Onward Type',portDestTypeLabel),portCol('destname','Onward Name',portDestNameOnly), portCol('depoin','Depo IN',function(x){return x.depoInSystemAt?portTime(x.depoInSystemAt):'';}),
      portCol('depoout','Depo OUT',function(x){return x.depoOutSystemAt?portTime(x.depoOutSystemAt):'';}), portCol('billStatus','Bill Status',function(x){return x.billStatus==='billed'?'Billed':'Pending';}) ]));
  }
  if(role==='portba'){ return portBAView(); }
  if(role==='transport'){
    var tabT=portTransportTab==='run'?'In progress':(portTransportTab==='done'?'Trip ended':'Waiting for allocation');
    return V('Transport Team'+(portTransportPort?(' · '+portTransportPort):'')+' · '+tabT, portTransportRows(), _pvCommon().concat([
      portCol('time','Sent at',function(x){return portTime(x.registeredAt||x.createdAt);}), portCol('addedby','Added by',function(x){return x.transportByName||'';}),
      portCol('reached','Reached loading',function(x){return x.entryManualAt?portManualFmt(x.entryManualAt):'';}),
      portCol('product','Product',function(x){return x.productType||'';}), portCol('capacity','Capacity',function(x){return fmtCap(x.vehicleCapacity)||'';}),
      portCol('driver','Driver',function(x){return x.driverPhone||'';}), portCol('transporter','Transporter',function(x){return x.transporterName||'';}),
      portCol('desttype','Destination Type',portDestTypeLabel), portCol('destname','Destination Name',portDestNameOnly),
      portCol('stage','Stage',function(x){return portTransportStage(x).l;}) ]));
  }
  return V('Port', portSortNewest(portRows.slice()), _pvCommon().concat([portCol('product','Product',function(x){return x.productType||'';})]));
}
/* The BA page's current view (its own buttons use this directly). */
function portBAView(){
  var L=portBALists();
  var rows = (portBATab==='done')? portBAByName(L.done) : portBAByName(L.pend);
  var who=portScopeBA()||(portBaName||'all');
  return { day:_pvDay(), label:'BA · '+who+' · '+(portBATab==='done'?'Assigned':'To Assign'), rows:portSortNewest(rows), cols:[
    portCol('token','Token',portTokenVal), portCol('vehicle','Vehicle',function(x){return x.vehicleNo||'';}),
    portCol('product','Product',function(x){return x.productType||'';}), portCol('capacity','Capacity',function(x){return fmtCap(x.vehicleCapacity)||'';}),
    portCol('port','Port',function(x){return x.port||'';}), portCol('desttype','Destination Type',portDestTypeLabel),portCol('destname','Destination Name',portDestNameOnly), portCol('ba','BA',function(x){return x.ba||'';}),
    portCol('customer','Customer',function(x){return x.customerName||'';}), portCol('billtype','Billing Type',function(x){return x.billingType||'';}),
    portCol('gst','GST',function(x){return x.gstType||'';}), portCol('payment','Payment',function(x){return x.paymentStatus||'';}),
    portCol('billqty','Bill Qty',portBillQtyVal), portCol('client','Client No',function(x){return x.clientNumber||'';}),
    portCol('driver','Driver',function(x){return x.driverPhone||'';}), portCol('transporter','Transporter',function(x){return x.transporterName||'';}),
    portCol('remark','Remark',function(x){return x.baRemark||'';}) ] };
}
/* ---- The pick-columns / pick-fields popup, shared by Excel + bulk WhatsApp ---- */
var _portPick={sel:{},view:null,mode:''};
function portPickToggle(key,on){ if(_portPick&&_portPick.sel) _portPick.sel[key]=on; }
function portPickAll(on){ if(_portPick&&_portPick.sel) Object.keys(_portPick.sel).forEach(function(k){_portPick.sel[k]=on;}); var cbs=document.querySelectorAll('#portModal input[data-col]'); for(var i=0;i<cbs.length;i++) cbs[i].checked=on; }
function portPickModal(mode, view){
  var v=view||portCurrentView();
  var sel={}; v.cols.forEach(function(c){ sel[c.key]=true; });
  _portPick={sel:sel, view:v, mode:mode};
  var selIds=portSelIds();
  var colChecks=v.cols.map(function(c){ return '<label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;padding:5px 9px;border:1px solid var(--border);border-radius:8px;cursor:pointer;background:#fff"><input type="checkbox" checked data-col="'+escapeHtml(c.key)+'" onchange="portPickToggle(\''+jsAttr(c.key)+'\',this.checked)" style="width:15px;height:15px;accent-color:var(--primary)">'+escapeHtml(c.label)+'</label>'; }).join(' ');
  var selNote = selIds.length? ('<label style="display:flex;align-items:center;gap:8px;font-size:12.5px;margin:12px 0 2px;padding:8px 10px;background:#fff6e0;border:1px solid #f3d38a;border-radius:8px;cursor:pointer"><input type="checkbox" id="pickOnlySel" style="width:16px;height:16px;accent-color:var(--primary)">Only the <b>&nbsp;'+selIds.length+'&nbsp;</b> ticked vehicle(s) instead of all shown</label>') : '';
  portModal((mode==='excel'?'⬇ Download Excel':'🟢 Share on WhatsApp'),
    '<div style="font-size:12.5px;color:var(--text2);margin-bottom:12px;line-height:1.55">'+(mode==='excel'?'Downloading':'Sharing')+' <b>'+escapeHtml(v.label)+'</b> — <b>'+v.rows.length+'</b> vehicle(s), exactly as shown by your current tab &amp; filter.<br>Tick the '+(mode==='excel'?'columns':'fields')+' to include:</div>'+
    '<div style="display:flex;flex-wrap:wrap;gap:7px;max-height:40vh;overflow:auto">'+colChecks+'</div>'+
    '<div style="margin:9px 0 2px"><a onclick="portPickAll(true)" style="cursor:pointer;text-decoration:underline;font-size:11.5px;color:var(--primary)">select all</a> &nbsp;·&nbsp; <a onclick="portPickAll(false)" style="cursor:pointer;text-decoration:underline;font-size:11.5px;color:var(--text3)">clear</a></div>'+
    selNote+
    '<button class="port-btn" style="margin-top:14px" onclick="portPickGo()">'+(mode==='excel'?'⬇ Download':'🟢 Share on WhatsApp')+'</button>');
}
function portPickGo(){
  var v=_portPick.view, mode=_portPick.mode;
  if(!v){ return; }
  var cols=v.cols.filter(function(c){return _portPick.sel[c.key];});
  if(!cols.length){ toast('Pick at least one '+(mode==='excel'?'column':'field'),'var(--amber)'); return; }
  var rows=v.rows;
  var onlySel=document.getElementById('pickOnlySel');
  if(onlySel&&onlySel.checked){ var ids={}; portSelIds().forEach(function(i){ids[i]=1;}); rows=rows.filter(function(x){return ids[x._id];}); }
  if(!rows.length){ toast('No vehicles to '+(mode==='excel'?'export':'share'),'var(--amber)'); return; }
  var m=document.getElementById('portModal'); if(m)m.style.display='none';
  if(mode==='excel') portExportXlsx(v.label, cols, rows); else portShareBuilt(v, cols, rows);
}
async function portExportXlsx(label, cols, rows){
  if(typeof ExcelJS==='undefined'){ toast('Excel engine still loading — try again in a moment','var(--amber)'); return; }
  try{
    var wb=new ExcelJS.Workbook(); var ws=wb.addWorksheet('Export',{views:[{state:'frozen',ySplit:1}]});
    ws.addRow(cols.map(function(c){return c.label;}));
    rows.forEach(function(x){ ws.addRow(cols.map(function(c){ try{ var val=c.get(x); return (val==null?'':val); }catch(e){return '';} })); });
    var thin={style:'thin',color:{argb:'FFBFBFBF'}}, border={top:thin,left:thin,bottom:thin,right:thin};
    var hdr=ws.getRow(1); hdr.height=22;
    hdr.eachCell({includeEmpty:true},function(cell){ cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFFFF200'}}; cell.font={bold:true,size:11}; cell.alignment={horizontal:'center',vertical:'middle',wrapText:true}; cell.border=border; });
    for(var r=2;r<=ws.rowCount;r++){ ws.getRow(r).eachCell({includeEmpty:true},function(cell){ cell.border=border; if(!cell.alignment)cell.alignment={vertical:'middle'}; }); }
    cols.forEach(function(c,i){ ws.getColumn(i+1).width=Math.max(10,Math.min(30,String(c.label).length+8)); });
    var buf=await wb.xlsx.writeBuffer();
    var blob=new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}), url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url; a.download='WHEELON_'+String(label).replace(/[^A-Za-z0-9]+/g,'_').replace(/^_+|_+$/g,'')+'.xlsx'; document.body.appendChild(a); a.click();
    setTimeout(function(){ try{URL.revokeObjectURL(url);a.remove();}catch(e){} },1200);
    toast('✓ Exported '+rows.length+' vehicle(s)');
  }catch(e){ toast('Export failed','var(--red)'); }
}
function portShareBuilt(v, cols, rows){
  var CAP=60;
  var L=['*WHEELON · '+v.label+'*']; if(v.day)L.push(v.day); L.push('');
  rows.slice(0,CAP).forEach(function(x){ var bits=cols.map(function(c){ var val=''; try{val=c.get(x);}catch(e){} if(!val && val!==0) return ''; return (c.key==='vehicle'?String(val):(c.label+': '+val)); }).filter(Boolean); if(bits.length) L.push('• '+bits.join(' · ')); });
  if(rows.length>CAP) L.push('…and '+(rows.length-CAP)+' more');
  L.push(''); L.push(rows.length+' vehicle'+(rows.length===1?'':'s')); L.push('— Wheelon');
  var enc=encodeURIComponent(L.join('\n'));
  var isMobile=false; try{ isMobile=matchMedia('(pointer:coarse)').matches; }catch(e){}
  if(isMobile){ window.location.href='whatsapp://send?text='+enc; } else { window.open('https://wa.me/?text='+enc,'_blank'); }
}
var portMasters={}, portRows=[], portAllocPick={}, portAllocTab='allocate';
var PORT_DEST_DEFAULTS={stockpoint:['Pathacheru','Depo Morbi','Depo Bharuch','Khandala Depo','Depo Samakhiari'],depo:['Vaghasiya Depo']};
var portGateTab='pending';
var portSel={};
function portSelIds(){ return Object.keys(portSel); }
function portSelToggle(id,on){ if(on)portSel[id]=true; else delete portSel[id]; var n=portSelIds().length; var b=document.getElementById('portSelInfo'); if(b) b.innerHTML = n? ('✓ '+n+' selected · <a onclick="portSelClearRerender()" style="cursor:pointer;text-decoration:underline;color:var(--text3);font-weight:500">clear</a>') : ''; }
function portSelClearRerender(){ portSel={}; try{ portRefresh(); }catch(e){} }
function portSelCheckbox(id){ return '<input type="checkbox" class="port-selchk" '+(portSel[id]?'checked':'')+' onclick="event.stopPropagation()" onchange="portSelToggle(\''+id+'\',this.checked)" title="Select for WhatsApp" style="width:16px;height:16px;accent-color:var(--primary);cursor:pointer;flex:0 0 auto;margin-right:8px;vertical-align:middle">'; }
function wheelonIsPort(r){return r==='portgate'||r==='portalloc'||r==='portbilling'||r==='portstock'||r==='porttripend'||r==='portsuper'||r==='portmulti'||r==='portdepo'||r==='portba'||r==='portbillmgr'||r==='portloading';}
function portRoleLabel(r){return r==='portgate'?'Pre Gate':r==='portloading'?'Loading':r==='portalloc'?'Allocation / Planning':r==='portbilling'?'Billing':r==='portstock'?'Gate · Vehicle Entry':r==='porttripend'?'Trip End · GRN':r==='portdepo'?'Depo':r==='portba'?'BA':r==='portbillmgr'?'Billing Manager':r==='portsuper'?'Supervisor · full flow':(r||'');}
function istKey(d){ try{return new Date(d||Date.now()).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});}catch(e){return '';} }
function istKeyToNice(k){ if(!k)return''; try{var p=k.split('-'); return new Date(p[0],+p[1]-1,p[2]).toLocaleDateString('en-IN',{weekday:'short',day:'2-digit',month:'short',year:'numeric'});}catch(e){return k;} }
var portDate=istKey();
function rowDateKey(x){ return x.dateKey || istKey(x.arrivedAt||x.createdAt); }
function portDateBar(){ return '<div class="port-datebar"><span class="port-today">📅 '+istKeyToNice(portDate)+'</span><input type="date" class="port-date-in" value="'+portDate+'" max="'+istKey()+'" onchange="portSetDate(this.value)"><button class="btn" onclick="portSetDate(\''+istKey()+'\')">Today</button></div>'; }
function portSetDate(v){ portDate=v||istKey(); portRefresh(); }
/* Lightweight typeahead — avoids giant <datalist> (1000+ options) that hang the app */
var portTAData={};
function portTAFilter(inpId,resId){
  var inp=document.getElementById(inpId), box=document.getElementById(resId); if(!inp||!box)return;
  var list=portTAData[resId]||[]; var q=inp.value.trim().toLowerCase();
  if(!q){ box.style.display='none'; box.innerHTML=''; return; }
  var out=[]; for(var i=0;i<list.length && out.length<40;i++){ if(String(list[i]).toLowerCase().indexOf(q)>=0) out.push(list[i]); }
  // 18 Nov: at the Gate, an exact match or no match needs no list — the tanker note under the field says it (and must stay visible)
  if(inpId==='psVeh' && (!out.length || (out.length===1 && String(out[0]).toLowerCase()===q))){ box.style.display='none'; box.innerHTML=''; return; }
  box.innerHTML = out.length? out.map(function(n){ return '<div class="pa-ta-opt" data-v="'+escapeHtml(n)+'" onmousedown="portTAPick(this,\''+inpId+'\',\''+resId+'\')">'+escapeHtml(n)+'</div>'; }).join('') : '<div class="pa-ta-opt" style="color:var(--text3);cursor:default">No match</div>';
  box.style.display='block';
}
function portTAPick(el,inpId,resId){ var inp=document.getElementById(inpId); if(inp)inp.value=el.getAttribute('data-v'); var box=document.getElementById(resId); if(box)box.style.display='none'; if(inpId==='psVeh'){ try{ portTpNote(); }catch(e){} try{ portTankerFill(); }catch(e){} } }
function portTAHide(resId){ setTimeout(function(){ var box=document.getElementById(resId); if(box)box.style.display='none'; },200); }
/* ---- Customer master (uploaded in Port Management → Customer master) + any customer names already used on records.
   Powers the BA / Depo customer autocomplete, and the bulk customer-assignment name check against the master. ---- */
function portCustomerMasterNames(){ return (portMasters.customer||[]).map(function(m){ return (m&&m.name)?m.name:(typeof m==='string'?m:''); }).filter(Boolean); }
function portCustomerSuggest(){ var out=[], seen={}; function add(nm){ if(!nm)return; var k=portKey(nm); if(!seen[k]){seen[k]=1; out.push(nm);} } portCustomerMasterNames().forEach(add); portRows.forEach(function(x){ add(x.customerName||''); }); return out; }
/* In-flow autocomplete (renders inside the table row without being clipped by the horizontal scroll). dataFn returns the list. */
function portCustFilter(inpId, boxId, dataFn){
  var inp=document.getElementById(inpId), box=document.getElementById(boxId); if(!inp||!box)return;
  var q=(inp.value||'').trim().toLowerCase();
  if(!q){ box.style.display='none'; box.innerHTML=''; return; }
  var list=((dataFn&&dataFn())||[]).filter(function(n){return String(n).toLowerCase().indexOf(q)>=0;}).slice(0,40);
  box.innerHTML = list.length? list.map(function(n){ return '<div class="pa-inl-opt" onmousedown="portCustPick(\''+inpId+'\',\''+boxId+'\',\''+jsAttr(n)+'\')">'+escapeHtml(n)+'</div>'; }).join('') : '<div class="pa-inl-opt" style="color:var(--text3)">No match in customer master — you can still type a new name</div>';
  box.style.display='block';
}
function portCustPick(inpId, boxId, n){ var inp=document.getElementById(inpId); if(inp)inp.value=n; var box=document.getElementById(boxId); if(box)box.style.display='none'; }
function portCustBlur(boxId){ setTimeout(function(){ var b=document.getElementById(boxId); if(b)b.style.display='none'; },160); }
function portName(x){ if(x==null)return ''; if(typeof x==='string')return x; return x.name||x.port||x.plant||x.pump||x.value||(Object.values(x)[0]||''); }
function portTime(d){ if(!d)return''; try{return new Date(d).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});}catch(e){return'';} }
function pval(id){var el=document.getElementById(id);return el?el.value.trim():'';}

/* ===== Mobile / APK hardware back button — navigate in-app instead of closing ===== */
var _wheelonExitArm=false;
function wheelonArmExit(){ if(_wheelonExitArm) return false; _wheelonExitArm=true; try{toast('Press back again to exit');}catch(e){} setTimeout(function(){_wheelonExitArm=false;},2000); return true; }
function wheelonHandleBack(){
  // 1) Close an open popup/modal first
  var m=document.getElementById('portModal'); if(m && m.style.display!=='none'){ m.style.display='none'; return true; }
  var np=document.getElementById('notifPanel'); if(np && np.classList && np.classList.contains('open')){ np.classList.remove('open'); return true; }
  // 2) Port apps: a detail / weighment / GRN sub-page has a Back button — trigger it to return to the list
  var pa=document.getElementById('portApp');
  if(pa && pa.style.display!=='none'){
    var back=document.querySelector('#portContent .pd-back'); if(back){ back.click(); return true; }
    return wheelonArmExit();
  }
  // 3) Main Wheelon app: if a panel other than the dashboard is open, go to the dashboard
  var app=document.getElementById('app');
  if(app && app.style.display!=='none'){
    var act=document.querySelector('.panel.active');
    if(act && act.id!=='panelOverview'){ try{showPanel('overview');}catch(e){} return true; }
    return wheelonArmExit();
  }
  return wheelonArmExit();
}
(function(){
  try{ history.pushState(null,'',location.href); }catch(e){}
  window.addEventListener('popstate', function(){
    if(wheelonHandleBack()){ try{ history.pushState(null,'',location.href); }catch(e){} }
    else { try{ history.back(); }catch(e){} }
  });
})();

function routeAfterLogin(){
  var isPort=currentUser&&wheelonIsPort(currentUser.role);
  var app=document.getElementById('app'), pa=document.getElementById('portApp');
  if(isPort){ if(app)app.style.display='none'; if(pa)pa.style.display='block'; initPortApp(); }
  else { if(pa)pa.style.display='none'; if(app)app.style.display='block'; initApp(); }
  try{ startUsagePing(); }catch(e){}
}
async function initPortApp(){
  var u=document.getElementById('portUser'); if(u)u.textContent=(currentUser.name||'');
  try{ _portLoadT0=0; portFirstLoadNote(); }catch(e){}   // the screen says "Loading the vehicles…" until the first list is drawn
  var m=null; try{ m=await api('/api/port/masters'); }catch(e){ m=null; }
  portMasters=(m&&m.success)?m.masters:{};
  if(m&&m.success){ if(Array.isArray(m.billPersons)&&m.billPersons.length) portBillPersons=m.billPersons; portRates=m.rates||[]; _portRatesV=m.rv||''; }
  try{ portTopButtons(); portWatchViewOnly(); }catch(e){}
  await portRefresh();
  portStartAutoRefresh();
}
/* Flow order (tabs follow this): gate › pregate › loading › allocation › billing › depo › BA › trip end (+ billing manager) */
var PORT_PAGE_KEYS=['gate','pregate','loading','allocate','bill','depo','ba','tripend','billmgr'];
var PORT_PAGE_LBL={gate:'🚪 Gate',pregate:'🛂 Pre Gate',loading:'🚛 Loading',allocate:'📦 Allocation',transport:'🚚 Transport Team',bill:'🧾 Billing',depo:'🏬 Depo',ba:'🧑‍💼 BA',tripend:'✅ Trip End',billmgr:'📋 Billing Manager'};
/* 26 Oct: every login with a page from Gate to Allocation also gets the "Transport Team" page (vehicles the transport
   team added manually — they start at Allocation). It is not a tick-box page: it follows those four pages. */
var PORT_FLOW_PAGES=['gate','pregate','loading','allocate'];
/* 4 Nov (owner): the Transport Team tab sits at the EXTREME RIGHT (last tab), no longer right after Allocation. */
function portWithTransport(pages){
  if(!Array.isArray(pages) || pages.indexOf('transport')>=0) return pages;
  if(!pages.some(function(k){ return PORT_FLOW_PAGES.indexOf(k)>=0; })) return pages;
  return pages.concat(['transport']);
}
/* Resolve a login's pages. Supervisor / admin = full flow, ALWAYS every page (so newly added pages appear without
   editing the login). Otherwise the explicitly ticked pages — plus Loading whenever both its neighbours
   (Pre Gate and Allocation) are ticked, since the flow passes through it. */
function portPagesFor(role,portPages){ return portWithTransport(portPagesBase(role,portPages)); }
function portPagesBase(role,portPages){
  var ROLE_PAGES={portstock:['gate'],portgate:['pregate'],portloading:['loading'],portalloc:['allocate'],portbilling:['bill'],porttripend:['tripend'],portdepo:['depo'],portba:['ba'],portbillmgr:['billmgr'],portsuper:PORT_PAGE_KEYS.slice(),admin:PORT_PAGE_KEYS.slice()};
  if(role==='portsuper'||role==='admin') return PORT_PAGE_KEYS.slice();
  var pp=Array.isArray(portPages)?portPages.filter(function(k){return PORT_PAGE_KEYS.indexOf(k)>=0;}):[];
  if(pp.length){
    if(pp.indexOf('pregate')>=0 && pp.indexOf('allocate')>=0 && pp.indexOf('loading')<0) pp.push('loading');
    return PORT_PAGE_KEYS.filter(function(k){return pp.indexOf(k)>=0;});
  }
  return ROLE_PAGES[role]||['pregate'];
}
function portMyPages(){ return portPagesFor(currentUser&&currentUser.role, currentUser&&currentUser.portPages); }
var _portLastPage='';
function portRenderPage(pg){
  if(pg==='allocate' && _portLastPage!=='allocate'){ portAllocFilters={stage:'',product:'',load:'',bill:''}; portAllocQuery=''; }   // a forgotten filter never hides rows on the next visit
  _portLastPage=pg;
  if(pg==='gate') portRenderStock();
  else if(pg==='pregate') portRenderGate();
  else if(pg==='allocate') portRenderAlloc();
  else if(pg==='bill') portRenderBilling();
  else if(pg==='tripend') portRenderTripEnd();
  else if(pg==='depo') portRenderDepo();
  else if(pg==='ba') portRenderBA();
  else if(pg==='loading') portRenderLoading();
  else if(pg==='billmgr') portRenderBillMgr();
  else if(pg==='transport') portRenderTransport();
  else portRenderGate();
}
/* ---- Live data: every stage refreshes itself ----
   portRefresh()            after an action / page switch: reload + full re-render.
   portRefresh({quiet:true}) timer / tab switch / app comes back: reload, and re-render ONLY if something changed —
                            never while an inline form is open, a photo is uploading, a detail view is open or the
                            gate registration form is being filled. A failed reload keeps the last good list on screen
                            (it never blanks the page) and the "Updated" note shows the data is stale. */
var _portRowsSig='', _portUpdAt='', _portUpdOk=true, portScopeMissing='', _portAutoTimer=null, _portQuietTimer=null, _portRefreshing=false;
function portRowsSig(rows){ var str=JSON.stringify(rows), h=5381; for(var i=0;i<str.length;i++){ h=((h<<5)+h+str.charCodeAt(i))|0; } return str.length+':'+h; }
function portNoteRefresh(ok){
  _portUpdOk=ok; if(ok){ try{ _portUpdAt=new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',second:'2-digit'}); }catch(e){ _portUpdAt=''; } }
  document.querySelectorAll('.port-updat').forEach(function(el){ el.innerHTML=portUpdText(); });
}
/* _portCut: the list holds every open vehicle + the N most recently FINISHED trips (N when older finished trips exist
   that are not sent, else 0). The note says so — nothing is deleted, the older ones are in the reports. */
var _portCut=0;
function portCutNote(){ return _portCut ? (' · <span class="port-cutnote" title="Every vehicle that is still open is shown. Of the finished trips (trip ended) the screens show the latest '+_portCut+'; older finished trips are not deleted — see Port Management → Reports.">finished trips: latest '+_portCut+' shown</span>') : ''; }
function portUpdText(){ return _portUpdOk ? ((_portUpdAt?('Updated '+_portUpdAt):'')+portCutNote()) : '<span style="color:var(--red)">⚠ could not reload — showing last data'+(_portUpdAt?(' ('+_portUpdAt+')'):'')+'</span>'; }
function portRefreshCtl(){ return '<span class="port-updat" style="font-size:11px;color:var(--text3)">'+portUpdText()+'</span><button class="btn" style="font-size:12px;padding:9px 12px" onclick="portRefresh()" title="Reload the latest vehicles">↻ Refresh</button>'; }
function portCaptureView(){
  var v={ y:window.scrollY||0, wraps:[], focusId:'', sel:0 };
  try{ document.querySelectorAll('#portContent .wlt-wrap').forEach(function(w){ v.wraps.push(w.scrollLeft); }); }catch(e){}
  try{ var ae=document.activeElement; if(ae && ae.id && /^(INPUT|SELECT)$/.test(ae.tagName) && !ae.closest('.wlt-formrow')){ v.focusId=ae.id; v.sel=(typeof ae.selectionStart==='number')?ae.selectionStart:0; } }catch(e){}
  return v;
}
function portRestoreView(v){
  if(!v)return;
  try{ var ws=document.querySelectorAll('#portContent .wlt-wrap'); v.wraps.forEach(function(x,i){ if(ws[i]) ws[i].scrollLeft=x; }); }catch(e){}
  try{ window.scrollTo(0,v.y); }catch(e){}
  try{ if(v.focusId){ var el=document.getElementById(v.focusId); if(el){ el.focus(); if(typeof el.setSelectionRange==='function' && el.type!=='number'){ el.setSelectionRange(v.sel,v.sel); } } } }catch(e){}
}
var _pbTouchAt=0;   // when a billing-person dropdown was last touched by the operator (mouse, finger or key)
try{ ['mousedown','touchstart','keydown'].forEach(function(ev){ document.addEventListener(ev, function(e){ try{ var t=e.target; if(t && t.classList && t.classList.contains('pb-person')) _pbTouchAt=Date.now(); }catch(err){} }, true); }); }catch(e){}
/* True while the operator is mid-action on this screen (a re-render would destroy their work). */
function portBusy(){
  if(portFormOpen()) return true;
  if(_portPhotoBusy>0) return true;
  // 18 Nov: a billing-person dropdown is open. 19 Nov: only while it is really being used (touched in the last 20 s) —
  // a dropdown that merely kept the focus must not stop this screen from showing who is billing which vehicle.
  try{ var aeP=document.activeElement; if(aeP && aeP.classList && aeP.classList.contains('pb-person') && (Date.now()-_pbTouchAt)<20000) return true; }catch(e){}
  try{ var m=document.getElementById('portModal'); if(m && m.style.display && m.style.display!=='none') return true; }catch(e){}
  try{ if(document.querySelector('#portContent .pd-back')) return true; }catch(e){}
  try{ var ae=document.activeElement; if(ae && /^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName) && ae.closest('.wlt-formrow')) return true; }catch(e){}
  try{ var ids=['psVeh','psTrans','psDriver','psRemarks']; for(var i=0;i<ids.length;i++){ var e=document.getElementById(ids[i]); if(e && String(e.value||'').trim()) return true; } }catch(e){}
  return false;
}
/* 18 Nov (speed):
   - A save's reply carries the saved vehicle; portApplyRow() puts it into the list and portRefresh() draws the page at
     once from memory, then checks the server quietly in the background.
   - Reloads send the version they already hold: when nothing changed the server answers "unchanged" (no list sent).
   - A reload asked for while another one is running is no longer dropped: it runs right after.
   - A list that is older than a save made from this screen never takes the saved vehicle back (portMergePending). */
var _portRefreshAgain=false, _portApplied=false, _portListV='', _portTpV='', _portPending={};
/* The first list of a session. The screen is never left blank: it says the vehicles are loading (with the seconds), and
   if the list does not arrive it says why and keeps trying by itself. */
var _portDrawn=false, _portLoadT0=0, _portLoadTimer=null, _portLastErr='', _portSigDirty=false;
function portFirstLoadNote(failed){
  if(_portDrawn) return;
  var pc=document.getElementById('portContent'); if(!pc) return;
  if(!_portLoadT0) _portLoadT0=Date.now();
  var secs=function(){ return Math.max(0, Math.round((Date.now()-_portLoadT0)/1000)); };
  var box='max-width:520px;margin:60px auto;padding:22px 24px;background:#fff;border-radius:14px;text-align:center;font-size:14px;line-height:1.6;color:var(--text2);border:1px solid ';
  pc.innerHTML = failed
    ? '<div id="portFirstLoad" style="'+box+'#f3d38a"><div style="font-size:15px;font-weight:700;color:#8a5a00;margin-bottom:6px">The vehicle list has not arrived yet</div><div>'+escapeHtml(_portLastErr||'The server did not answer.')+'</div><div style="font-size:12px;color:var(--text3);margin-top:4px">Trying again by itself — keep this page open.</div><div style="margin-top:12px"><button class="btn btn-primary" onclick="portRefresh()">↻ Try now</button></div></div>'
    : '<div id="portFirstLoad" style="'+box+'#dfe7ea"><div style="font-size:15px;font-weight:700;margin-bottom:6px">⏳ Loading the vehicles…</div><div><span id="portFirstLoadSecs">'+secs()+'</span> s · a big list can take a minute. Keep this page open.</div>'+(_portLastErr?('<div style="font-size:12px;color:#8a5a00;margin-top:6px">Last try: '+escapeHtml(_portLastErr)+'</div>'):'')+'</div>';
  if(!_portLoadTimer) _portLoadTimer=setInterval(function(){ if(_portDrawn){ clearInterval(_portLoadTimer); _portLoadTimer=null; return; } var el=document.getElementById('portFirstLoadSecs'); if(el) el.textContent=secs(); }, 1000);
}
/* Forget the port data on logout: the next login on this device starts clean (and never sees the previous list). */
function portResetState(){
  portRows=[]; portTpMarks={pending:[],linked:{},flags:{}}; _portPending={}; _portApplied=false;
  _portListV=''; _portTpV=''; _portRowsSig=''; _portDrawn=false; _portLoadT0=0; _portLastErr=''; _portSigDirty=false; _portCut=0;
  try{ var pc=document.getElementById('portContent'); if(pc) pc.innerHTML=''; var sb=document.getElementById('portSuperBar'); if(sb) sb.remove(); var tb=document.getElementById('portTopBtns'); if(tb) tb.innerHTML=''; }catch(e){}
}
function portRenderNow(){
  _portDrawn=true;
  var pages=portViewPages();   // C3: every login sees every stage (acts only on its own)
  if(pages.length>1){ portRenderMulti(pages); }
  else { var sb=document.getElementById('portSuperBar'); if(sb)sb.remove(); portRenderPage(pages[0]||'pregate'); }
}
function portHistLen(r){ return (r && Array.isArray(r.history)) ? r.history.length : 0; }
function portApplyRow(row, ps, pi){
  if(!row || !row._id) return;
  var id=String(row._id), i=-1;
  for(var k=0;k<portRows.length;k++){ if(String(portRows[k]._id)===id){ i=k; break; } }
  if(i>=0) portRows[i]=row; else portRows.unshift(row);
  _portPending[id]={ row:row, t:Date.now(), ps:(typeof ps==='number' && ps>0)?ps:0, pi:String(pi||'') };
  _portApplied=true;
}
/* A list never takes back what this screen has just saved.
   18 Nov (late night): every save's reply and every list carry the server's change number (`ps`). A saved vehicle is
   kept until a list arrives that goes at least as far as that save — however long that list takes. (Until now it was
   kept for 20 seconds only; on live a list took 38 s, so a vehicle that had just been saved jumped back a stage or
   vanished for up to a minute: "the vehicles are getting wiped out".) Five minutes is the outer limit.
   The change numbers of two different server processes cannot be compared (`pi` = the process; during a deploy the
   previous server may answer the save and the new one the list): the saved vehicle is then kept until the list shows
   at least as much of its history, five minutes at most. A server that sends no change number: the 20-second rule. */
function portMergePending(rows, listPs, listPi){
  var ids=Object.keys(_portPending); if(!ids.length) return rows;
  var now=Date.now(), idx={}, lp=(typeof listPs==='number' && listPs>0)?listPs:0, lpi=String(listPi||'');
  rows.forEach(function(r,i){ idx[String(r._id)]=i; });
  ids.forEach(function(id){
    var p=_portPending[id], both=!!(p.ps && lp), exact=both && p.pi===lpi, i=idx[id];
    if(exact){ if(lp>=p.ps || now-p.t>300000){ delete _portPending[id]; return; } }   // the list goes as far as this save: it is right
    else if(now-p.t>(both?300000:20000)){ delete _portPending[id]; return; }
    if(i===undefined){ rows.unshift(p.row); return; }                       // not in this (older) list yet: keep ours
    if(!exact && portHistLen(rows[i])>=portHistLen(p.row)) delete _portPending[id];     // the server copy has caught up
    else rows[i]=p.row;                                                      // the list is older than our save
  });
  return rows;
}
async function portRefresh(opts){
  opts=opts||{};
  if(!opts.quiet && _portApplied){
    // the saved vehicle is already in memory: draw the page NOW, then check the server quietly
    _portApplied=false;
    try{ portRenderNow(); _portSigDirty=true; portNoteRefresh(true); }catch(e){}   // the list's fingerprint is worked out later, off the click (it is slow on a heavy list)
    opts={quiet:true};
  }
  if(_portRefreshing){ _portRefreshAgain=true; return; } _portRefreshing=true;
  try{
    var d=null, mk=null;
    if(!_portDrawn){ try{ portFirstLoadNote(); }catch(e){} }
    try{ var both=await Promise.all([ api('/api/port/list'+(_portListV?('?v='+encodeURIComponent(_portListV)):'')), Promise.resolve().then(function(){ return api('/api/port/tp-marks'+(_portTpV?('?v='+encodeURIComponent(_portTpV)):'')); }).catch(function(){ return null; }) ]); d=both[0]; mk=both[1]; }catch(e){ d=null; _portLastErr=(e&&e.name==='AbortError') ? 'The server took longer than 5 minutes to send the list.' : ('No answer from the server ('+String((e&&e.message)||e||'network').slice(0,80)+').'); }
    if(!(d&&d.success)){
      if(d && d.error) _portLastErr=String(d.error);
      portNoteRefresh(false);
      if(!_portDrawn){ try{ portFirstLoadNote(true); }catch(e){} setTimeout(function(){ if(!_portDrawn) portRefresh({quiet:true}); }, 8000); }   // nothing on screen yet: say so and try again
      else if(!opts.quiet) toast('Could not reload vehicles — showing the last list','var(--red)');
      return;
    }
    _portLastErr='';
    if(d.rv && d.rv!==_portRatesV){ _portRatesV=d.rv; portLoadRates().then(function(){ try{ if(!portBusy()) portRenderNow(); }catch(e){} }); }   // the rate master changed
    var marksNew=(mk && mk.success && !mk.unchanged);
    if(d.unchanged && !marksNew){
      if(!_portDrawn){ _portListV=''; _portTpV=''; setTimeout(function(){ portRefresh({quiet:true}); }, 0); return; }   // nothing drawn yet: ask for the whole list
      portNoteRefresh(true); return;   // nothing changed on the server: no list was sent
    }
    var marks=marksNew ? { pending:mk.pending||[], linked:mk.linked||{}, flags:mk.flags||{} } : portTpMarks;   // transport-team marks (kept if this call fails)
    var rows=d.unchanged ? portRows : portMergePending(d.rows||[], d.ps, d.pi);
    var accept=function(){
      portTpMarks=marks; if(marksNew) _portTpV=mk.v||'';
      if(!d.unchanged){ portRows=rows; portScopeMissing=d.scopeMissing||''; _portListV=d.v||''; _portCut=(d.cut===true)?(Number(d.hist)||500):0; }
    };
    if(_portSigDirty){ try{ _portRowsSig=portRowsSig(portRows)+'|'+portRowsSig(portTpMarks); }catch(e){ _portRowsSig=''; } _portSigDirty=false; }
    var sig=portRowsSig(rows)+'|'+portRowsSig(marks);
    if(opts.quiet && _portDrawn && sig===_portRowsSig){ accept(); portNoteRefresh(true); return; }   // nothing changed — leave the screen alone
    if(opts.quiet && _portDrawn && portBusy()){ return; }                                  // changed, but the operator is mid-action — next tick (asked again: the version is not kept)
    accept(); _portRowsSig=sig;
    var keep=opts.quiet?portCaptureView():null;
    portRenderNow();
    portNoteRefresh(true);
    if(keep) portRestoreView(keep);
  } finally {
    _portRefreshing=false;
    if(_portRefreshAgain){ _portRefreshAgain=false; setTimeout(function(){ portRefresh({quiet:true}); }, 0); }
  }
}
function portAutoTick(){
  try{
    if(document.hidden) return;
    var pa=document.getElementById('portApp'); if(!pa || pa.style.display==='none') return;
    if(!authToken) return;
    if(_portRefreshing) return;   // the last check is still on its way (slow network): do not queue another behind it
    portRefresh({quiet:true});
  }catch(e){}
}
/* 18 Nov (night): the screen asks every 10 seconds (was 30) whether anything changed. The question costs the server
   nothing (it answers "unchanged" from memory) and a change made by another login now shows within about 10 seconds:
   the server keeps the list in memory and reads only the changed vehicle. */
var PORT_POLL_MS=10000;
function portStartAutoRefresh(){ if(_portAutoTimer) return; _portAutoTimer=setInterval(portAutoTick, PORT_POLL_MS); }
/* Tab switches inside a page re-render from memory instantly, then quietly pull the latest data. */
function portQuietRefresh(){ if(_portQuietTimer) clearTimeout(_portQuietTimer); _portQuietTimer=setTimeout(function(){ _portQuietTimer=null; portRefresh({quiet:true}); }, 250); }
var portSuperTab='';
function portSetSuperTab(t){ portSuperTab=t; portRenderMulti(portViewPages()); portRefresh(); }
/* Keep counts/lists live: re-fetch when the port tab regains focus (e.g. after an admin
   deleted a record in another tab) — but NEVER while the operator is mid-action:
   typing in a field, has an inline form open, or has just come back from the camera /
   gallery picker with a photo still uploading. (Re-rendering then would destroy the open
   form and lose the photo — the "page refreshed after clicking a photo" bug.) */
var _portPhotoBusy=0;
function portFormOpen(){
  try{ var rows=document.querySelectorAll('.wlt-formrow'); for(var i=0;i<rows.length;i++){ if(rows[i].style.display!=='none') return true; } }catch(e){}
  return false;
}
(function(){
  document.addEventListener('visibilitychange', function(){
    if(document.hidden) return;
    var pa=document.getElementById('portApp'); if(!pa || pa.style.display==='none') return;
    try{ portRefresh({quiet:true}); }catch(e){}   // quiet: re-renders only if something changed, never mid-action
  });
})();
function portRenderMulti(pages){
  var pc=document.getElementById('portContent'); if(!pc)return;
  var bar=document.getElementById('portSuperBar');
  if(!bar){ bar=document.createElement('div'); bar.id='portSuperBar'; bar.style.cssText='padding:14px 22px 0'; pc.parentNode.insertBefore(bar, pc); }
  if(pages.indexOf(portSuperTab)<0){ var mine0=portMyPages().filter(function(k){return pages.indexOf(k)>=0;}); portSuperTab=mine0[0]||pages[0]; }
  var mineP=portMyPages(), anyVo=pages.some(function(k){return mineP.indexOf(k)<0;});
  bar.innerHTML='<div style="font-size:10px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--text3);margin-bottom:6px">'+(anyVo?'All stages <span style="text-transform:none;letter-spacing:0;font-weight:500">· 👁 = view only</span>':'Your pages')+'</div><div class="port-tabs" style="flex-wrap:wrap">'+pages.map(function(k){var vo=mineP.indexOf(k)<0; return '<div class="port-tab '+(portSuperTab===k?'on':'')+(vo?' port-tab-vo':'')+'" '+(vo?'style="opacity:.8" title="View only"':'')+' onclick="portSetSuperTab(\''+k+'\')">'+(vo?'👁 ':'')+(PORT_PAGE_LBL[k]||k)+'</div>';}).join('')+'</div>';
  portRenderPage(portSuperTab);
  try{ if(portIsViewOnly()){ portViewOnlyBanner(); portLockActions(document.getElementById('portContent')); } }catch(e){}
}

/* ---- Share the current operational screen on WhatsApp (text summary of what's on screen) ---- */
function portShareBtn(){ var n=portSelIds().length; return '<div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;align-items:center;margin:2px 0 12px"><span id="portSelInfo" style="font-size:11.5px;color:var(--primary);font-weight:600;margin-right:auto">'+(n?('✓ '+n+' selected · <a onclick="portSelClearRerender()" style="cursor:pointer;text-decoration:underline;color:var(--text3);font-weight:500">clear</a>'):'')+'</span>'+portRefreshCtl()+'<button class="btn" style="font-size:12px;padding:9px 14px" onclick="portExportOpen()">⬇ Export Excel</button><button class="btn btn-green" style="font-size:12px;padding:9px 14px" onclick="portShareWhatsApp()"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M17.5 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15s-.77.96-.94 1.16c-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.4-1.48-.9-.8-1.5-1.77-1.67-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.34.44-.51.15-.17.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.53.08-.8.38-.28.3-1.05 1.02-1.05 2.48s1.08 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.35.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.3.18-1.42-.07-.12-.27-.2-.57-.35zM12.04 21.95a9.9 9.9 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.82 9.82 0 0 1 6.98 2.9 9.82 9.82 0 0 1 2.9 6.98c0 5.46-4.44 9.9-9.9 9.9z"/></svg>Share on WhatsApp</button></div>'; }
function portShareRole(){ if(portSuperTab==='transport' && portMyPages().indexOf('transport')>=0) return 'transport'; var role=currentUser.role; if(role==='portsuper'||role==='portmulti'||portViewPages().length>1){ role = portSuperTab==='gate'?'portstock':portSuperTab==='pregate'?'portgate':portSuperTab==='loading'?'portloading':portSuperTab==='allocate'?'portalloc':portSuperTab==='tripend'?'porttripend':portSuperTab==='depo'?'portdepo':portSuperTab==='ba'?'portba':'portbilling'; } return role; }
function portShareDest(x){ var dt=(PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:(x.destinationType||'')); return (dt+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):'')).trim()||'—'; }
/* Destination split into its own Type + Name columns for Excel analysis (matches the uploaded Bulk Allocation format). */
function portDestTypeLabel(x){ return x.destinationType ? (PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:x.destinationType) : ''; }
function portDestNameOnly(x){ return x.destinationName ? stripLocCodes(x.destinationName) : ''; }
function portShareText(){
  var role=portShareRole(), L=[], CAP=40, day='';
  try{ day=new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}); }catch(e){}
  function tail(arr,n){ if(!arr.length)L.push('— none —'); if(arr.length>n)L.push('…and '+(arr.length-n)+' more'); }
  if(role==='portgate'){
    var mp=portScopePort();
    var inR=portRows.filter(function(x){return !x.gateOut;}), outR=portRows.filter(function(x){return x.gateOut;});
    L.push('*WHEELON · Gate'+(mp?(' · '+mp):'')+'*'); if(day)L.push(day); L.push(''); L.push('IN: '+inR.length+'    OUT: '+outR.length); L.push('');
    if((portGateTab||'in')==='out'){ L.push('*Vehicles OUT:*'); outR.slice(0,CAP).forEach(function(x){ L.push('• '+x.vehicleNo+'  (in '+portTime(x.arrivedAt)+', out '+portTime(x.gateOutAt)+')'); }); tail(outR,CAP); }
    else { L.push('*Inside now:*'); inR.slice(0,CAP).forEach(function(x){ var a=(x.allocCount>0)||x.status==='allocated'||x.status==='completed'; L.push('• '+x.vehicleNo+'  (in '+portTime(x.arrivedAt)+')'+(a?' ✓Alloc':'')+(x.billStatus==='billed'?' ✓Bill':'')); }); tail(inR,CAP); }
  } else if(role==='portalloc'){
    var scope=(portAllocPort&&portAllocPort!=='all')?portAllocPort:'All ports';
    var arr=portRows.filter(function(x){return x.status==='arrived' && (portAllocPort==='all'||(x.port||'')===portAllocPort);});
    var run=portRows.filter(function(x){return x.status==='allocated' && (portAllocPort==='all'||(x.port||'')===portAllocPort);});
    L.push('*WHEELON · Allocation · '+scope+'*'); if(day)L.push(day); L.push(''); L.push('To Allocate: '+arr.length+'    Running: '+run.length); L.push('');
    if((portAllocTab||'allocate')==='reallocate'){ L.push('*Running trips:*'); run.slice(0,CAP).forEach(function(x){ L.push('• '+x.vehicleNo+' → '+portShareDest(x)+(x.reallocCount>0?(' (↻'+x.reallocCount+')'):'')+(x.billStatus==='billed'?' ✓Bill':'')); }); tail(run,CAP); }
    else { L.push('*To allocate:*'); arr.slice(0,CAP).forEach(function(x){ L.push('• '+x.vehicleNo+'  ('+(x.port||'')+')'); }); tail(arr,CAP); }
  } else if(role==='portbilling'){
    var all=portRows.filter(function(x){return x.status==='allocated' && !x.awaitingCustomer;});
    var pend=all.filter(function(x){return x.billStatus!=='billed';}), bild=all.filter(function(x){return x.billStatus==='billed';});
    L.push('*WHEELON · Billing*'); if(day)L.push(day); L.push(''); L.push('To Bill: '+pend.length+'    Billed: '+bild.length); L.push('');
    var arrb=(portBillTab==='billed')?bild:pend;
    L.push(portBillTab==='billed'?'*Billed:*':'*Pending billing:*');
    arrb.slice(0,CAP).forEach(function(x){ L.push('• '+x.vehicleNo+' → '+portShareDest(x)+((x.rerouted&&x.billStatus!=='billed')?' (rerouted)':'')); }); tail(arrb,CAP);
  } else if(role==='porttripend'){
    var running=portRows.filter(function(x){return x.status==='allocated';});
    L.push('*WHEELON · Trip End (GRN)*'); if(day)L.push(day); L.push(''); L.push('Running trips: '+running.length); L.push('');
    running.slice(0,CAP).forEach(function(x){ L.push('• '+x.vehicleNo+' → '+portShareDest(x)+'  ('+(x.port||'')+')'); }); tail(running,CAP);
  } else if(role==='portstock'){
    var loc=(currentUser&&currentUser.stockLocation)||'';
    var inS=portStockRows.filter(function(x){return x.direction==='in';}), outS=portStockRows.filter(function(x){return x.direction==='out';});
    L.push('*WHEELON · Stock Point'+(loc?(' · '+loc):'')+'*'); if(day)L.push(day); L.push(''); L.push('IN: '+inS.length+'    OUT: '+outS.length); L.push('');
    var arrs=((portStockTab||'in')==='out')?outS:inS;
    L.push((portStockTab||'in')==='out'?'*OUT:*':'*IN:*');
    arrs.slice(0,CAP).forEach(function(x){ L.push('• '+x.tankerNo+' · '+(x.state==='filled'?'Filled':'Empty')+(x.transporterName?(' · '+x.transporterName):'')+(x.driverPhone?(' · 📞'+x.driverPhone):'')+'  ('+portTime(x.at)+')'); }); tail(arrs,CAP);
  } else if(role==='portloading'){
    var lp=portGateScoped().filter(portLoadingPending);
    L.push('*WHEELON · Loading*'); if(day)L.push(day); L.push(''); L.push('Waiting to load: '+lp.length); L.push('');
    lp.slice(0,CAP).forEach(function(x){ L.push('• '+x.vehicleNo+(x.productType?(' · '+x.productType):'')+(x.vehicleCapacity?(' · '+fmtCap(x.vehicleCapacity)):'')+(x.transporterName?(' · '+x.transporterName):'')+'  (in '+portTime(x.arrivedAt)+')'); }); tail(lp,CAP);
  } else if(role==='portdepo'){
    var mydp=portScopeDepo(), mydpk=depoKey(mydp);
    var dmine=portRows.filter(function(x){ return !mydpk || !x.depoName || depoKey(x.depoName)===mydpk; });
    var dInb=dmine.filter(function(x){return x.destinationType==='depo' && !x.depoInSystemAt;});
    var dAt=dmine.filter(function(x){return x.depoStage==='arrived';});
    var dOut=dmine.filter(function(x){return x.depoStage==='departed';});
    L.push('*WHEELON · Depo'+(mydp?(' · '+mydp):'')+'*'); if(day)L.push(day); L.push(''); L.push('Awaiting IN: '+dInb.length+'    At depo: '+dAt.length+'    Departed: '+dOut.length); L.push('');
    var dsrc = (portDepoTab==='atdepo')?dAt:(portDepoTab==='departed')?dOut:dInb;
    L.push(portDepoTab==='atdepo'?'*At depo (awaiting Out):*':portDepoTab==='departed'?'*Departed:*':'*To mark IN:*');
    dsrc.slice(0,CAP).forEach(function(x){ L.push('• '+x.vehicleNo+(x.depoInSystemAt?('  (in '+portTime(x.depoInSystemAt)+')'):'')+(x.billStatus==='billed'?' ✓Bill':'')); }); tail(dsrc,CAP);
  } else { L.push('*WHEELON Port*'); if(day)L.push(day); }
  L.push(''); L.push('— Wheelon');
  return L.join('\n');
}
function portShareSelText(){ var ids=portSelIds(); var byId={}; (portRows||[]).forEach(function(x){byId[x._id]=x;}); var L=['*WHEELON — selected vehicles*']; var day=''; try{day=new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});}catch(e){} if(day)L.push(day); L.push(''); var n=0; ids.forEach(function(id){ var x=byId[id]; if(!x)return; n++; var bits=[x.vehicleNo]; if(x.port)bits.push(x.port); var dt=x.destinationType?((PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:x.destinationType)+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):'')):''; if(dt)bits.push(dt); if(x.vehicleCapacity)bits.push(fmtCap(x.vehicleCapacity)); if(x.ba)bits.push('BA: '+x.ba); if(x.driverPhone)bits.push('📞'+x.driverPhone); L.push('• '+bits.join(' · ')); }); L.push(''); L.push(n+' vehicle'+(n===1?'':'s')+' selected'); L.push('— Wheelon'); return L.join('\n'); }
/* Bulk "Share on WhatsApp" = the current view (chip + tab), with a field picker. Per-row share buttons are separate. */
function portShareWhatsApp(){ portPickModal('share'); }

/* ---- User 1: Gate — In / Out segments (per-port, date-wise) ---- */
var portGateQuery='';
var portGatePort='';   // bifurcation filter (manager Pre-Gate view): '' = all ports
function portSetGateTab(t){ portGateTab=t; portRenderGate(); portQuietRefresh(); }
function portGateSetPort(pn){ portGatePort=(portKey(portGatePort)===portKey(pn)?'':pn); portRenderGate(); }
function portGateSearch(){ var e=document.getElementById('pgSearch'); portGateQuery=e?e.value:''; portGateRenderList(); }
/* ---- Scoping rule (mirrors the server exactly) ----
   Only single-purpose OPERATOR logins are scoped: gate/stock by their port, depo by their depo, BA by their BA name.
   Managers — multi-page (portmulti), supervisor (portsuper) and admin — always see EVERY vehicle at every stage,
   even if a port / depo / BA happens to be filled in on their login. */
function portScopePort(){ var r=currentUser&&currentUser.role; if(r==='admin'||r==='portsuper') return ''; return String((currentUser&&currentUser.port)||''); }
function portScopeDepo(){ var r=currentUser&&currentUser.role; return (r==='portdepo') ? String(currentUser.depoName||'') : ''; }
function portScopeBA(){ var r=currentUser&&currentUser.role; return (r==='portba') ? String(currentUser.ba||'') : ''; }
/* Scope Pre Gate / Gate to the operator's own port; managers see all ports. */
function portKey(s){ return String(s==null?'':s).trim().toLowerCase(); }
function portGateScoped(){
  var myPort=portScopePort();
  if(!myPort) return portRows;
  var k=portKey(myPort);
  return portRows.filter(function(x){return portKey(x.port)===k;});
}
/* ---- Reusable bifurcation chips: a reactive All / <value> toggle row that filters a page by a row field
   (port, or BA name). Counts come from countRows; selecting a chip calls setterFn(value). ---- */
function portBifChips(values, cur, setterFn, countRows, field){
  var seen={}, vals=[]; (values||[]).forEach(function(v){ if(v&&!seen[portKey(v)]){seen[portKey(v)]=1;vals.push(v);} });
  if(vals.length<1) return '';
  function cnt(v){ return countRows.filter(function(x){ return !v || portKey(x[field])===portKey(v); }).length; }
  var chips=[['','All']].concat(vals.map(function(v){return [v,v];}));
  return '<div class="port-tabs" style="flex-wrap:wrap;margin-bottom:8px">'+chips.map(function(c){ var on=(portKey(cur)===portKey(c[0])); return '<div class="port-tab'+(on?' on':'')+'" onclick="'+setterFn+'(\''+jsAttr(c[0])+'\')">'+escapeHtml(c[1])+' <span class="cnt">'+cnt(c[0])+'</span></div>'; }).join('')+'</div>';
}
function portRenderGate(){
  var myPort=portScopePort();
  var allRows=portGateScoped();
  var showChips=!myPort;                                   // manager (all ports) gets the bifurcation toggle
  if(!showChips) portGatePort='';
  var rows=(portGatePort)?allRows.filter(function(x){return portKey(x.port)===portKey(portGatePort);}):allRows;
  var pend=rows.filter(function(x){return x.status==='pregate' && !x.gateOut;});
  var inRows=rows.filter(function(x){return x.status!=='pregate' && !x.gateOut;});
  var outRows=rows.filter(function(x){return x.gateOut;});
  var tab=portGateTab||'pending';
  var c=document.getElementById('portContent');
  c.innerHTML='<div class="port-h">Pre Gate</div><div class="port-hint">'+(myPort?('📍 '+escapeHtml(myPort)+' · '):'')+'Tap Vehicle IN for arriving vehicles; mark OUT when they leave.</div>'+
   (showChips?portBifChips(portBillPorts(), portGatePort, 'portGateSetPort', allRows, 'port'):'')+
   '<div class="port-tabs">'+
     '<div class="port-tab '+(tab==='pending'?'on':'')+'" onclick="portSetGateTab(\'pending\')">To mark IN <span class="cnt">'+pend.length+'</span></div>'+
     '<div class="port-tab '+(tab==='in'?'on':'')+'" onclick="portSetGateTab(\'in\')">Inside <span class="cnt">'+inRows.length+'</span></div>'+
     '<div class="port-tab '+(tab==='out'?'on':'')+'" onclick="portSetGateTab(\'out\')">Out <span class="cnt">'+outRows.length+'</span></div>'+
   '</div>'+
   '<div onclick="portGateDiff()" style="cursor:pointer;background:#eef4f3;border:1px solid var(--border);border-radius:10px;padding:9px 12px;margin:2px 0 12px;font-size:12.5px;display:flex;justify-content:space-between;align-items:center;gap:8px"><span>To mark IN <b>'+pend.length+'</b> − Inside <b>'+inRows.length+'</b> = <span style="color:var(--primary,#e2661e);font-weight:700">Difference '+Math.max(0,pend.length-inRows.length)+'</span></span><span style="color:var(--text3);white-space:nowrap">tap to view ›</span></div>'+
   (tab==='pending' ? '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:2px 0 12px;padding:10px 12px;background:#fff7f0;border:1px solid #f3d6a8;border-radius:10px"><span style="font-size:12px;font-weight:700;color:var(--text2)">⬇ Bulk mark IN</span><input type="datetime-local" id="pgBulkTime" class="port-input" value="'+portNowLocalInput()+'" style="width:auto;flex:0 1 210px;margin:0;padding:6px 8px;font-size:12px"><button class="wlt-btn b-primary" onclick="portGateBulkIn()">✓ Mark selected IN</button><span style="font-size:11.5px;color:var(--text3)">tick vehicles below, then click</span></div>' : '')+
   portSearchBar('pgSearch','portGateSearch()',portGateQuery)+
   portShareBtn()+'<div id="pgList"></div>';
  portGateRenderList();
}
async function portGateBulkIn(){
  var ids=portSelIds().filter(function(id){ var x=portRows.find(function(r){return r._id===id;}); return x && x.status==='pregate' && !x.gateOut; });
  if(!ids.length){ toast('Tick at least one waiting vehicle to mark IN','var(--amber)'); return; }
  var man=pval('pgBulkTime')||portNowLocalInput();
  var d=await api('/api/port/gatein-bulk','POST',{ids:ids,manualAt:man});
  if(d&&d.success){ toast('✓ Marked '+d.done+' vehicle(s) IN'+(d.failed&&d.failed.length?(' · '+d.failed.length+' skipped'):'')); portSel={}; portGateTab='in'; portRefresh(); }
  else toast((d&&d.error)||'Failed','var(--red)');
}
function portGateDiff(){
  var rows=portGateScoped();
  var pend=rows.filter(function(x){return x.status==='pregate' && !x.gateOut;});
  var inside=rows.filter(function(x){return x.status!=='pregate' && !x.gateOut;}).length;
  var diff=Math.max(0, pend.length-inside);
  var body='<div style="font-size:12.5px;color:var(--text2);margin-bottom:12px;line-height:1.6">To mark IN <b>'+pend.length+'</b> &minus; Inside <b>'+inside+'</b> = <b style="color:var(--primary,#e2661e)">'+diff+'</b>.<br>Below are the <b>'+pend.length+'</b> vehicle(s) registered at the Gate but not yet marked IN.</div>';
  if(!pend.length){ body+='<div class="port-card port-empty">No vehicles waiting — all registered vehicles are inside.</div>'; }
  else {
    body+='<div style="margin-bottom:10px"><button class="btn btn-primary" onclick="portGateDiffExcel()">⬇ Download Excel</button></div>';
    body+='<div style="max-height:58vh;overflow:auto">'+pend.map(function(x){ return '<div class="pg-row" style="flex-wrap:wrap"><span class="veh">'+escapeHtml(x.vehicleNo)+'</span>'+portTokenPill(x)+'<span class="tm" style="flex-basis:100%;text-align:left;margin-top:3px">'+escapeHtml(x.port||'')+' · registered '+portTime(x.registeredAt||x.createdAt)+(x.driverPhone?(' · 📞 '+escapeHtml(x.driverPhone)):'')+'</span></div>'; }).join('')+'</div>';
  }
  portModal('⏳ To mark IN vs Inside', body);
}
function portGateDiffExcel(){
  var rows=portGateScoped();
  var pend=rows.filter(function(x){return x.status==='pregate' && !x.gateOut;});
  if(!pend.length){ toast('Nothing to download'); return; }
  var aoa=[['Token No','Vehicle','Port','Product','Capacity','Load','Transporter','Driver Phone','Registered Date','Registered Time','Registered By']];
  pend.forEach(function(x){ aoa.push([((x.tokenNo||x.tokenNo===0)&&x.tokenNo>0?x.tokenNo:''), x.vehicleNo||'', x.port||'', x.productType||'', fmtCap(x.vehicleCapacity)||'', pmLoadTxt(x), x.transporterName||'', x.driverPhone||'', pmDateOnly(x.registeredAt||x.createdAt), pmTimeOnly(x.registeredAt||x.createdAt), x.registeredByName||'']); });
  try{
    var ws=XLSX.utils.aoa_to_sheet(aoa), wb=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'To Mark IN');
    XLSX.writeFile(wb, 'Wheelon_ToMarkIN.xlsx');
  }catch(e){ toast('Excel export failed','var(--red)'); }
}
var PG_COLS=9;
function portGateRenderList(){
  var rows=portGateScoped();
  if(portGatePort) rows=rows.filter(function(x){return portKey(x.port)===portKey(portGatePort);});
  var tab=portGateTab||'pending';
  var base = tab==='out' ? rows.filter(function(x){return x.gateOut;})
    : tab==='in' ? rows.filter(function(x){return x.status!=='pregate' && !x.gateOut;})
    : rows.filter(function(x){return x.status==='pregate' && !x.gateOut;});
  var q=portGateQuery.trim().toLowerCase();
  if(q) base=base.filter(function(x){return String(x.vehicleNo||'').toLowerCase().indexOf(q)>=0;});
  base=portSortNewest(base); // entry sequence, newest on top (same rule in every stage)
  var el=document.getElementById('pgList'); if(!el)return;
  if(!base.length){ el.innerHTML='<div class="port-card port-empty">'+(q?'No vehicle matches that search.':(tab==='out'?'No vehicles marked out yet.':(tab==='in'?'No vehicles inside right now.':'No vehicles waiting to be marked IN.')))+'</div>'; return; }
  var head='<tr><th class="wlt-frz">Vehicle</th><th>Product</th><th>Capacity</th><th>Load</th><th>Port In Time</th><th>Driver</th><th>Transporter</th><th>IN</th><th>OUT</th></tr>';
  el.innerHTML='<div class="wlt-wrap"><table class="wlt"><thead>'+head+'</thead><tbody>'+base.map(function(x){return portGateRowTable(x,tab);}).join('')+'</tbody></table></div>';
}
function portGateRowTable(x,tab){
  var id=x._id;
  var inDone = x.status!=='pregate';
  var outDone = !!x.gateOut;
  var allocDone=(x.allocCount>0)||x.status==='allocated'||x.status==='completed'||!!x.rerouted;
  var frz='<td class="wlt-frz">'+portSelCheckbox(id)+'<span class="veh">'+escapeHtml(x.vehicleNo)+'</span>'+portTokenPill(x)+portTpChips(x)+portPortTag(x)+'</td>';
  var load = portLoadBadge(x);
  // 19 Nov (owner): the column is "Port In Time" on every stage = the time the vehicle was taken in at the Gate. The
  // Pre-Gate's own IN / OUT times follow underneath. (Only the text is escaped; the badges are HTML — until now the
  // whole cell was escaped, so a badge showed as raw "<span…>" text: open item 10 since 21 Oct.)
  var tSub = outDone ? ('In '+portTime(x.arrivedAt)+' · Out '+portTime(x.gateOutAt)) : (inDone ? ('In '+portTime(x.arrivedAt)) : '');
  var tBadge = outDone ? (x.gateOutAuto?' <span class="wlt-badge" title="Marked OUT automatically when the vehicle reached its depo / ended its trip">auto</span>':'')
             : ((inDone && x.status==='completed')?' <span class="wlt-badge pend">trip ended · mark OUT</span>':'');
  var timing = escapeHtml(portTime(x.registeredAt||x.createdAt)) + (tSub?('<div class="wlt-tsub" style="font-size:11px;color:var(--text3);margin-top:2px">'+escapeHtml(tSub)+tBadge+'</div>'):'');
  var inBtn = !inDone
    ? '<button class="wlt-btn b-primary" onclick="portGateShowForm(\''+id+'\',\'in\')">✓ IN</button>'
    : '<button class="wlt-btn faded" disabled>IN ✓</button>';
  var billDone=x.billStatus==='billed';
  var outBtn = outDone
    ? '<button class="wlt-btn faded" disabled>OUT ✓</button>'
    : (inDone && billDone)
      ? '<button class="wlt-btn b-teal" onclick="portGateShowForm(\''+id+'\',\'out\')">OUT ↗</button>'
      : '<button class="wlt-btn faded" onclick="portGateOutLocked(\''+id+'\')">OUT 🔒</button>';
  var dataRow='<tr class="wlt-data">'+frz+
    '<td>'+escapeHtml(x.productType||'—')+'</td>'+
    '<td>'+escapeHtml(fmtCap(x.vehicleCapacity)||'—')+'</td>'+
    '<td>'+load+'</td>'+
    '<td>'+timing+'</td>'+
    '<td>'+(x.driverPhone?('📞 '+escapeHtml(x.driverPhone)):'—')+'</td>'+
    '<td>'+escapeHtml(x.transporterName||'—')+'</td>'+
    '<td>'+inBtn+'</td>'+
    '<td>'+outBtn+portCorrectBtn(id)+portReverseBtn(id)+'</td></tr>';
  var formRow='<tr class="wlt-formrow" id="pgForm_'+id+'" style="display:none"><td colspan="'+PG_COLS+'"><div class="wlt-form" id="pgFormBody_'+id+'"></div></td></tr>';
  return dataRow+formRow;
}
function portGateShowForm(id,kind){
  var body=document.getElementById('pgFormBody_'+id), row=document.getElementById('pgForm_'+id);
  if(!body||!row)return;
  var isIn=kind==='in';
  body.innerHTML='<div class="port-label" style="margin-bottom:6px">Actual '+(isIn?'IN':'OUT')+' time <span style="color:var(--red)">★</span></div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'+
      '<input type="datetime-local" class="port-input" id="'+(isIn?'pgInMan_':'pgOutMan_')+id+'" value="'+portNowLocalInput()+'" style="flex:1;min-width:200px;margin:0">'+
      '<button class="wlt-btn '+(isIn?'b-primary':'b-teal')+'" onclick="'+(isIn?'portGateIn':'portGateOut')+'(\''+id+'\')">✓ Confirm '+(isIn?'IN':'OUT')+'</button>'+
      '<button class="wlt-btn faded" style="cursor:pointer" onclick="portGateHideForm(\''+id+'\')">Cancel</button>'+
    '</div>';
  row.style.display='';
}
function portGateHideForm(id){ var r=document.getElementById('pgForm_'+id); if(r)r.style.display='none'; }
function portGateOutLocked(id){
  var x=portRows.find(function(r){return r._id===id;})||{};
  var allocDone=(x.allocCount>0)||x.status==='allocated'||x.status==='completed'||!!x.rerouted;
  if(!allocDone){ portModal('⏳ Allocation pending','<div style="font-size:13px;color:var(--text2);line-height:1.7">Vehicle <b>'+escapeHtml(x.vehicleNo||'')+'</b> can be marked <b>Out</b> only after it is <b>allocated</b> and then <b>billed</b> for its onward trip.</div>'); return; }
  portModal('⏳ Billing pending','<div style="font-size:13px;color:var(--text2);line-height:1.7">Vehicle <b>'+escapeHtml(x.vehicleNo||'')+'</b> is allocated but <b>billing is still pending</b>.<br>It can be marked <b>Out</b> only after Billing is done.</div>');
}
/* portGateRow (old card layout) replaced by portGateRowTable — see above. */
async function portGateIn(id){
  var man=pval('pgInMan_'+id);
  if(!man){ toast('Enter the actual IN date & time','var(--red)'); return; }
  var d=await api('/api/port/gatein','POST',{id:id, manualAt:man});
  if(d&&d.success){ toast('✓ Marked IN'); portGateTab='in'; portRefresh(); }
  else toast((d&&d.error)||'Failed','var(--red)');
}
async function portGateOut(id){
  var x=portRows.find(function(r){return r._id===id;})||{};
  var allocDone=(x.allocCount>0)||x.status==='allocated'||x.status==='completed'||!!x.rerouted;
  var billDone=x.billStatus==='billed';
  if(!allocDone){ portModal('⏳ Allocation pending','<div style="font-size:13px;color:var(--text2);line-height:1.7">Vehicle <b>'+escapeHtml(x.vehicleNo||'')+'</b> has not been <b>allocated</b> yet.<br>It can be marked <b>Out</b> only after Allocation <u>and</u> Billing are both done.</div>'); return; }
  if(!billDone){ portModal('⏳ Billing pending','<div style="font-size:13px;color:var(--text2);line-height:1.7">Vehicle <b>'+escapeHtml(x.vehicleNo||'')+'</b> is allocated but <b>billing is still pending</b>.<br>It can be marked <b>Out</b> only after Billing is done.</div>'); return; }
  var man=pval('pgOutMan_'+id);
  if(!man){ toast('Enter the actual OUT date & time','var(--red)'); return; }
  var d=await api('/api/port/gateout','POST',{id:id, manualAt:man});
  if(d&&d.success){ toast('✓ Marked OUT'); portGateTab='out'; portRefresh(); }
  else toast((d&&d.error)||'Failed','var(--red)');
}
/* ---- Loading (between Pre Gate and Allocation): a vehicle marked IN at Pre Gate waits here; mark it IN once loaded → it moves to Allocation ---- */
var portLoadTab='pending', portLoadQuery='', PL_COLS=10, portLoadPort='';
function portSetLoadTab(t){ portLoadTab=t; portLoadQuery=''; portRenderLoading(); portQuietRefresh(); }
function portLoadSetPort(pn){ portLoadPort=(portKey(portLoadPort)===portKey(pn)?'':pn); portRenderLoading(); }
function portLoadSearch(){ var e=document.getElementById('plSearch'); portLoadQuery=e?e.value:''; portLoadRenderList(); }
function portLoadDone(x){ return !!x.loadingIn && x.status==='arrived' && !x.gateOut && (x.allocCount||0)===0; }
function portRenderLoading(){
  var c=document.getElementById('portContent'); if(!c)return;
  var myPort=portScopePort();                              // non-empty for a port-locked operator login
  var allRows=portGateScoped();
  var showChips=!myPort;                                   // manager (all ports) gets the bifurcation toggle
  if(!showChips) portLoadPort='';
  var rows=(portLoadPort)?allRows.filter(function(x){return portKey(x.port)===portKey(portLoadPort);}):allRows;
  var pend=rows.filter(portLoadingPending), done=rows.filter(portLoadDone);
  var tab=portLoadTab||'pending';
  c.innerHTML='<div class="port-h">Loading'+(myPort?(' · '+escapeHtml(myPort)):'')+'</div><div class="port-hint">'+(myPort?('📍 '+escapeHtml(myPort)+' · '):'')+'Vehicles marked IN at Pre Gate wait here. Press Loaded once a vehicle is loaded — it then moves on to Allocation. Latest entered vehicle on top; vehicle number stays pinned as you scroll.</div>'+
    (showChips?portBifChips(portBillPorts(), portLoadPort, 'portLoadSetPort', allRows, 'port'):'')+
    '<div class="port-tabs"><div class="port-tab '+(tab==='pending'?'on':'')+'" onclick="portSetLoadTab(\'pending\')">To load <span class="cnt">'+pend.length+'</span></div><div class="port-tab '+(tab==='done'?'on':'')+'" onclick="portSetLoadTab(\'done\')">Loaded · at Allocation <span class="cnt">'+done.length+'</span></div></div>'+
    (tab==='pending' ? '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:2px 0 12px;padding:10px 12px;background:#fff7f0;border:1px solid #f3d6a8;border-radius:10px"><span style="font-size:12px;font-weight:700;color:var(--text2)">🚛 Bulk Loaded</span><input type="datetime-local" id="plBulkTime" class="port-input" value="'+portNowLocalInput()+'" style="width:auto;flex:0 1 210px;margin:0;padding:6px 8px;font-size:12px"><button class="wlt-btn b-primary" onclick="portLoadBulkIn()">✓ Mark selected Loaded</button><span style="font-size:11.5px;color:var(--text3)">tick vehicles below, then click</span></div>' : '')+
    portSearchBar('plSearch','portLoadSearch()',portLoadQuery)+
    portShareBtn()+'<div id="plList"></div>';
  portLoadRenderList();
}
function portLoadRenderList(){
  var rows=portGateScoped(); var tab=portLoadTab||'pending';
  if(portLoadPort) rows=rows.filter(function(x){return portKey(x.port)===portKey(portLoadPort);});
  var base = tab==='done' ? rows.filter(portLoadDone) : rows.filter(portLoadingPending);
  var q=portLoadQuery.trim().toLowerCase(); if(q) base=base.filter(function(x){return String(x.vehicleNo||'').toLowerCase().indexOf(q)>=0;});
  base=portSortNewest(base); // entry sequence, newest on top
  var el=document.getElementById('plList'); if(!el)return;
  if(!base.length){
    var myPort=portScopePort();
    // A port-locked login only shows its own port's vehicles. Name that port so a port-name mismatch (the usual cause of
    // an unexpectedly empty Loading list) is obvious instead of silent.
    var emptyPend = myPort
      ? ('No vehicles waiting to load under port <b>'+escapeHtml(myPort)+'</b>. If a vehicle was entered under a different port name, it won’t appear here — ask the admin to check that this login’s Port matches the Gate login (Port Management → Users).')
      : 'No vehicles waiting to be loaded.';
    el.innerHTML='<div class="port-card port-empty">'+(q?'No vehicle matches that search.':(tab==='done'?'No loaded vehicles waiting at Allocation.':emptyPend))+'</div>'; return;
  }
  var head='<tr><th class="wlt-frz">Vehicle</th><th>Product</th><th>Capacity</th><th>Load</th><th>Port In Time</th><th>Gate IN</th><th>Driver</th><th>Transporter</th><th>Loaded at</th><th>Status</th></tr>';
  el.innerHTML='<div class="wlt-wrap"><table class="wlt"><thead>'+head+'</thead><tbody>'+base.map(function(x){return portLoadRowTable(x,tab);}).join('')+'</tbody></table></div>';
}
function portLoadRowTable(x,tab){
  var id=x._id, loaded=!!x.loadingIn;
  var frz='<td class="wlt-frz">'+portSelCheckbox(id)+'<span class="veh">'+escapeHtml(x.vehicleNo)+'</span>'+portTokenPill(x)+portTpChips(x)+portPortTag(x)+'</td>';
  var load = portLoadBadge(x);
  var btn = loaded ? '<button class="wlt-btn faded" disabled>Loaded ✓ '+portTime(x.loadingInAt)+'</button>' : '<button class="wlt-btn b-primary" onclick="portLoadShowForm(\''+id+'\')">✓ Loaded</button>';
  var st = loaded ? '<span class="wlt-badge billed">Loaded · at Allocation</span>' : '<span class="wlt-badge pend">Waiting to load</span>';
  var dataRow='<tr class="wlt-data">'+frz+'<td>'+escapeHtml(x.productType||'—')+'</td><td>'+escapeHtml(fmtCap(x.vehicleCapacity)||'—')+'</td><td>'+load+'</td><td>'+portTime(x.registeredAt||x.createdAt)+'</td><td>'+portTime(x.arrivedAt)+'</td><td>'+(x.driverPhone?('📞 '+escapeHtml(x.driverPhone)):'—')+'</td><td>'+escapeHtml(x.transporterName||'—')+'</td><td>'+btn+'</td><td>'+st+portCorrectBtn(id)+portReverseBtn(id)+'</td></tr>';
  var formRow='<tr class="wlt-formrow" id="plForm_'+id+'" style="display:none"><td colspan="'+PL_COLS+'"><div class="wlt-form" id="plFormBody_'+id+'"></div></td></tr>';
  return dataRow+formRow;
}
function portLoadShowForm(id){
  var body=document.getElementById('plFormBody_'+id), row=document.getElementById('plForm_'+id); if(!body||!row)return;
  body.innerHTML='<div class="port-label" style="margin-bottom:6px">Actual loaded time <span style="color:var(--red)">★</span></div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input type="datetime-local" class="port-input" id="plInMan_'+id+'" value="'+portNowLocalInput()+'" style="flex:1;min-width:200px;margin:0"><button class="wlt-btn b-primary" onclick="portLoadIn(\''+id+'\')">✓ Confirm Loaded</button><button class="wlt-btn faded" style="cursor:pointer" onclick="portLoadHideForm(\''+id+'\')">Cancel</button></div>';
  row.style.display='';
}
function portLoadHideForm(id){ var r=document.getElementById('plForm_'+id); if(r)r.style.display='none'; }
async function portLoadIn(id){
  var man=pval('plInMan_'+id); if(!man){ toast('Enter the loaded date & time','var(--red)'); return; }
  var d=await api('/api/port/loading/in','POST',{id:id,manualAt:man});
  if(d&&d.success){ toast('✓ Loaded · sent to Allocation'); portLoadTab='done'; portRefresh(); } else toast((d&&d.error)||'Failed','var(--red)');
}
async function portLoadBulkIn(){
  var ids=portSelIds().filter(function(id){ var x=portRows.find(function(r){return r._id===id;}); return x && portLoadingPending(x); });
  if(!ids.length){ toast('Tick at least one waiting vehicle','var(--amber)'); return; }
  var man=pval('plBulkTime')||portNowLocalInput();
  var d=await api('/api/port/loading/in-bulk','POST',{ids:ids,manualAt:man});
  if(d&&d.success){ toast('✓ Loaded '+d.done+' vehicle(s)'+(d.failed&&d.failed.length?(' · '+d.failed.length+' skipped'):'')); portSel={}; portLoadTab='done'; portRefresh(); } else toast((d&&d.error)||'Failed','var(--red)');
}
/* ---- Stock Point — independent In / Out logs (MORBI / NAVLI), date-wise ---- */
var portStockTab='in', portStockRows=[], portStockPick='';
function portSetStockTab(t){ portStockTab=t; portStockPick=''; portRenderStock(); }
var portStockRegQuery='', portStockPort='';   // Gate bifurcation filter (manager view): '' = all ports
function portStockSetPort(pn){ portStockPort=(portKey(portStockPort)===portKey(pn)?'':pn); portRenderStock(); }
function portStockRegSearch(){ var e=document.getElementById('psRegSearch'); portStockRegQuery=e?e.value:''; portStockRegRenderList(); }
function portStockRegRenderList(){
  var regd=portGateScoped().filter(function(x){return x.status==='pregate' && !x.gateOut;});
  if(portStockPort) regd=regd.filter(function(x){return portKey(x.port)===portKey(portStockPort);});
  var q=portStockRegQuery.trim().toLowerCase();
  if(q) regd=regd.filter(function(x){return String(x.vehicleNo||'').toLowerCase().indexOf(q)>=0;});
  regd=portSortNewest(regd); // entry sequence, newest on top
  var el=document.getElementById('psRegList'); if(!el)return;
  el.innerHTML= regd.length? regd.map(portRegRow).join('') : '<div class="port-card port-empty">'+(q?'No vehicle matches that search.':'No vehicles entered yet.')+'</div>';
}
function portRenderStock(){
  var myPort=portScopePort();
  var showChips=!myPort; if(!showChips) portStockPort='';   // manager (all ports) gets the bifurcation toggle
  var ports=(portMasters.port&&portMasters.port.length)?portMasters.port.map(portName):['SW','Porbandar','Dahej'];
  var regdAll=portGateScoped().filter(function(x){return x.status==='pregate' && !x.gateOut;});
  var regd=(portStockPort)?regdAll.filter(function(x){return portKey(x.port)===portKey(portStockPort);}):regdAll;
  var c=document.getElementById('portContent');
  var prefPort=(currentUser&&currentUser.port)||'';   // manager convenience: pre-select their usual port, still free to change
  var portField = myPort
    ? '<span class="port-portpill">📍 '+escapeHtml(myPort)+'</span>'
    : '<select class="port-input" id="psPort"><option value="">Select port…</option>'+ports.map(function(p){return '<option value="'+escapeHtml(p)+'"'+(p===prefPort?' selected':'')+'>'+escapeHtml(p)+'</option>';}).join('')+'</select>';
  c.innerHTML='<div class="port-h">Gate</div><div class="port-hint">Enter each vehicle as it arrives — it then goes to Pre Gate to be marked IN.</div>'+
   portTpStrip()+
   '<div class="port-card">'+
     '<div class="port-label">Port</div><div style="margin-bottom:14px">'+portField+'</div>'+
     '<div class="port-label">Actual entry date &amp; time (as per register) <span style="color:var(--red)">★</span></div>'+
     '<input class="port-input" type="datetime-local" id="psEntryMan" value="'+portNowLocalInput()+'" style="margin-bottom:14px">'+
     '<div class="port-label">Vehicle / Tanker No</div>'+
     '<div class="pa-ta-wrap" style="margin-bottom:14px"><input class="port-input" id="psVeh" placeholder="e.g. MH49AZ9222" maxlength="10" autocomplete="off" oninput="vehInput(this);portTpNote()" onblur="portTAHide(\'psVehRes\')"><div class="pa-ta-results" id="psVehRes"></div></div>'+
     '<div id="psTpNote"></div><div id="psTkNote"></div>'+
     '<div class="port-label">Product Type</div>'+
     '<select class="port-input" id="psProduct" style="margin-bottom:14px">'+portSelectOptions(PORT_PRODUCTS,'')+'</select>'+
     '<div class="port-label">Vehicle Capacity</div>'+
     '<select class="port-input" id="psCap" style="margin-bottom:14px">'+portSelectOptions(PORT_CAPS,'')+'</select>'+
     '<div class="port-label">Status</div>'+
     '<div class="ps-toggle" style="margin-bottom:14px"><button type="button" class="ps-state" id="psEmpty" onclick="portStockState(\'empty\')">Empty</button><button type="button" class="ps-state" id="psFilled" onclick="portStockState(\'filled\')">Loaded</button></div>'+
     '<div class="port-label">Transporter <span style="color:var(--red)">★</span></div>'+
     '<div class="pa-ta-wrap" style="margin-bottom:14px"><input class="port-input" id="psTrans" placeholder="e.g. CPIL or vendor…" autocomplete="off" oninput="portTAFilter(\'psTrans\',\'psTransRes\')" onblur="portTAHide(\'psTransRes\')"><div class="pa-ta-results" id="psTransRes"></div></div>'+
     '<div class="port-label">Driver Contact <span style="color:var(--red)">★</span></div>'+
     '<input class="port-input" id="psDriver" type="tel" inputmode="numeric" maxlength="10" oninput="phoneInput(this)" placeholder="10-digit driver mobile" style="margin-bottom:14px" autocomplete="off">'+
     '<div class="port-label">Remarks</div>'+
     '<input class="port-input" id="psRemarks" placeholder="Optional remarks…" style="margin-bottom:16px">'+
     '<button class="port-btn" onclick="portRegisterVehicle()">✓ Register Vehicle Entry</button>'+
   '</div>'+
   (showChips?portBifChips(portBillPorts(), portStockPort, 'portStockSetPort', regdAll, 'port'):'')+
   '<div class="port-tabs"><div class="port-tab on">Entered today <span class="cnt">'+regd.length+'</span></div></div>'+
   portSearchBar('psRegSearch','portStockRegSearch()',portStockRegQuery)+
   portShareBtn()+'<div id="psRegList"></div>';
  portStockRegRenderList();
  _psAuto={no:'',p:'',c:'',ph:''}; portLoadTankers();   // 18 Nov: number suggestions + the tanker master (kept 5 minutes); the form is fresh
  api('/api/port/stock/meta').then(function(m){ if(m&&m.success){ portTAData['psTransRes']=m.transporters||['CPIL']; } });
}
/* Open the driver's WhatsApp (their number) pre-filled with just the gate token number. */
function portWaToken(phone,token,veh){
  phone=String(phone||'').replace(/\D/g,'');
  if(phone.length!==10){ toast('No valid 10-digit driver number to share','var(--red)'); return; }
  if(!token && token!==0){ toast('No token number yet','var(--amber)'); return; }
  var msg='🎫 WHEELON Gate Token No: '+token+'\nVehicle: '+(veh||'')+'\nPlease keep this token number for gate reference.';
  var enc=encodeURIComponent(msg);
  var isMobile=false; try{ isMobile=matchMedia('(pointer:coarse)').matches; }catch(e){}
  if(isMobile){ window.location.href='whatsapp://send?phone=91'+phone+'&text='+enc; }
  else { window.open('https://wa.me/91'+phone+'?text='+enc,'_blank'); }
}
function portTokenPill(x){ return (x.tokenNo||x.tokenNo===0)&&x.tokenNo>0 ? '<sup class="wlt-tk" title="Token '+x.tokenNo+'">TK'+x.tokenNo+'</sup>' : ''; }
/* ---- Transport-team marks (22 Oct) — loaded with every refresh from /api/port/tp-marks:
   pending = vehicles the transport team added manually that are not entered here yet (Gate page list + a remark when
   the Gate user enters one); linked = entries made after a manual entry (🚚, plus ⚠ when details differ);
   flags = "wrong vehicle number" reports (⚠ No.?), fixed with Correct entry or dismissed by a correct-entry login.
   The port process itself is unchanged — these are remarks only. ---- */
var portTpMarks={ pending:[], linked:{}, flags:{} };
function portTpChips(x){
  if(!x || !x._id) return '';
  var id=String(x._id), L=portTpMarks.linked[id], F=portTpMarks.flags[id], h='';
  if(x.source==='transport') h+='<button type="button" class="wlt-tp" onclick="portTpInfo(\''+jsAttr(id)+'\')" title="Added by the transport team — it started at Allocation. Tap for details">🚚</button>';
  else if(L) h+='<button type="button" class="wlt-tp" onclick="portTpInfo(\''+jsAttr(id)+'\')" title="Selected by the transport team — tap for details">🚚</button>';
  if(L && L.diffs && L.diffs.length) h+='<button type="button" class="wlt-tp warn" onclick="portTpInfo(\''+jsAttr(id)+'\')" title="Some details differ from the transport team\'s entry — tap to check">⚠'+L.diffs.length+'</button>';
  if(F) h+='<button type="button" class="wlt-tp flag" onclick="portTpInfo(\''+jsAttr(id)+'\')" title="The transport team says this vehicle number is wrong — tap for details">⚠ No.?</button>';
  return h;
}
function portTpInfo(id){
  id=String(id);
  var x=portRows.find(function(r){ return String(r._id)===id; }) || {};
  var L=portTpMarks.linked[id], F=portTpMarks.flags[id], h='';
  if(x.source==='transport'){
    // 26 Oct: sent in by the transport team from the Trip Planner — the port's record itself, started at Allocation.
    h+='<div data-tpsrc="transport" style="font-size:12.5px;color:#075985;background:#f0f9ff;border:1px solid #bae6fd;border-radius:9px;padding:9px 11px;margin-bottom:10px;line-height:1.55">🚚 <b>Added by the transport team.</b> '+escapeHtml(x.transportByName||(L&&L.byName)||'Someone')+' sent this vehicle from the Trip Planner on '+portTime(x.registeredAt||x.createdAt)+
      (x.entryManualAt?(' (reached loading '+escapeHtml(portManualFmt(x.entryManualAt))+')'):'')+'. It started at <b>Allocation</b> — there is no Gate, Pre-Gate or Loading entry, so do not enter it again at the Gate. Allocate and bill it as usual.'+
      (portMayCorrect()?' If a detail is wrong, fix it with ✎ Edit — the transport team sees the correction.':'')+'</div>';
  } else if(L){
    h+='<div style="font-size:12.5px;color:#075985;background:#f0f9ff;border:1px solid #bae6fd;border-radius:9px;padding:9px 11px;margin-bottom:10px;line-height:1.55">🚚 <b>Selected by the transport team.</b> '+escapeHtml(L.byName||'Someone')+' added this vehicle manually on '+portTime(L.createdAt)+
      (L.reachedAt?(' (reached loading '+escapeHtml(portManualFmt(L.reachedAt))+')'):'')+', before it was entered here. Carry on with your process as usual.</div>';
    if(L.diffs && L.diffs.length){
      h+='<div data-tpdiff="1" style="font-size:12px;font-weight:800;color:#92400e;margin-bottom:6px">⚠ These details differ from the transport team\'s entry — please check:</div>'+
        '<table style="width:100%;font-size:12px;border-collapse:collapse;margin-bottom:6px"><tr style="color:var(--text3);text-align:left"><th style="padding:4px 6px">Detail</th><th style="padding:4px 6px">Transport said</th><th style="padding:4px 6px">Port entry</th></tr>'+
        L.diffs.map(function(dd){ return '<tr><td style="padding:4px 6px;font-weight:700">'+escapeHtml(dd.label)+'</td><td style="padding:4px 6px;color:#92400e;font-weight:700">'+escapeHtml(dd.transport)+'</td><td style="padding:4px 6px">'+escapeHtml(dd.port)+'</td></tr>'; }).join('')+'</table>'+
        '<div style="font-size:11.5px;color:var(--text3);margin-bottom:6px">'+(portMayCorrect()?'If the port entry is wrong, fix it with ✎ Edit.':'If the port entry is wrong, ask a manager who can correct entries.')+'</div>';
    }
  }
  if(F){
    h+='<div data-tpflag="1" style="font-size:12.5px;color:#b91c1c;background:#fef2f2;border:1px solid #fecaca;border-radius:9px;padding:9px 11px;margin:8px 0 10px;line-height:1.55">⚠ <b>Wrong vehicle number?</b> '+escapeHtml(F.byName||'The transport team')+' reported on '+portTime(F.createdAt)+' that <b>'+escapeHtml(x.vehicleNo||F.vehicleNoAtFlag||'')+'</b> is wrong.'+
      (F.suggestedNo?(' Correct number: <b>'+escapeHtml(F.suggestedNo)+'</b>.'):'')+(F.remark?(' Remark: '+escapeHtml(F.remark)):'')+'</div>';
    if(portMayCorrect()){
      h+='<button class="btn btn-primary" onclick="portTpFix(\''+jsAttr(id)+'\')">✎ Fix the number</button>'+
        '<div style="margin-top:12px;font-size:11.5px;color:var(--text3)">Or, if the number is right:</div>'+
        '<div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap"><input id="portTpDisRemark" class="port-input" placeholder="Why the number is right (e.g. checked the RC)" style="flex:1 1 200px;margin:0;padding:8px 10px;font-size:12.5px"><button class="btn" onclick="portTpDismiss(\''+jsAttr(F.id)+'\')">Number is right</button></div>';
    } else {
      h+='<div style="font-size:11.5px;color:var(--text3)">Only a login with “Can correct entries” can change the number — please tell your manager.</div>';
    }
  }
  if(!h) h='<div style="font-size:12px;color:var(--text3)">No transport-team remarks for this vehicle.</div>';
  portModal('🚚 Transport team · '+escapeHtml(x.vehicleNo||''), h);
}
function portTpFix(id){
  var F=portTpMarks.flags[String(id)];
  var pm=document.getElementById('portModal'); if(pm) pm.style.display='none';
  portCorrectOpen(String(id));
  var el=document.getElementById('ce_vehicleNo');
  if(el){ if(F && F.suggestedNo) el.value=F.suggestedNo; try{ el.focus(); if(el.select) el.select(); }catch(e){} }
}
async function portTpDismiss(fid){
  var r=document.getElementById('portTpDisRemark'), remark=r?String(r.value||'').trim():'';
  if(!remark){ toast('Write why the number is right','var(--red)'); return; }
  var d=await api('/api/port/flag/dismiss','POST',{ id:fid, remark:remark });
  if(d && d.success){ toast('✓ Report closed — the number stays'); var pm=document.getElementById('portModal'); if(pm) pm.style.display='none'; portRefresh(); }
  else toast((d&&d.error)||'Could not close the report','var(--red)');
}
/* Gate page: the list of vehicles the transport team added manually (not entered yet). "Enter" fills the vehicle number
   into the Gate form; the Gate user fills every other detail as usual (they are cross-checked afterwards). */
function portTpStrip(){
  var pend=portTpMarks.pending||[]; if(!pend.length) return '';
  return '<div class="port-card" data-tppend="1" style="background:#f0f9ff;border:1px solid #bae6fd;margin-bottom:12px">'+
    '<div style="font-weight:800;font-size:13px;color:#075985;margin-bottom:3px">🚚 Added by the transport team — not entered yet ('+pend.length+')</div>'+
    '<div style="font-size:11.5px;color:var(--text3);margin-bottom:8px;line-height:1.5">The transport team says these vehicles have reached the loading point. Tap <b>Enter</b> and fill the Gate entry as usual.</div>'+
    pend.map(function(m){ return '<div class="pg-row" style="flex-wrap:wrap;gap:6px"><span class="veh">'+escapeHtml(m.vehicleNo)+'</span>'+
      '<span class="tm" style="flex:1 1 180px;text-align:left;white-space:normal;line-height:1.45">'+escapeHtml([m.port, m.reachedAt?('reached '+portManualFmt(m.reachedAt)):'', 'by '+(m.byName||'—')+' · '+portTime(m.createdAt), m.remarks].filter(Boolean).join(' · '))+'</span>'+
      '<button class="wlt-btn b-primary" onclick="portTpUse(\''+jsAttr(m.vehicleNo)+'\')">Enter ↓</button></div>'; }).join('')+
  '</div>';
}
function portTpUse(no){
  var e=document.getElementById('psVeh'); if(!e) return;
  e.value=no; portTpNote();
  try{ e.scrollIntoView({block:'center'}); }catch(err){}
  var p=document.getElementById('psProduct'); if(p){ try{ p.focus(); }catch(err){} }
}
function portTpNote(){
  var e=document.getElementById('psVeh'), n=document.getElementById('psTpNote'); if(!e || !n) return;
  var k=vehKey(e.value), m=k ? (portTpMarks.pending||[]).find(function(x){ return vehKey(x.vehicleNo)===k; }) : null;
  n.innerHTML = m ? '<div style="font-size:12px;color:#075985;background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:7px 10px;margin:-6px 0 14px;line-height:1.5">🚚 This vehicle is selected by the transport team ('+escapeHtml(m.byName||'—')+', '+portTime(m.createdAt)+'). Fill the details as usual — they will be cross-checked with the transport team\'s entry.</div>' : '';
}
/* ---- 26 Oct: "🚚 Transport Team" page — vehicles the transport team added in the Trip Planner. They go straight into
   the port flow at ALLOCATION (no Gate / Pre-Gate / Loading entry). Every login with a page from Gate to Allocation
   gets this page, so these vehicles are visible to everyone in the yard and are not entered again at the Gate.
   Allocation → Billing → Start trip (Pre-Gate OUT) → reallocation / depot → Trip End follow the normal pages. ---- */
var portTransportTab='wait', portTransportQuery='', portTransportPort='';
function portSetTransportTab(t){ portTransportTab=t; portRenderTransport(); portQuietRefresh(); }
function portTransportSetPort(pn){ portTransportPort=(portKey(portTransportPort)===portKey(pn)?'':pn); portRenderTransport(); }
function portTransportSearch(){ var e=document.getElementById('ptSearch'); portTransportQuery=e?e.value:''; portTransportRenderList(); }
function portTransportAll(){ return portGateScoped().filter(function(x){ return x.source==='transport'; }); }
/* Where a transport-added vehicle is in the port flow: k = wait (to allocate) / run (allocated … on trip) / done. */
function portTransportStage(x){
  if(x.status==='completed') return { k:'done', l:'Trip ended', c:'billed' };
  if(!portIsAllocated(x)) return { k:'wait', l:'Waiting for allocation', c:'pend' };
  if(x.awaitingCustomer) return { k:'run', l:'BA to assign the customer', c:'pend' };
  if(x.billStatus!=='billed') return { k:'run', l:(x.rerouted?'Re-allocated · bill pending':'Allocated · bill pending'), c:'pend' };
  if(x.depoName && x.depoStage==='arrived') return { k:'run', l:'At depot · '+stripLocCodes(x.depoName), c:'fill' };
  if(!x.gateOut) return { k:'run', l:'Billed · waiting to start (OUT)', c:'fill' };
  return { k:'run', l:'On trip', c:'billed' };
}
function portTransportLists(){
  var all=portTransportAll();
  var rows=portTransportPort ? all.filter(function(x){ return portKey(x.port)===portKey(portTransportPort); }) : all;
  var L={ all:all, wait:[], run:[], done:[] };
  rows.forEach(function(x){ L[portTransportStage(x).k].push(x); });
  return L;
}
function portRenderTransport(){
  var c=document.getElementById('portContent'); if(!c) return;
  var myPort=portScopePort(), showChips=!myPort; if(!showChips) portTransportPort='';
  var L=portTransportLists(), tab=(portTransportTab in {wait:1,run:1,done:1})?portTransportTab:'wait';
  var canAlloc=portMyPages().indexOf('allocate')>=0;
  function t(k,lbl){ return '<div class="port-tab '+(tab===k?'on':'')+'" onclick="portSetTransportTab(\''+k+'\')">'+lbl+' <span class="cnt">'+L[k].length+'</span></div>'; }
  c.innerHTML='<div class="port-h">🚚 Transport Team'+(myPort?(' · '+escapeHtml(myPort)):'')+'</div>'+
    '<div class="port-hint">'+(myPort?('📍 '+escapeHtml(myPort)+' · '):'')+'Vehicles the transport team added in the Trip Planner when they reached loading before a Gate entry. They start at <b>Allocation</b> — do not enter them again at the Gate. '+
      (canAlloc?'Tap <b>Allocate →</b> to open the vehicle on the Allocation page.':'The Allocation team allocates them; Billing and Start trip (OUT) follow as usual.')+'</div>'+
    (showChips?portBifChips(portBillPorts(), portTransportPort, 'portTransportSetPort', L.all, 'port'):'')+
    '<div class="port-tabs">'+t('wait','Waiting for allocation')+t('run','In progress')+t('done','Trip ended')+'</div>'+
    portSearchBar('ptSearch','portTransportSearch()',portTransportQuery)+
    portShareBtn()+'<div id="ptList"></div>';
  portTransportRenderList();
}
function portTransportRows(){
  var L=portTransportLists(), tab=(portTransportTab in {wait:1,run:1,done:1})?portTransportTab:'wait';
  var rows=L[tab];
  var q=String(portTransportQuery||'').trim().toLowerCase(); if(q) rows=rows.filter(function(x){ return String(x.vehicleNo||'').toLowerCase().indexOf(q)>=0; });
  return portSortNewest(rows);
}
function portTransportRenderList(){
  var el=document.getElementById('ptList'); if(!el) return;
  var rows=portTransportRows(), tab=portTransportTab, q=String(portTransportQuery||'').trim();
  if(!rows.length){
    el.innerHTML='<div class="port-card port-empty">'+(q?'No vehicle matches that search.':(tab==='done'?'No finished trips from the transport team yet.':(tab==='run'?'No transport-team vehicles in progress.':'No vehicles from the transport team are waiting for allocation.')))+'</div>'; return;
  }
  // Stage + action sit right after the vehicle so they are visible without scrolling (phones too).
  var head='<tr><th class="wlt-frz">Vehicle</th><th>Stage</th><th>Action</th><th>Port</th><th>Port In Time</th><th>Added by</th><th>Reached loading</th><th>Product</th><th>Capacity</th><th>Driver</th><th>Transporter</th><th>Destination</th></tr>';
  el.innerHTML='<div class="wlt-wrap"><table class="wlt" data-ptlist="1"><thead>'+head+'</thead><tbody>'+rows.map(portTransportRow).join('')+'</tbody></table></div>';
}
function portTransportRow(x){
  var id=x._id, st=portTransportStage(x), canAlloc=portMyPages().indexOf('allocate')>=0;
  var dest=x.destinationType?portShareDest(x):'—';
  var act=(st.k==='wait' && canAlloc) ? '<button class="wlt-btn b-primary" onclick="portTransportAllocate(\''+jsAttr(x.vehicleNo||'')+'\')">📦 Allocate →</button>' : '';
  return '<tr class="wlt-data" data-ptveh="'+escapeHtml(x.vehicleNo||'')+'"><td class="wlt-frz">'+portSelCheckbox(id)+'<span class="veh">'+escapeHtml(x.vehicleNo)+'</span>'+portTokenPill(x)+portTpChips(x)+portPortTag(x)+'</td>'+
    '<td><span class="wlt-badge '+st.c+'">'+escapeHtml(st.l)+'</span></td><td style="white-space:nowrap">'+(act||(st.k==='wait'?'<span style="font-size:11px;color:var(--text3)">Allocation team</span>':''))+portCorrectBtn(id)+'</td>'+
    '<td>'+escapeHtml(x.port||'—')+'</td><td>'+portTime(x.registeredAt||x.createdAt)+'</td><td>'+escapeHtml(x.transportByName||'—')+'</td>'+
    '<td>'+(x.entryManualAt?escapeHtml(portManualFmt(x.entryManualAt)):'—')+'</td><td>'+escapeHtml(x.productType||'—')+'</td><td>'+escapeHtml(fmtCap(x.vehicleCapacity)||'—')+'</td>'+
    '<td>'+(x.driverPhone?('📞 '+escapeHtml(x.driverPhone)):'—')+'</td><td>'+escapeHtml(x.transporterName||'—')+'</td><td>'+escapeHtml(dest)+'</td></tr>';
}
/* "Allocate →": open the Allocation page with this vehicle searched (all ports, filters cleared). */
function portTransportAllocate(vehNo){
  if(portMyPages().indexOf('allocate')<0){ toast('The Allocation team allocates this vehicle','var(--amber)'); return; }
  portSuperTab='allocate'; portRenderMulti(portMyPages());   // a fresh visit: clears old Allocation filters
  portAllocPort='all'; portAllocQuery=String(vehNo||''); portRenderAlloc();
  try{ window.scrollTo(0,0); }catch(e){}
  portQuietRefresh();
}
function portRegRow(x){
  var badges=portTokenPill(x)+portTpChips(x)+'<span class="port-badge '+(portLoadKind(x)==='filled'?'pb-billed':'pb-arr')+'">'+(portLoadLabel(x)||'—')+'</span>';
  if(x.productType) badges+='<span class="port-badge pb-arr">'+escapeHtml(x.productType)+'</span>';
  if(x.vehicleCapacity) badges+='<span class="port-badge pb-arr">'+escapeHtml(fmtCap(x.vehicleCapacity))+'</span>';
  var waBtn = (x.driverPhone && (x.tokenNo>0)) ? '<div style="flex-basis:100%;margin-top:8px"><button onclick="portWaToken(\''+String(x.driverPhone).replace(/\D/g,'')+'\','+(x.tokenNo||0)+',\''+jsAttr(x.vehicleNo||'')+'\')" style="display:inline-flex;align-items:center;gap:6px;padding:7px 13px;background:#25d366;color:#fff;border:none;border-radius:7px;font-size:12px;font-weight:600;cursor:pointer"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M17.5 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15s-.77.96-.94 1.16c-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.4-1.48-.9-.8-1.5-1.77-1.67-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.34.44-.51.15-.17.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.53.08-.8.38-.28.3-1.05 1.02-1.05 2.48s1.08 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.35.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.3.18-1.42-.07-.12-.27-.2-.57-.35z"/></svg>Share token on WhatsApp</button></div>' : '';
  return '<div class="pg-row" style="flex-wrap:wrap">'+portSelCheckbox(x._id)+'<span class="veh">'+escapeHtml(x.vehicleNo)+'</span>'+badges+
    '<span class="tm" style="flex-basis:100%;text-align:left;margin-top:4px">'+escapeHtml(x.port||'')+' · '+escapeHtml(x.transporterName||'')+(x.driverPhone?(' · 📞 '+escapeHtml(x.driverPhone)):'')+' · '+portTime(x.registeredAt||x.createdAt)+(x.remarks?(' · '+escapeHtml(x.remarks)):'')+'</span>'+waBtn+portCorrectBtn(x._id)+'</div>';
}
async function portRegisterVehicle(){
  var myPort=portScopePort();
  var port=myPort||pval('psPort');
  var veh=fmtVehicleNo(pval('psVeh')), product=pval('psProduct'), cap=pval('psCap'), trans=pval('psTrans'), driver=fmtPhone(pval('psDriver')), remarks=pval('psRemarks');
  if(!port){ toast('Select the port','var(--red)'); return; }
  if(!veh){ toast('Enter vehicle number','var(--red)'); return; }
  if(!isValidVehicleNo(veh)){ toast('Vehicle number must be like MH49AZ9222 or HR55Q2234 — 2 letters, 2 digits, 1-2 letters, then exactly 4 digits','var(--red)'); return; }
  if(!portStockPick){ toast('Select Empty or Loaded','var(--red)'); return; }
  if(!trans){ toast('Enter transporter name','var(--red)'); return; }
  if(!isValidPhone(driver)){ toast('Driver contact must be a 10-digit number','var(--red)'); return; }
  var entryMan=pval('psEntryMan');
  if(!entryMan){ toast('Enter the actual entry date & time','var(--red)'); return; }
  var d=await api('/api/port/arrive','POST',{port:port,vehicleNo:veh,productType:product,vehicleCapacity:cap,state:portStockPick,transporterName:trans,driverPhone:driver,remarks:remarks,manualAt:entryMan});
  if(d&&d.success){ toast('✓ '+veh.toUpperCase()+' entered'+(d.tokenNo?(' · Token '+d.tokenNo):'')); portStockPick=''; portRefresh(); }
  else toast((d&&d.error)||'Failed','var(--red)');
}
function portStockState(s){ portStockPick=s; var e=document.getElementById('psEmpty'),f=document.getElementById('psFilled'); if(e)e.classList.toggle('on',s==='empty'); if(f)f.classList.toggle('on',s==='filled'); }
function portStockRow(x){
  return '<div class="pg-row" style="flex-wrap:wrap"><span class="veh">'+escapeHtml(x.tankerNo)+'</span>'+
    '<span class="port-badge '+(x.state==='filled'?'pb-billed':'pb-arr')+'">'+(x.state==='filled'?'Filled':'Empty')+'</span>'+
    '<span class="tm" style="flex-basis:100%;text-align:left;margin-top:4px">'+escapeHtml(x.transporterName||'')+(x.driverPhone?(' · 📞 '+escapeHtml(x.driverPhone)):'')+' · '+portTime(x.at)+(x.remarks?(' · '+escapeHtml(x.remarks)):'')+'</span></div>';
}
async function portStockSubmit(){
  var tab=portStockTab||'in', tanker=pval('psTanker'), trans=pval('psTrans'), driver=pval('psDriver'), remarks=pval('psRemarks');
  if(!tanker){ toast('Enter tanker number','var(--red)'); return; }
  if(!portStockPick){ toast('Select Empty or Filled','var(--red)'); return; }
  if(!trans){ toast('Enter transporter name','var(--red)'); return; }
  if(!driver){ toast('Enter driver contact number','var(--red)'); return; }
  var d=await api('/api/port/stock/add','POST',{direction:tab,tankerNo:tanker,state:portStockPick,transporterName:trans,driverPhone:driver,remarks:remarks});
  if(d&&d.success){ toast('✓ '+tanker.toUpperCase()+' logged '+(tab==='out'?'OUT':'IN')); portStockPick=''; portRefresh(); }
  else toast((d&&d.error)||'Failed','var(--red)');
}

/* ---- Depo (Vaghasiya) — active depot node: mark assigned vehicles IN / OUT (system + manual time) ---- */
var portDepoTab='inbound';
function portDepoName(){ return portScopeDepo(); }
/* Tolerant depo-name key: case/space-insensitive, ignores the word "Depo" so a login named
   "vaghasiya" matches an allocation to "Vaghasiya Depo". */
function depoKey(s){ return String(s==null?'':s).toLowerCase().replace(/\bdepo\b/g,' ').replace(/\s+/g,' ').trim(); }
function portManualFmt(s){ if(!s)return''; var m=String(s).match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/); if(!m)return String(s); var mo=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; var h=+m[4],ap=h>=12?'PM':'AM',h12=h%12; if(h12===0)h12=12; return m[3]+' '+mo[(+m[2]-1)]+' '+m[1]+', '+(h12<10?'0':'')+h12+':'+m[5]+' '+ap; }
function portNowLocalInput(){ try{ var parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()); var o={}; parts.forEach(function(p){o[p.type]=p.value;}); var hh=(o.hour==='24')?'00':o.hour; return o.year+'-'+o.month+'-'+o.day+'T'+hh+':'+o.minute; }catch(e){ return ''; } }
function portSetDepoTab(t){ portDepoTab=t; portRenderDepo(); portQuietRefresh(); }
var portDepoPort='';   // bifurcation filter (manager Depo view): '' = all ports
function portDepoSetPort(pn){ portDepoPort=(portKey(portDepoPort)===portKey(pn)?'':pn); portRenderDepo(); }
function portDepoIsMgr(){ return !(currentUser && currentUser.role==='portdepo'); }
var DP_COLS=11, portDepoQuery='';   // 3 Dec: + Transporter
function portDepoSearch(){ var e=document.getElementById('pdSearch'); portDepoQuery=e?e.value:''; portDepoRenderList(); }
/* The three depo buckets for this login (depo users see only their own depo; managers see every depo). */
/* A completed leg at THIS depo (depo→depo onward trips file the earlier depo's IN/OUT into depoLegs). */
function portDepoLegHere(x){ var myk=depoKey(portDepoName()); if(!myk || !Array.isArray(x.depoLegs)) return null; for(var i=x.depoLegs.length-1;i>=0;i--){ var l=x.depoLegs[i]; if(l && depoKey(l.depoName)===myk) return l; } return null; }
function portDepoLists(){
  var my=portDepoName(), myk=depoKey(my);
  var mine=portRows.filter(function(x){ return !myk || !x.depoName || depoKey(x.depoName)===myk; });
  var departed=mine.filter(function(x){ return x.depoStage==='departed'; });
  if(myk){ portRows.forEach(function(x){ if(mine.indexOf(x)<0 && portDepoLegHere(x)) departed.push(x); }); }
  // A vehicle "belongs to a depot" once it has a depoName and has not departed — it stays here through re-allocation,
  // re-billing and BA assignment, and only leaves on Depot OUT (departed). (Team flow.)
  return { inbound: mine.filter(function(x){ return x.depoName && !x.depoInSystemAt && x.depoStage!=='departed'; }),
           atDepo:  mine.filter(function(x){ return x.depoStage==='arrived'; }),
           departed:departed };
}
function portRenderDepo(){
  var c=document.getElementById('portContent'); if(!c)return;
  var my=portDepoName(), L=portDepoLists();
  var tab=portDepoTab||'inbound';
  var isMgr=portDepoIsMgr(); if(!isMgr) portDepoPort='';
  var allDepo=L.inbound.concat(L.atDepo).concat(L.departed);   // for the port chip counts (manager view)
  if(portDepoPort){ var _byp=function(x){return portKey(x.port)===portKey(portDepoPort);}; L={inbound:L.inbound.filter(_byp),atDepo:L.atDepo.filter(_byp),departed:L.departed.filter(_byp)}; }
  var scopeWarn=(currentUser&&currentUser.role==='portdepo'&&!my)?'<div class="port-card" style="border-left:4px solid var(--red);color:var(--text2);font-size:13px">⚠ This login has no depo name, so no vehicles are shown. Ask the admin to set the depo name for this login (Port Management → Users).</div>':'';
  c.innerHTML='<div class="port-h">Depo'+(my?(' · '+escapeHtml(my)):'')+'</div><div class="port-hint">Mark each vehicle IN on arrival, then OUT once Allocation + Billing are done for its onward trip. Vehicle number stays pinned as you scroll.</div>'+scopeWarn+
    (isMgr?portBifChips(portBillPorts(), portDepoPort, 'portDepoSetPort', allDepo, 'port'):'')+
    '<div class="port-tabs" style="flex-wrap:wrap">'+
      '<div class="port-tab '+(tab==='inbound'?'on':'')+'" onclick="portSetDepoTab(\'inbound\')">To mark IN <span class="cnt">'+L.inbound.length+'</span></div>'+
      '<div class="port-tab '+(tab==='atdepo'?'on':'')+'" onclick="portSetDepoTab(\'atdepo\')">At depo <span class="cnt">'+L.atDepo.length+'</span></div>'+
      '<div class="port-tab '+(tab==='departed'?'on':'')+'" onclick="portSetDepoTab(\'departed\')">Departed <span class="cnt">'+L.departed.length+'</span></div>'+
    '</div>'+
    portSearchBar('pdSearch','portDepoSearch()',portDepoQuery)+
    portShareBtn()+'<div id="pdList"></div>';
  portDepoRenderList();
}
function portDepoRenderList(){
  var L=portDepoLists(), tab=portDepoTab||'inbound';
  var list = tab==='atdepo'?L.atDepo : tab==='departed'?L.departed : L.inbound;
  if(portDepoPort) list=list.filter(function(x){return portKey(x.port)===portKey(portDepoPort);});
  var q=portDepoQuery.trim().toLowerCase();
  if(q) list=list.filter(function(x){return String(x.vehicleNo||'').toLowerCase().indexOf(q)>=0;});
  list=portSortNewest(list); // entry sequence, newest on top
  var el=document.getElementById('pdList'); if(!el)return;
  if(!list.length){ el.innerHTML='<div class="port-card port-empty">'+(q?'No vehicle matches that search.':(tab==='inbound'?'No vehicles assigned to this depo yet.':tab==='atdepo'?'No vehicles inside the depo right now.':'No departed vehicles yet.'))+'</div>'; return; }
  var head='<tr><th class="wlt-frz">Vehicle</th><th>Product</th><th>Capacity</th><th>Port In Time</th><th>Transporter</th><th>Onward dest</th><th>Customer</th><th>IN</th><th>OUT</th><th>Status</th><th>Actions</th></tr>';
  el.innerHTML='<div class="wlt-wrap"><table class="wlt"><thead>'+head+'</thead><tbody>'+list.map(function(x){return portDepoRowTable(x,tab);}).join('')+'</tbody></table></div>';
}
/* Owner correction: reverse a vehicle back to the To-Allocate step (clears allocation / billing / depot data; keeps the
   gate + loading entry). Visible only to the owner / a delete-permitted login, and gated again on the server. */
/* 3 Nov (C2): the row ↩ Reset / ↩ Reverse buttons are replaced by the single 🛠 Manage vehicle window. Set this to true to bring the old Reset buttons back. */
function portRowResetOn(){ return false; }
var PORT_ROW_REVERSE_ON=false;
function portMayReset(){ return !!(currentUser && (currentUser.role==='admin' || currentUser.isSuperAdmin===true || currentUser.canPortDelete===true || currentUser.role==='portsuper' || currentUser.role==='portmulti')); }
async function portResetToAlloc(id){
  if(!portMayReset()){ toast('Only the owner, a supervisor/manager, or a delete-permitted login can reset a vehicle','var(--red)'); return; }
  var x=portRows.find(function(r){return r._id===id;})||{};
  if(!confirm('Reverse '+(x.vehicleNo||'this vehicle')+' back to the To-Allocate step?\n\nThis clears its allocation, billing and depot data (the gate + loading entry is kept). It then flows Allocation → Billing → Depo again.')) return;
  var d=await api('/api/port/reset-to-alloc','POST',{id:id});
  if(d&&d.success){ toast('↩ Reset to Allocation'); portRefresh(); } else toast((d&&d.error)||'Reset failed','var(--red)');
}
/* Hours a billed vehicle has waited to physically reach the depot (clock = dispatch-bill time), with the escalating
   highlight: normal under 6h, amber 6–12h, red after 12h. Shown on the "To mark IN" (awaiting arrival) rows. */
function portDepoWaitInfo(x){
  var t=(x.bill1&&x.bill1.at)?x.bill1.at:(x.billedAt||null);
  if(!t) return {hrs:null,bg:'',badge:''};
  var hrs=Math.floor((Date.now()-new Date(t).getTime())/3600000); if(hrs<0)hrs=0;
  var bg = hrs>=12?' style="background:#fdecea"' : hrs>=6?' style="background:#fff4e5"' : '';
  var col = hrs>=12?'#b91c1c' : hrs>=6?'#b45309' : 'var(--text3)';
  var badge = ' <span style="font-weight:700;color:'+col+'" title="Hours since dispatch billing — vehicle not yet marked IN at the depot">⏱ '+hrs+'h</span>';
  return {hrs:hrs,bg:bg,badge:badge};
}
function portDepoRowTable(x,tab){
  var id=x._id;
  var billed=x.billStatus==='billed';
  var dt=x.destinationType?(PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:x.destinationType):'';
  var onward=(x.destinationType && x.destinationType!=='depo')?escapeHtml(dt+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):'')):'—';
  var frz='<td class="wlt-frz">'+portSelCheckbox(id)+'<span class="veh">'+escapeHtml(x.vehicleNo)+'</span>'+portTokenPill(x)+portTpChips(x)+portPortTag(x)+'</td>';
  var inCell, outCell, statusCell, rowBg='';
  var leg=(tab==='departed' && depoKey(x.depoName)!==depoKey(portDepoName())) ? portDepoLegHere(x) : null;
  if(leg){
    inCell=portTime(leg.inAt); outCell=portTime(leg.outAt);
    statusCell='<span class="wlt-badge billed">Departed</span> <span class="wlt-badge">→ '+escapeHtml(x.depoName||'')+'</span>';
  } else if(!x.depoInSystemAt){
    var dispBilled=portHasAnyBill(x);   // the dispatch (1st) bill must be done before the vehicle can be marked IN
    inCell= dispBilled
      ? '<button class="wlt-btn b-primary" onclick="portDepoOpenIn(\''+id+'\')">⬇ IN</button>'
      : '<button class="wlt-btn faded" onclick="portDepoInLocked(\''+id+'\')">IN 🔒</button>';
    outCell='<button class="wlt-btn faded" disabled>OUT</button>';
    if(dispBilled){ var _w=portDepoWaitInfo(x); rowBg=_w.bg; statusCell='<span class="wlt-badge pend">Awaiting arrival</span>'+_w.badge; }
    else { statusCell='<span class="wlt-badge pend" title="Dispatch billing not done yet">Awaiting dispatch bill</span>'; }
  } else if(x.depoStage==='departed'){
    inCell=portTime(x.depoInSystemAt);
    outCell=portTime(x.depoOutSystemAt);
    statusCell='<span class="wlt-badge billed">Departed</span>';
  } else {
    inCell=portTime(x.depoInSystemAt);
    outCell = billed
      ? '<button class="wlt-btn b-teal" onclick="portDepoOpenOut(\''+id+'\')">⬆ OUT</button>'
      : '<button class="wlt-btn faded" onclick="portDepoOutLocked(\''+id+'\')">OUT 🔒</button>';
    statusCell = billed?'<span class="wlt-badge billed">Allocated + Billed</span>':'<span class="wlt-badge pend">Awaiting alloc + bill</span>';
  }
  var dataRow='<tr class="wlt-data"'+rowBg+'>'+frz+
    '<td>'+escapeHtml(x.productType||'—')+'</td>'+
    '<td>'+escapeHtml(fmtCap(x.vehicleCapacity)||'—')+'</td>'+
    '<td>'+portTime(x.registeredAt||x.createdAt)+'</td>'+
    '<td>'+escapeHtml(x.transporterName||'—')+'</td>'+
    '<td>'+onward+'</td>'+
    '<td style="white-space:normal;max-width:180px">'+(x.customerName?('🧑 '+escapeHtml(x.customerName)+(x.billingType?(' · '+escapeHtml(x.billingType)):'')):'—')+'</td>'+
    '<td>'+inCell+'</td>'+
    '<td>'+outCell+'</td>'+
    '<td>'+statusCell+'</td>'+
    '<td>'+(((x.depoStage!=='departed' && !leg)
      ? ('<button class="wlt-btn b-teal" onclick="portDepoActReloc(\''+id+'\')">↻ Re-allocate</button>'
         +'<button class="wlt-btn b-purple" style="margin-left:6px" onclick="portDepoActRebill(\''+id+'\')">↺ Re-bill</button>'
         +(x.awaitingCustomer?('<button class="wlt-btn" style="background:#7b5cd6;color:#fff;margin-left:6px" onclick="portDepoActCust(\''+id+'\')">🧑‍💼 Customer</button>'):'')
         +(portRowResetOn()?('<button class="wlt-btn" style="background:#b91c1c;color:#fff;margin-left:6px" onclick="portResetToAlloc(\''+id+'\')" title="Reverse this vehicle back to the To-Allocate step (clears allocation/billing/depot)">↩ Reset</button>'):''))
      : '')+portCorrectBtn(id)+portReverseBtn(id) || '—')+'</td></tr>';
  var formRow='<tr class="wlt-formrow" id="depoFormRow_'+id+'" style="display:none"><td colspan="'+DP_COLS+'"><div id="depoFormBody_'+id+'"></div></td></tr>';
  return dataRow+formRow;
}
var _depoOpenForm=null;
function portDepoCloseForm(){ if(_depoOpenForm){ var r=document.getElementById('depoFormRow_'+_depoOpenForm); if(r)r.style.display='none'; var b=document.getElementById('depoFormBody_'+_depoOpenForm); if(b)b.innerHTML=''; _depoOpenForm=null; } }
/* ---- Depot-page actions (Re-allocate / Re-bill / Assign customer), usable while the vehicle is at the depot ---- */
function portDepoNameOptions(type,cur){ var names=type?portDestNames(type):[]; return '<option value="">'+(type?'Select name…':'Pick a type first')+'</option>'+names.map(function(n){return '<option'+(String(cur||'')===String(n)?' selected':'')+'>'+escapeHtml(n)+'</option>';}).join(''); }
function portDepoRelocType(id){ var t=document.getElementById('dpType_'+id), n=document.getElementById('dpName_'+id); if(n){ n.innerHTML=portDepoNameOptions(t?t.value:'',''); n.disabled=!(t&&t.value); } }
function portDepoRebillType(id){ var t=document.getElementById('dprType_'+id), n=document.getElementById('dprName_'+id); if(n){ n.innerHTML=portDepoNameOptions(t?t.value:'',''); n.disabled=!(t&&t.value); } }
function portDepoActReloc(id){
  portDepoCloseForm(); var x=portRows.find(function(r){return r._id===id;})||{};
  var body=document.getElementById('depoFormBody_'+id), row=document.getElementById('depoFormRow_'+id); if(!body||!row)return;
  body.innerHTML='<div class="wlt-form"><div style="font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#0f7d84;margin-bottom:10px">↻ Re-allocate · '+escapeHtml(x.vehicleNo)+'</div>'+
    '<div class="wlt-form-grid">'+
      '<div><label class="pa-inl-lbl">Type ★</label><select id="dpType_'+id+'" class="port-input" onchange="portDepoRelocType(\''+id+'\')">'+portTypeOptions()+'</select></div>'+
      '<div><label class="pa-inl-lbl">Name ★</label><select id="dpName_'+id+'" class="port-input" disabled>'+portDepoNameOptions('','')+'</select></div>'+
      '<div><label class="pa-inl-lbl">Product <span style="font-weight:400;text-transform:none;color:var(--text3)">(fixed)</span></label><input id="dpProd_'+id+'" class="port-input" value="'+escapeHtml(x.productType||'')+'" disabled style="opacity:.7;background:#f1f4f7"></div>'+
      '<div><label class="pa-inl-lbl">Capacity <span style="font-weight:400;text-transform:none;color:var(--text3)">(fixed)</span></label><input id="dpCap_'+id+'" class="port-input" value="'+escapeHtml(fmtCap(x.vehicleCapacity)||'')+'" disabled style="opacity:.7;background:#f1f4f7"></div>'+
    '</div>'+
    '<div style="display:flex;gap:8px;margin-top:12px"><button class="wlt-btn b-teal" onclick="portDepoRelocSubmit(\''+id+'\')">↻ Re-allocate</button><button class="wlt-btn faded" style="cursor:pointer" onclick="portDepoCloseForm()">Cancel</button></div></div>';
  row.style.display=''; _depoOpenForm=id;
}
async function portDepoRelocSubmit(id){
  var t=pval('dpType_'+id), name=pval('dpName_'+id);
  if(!t){ toast('Select destination type','var(--red)'); return; }
  if(!name){ toast(t==='ba'?'Select the BA':'Select the name','var(--red)'); return; }
  var d=await api('/api/port/allocate','POST',{id:id,destType:t,destName:name,productType:pval('dpProd_'+id),vehicleCapacity:pval('dpCap_'+id)});
  if(d&&d.success){ toast(t==='ba'?'✓ Re-allocated → BA':'↻ Re-allocated'); portRefresh(); } else toast((d&&d.error)||'Failed','var(--red)');
}
function portDepoActRebill(id){
  portDepoCloseForm(); var x=portRows.find(function(r){return r._id===id;})||{};
  var body=document.getElementById('depoFormBody_'+id), row=document.getElementById('depoFormRow_'+id); if(!body||!row)return;
  var pb=portPrevBill(x);
  body.innerHTML='<div class="wlt-form" style="border-top-color:#7b5cd6"><div style="font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#7b5cd6;margin-bottom:10px">↺ Request Re-billing · '+escapeHtml(x.vehicleNo)+'</div>'+
    (pb?('<div style="font-size:12px;color:var(--text2);background:var(--bg2,#f4f6f8);border:1px solid var(--border);border-radius:8px;padding:7px 10px;margin-bottom:10px;white-space:normal;line-height:1.5">Current bill (auto): '+portPrevBillLine(pb)+'</div>'):'')+
    '<div class="wlt-form-grid">'+
      '<div><label class="pa-inl-lbl">Type ★</label><select id="dprType_'+id+'" class="port-input" onchange="portDepoRebillType(\''+id+'\')">'+portTypeOptions()+'</select></div>'+
      '<div><label class="pa-inl-lbl">Name ★</label><select id="dprName_'+id+'" class="port-input" disabled>'+portDepoNameOptions('','')+'</select></div>'+
    '</div>'+
    '<label class="pa-inl-lbl" style="margin-top:12px">Reason ★</label><textarea id="dprReason_'+id+'" class="port-input" rows="3" placeholder="Why is re-billing needed?" style="resize:vertical;width:100%"></textarea>'+
    '<div style="display:flex;gap:8px;margin-top:12px"><button class="wlt-btn b-purple" onclick="portDepoRebillSubmit(\''+id+'\')">↺ Send re-billing request</button><button class="wlt-btn faded" style="cursor:pointer" onclick="portDepoCloseForm()">Cancel</button></div></div>';
  row.style.display=''; _depoOpenForm=id;
}
async function portDepoRebillSubmit(id){
  var t=pval('dprType_'+id), name=pval('dprName_'+id), reason=pval('dprReason_'+id);
  if(!t){ toast('Select destination type','var(--red)'); return; }
  if(!name){ toast('Select the name','var(--red)'); return; }
  if(!reason){ toast('A detailed reason is required','var(--red)'); return; }
  var d=await api('/api/port/rebill-request','POST',{id:id,destType:t,destName:name,reason:reason});
  if(d&&d.success){ toast('↺ Re-billing request sent'); portDepoCloseForm(); portRefresh(); } else toast((d&&d.error)||'Failed','var(--red)');
}
function portDepoActCust(id){
  portDepoCloseForm(); var x=portRows.find(function(r){return r._id===id;})||{};
  var body=document.getElementById('depoFormBody_'+id), row=document.getElementById('depoFormRow_'+id); if(!body||!row)return;
  var qtyDefault=(x.billingQty||'')||((portPrevBill(x)||{}).net||'');   // Billing QTY auto-fetches from the billed net weight
  body.innerHTML='<div class="wlt-form" style="border-top-color:#7b5cd6"><div style="font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#7b5cd6;margin-bottom:10px">🧑‍💼 Assign customer · '+escapeHtml(x.vehicleNo)+'</div>'+
    '<div class="wlt-form-grid">'+
      '<div><label class="pa-inl-lbl">Customer name ★</label><input id="dpcCust_'+id+'" class="port-input" placeholder="Type to search customer…" autocomplete="off" oninput="portCustFilter(\'dpcCust_'+id+'\',\'dpcCustRes_'+id+'\',portCustomerSuggest)" onfocus="portCustFilter(\'dpcCust_'+id+'\',\'dpcCustRes_'+id+'\',portCustomerSuggest)" onblur="portCustBlur(\'dpcCustRes_'+id+'\')" value="'+escapeHtml(x.customerName||'')+'"><div class="pa-inl-res" id="dpcCustRes_'+id+'" style="display:none"></div></div>'+
      '<div><label class="pa-inl-lbl">Billing type ★</label><select id="dpcType_'+id+'" class="port-input"><option value="">Select…</option><option'+(x.billingType==='FOR'?' selected':'')+'>FOR</option><option'+(x.billingType==='EX'?' selected':'')+'>EX</option></select></div>'+
      '<div><label class="pa-inl-lbl">Bill Qty <span style="font-weight:400;text-transform:none;color:var(--text3)">(fixed)</span></label><input id="dpcQty_'+id+'" class="port-input" autocomplete="off" value="'+escapeHtml(qtyDefault)+'" disabled style="opacity:.7;background:#f1f4f7"></div>'+
      '<div><label class="pa-inl-lbl">GST ★</label><select id="dpcGst_'+id+'" class="port-input"><option value="">Select…</option><option'+(x.gstType==='IGST'?' selected':'')+'>IGST</option><option'+(x.gstType==='GST'?' selected':'')+'>GST</option></select></div>'+
      '<div><label class="pa-inl-lbl">Payment status</label><input id="dpcPay_'+id+'" class="port-input" autocomplete="off" value="'+escapeHtml(x.paymentStatus||'')+'"></div>'+
      '<div><label class="pa-inl-lbl">Client number</label><input id="dpcClient_'+id+'" class="port-input" type="tel" inputmode="numeric" maxlength="10" oninput="phoneInput(this)" value="'+escapeHtml(x.clientNumber||'')+'"></div>'+
      '<div><label class="pa-inl-lbl">Remark</label><input id="dpcRemark_'+id+'" class="port-input" autocomplete="off" value="'+escapeHtml(x.baRemark||'')+'"></div>'+
    '</div>'+
    '<div style="display:flex;gap:8px;margin-top:12px"><button class="wlt-btn b-purple" onclick="portDepoCustSubmit(\''+id+'\')">✓ Assign to customer</button><button class="wlt-btn faded" style="cursor:pointer" onclick="portDepoCloseForm()">Cancel</button></div></div>';
  row.style.display=''; _depoOpenForm=id;
}
async function portDepoCustSubmit(id){
  var customerName=pval('dpcCust_'+id), billingType=pval('dpcType_'+id), gstType=pval('dpcGst_'+id);
  if(!customerName){ toast('Enter the customer name','var(--red)'); return; }
  if(!billingType){ toast('Select billing type (FOR / EX)','var(--red)'); return; }
  if(!gstType){ toast('Select GST (IGST / GST)','var(--red)'); return; }
  var d=await api('/api/port/assign-customer','POST',{id:id,customerName:customerName,billingType:billingType,paymentStatus:pval('dpcPay_'+id),gstType:gstType,remark:pval('dpcRemark_'+id),billingQty:pval('dpcQty_'+id),clientNumber:pval('dpcClient_'+id)});
  if(d&&d.success){ toast('✓ Assigned to customer'); portRefresh(); } else toast((d&&d.error)||'Failed','var(--red)');
}
function portDepoOutLocked(id){
  var x=portRows.find(function(r){return r._id===id;})||{};
  portModal('⏳ Not ready','<div style="font-size:13px;color:var(--text2);line-height:1.7">Vehicle <b>'+escapeHtml(x.vehicleNo||'')+'</b> can be marked <b>OUT</b> of the depo only after it is <b>allocated and billed</b> for its onward trip.</div>');
}
function portDepoInLocked(id){
  var x=portRows.find(function(r){return r._id===id;})||{};
  portModal('⏳ Dispatch billing pending','<div style="font-size:13px;color:var(--text2);line-height:1.7">Vehicle <b>'+escapeHtml(x.vehicleNo||'')+'</b> cannot be marked <b>IN</b> yet — its <b>dispatch (1st) billing</b> has not been done.<br><br>The Billing team must bill this vehicle at the origin first; it can then be marked IN on arrival.</div>');
}
function portDepoOpenIn(id){
  portDepoCloseForm();
  var body=document.getElementById('depoFormBody_'+id), row=document.getElementById('depoFormRow_'+id); if(!body||!row)return;
  body.innerHTML='<div class="wlt-form"><div class="wlt-form-grid">'+
    '<div><label class="pa-inl-lbl">System IN time (locked)</label><input class="port-input" value="'+portTime(new Date())+'" disabled style="opacity:.7"></div>'+
    '<div><label class="pa-inl-lbl">Manual IN time</label><input class="port-input" type="datetime-local" id="depoInMan_'+id+'" value="'+portNowLocalInput()+'"></div>'+
    '</div><div style="display:flex;gap:8px;margin-top:12px"><button class="wlt-btn b-primary" onclick="portDepoDoIn(\''+id+'\')">✓ Confirm IN</button><button class="wlt-btn faded" style="cursor:pointer" onclick="portDepoCloseForm()">Cancel</button></div></div>';
  row.style.display=''; _depoOpenForm=id;
}
async function portDepoDoIn(id){
  var man=pval('depoInMan_'+id);
  var d=await api('/api/port/depo/in','POST',{id:id,manualAt:man});
  if(d&&d.success){ toast('✓ Marked IN'); portRefresh(); }
  else toast((d&&d.error)||'Failed','var(--red)');
}
function portDepoOpenOut(id){
  portDepoCloseForm();
  var body=document.getElementById('depoFormBody_'+id), row=document.getElementById('depoFormRow_'+id); if(!body||!row)return;
  body.innerHTML='<div class="wlt-form"><div class="wlt-form-grid">'+
    '<div><label class="pa-inl-lbl">System OUT time (locked)</label><input class="port-input" value="'+portTime(new Date())+'" disabled style="opacity:.7"></div>'+
    '<div><label class="pa-inl-lbl">Manual OUT time</label><input class="port-input" type="datetime-local" id="depoOutMan_'+id+'" value="'+portNowLocalInput()+'"></div>'+
    '</div><div style="display:flex;gap:8px;margin-top:12px"><button class="wlt-btn b-teal" onclick="portDepoDoOut(\''+id+'\')">✓ Confirm OUT</button><button class="wlt-btn faded" style="cursor:pointer" onclick="portDepoCloseForm()">Cancel</button></div></div>';
  row.style.display=''; _depoOpenForm=id;
}
async function portDepoDoOut(id){
  var man=pval('depoOutMan_'+id);
  var d=await api('/api/port/depo/out','POST',{id:id,manualAt:man});
  if(d&&d.success){ toast('✓ Marked OUT'); portRefresh(); }
  else toast((d&&d.error)||'Failed','var(--red)');
}

/* ---- User 2: Allocation — list + tap-through detail page (weighment + trips) ---- */
var portAllocQuery='', portDetailPhotos=[], portAllocPort='all';
function portDestNames(type){ if(type==='ba') return PORT_BAS.slice(); var raw=(portMasters[type]&&portMasters[type].length)?portMasters[type]:((PORT_DEST_DEFAULTS[type]||[]).map(function(n){return {name:n};})); return raw.map(portMasterLabel); }
function portTypeOptions(){ return '<option value="">Select destination type…</option>'+Object.keys(PORTMETA).map(function(k){return '<option value="'+k+'">'+PORTMETA[k].i+' '+PORTMETA[k].l+'</option>';}).join(''); }
function portSetAllocTab(t){ portAllocTab=t; portAllocQuery=''; portRenderAlloc(); }
function portAllocPortList(){
  var set={}, order=[];
  var fromMaster=(portMasters.port&&portMasters.port.length)?portMasters.port.map(portName):[];
  fromMaster.forEach(function(p){ if(p&&!set[p]){set[p]=1;order.push(p);} });
  portRows.forEach(function(x){ var p=x.port||''; if(p&&!set[p]){set[p]=1;order.push(p);} });
  return order;
}
function portSetAllocPort(p){ portAllocPort=p; portRenderAlloc(); portQuietRefresh(); }
function portSetAllocPortIdx(i){ var l=portAllocPortList(); portAllocPort=l[i]||'all'; portRenderAlloc(); }
/* A vehicle counts as "allocated" once it has been through allocation at least once (or returned from depo). */
function portIsAllocated(x){ return x.status==='allocated' || (x.allocCount||0)>0 || !!x.fromDepo; }
/* Vehicles that belong on the Allocation screen: allocated (running trips included — they can be reallocated or
   rebilled until the trip is ENDED, whether or not they have left the gate), or arrived AND (loaded | reallocation
   candidate | back from a depo). Fresh arrivals not yet loaded live on the Loading page (pregate › loading › allocation). */
function portAllocInStage(x){ if(x.status==='allocated') return true; if(x.status!=='arrived') return false; return !!(x.loadingIn || (x.allocCount||0)>0 || x.fromDepo); }
/* Vehicles waiting on the Loading page: marked IN at Pre Gate, fresh arrival, not yet loaded. */
function portLoadingPending(x){ return x.status==='arrived' && !x.gateOut && (x.allocCount||0)===0 && !x.fromDepo && !x.loadingIn; }
/* ONE ordering rule for every stage and tab: the gate ENTRY sequence, newest on top.
   The vehicle that entered first sits at the bottom; the latest entrant is on top — so the TK numbers read
   89, 88, 87… straight down the page in Pre Gate, Loading, Allocation, Billing, Depo, BA and Trip End alike.
   Key = registration time (== createdAt); ties by token number, then by _id — never by a stage timestamp
   (allocation/billing time), which made bulk-processed rows look shuffled against the visible Timing column. */
function portEntryKey(x){ var v=x.registeredAt||x.createdAt; var n=v?new Date(v).getTime():0; return isNaN(n)?0:n; }
function portSortNewest(list){
  return list.slice().sort(function(a,b){
    var ta=portEntryKey(a), tb=portEntryKey(b); if(tb!==ta) return tb-ta;
    var ka=+(a.tokenNo||0)||0, kb=+(b.tokenNo||0)||0; if(kb!==ka) return kb-ka;
    return String(b._id||'').localeCompare(String(a._id||''));
  });
}
/* Search bar with an explicit Search button (runs the filter and closes the phone keyboard). */
function portSearchBar(id,fn,val){ return '<div style="display:flex;gap:8px;margin:0 0 10px"><input id="'+id+'" name="wlon-search" type="search" class="pa-search" style="margin:0;flex:1;min-width:0" placeholder="🔍 Search vehicle number…" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" readonly onfocus="this.removeAttribute(\'readonly\')" oninput="'+fn+'" onkeydown="if(event.key===\'Enter\'){'+fn+';this.blur();}" value="'+escapeHtml(val||'')+'"><button class="btn btn-primary" style="padding:0 16px;white-space:nowrap;flex:0 0 auto" onclick="'+fn+';var _s=document.getElementById(\''+id+'\');if(_s)_s.blur();">🔍 Search</button></div>'; }
function portRenderAlloc(){
  var c=document.getElementById('portContent');
  var ports=portAllocPortList();
  var inPort=function(x){ return portAllocPort==='all' || (x.port||'')===portAllocPort; };
  var scoped=portRows.filter(inPort).filter(portAllocInStage);
  var nArr=scoped.filter(function(x){return !portIsAllocated(x);}).length;
  var nAll=scoped.filter(portIsAllocated).length;
  var portTabs='<div class="port-tabs" style="flex-wrap:wrap;margin-bottom:10px">'+
    '<div class="port-tab '+(portAllocPort==='all'?'on':'')+'" onclick="portSetAllocPort(\'all\')">All</div>'+
    ports.map(function(p,i){ var n=portRows.filter(function(x){return (x.port||'')===p && portAllocInStage(x);}).length; return '<div class="port-tab '+(portAllocPort===p?'on':'')+'" onclick="portSetAllocPortIdx('+i+')">'+escapeHtml(p)+' <span class="cnt">'+n+'</span></div>'; }).join('')+
  '</div>';
  c.innerHTML='<div class="port-h">Allocation / Planning</div><div class="port-hint">Allocate fresh arrivals or reallocate running trips — all in one list. Vehicle number stays pinned as you scroll right.</div>'+
    portTabs+
    '<div style="display:flex;gap:8px;margin:0 0 10px;flex-wrap:wrap;align-items:center">'+
      '<span class="wlt-badge pend wlt-badge-btn'+(portAllocFilters.stage==='toalloc'?' on':'')+'" onclick="portAllocToggleStage(\'toalloc\')" title="Show only vehicles still to allocate">To allocate: '+nArr+'</span>'+
      '<span class="wlt-badge billed wlt-badge-btn'+(portAllocFilters.stage==='realloc'?' on':'')+'" onclick="portAllocToggleStage(\'realloc\')" title="Show only allocated vehicles (reallocation)">Allocated: '+nAll+'</span>'+
      (portAllocFilters.stage?'<a onclick="portAllocToggleStage(\'\')" style="font-size:11px;color:var(--text3);text-decoration:underline;cursor:pointer">show all</a>':'')+
      '<span style="margin-left:auto;display:flex;gap:6px;flex-wrap:wrap">'+
        '<button class="btn" style="font-size:12px;padding:8px 12px;'+portBulkAllocFade()+'"'+portBulkAllocAttr('portBulkAllocTemplate')+'>⬇ Bulk Allocation template</button>'+
        '<button class="btn" style="font-size:12px;padding:8px 12px;background:#0f7d84;color:#fff;border-color:#0f7d84;'+portBulkAllocFade()+'"'+portBulkAllocAttr('portBulkAllocPick')+'>⬆ Bulk Allocation</button>'+
        '<input type="file" id="paBulkFile" accept=".xlsx,.xls" style="display:none" onchange="portBulkAllocUpload(this)">'+
        '<button class="btn" style="font-size:12px;padding:8px 12px;'+portBulkAllocFade()+'"'+portBulkAllocAttr('portBulkBATemplate')+'>⬇ BA template</button>'+
        '<button class="btn" style="font-size:12px;padding:8px 12px;background:#7b5cd6;color:#fff;border-color:#7b5cd6;'+portBulkAllocFade()+'"'+portBulkAllocAttr('portBulkBAPick')+'>⬆ BA bulk</button>'+
        '<input type="file" id="paBulkBAFile" accept=".xlsx,.xls" style="display:none" onchange="portBulkBAUpload(this)">'+
      '</span>'+
    '</div>'+
    portSearchBar('paSearch','portAllocFilter()',portAllocQuery)+
    portShareBtn()+'<div id="paList"></div>';
  portAllocRenderList();
}
function portAllocFilter(){ var se=document.getElementById('paSearch'); portAllocQuery=se?se.value:''; portAllocRenderList(); }
var PA_COLS=13;
var portAllocFilters={stage:'',product:'',load:'',bill:''};
function portAllocSetFilter(key,val){ portAllocFilters[key]=val; portAllocRenderList(); }
/* The "To allocate" / "Allocated" badges act as toggles for the stage filter. */
function portAllocToggleStage(s){ portAllocFilters.stage=(s && portAllocFilters.stage!==s)?s:''; portRenderAlloc(); }
function portAllocClearFilters(){ portAllocFilters={stage:'',product:'',load:'',bill:''}; portAllocRenderList(); }
function portAllocFilterSel(key,opts){
  var cur=portAllocFilters[key]||'';
  return '<select class="wlt-hfilter'+(cur?' on':'')+'" onclick="event.stopPropagation()" onchange="portAllocSetFilter(\''+key+'\',this.value)">'+opts.map(function(o){return '<option value="'+escapeHtml(o[0])+'"'+(cur===o[0]?' selected':'')+'>'+escapeHtml(o[1])+'</option>';}).join('')+'</select>';
}
function portAllocRenderList(){
  var q=portAllocQuery.trim().toLowerCase(), f=portAllocFilters;
  var rows=portRows.filter(function(x){
    if(!portAllocInStage(x)) return false;
    if(!(portAllocPort==='all'||(x.port||'')===portAllocPort)) return false;
    if(q && String(x.vehicleNo||'').toLowerCase().indexOf(q)<0) return false;
    var alloc=portIsAllocated(x), billed=x.billStatus==='billed';
    if(f.stage==='toalloc' && alloc) return false;
    if(f.stage==='realloc' && !alloc) return false;
    if(f.product && (x.productType||'')!==f.product) return false;
    if(f.load && portLoadKind(x)!==f.load) return false;
    if(f.bill==='billed' && !(alloc && billed)) return false;
    if(f.bill==='pending' && !(alloc && !billed)) return false;
    return true;
  });
  // Entry sequence, newest on top — one continuous TK order (no to-allocate/allocated grouping; the badges filter those).
  rows=portSortNewest(rows);
  var el=document.getElementById('paList'); if(!el)return;
  var anyF=(f.stage||f.product||f.load||f.bill);
  var fBanner=anyF?'<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12px;color:#8a5a00;background:#fff6e0;border:1px solid #f3d38a;border-radius:8px;padding:7px 10px;margin:0 0 8px">🔎 Filters are on — some vehicles are hidden. <a onclick="portAllocClearFilters()" style="cursor:pointer;text-decoration:underline;font-weight:700;color:#8a5a00">Show all</a></div>':'';
  if(!rows.length){ el.innerHTML='<div class="port-card" style="color:var(--text3);font-size:13px">'+((q||anyF)?('No vehicle matches the current filter.'+(anyF?' <a onclick="portAllocClearFilters()" style="cursor:pointer;text-decoration:underline;color:var(--primary)">clear filters</a>':'')):'No vehicles to allocate at this port.')+'</div>'; return; }
  var stageSel=portAllocFilterSel('stage',[['','— all —'],['toalloc','To Allocate'],['realloc','Reallocation']]);
  var prodSel=portAllocFilterSel('product',[['','All']].concat(PORT_PRODUCTS.map(function(p){return [p,p];})));
  var loadSel=portAllocFilterSel('load',[['','All'],['empty','Empty'],['filled','Loaded']]);
  var billSel=portAllocFilterSel('bill',[['','All'],['pending','Pending'],['billed','Billed']]);
  var head='<tr><th class="wlt-frz">Vehicle</th><th>Product'+prodSel+'</th><th>Capacity</th><th>Load'+loadSel+'</th><th>Bill Status'+billSel+'</th><th>Port In Time</th><th>Driver</th><th>Transporter</th><th>Destination</th><th>Allocation'+stageSel+'</th><th>Reallocation</th><th>Bill Remark</th><th>Rebilling</th></tr>';
  el.innerHTML=fBanner+'<div class="wlt-wrap"><table class="wlt"><thead>'+head+'</thead><tbody>'+rows.map(portAllocRowTable).join('')+'</tbody></table></div>';
}
function portAllocRowTable(x){
  var id=x._id;
  var alloc=portIsAllocated(x);
  var billed=x.billStatus==='billed';
  var dt=x.destinationType?(PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:x.destinationType):'';
  var destMain = (alloc && x.destinationType) ? escapeHtml(dt+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):'')) : '—';
  var baTxt = (alloc && x.ba) ? ' <span class="wlt-badge">👤 '+escapeHtml(x.ba)+'</span>' : '';
  var custTxt = (alloc && x.customerName) ? ' <span class="wlt-badge" style="background:#ede7ff;color:#5b3ec7;border-color:#d6c9ff">🧑 '+escapeHtml(x.customerName)+'</span>' : '';
  var reBadge = (x.reallocCount>0) ? ' <span class="wlt-badge">↻'+x.reallocCount+'</span>' : '';
  var frz='<td class="wlt-frz">'+portSelCheckbox(id)+'<span class="veh">'+escapeHtml(x.vehicleNo)+'</span>'+portTokenPill(x)+portTpChips(x)+portPortTag(x)+'</td>';
  var load = portLoadBadge(x);
  var depoTag = x.fromDepo ? '<span class="wlt-badge">↩ depo</span> ' : ((alloc && x.gateOut) ? '<span class="wlt-badge" title="Left the gate — running trip; can still be reallocated or rebilled until Trip End">↗ on road</span> ' : '');
  var allocBtn = !alloc
    ? '<button class="wlt-btn b-primary" onclick="portAllocOpenForm(\''+id+'\',\'allocate\')">Assign</button>'
    : '<button class="wlt-btn faded" disabled>Allocated ✓</button>';
  var reallocBtn = alloc
    ? ((x.status==='allocated' && x.billStatus!=='billed')
        ? '<button class="wlt-btn faded" disabled title="Bill this allocation first — Reallocate opens after billing">↻ Reallocate · bill first</button>'
        : '<button class="wlt-btn b-teal" onclick="portAllocOpenForm(\''+id+'\',\'reallocate\')">↻ Reallocate</button>')+(portRowResetOn()?'<button class="wlt-btn" style="background:#b91c1c;color:#fff;margin-left:6px" onclick="portResetToAlloc(\''+id+'\')" title="Reverse this vehicle back to the To-Allocate step (clears allocation/billing/depot)">↩ Reset</button>':'')
    : '<button class="wlt-btn faded" disabled>↻ Reallocate</button>';
  var billBadge = alloc
    ? (billed?'<span class="wlt-badge billed">Billed</span>':'<span class="wlt-badge pend">Pending</span>')
    : '—';
  var rebillBtn = '<button class="wlt-btn b-purple" onclick="portRebillOpen(\''+id+'\')">↺ Rebill</button>';
  var dataRow='<tr class="wlt-data">'+frz+
    '<td>'+escapeHtml(x.productType||'—')+'</td>'+
    '<td>'+escapeHtml(fmtCap(x.vehicleCapacity)||'—')+'</td>'+
    '<td>'+load+'</td>'+
    '<td>'+billBadge+'</td>'+
    '<td>'+portTime(x.registeredAt||x.createdAt)+'</td>'+
    '<td>'+(x.driverPhone?('📞 '+escapeHtml(x.driverPhone)):'—')+'</td>'+
    '<td>'+escapeHtml(x.transporterName||'—')+'</td>'+
    '<td style="white-space:normal">'+depoTag+destMain+baTxt+custTxt+reBadge+'</td>'+
    '<td>'+allocBtn+'</td>'+
    '<td>'+reallocBtn+'</td>'+
    '<td style="white-space:normal;max-width:200px">'+(x.billingRemark?('<span title="Remark from Billing">📝 '+escapeHtml(x.billingRemark)+'</span>'):'—')+'</td>'+
    '<td>'+rebillBtn+portCorrectBtn(id)+portReverseBtn(id)+'</td></tr>';
  var formRow='<tr class="wlt-formrow" id="paFormRow_'+id+'" style="display:none"><td colspan="'+PA_COLS+'"><div id="paFormBody_'+id+'"></div></td></tr>';
  return dataRow+formRow;
}
/* ---- Shared in-flow destination-name picker (used by inline allocation + rebilling forms; in-flow so it isn't clipped by the table's horizontal scroll) ---- */
var _inlNames={};
/* The Name widget: a strict DROPDOWN for Depot and BA (fixed list — can't be mistyped, e.g. no stray "DHRMESH"/"PLANT"),
   and a search box for the large master lists (Plant / Pump / Third Party / Stock Point). */
function portInlNameWidget(prefix, type){
  if(type==='depo' || type==='ba'){
    var names=portDestNames(type)||[];
    var lbl=(type==='ba')?'BA':'depot';
    var opts;
    if(names.length===1){ opts='<option selected>'+escapeHtml(names[0])+'</option>'; }
    else { opts='<option value="">Select '+lbl+'…</option>'+names.map(function(n){return '<option>'+escapeHtml(n)+'</option>';}).join(''); }
    return '<select id="'+prefix+'Name" class="port-input">'+opts+'</select><div class="pa-inl-res" id="'+prefix+'NameRes" style="display:none"></div>';
  }
  return '<input id="'+prefix+'Name" class="port-input" placeholder="🔍 Search / pick name…" '+(type?'':'disabled')+' autocomplete="off" onfocus="portInlNameFilter(\''+prefix+'\')" oninput="portInlNameFilter(\''+prefix+'\')" onblur="portInlBlur(\''+prefix+'\')"><div class="pa-inl-res" id="'+prefix+'NameRes" style="display:none"></div>';
}
function portInlTypeChange(prefix){
  var t=(document.getElementById(prefix+'Type')||{}).value||'';
  _inlNames[prefix]= t? (portDestNames(t)||[]) : [];
  // Rebuild the Name widget for the chosen type (dropdown for depot/BA, search box for the rest).
  var wrap=document.getElementById(prefix+'NameWrap'); if(wrap){ wrap.innerHTML=portInlNameWidget(prefix, t); }
  if(t!=='depo' && t!=='ba'){ var inp=document.getElementById(prefix+'Name'); if(t && inp){ try{ inp.focus(); }catch(e){} portInlNameFilter(prefix); } }
}
function portInlNameFilter(prefix){
  var inp=document.getElementById(prefix+'Name'), box=document.getElementById(prefix+'NameRes');
  if(!box||!inp)return;
  var q=(inp.value||'').trim().toLowerCase();
  var list=(_inlNames[prefix]||[]).filter(function(n){return !q || String(n).toLowerCase().indexOf(q)>=0;}).slice(0,60);
  box.innerHTML=list.length?list.map(function(n){return '<div class="pa-inl-opt" onmousedown="portInlPickName(\''+prefix+'\',\''+jsAttr(n)+'\')">'+escapeHtml(n)+'</div>';}).join(''):'<div class="pa-inl-opt" style="color:var(--text3)">No match — keep typing…</div>';
  box.style.display='block';
}
function portInlPickName(prefix,n){ var inp=document.getElementById(prefix+'Name'); if(inp)inp.value=n; var box=document.getElementById(prefix+'NameRes'); if(box)box.style.display='none'; }
function portInlBlur(prefix){ setTimeout(function(){ var b=document.getElementById(prefix+'NameRes'); if(b)b.style.display='none'; },160); }
/* ---- Inline allocation / reallocation form (opens below the row) ---- */
var _allocOpenForm=null;
function portAllocCloseForm(){ if(_allocOpenForm){ var r=document.getElementById('paFormRow_'+_allocOpenForm); if(r)r.style.display='none'; var b=document.getElementById('paFormBody_'+_allocOpenForm); if(b)b.innerHTML=''; _allocOpenForm=null; } }
function portAllocOpenForm(id,kind){
  portAllocCloseForm();
  var x=portRows.find(function(r){return r._id===id;}); if(!x)return;
  var body=document.getElementById('paFormBody_'+id), row=document.getElementById('paFormRow_'+id);
  if(!body||!row)return;
  var isRe=(kind==='reallocate');
  _inlNames['pd']=[];
  body.innerHTML='<div class="wlt-form">'+
    '<div style="font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:'+(isRe?'#0f7d84':'var(--primary)')+';margin-bottom:10px">'+(isRe?'↻ Reallocate':'🚚 Allocate')+' · '+escapeHtml(x.vehicleNo)+'</div>'+
    '<div class="wlt-form-grid">'+
      '<div><label class="pa-inl-lbl">Type ★</label><select id="pdType" class="port-input" onchange="portInlTypeChange(\'pd\')">'+portTypeOptions()+'</select></div>'+
      '<div><label class="pa-inl-lbl">Name ★</label><div id="pdNameWrap">'+portInlNameWidget('pd','')+'</div></div>'+
      '<div><label class="pa-inl-lbl">Product Type <span style="font-weight:400;text-transform:none;color:var(--text3)">(fixed at gate)</span></label><input id="pdProduct" class="port-input" value="'+escapeHtml(x.productType||'')+'" disabled style="opacity:.7;background:#f1f4f7"></div>'+
      '<div><label class="pa-inl-lbl">Vehicle Capacity <span style="font-weight:400;text-transform:none;color:var(--text3)">(fixed at gate)</span></label><input id="pdCap" class="port-input" value="'+escapeHtml(fmtCap(x.vehicleCapacity)||'')+'" disabled style="opacity:.7;background:#f1f4f7"></div>'+

    '</div>'+
    '<div id="pdTrips" style="font-size:11px;color:var(--text3);margin:10px 0 4px"></div>'+
    '<div style="display:flex;gap:8px;margin-top:6px">'+
      '<button class="wlt-btn '+(isRe?'b-teal':'b-primary')+'" onclick="portStartTrip(\''+id+'\')">'+(isRe?'↻ Reallocate':'🚚 Start Trip')+'</button>'+
      '<button class="wlt-btn faded" style="cursor:pointer" onclick="portAllocCloseForm()">Cancel</button>'+
    '</div>'+
  '</div>';
  row.style.display=''; _allocOpenForm=id;
  api('/api/port/lasttrips?vehicleNo='+encodeURIComponent(x.vehicleNo)).then(function(d){
    var el=document.getElementById('pdTrips'); if(!el)return;
    var trips=(d&&d.success)?d.trips:[];
    el.innerHTML= trips.length? ('Last trips: '+trips.map(function(t){var dt2=PORTMETA[t.destType]?PORTMETA[t.destType].l:(t.destType||'');var w=t.weighment||{};return escapeHtml(dt2+(t.destName?(' · '+stripLocCodes(t.destName)):'')+(w.netWeight?(' · Bill Qty '+w.netWeight):''));}).join('  |  ')) : 'No previous trips on record yet.';
  });
}
/* ---- Inline Rebilling request (Product+Capacity auto; Type+Name re-entered; mandatory reason → Billing Manager) ---- */
function portRebillOpen(id){
  portAllocCloseForm();
  var x=portRows.find(function(r){return r._id===id;}); if(!x)return;
  var body=document.getElementById('paFormBody_'+id), row=document.getElementById('paFormRow_'+id);
  if(!body||!row)return;
  _inlNames['rb']=[];
  var pbr=portPrevBill(x);
  body.innerHTML='<div class="wlt-form" style="border-top-color:#7b5cd6">'+
    '<div style="font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#7b5cd6;margin-bottom:10px">↺ Request Rebilling · '+escapeHtml(x.vehicleNo)+'</div>'+
    (pbr?('<div style="font-size:12px;color:var(--text2);background:var(--bg2,#f4f6f8);border:1px solid var(--border);border-radius:8px;padding:7px 10px;margin-bottom:10px;white-space:normal;line-height:1.5">Current bill (auto): '+portPrevBillLine(pbr)+'</div>'):'<div style="font-size:12px;color:var(--text3);margin-bottom:10px">This vehicle has not been billed yet.</div>')+
    '<div class="wlt-form-grid">'+
      '<div><label class="pa-inl-lbl">Product Type (auto)</label><input class="port-input" value="'+escapeHtml(x.productType||'—')+'" disabled style="opacity:.7"></div>'+
      '<div><label class="pa-inl-lbl">Vehicle Capacity (auto)</label><input class="port-input" value="'+escapeHtml(fmtCap(x.vehicleCapacity)||'—')+'" disabled style="opacity:.7"></div>'+
      '<div><label class="pa-inl-lbl">Type ★</label><select id="rbType" class="port-input" onchange="portInlTypeChange(\'rb\')">'+portTypeOptions()+'</select></div>'+
      '<div><label class="pa-inl-lbl">Name ★</label><div id="rbNameWrap">'+portInlNameWidget('rb','')+'</div></div>'+
    '</div>'+
    '<label class="pa-inl-lbl" style="margin-top:12px">Reason for rebilling ★</label>'+
    '<textarea id="rbReason" class="port-input" rows="3" placeholder="Explain in detail why rebilling is required…" style="resize:vertical;width:100%"></textarea>'+
    '<div style="display:flex;gap:8px;margin-top:12px">'+
      '<button class="wlt-btn b-purple" onclick="portRebillSubmit(\''+id+'\')">↺ Send rebilling request</button>'+
      '<button class="wlt-btn faded" style="cursor:pointer" onclick="portAllocCloseForm()">Cancel</button>'+
    '</div>'+
  '</div>';
  row.style.display=''; _allocOpenForm=id;
}
async function portRebillSubmit(id){
  var t=((document.getElementById('rbType')||{}).value||'').trim();
  var name=((document.getElementById('rbName')||{}).value||'').trim();
  var reason=((document.getElementById('rbReason')||{}).value||'').trim();
  if(!t){ toast('Select destination type','var(--red)'); return; }
  if(!name){ toast('Search and pick a destination name','var(--red)'); return; }
  if(!reason){ toast('A detailed reason is required for rebilling','var(--red)'); return; }
  var d=await api('/api/port/rebill-request','POST',{id:id,destType:t,destName:name,reason:reason});
  if(d&&d.success){ toast('↺ Rebilling request sent to Billing Manager'); portAllocCloseForm(); portRefresh(); }
  else toast((d&&d.error)||'Failed','var(--red)');
}
/* ---- Bulk allocation: download a pre-filled template for the To-Allocate list, fill the 4 allocation columns, upload to assign all at once ---- */
async function portBulkAllocTemplate(){
  if(typeof ExcelJS==='undefined'){ toast('Excel engine still loading — try again in a moment','var(--amber)'); return; }
  var q=portAllocQuery.trim().toLowerCase();
  var rows=portRows.filter(function(x){return portAllocInStage(x) && !portIsAllocated(x) && (portAllocPort==='all'||(x.port||'')===portAllocPort) && (!q||String(x.vehicleNo||'').toLowerCase().indexOf(q)>=0);});
  if(!rows.length){ toast('No unallocated vehicles to download for this port'); return; }
  try{
    var wb=new ExcelJS.Workbook();
    var ws=wb.addWorksheet('Bulk Allocation',{views:[{state:'frozen',ySplit:1,xSplit:1}]});
    var headers=['Vehicle No','Product (gate)','Capacity (gate)','Load','Transporter','Driver No.','Token','Port','➡ Allocation Type','➡ Allocation Name','➡ Allocation Product','➡ Allocation Capacity','➡ BA (reallocation only)','_id'];
    ws.addRow(headers);
    rows.forEach(function(x){
      ws.addRow([ x.vehicleNo||'', x.productType||'', fmtCap(x.vehicleCapacity)||'', pmLoadTxt(x), x.transporterName||'', x.driverPhone||'', ((x.tokenNo>0)?x.tokenNo:''), x.port||'', '', '', x.productType||'', fmtCap(x.vehicleCapacity)||'', (x.ba||''), String(x._id) ]);
    });
    var thin={style:'thin',color:{argb:'FFBFBFBF'}}, border={top:thin,left:thin,bottom:thin,right:thin};
    var hdr=ws.getRow(1); hdr.height=26;
    hdr.eachCell({includeEmpty:true},function(cell,col){
      cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:(col>=9&&col<=13)?'FFFFF200':'FFEDEDED'}};
      cell.font={bold:true,size:11}; cell.alignment={horizontal:'center',vertical:'middle',wrapText:true}; cell.border=border;
    });
    var typeList='"Plant,Pump,Third Party,Stock Point,Depo"', prodList='"'+PORT_PRODUCTS.join(',')+'"', capList='"'+PORT_CAPS.join(',')+'"', baList='"'+PORT_BAS.join(',')+'"';
    for(var r=2;r<=ws.rowCount;r++){
      var row=ws.getRow(r);
      row.eachCell({includeEmpty:true},function(cell){ cell.border=border; if(!cell.alignment)cell.alignment={vertical:'middle'}; });
      for(var c=1;c<=8;c++){ row.getCell(c).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF7F7F7'}}; }
      for(var c2=9;c2<=13;c2++){ row.getCell(c2).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFFFFDE7'}}; }
      row.getCell(9).dataValidation={type:'list',allowBlank:true,formulae:[typeList]};
      row.getCell(11).dataValidation={type:'list',allowBlank:true,formulae:[prodList]};
      row.getCell(12).dataValidation={type:'list',allowBlank:true,formulae:[capList]};
      row.getCell(13).dataValidation={type:'list',allowBlank:true,formulae:[baList]};
    }
    [16,13,14,8,16,13,7,10,18,26,18,18,20,26].forEach(function(w,i){ ws.getColumn(i+1).width=w; });
    ws.getColumn(14).hidden=true;
    var buf=await wb.xlsx.writeBuffer();
    var blob=new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}), url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url; a.download='WHEELON_Bulk_Allocation.xlsx'; document.body.appendChild(a); a.click();
    setTimeout(function(){ try{URL.revokeObjectURL(url);a.remove();}catch(e){} },1200);
    toast('✓ Template with '+rows.length+' vehicle(s) downloaded');
  }catch(e){ toast('Template export failed','var(--red)'); }
}
/* Parse an uploaded template's array-of-arrays into allocation items (pure — testable without a File). */
function portBulkParseRows(aoa){
  if(!aoa||!aoa.length) return { error:'The sheet is empty', items:[] };
  var head=aoa[0].map(function(h){return String(h||'').trim().toLowerCase();});
  var idx=function(name){ return head.indexOf(name); };
  var iType=idx('➡ allocation type'), iName=idx('➡ allocation name'), iProd=idx('➡ allocation product'), iCap=idx('➡ allocation capacity'), iBA=idx('➡ ba (reallocation only)'), iId=idx('_id'), iVeh=idx('vehicle no');
  if(iType<0||iName<0||iId<0) return { error:'This file is not a bulk-allocation template', items:[] };
  var typeMap={}; Object.keys(PORTMETA).forEach(function(k){ typeMap[PORTMETA[k].l.toLowerCase()]=k; typeMap[k]=k; });
  var items=[], skipped=0;
  for(var r=1;r<aoa.length;r++){
    var row=aoa[r]; if(!row)continue;
    var id=String(row[iId]||'').trim();
    var typeRaw=String(row[iType]||'').trim().toLowerCase();
    var name=String(row[iName]||'').trim();
    if(!id) continue;
    if(!typeRaw && !name){ skipped++; continue; }
    items.push({ id:id, vehicleNo:String(iVeh>=0?(row[iVeh]||''):''), destType:(typeMap[typeRaw]||''), destName:name, productType:(iProd>=0?String(row[iProd]||'').trim():''), vehicleCapacity:(iCap>=0?String(row[iCap]||'').trim():''), ba:(iBA>=0?String(row[iBA]||'').trim():'') });
  }
  return { items:items, skipped:skipped };
}
function portBulkAllocPick(){ var el=document.getElementById('paBulkFile'); if(el)el.click(); }
async function portBulkAllocUpload(input){
  var f=(input.files||[])[0]; input.value='';
  if(!f)return;
  if(typeof XLSX==='undefined'){ toast('Excel engine still loading — try again','var(--amber)'); return; }
  toast('Reading Excel…');
  try{
    var buf=await f.arrayBuffer();
    var wb=XLSX.read(buf,{type:'array'});
    var ws=wb.Sheets[wb.SheetNames[0]];
    var aoa=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});
    var parsed=portBulkParseRows(aoa);
    if(parsed.error){ toast(parsed.error,'var(--red)'); return; }
    var items=parsed.items;
    if(!items.length){ toast('No filled allocation rows found in the file','var(--amber)'); return; }
    toast('Assigning '+items.length+' vehicle(s)…');
    var d=await api('/api/port/allocate-bulk','POST',{items:items});
    if(d&&d.success){
      toast('✓ Allocated '+d.done+' vehicle(s)'+(d.failed&&d.failed.length?(' · '+d.failed.length+' skipped'):''));
      if(d.failed&&d.failed.length){ portModal('Bulk allocation — '+d.failed.length+' not done', '<div style="font-size:12.5px;line-height:1.8">'+d.failed.map(function(x){return '• <b>'+escapeHtml(x.vehicleNo||'?')+'</b> — '+escapeHtml(x.error||'failed');}).join('<br>')+'</div>'); }
      portRefresh();
    } else toast((d&&d.error)||'Bulk allocation failed','var(--red)');
  }catch(e){ toast('Could not read the Excel file','var(--red)'); }
}
/* ---- Split bulk allocation: a Depo template and a BA template (team flow). Each forces one destination kind so the
   manager only fills the name. Both post to /api/port/allocate-bulk — allocated vehicles reflect at once (reallocation
   button active) and flow onward (Depo → Billing; BA → awaiting customer, faded until billed). Managers + allocation login. ---- */
function portBulkRowsForTemplate(){
  var q=portAllocQuery.trim().toLowerCase();
  return portRows.filter(function(x){ return portAllocInStage(x) && x.status!=='completed' && (portAllocPort==='all'||(x.port||'')===portAllocPort) && (!q||String(x.vehicleNo||'').toLowerCase().indexOf(q)>=0); });
}
async function portBulkKindTemplate(kind){
  if(typeof ExcelJS==='undefined'){ toast('Excel engine still loading — try again in a moment','var(--amber)'); return; }
  var rows=portSortNewest(portBulkRowsForTemplate());
  if(!rows.length){ toast('No vehicles in the allocation stage to download for this port'); return; }
  var isBA=(kind==='ba');
  var nameHdr=isBA?'➡ BA Name':'➡ Depo Name';
  var nameList=isBA?PORT_BAS.slice():portDestNames('depo');
  try{
    var wb=new ExcelJS.Workbook();
    var ws=wb.addWorksheet((isBA?'BA':'Depo')+' Bulk',{views:[{state:'frozen',ySplit:1,xSplit:1}]});
    var headers=['Vehicle No','Product (gate)','Capacity (gate)','Load','Transporter','Driver No.','Token','Port','Current',nameHdr,'➡ Allocation Product','➡ Allocation Capacity','_id'];
    ws.addRow(headers);
    rows.forEach(function(x){
      var cur = portIsAllocated(x) ? ((PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:(x.destinationType||''))+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):'')) : 'To allocate';
      ws.addRow([ x.vehicleNo||'', x.productType||'', fmtCap(x.vehicleCapacity)||'', pmLoadTxt(x), x.transporterName||'', x.driverPhone||'', ((x.tokenNo>0)?x.tokenNo:''), x.port||'', cur, '', x.productType||'', fmtCap(x.vehicleCapacity)||'', String(x._id) ]);
    });
    var thin={style:'thin',color:{argb:'FFBFBFBF'}}, border={top:thin,left:thin,bottom:thin,right:thin};
    var hdr=ws.getRow(1); hdr.height=26;
    hdr.eachCell({includeEmpty:true},function(cell,col){ cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:(col>=10&&col<=12)?'FFFFF200':'FFEDEDED'}}; cell.font={bold:true,size:11}; cell.alignment={horizontal:'center',vertical:'middle',wrapText:true}; cell.border=border; });
    var nameListStr='"'+nameList.map(function(s){return String(s).replace(/"/g,'').replace(/,/g,' ');}).join(',')+'"';
    var prodList='"'+PORT_PRODUCTS.join(',')+'"', capList='"'+PORT_CAPS.join(',')+'"';
    for(var r=2;r<=ws.rowCount;r++){
      var row=ws.getRow(r);
      row.eachCell({includeEmpty:true},function(cell){ cell.border=border; if(!cell.alignment)cell.alignment={vertical:'middle'}; });
      for(var c=1;c<=9;c++){ row.getCell(c).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF7F7F7'}}; }
      for(var c2=10;c2<=12;c2++){ row.getCell(c2).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFFFFDE7'}}; }
      if(nameList.length && nameListStr.length<=255) row.getCell(10).dataValidation={type:'list',allowBlank:true,formulae:[nameListStr]};
      row.getCell(11).dataValidation={type:'list',allowBlank:true,formulae:[prodList]};
      row.getCell(12).dataValidation={type:'list',allowBlank:true,formulae:[capList]};
    }
    [16,13,14,8,16,13,7,10,20,22,18,18,26].forEach(function(w,i){ ws.getColumn(i+1).width=w; });
    ws.getColumn(13).hidden=true;
    var buf=await wb.xlsx.writeBuffer();
    var blob=new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}), url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url; a.download='WHEELON_Bulk_'+(isBA?'BA':'Depo')+'.xlsx'; document.body.appendChild(a); a.click();
    setTimeout(function(){ try{URL.revokeObjectURL(url);a.remove();}catch(e){} },1200);
    toast('✓ '+(isBA?'BA':'Depo')+' template with '+rows.length+' vehicle(s) downloaded');
  }catch(e){ toast('Template export failed','var(--red)'); }
}
function portBulkDepoTemplate(){ return portBulkKindTemplate('depo'); }
function portBulkBATemplate(){ return portBulkKindTemplate('ba'); }
/* Parse a kind-specific bulk template (pure — testable without a File). */
function portBulkKindParse(aoa, kind){
  if(!aoa||!aoa.length) return { error:'The sheet is empty', items:[] };
  var head=aoa[0].map(function(h){return String(h||'').trim().toLowerCase();});
  var idx=function(name){ return head.indexOf(name); };
  var nameHdr=(kind==='ba')?'➡ ba name':'➡ depo name';
  var iName=idx(nameHdr), iProd=idx('➡ allocation product'), iCap=idx('➡ allocation capacity'), iId=idx('_id'), iVeh=idx('vehicle no');
  if(iName<0||iId<0) return { error:'This file is not a '+(kind==='ba'?'BA':'Depo')+' bulk template', items:[] };
  var items=[], skipped=0;
  for(var r=1;r<aoa.length;r++){
    var row=aoa[r]; if(!row)continue;
    var id=String(row[iId]||'').trim(); var name=String(row[iName]||'').trim();
    if(!id) continue;
    if(!name){ skipped++; continue; }
    items.push({ id:id, vehicleNo:String(iVeh>=0?(row[iVeh]||''):''), destType:kind, destName:name, productType:(iProd>=0?String(row[iProd]||'').trim():''), vehicleCapacity:(iCap>=0?String(row[iCap]||'').trim():'') });
  }
  return { items:items, skipped:skipped };
}
function portBulkDepoPick(){ var el=document.getElementById('paBulkDepoFile'); if(el)el.click(); }
function portBulkBAPick(){ var el=document.getElementById('paBulkBAFile'); if(el)el.click(); }
async function portBulkKindUpload(input, kind){
  var f=(input.files||[])[0]; input.value='';
  if(!f)return;
  if(typeof XLSX==='undefined'){ toast('Excel engine still loading — try again','var(--amber)'); return; }
  toast('Reading Excel…');
  try{
    var buf=await f.arrayBuffer();
    var wb=XLSX.read(buf,{type:'array'});
    var ws=wb.Sheets[wb.SheetNames[0]];
    var aoa=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});
    var parsed=portBulkKindParse(aoa, kind);
    if(parsed.error){ toast(parsed.error,'var(--red)'); return; }
    var items=parsed.items;
    if(!items.length){ toast('No filled '+(kind==='ba'?'BA':'Depo')+' rows found in the file','var(--amber)'); return; }
    toast((kind==='ba'?'Assigning to BA: ':'Sending to Depo: ')+items.length+' vehicle(s)…');
    var d=await api('/api/port/allocate-bulk','POST',{items:items});
    if(d&&d.success){
      toast('✓ '+(kind==='ba'?'BA-assigned ':'Depo-allocated ')+d.done+' vehicle(s)'+(d.failed&&d.failed.length?(' · '+d.failed.length+' skipped'):''));
      if(d.failed&&d.failed.length){ portModal('Bulk '+(kind==='ba'?'BA':'Depo')+' — '+d.failed.length+' not done', '<div style="font-size:12.5px;line-height:1.8">'+d.failed.map(function(x){return '• <b>'+escapeHtml(x.vehicleNo||'?')+'</b> — '+escapeHtml(x.error||'failed');}).join('<br>')+'</div>'); }
      portRefresh();
    } else toast((d&&d.error)||'Bulk allocation failed','var(--red)');
  }catch(e){ toast('Could not read the Excel file','var(--red)'); }
}
function portBulkDepoUpload(input){ return portBulkKindUpload(input,'depo'); }
function portBulkBAUpload(input){ return portBulkKindUpload(input,'ba'); }
/* ---- Detail page: last-two-trips + weighment + Start Trip ---- */
function portOpenDetail(id){
  var x=portRows.find(function(r){return r._id===id;}); if(!x)return;
  var isRe=portIsAllocated(x);
  var c=document.getElementById('portContent');
  c.innerHTML=
    '<button class="pd-back" onclick="portRenderAlloc()">← Back to list</button>'+
    '<div class="pd-veh">'+escapeHtml(x.vehicleNo)+'</div>'+
    '<div class="port-hint">'+(isRe?('Reallocating'+(x.reallocCount>0?(' · already Reallocated '+x.reallocCount):'')):('Arrived · '+escapeHtml(x.port||'')))+'</div>'+
    '<div class="port-card"><div class="pd-sec">Last two trips</div><div id="pdTrips"><div class="port-empty" style="padding:6px 0">Loading…</div></div></div>'+
    '<div class="port-card">'+
      '<div class="pd-sec">Destination</div>'+
      '<div class="pd-grid">'+
        '<div class="pd-field pd-full"><label>Type <span class="req">★</span></label><select id="pdType" onchange="portDetailType()">'+portTypeOptions()+'</select></div>'+
        '<div class="pd-field pd-full"><label>Name <span class="req">★</span></label><div class="pa-ta-wrap"><input id="pdName" placeholder="🔍 Search name…" disabled autocomplete="off" oninput="portTAFilter(\'pdName\',\'pdNameRes\')" onblur="portTAHide(\'pdNameRes\')"><div class="pa-ta-results" id="pdNameRes"></div></div></div>'+
        '<div class="pd-field pd-full"><label>Product Type <span style="color:var(--text3);font-weight:400">(fixed at gate)</span></label><input id="pdProduct" value="'+escapeHtml(x.productType||'')+'" disabled style="opacity:.7;background:#f1f4f7"></div>'+
        '<div class="pd-field pd-full"><label>Vehicle Capacity <span style="color:var(--text3);font-weight:400">(fixed at gate)</span></label><input id="pdCap" value="'+escapeHtml(fmtCap(x.vehicleCapacity)||'')+'" disabled style="opacity:.7;background:#f1f4f7"></div>'+
      '</div>'+
      '<div style="font-size:11px;color:var(--text3);margin-bottom:12px">⚖️ Gross / Tare / Net weight & the weighment-slip photo are captured by the Billing team.</div>'+
      '<button class="port-btn" onclick="portStartTrip(\''+id+'\')">'+(isRe?'↻ Reallocate':'🚚 Start Trip')+'</button>'+
    '</div>';
  api('/api/port/lasttrips?vehicleNo='+encodeURIComponent(x.vehicleNo)).then(function(d){
    var el=document.getElementById('pdTrips'); if(!el)return;
    var trips=(d&&d.success)?d.trips:[];
    el.innerHTML= trips.length? trips.map(portTripCard).join('') : '<div class="port-empty" style="padding:6px 0">No previous trips on record yet.</div>';
  });
}
function portTripCard(t){
  var dt=PORTMETA[t.destType]?PORTMETA[t.destType].l:(t.destType||'');
  var w=t.weighment||{};
  var when=portTime(t.endedAt||t.allocatedAt);
  return '<div class="pd-trip"><b>'+escapeHtml(dt+(t.destName?(' · '+stripLocCodes(t.destName)):''))+'</b><br>'+
    'Bill Qty '+escapeHtml(w.netWeight||'—')+(when?(' · '+when):'')+'</div>';
}
function portDetailType(){
  var t=document.getElementById('pdType').value, inp=document.getElementById('pdName'), box=document.getElementById('pdNameRes');
  if(!t){ inp.disabled=true; inp.value=''; portTAData['pdNameRes']=[]; if(box){box.innerHTML='';box.style.display='none';} return; }
  portTAData['pdNameRes']=portDestNames(t);
  inp.disabled=false; inp.value=''; if(box){box.innerHTML='';box.style.display='none';} inp.focus();
}
function portDetailNet(){
  var g=parseFloat(document.getElementById('pdGross').value), ta=parseFloat(document.getElementById('pdTare').value), net=document.getElementById('pdNet');
  if(!net)return;
  if(!isNaN(g)&&!isNaN(ta)) net.value=Math.round((g-ta)*1000)/1000;
}
function portResizeImage(file, cb, onErr){
  var img=new Image(), url=URL.createObjectURL(file);
  img.onload=function(){
    var max=1280, w=img.width, h=img.height;
    if(w>h && w>max){ h=Math.round(h*max/w); w=max; } else if(h>=w && h>max){ w=Math.round(w*max/h); h=max; }
    var cv=document.createElement('canvas'); cv.width=w; cv.height=h;
    cv.getContext('2d').drawImage(img,0,0,w,h); URL.revokeObjectURL(url);
    try{ cb(cv.toDataURL('image/jpeg',0.6)); }catch(e){ toast('Could not process image','var(--red)'); if(onErr)onErr(); }
  };
  img.onerror=function(){ URL.revokeObjectURL(url); toast('Could not read image','var(--red)'); if(onErr)onErr(); };
  img.src=url;
}
/* Two ways to add a photo: take one with the camera, or pick from gallery / files. */
function portPhotoPickers(){
  return '<label class="pd-addphoto" title="Take a photo with the camera">📷<small>Camera</small><input type="file" accept="image/*" capture="environment" style="display:none" onchange="portDetailAddPhotos(this)"></label>'+
         '<label class="pd-addphoto" title="Upload a photo or a PDF from gallery or files">📁<small>Upload</small><input type="file" accept="image/*,application/pdf,.pdf" multiple style="display:none" onchange="portDetailAddPhotos(this)"></label>';
}
/* 20 Nov (owner): a PDF can be uploaded where a photo can (weighment slip, GRN). Its pages are turned into pictures in
   the browser (first PORT_PDF_PAGES pages), so everything that stores and shows slips stays as it is. The PDF reader
   (pdf.js) is fetched only when the first PDF is picked. */
var PORT_PDF_PAGES=5, PORT_PDF_LIB='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/', _portPdfLib=null;
function portIsPdf(f){ return !!f && (f.type==='application/pdf' || /\.pdf$/i.test(String(f.name||''))); }
function portPdfLib(){
  if(window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if(_portPdfLib) return _portPdfLib;
  _portPdfLib=new Promise(function(res,rej){
    var sc=document.createElement('script'); sc.src=PORT_PDF_LIB+'pdf.min.js';
    sc.onload=function(){ if(window.pdfjsLib){ try{ window.pdfjsLib.GlobalWorkerOptions.workerSrc=PORT_PDF_LIB+'pdf.worker.min.js'; }catch(e){} res(window.pdfjsLib); } else { _portPdfLib=null; rej(new Error('no reader')); } };
    sc.onerror=function(){ _portPdfLib=null; rej(new Error('no reader')); };
    document.head.appendChild(sc);
  });
  return _portPdfLib;
}
/* → the pages of a PDF as JPEG pictures (data URLs), at most PORT_PDF_PAGES; `more` = pages left out */
async function portPdfToImages(file){
  var lib=await portPdfLib();
  var doc=await lib.getDocument({ data:new Uint8Array(await file.arrayBuffer()) }).promise;
  var n=Math.min(doc.numPages, PORT_PDF_PAGES), out=[];
  for(var i=1;i<=n;i++){
    var page=await doc.getPage(i), v0=page.getViewport({scale:1});
    var vp=page.getViewport({ scale:Math.min(2.5, 1600/Math.max(v0.width, v0.height)) });
    var cv=document.createElement('canvas'); cv.width=Math.round(vp.width); cv.height=Math.round(vp.height);
    var ctx=cv.getContext('2d'); ctx.fillStyle='#fff'; ctx.fillRect(0,0,cv.width,cv.height);
    await page.render({ canvasContext:ctx, viewport:vp }).promise;
    out.push(cv.toDataURL('image/jpeg',0.72));
  }
  return { images:out, more:doc.numPages-n };
}
function portDetailAddPhotos(input){
  var files=Array.prototype.slice.call(input.files||[]); input.value='';
  if(!files.length)return;
  var send=function(dataUrl, okMsg, finish){
    api('/api/port/photo','POST',{data:dataUrl}).then(function(d){
      if(d&&d.success){ portDetailPhotos.push({id:d.id,data:dataUrl}); portRenderPhotos(); toast(okMsg); }
      else toast((d&&d.error)||'Upload failed','var(--red)');
      finish();
    }).catch(function(){ toast('Upload failed','var(--red)'); finish(); });
  };
  toast(files.some(portIsPdf)?'Reading the file(s)…':'Uploading photo(s)…');
  files.forEach(function(f){
    _portPhotoBusy++;
    var done=false; function finish(){ if(!done){ done=true; _portPhotoBusy=Math.max(0,_portPhotoBusy-1); } }
    if(portIsPdf(f)){
      portPdfToImages(f).then(function(r){
        if(!r.images.length){ toast('This PDF has no pages','var(--red)'); finish(); return; }
        var left=r.images.length;
        r.images.forEach(function(img,k){ _portPhotoBusy++; send(img, '✓ PDF page '+(k+1)+' added'+((r.more>0 && k===r.images.length-1)?(' — only the first '+PORT_PDF_PAGES+' pages are kept'):''), function(){ _portPhotoBusy=Math.max(0,_portPhotoBusy-1); if(--left===0) finish(); }); });
      }).catch(function(e){
        toast((e && e.message==='no reader') ? 'Could not load the PDF reader — check the internet and try again, or upload a photo of the slip' : 'Could not read this PDF (is it password-protected or damaged?) — upload a photo of the slip instead','var(--red)');
        finish();
      });
      return;
    }
    if(!/^image\//.test(String(f.type||'')) && !/\.(jpe?g|png|webp|gif|bmp|heic)$/i.test(String(f.name||''))){ toast('Only photos and PDF files can be uploaded','var(--red)'); finish(); return; }
    portResizeImage(f, function(dataUrl){ send(dataUrl, '✓ Photo added', finish); }, finish);
  });
}
function portRenderPhotos(){
  var wrap=document.getElementById('pdPhotos'); if(!wrap)return;
  wrap.innerHTML= portDetailPhotos.map(function(p,i){ return '<div class="pd-photo"><img src="'+p.data+'"><button class="x" onclick="portRemovePhoto('+i+')">✕</button></div>'; }).join('')+portPhotoPickers();
}
function portRemovePhoto(i){ portDetailPhotos.splice(i,1); portRenderPhotos(); }
async function portStartTrip(id){
  var t=document.getElementById('pdType').value, name=document.getElementById('pdName').value.trim();
  if(!t){ toast('Select destination type','var(--red)'); return; }
  if(!name){ toast(t==='ba'?'Select the BA':'Search and pick a destination name','var(--red)'); return; }
  var _wr=portRows.find(function(r){return r._id===id;})||{}; var wasRe=portIsAllocated(_wr);
  var prodEl=document.getElementById('pdProduct'), capEl=document.getElementById('pdCap');
  var product=prodEl?prodEl.value.trim():'', cap=capEl?capEl.value.trim():'';
  var d=await api('/api/port/allocate','POST',{id:id,destType:t,destName:name,productType:product,vehicleCapacity:cap});
  if(d&&d.success){ toast(t==='ba'?'✓ Allocated → BA':(wasRe?'↻ Reallocated':'✓ Allocated')); portAllocTab='reallocate'; portRefresh(); }
  else toast((d&&d.error)||'Failed','var(--red)');
}
/* ---- Trip End · GRN (dedicated role) ---- */
var portTripEndQuery='';
/* A vehicle is ready for Trip End only after it's billed for its onward customer trip — not while
   it is still awaiting billing, awaiting a BA customer assignment, or routed to a depo. */
// Listed in Trip End = onward (final) leg is billed. Depot vehicles appear here too even if IN/OUT is still pending.
function portTripEndListed(x){ return x.status==='allocated' && x.billStatus==='billed' && !x.awaitingCustomer && x.destinationType!=='depo'; }
// Ready to actually END = listed AND (no depot, or the depot IN+OUT are both done). A depot vehicle still inside/awaiting
// the depot is shown but blocked with a popup until it is marked IN and OUT.
function portTripEndReady(x){ return portTripEndListed(x) && ( !x.depoName || x.depoStage==='departed' ); }
function portTEDepoGate(id){
  var x=portRows.find(function(r){return r._id===id;})||{};
  var msg = (x.depoStage==='arrived')
    ? 'Vehicle <b>'+escapeHtml(x.vehicleNo||'')+'</b> is at depot <b>'+escapeHtml(x.depoName||'')+'</b> but has not been marked <b>OUT</b> yet.<br><br>Mark it <b>OUT</b> at the depot first — the trip can be ended only after the depot <b>IN and OUT</b> are both done.'
    : 'Vehicle <b>'+escapeHtml(x.vehicleNo||'')+'</b> is assigned to depot <b>'+escapeHtml(x.depoName||'')+'</b> and has not reached it yet.<br><br>Mark it <b>IN</b> and then <b>OUT</b> at the depot first — the trip can be ended only after the depot <b>IN and OUT</b> are both done.';
  portModal('⏳ Depot IN / OUT pending','<div style="font-size:13px;color:var(--text2);line-height:1.7">'+msg+'</div>');
}
function portRenderTripEnd(){
  var c=document.getElementById('portContent');
  var listed=portRows.filter(portTripEndListed);
  var ready=listed.filter(portTripEndReady).length;
  var waiting=listed.length-ready;
  c.innerHTML='<div class="port-h">Trip End · GRN</div><div class="port-hint">End a running trip — a GRN photo is required. A depot vehicle is shown here too, but can be ended only after it is marked IN and OUT at the depot.</div>'+
    '<div class="pm-chip" style="margin:0 0 12px"><div class="pm-stat"><b>'+ready+'</b>Ready to end</div>'+(waiting?('<div class="pm-stat"><b>'+waiting+'</b>Awaiting depot IN/OUT</div>'):'')+'</div>'+
    portSearchBar('teSearch','portTripEndFilter()',portTripEndQuery)+
    portShareBtn()+'<div id="teList"></div>';
  portTripEndRenderList();
}
function portTripEndFilter(){ var e=document.getElementById('teSearch'); portTripEndQuery=e?e.value:''; portTripEndRenderList(); }
var TE_COLS=10;
function portTripEndRenderList(){
  var q=portTripEndQuery.trim().toLowerCase();
  var rows=portRows.filter(function(x){return portTripEndListed(x) && (!q||String(x.vehicleNo||'').toLowerCase().indexOf(q)>=0);});
  rows=portSortNewest(rows); // entry sequence, newest on top
  var el=document.getElementById('teList'); if(!el)return;
  if(!rows.length){ el.innerHTML='<div class="port-card port-empty">'+(q?'No vehicle matches that search.':'No running trips to end.')+'</div>'; return; }
  var head='<tr><th class="wlt-frz">Vehicle</th><th>Product</th><th>Capacity</th><th>Port In Time</th><th>Destination</th><th>Transporter name</th><th>Customer</th><th>Bill Qty</th><th>Port</th><th>Action</th></tr>';
  el.innerHTML='<div class="wlt-wrap"><table class="wlt"><thead>'+head+'</thead><tbody>'+rows.map(portTripEndRowTable).join('')+'</tbody></table></div>';
}
function portTripEndRowTable(x){
  var id=x._id;
  var dt=x.destinationType?(PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:x.destinationType):'';
  var dest=x.destinationType?escapeHtml(dt+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):'')):'—';
  var frz='<td class="wlt-frz">'+portSelCheckbox(id)+'<span class="veh">'+escapeHtml(x.vehicleNo)+'</span>'+portTokenPill(x)+portTpChips(x)+portPortTag(x)+'</td>';
  var reTag = (x.reallocCount>0) ? ' <span class="wlt-badge">↻'+x.reallocCount+'</span>' : '';
  var ready = portTripEndReady(x);
  var depoBadge = (x.depoName && x.depoStage!=='departed')
    ? (x.depoStage==='arrived'
        ? ' <span class="wlt-badge pend" title="Mark the vehicle OUT of the depot before ending the trip">⏳ Depot OUT pending</span>'
        : ' <span class="wlt-badge pend" title="Mark the vehicle IN and OUT at the depot before ending the trip">⏳ Depot IN pending</span>')
    : '';
  var endBtn = ready
    ? '<button class="wlt-btn b-primary" onclick="portTEOpenForm(\''+id+'\')">✓ End Trip</button>'
    : '<button class="wlt-btn b-primary" onclick="portTEDepoGate(\''+id+'\')" title="Depot IN / OUT is pending">✓ End Trip</button>';
  var dataRow='<tr class="wlt-data">'+frz+
    '<td>'+escapeHtml(x.productType||'—')+'</td>'+
    '<td>'+escapeHtml(fmtCap(x.vehicleCapacity)||'—')+'</td>'+
    '<td>'+portTime(x.registeredAt||x.createdAt)+'</td>'+
    '<td>'+dest+reTag+depoBadge+'</td>'+
    '<td>'+(x.transporterName?escapeHtml(x.transporterName):'—')+'</td>'+
    '<td>'+(x.customerName?escapeHtml(x.customerName):'—')+'</td>'+
    '<td>'+(function(){ var q=portPrevBill(x); return (q&&q.net)?escapeHtml(q.net):'—'; })()+'</td>'+
    '<td>'+escapeHtml(x.port||'—')+'</td>'+
    '<td>'+endBtn+portCorrectBtn(id)+portReverseBtn(id)+'</td></tr>';
  var formRow='<tr class="wlt-formrow" id="teForm_'+id+'" style="display:none"><td colspan="'+TE_COLS+'"><div id="teFormBody_'+id+'"></div></td></tr>';
  return dataRow+formRow;
}
var _teOpenForm=null;
function portTECloseForm(){ if(_teOpenForm){ var r=document.getElementById('teForm_'+_teOpenForm); if(r)r.style.display='none'; var b=document.getElementById('teFormBody_'+_teOpenForm); if(b)b.innerHTML=''; _teOpenForm=null; } portDetailPhotos=[]; }
function portTEOpenForm(id){
  portTECloseForm();
  var x=portRows.find(function(r){return r._id===id;}); if(!x)return;
  var body=document.getElementById('teFormBody_'+id), row=document.getElementById('teForm_'+id);
  if(!body||!row)return;
  portDetailPhotos=[];
  var tePb=portPrevBill(x), teNet=(tePb&&tePb.net)?tePb.net:'';   // quantity = billed net weight, editable
  body.innerHTML='<div class="wlt-form">'+
    '<div style="font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:var(--primary);margin-bottom:10px">✓ End Trip · '+escapeHtml(x.vehicleNo)+'</div>'+
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px">'+
      '<div><label class="pa-inl-lbl">Actual IN date &amp; time ★</label><input class="port-input" type="datetime-local" id="teInMan" value="'+portNowLocalInput()+'"></div>'+
      '<div><label class="pa-inl-lbl">Actual OUT date &amp; time ★</label><input class="port-input" type="datetime-local" id="teOutMan" value="'+portNowLocalInput()+'"></div>'+
      '<div><label class="pa-inl-lbl">Quantity ★</label><input class="port-input" id="teQty" placeholder="e.g. 18 MT" autocomplete="off" value="'+escapeHtml(teNet)+'">'+(teNet?'<div style="font-size:11px;color:var(--text3);margin-top:4px;white-space:normal">auto-filled from the billed quantity'+(tePb&&tePb.invoice?(' · invoice '+escapeHtml(tePb.invoice)):'')+' — edit if the delivered quantity differs</div>':'')+'</div>'+
    '</div>'+
    '<label class="pa-inl-lbl" style="margin-top:12px">GRN photo ★ <span style="font-weight:400;text-transform:none;color:var(--text3)">(mandatory to end the trip)</span></label>'+
    '<div class="pd-photos" id="pdPhotos">'+portPhotoPickers()+'</div>'+
    '<div style="display:flex;gap:8px;margin-top:12px">'+
      '<button class="wlt-btn b-primary" onclick="portConfirmEndTrip(\''+id+'\')">✓ End Trip</button>'+
      '<button class="wlt-btn faded" style="cursor:pointer" onclick="portTECloseForm()">Cancel</button>'+
    '</div>'+
  '</div>';
  row.style.display=''; _teOpenForm=id;
}
function portOpenEndTrip(id){
  var x=portRows.find(function(r){return r._id===id;}); if(!x)return;
  portDetailPhotos=[];
  var dt=PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:(x.destinationType||'');
  var c=document.getElementById('portContent');
  c.innerHTML=
    '<button class="pd-back" onclick="portRenderTripEnd()">← Back to running trips</button>'+
    '<div class="pd-veh">'+escapeHtml(x.vehicleNo)+'</div>'+
    '<div class="port-hint">'+escapeHtml(dt+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):''))+' · '+escapeHtml(x.port||'')+'</div>'+
    '<div class="port-card">'+
      '<div class="pd-sec">Actual IN date &amp; time <span class="req">★</span></div>'+
      '<input class="port-input" type="datetime-local" id="teInMan" value="'+portNowLocalInput()+'" style="margin-bottom:14px">'+
      '<div class="pd-sec">Actual OUT date &amp; time <span class="req">★</span></div>'+
      '<input class="port-input" type="datetime-local" id="teOutMan" value="'+portNowLocalInput()+'" style="margin-bottom:14px">'+
      '<div class="pd-sec">Quantity <span class="req">★</span></div>'+
      '<input class="port-input" id="teQty" placeholder="e.g. 18 MT" autocomplete="off" style="margin-bottom:14px" value="'+escapeHtml((function(){ var q=portPrevBill(x); return (q&&q.net)?q.net:''; })())+'">'+
      '<div class="pd-sec">GRN photo <span class="req">★</span></div>'+
      '<div style="font-size:11px;color:var(--text3);margin-bottom:8px">A GRN photo is mandatory to end the trip.</div>'+
      '<div class="pd-photos" id="pdPhotos">'+portPhotoPickers()+'</div>'+
      '<button class="port-btn" onclick="portConfirmEndTrip(\''+id+'\')">✓ End Trip</button>'+
    '</div>';
}
var teEndData=null;
function portConfirmEndTrip(id){
  var inMan=pval('teInMan'), outMan=pval('teOutMan'), qty=pval('teQty');
  if(!inMan||!outMan){ toast('Enter both IN and OUT date & time','var(--red)'); return; }
  if(!qty){ toast('Enter the quantity','var(--red)'); return; }
  if(!portDetailPhotos.length){ toast('Upload the GRN photo to end the trip','var(--red)'); return; }
  teEndData={inMan:inMan, outMan:outMan, qty:qty};
  var veh=(portRows.find(function(r){return r._id===id;})||{}).vehicleNo||'';
  portModal('End Trip?','<div style="font-size:13px;color:var(--text2);line-height:1.7;margin-bottom:16px">This will <b>end the trip</b> for <b>'+escapeHtml(veh)+'</b> and mark it completed. This cannot be undone.</div><button class="port-btn" onclick="portDoEndTrip(\''+id+'\')">✓ End Trip</button>');
}
async function portDoEndTrip(id){
  var m=document.getElementById('portModal'); if(m)m.style.display='none';
  var ed=teEndData||{};
  var d=await api('/api/port/endtrip','POST',{id:id, grnPhotoIds:portDetailPhotos.map(function(p){return p.id;}), tripInManualAt:ed.inMan||'', tripOutManualAt:ed.outMan||'', tripQuantity:ed.qty||''});
  if(d&&d.success){ toast('✓ Trip ended'); portDetailPhotos=[]; teEndData=null; portRefresh(); }
  else toast((d&&d.error)||'Failed','var(--red)');
}

/* ---- User 3: Billing ---- */
var portBillTab='pending', portBillQuery='', portBillPort='';
function portSetBillTab(t){ portBillTab=t; portRenderBilling(); portQuietRefresh(); }
function portBillSetPort(pn){ portBillPort=(portBillPort===pn?'':pn); portRenderBilling(); }
function portBillPorts(){ var l=(portMasters.port&&portMasters.port.length)?portMasters.port.map(portName):['JSW','Dahej','Porbandar']; var seen={},out=[]; l.forEach(function(p){ if(p&&!seen[p]){seen[p]=1;out.push(p);} }); portRows.forEach(function(x){ var p=x.port||''; if(p&&!seen[p]){seen[p]=1;out.push(p);} }); return out; }
/* A vehicle is billed up to twice: a DEPO/dispatch bill and a CUSTOMER bill. Once billed at all, it stays on the Billed
   tab until the trip ends (status becomes 'completed'). */
function portHasAnyBill(x){ return x.billStatus==='billed' || !!(x.bill1&&x.bill1.at) || !!(x.bill2&&x.bill2.at); }
function portBillKindLabel(k){ return k==='customer'?'Customer bill':(k==='origin'?'Dispatch bill':'Depo bill'); }
function portBillCell(b){ if(!b||!b.at) return '<span style="color:var(--text3)">—</span>'; return '<span class="wlt-badge billed" title="'+escapeHtml(portBillKindLabel(b.kind))+(b.at?(' · '+portTime(b.at)):'')+(b.by?(' · '+b.by):'')+'">✓ '+escapeHtml(portBillKindLabel(b.kind))+'</span>'+(b.net?(' <b>'+escapeHtml(b.net)+'</b>'):'')+(b.invoice?('<div style="font-size:10.5px;color:var(--text3)">inv '+escapeHtml(b.invoice)+'</div>'):''); }
function portBillPortChips(){
  var scoped=portRows.filter(function(x){return x.status==='allocated' && (portHasAnyBill(x) || !x.awaitingCustomer);});
  function cnt(pn){ return scoped.filter(function(x){ return !pn || portKey(x.port)===portKey(pn); }).length; }
  var chips=[['','All']].concat(portBillPorts().map(function(p){return [p,p];}));
  return '<div class="port-tabs" style="flex-wrap:wrap;margin-bottom:8px">'+chips.map(function(c){ var on=(portKey(portBillPort)===portKey(c[0])); return '<div class="port-tab'+(on?' on':'')+'" onclick="portBillSetPort(\''+jsAttr(c[0])+'\')">'+escapeHtml(c[1])+' <span class="cnt">'+cnt(c[0])+'</span></div>'; }).join('')+'</div>';
}
function portBillSearch(){ var e=document.getElementById('pbSearch'); portBillQuery=e?e.value:''; portBillRenderList(); }
function portBillClearSearch(){ portBillQuery=''; var e=document.getElementById('pbSearch'); if(e){ e.value=''; } portBillRenderList(); }
/* ---- Bulk bill: bill many pending vehicles from an Excel carrying only Net Weight + Bill Number. LIVE only for the owner
   + logins granted "Can bulk-upload bills" (canBulkBill); FADED/disabled for other billing users. ---- */
function portMayBulkBill(){ return !!(currentUser && (currentUser.role==='admin' || currentUser.isSuperAdmin===true || currentUser.canBulkBill===true)); }
/* 4 Nov (C6): the Allocation-side bulk uploads (⬆ Bulk Allocation, ⬆ BA bulk, BA page ⬆ Bulk assign customers) are LIVE only for
   the owner + logins ticked "Can bulk-upload on Allocation / BA" (canBulkAlloc); FADED for everyone else (rule 7). */
function portMayBulkAlloc(){ return !!(currentUser && (currentUser.role==='admin' || currentUser.isSuperAdmin===true || currentUser.canBulkAlloc===true)); }
function portBulkAllocAttr(fn){ if(portMayBulkAlloc()) return ' onclick="'+fn+'()"'; return ' disabled title="Only a login the owner has granted \'Can bulk-upload on Allocation / BA\' can use this"'; }
function portBulkAllocFade(){ return portMayBulkAlloc()?'':'opacity:.4;cursor:not-allowed;'; }
function portBillPendingForBulk(){
  var q=portBillQuery.trim().toLowerCase();
  return portRows.filter(function(x){ return x.status==='allocated' && !x.awaitingCustomer && x.billStatus!=='billed' && (!portBillPort||portKey(x.port)===portKey(portBillPort)) && (!q||String(x.vehicleNo||'').toLowerCase().indexOf(q)>=0); });
}
function portBillBulkCtl(){
  var live=portMayBulkBill();
  var dis=live?'':' disabled';
  var fade=live?'':'opacity:.4;cursor:not-allowed;';
  var tip=live?'':' title="Only a login the owner has granted \'Can bulk-upload bills\' can use this"';
  return '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:2px 0 12px;padding:10px 12px;background:#eef6ff;border:1px solid #bcd9f5;border-radius:10px">'+
    '<span style="font-size:12px;font-weight:700;color:var(--text2)">🧾 Bulk bill — net weight + bill no.</span>'+
    '<button class="wlt-btn" style="background:#0a7d4f;color:#fff;'+fade+'"'+dis+tip+(live?' onclick="portBillBulkTemplate()"':'')+'>⬇ Bill template</button>'+
    '<button class="wlt-btn b-primary" style="'+fade+'"'+dis+tip+(live?' onclick="portBillBulkPick()"':'')+'>⬆ Upload bills</button>'+
    (live?('<span style="font-size:12px;font-weight:600;color:var(--text2)">Billing person</span>'+portBillPersonSelect('pbBulkPerson', _pbBulkPerson, ' onchange="_pbBulkPerson=this.value" style="margin:0;padding:6px 8px;font-size:12px;width:auto"')):'')+
    '<input type="file" id="pbBulkFile" accept=".xlsx,.xls" style="display:none" onchange="portBillBulkUpload(this)">'+
    (live?'<span style="font-size:11px;color:var(--text3)">downloads the To-Bill list; fill the yellow columns &amp; upload</span>':'<span style="font-size:11px;color:var(--text3)">(ask the owner to enable this)</span>')+
    '</div>';
}
async function portBillBulkTemplate(){
  if(!portMayBulkBill()){ toast('You do not have permission to bulk-upload bills','var(--red)'); return; }
  if(typeof ExcelJS==='undefined'){ toast('Excel engine still loading — try again in a moment','var(--amber)'); return; }
  var rows=portBillPendingForBulk();
  if(!rows.length){ toast('No vehicles pending billing to download'); return; }
  try{
    var wb=new ExcelJS.Workbook();
    var ws=wb.addWorksheet('Bulk Bill',{views:[{state:'frozen',ySplit:1,xSplit:1}]});
    var headers=['Vehicle No','Product','Capacity','Destination','BA','Customer','Port','➡ Net Weight','➡ Bill Number','_id'];
    ws.addRow(headers);
    rows.forEach(function(x){
      var dt=x.destinationType?(PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:x.destinationType):'';
      ws.addRow([ x.vehicleNo||'', x.productType||'', fmtCap(x.vehicleCapacity)||'', (dt+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):'')), (x.ba||''), (x.customerName||''), x.port||'', '', '', String(x._id) ]);
    });
    var thin={style:'thin',color:{argb:'FFBFBFBF'}}, border={top:thin,left:thin,bottom:thin,right:thin};
    var hdr=ws.getRow(1); hdr.height=26;
    hdr.eachCell({includeEmpty:true},function(cell,col){ cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:(col>=8&&col<=9)?'FFFFF200':'FFEDEDED'}}; cell.font={bold:true,size:11}; cell.alignment={horizontal:'center',vertical:'middle',wrapText:true}; cell.border=border; });
    for(var r=2;r<=ws.rowCount;r++){
      var row=ws.getRow(r);
      row.eachCell({includeEmpty:true},function(cell){ cell.border=border; if(!cell.alignment)cell.alignment={vertical:'middle'}; });
      for(var c=1;c<=7;c++){ row.getCell(c).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF7F7F7'}}; }
      for(var c2=8;c2<=9;c2++){ row.getCell(c2).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFFFFDE7'}}; }
    }
    [16,12,12,26,16,20,10,14,16,26].forEach(function(w,i){ ws.getColumn(i+1).width=w; });
    ws.getColumn(10).hidden=true;
    var buf=await wb.xlsx.writeBuffer();
    var blob=new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}), url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url; a.download='WHEELON_Bulk_Bill.xlsx'; document.body.appendChild(a); a.click();
    setTimeout(function(){ try{URL.revokeObjectURL(url);a.remove();}catch(e){} },1200);
    toast('✓ Template with '+rows.length+' vehicle(s) downloaded');
  }catch(e){ toast('Template export failed','var(--red)'); }
}
/* Parse an uploaded bulk-bill sheet (array-of-arrays) into {id, netWeight, customerInvoiceNo}. Pure — testable. */
function portBillBulkParse(aoa){
  if(!aoa||!aoa.length) return { error:'The sheet is empty', items:[] };
  var head=aoa[0].map(function(h){return String(h||'').trim().toLowerCase();});
  var idx=function(name){ return head.indexOf(name); };
  var iNet=idx('➡ net weight'), iInv=idx('➡ bill number'), iId=idx('_id'), iVeh=idx('vehicle no');
  if(iNet<0||iId<0) return { error:'This file is not a bulk-bill template', items:[] };
  var items=[], skipped=0;
  for(var r=1;r<aoa.length;r++){
    var row=aoa[r]; if(!row)continue;
    var id=String(row[iId]||'').trim();
    var net=String(row[iNet]||'').trim();
    var inv=(iInv>=0?String(row[iInv]||'').trim():'');
    if(!id) continue;
    if(!net){ skipped++; continue; }
    items.push({ id:id, netWeight:net, customerInvoiceNo:inv, vehicleNo:String(iVeh>=0?(row[iVeh]||''):'') });
  }
  return { items:items, skipped:skipped };
}
function portBillBulkPick(){ var el=document.getElementById('pbBulkFile'); if(el)el.click(); }
async function portBillBulkUpload(input){
  var f=(input.files||[])[0]; input.value='';
  if(!f)return;
  if(!portMayBulkBill()){ toast('You do not have permission to bulk-upload bills','var(--red)'); return; }
  if(typeof XLSX==='undefined'){ toast('Excel engine still loading — try again','var(--amber)'); return; }
  var bulkPerson=pval('pbBulkPerson'); if(!bulkPerson){ toast('Select the billing person (next to Upload bills) first','var(--red)'); return; }
  toast('Reading Excel…');
  try{
    var buf=await f.arrayBuffer();
    var wb=XLSX.read(buf,{type:'array'});
    var ws=wb.Sheets[wb.SheetNames[0]];
    var aoa=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});
    var parsed=portBillBulkParse(aoa);
    if(parsed.error){ toast(parsed.error,'var(--red)'); return; }
    var items=parsed.items;
    if(!items.length){ toast('No rows with a net weight found in the file','var(--amber)'); return; }
    toast('Billing '+items.length+' vehicle(s)…');
    var d=await api('/api/port/bill-bulk','POST',{billPerson:bulkPerson,items:items});
    if(d&&d.success){
      toast('✓ Billed '+d.done+' vehicle(s)'+(d.failed&&d.failed.length?(' · '+d.failed.length+' skipped'):''));
      _pbBulkPerson='';   // the next sheet needs its own pick: no name stays selected
      if(d.failed&&d.failed.length){ portModal('Bulk bill — '+d.failed.length+' not done', '<div style="font-size:12.5px;line-height:1.8">'+d.failed.map(function(x){return '• <b>'+escapeHtml(x.vehicleNo||'?')+'</b> — '+escapeHtml(x.error||'failed');}).join('<br>')+'</div>'); }
      portRefresh();
    } else toast((d&&d.error)||'Bulk bill failed','var(--red)');
  }catch(e){ toast('Could not read the Excel file','var(--red)'); }
}
function portRenderBilling(){
  var c=document.getElementById('portContent');
  var inPort=function(x){ return !portBillPort||portKey(x.port)===portKey(portBillPort); };
  // To Bill = the current leg still needs a bill. Billed = the current leg is billed. A vehicle is always in exactly ONE
  // of the two (never both, never wiped): it sits in Billed after a bill, moves to To Bill when re-allocated for the next
  // bill, and returns to Billed once that bill is posted — all the way until Trip End.
  var pend=portRows.filter(function(x){return x.status==='allocated' && !x.awaitingCustomer && x.billStatus!=='billed' && inPort(x);});
  var bill=portRows.filter(function(x){return x.status==='allocated' && x.billStatus==='billed' && inPort(x);});
  var tab=portBillTab||'pending';
  var html='<div class="port-h">Billing</div><div class="port-hint">Each vehicle is billed up to twice — <b>Depo bill</b> then <b>Customer bill</b>. A billed vehicle stays on the Billed tab until its trip ends.</div>'+
    portBillBulkCtl()+
    portBillPortChips()+
    '<div class="port-tabs"><div class="port-tab '+(tab==='pending'?'on':'')+'" onclick="portSetBillTab(\'pending\')">To Bill <span class="cnt">'+pend.length+'</span></div><div class="port-tab '+(tab==='billed'?'on':'')+'" onclick="portSetBillTab(\'billed\')">Billed <span class="cnt">'+bill.length+'</span></div></div>'+
    portSearchBar('pbSearch','portBillSearch()',portBillQuery)+
    portShareBtn()+'<div id="pbList"></div>';
  c.innerHTML=html;
  portBillRenderList();
}
var PB_COLS=16;   // 19 Nov: + GST Type
function portBillRenderList(){
  var tab=portBillTab||'pending';
  var list=(tab==='billed')
    ? portRows.filter(function(x){return x.status==='allocated' && x.billStatus==='billed';})
    : portRows.filter(function(x){return x.status==='allocated' && !x.awaitingCustomer && x.billStatus!=='billed';});
  if(portBillPort) list=list.filter(function(x){ return portKey(x.port)===portKey(portBillPort); });
  var q=portBillQuery.trim().toLowerCase();
  if(q) list=list.filter(function(x){return String(x.vehicleNo||'').toLowerCase().indexOf(q)>=0;});
  list=portSortNewest(list); // entry sequence, newest on top
  var el=document.getElementById('pbList'); if(!el)return;
  if(!list.length){ el.innerHTML='<div class="port-card port-empty">'+(q?('No vehicle matches “'+escapeHtml(portBillQuery.trim())+'”. <button class="btn" style="margin-left:8px;font-size:12px;padding:5px 11px" onclick="portBillClearSearch()">✕ Clear search &amp; show all</button>'):(tab==='billed'?'Nothing billed yet.':'Nothing to bill right now.'))+'</div>'; return; }
  var head='<tr><th class="wlt-frz">Vehicle</th><th>Product</th><th>Capacity</th><th>Load</th><th>Port In Time</th><th>Destination</th><th>BA</th><th>Customer</th><th>GST Type</th><th>Rate</th><th>Bill 1 · Depo</th><th>Bill 2 · Customer</th><th>Invoice</th><th>Billing person</th><th>Bill Status</th><th>Action</th></tr>';
  el.innerHTML='<div class="wlt-wrap"><table class="wlt"><thead>'+head+'</thead><tbody>'+list.map(function(x){return portBillRowTable(x,tab);}).join('')+'</tbody></table></div>';
}
/* ---- Manager correction: one "Correct entry" form reachable from every stage. Shown only to a login the owner granted
   "Can correct entries" (canPortEdit), plus admin / supervisor. Sends ONLY the fields the manager actually changed. ---- */
function portMayCorrect(){ return !!(currentUser && (currentUser.role==='admin' || currentUser.isSuperAdmin===true || currentUser.canPortEdit===true)); }
/* Managers SEE the Edit button; it is LIVE only for the owner + logins the owner granted "Can correct entries", and
   FADED (disabled) for other managers — so they know the feature exists but can't use it until the owner enables them. */
function portSeesCorrect(){ return !!(portMayCorrect() || (currentUser && (currentUser.role==='portsuper' || currentUser.role==='portmulti'))); }
function portCorrectBtn(id){
  if(!portSeesCorrect()) return '';
  if(portMayCorrect()) return '<button class="wlt-btn" style="background:#6d28d9;color:#fff;margin-left:6px" onclick="portCorrectOpen(\''+id+'\')" title="Correct any detail of this entry (manager)">✎ Edit</button>';
  return '<button class="wlt-btn" style="background:#6d28d9;color:#fff;margin-left:6px;opacity:.4;cursor:not-allowed" disabled title="Only a login the owner has granted \'Can correct entries\' can edit — ask the owner to enable it for you">✎ Edit</button>';
}
var PORT_CORRECT_FIELDS=['vehicleNo','port','productType','vehicleCapacity','loadState','transporterName','driverPhone','remarks','entryManualAt','gateInManualAt','loadingInManualAt','destinationType','destinationName','ba','customerName','billingType','gstType','paymentStatus','clientNumber','baRemark','billingQty','billingRemark','depoInManualAt','depoOutManualAt','tripInManualAt','tripOutManualAt','tripQuantity'];
function portCorrectOpen(id){
  if(!portMayCorrect()){ toast('You do not have permission to correct entries','var(--red)'); return; }
  var x=portRows.find(function(r){return r._id===id;}); if(!x){ toast('Vehicle not found','var(--red)'); return; }
  var pb=portPrevBill(x)||{};
  var m=document.getElementById('portEditModal');
  if(!m){ m=document.createElement('div'); m.id='portEditModal'; m.style.cssText='position:fixed;inset:0;background:rgba(12,43,51,.55);display:none;align-items:flex-start;justify-content:center;z-index:650;padding:18px;overflow:auto'; m.addEventListener('click',function(e){if(e.target===m)m.style.display='none';}); document.body.appendChild(m); }
  function esc(v){ return escapeHtml(v==null?'':String(v)); }
  function inp(key,label,val,type,extra){ return '<div><label class="pa-inl-lbl">'+label+'</label><input id="ce_'+key+'" class="port-input" type="'+(type||'text')+'" value="'+esc(val)+'" autocomplete="off" '+(extra||'')+'></div>'; }
  function selx(key,label,val,opts){ var items=opts.slice(); var has=items.some(function(p){var v=(typeof p==='object')?p.v:p; return portKey(v)===portKey(val);}); if(val&&!has) items.unshift(val); var o='<option value=""'+(!val?' selected':'')+'>—</option>'+items.map(function(p){var v=(typeof p==='object')?p.v:p; var l=(typeof p==='object')?p.l:p; return '<option value="'+esc(v)+'"'+(portKey(v)===portKey(val)?' selected':'')+'>'+esc(l)+'</option>';}).join(''); return '<div><label class="pa-inl-lbl">'+label+'</label><select id="ce_'+key+'" class="port-input">'+o+'</select></div>'; }
  var ports=(portMasters.port&&portMasters.port.length)?portMasters.port.map(portName):['Dahej','JSW','Porbandar'];
  var destOpts=Object.keys(PORTMETA).map(function(k){return {v:k,l:(PORTMETA[k]?PORTMETA[k].l:k)};});
  var grid='style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px"';
  var sec=function(t){ return '<div style="font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:var(--primary);margin:14px 0 6px">'+t+'</div>'; };
  var html='<div style="background:var(--white);border-radius:16px;max-width:680px;width:100%;padding:20px;box-shadow:var(--shadow-md);max-height:88vh;overflow:auto">'+
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><div style="font-family:\'Poppins\',sans-serif;font-weight:700">🛠️ Correct entry · '+esc(x.vehicleNo)+'</div><button class="btn" onclick="document.getElementById(\'portEditModal\').style.display=\'none\'">✕</button></div>'+
    '<div style="font-size:12px;color:var(--text2);background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:8px 11px;margin-bottom:4px;line-height:1.5">Fix any wrong detail, then Save. Only the fields you change are updated, and every correction is recorded in the vehicle’s history.</div>'+
    sec('Vehicle & gate entry')+
    '<div '+grid+'>'+
      inp('vehicleNo','Vehicle number',x.vehicleNo)+
      selx('port','Port',x.port||'',ports)+
      selx('productType','Product',x.productType||'',PORT_PRODUCTS)+
      selx('vehicleCapacity','Capacity',x.vehicleCapacity||'',PORT_CAPS)+
      selx('loadState','Load state',x.loadState||'',[{v:'empty',l:'Empty'},{v:'filled',l:'Loaded'}])+
      inp('transporterName','Transporter',x.transporterName)+
      inp('driverPhone','Driver contact',x.driverPhone,'tel','maxlength="10" inputmode="numeric" oninput="phoneInput(this)"')+
      inp('remarks','Remarks',x.remarks)+
      inp('entryManualAt','Gate entry time',x.entryManualAt,'datetime-local')+
      inp('gateInManualAt','Pre-Gate IN time',x.gateInManualAt,'datetime-local')+
      inp('loadingInManualAt','Loading IN time',x.loadingInManualAt,'datetime-local')+
    '</div>'+
    sec('Destination & customer')+
    '<div '+grid+'>'+
      selx('destinationType','Destination type',x.destinationType||'',destOpts)+
      inp('destinationName','Destination name',x.destinationName)+
      inp('ba','BA',x.ba)+
      inp('customerName','Customer',x.customerName)+
      selx('billingType','Billing type',x.billingType||'',['FOR','EX'])+
      selx('gstType','GST',x.gstType||'',['IGST','GST'])+
      inp('paymentStatus','Payment status',x.paymentStatus)+
      inp('clientNumber','Client number',x.clientNumber,'tel','maxlength="10" inputmode="numeric" oninput="phoneInput(this)"')+
      inp('baRemark','BA remark',x.baRemark)+
      inp('billingQty','BA billing qty',x.billingQty)+
    '</div>'+
    sec('Billing & trip')+
    '<div '+grid+'>'+
      inp('billNet','Bill quantity (net)',pb.net||'')+
      inp('billInvoice','Invoice no',pb.invoice||x.customerInvoiceNo||'')+
      inp('billingRemark','Billing remark',x.billingRemark)+
      inp('depoInManualAt','Depot IN time',x.depoInManualAt,'datetime-local')+
      inp('depoOutManualAt','Depot OUT time',x.depoOutManualAt,'datetime-local')+
      inp('tripInManualAt','Trip IN time',x.tripInManualAt,'datetime-local')+
      inp('tripOutManualAt','Trip OUT time',x.tripOutManualAt,'datetime-local')+
      inp('tripQuantity','Trip quantity',x.tripQuantity)+
    '</div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">'+
      '<button class="btn btn-primary" onclick="portCorrectSave(\''+id+'\')">💾 Save corrections</button>'+
      '<button class="btn" onclick="document.getElementById(\'portEditModal\').style.display=\'none\'">Cancel</button>'+
    '</div>'+
  '</div>';
  m.innerHTML=html; m.style.display='flex';
}
async function portCorrectSave(id){
  var x=portRows.find(function(r){return r._id===id;}); if(!x){ toast('Vehicle not found','var(--red)'); return; }
  var pb=portPrevBill(x)||{};
  var body={id:id};
  PORT_CORRECT_FIELDS.forEach(function(k){ var el=document.getElementById('ce_'+k); if(!el)return; var v=String(el.value||'').trim(); var orig=String(x[k]==null?'':x[k]).trim(); if(v!==orig) body[k]=v; });
  var bn=document.getElementById('ce_billNet'); if(bn){ var v=String(bn.value||'').trim(); if(v!==String(pb.net||'').trim()) body.billNet=v; }
  var bi=document.getElementById('ce_billInvoice'); if(bi){ var v2=String(bi.value||'').trim(); var oi=String(pb.invoice||x.customerInvoiceNo||'').trim(); if(v2!==oi) body.billInvoice=v2; }
  var keys=Object.keys(body).filter(function(k){return k!=='id';});
  if(!keys.length){ toast('No changes to save','var(--amber)'); return; }
  if(body.driverPhone!==undefined && body.driverPhone && !isValidPhone(body.driverPhone)){ toast('Driver contact must be a 10-digit number','var(--red)'); return; }
  var d=await api('/api/port/vehicle/edit','POST',body);
  if(d&&d.success){ var n=(d.changed&&d.changed.length)||keys.length; toast('✓ Entry corrected · '+n+' field'+(n===1?'':'s')+' updated'); var mm=document.getElementById('portEditModal'); if(mm)mm.style.display='none'; portRefresh(); }
  else toast((d&&d.error)||'Could not save the correction','var(--red)');
}
/* ---- Reverse one stage: steps a vehicle back by one stage (undo a wrong Pre-Gate IN / Loading / Allocation / Billing /
   Depot IN-OUT / Trip End). Same access as the correction tool: LIVE for the owner + granted logins, FADED for other
   managers. Asks for confirmation; the server undoes the latest step and reports what it did. ---- */
function portReverseBtn(id){
  if(!PORT_ROW_REVERSE_ON) return '';   // 3 Nov (C2): replaced by 🛠 Manage vehicle
  if(!portSeesCorrect()) return '';
  if(portMayCorrect()) return '<button class="wlt-btn" style="background:#b45309;color:#fff;margin-left:6px" onclick="portReverseConfirm(\''+id+'\')" title="Reverse this vehicle back one stage">↩ Reverse</button>';
  return '<button class="wlt-btn" style="background:#b45309;color:#fff;margin-left:6px;opacity:.4;cursor:not-allowed" disabled title="Only a login the owner has granted \'Can correct entries\' can reverse a stage">↩ Reverse</button>';
}
function portReverseConfirm(id){
  if(!portMayCorrect()){ toast('You do not have permission to reverse a stage','var(--red)'); return; }
  var x=portRows.find(function(r){return r._id===id;})||{};
  portModal('↩ Reverse one stage','<div style="font-size:13px;color:var(--text2);line-height:1.7">This moves <b>'+escapeHtml(x.vehicleNo||'this vehicle')+'</b> <b>back one stage</b> (undoes its most recent step — e.g. a wrong Pre-Gate IN goes back to Gate). The data from that step is cleared. This is recorded in the vehicle’s history.<br><br>Do it one step at a time until the vehicle is where you want it.</div><div style="display:flex;gap:8px;margin-top:16px"><button class="btn" style="background:#b45309;color:#fff" onclick="portDoReverse(\''+id+'\')">↩ Reverse one stage</button><button class="btn" onclick="document.getElementById(\'portModal\').style.display=\'none\'">Cancel</button></div>');
}
async function portDoReverse(id){
  var m=document.getElementById('portModal'); if(m)m.style.display='none';
  var d=await api('/api/port/reverse','POST',{id:id});
  if(d&&d.success){ toast('✓ '+(d.label||'Reversed one stage')); portRefresh(); }
  else toast((d&&d.error)||'Could not reverse','var(--red)');
}
function portMayEditBilling(){ return !!(currentUser && (currentUser.role==='admin' || currentUser.isSuperAdmin===true || currentUser.canEditBilling===true)); }
function portBillRowTable(x,tab){
  var id=x._id;
  var billed=x.billStatus==='billed';
  var rer=x.rerouted&&!billed;
  var dt=x.destinationType?(PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:x.destinationType):'';
  var destMain=x.destinationType?escapeHtml(dt+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):'')):'—';
  var w=x.weighment||{};
  var frz='<td class="wlt-frz">'+portSelCheckbox(id)+'<span class="veh">'+escapeHtml(x.vehicleNo)+'</span>'+portTokenPill(x)+portTpChips(x)+portPortTag(x)+'</td>';
  var load=portLoadBadge(x);
  var rebillTag = x.rebillRequested ? ' <span class="wlt-badge" style="background:#ede7ff;color:#5b3ec7;border-color:#d6c9ff">↺ rebill</span>' : '';
  var statusBadge = (billed?'<span class="wlt-badge billed">Billed</span>':(rer?'<span class="wlt-badge pend">Rerouted · pending</span>':'<span class="wlt-badge pend">Pending</span>'))+rebillTag;
  var action = billed
    ? '<button class="wlt-btn faded" disabled>Billed ✓</button>'+(portMayEditBilling()?('<button class="wlt-btn" style="background:#0a7d4f;color:#fff;margin-left:6px" onclick="portBillOpenEdit(\''+id+'\')" title="Correct the bill quantity, invoice no or remark">✏️ Edit</button>'):'')+'<button class="wlt-btn" style="background:#64748b;color:#fff;margin-left:6px" onclick="portShowHistory(\''+id+'\')">History</button>'
    : '<button class="wlt-btn b-primary" onclick="portBillOpenForm(\''+id+'\')">⚖️ Bill</button>';
  var dataRow='<tr class="wlt-data">'+frz+
    '<td>'+escapeHtml(x.productType||'—')+'</td>'+
    '<td>'+escapeHtml(fmtCap(x.vehicleCapacity)||'—')+'</td>'+
    '<td>'+load+'</td>'+
    '<td>'+portTime(x.registeredAt||x.createdAt)+'</td>'+
    '<td>'+destMain+'</td>'+
    '<td>'+(x.ba?escapeHtml(x.ba):'—')+'</td>'+
    '<td>'+(x.customerName?escapeHtml(x.customerName):'—')+'</td>'+
    '<td style="white-space:nowrap">'+(x.gstType?('<b class="pb-gst">'+escapeHtml(x.gstType)+'</b>'):'—')+'</td>'+   // 19 Nov (owner): the GST type the BA chose with the customer
    '<td style="white-space:nowrap">'+portRateCell(x)+'</td>'+
    '<td style="white-space:nowrap">'+portBillCell(x.bill1)+'</td>'+
    '<td style="white-space:nowrap">'+portBillCell(x.bill2)+'</td>'+
    '<td>'+(x.customerInvoiceNo?escapeHtml(x.customerInvoiceNo):'—')+'</td>'+
    '<td>'+portBillPersonCell(x)+'</td>'+
    '<td>'+statusBadge+'</td>'+
    '<td>'+action+portCorrectBtn(id)+portReverseBtn(id)+'</td></tr>';
  var formRow='<tr class="wlt-formrow" id="pbForm_'+id+'" style="display:none"><td colspan="'+PB_COLS+'"><div id="pbFormBody_'+id+'"></div></td></tr>';
  return dataRow+formRow;
}
var _billOpenForm=null;
function portBillCloseForm(){ if(_billOpenForm){ var r=document.getElementById('pbForm_'+_billOpenForm); if(r)r.style.display='none'; var b=document.getElementById('pbFormBody_'+_billOpenForm); if(b)b.innerHTML=''; _billOpenForm=null; } portDetailPhotos=[]; }
/* The vehicle's previous bill, for auto-fetch: the live weighment when it is still on the record (rebilling after the
   Billing Manager re-opened it), otherwise the last "billed" event in its history (billing again after a reallocation —
   allocation clears the live weighment). Returns null when the vehicle was never billed. */
function portPrevBill(x){
  if(!x) return null;
  var w=x.weighment||{}, has=function(v){ return v!==undefined && v!==null && String(v).trim()!==''; };
  var h=Array.isArray(x.history)?x.history:[], lastBilled=-1, lastApproved=-1, ev=null;
  for(var i=0;i<h.length;i++){ if(h[i]&&h[i].ev==='billed'){ lastBilled=i; ev=h[i]; } if(h[i]&&h[i].ev==='rebill-approved') lastApproved=i; }
  var live=has(w.netWeight)||has(w.grossWeight)||has(w.tareWeight);
  if(!live && !ev) return null;
  var src=live?w:((ev&&ev.weighment)||{});
  return { gross:String(src.grossWeight||''), tare:String(src.tareWeight||''), net:String(src.netWeight||''),
           invoice:String((live?(x.customerInvoiceNo||''):((ev&&ev.invoice)||x.customerInvoiceNo||''))||''),
           photoIds:Array.isArray(src.photoIds)?src.photoIds.slice():[],
           at:(live?(x.billedAt||(ev&&ev.at)):(ev&&ev.at))||null, by:(live?(x.billedByName||(ev&&ev.by)):(ev&&ev.by))||'',
           billingQty:String(x.billingQty||'').trim(),
           standing:!!(live || (x.bill1&&x.bill1.at) || (x.bill2&&x.bill2.at)),   // a bill of this load still stands (false after its bill was reversed)
           rebill:(lastApproved>lastBilled), reason:(lastApproved>lastBilled)?String(x.rebillReason||''):'' };
}
function portPrevBillLine(pb){ if(!pb) return ''; return 'Bill Qty '+escapeHtml(pb.net||'—')+((pb.billingQty&&pb.billingQty!==pb.net)?(' · BA Qty '+escapeHtml(pb.billingQty)):'')+(pb.gross?(' · Gross '+escapeHtml(pb.gross)):'')+(pb.tare?(' · Tare '+escapeHtml(pb.tare)):'')+(pb.invoice?(' · Invoice '+escapeHtml(pb.invoice)):'')+(pb.at?(' · billed '+portTime(pb.at)):'')+(pb.by?(' by '+escapeHtml(pb.by)):''); }
function portBillOpenForm(id){
  portBillCloseForm();
  var x=portRows.find(function(r){return r._id===id;}); if(!x)return;
  // picked on another screen: say who is billing it before this screen starts on the same vehicle
  var oc=portBillClaim(x);
  if(oc && !portBillClaimMine(oc) && !portBillTook(x)){ if(!confirm(oc.person+' is billing this vehicle.\n\nBill it yourself instead?')) return; portBillTakeSet(x); }
  var body=document.getElementById('pbFormBody_'+id), row=document.getElementById('pbForm_'+id);
  if(!body||!row)return;
  portDetailPhotos=[];
  // Auto-fetch: a vehicle that was billed before (rebilling, or billing again after a reallocation) opens with its
  // previous weighment + invoice filled in — the biller checks and corrects instead of typing everything again.
  var pb=portPrevBill(x);
  // 2nd (customer) billing: the quantity is the SAME physical load as the 1st bill, so the weight fields are frozen and
  // carried over. A manager-approved re-bill (a correction) keeps them editable.
  // 19 Nov (owner): after a bill is REVERSED (Manage vehicle) no bill stands any more — the old figures are only a
  // suggestion and the quantity can be changed. (It stayed locked: the reversed bill was still read from the history.)
  var freezeQty = !!(pb && pb.net && !pb.rebill && pb.standing);
  var dis = freezeQty ? ' disabled style="opacity:.7;background:#f1f4f7"' : '';
  var note=pb?('<div style="font-size:12px;color:#8a5a00;background:#fff6e0;border:1px solid #f3d38a;border-radius:8px;padding:7px 10px;margin-bottom:10px;white-space:normal;line-height:1.5">'+(pb.rebill?'↺ <b>Rebilling</b>'+(pb.reason?(' — reason: '+escapeHtml(pb.reason)):''):(pb.standing?'↺ <b>Billed before</b>':'↺ <b>Bill reversed — bill again</b>'))+'<br>Auto-filled from the previous bill: '+portPrevBillLine(pb)+'. '+((pb.rebill||!freezeQty)?'Check and correct before confirming.':'Quantity is locked from the 1st bill (same load) — just enter the new invoice number.')+'</div>'):'';
  body.innerHTML='<div class="wlt-form">'+
    '<div style="font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:var(--primary);margin-bottom:10px">⚖️ Weighment · '+escapeHtml(x.vehicleNo)+'</div>'+note+
    (function(){   // what the biller needs while punching the bill: the automatic rate (port · product · FOR / EX) and the GST type the BA chose
      var lines=[], rv=portRateVal(x), cust=String(x.customerName||'').trim();
      if(rv && cust) lines.push('💲 Rate (automatic): <b>'+(rv.rate==null?'not set in the rate master':escapeHtml(portRateFmt(rv.rate)))+'</b> — '+escapeHtml(portRateWhat(x,rv)));
      if(x.gstType) lines.push('🧾 GST type: <b id="pbGstType">'+escapeHtml(x.gstType)+'</b>');
      return lines.length?('<div id="pbInfo" style="font-size:12px;color:#0b4a6f;background:#eaf5fd;border:1px solid #bcd9f5;border-radius:8px;padding:7px 10px;margin-bottom:10px;line-height:1.7">'+lines.join('<br>')+'</div>'):''; })()+
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px">'+
      '<div><label class="pa-inl-lbl">Billing person ★</label>'+portBillPersonSelect('pbPerson', (function(){ var c=portBillClaim(x); return (c && portBillClaimMine(c))?c.person:''; })(), ' onchange="portBillClaimSet(\''+id+'\',this.value,true)"')+'</div>'+
      '<div><label class="pa-inl-lbl">Gross Weight (optional)</label><input id="pbGross" class="port-input" type="number" inputmode="decimal" placeholder="kg" value="'+escapeHtml(pb?pb.gross:'')+'"'+dis+'></div>'+
      '<div><label class="pa-inl-lbl">Tare Weight (optional)</label><input id="pbTare" class="port-input" type="number" inputmode="decimal" placeholder="kg" value="'+escapeHtml(pb?pb.tare:'')+'"'+dis+'></div>'+
      '<div><label class="pa-inl-lbl">Bill Quantity ★'+(freezeQty?' <span style="font-weight:400;text-transform:none;color:var(--text3)">(fixed from 1st bill)</span>':'')+'</label><input id="pbNet" class="port-input" type="number" inputmode="decimal" placeholder="Enter bill quantity" value="'+escapeHtml(pb?pb.net:'')+'"'+dis+'></div>'+
      '<div><label class="pa-inl-lbl">Customer Invoice No</label><input id="pbInvoice" class="port-input" placeholder="'+(pb&&!pb.rebill&&pb.invoice?('New invoice — previous was '+escapeHtml(pb.invoice)):'Invoice number (optional)')+'" value="'+escapeHtml((pb&&pb.rebill)?pb.invoice:'')+'"></div>'+
    '</div>'+
    '<label class="pa-inl-lbl" style="margin-top:12px">Remark <span style="font-weight:400;text-transform:none;color:var(--text3)">— visible to the Allocation team</span></label>'+
    '<input id="pbRemark" class="port-input" placeholder="Optional note the allocation person will see against this vehicle…" autocomplete="off" value="'+escapeHtml(x.billingRemark||'')+'">'+
    '<label class="pa-inl-lbl" style="margin-top:12px">Weighment slip — photo(s) or PDF (optional)'+(pb&&pb.photoIds.length?' <span style="font-weight:400;text-transform:none;color:var(--text3)">— previous slip(s) kept; remove or add as needed</span>':'')+'</label>'+
    '<div class="pd-photos" id="pdPhotos">'+portPhotoPickers()+'</div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">'+
      '<button class="wlt-btn b-primary" onclick="portConfirmBill(\''+id+'\',false)">✓ Confirm Bill</button>'+

      '<button class="wlt-btn faded" style="cursor:pointer" onclick="portBillCloseForm()">Cancel</button>'+
    '</div>'+
  '</div>';
  row.style.display=''; _billOpenForm=id;
  if(pb && pb.photoIds.length) portPrefillPhotos(pb.photoIds, id);
}
/* Load previous slip photos into the open form's photo strip (skips silently if the form was closed meanwhile). */
function portPrefillPhotos(ids, formId){
  ids.forEach(function(pid){
    api('/api/port/photo?id='+encodeURIComponent(pid)).then(function(d){
      if(!(d&&d.success&&d.data)) return;
      if(_billOpenForm!==formId) return;
      if(portDetailPhotos.some(function(p){return p.id===pid;})) return;
      portDetailPhotos.push({id:pid,data:d.data}); portRenderPhotos();
    }).catch(function(){});
  });
}
/* ---- BA · assign a reallocated vehicle to a customer (its own login/page) ---- */
var portBATab='pending';
function portSetBATab(t){ portBATab=t; portRenderBA(); portQuietRefresh(); }
var portBaName='';   // bifurcation filter (manager BA view): '' = all BAs
function portBaSetName(nm){ portBaName=(portKey(portBaName)===portKey(nm)?'':nm); portRenderBA(); }
function portBAIsMgr(){ return !(currentUser && currentUser.role==='portba'); }
/* A real BA (has a BA name) sees only their own vehicles; a manager/supervisor/admin (BA page, no BA name) sees all BA data. */
function portBAScoped(){ var mine=String(portScopeBA()||'').trim().toLowerCase(); if(mine) return portRows.filter(function(x){ return String(x.ba||'').trim().toLowerCase()===mine; }); if(currentUser&&currentUser.role==='portba') return []; return portRows; }
var BA_COLS=16;
var portBAQuery='';
function portBASearch(){ var e=document.getElementById('baSearch'); portBAQuery=e?e.value:''; portBARenderList(); }
/* 3 Dec (owner): a vehicle whose destination was corrected from a BA to a plant / pump / third party / stock point is
   not a BA vehicle any more, even if an older record still carries the BA's name — it must not show on the BA page. */
function portBARouted(x){ return !(x && ['plant','pump','thirdparty','stockpoint'].indexOf(String(x.destinationType||''))>=0); }
function portBALists(){ var scoped=portBAScoped().filter(portBARouted); return { pend: scoped.filter(function(x){ return x.awaitingCustomer; }), done: scoped.filter(function(x){ return !x.awaitingCustomer && x.customerName && (x.status==='allocated'||x.status==='completed'); }) }; }   // a vehicle back at a depo waits for its next reallocation — not an "assigned" one
/* Manager BA view: filter a list to the selected BA-name chip ('' = all BAs). */
function portBAByName(list){ return portBaName?list.filter(function(x){return portKey(x.ba)===portKey(portBaName);}):list; }
/* Chips show ONLY the canonical BA names (Dharmesh / Jalpesh / Tulsi / Ravi / Cpil). We deliberately do NOT add stray
   ba values found on records — a mistyped or wrong ba (e.g. "DHRMESH", "PLANT") must not create its own chip; those
   vehicles still appear under "All". Case/space variants of a real name are matched to its chip via portKey. */
function portBAChipVals(){ return PORT_BAS.slice(); }
/* Trip End (BA's own): the BA's billed onward vehicles that are ready for — or awaiting depot IN/OUT before — trip end.
   Scope = portBAScoped() (a BA login sees only its own vehicles) narrowed to BA-routed records (x.ba set) so the tab
   stays about BA deliveries. Reuses the global Trip-End row/form + depot IN/OUT gate. */
function portBATripEndList(){ return portBAByName(portBAScoped()).filter(function(x){ return x.ba && portBARouted(x) && portTripEndListed(x); }); }
function portBARenderTEInto(el){
  var rows=portBATripEndList();
  var q=portBAQuery.trim().toLowerCase();
  if(q) rows=rows.filter(function(x){return String(x.vehicleNo||'').toLowerCase().indexOf(q)>=0;});
  rows=portSortNewest(rows);
  if(!rows.length){ el.innerHTML='<div class="port-card port-empty">'+(q?'No vehicle matches that search.':'No running trips to end.')+'</div>'; return; }
  var head='<tr><th class="wlt-frz">Vehicle</th><th>Product</th><th>Capacity</th><th>Port In Time</th><th>Destination</th><th>Transporter name</th><th>Customer</th><th>Bill Qty</th><th>Port</th><th>Action</th></tr>';
  el.innerHTML='<div class="wlt-wrap"><table class="wlt"><thead>'+head+'</thead><tbody>'+rows.map(portTripEndRowTable).join('')+'</tbody></table></div>';
}
function portBARenderList(){
  var tab=portBATab||'pending';
  var el=document.getElementById('baList'); if(!el)return;
  if(tab==='tripend'){ portBARenderTEInto(el); return; }
  var L=portBALists();
  var list=tab==='done'?L.done:L.pend;
  list=portBAByName(list);
  var q=portBAQuery.trim().toLowerCase();
  if(q) list=list.filter(function(x){return String(x.vehicleNo||'').toLowerCase().indexOf(q)>=0;});
  list=portSortNewest(list); // entry sequence, newest on top
  if(!list.length){ el.innerHTML='<div class="port-card port-empty">'+(q?'No vehicle matches that search.':(tab==='done'?'No customers assigned yet.':'No vehicles waiting for customer assignment.'))+'</div>'; return; }
  var head='<tr><th class="wlt-frz">Vehicle</th><th>Product</th><th>Capacity</th><th>Port In Time</th><th>Driver</th><th>Transporter</th><th>Destination</th><th>Port</th><th>Customer</th><th>Billing Type</th><th>GST</th><th>Payment</th><th>Bill Qty</th><th>Client No</th><th>Remark</th><th>Action</th></tr>';
  el.innerHTML='<div class="wlt-wrap"><table class="wlt"><thead>'+head+'</thead><tbody>'+list.map(function(x){return portBARowTable(x,tab);}).join('')+'</tbody></table></div>';
}
function portRenderBA(){
  var c=document.getElementById('portContent'); if(!c)return;
  var L=portBALists();
  var isMgr=portBAIsMgr(); if(!isMgr) portBaName='';
  var pend=portBAByName(L.pend), done=portBAByName(L.done);
  var teList=portBATripEndList();
  var tab=portBATab||'pending';
  var _mineBA=portScopeBA(); var who=_mineBA?(' · '+escapeHtml(_mineBA)):' · all';
  var baWarn=(currentUser&&currentUser.role==='portba'&&!_mineBA)?'<div class="port-card" style="border-left:4px solid var(--red);color:var(--text2);font-size:13px">⚠ This login has no BA name, so no vehicles are shown. Ask the admin to select the BA for this login (Port Management → Users).</div>':'';
  var bulkCtl=isMgr?('<button class="btn" style="font-size:12px;padding:8px 13px;'+portBulkAllocFade()+'"'+portBulkAllocAttr('portBACustTemplate')+'>⬇ Customer template</button><button class="btn btn-primary" style="font-size:12px;padding:8px 13px;'+portBulkAllocFade()+'"'+portBulkAllocAttr('portBACustPick')+'>⬆ Bulk assign customers</button><input type="file" id="baCustFile" accept=".xlsx,.xls" style="display:none" onchange="portBACustUpload(this)">'):'';
  c.innerHTML='<div class="port-h">BA'+who+'</div>'+baWarn+'<div class="port-hint">Assign each reallocated vehicle to its customer. Fill the billing details, then Assign to customer — it then goes for billing. Vehicle number stays pinned as you scroll.</div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px;align-items:center">'+portRefreshCtl()+'<button class="btn btn-primary" onclick="portBAExcel()">⬇ Download Excel</button><button class="btn btn-green" onclick="portBAShareWhatsApp()"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" style="vertical-align:-2px;margin-right:4px" aria-hidden="true"><path d="M17.5 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15s-.77.96-.94 1.16c-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.4-1.48-.9-.8-1.5-1.77-1.67-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.34.44-.51.15-.17.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.53.08-.8.38-.28.3-1.05 1.02-1.05 2.48s1.08 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.35.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.3.18-1.42-.07-.12-.27-.2-.57-.35z"/></svg>Share on WhatsApp</button>'+bulkCtl+'</div>'+
    (isMgr?portBifChips(portBAChipVals(), portBaName, 'portBaSetName', portBAScoped(), 'ba'):'')+
    '<div class="port-tabs"><div class="port-tab '+(tab==='pending'?'on':'')+'" onclick="portSetBATab(\'pending\')">To Assign <span class="cnt">'+pend.length+'</span></div><div class="port-tab '+(tab==='done'?'on':'')+'" onclick="portSetBATab(\'done\')">Assigned <span class="cnt">'+done.length+'</span></div><div class="port-tab '+(tab==='tripend'?'on':'')+'" onclick="portSetBATab(\'tripend\')">Trip End <span class="cnt">'+teList.length+'</span></div></div>'+
    (tab==='tripend'?'<div class="port-hint">End a running trip for your vehicle — a GRN photo is required. A depot vehicle is shown here too, but can be ended only after it is marked IN and OUT at the depot.</div>':'')+
    portSearchBar('baSearch','portBASearch()',portBAQuery)+
    '<div id="baList"></div>';
  portBARenderList();
}
function portBARowTable(x,tab){
  var id=x._id;
  var dt=x.destinationType?(PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:x.destinationType):'';
  var dest=x.destinationType?escapeHtml(dt+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):'')):'—';
  var pend=x.awaitingCustomer;
  // Faded-until-billed: a reallocated-to-BA vehicle shows faded while it has no bill quantity yet, and turns
  // active once Billing posts the bill quantity (which also appears live in the Bill Qty column). Purely visual — the
  // Assign action stays available throughout, so no stage is ever blocked and nothing drops off the page.
  var pbBA=portPrevBill(x); var netWt=(pbBA&&pbBA.net)?pbBA.net:'';
  var faded=false;   // directly-BA-assigned vehicles stay fully active/actionable — no visual fade (the Assign action was always available; the fade only made them look frozen)
  var frz='<td class="wlt-frz">'+portSelCheckbox(id)+'<span class="veh">'+escapeHtml(x.vehicleNo)+'</span>'+portTokenPill(x)+portTpChips(x)+portPortTag(x)+'</td>';
  var waBtn = (!pend && x.clientNumber) ? '<button class="wlt-btn" style="background:#25d366;color:#fff;margin-left:6px" onclick="portBAShareToClient(\''+id+'\')" title="Send details to client on WhatsApp">💬 Client</button>' : '';
  var waShare='<button class="wlt-btn" style="background:#25d366;color:#fff;margin-left:6px" onclick="portBAShareVehicle(\''+id+'\')" title="Send this vehicle\'s details on WhatsApp">🟢 WhatsApp</button>';
  var action = pend
    ? '<button class="wlt-btn b-purple" onclick="portBAOpenForm(\''+id+'\')">🧑‍💼 Assign</button>'+waShare
    : '<button class="wlt-btn faded" disabled>Assigned ✓</button>'+waShare+waBtn+'<button class="wlt-btn" style="background:#64748b;color:#fff;margin-left:6px" onclick="portShowHistory(\''+id+'\')">History</button>';
  // One consolidated Bill Qty column: the BA-entered quantity if set, else the billed quantity (weighbridge), else ⏳.
  var qtyCell = x.billingQty ? escapeHtml(x.billingQty) : (netWt ? ('<b>'+escapeHtml(netWt)+'</b>') : (pend?'<span class="wlt-badge pend" title="Bill quantity not posted yet">⏳ billing</span>':'—'));
  var dataRow='<tr class="wlt-data"'+(faded?' style="opacity:.5" title="Awaiting billing — becomes active once the bill quantity is posted"':'')+'>'+frz+
    '<td>'+escapeHtml(x.productType||'—')+'</td>'+
    '<td>'+escapeHtml(fmtCap(x.vehicleCapacity)||'—')+'</td>'+
    '<td>'+portTime(x.registeredAt||x.createdAt)+'</td>'+
    '<td>'+(x.driverPhone?('📞 '+escapeHtml(x.driverPhone)):'—')+'</td>'+
    '<td>'+escapeHtml(x.transporterName||'—')+'</td>'+
    '<td>'+dest+'</td>'+
    '<td>'+escapeHtml(x.port||'—')+'</td>'+
    '<td>'+(x.customerName?escapeHtml(x.customerName):'—')+'</td>'+
    '<td>'+(x.billingType?escapeHtml(x.billingType):'—')+'</td>'+
    '<td>'+(x.gstType?escapeHtml(x.gstType):'—')+'</td>'+
    '<td>'+(x.paymentStatus?escapeHtml(x.paymentStatus):'—')+'</td>'+
    '<td>'+qtyCell+'</td>'+
    '<td>'+(x.clientNumber?('📞 '+escapeHtml(x.clientNumber)):'—')+'</td>'+
    '<td style="white-space:normal;max-width:220px">'+(x.baRemark?escapeHtml(x.baRemark):'—')+'</td>'+
    '<td style="white-space:nowrap">'+action+portCorrectBtn(id)+portReverseBtn(id)+'</td></tr>';
  var formRow='<tr class="wlt-formrow" id="baFormRow_'+id+'" style="display:none"><td colspan="'+BA_COLS+'"><div id="baFormBody_'+id+'"></div></td></tr>';
  return dataRow+formRow;
}
function portBAShareVehicle(id){
  var x=portRows.find(function(r){return r._id===id;})||{};
  var dt=x.destinationType?(PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:x.destinationType):'';
  var pb=portPrevBill(x)||{};
  var L=['🚚 *WHEELON — Vehicle*','Vehicle: '+(x.vehicleNo||''),'Product: '+(x.productType||'—')+(x.vehicleCapacity?(' · '+fmtCap(x.vehicleCapacity)):''),'Port: '+(x.port||'—'),'Transporter: '+(x.transporterName||'—')+(x.driverPhone?(' · 📞 '+x.driverPhone):''),'Destination: '+(dt+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):'')||'—')];
  if(x.ba) L.push('BA: '+x.ba);
  if(x.customerName) L.push('Customer: '+x.customerName+(x.billingType?(' · '+x.billingType):'')+(x.gstType?(' · '+x.gstType):''));
  if(x.billingQty) L.push('Billing Qty: '+x.billingQty);
  if(pb.net) L.push('Bill Qty: '+pb.net+(pb.invoice?(' · Invoice '+pb.invoice):''));
  if(x.clientNumber) L.push('Client: 📞 '+x.clientNumber);
  var enc=encodeURIComponent(L.join('\n'));
  var isMobile=false; try{ isMobile=matchMedia('(pointer:coarse)').matches; }catch(e){}
  if(isMobile){ window.location.href='whatsapp://send?text='+enc; }
  else { window.open('https://wa.me/?text='+enc,'_blank'); }
}
function portBAShareToClient(id){
  var x=portRows.find(function(r){return r._id===id;})||{};
  var phone=String(x.clientNumber||'').replace(/\D/g,'');
  if(phone.length!==10){ toast('No valid 10-digit client number on this vehicle','var(--amber)'); return; }
  var dt=x.destinationType?(PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:x.destinationType):'';
  var msg='🚚 WHEELON — Vehicle assigned\nVehicle: '+(x.vehicleNo||'')+'\nProduct: '+(x.productType||'')+(x.vehicleCapacity?(' · '+fmtCap(x.vehicleCapacity)):'')+(x.billingQty?('\nQty: '+x.billingQty):'')+'\nDestination: '+(dt+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):''))+(x.transporterName?('\nTransporter: '+x.transporterName):'')+(x.driverPhone?('\nDriver: '+x.driverPhone):'')+'\nCustomer: '+(x.customerName||'');
  var enc=encodeURIComponent(msg);
  var isMobile=false; try{ isMobile=matchMedia('(pointer:coarse)').matches; }catch(e){}
  if(isMobile){ window.location.href='whatsapp://send?phone=91'+phone+'&text='+enc; }
  else { window.open('https://wa.me/91'+phone+'?text='+enc,'_blank'); }
}
/* BA bulk share = the BA view currently shown (BA-name chip + tab), with a field picker. */
function portBAShareWhatsApp(){ portPickModal('share', portBAView()); }
var _baOpenForm=null;
function portBACloseForm(){ if(_baOpenForm){ var r=document.getElementById('baFormRow_'+_baOpenForm); if(r)r.style.display='none'; var b=document.getElementById('baFormBody_'+_baOpenForm); if(b)b.innerHTML=''; _baOpenForm=null; } }
function portBAOpenForm(id){
  portBACloseForm();
  var x=portRows.find(function(r){return r._id===id;}); if(!x)return;
  var body=document.getElementById('baFormBody_'+id), row=document.getElementById('baFormRow_'+id); if(!body||!row)return;
  body.innerHTML='<div class="wlt-form" style="border-top-color:#7b5cd6">'+
    '<div style="font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#7b5cd6;margin-bottom:10px">🧑‍💼 Assign customer · '+escapeHtml(x.vehicleNo)+'</div>'+
    '<div class="wlt-form-grid">'+
      '<div><label class="pa-inl-lbl">Port <span style="font-weight:400;text-transform:none;color:var(--text3)">(automatic)</span></label><input class="port-input" value="'+escapeHtml(x.port||'—')+'" disabled style="opacity:.75;background:#f1f4f7"></div>'+
      '<div><label class="pa-inl-lbl">Customer name ★</label><input id="baCustomer" class="port-input" placeholder="Type to search customer…" autocomplete="off" oninput="portCustFilter(\'baCustomer\',\'baCustomerRes\',portCustomerSuggest)" onfocus="portCustFilter(\'baCustomer\',\'baCustomerRes\',portCustomerSuggest)" onblur="portCustBlur(\'baCustomerRes\')" value="'+escapeHtml(x.customerName||'')+'"><div class="pa-inl-res" id="baCustomerRes" style="display:none"></div></div>'+
      '<div><label class="pa-inl-lbl">Billing type ★</label><select id="baBillType" class="port-input"><option value="">Select…</option><option'+(x.billingType==='FOR'?' selected':'')+'>FOR</option><option'+(x.billingType==='EX'?' selected':'')+'>EX</option></select></div>'+
      '<div><label class="pa-inl-lbl">Bill Qty <span style="font-weight:400;text-transform:none;color:var(--text3)">(fixed from billing)</span></label><input id="baBillQty" class="port-input" placeholder="—" autocomplete="off" value="'+escapeHtml((x.billingQty||'')||((portPrevBill(x)||{}).net||''))+'" disabled style="opacity:.7;background:#f1f4f7"></div>'+
      '<div><label class="pa-inl-lbl">GST ★</label><select id="baGst" class="port-input"><option value="">Select…</option><option'+(x.gstType==='IGST'?' selected':'')+'>IGST</option><option'+(x.gstType==='GST'?' selected':'')+'>GST</option></select></div>'+
      '<div><label class="pa-inl-lbl">Payment status</label><input id="baPayStatus" class="port-input" placeholder="e.g. Paid / Pending / Credit" autocomplete="off" value="'+escapeHtml(x.paymentStatus||'')+'"></div>'+
      '<div><label class="pa-inl-lbl">Client number</label><input id="baClientNo" class="port-input" type="tel" inputmode="numeric" maxlength="10" oninput="phoneInput(this)" placeholder="10-digit client mobile" autocomplete="off" value="'+escapeHtml(x.clientNumber||'')+'"></div>'+
      '<div><label class="pa-inl-lbl">Remark</label><input id="baRemark" class="port-input" placeholder="Remark (optional)" autocomplete="off" value="'+escapeHtml(x.baRemark||'')+'"></div>'+
    '</div>'+
    '<div style="display:flex;gap:8px;margin-top:12px"><button class="wlt-btn b-purple" onclick="portAssignCustomer(\''+id+'\')">✓ Assign to customer</button><button class="wlt-btn faded" style="cursor:pointer" onclick="portBACloseForm()">Cancel</button></div>'+
  '</div>';
  row.style.display=''; _baOpenForm=id;
}
async function portAssignCustomer(id){
  var customerName=pval('baCustomer'), billingType=pval('baBillType'), paymentStatus=pval('baPayStatus'), gstType=pval('baGst'), remark=pval('baRemark'), billingQty=pval('baBillQty'), clientNumber=pval('baClientNo');
  if(!customerName){ toast('Enter the customer name','var(--red)'); return; }
  if(!billingType){ toast('Select billing type (FOR / EX)','var(--red)'); return; }
  if(!gstType){ toast('Select GST (IGST / GST)','var(--red)'); return; }
  var d=await api('/api/port/assign-customer','POST',{id:id,customerName:customerName,billingType:billingType,paymentStatus:paymentStatus,gstType:gstType,remark:remark,billingQty:billingQty,clientNumber:clientNumber});
  if(d&&d.success){ toast('✓ Assigned to customer'); portRefresh(); } else toast((d&&d.error)||'Failed','var(--red)');
}
function baDateFmt(iso){ if(!iso)return''; var d=new Date(iso); if(isNaN(d))return''; try{ var ps=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',day:'numeric',month:'numeric',year:'2-digit'}).formatToParts(d); var day='',mon='',yr=''; ps.forEach(function(pt){ if(pt.type==='day')day=pt.value; else if(pt.type==='month')mon=pt.value; else if(pt.type==='year')yr=pt.value; }); return parseInt(day,10)+'/'+parseInt(mon,10)+'/'+yr; }catch(e){ return ''; } }
function baNetMT(x){ var net=''; if(x.history&&x.history.length){ for(var i=x.history.length-1;i>=0;i--){ var e=x.history[i]; if(e.ev==='billed'&&e.weighment&&e.weighment.netWeight){ net=e.weighment.netWeight; break; } } } if(!net&&x.weighment) net=x.weighment.netWeight||''; var n=parseFloat(net); if(!isNaN(n)&&n>0){ return n>1000?(n/1000).toFixed(2):n.toFixed(2); } return fmtCap(x.vehicleCapacity)||''; }
/* Colour a status cell (Payment / Invoice status) by its value: green=done, amber=partial, red=pending. */
function baStatusFill(cell){
  var v=String(cell.value||'').toLowerCase(), c=null;
  if(v.indexOf('done')>=0||v.indexOf('paid')>=0||v.indexOf('complete')>=0) c='FFC6EFCE';
  else if(v.indexOf('partial')>=0) c='FFFFEB9C';
  else if(v.indexOf('pending')>=0||v.indexOf('due')>=0) c='FFFFC7CE';
  if(c){ cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:c}}; cell.font={bold:true}; cell.alignment={horizontal:'center',vertical:'middle'}; }
}
/* Smart, colour-coded BA sheet — styled header + status colours. Uses ExcelJS (styling-capable). */
/* BA Excel = the BA view currently shown (BA-name chip + tab), with a column picker. */
function portBAExcel(){ portPickModal('excel', portBAView()); }
/* ---- BA manager: bulk customer assignment. Template lists the awaiting-customer vehicles; the manager fills the
   customer columns and uploads. Names are checked against the Customer master — matches are assigned (→ Billing with
   that customer name), mismatches are reported so the manager can correct the names and re-upload. ---- */
async function portBACustTemplate(){
  if(typeof ExcelJS==='undefined'){ toast('Excel engine still loading — try again in a moment','var(--amber)'); return; }
  var rows=portSortNewest(portBAByName(portBALists().pend));   // awaiting-customer, honouring the BA-name chip
  if(!rows.length){ toast('No vehicles waiting for customer assignment'); return; }
  try{
    var wb=new ExcelJS.Workbook();
    var ws=wb.addWorksheet('Bulk Customer',{views:[{state:'frozen',ySplit:1,xSplit:1}]});
    var headers=['Vehicle No','BA','Port','Destination','➡ Customer Name','➡ Billing Type','➡ GST','➡ Payment Status','➡ Bill Qty','➡ Client No','➡ Remark','_id'];
    ws.addRow(headers);
    rows.forEach(function(x){
      var dt=x.destinationType?(PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:x.destinationType):'';
      var pb=portPrevBill(x);
      ws.addRow([ x.vehicleNo||'', x.ba||'', x.port||'', (dt+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):'')), (x.customerName||''), (x.billingType||''), (x.gstType||''), (x.paymentStatus||''), ((x.billingQty||'')||(pb&&pb.net?pb.net:'')), (x.clientNumber||''), (x.baRemark||''), String(x._id) ]);
    });
    var thin={style:'thin',color:{argb:'FFBFBFBF'}}, border={top:thin,left:thin,bottom:thin,right:thin};
    var hdr=ws.getRow(1); hdr.height=26;
    hdr.eachCell({includeEmpty:true},function(cell,col){ cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:(col>=5&&col<=11)?'FFFFF200':'FFEDEDED'}}; cell.font={bold:true,size:11}; cell.alignment={horizontal:'center',vertical:'middle',wrapText:true}; cell.border=border; });
    var custNames=portCustomerMasterNames();
    var custListStr='"'+custNames.map(function(s){return String(s).replace(/"/g,'').replace(/,/g,' ');}).join(',')+'"';
    for(var r=2;r<=ws.rowCount;r++){
      var row=ws.getRow(r);
      row.eachCell({includeEmpty:true},function(cell){ cell.border=border; if(!cell.alignment)cell.alignment={vertical:'middle'}; });
      for(var c=1;c<=4;c++){ row.getCell(c).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF7F7F7'}}; }
      for(var c2=5;c2<=11;c2++){ row.getCell(c2).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFFFFDE7'}}; }
      if(custNames.length && custListStr.length<=255) row.getCell(5).dataValidation={type:'list',allowBlank:true,formulae:[custListStr]};
      row.getCell(6).dataValidation={type:'list',allowBlank:true,formulae:['"FOR,EX"']};
      row.getCell(7).dataValidation={type:'list',allowBlank:true,formulae:['"IGST,GST"']};
    }
    [16,12,10,24,26,13,10,16,10,13,24,26].forEach(function(w,i){ ws.getColumn(i+1).width=w; });
    ws.getColumn(12).hidden=true;
    var buf=await wb.xlsx.writeBuffer();
    var blob=new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}), url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url; a.download='WHEELON_Bulk_Customer.xlsx'; document.body.appendChild(a); a.click();
    setTimeout(function(){ try{URL.revokeObjectURL(url);a.remove();}catch(e){} },1200);
    toast('✓ Customer template with '+rows.length+' vehicle(s) downloaded');
  }catch(e){ toast('Template export failed','var(--red)'); }
}
/* Parse the bulk-customer template (pure — testable without a File). */
function portBACustParse(aoa){
  if(!aoa||!aoa.length) return { error:'The sheet is empty', items:[] };
  var head=aoa[0].map(function(h){return String(h||'').trim().toLowerCase();});
  var idx=function(name){ return head.indexOf(name); };
  var iCust=idx('➡ customer name'), iType=idx('➡ billing type'), iGst=idx('➡ gst'), iPay=idx('➡ payment status'), iQty=idx('➡ bill qty'), iClient=idx('➡ client no'), iRem=idx('➡ remark'), iId=idx('_id'), iVeh=idx('vehicle no');
  if(iCust<0||iId<0) return { error:'This file is not a bulk-customer template', items:[] };
  var items=[], skipped=0;
  for(var r=1;r<aoa.length;r++){
    var row=aoa[r]; if(!row)continue;
    var id=String(row[iId]||'').trim(); var cust=String(row[iCust]||'').trim();
    if(!id) continue;
    if(!cust){ skipped++; continue; }
    items.push({ id:id, vehicleNo:String(iVeh>=0?(row[iVeh]||''):''), customerName:cust, billingType:(iType>=0?String(row[iType]||'').trim():''), gstType:(iGst>=0?String(row[iGst]||'').trim():''), paymentStatus:(iPay>=0?String(row[iPay]||'').trim():''), billingQty:(iQty>=0?String(row[iQty]||'').trim():''), clientNumber:(iClient>=0?String(row[iClient]||'').trim():''), remark:(iRem>=0?String(row[iRem]||'').trim():'') });
  }
  return { items:items, skipped:skipped };
}
function portBACustPick(){ var el=document.getElementById('baCustFile'); if(el)el.click(); }
var _baCustProceed=null;
function portBACustProceedNow(){ var m=document.getElementById('portModal'); if(m)m.style.display='none'; var fn=_baCustProceed; _baCustProceed=null; if(fn)fn(); }
async function portBACustUpload(input){
  var f=(input.files||[])[0]; input.value='';
  if(!f)return;
  if(typeof XLSX==='undefined'){ toast('Excel engine still loading — try again','var(--amber)'); return; }
  toast('Reading Excel…');
  try{
    var buf=await f.arrayBuffer();
    var wb=XLSX.read(buf,{type:'array'});
    var ws=wb.Sheets[wb.SheetNames[0]];
    var aoa=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});
    var parsed=portBACustParse(aoa);
    if(parsed.error){ toast(parsed.error,'var(--red)'); return; }
    var items=parsed.items;
    if(!items.length){ toast('No filled customer rows found in the file','var(--amber)'); return; }
    // Name check against the Customer master: matches are assigned; mismatches are reported for correction.
    var masterNames=portCustomerMasterNames(); var mset={}; masterNames.forEach(function(n){ mset[portKey(n)]=1; });
    var good=[], bad=[];
    items.forEach(function(it){ if(masterNames.length && !mset[portKey(it.customerName)]) bad.push(it); else good.push(it); });
    var proceed=function(){
      if(!good.length) return;
      toast('Assigning '+good.length+' vehicle(s)…');
      api('/api/port/assign-customer-bulk','POST',{items:good}).then(function(d){
        if(d&&d.success){
          toast('✓ Assigned '+d.done+' customer(s)'+(d.failed&&d.failed.length?(' · '+d.failed.length+' failed'):''));
          if(d.failed&&d.failed.length){ portModal('Bulk customer — '+d.failed.length+' not assigned','<div style="font-size:12.5px;line-height:1.8">'+d.failed.map(function(x){return '• <b>'+escapeHtml(x.vehicleNo||'?')+'</b> — '+escapeHtml(x.error||'failed');}).join('<br>')+'</div>'); }
          portRefresh();
        } else toast((d&&d.error)||'Bulk assignment failed','var(--red)');
      });
    };
    if(bad.length){
      var list=bad.map(function(x){return '• <b>'+escapeHtml(x.vehicleNo||'?')+'</b> → "'+escapeHtml(x.customerName)+'" <span style="color:var(--red)">not in customer master</span>';}).join('<br>');
      _baCustProceed=proceed;
      portModal('⚠ '+bad.length+' name(s) not in customer master',
        '<div style="font-size:12.5px;line-height:1.8;margin-bottom:12px">These customer names don\'t match the uploaded Customer master. Correct the spelling (or add them to the master) and re-upload those rows.<br><br>'+list+'</div>'+
        (good.length?('<button class="port-btn" onclick="portBACustProceedNow()">Assign the '+good.length+' matching row(s) now</button>'):'<div style="font-size:12px;color:var(--text3)">No matching rows to assign.</div>'));
    } else {
      if(!masterNames.length) toast('No customer master uploaded — names were not validated','var(--amber)');
      proceed();
    }
  }catch(e){ toast('Could not read the Excel file','var(--red)'); }
}
function portOpenBill(id){
  var x=portRows.find(function(r){return r._id===id;}); if(!x)return;
  portDetailPhotos=[];
  var dt=PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:(x.destinationType||'');
  var c=document.getElementById('portContent');
  c.innerHTML=
    '<button class="pd-back" onclick="portRenderBilling()">← Back to billing</button>'+
    '<div class="pd-veh">'+escapeHtml(x.vehicleNo)+'</div>'+
    '<div class="port-hint">'+escapeHtml(dt+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):''))+' · '+escapeHtml(x.port||'')+(x.reallocCount>0?(' · ↻ Reallocated '+x.reallocCount):'')+'</div>'+
    '<div class="port-card">'+
      '<div class="pd-sec">Weighment</div>'+
      '<div class="pd-grid">'+
        '<div class="pd-field"><label>Gross Weight <span class="req">★</span></label><input id="pdGross" type="number" inputmode="decimal" oninput="portDetailNet()" placeholder="kg"></div>'+
        '<div class="pd-field"><label>Tare Weight <span class="req">★</span></label><input id="pdTare" type="number" inputmode="decimal" oninput="portDetailNet()" placeholder="kg"></div>'+
        '<div class="pd-field pd-net"><label>Bill Quantity <span class="req">★</span></label><input id="pdNet" type="number" inputmode="decimal" placeholder="auto"></div>'+
      '</div>'+
      '<div class="pd-sec">Customer Invoice No</div>'+
      '<input class="port-input" id="pdInvoice" placeholder="Customer invoice number (optional)" style="margin-bottom:14px" autocomplete="off" value="'+escapeHtml(x.customerInvoiceNo||'')+'">'+
      '<div class="pd-sec">Weighment slip photo(s) <span style="color:var(--text3);font-weight:400;font-size:12px">(optional)</span></div>'+
      '<div class="pd-photos" id="pdPhotos">'+portPhotoPickers()+'</div>'+
      '<button class="port-btn" onclick="portConfirmBill(\''+id+'\',false)">✓ Confirm Bill</button>'+
      '<button class="port-btn" style="margin-top:8px;background:var(--teal,#0a7);display:none" onclick="portConfirmBill(\''+id+'\',true)">🏬 move to depo</button>'+
    '</div>';
}
async function portConfirmBill(id,moveToDepo){
  var gross=pval('pbGross'), tare=pval('pbTare'), net=pval('pbNet');
  if(!net){ toast('Net weight is required','var(--red)'); return; }
  var inv=pval('pbInvoice'), remark=pval('pbRemark');
  var person=pval('pbPerson'); if(!person){ toast('Select the billing person','var(--red)'); return; }
  // (the name picked a moment ago may still be saving: the bill waits for it)
  var billBody={id:id,billPerson:person,customerInvoiceNo:inv,billingRemark:remark,moveToDepo:!!moveToDepo,weighment:{grossWeight:gross,tareWeight:tare,netWeight:net,photoIds:portDetailPhotos.map(function(p){return p.id;})}};
  var d=await portSaveQueued(function(){ return api('/api/port/bill','POST',billBody); });
  if(d&&d.success){ toast(moveToDepo?'✓ Billed · moved to Depo':'✓ Billed'); portDetailPhotos=[]; portRefresh(); } else toast((d&&d.error)||'Failed','var(--red)');
}
/* ---- Edit / correct an existing bill (permitted logins only). Fixes Bill Quantity, Invoice No and Remark on the
       chosen bill slot. Gross & Tare are shown but locked; the correction is logged on the server. ---- */
function portBillOpenEdit(id){
  portBillCloseForm();
  if(!portMayEditBilling()){ toast('You do not have permission to edit billing','var(--red)'); return; }
  var x=portRows.find(function(r){return r._id===id;}); if(!x)return;
  var body=document.getElementById('pbFormBody_'+id), row=document.getElementById('pbForm_'+id);
  if(!body||!row)return;
  var b1=(x.bill1&&x.bill1.at)?x.bill1:null, b2=(x.bill2&&x.bill2.at)?x.bill2:null;
  if(!b1&&!b2&&x.billStatus!=='billed'){ toast('Nothing to edit — this vehicle is not billed yet','var(--red)'); return; }
  var both=!!(b1&&b2);
  var cur=b2?'bill2':'bill1';
  window._portEditSlots=window._portEditSlots||{};
  window._portEditSlots[id]={
    bill1:{net:(b1?(b1.net||''):((x.weighment&&x.weighment.netWeight)||'')),invoice:(b1?(b1.invoice||''):''),gross:(b1?(b1.gross||''):''),tare:(b1?(b1.tare||''):''),person:(b1?(b1.person||''):'')},
    bill2:{net:(b2?(b2.net||''):''),invoice:(b2?(b2.invoice||''):''),gross:(b2?(b2.gross||''):''),tare:(b2?(b2.tare||''):''),person:(b2?(b2.person||''):'')}
  };
  var init=window._portEditSlots[id][cur];
  var sel = both ? ('<div style="margin-bottom:10px"><label class="pa-inl-lbl">Which bill to correct</label>'+
      '<div style="display:flex;gap:14px;margin-top:4px">'+
        '<label style="display:flex;align-items:center;gap:5px;font-size:13px;cursor:pointer"><input type="radio" name="pbEditWhich_'+id+'" value="bill1" onchange="portBillEditPick(\''+id+'\')"'+(cur==='bill1'?' checked':'')+'> 1st · Dispatch</label>'+
        '<label style="display:flex;align-items:center;gap:5px;font-size:13px;cursor:pointer"><input type="radio" name="pbEditWhich_'+id+'" value="bill2" onchange="portBillEditPick(\''+id+'\')"'+(cur==='bill2'?' checked':'')+'> 2nd · Customer</label>'+
      '</div></div>') : ('<input type="hidden" id="pbEditWhichSingle_'+id+'" value="'+cur+'">');
  body.innerHTML='<div class="wlt-form">'+
    '<div style="font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#0a7d4f;margin-bottom:10px">✏️ Correct bill · '+escapeHtml(x.vehicleNo)+'</div>'+
    '<div style="font-size:12px;color:#8a5a00;background:#fff6e0;border:1px solid #f3d38a;border-radius:8px;padding:7px 10px;margin-bottom:10px;line-height:1.5">You are correcting an existing bill. Gross &amp; Tare are locked — you can fix the <b>Bill Quantity</b>, <b>Invoice No</b> and <b>Remark</b>. The change is recorded in history.</div>'+
    sel+
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px">'+
      '<div><label class="pa-inl-lbl">Gross Weight (locked)</label><input id="pbeGross" class="port-input" value="'+escapeHtml(init.gross||'')+'" disabled style="opacity:.6;background:#f1f4f7"></div>'+
      '<div><label class="pa-inl-lbl">Tare Weight (locked)</label><input id="pbeTare" class="port-input" value="'+escapeHtml(init.tare||'')+'" disabled style="opacity:.6;background:#f1f4f7"></div>'+
      '<div><label class="pa-inl-lbl">Bill Quantity ★</label><input id="pbeNet" class="port-input" type="number" inputmode="decimal" placeholder="Enter corrected bill quantity" value="'+escapeHtml(init.net||'')+'"></div>'+
      '<div><label class="pa-inl-lbl">Customer Invoice No</label><input id="pbeInvoice" class="port-input" placeholder="Invoice number" value="'+escapeHtml(init.invoice||'')+'"></div>'+
      '<div><label class="pa-inl-lbl">Billing person</label>'+portBillPersonSelect('pbePerson', init.person||'', '')+'</div>'+
    '</div>'+
    '<label class="pa-inl-lbl" style="margin-top:12px">Remark <span style="font-weight:400;text-transform:none;color:var(--text3)">— visible to the Allocation team</span></label>'+
    '<input id="pbeRemark" class="port-input" placeholder="Optional note the allocation person will see against this vehicle…" autocomplete="off" value="'+escapeHtml(x.billingRemark||'')+'">'+
    '<label class="pa-inl-lbl" style="margin-top:12px">Reason for correction <span style="font-weight:400;text-transform:none;color:var(--text3)">(optional — saved in history)</span></label>'+
    '<input id="pbeReason" class="port-input" placeholder="Why is this bill being corrected?" autocomplete="off">'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">'+
      '<button class="wlt-btn" style="background:#0a7d4f;color:#fff" onclick="portConfirmBillEdit(\''+id+'\')">✓ Save correction</button>'+
      '<button class="wlt-btn faded" style="cursor:pointer" onclick="portBillCloseForm()">Cancel</button>'+
    '</div>'+
  '</div>';
  row.style.display=''; _billOpenForm=id;
}
function portBillEditPick(id){
  var slots=window._portEditSlots&&window._portEditSlots[id]; if(!slots)return;
  var r=document.querySelector('input[name="pbEditWhich_'+id+'"]:checked'); var which=r?r.value:'bill2';
  var s=slots[which]||{};
  var g=document.getElementById('pbeGross'), t=document.getElementById('pbeTare'), n=document.getElementById('pbeNet'), i=document.getElementById('pbeInvoice');
  if(g)g.value=s.gross||''; if(t)t.value=s.tare||''; if(n)n.value=s.net||''; if(i)i.value=s.invoice||'';
  var pe=document.getElementById('pbePerson'); if(pe) pe.value=s.person||'';
}
async function portConfirmBillEdit(id){
  var net=pval('pbeNet'); if(!net){ toast('Bill quantity is required','var(--red)'); return; }
  var inv=pval('pbeInvoice'), remark=pval('pbeRemark'), reason=pval('pbeReason');
  var r=document.querySelector('input[name="pbEditWhich_'+id+'"]:checked');
  var singleEl=document.getElementById('pbEditWhichSingle_'+id);
  var which=r?r.value:(singleEl?singleEl.value:'');
  var d=await api('/api/port/bill/edit','POST',{id:id,which:which,billPerson:pval('pbePerson'),customerInvoiceNo:inv,billingRemark:remark,reason:reason,weighment:{netWeight:net}});
  if(d&&d.success){ toast('✓ Bill corrected'); portBillCloseForm(); portRefresh(); } else toast((d&&d.error)||'Edit failed','var(--red)');
}
/* ---- Billing Manager · reviews rebilling requests + oversees all billing (own login/page) ---- */
var portBillMgrTab='requests', portRebillReqs=[];
function portSetBillMgrTab(t){ portBillMgrTab=t; portRenderBillMgr(); portQuietRefresh(); }
var portBillMgrQuery='';
function portBillMgrSearch(){ var e=document.getElementById('bmSearch'); portBillMgrQuery=e?e.value:''; if((portBillMgrTab||'requests')==='requests') portBillMgrRenderReqs(); else portBillMgrRenderBilling(); }
function portRenderBillMgr(){
  var c=document.getElementById('portContent'); if(!c)return;
  var tab=portBillMgrTab||'requests';
  c.innerHTML='<div class="port-h">Billing Manager</div><div class="port-hint">Review rebilling requests against previously-billed vehicles, and oversee all billing.</div>'+
    '<div class="port-tabs"><div class="port-tab '+(tab==='requests'?'on':'')+'" onclick="portSetBillMgrTab(\'requests\')">Rebilling requests <span class="cnt" id="bmReqCnt">…</span></div><div class="port-tab '+(tab==='billing'?'on':'')+'" onclick="portSetBillMgrTab(\'billing\')">All billing</div></div>'+
    portSearchBar('bmSearch','portBillMgrSearch()',portBillMgrQuery)+
    '<div style="display:flex;justify-content:flex-end;gap:8px;align-items:center;margin:0 0 10px">'+portRefreshCtl()+'</div>'+
    '<div id="bmBody"></div>';
  if(tab==='requests') portBillMgrLoadReqs(); else portBillMgrRenderBilling();
}
function portBillMgrLoadReqs(){
  var el=document.getElementById('bmBody'); if(el)el.innerHTML='<div class="port-card port-empty">Loading requests…</div>';
  api('/api/port/rebill-requests').then(function(d){
    portRebillReqs=(d&&d.success)?(d.requests||[]):[];
    var pend=portRebillReqs.filter(function(r){return (r.status||'pending')==='pending';});
    var cnt=document.getElementById('bmReqCnt'); if(cnt)cnt.textContent=pend.length;
    portBillMgrRenderReqs();
  });
}
function portBillMgrRenderReqs(){
  var el=document.getElementById('bmBody'); if(!el)return;
  var q=portBillMgrQuery.trim().toLowerCase();
  var reqs=q?portRebillReqs.filter(function(r){return String(r.vehicleNo||'').toLowerCase().indexOf(q)>=0;}):portRebillReqs;
  var pend=reqs.filter(function(r){return (r.status||'pending')==='pending';});
  var done=reqs.filter(function(r){return (r.status||'pending')!=='pending';});
  if(!pend.length && !done.length){ el.innerHTML='<div class="port-card port-empty">'+(q?'No request matches that search.':'No rebilling requests yet.')+'</div>'; return; }
  var head='<tr><th class="wlt-frz">Vehicle</th><th>Reason</th><th>New destination</th><th>Prev invoice</th><th>Prev net</th><th>Requested by</th><th>When</th><th>Action</th></tr>';
  function row(r){
    var isPend=(r.status||'pending')==='pending';
    var dt=r.destType?(PORTMETA[r.destType]?PORTMETA[r.destType].l:r.destType):'';
    var dest=r.destType?escapeHtml(dt+(r.destName?(' · '+stripLocCodes(r.destName)):'')):'—';
    var pw=r.prevWeighment||{};
    var act = isPend
      ? '<button class="wlt-btn b-primary" onclick="portRebillResolve(\''+r._id+'\',\'approve\')">✓ Approve → re-open billing</button><button class="wlt-btn" style="background:#b23b3b;color:#fff;margin-left:6px" onclick="portRebillResolve(\''+r._id+'\',\'reject\')">Reject</button>'
      : '<span class="wlt-badge '+((r.status==='approved')?'billed':'pend')+'">'+escapeHtml(r.status)+(r.resolvedByName?(' · '+escapeHtml(r.resolvedByName)):'')+'</span>';
    return '<tr class="wlt-data"><td class="wlt-frz"><span class="veh">'+escapeHtml(r.vehicleNo||'')+'</span></td><td style="white-space:normal;max-width:300px">'+escapeHtml(r.reason||'')+'</td><td>'+dest+'</td><td>'+escapeHtml(r.prevInvoice||'—')+'</td><td>'+escapeHtml(pw.netWeight||'—')+'</td><td>'+escapeHtml(r.requestedByName||'—')+'</td><td>'+portTime(r.requestedAt)+'</td><td>'+act+'</td></tr>';
  }
  el.innerHTML='<div class="wlt-wrap"><table class="wlt"><thead>'+head+'</thead><tbody>'+pend.concat(done).map(row).join('')+'</tbody></table></div>';
}
async function portRebillResolve(id,action){
  var d=await api('/api/port/rebill-resolve','POST',{id:id,action:action});
  if(d&&d.success){ toast(action==='approve'?'✓ Approved · billing re-opened':'Request rejected'); portBillMgrLoadReqs(); }
  else toast((d&&d.error)||'Failed','var(--red)');
}
function portBillMgrRenderBilling(){
  var el=document.getElementById('bmBody'); if(!el)return;
  var q=portBillMgrQuery.trim().toLowerCase();
  var all=portRows.filter(function(x){return x.status==='allocated' && !x.awaitingCustomer && (!q || String(x.vehicleNo||'').toLowerCase().indexOf(q)>=0);});
  all=portSortNewest(all); // entry sequence, newest on top
  if(!all.length){ el.innerHTML='<div class="port-card port-empty">'+(q?'No vehicle matches that search.':'No billing activity yet.')+'</div>'; return; }
  var head='<tr><th class="wlt-frz">Vehicle</th><th>Product</th><th>Destination</th><th>BA</th><th>Customer</th><th>Bill Qty</th><th>Invoice</th><th>Status</th></tr>';
  var rows=all.map(function(x){
    var billed=x.billStatus==='billed'; var w=x.weighment||{};
    var dt=x.destinationType?(PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:x.destinationType):'';
    return '<tr class="wlt-data"><td class="wlt-frz"><span class="veh">'+escapeHtml(x.vehicleNo)+'</span>'+portTokenPill(x)+portPortTag(x)+'</td><td>'+escapeHtml(x.productType||'—')+'</td><td>'+(x.destinationType?escapeHtml(dt+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):'')):'—')+'</td><td>'+(x.ba?escapeHtml(x.ba):'—')+'</td><td>'+(x.customerName?escapeHtml(x.customerName):'—')+'</td><td>'+(w.netWeight?escapeHtml(w.netWeight):'—')+'</td><td>'+(x.customerInvoiceNo?escapeHtml(x.customerInvoiceNo):'—')+'</td><td>'+(billed?'<span class="wlt-badge billed">Billed</span>':'<span class="wlt-badge pend">Pending</span>')+(x.rebillRequested?' <span class="wlt-badge" style="background:#ede7ff;color:#5b3ec7;border-color:#d6c9ff">↺ rebill</span>':'')+'</td></tr>';
  }).join('');
  el.innerHTML='<div class="wlt-wrap"><table class="wlt"><thead>'+head+'</thead><tbody>'+rows+'</tbody></table></div>';
}
function portShowHistory(id){
  var x=portRows.find(function(r){return r._id===id;}); if(!x)return;
  var h=(x.history||[]).map(function(e){
    var t=portTime(e.at);
    var lbl=e.ev==='arrived'?('Arrived · '+(e.port||'')):
            e.ev==='registered'?('Registered at Gate · '+(e.port||'')):
            e.ev==='gatein'?'Marked IN at Pre Gate':
            e.ev==='loadingin'?'Loading IN (loaded)':
            e.ev==='gateout'?'Gate OUT':
            e.ev==='allocated'?('Allocated → '+(PORTMETA[e.destType]?PORTMETA[e.destType].l:e.destType)+' '+stripLocCodes(e.destName||'')):
            e.ev==='rerouted'?('Rerouted → '+(PORTMETA[e.destType]?PORTMETA[e.destType].l:e.destType)+' '+stripLocCodes(e.destName||'')):
            e.ev==='customer-assigned'?('Customer → '+(e.customerName||'')+(e.billingType?(' · '+e.billingType):'')+(e.gstType?(' · '+e.gstType):'')):
            e.ev==='billed'?'Billed':
            e.ev==='reversed'?('↩ '+(e.label||('Reversed '+(e.step||'')))):
            e.ev==='reset-to-alloc'?'↩ Reset to Allocation':e.ev;
    return '<div class="port-row"><span>'+escapeHtml(lbl)+'</span><span style="color:var(--text3);font-size:11px">'+t+' · '+escapeHtml(e.by||'')+'</span></div>';
  }).join('');
  portModal('History · '+escapeHtml(x.vehicleNo), h||'<div style="color:var(--text3)">No history.</div>');
}
function portModal(title,html){
  var m=document.getElementById('portModal');
  if(!m){ m=document.createElement('div'); m.id='portModal'; m.style.cssText='position:fixed;inset:0;background:rgba(12,43,51,.5);display:none;align-items:center;justify-content:center;z-index:600;padding:20px'; m.addEventListener('click',function(e){if(e.target===m)m.style.display='none';}); document.body.appendChild(m); }
  m.innerHTML='<div style="background:var(--white);border-radius:16px;max-width:460px;width:100%;max-height:calc(100vh - 40px);overflow-y:auto;padding:22px;box-shadow:var(--shadow-md)"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><div style="font-family:\'Poppins\',sans-serif;font-weight:700">'+title+'</div><button class="btn" onclick="document.getElementById(\'portModal\').style.display=\'none\'">✕</button></div>'+html+'</div>';
  m.style.display='flex';
}

/* ---- Owner: Port Management (inside Wheelon) ---- */
function pmPageChecks(cur){ return PORT_PAGE_KEYS.map(function(k){return '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;padding:7px 10px;border:1px solid var(--border);border-radius:8px">'+'<input type="checkbox" class="pm-pg" value="'+k+'"'+((cur&&cur.indexOf(k)>=0)?' checked':'')+'><span>'+PORT_PAGE_LBL[k]+'</span></label>';}).join(''); }
function pmGetChecks(containerId){ var c=document.getElementById(containerId); if(!c)return []; return [].slice.call(c.querySelectorAll('input.pm-pg:checked')).map(function(x){return x.value;}); }
/* 4 Nov (C7): "Can view" tick row — the stage pages a login may open view-only. null (no list saved) = every stage. */
function pmViewChecks(cur){ return PORT_PAGE_KEYS.map(function(k){return '<label style="white-space:nowrap"><input type="checkbox" class="pm-vpg" value="'+k+'"'+((!Array.isArray(cur)||cur.indexOf(k)>=0)?' checked':'')+'><span>'+PORT_PAGE_LBL[k]+'</span></label>';}).join(''); }
function pmGetViewChecks(containerId){ var c=document.getElementById(containerId); if(!c)return null; var all=[].slice.call(c.querySelectorAll('input.pm-vpg')); if(!all.length) return null; var on=all.filter(function(x){return x.checked;}).map(function(x){return x.value;}); return (on.length===all.length)?null:on; }
function pmClearChecks(containerId){ var c=document.getElementById(containerId); if(c)c.querySelectorAll('input.pm-pg').forEach(function(x){x.checked=false;}); }
function pmRoleFromPages(pages){ var map={gate:'portstock',pregate:'portgate',loading:'portloading',allocate:'portalloc',bill:'portbilling',tripend:'porttripend',depo:'portdepo',ba:'portba',billmgr:'portbillmgr'}; if(pages.length>=PORT_PAGE_KEYS.length)return 'portsuper'; if(pages.length===1)return map[pages[0]]||'portmulti'; return 'portmulti'; }
function portUserPages(u){ return portPagesFor(u.role, u.portPages); }
function pmEditUser(id){
  var u=(pmPortUsers||[]).find(function(x){return x._id===id;}); if(!u)return;
  var cur=portUserPages(u);
  var ports=(portMasters.port&&portMasters.port.length)?portMasters.port.map(portName):['SW','Porbandar','Dahej'];
  var cport=String(u.port||'');
  // Match the stored port to a master entry tolerantly (case/spaces). If it's set but matches NO master entry, surface it
  // as its own preselected option flagged "not in port list" — otherwise the form silently showed "Any / pick per entry"
  // and hid a mismatched port (the cause of an operator login seeing no vehicles).
  var inList=ports.some(function(p){return portKey(p)===portKey(cport);});
  var portOpts='<option value=""'+(!cport?' selected':'')+'>Any / pick per entry</option>'+
    ((cport&&!inList)?('<option value="'+escapeHtml(cport)+'" selected>'+escapeHtml(cport)+'  (current — not in port list)</option>'):'')+
    ports.map(function(p){return '<option value="'+escapeHtml(p)+'"'+((cport&&inList&&portKey(p)===portKey(cport))?' selected':'')+'>'+escapeHtml(p)+'</option>';}).join('');
  var html='<div style="display:flex;flex-direction:column;gap:12px">'+
    '<div class="field"><label>Name</label><input id="peName" value="'+escapeHtml(u.name||'')+'"></div>'+
    '<div class="field"><label>Username</label><input id="peUsername" value="'+escapeHtml(u.username||'')+'" autocomplete="off"></div>'+
    '<div class="field"><label>Pages this login can use</label><div id="pePages" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px">'+pmPageChecks(cur)+'</div></div>'+
    '<div class="field"><label>👁 Pages this login can view (view only — the pages ticked above always show)</label><div id="peViewPages" style="display:grid;grid-template-columns:1fr 1fr;gap:6px 8px;margin-top:6px">'+pmViewChecks(u.portViewPages)+'</div></div>'+
    '<div class="field"><label>Port (optional — else picks per entry)</label><select id="peExtra">'+portOpts+'</select></div>'+
    '<div class="field"><label>Depo name (for Depo logins)</label><input id="peDepo" value="'+escapeHtml(u.depoName||'')+'" placeholder="e.g. Vaghasiya Depo"></div>'+
    '<div class="field"><label>BA (for BA logins)</label><select id="peBA"><option value="">— none —</option>'+PORT_BAS.map(function(bn){return '<option'+(u.ba===bn?' selected':'')+'>'+bn+'</option>';}).join('')+'</select></div>'+
    (uiIsSuperAdmin()?('<div style="background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:11px"><label style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px;display:block;margin-bottom:8px;font-family:\'Poppins\',sans-serif">🔑 Permissions — owner only</label>'+
      '<label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer;margin-bottom:7px"><input type="checkbox" id="peCanPortDelete"'+(u.canPortDelete===true?' checked':'')+'> 🗑️ Can delete port records</label>'+
      '<label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer;margin-bottom:7px"><input type="checkbox" id="peCanEditBilling"'+(u.canEditBilling===true?' checked':'')+'> ✏️ Can edit billing (correct a bill)</label>'+
      '<label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer;margin-bottom:7px"><input type="checkbox" id="peCanPortEdit"'+(u.canPortEdit===true?' checked':'')+'> 🛠️ Can correct entries (edit any stage)</label>'+
      '<label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer"><input type="checkbox" id="peCanBulkBill"'+(u.canBulkBill===true?' checked':'')+'> 🧾 Can bulk-upload bills</label>'+
      '<label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer;margin-top:7px"><input type="checkbox" id="peCanManageVehicle"'+(u.canManageVehicle===true?' checked':'')+'> 🛠 Can manage vehicles (reverse / delete)</label>'+
      '<label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer;margin-top:7px"><input type="checkbox" id="peCanBulkAlloc"'+(u.canBulkAlloc===true?' checked':'')+'> 📦 Can bulk-upload on Allocation / BA</label>'+
      '<label style="display:flex;align-items:center;gap:6px;font-weight:600;font-size:12px;cursor:pointer;margin-top:7px"><input type="checkbox" id="peCanRateMaster"'+(u.canRateMaster===true?' checked':'')+'> 💲 Can set the rate master</label>'+
    '</div>'):'')+
    '<button class="btn btn-primary" onclick="pmSaveUser(\''+id+'\')">Save changes</button>'+
  '</div>';
  portModal('Edit user · '+escapeHtml(u.name||''), html);
}
async function pmSaveUser(id){
  var name=pval('peName'), uname=pval('peUsername'), pages=pmGetChecks('pePages'), port=pval('peExtra');
  if(!name){ toast('Name is required','var(--red)'); return; }
  if(!uname){ toast('Username is required','var(--red)'); return; }
  if(!pages.length){ toast('Tick at least one page for this login','var(--red)'); return; }
  var body={ id:id, name:name, username:uname, role:pmRoleFromPages(pages), portPages:pages, portViewPages:pmGetViewChecks('peViewPages'), port:port, stockLocation:'', depoName:pval('peDepo'), ba:pval('peBA') };
  var _pd=document.getElementById('peCanPortDelete'); if(_pd) body.canPortDelete=_pd.checked;
  var _eb=document.getElementById('peCanEditBilling'); if(_eb) body.canEditBilling=_eb.checked;
  var _pe=document.getElementById('peCanPortEdit'); if(_pe) body.canPortEdit=_pe.checked;
  var _bb=document.getElementById('peCanBulkBill'); if(_bb) body.canBulkBill=_bb.checked;
  var _mv=document.getElementById('peCanManageVehicle'); if(_mv) body.canManageVehicle=_mv.checked;
  var _ba=document.getElementById('peCanBulkAlloc'); if(_ba) body.canBulkAlloc=_ba.checked;
  var _rm=document.getElementById('peCanRateMaster'); if(_rm) body.canRateMaster=_rm.checked;
  if(body.role==='portba' && !body.ba){ toast('Select the BA for a BA login','var(--red)'); return; }
  if(body.role==='portdepo' && !body.depoName){ toast('Enter the depo name for a Depo login','var(--red)'); return; }
  var d=await api('/api/port/user','POST',body);
  if(d&&d.success){ toast('✓ User updated'); var mm=document.getElementById('portModal'); if(mm)mm.style.display='none'; loadPortMgmt(); }
  else toast((d&&d.error)||'Failed','var(--red)');
}
function pmRoleChange(){ var sel=document.getElementById('pmExtra'); if(!sel)return; var ports=(portMasters.port&&portMasters.port.length)?portMasters.port.map(portName):['SW','Porbandar','Dahej']; sel.innerHTML='<option value="">Any / pick per entry</option>'+ports.map(function(p){return '<option value="'+escapeHtml(p)+'">'+escapeHtml(p)+'</option>';}).join(''); }
var pmPortUsers=[];
async function loadPortReports(){
  var m=await api('/api/port/masters'); portMasters=(m&&m.success)?m.masters:{};
  pmLoadReports();
}
async function loadPortMgmt(){
  var isAdm = currentUser && currentUser.role==='admin';
  var m=await api('/api/port/masters'); var mm=(m&&m.success)?m.masters:{}; portMasters=mm;
  if(m&&m.success){ if(Array.isArray(m.billPersons)&&m.billPersons.length) portBillPersons=m.billPersons; portRates=m.rates||[]; }
  // Non-admin (delete-only) users see just the Reports card — hide the Port Users + Masters cards.
  var uCard=document.getElementById('pmUsers'), mCard=document.getElementById('pmMasters');
  var uWrap=uCard?uCard.closest('.card'):null, mWrap=mCard?mCard.closest('.card'):null;
  if(!isAdm){ if(uWrap)uWrap.style.display='none'; if(mWrap)mWrap.style.display='none'; return; }
  if(uWrap)uWrap.style.display=''; if(mWrap)mWrap.style.display='';
  var pBox=document.getElementById('pmPermBox'); if(pBox) pBox.style.display=uiIsSuperAdmin()?'':'none';
  var _vpBox=document.getElementById('pmViewPages'); if(_vpBox && !_vpBox.innerHTML) _vpBox.innerHTML=pmViewChecks(null);
  var d=await api('/api/port/users'); var users=(d&&d.success)?d.users:[]; pmPortUsers=users;
  pmRenderUsers();
  var meta=[['port','Port'],['plant','Plant'],['pump','Pump'],['thirdparty','Third Party'],['stockpoint','Stock Point'],['customer','Customer']];
  var pmM=document.getElementById('pmMasters');
  if(pmM) pmM.innerHTML=meta.map(function(k){var cnt=(mm[k[0]]||[]).length;return '<div class="pm-master-row"><span><b>'+k[1]+' master</b> <span class="pm-muted">'+cnt+' rows</span></span><span class="pm-actions"><button class="btn" onclick="pmTemplate(\''+k[0]+'\',\''+k[1]+'\')">⬇ Template</button><label class="btn" style="cursor:pointer">⬆ Update Master<input type="file" accept=".xlsx,.csv" style="display:none" onchange="pmUpload(\''+k[0]+'\',this)"></label></span></div>';}).join('');
  if(pmM) pmM.innerHTML=pmExtraMastersHtml(mm, portBillPersons)+pmM.innerHTML;   // 18 Nov: tanker master + billing persons
  pmRoleChange();
}
/* 4 Nov (C5): the port users list with a search box (name / username / port / BA / depot). */
var pmUserQuery='';
function pmUsersSearch(){ var e=document.getElementById('pmUserSearch'); pmUserQuery=e?e.value:''; pmRenderUsers(); }
function pmRenderUsers(){
  var users=pmPortUsers||[];
  var q=String(pmUserQuery||'').trim().toLowerCase();
  var shown=q?users.filter(function(u){ return [u.name,u.username,u.port,u.ba,u.depoName].some(function(v){ return String(v||'').toLowerCase().indexOf(q)>=0; }); }):users;
  var pu=document.getElementById('pmUsers'); if(!pu) return;
  if(!document.getElementById('pmUserSearchBar')){ pu.innerHTML='<div id="pmUserSearchBar" style="display:flex;gap:8px;align-items:center;margin-bottom:10px"><input id="pmUserSearch" placeholder="🔍 Search user by name…" value="'+escapeHtml(pmUserQuery||'')+'" oninput="pmUsersSearch()" autocomplete="off" style="flex:1;max-width:360px;padding:9px 12px;border:1px solid var(--border);border-radius:8px;font-size:12.5px;outline:none"><span id="pmUserSearchCount" style="font-size:11px;color:var(--text3)"></span></div><div id="pmUserTable"></div>'; }
  var cnt=document.getElementById('pmUserSearchCount'); if(cnt) cnt.textContent=shown.length+' of '+users.length;
  document.getElementById('pmUserTable').innerHTML = (users.length? (shown.length? (
      '<div class="pm-head"><span>User</span><span>Pages</span><span>Port</span><span>Actions</span></div>'+
      shown.map(function(u){
        var pgs=portUserPages(u);
        var pgBadges=pgs.length? pgs.map(function(k){return '<span class="port-badge pb-arr" style="text-transform:none">'+(PORT_PAGE_LBL[k]||k)+'</span>';}).join(' ') : '<span class="pm-muted">—</span>';
        if(Array.isArray(u.portViewPages)){ var hidden=PORT_PAGE_KEYS.filter(function(k){ return u.portViewPages.indexOf(k)<0 && pgs.indexOf(k)<0; }); if(hidden.length) pgBadges+=' <span class="pm-muted" style="font-size:10px">👁 hidden: '+hidden.map(function(k){return (PORT_PAGE_LBL[k]||k).replace(/^\S+\s/,'');}).join(', ')+'</span>'; }
        var tag = u.port ? '<span class="port-badge pb-arr" style="text-transform:none">📍 '+escapeHtml(u.port)+'</span>' : '<span class="pm-muted">—</span>';
        return '<div class="pm-row"><span><b>'+escapeHtml(u.name)+'</b> <span class="pm-muted">@'+escapeHtml(u.username)+'</span></span>'+
          '<span class="pm-badge" style="display:flex;flex-wrap:wrap;gap:4px">'+pgBadges+'</span>'+
          '<span class="pm-badge">'+tag+'</span>'+
          '<span class="pm-actions"><button class="btn" onclick="pmEditUser(\''+u._id+'\')">Edit</button><button class="btn" onclick="pmResetPw(\''+u._id+'\')">Reset PW</button><button class="btn btn-red" onclick="pmDelUser(\''+u._id+'\',\''+escapeHtml(u.name)+'\')">Delete</button></span></div>';
      }).join('')
    ) : '<div style="color:var(--text3);font-size:12px">No user matches “'+escapeHtml(q)+'”.</div>') : '<div style="color:var(--text3);font-size:12px">No port users yet.</div>');
}
async function pmAddUser(){
  var pages=pmGetChecks('pmPages'), port=pval('pmExtra');
  var b={name:pval('pmName'),username:pval('pmUser'),password:pval('pmPass')};
  if(!b.name||!b.username||!b.password){toast('Fill name, username and password','var(--red)');return;}
  if(!pages.length){toast('Tick at least one page for this login','var(--red)');return;}
  b.portPages=pages; b.portViewPages=pmGetViewChecks('pmViewPages'); b.role=pmRoleFromPages(pages); b.port=port; b.depoName=pval('pmDepo'); b.ba=pval('pmBA');
  var _pd=document.getElementById('pmCanPortDelete'); if(_pd) b.canPortDelete=_pd.checked;
  var _eb=document.getElementById('pmCanEditBilling'); if(_eb) b.canEditBilling=_eb.checked;
  var _pe=document.getElementById('pmCanPortEdit'); if(_pe) b.canPortEdit=_pe.checked;
  var _bb=document.getElementById('pmCanBulkBill'); if(_bb) b.canBulkBill=_bb.checked;
  var _mv=document.getElementById('pmCanManageVehicle'); if(_mv) b.canManageVehicle=_mv.checked;
  var _ba=document.getElementById('pmCanBulkAlloc'); if(_ba) b.canBulkAlloc=_ba.checked;
  var _rm=document.getElementById('pmCanRateMaster'); if(_rm) b.canRateMaster=_rm.checked;
  if(b.role==='portba' && !b.ba){ toast('Select the BA for a BA login','var(--red)'); return; }
  if(b.role==='portdepo' && !b.depoName){ toast('Enter the depo name for a Depo login','var(--red)'); return; }
  var d=await api('/api/port/users','POST',b);
  if(d&&d.success){toast('✓ Port user added');['pmName','pmUser','pmPass','pmExtra','pmDepo','pmBA'].forEach(function(i){var e=document.getElementById(i);if(e)e.value='';});['pmCanPortDelete','pmCanEditBilling','pmCanPortEdit','pmCanBulkBill','pmCanManageVehicle','pmCanBulkAlloc','pmCanRateMaster'].forEach(function(i){var e=document.getElementById(i);if(e)e.checked=false;});pmClearChecks('pmPages');var _vp=document.getElementById('pmViewPages'); if(_vp) _vp.innerHTML=pmViewChecks(null);loadPortMgmt();}
  else toast((d&&d.error)||'Failed','var(--red)');
}
async function pmDelUser(id,name){ if(!confirm('Delete port user '+name+'?'))return; var d=await api('/api/port/user','POST',{id:id,action:'delete'}); if(d&&d.success){toast('Deleted');loadPortMgmt();} else toast((d&&d.error)||'Failed','var(--red)'); }
async function pmResetPw(id){ var pw=prompt('New password for this user:'); if(!pw)return; var d=await api('/api/port/user','POST',{id:id,password:pw}); if(d&&d.success)toast('✓ Password reset'); else toast((d&&d.error)||'Failed','var(--red)'); }
function pmTemplate(type,label){ try{var ws=XLSX.utils.aoa_to_sheet([[label+' Name']]);var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Master');XLSX.writeFile(wb,'port_'+type+'_template.xlsx');}catch(e){toast('Template failed','var(--red)');} }
var PORT_MASTER_MAP={
  plant:{name:['location name'],code:['short code'],detail:['city','state']},
  pump:{name:['acc_name'],code:['acc_code'],detail:['pin']},
  thirdparty:{name:['acc_name'],code:['acc_code','code'],detail:[]},
  stockpoint:{name:['acc_name'],code:['acc_code'],detail:['order series','add1']},
  port:{name:['port name','port','name'],code:['code'],detail:['city','state']},
  customer:{name:['customer name','customer','party name','party','acc_name','name'],code:['acc_code','code','gstin','gst'],detail:['city','state','address']}
};
function pmFindCol(header,keys){ if(!header)return -1; for(var i=0;i<header.length;i++){ var h=String(header[i]==null?'':header[i]).trim().toLowerCase(); for(var k=0;k<keys.length;k++){ if(h===keys[k]||(keys[k]&&h.indexOf(keys[k])>=0)) return i; } } return -1; }
function portMasterLabel(x){ if(x==null)return''; if(typeof x==='string')return x; var s=x.name||''; if(x.detail){var d=x.detail.length>34?x.detail.slice(0,34)+'…':x.detail; s+=' · '+d;} return s; }
function pmUpload(type,input){ var f=input.files[0]; if(!f)return; var rd=new FileReader(); rd.onload=function(e){ try{ var wb=XLSX.read(e.target.result,{type:'binary'}); var ws=wb.Sheets[wb.SheetNames[0]]; var aoa=XLSX.utils.sheet_to_json(ws,{header:1,blankrows:false,defval:''}); var map=PORT_MASTER_MAP[type]||{name:[],code:[],detail:[]}; var hIdx=-1,nameCol=-1; for(var r=0;r<Math.min(aoa.length,15);r++){ var ci=pmFindCol(aoa[r],map.name); if(ci>=0){hIdx=r;nameCol=ci;break;} } if(hIdx<0){hIdx=0;nameCol=0;} var header=aoa[hIdx]; var codeCol=pmFindCol(header,map.code||[]); var detCols=(map.detail||[]).map(function(k){return pmFindCol(header,[k]);}).filter(function(i){return i>=0;}); var rows=[]; for(var i=hIdx+1;i<aoa.length;i++){ var row=aoa[i]; if(!row)continue; var nm=String(row[nameCol]==null?'':row[nameCol]).trim(); if(!nm)continue; var code=codeCol>=0?String(row[codeCol]||'').trim():''; var det=detCols.map(function(c){return String(row[c]||'').trim();}).filter(Boolean).join(', '); rows.push({name:nm,code:code,detail:det}); } var seen={},out=[]; rows.forEach(function(x){var kk=(x.name+'|'+x.code+'|'+x.detail).toLowerCase(); if(!seen[kk]){seen[kk]=1;out.push(x);} }); if(!out.length){toast('No rows found — check the file has a name column','var(--red)');input.value='';return;} api('/api/port/master/replace','POST',{type:type,rows:out}).then(function(d){ if(d&&d.success){toast('✓ '+out.length+' '+type+' rows uploaded');loadPortMgmt();} else toast((d&&d.error)||'Failed','var(--red)'); }); }catch(err){toast('Could not read file','var(--red)');} input.value=''; }; rd.readAsBinaryString(f); }

/* ---- Owner: Reports & Data console (Gate / Allocation / Billing / Stock) ---- */
var pmRptTab='gate', pmRptPort='', pmRptDate='', pmRptQuery='', pmPortRows=[], pmStockRows=[], pmPhotoCache={};
var pmSelected=new Set();
var pmCanDelete=false;
function pmToggleSel(id,on){ if(on)pmSelected.add(id); else pmSelected.delete(id); pmUpdateSelBar(); }
function pmToggleAll(on){ var rows=pmRptFiltered(); if(on)rows.forEach(function(x){pmSelected.add(x._id);}); else rows.forEach(function(x){pmSelected.delete(x._id);}); pmRptRenderBody(); }
function pmClearSel(){ pmSelected.clear(); pmRptRenderBody(); }
function pmUpdateSelBar(){ var bar=document.getElementById('pmSelBar'); if(!bar)return; var n=pmSelected.size; bar.innerHTML = n? '<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;background:var(--redBg);border:1px solid #f0cfcc;border-radius:10px;margin-bottom:10px"><b style="color:var(--red)">'+n+' selected</b><button class="btn btn-red" onclick="pmDeleteSelected()">🗑 Delete selected</button><button class="btn" onclick="pmClearSel()">Clear</button></div>' : ''; }
async function pmDeleteSelected(){
  var ids=[].concat(Array.from(pmSelected)); if(!ids.length)return;
  if(!confirm('Delete '+ids.length+' selected record(s) permanently? This cannot be undone.'))return;
  var ep = pmRptTab==='stock' ? '/api/port/stock/delete' : '/api/port/delete';
  var d=await api(ep,'POST',{ids:ids});
  if(d&&d.success){
    if(pmRptTab==='stock') pmStockRows=pmStockRows.filter(function(r){return ids.indexOf(r._id)<0;});
    else pmPortRows=pmPortRows.filter(function(r){return ids.indexOf(r._id)<0;});
    pmSelected.clear(); toast('✓ Deleted '+(d.deleted||ids.length)); pmRptRenderBody();
  } else toast((d&&d.error)||'Failed','var(--red)');
}
/* ---- Delete records by ENTRY-DATE range (owner cleanup). Shows a count first, confirms, then deletes on the backend
   via /api/port/delete-range. Scope follows the current tab: Stock Point tab → stock records, else vehicle records. ---- */
function pmOpenRangeDelete(){
  if(!pmCanDelete){ toast('You do not have delete permission','var(--red)'); return; }
  var scope = pmRptTab==='stock' ? 'stock' : 'port';
  var scopeLabel = scope==='stock' ? 'Stock Point records' : 'vehicle records (every stage of each vehicle)';
  var portSel = pmRptPort || '';
  var whereLabel = portSel ? ((scope==='stock'?'location ':'port ')+'<b>'+escapeHtml(portSel)+'</b>') : (scope==='stock'?'<b>all locations</b>':'<b>all ports</b>');
  var today=istKey();
  portModal('🗑 Delete records by date range',
    '<div style="font-size:12.5px;color:var(--text2);line-height:1.6;margin-bottom:12px">Permanently delete <b>'+scopeLabel+'</b> for '+whereLabel+' whose <b>entry date</b> (gate registration) falls in the range below.<br><span style="color:var(--red);font-weight:700">This cannot be undone.</span>'+(portSel?'':'<br><span style="color:var(--text3)">Tip: pick a '+(scope==='stock'?'location':'port')+' above first if you only want to delete that one.</span>')+'</div>'+
    '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">'+
      '<div style="flex:1;min-width:130px"><div class="port-label" style="margin-bottom:6px">From date</div><input type="date" id="pmDelFrom" class="port-input" max="'+today+'" onchange="pmRangeReset()"></div>'+
      '<div style="flex:1;min-width:130px"><div class="port-label" style="margin-bottom:6px">To date</div><input type="date" id="pmDelTo" class="port-input" max="'+today+'" onchange="pmRangeReset()"></div>'+
    '</div>'+
    '<div id="pmDelCount" style="font-size:12.5px;margin-bottom:12px;color:var(--text2);min-height:18px"></div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" onclick="pmRangeCount()">🔍 Check how many</button><button class="btn btn-red" id="pmDelBtn" onclick="pmRangeDelete()" disabled style="opacity:.5">🗑 Delete permanently</button></div>');
}
function pmRangeReset(){ var b=document.getElementById('pmDelBtn'); if(b){ b.disabled=true; b.style.opacity='.5'; } var el=document.getElementById('pmDelCount'); if(el)el.innerHTML=''; }
function pmRangeVals(){
  var f=pval('pmDelFrom'), t=pval('pmDelTo');
  if(!f||!t){ toast('Pick both From and To dates','var(--amber)'); return null; }
  if(f>t){ toast('From date must be on or before To date','var(--amber)'); return null; }
  return { from:f, to:t, scope:(pmRptTab==='stock'?'stock':'port'), port:(pmRptPort||'') };
}
async function pmRangeCount(){
  var v=pmRangeVals(); if(!v)return;
  var el=document.getElementById('pmDelCount'); if(el)el.innerHTML='Checking…';
  var d=await api('/api/port/delete-range','POST',{from:v.from,to:v.to,scope:v.scope,port:v.port,mode:'count'});
  var b=document.getElementById('pmDelBtn');
  if(d&&d.success){ var n=d.count||0; if(el)el.innerHTML='<b style="color:var(--red)">'+n+'</b> record(s) will be deleted ('+escapeHtml(v.from)+' → '+escapeHtml(v.to)+(v.port?(' · '+escapeHtml(v.port)):'')+').'+(n?'':' Nothing to delete.'); if(b){ b.disabled=!n; b.style.opacity=n?'1':'.5'; } }
  else { if(el)el.innerHTML=''; if(b){ b.disabled=true; b.style.opacity='.5'; } toast((d&&d.error)||'Check failed','var(--red)'); }
}
async function pmRangeDelete(){
  var v=pmRangeVals(); if(!v)return;
  var cd=await api('/api/port/delete-range','POST',{from:v.from,to:v.to,scope:v.scope,port:v.port,mode:'count'});
  var n=(cd&&cd.success)?(cd.count||0):0;
  if(!n){ toast('No records in that range','var(--amber)'); var el=document.getElementById('pmDelCount'); if(el)el.innerHTML='Nothing to delete in that range.'; return; }
  if(!confirm('Permanently delete '+n+' '+(v.scope==='stock'?'Stock Point':'vehicle')+' record(s) entered between '+v.from+' and '+v.to+(v.port?(' at '+v.port):'')+'?\n\nThis CANNOT be undone.')) return;
  var d=await api('/api/port/delete-range','POST',{from:v.from,to:v.to,scope:v.scope,port:v.port,mode:'delete'});
  if(d&&d.success){ var m=document.getElementById('portModal'); if(m)m.style.display='none'; toast('✓ Deleted '+(d.deleted||0)+' record(s)'); pmSelected.clear(); pmLoadReports(); }
  else toast((d&&d.error)||'Delete failed','var(--red)');
}
async function pmLoadReports(){
  try{ var _mvb=document.getElementById('pmMvBtn'); if(_mvb) _mvb.style.display=portMayManage()?'':'none'; var _rpb=document.getElementById('pmRptBtn'); if(_rpb) _rpb.style.display=portMayFullReport()?'':'none'; var _rtb=document.getElementById('pmRateBtn'); if(_rtb) _rtb.style.display=portMayRate()?'':'none'; var _dzb=document.getElementById('pmDzBtn'); if(_dzb) _dzb.style.display=uiIsSuperAdmin()?'':'none'; }catch(e){}
  pmCanDelete = !!(currentUser && (currentUser.role==='admin' || currentUser.isSuperAdmin===true || currentUser.canPortDelete===true));
  var host=document.getElementById('pmReports'); if(host)host.innerHTML='<div style="color:var(--text3);font-size:12px">Loading…</div>';
  var a=await api('/api/port/list?history=6000'); pmPortRows=(a&&a.success)?a.rows:[];
  var s=await api('/api/port/stock/list'); pmStockRows=(s&&s.success)?s.rows:[];
  // Show every vehicle / tanker number WITHOUT hyphens across all report tables & Excel exports
  // (older records were stored hyphenated; this normalises them for display/download only).
  pmPortRows.forEach(function(x){ if(x&&x.vehicleNo) x.vehicleNo=vehKey(x.vehicleNo); });
  pmStockRows.forEach(function(x){ if(x&&x.tankerNo) x.tankerNo=vehKey(x.tankerNo); });
  pmRenderReports();
}
function pmRptSetTab(t){ pmRptTab=t; pmRptPort=''; pmRptQuery=''; pmRptChip=''; pmSelected.clear(); pmRenderReports(); }
function pmRptSetPort(v){ pmRptPort=v; pmRptRenderBody(); }
function pmRptSetDate(v){ pmRptDate=v; pmRptRenderBody(); }
function pmRptClearDate(){ pmRptDate=''; pmRenderReports(); }
function pmRptSearch(){ var e=document.getElementById('pmRptQ'); pmRptQuery=e?e.value:''; pmRptRenderBody(); }
function pmRptDateOk(x, whenField){ if(!pmRptDate)return true; var dk=x.dateKey||istKey(x[whenField]||x.createdAt||x.at); return dk===pmRptDate; }
function pmDateOnly(d){ if(!d)return''; try{return new Date(d).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric'});}catch(e){return'';} }
function pmTimeOnly(d){ if(!d)return''; try{return new Date(d).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:true});}catch(e){return'';} }
// Stop-wise history: each allocate/reallocate is a "stop"; the following bill attaches its weights.
function pmStops(x){
  var stops=[], cur=null;
  (x.history||[]).forEach(function(e){
    if(e.ev==='allocated'||e.ev==='rerouted'){ cur={ dest:((PORTMETA[e.destType]?PORTMETA[e.destType].l:e.destType)||'')+(e.destName?(' · '+stripLocCodes(e.destName)):''), date:pmDateOnly(e.at), time:pmTimeOnly(e.at), net:'', gross:'', tare:'' }; stops.push(cur); }
    else if(e.ev==='billed' && cur){ var w=e.weighment||{}; cur.net=w.netWeight||''; cur.gross=w.grossWeight||''; cur.tare=w.tareWeight||''; }
  });
  return stops;
}
function pmAllocAoa(rows){
  var sArr=rows.map(pmStops), mx=sArr.reduce(function(m,s){return Math.max(m,s.length);},0);
  var hdr=['Vehicle','Port','BA','Product Type','Capacity','Trip Status','Reallocations','Allocated By','Ended Date','Ended Time','Ended By','Quantity','Trip IN (register)','Trip OUT (register)','GRN Photos'];
  for(var i=0;i<mx;i++){ hdr.push('Alloc '+(i+1)+' Destination','Alloc '+(i+1)+' Date','Alloc '+(i+1)+' Time'); }
  var aoa=[hdr];
  rows.forEach(function(x,ri){ var s=sArr[ri]; var row=[x.vehicleNo,x.port||'',x.ba||'',x.productType||'',fmtCap(x.vehicleCapacity),(x.status==='completed'?'Completed':(x.status==='allocated'?'Running':x.status||'')),x.reallocCount||0,x.allocatedByName||'',x.endedAt?pmDateOnly(x.endedAt):'',x.endedAt?pmTimeOnly(x.endedAt):'',x.endedByName||'',x.tripQuantity||'',portManualFmt(x.tripInManualAt),portManualFmt(x.tripOutManualAt),(x.grnPhotoIds?x.grnPhotoIds.length:0)]; for(var i=0;i<mx;i++){ var st=s[i]; row.push(st?st.dest:'',st?st.date:'',st?st.time:''); } aoa.push(row); });
  return aoa;
}
function pmStopCell(s){ return s.dest + (s.net?(' | Net '+s.net+((s.gross||s.tare)?(' (G'+(s.gross||'-')+'/T'+(s.tare||'-')+')'):'')):''); }
function pmStopColumns(stopsArr){ var mx=stopsArr.reduce(function(m,s){return Math.max(m,s.length);},0); var c=[]; for(var i=0;i<mx;i++)c.push('Stop '+(i+1)); return c; }
function pmRenderReports(){
  var host=document.getElementById('pmReports'); if(!host)return;
  var tabs=[['journey','🧭 Journey'],['gate','🚪 Gate'],['pregate','🛂 Pre Gate'],['loading','🚛 Loading'],['alloc','📦 Allocation'],['billing','🧾 Billing'],['ba','🧑‍💼 BA'],['depo','🏬 Depo'],['stock','⛽ Stock Point']];
  var tabHtml='<div class="port-tabs" style="flex-wrap:wrap">'+tabs.map(function(t){return '<div class="port-tab '+(pmRptTab===t[0]?'on':'')+'" onclick="pmRptSetTab(\''+t[0]+'\')">'+t[1]+'</div>';}).join('')+'</div>';
  var portSel;
  if(pmRptTab==='stock'){
    portSel='<select class="port-date-in" onchange="pmRptSetPort(this.value)"><option value="">All locations</option>'+['MORBI','NAVLI'].map(function(l){return '<option value="'+l+'"'+(pmRptPort===l?' selected':'')+'>'+l+'</option>';}).join('')+'</select>';
  } else {
    var ports=(portMasters.port&&portMasters.port.length)?portMasters.port.map(portName):['SW','Porbandar','Dahej'];
    portSel='<select class="port-date-in" onchange="pmRptSetPort(this.value)"><option value="">All ports</option>'+ports.map(function(p){return '<option value="'+escapeHtml(p)+'"'+(pmRptPort===p?' selected':'')+'>'+escapeHtml(p)+'</option>';}).join('')+'</select>';
  }
  var filterHtml='<div class="pm-rfilters">'+portSel+
    '<input type="date" class="port-date-in" value="'+pmRptDate+'" onchange="pmRptSetDate(this.value)"><button class="btn" onclick="pmRptClearDate()">All dates</button>'+
    '<input class="port-date-in" id="pmRptQ" placeholder="🔍 Search…" value="'+escapeHtml(pmRptQuery)+'" oninput="pmRptSearch()" style="flex:1;min-width:130px">'+
    '<button class="btn btn-primary" onclick="pmExportTab()">⬇ Download this tab</button>'+
    '<button class="btn btn-green" onclick="pmShareWhatsApp()"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M17.5 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15s-.77.96-.94 1.16c-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.4-1.48-.9-.8-1.5-1.77-1.67-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.34.44-.51.15-.17.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.53.08-.8.38-.28.3-1.05 1.02-1.05 2.48s1.08 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.35.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.3.18-1.42-.07-.12-.27-.2-.57-.35zM12.04 21.95a9.9 9.9 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.82 9.82 0 0 1 6.98 2.9 9.82 9.82 0 0 1 2.9 6.98c0 5.46-4.44 9.9-9.9 9.9z"/></svg>Share on WhatsApp</button>'+(pmCanDelete?'<button class="btn btn-red" onclick="pmOpenRangeDelete()" title="Permanently delete records in a date range">🗑 Delete by date range</button>':'')+'</div>';
  host.innerHTML=tabHtml+filterHtml+'<div id="pmSelBar"></div><div id="pmRptBody"></div>';
  pmRptRenderBody();
}
function pmRptFiltered(){
  var q=pmRptQuery.trim().toLowerCase();
  if(pmRptTab==='depo'){
    return pmPortRows.filter(function(x){
      if(!x.depoName) return false;
      if(pmRptPort && (x.port||'')!==pmRptPort) return false;
      if(pmRptDate && istKey(x.depoInSystemAt||x.createdAt)!==pmRptDate) return false;
      if(q && (String(x.vehicleNo||'')+' '+String(x.depoName||'')+' '+String(x.port||'')).toLowerCase().indexOf(q)<0) return false;
      return true;
    });
  }
  if(pmRptTab==='stock'){
    return pmStockRows.filter(function(x){
      if(pmRptPort && (x.location||'')!==pmRptPort) return false;
      if(!pmRptDateOk(x,'at')) return false;
      if(q && (String(x.tankerNo||'')+' '+String(x.transporterName||'')+' '+String(x.driverPhone||'')).toLowerCase().indexOf(q)<0) return false;
      return true;
    });
  }
  if(pmRptTab==='loading'){
    return pmPortRows.filter(function(x){
      if(x.status==='pregate') return false;                 // not gated in yet → not at the loading stage
      if(pmRptPort && (x.port||'')!==pmRptPort) return false;
      if(!pmRptDateOk(x,'loadingInAt')) return false;
      if(q && (String(x.vehicleNo||'')+' '+String(x.transporterName||'')+' '+String(x.port||'')+' '+String(x.loadingInByName||'')).toLowerCase().indexOf(q)<0) return false;
      return true;
    });
  }
  if(pmRptTab==='ba'){
    return pmPortRows.filter(function(x){
      if(!(x.ba && String(x.ba).trim())) return false;
      if(pmRptPort && (x.port||'')!==pmRptPort) return false;
      if(pmRptDate && istKey(x.allocatedAt||x.createdAt)!==pmRptDate) return false;
      if(q && (String(x.vehicleNo||'')+' '+String(x.ba||'')+' '+String(x.customerName||'')+' '+String(x.port||'')).toLowerCase().indexOf(q)<0) return false;
      return true;
    });
  }
  return pmPortRows.filter(function(x){
    if(pmRptPort && (x.port||'')!==pmRptPort) return false;
    if(!pmRptDateOk(x,'arrivedAt')) return false;
    if(pmRptTab!=='gate' && pmRptTab!=='pregate' && pmRptTab!=='journey' && !((x.allocCount>0)||x.status==='allocated'||x.status==='completed')) return false;
    if(q && (String(x.vehicleNo||'')+' '+String(x.destinationName||'')+' '+String(x.port||'')).toLowerCase().indexOf(q)<0) return false;
    return true;
  });
}
var pmRptChip='';
function pmRptSetChip(k){ pmRptChip=(pmRptChip===k?'':k); try{ pmRptRenderBody(); }catch(e){} }
function pmRptChipMatch(x,chip){ switch(chip){ case 'awaitingin': return x.status==='pregate'&&!x.gateOut; case 'inside': return x.status!=='pregate'&&!x.gateOut; case 'out': return !!x.gateOut; case 'running': return x.status==='allocated'; case 'completed': return x.status==='completed'; case 'billpending': return x.status==='allocated'&&x.billStatus!=='billed'; case 'billed': return x.billStatus==='billed'; case 'depoinbound': return x.destinationType==='depo'&&!x.depoInSystemAt; case 'depoat': return x.depoStage==='arrived'; case 'depodeparted': return x.depoStage==='departed'; case 'stockin': return x.direction==='in'; case 'stockout': return x.direction==='out'; case 'baawaiting': return !!x.awaitingCustomer; case 'baassigned': return !x.awaitingCustomer && !!x.customerName; case 'loaded': return !!x.loadingIn; case 'toload': return x.status==='arrived' && !x.gateOut && (x.allocCount||0)===0 && !x.fromDepo && !x.loadingIn; default: return true; } }
function pmChip(label,val,key){ return '<div class="pm-stat'+(key?' pm-stat-btn':'')+((key&&pmRptChip===key)?' on':'')+'"'+(key?(' onclick="pmRptSetChip(\''+key+'\')"'):'')+'><b>'+val+'</b>'+label+'</div>'; }
function pmActions(id){ return '<button class="pm-actbtn" onclick="pmVehHistory(\''+id+'\')">History</button> <button class="pm-actbtn del" onclick="pmDeletePort(\''+id+'\')">🗑</button>'; }
function pmDTCell(d,by){ if(!d) return '<td style="color:var(--text3)">—</td>'; return '<td>'+pmDateOnly(d)+'<div class="pm-rsub">'+pmTimeOnly(d)+(by?(' · '+escapeHtml(by)):'')+'</div></td>'; }
/* System (posted) time + the manually-entered register time, for cross-checking live usage. */
function pmManCell(d,by,man){ if(!d && !man) return '<td style="color:var(--text3)">—</td>'; var out='<td>'; if(d){ out+=pmDateOnly(d)+'<div class="pm-rsub">'+pmTimeOnly(d)+(by?(' · '+escapeHtml(by)):'')+'</div>'; } else { out+='—'; } if(man){ out+='<div class="pm-rsub" style="color:var(--teal,#0a7)">reg: '+escapeHtml(portManualFmt(man))+'</div>'; } out+='</td>'; return out; }
function pmLoadTxt(x){ return portLoadLabel(x)||'—'; }
/* NOTE: vehicle load status now reads 'Loaded' (was 'Filled') and is set at Billing, not Allocation. */
function pmRptRenderBody(){
  var el=document.getElementById('pmRptBody'); if(!el)return;
  try{ pmJourneyCss(); }catch(e){}
  if(pmRptTab==='journey'){ pmJourneyRenderBody(el); return; }
  var rows=pmRptFiltered(), esc=escapeHtml, pt=portTime, chips='', head='', body='';
  var allSel = rows.length>0 && rows.every(function(x){return pmSelected.has(x._id);});
  var chkTh = pmCanDelete? '<th style="width:32px"><input type="checkbox" '+(allSel?'checked':'')+' onchange="pmToggleAll(this.checked)"></th>' : '';
  function cb(id){ return pmCanDelete? '<td><input type="checkbox" class="pm-chk" '+(pmSelected.has(id)?'checked':'')+' onchange="pmToggleSel(\''+id+'\',this.checked)"></td>' : ''; }
  if(pmRptTab==='gate'){
    chips=pmChip('Awaiting IN',rows.filter(function(x){return x.status==='pregate'&&!x.gateOut;}).length,'awaitingin')+pmChip('Inside',rows.filter(function(x){return x.status!=='pregate'&&!x.gateOut;}).length,'inside')+pmChip('Out',rows.filter(function(x){return x.gateOut;}).length,'out')+pmChip('Total',rows.length,'total');
    head='<tr>'+chkTh+'<th>Vehicle</th><th>Port</th><th>Product</th><th>Cap</th><th>Load</th><th>Transporter</th><th>Driver</th><th>Entry</th><th>Gate IN</th><th>Out</th><th>Status</th><th>Alloc</th><th>Bill</th><th></th></tr>';
    body=(pmRptChip?rows.filter(function(_z){return pmRptChipMatch(_z,pmRptChip);}):rows).map(function(x){
      var a=(x.allocCount>0)||x.status==='allocated'||x.status==='completed', b=x.billStatus==='billed';
      var stat=x.gateOut?'Out':(x.status==='pregate'?'<span style="color:var(--amber);font-weight:700">Awaiting IN</span>':'<span style="color:var(--teal);font-weight:700">Inside</span>');
      return '<tr>'+cb(x._id)+'<td class="veh">'+esc(x.vehicleNo)+'</td><td>'+esc(x.port||'')+'</td><td>'+esc(x.productType||'—')+'</td><td>'+esc(fmtCap(x.vehicleCapacity)||'—')+'</td><td>'+pmLoadTxt(x)+'</td><td>'+esc(x.transporterName||'—')+'</td><td>'+esc(x.driverPhone||'—')+'</td>'+pmManCell(x.registeredAt,x.registeredByName,x.entryManualAt)+pmManCell(x.arrivedAt,x.arrivedByName,x.gateInManualAt)+pmManCell(x.gateOut?x.gateOutAt:null,x.gateOutByName,x.gateOut?x.gateOutManualAt:'')+'<td>'+stat+'</td><td>'+(a?'<span style="color:var(--green);font-weight:700">✓</span>':'—')+'</td><td>'+(b?'<span style="color:var(--green);font-weight:700">✓</span>':'—')+'</td><td style="text-align:right">'+pmActions(x._id)+'</td></tr>';
    }).join('');
  } else if(pmRptTab==='pregate'){
    chips=pmChip('Awaiting IN',rows.filter(function(x){return x.status==='pregate'&&!x.gateOut;}).length,'awaitingin')+pmChip('Inside',rows.filter(function(x){return x.status!=='pregate'&&!x.gateOut;}).length,'inside')+pmChip('Out',rows.filter(function(x){return x.gateOut;}).length,'out')+pmChip('Total',rows.length,'total');
    head='<tr>'+chkTh+'<th>Vehicle</th><th>Port</th><th>Entry</th><th>Gate IN</th><th>Gate OUT</th><th>Status</th><th></th></tr>';
    body=(pmRptChip?rows.filter(function(_z){return pmRptChipMatch(_z,pmRptChip);}):rows).map(function(x){
      var stat=x.gateOut?'Out':(x.status==='pregate'?'<span style="color:var(--amber);font-weight:700">Awaiting IN</span>':'<span style="color:var(--teal);font-weight:700">Inside</span>');
      return '<tr>'+cb(x._id)+'<td class="veh">'+esc(x.vehicleNo)+'</td><td>'+esc(x.port||'')+'</td>'+pmManCell(x.registeredAt,x.registeredByName,x.entryManualAt)+pmManCell(x.arrivedAt,x.arrivedByName,x.gateInManualAt)+pmManCell(x.gateOut?x.gateOutAt:null,x.gateOutByName,x.gateOut?x.gateOutManualAt:'')+'<td>'+stat+'</td><td style="text-align:right">'+pmActions(x._id)+'</td></tr>';
    }).join('');
  } else if(pmRptTab==='loading'){
    var _ld=function(x){return !!x.loadingIn;}, _tl=function(x){return x.status==='arrived' && !x.gateOut && (x.allocCount||0)===0 && !x.fromDepo && !x.loadingIn;};
    chips=pmChip('To load',rows.filter(_tl).length,'toload')+pmChip('Loaded',rows.filter(_ld).length,'loaded')+pmChip('Total',rows.length,'total');
    head='<tr>'+chkTh+'<th>Vehicle</th><th>Port</th><th>Product</th><th>Cap</th><th>Load</th><th>Transporter</th><th>Gate IN</th><th>Loading IN</th><th>Loaded by</th><th>Status</th><th></th></tr>';
    body=(pmRptChip?rows.filter(function(_z){return pmRptChipMatch(_z,pmRptChip);}):rows).map(function(x){
      var stat=_ld(x)?'<span style="color:var(--green);font-weight:700">Loaded</span>':(_tl(x)?'<span style="color:var(--amber);font-weight:700">To load</span>':'<span style="color:var(--text3)">—</span>');
      return '<tr>'+cb(x._id)+'<td class="veh">'+esc(x.vehicleNo)+'</td><td>'+esc(x.port||'')+'</td><td>'+esc(x.productType||'—')+'</td><td>'+esc(fmtCap(x.vehicleCapacity)||'—')+'</td><td>'+pmLoadTxt(x)+'</td><td>'+esc(x.transporterName||'—')+'</td>'+pmManCell(x.arrivedAt,x.arrivedByName,x.gateInManualAt)+pmManCell(x.loadingInAt,x.loadingInByName,x.loadingInManualAt)+'<td>'+esc(x.loadingInByName||'—')+'</td><td>'+stat+'</td><td style="text-align:right">'+pmActions(x._id)+'</td></tr>';
    }).join('');
  } else if(pmRptTab==='alloc'){
    chips=pmChip('Running',rows.filter(function(x){return x.status==='allocated';}).length,'running')+pmChip('Completed',rows.filter(function(x){return x.status==='completed';}).length,'completed')+pmChip('Total',rows.length,'total');
    var sArr=rows.map(pmStops), mx=sArr.reduce(function(m,s){return Math.max(m,s.length);},0); if(mx<1)mx=1;
    var aHdr=''; for(var ci=0;ci<mx;ci++) aHdr+='<th>Allocation '+(ci+1)+'</th>';
    head='<tr>'+chkTh+'<th>Vehicle</th><th>Port</th><th>Product</th><th>Cap</th><th>BA</th><th>Trip</th><th>Realloc</th><th>Allocated by</th><th>Ended</th><th>Qty</th><th>Trip IN (reg)</th><th>Trip OUT (reg)</th><th>GRN</th>'+aHdr+'<th></th></tr>';
    body=(pmRptChip?rows.filter(function(_z){return pmRptChipMatch(_z,pmRptChip);}):rows).map(function(x,ri){
      var st=x.status==='completed'?'<span style="color:var(--green);font-weight:700">Completed</span>':(x.status==='allocated'?'<span style="color:var(--teal);font-weight:700">Running</span>':(x.status||''));
      var s=sArr[ri], cells='';
      for(var i=0;i<mx;i++){ if(s[i]){ cells+='<td><span class="veh" style="font-size:11px">'+esc(s[i].dest)+'</span><div class="pm-rsub">'+s[i].date+' · '+s[i].time+(s[i].net?(' · Bill Qty '+esc(s[i].net)):'')+'</div></td>'; } else cells+='<td style="color:var(--text3)">—</td>'; }
      var grn=(x.grnPhotoIds&&x.grnPhotoIds.length)?'<button class="pm-actbtn" onclick="pmViewGrn(\''+x._id+'\')">📷 '+x.grnPhotoIds.length+'</button>':'—';
      return '<tr>'+cb(x._id)+'<td class="veh">'+esc(x.vehicleNo)+'</td><td>'+esc(x.port||'')+'</td><td>'+esc(x.productType||'—')+'</td><td>'+esc(fmtCap(x.vehicleCapacity)||'—')+'</td><td>'+esc(x.ba||'—')+'</td><td>'+st+'</td><td>'+(x.reallocCount>0?('↻ '+x.reallocCount):'—')+'</td><td>'+esc(x.allocatedByName||'')+'</td>'+pmDTCell(x.endedAt,x.endedByName)+'<td>'+esc(x.tripQuantity||'—')+'</td><td>'+(x.tripInManualAt?esc(portManualFmt(x.tripInManualAt)):'—')+'</td><td>'+(x.tripOutManualAt?esc(portManualFmt(x.tripOutManualAt)):'—')+'</td><td>'+grn+'</td>'+cells+'<td style="text-align:right">'+pmActions(x._id)+'</td></tr>';
    }).join('');
  } else if(pmRptTab==='billing'){
    chips=pmChip('Pending',rows.filter(function(x){return x.status==='allocated'&&x.billStatus!=='billed';}).length,'billpending')+pmChip('Billed',rows.filter(function(x){return x.billStatus==='billed';}).length,'billed')+pmChip('Total',rows.length,'total');
    head='<tr>'+chkTh+'<th>Vehicle</th><th>Port</th><th>Product</th><th>Cap</th><th>BA</th><th>Destination</th><th>Invoice No</th><th>Gross</th><th>Tare</th><th>Bill Qty</th><th>Slip</th><th>Status</th><th>Billed by</th><th>Billed</th><th></th></tr>';
    body=(pmRptChip?rows.filter(function(_z){return pmRptChipMatch(_z,pmRptChip);}):rows).map(function(x){
      var dt=PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:(x.destinationType||'');
      var w=x.weighment||{}, billed=x.billStatus==='billed';
      var stTxt=billed?'<span style="color:var(--green);font-weight:700">Billed</span>':(x.rerouted?'<span style="color:var(--red);font-weight:700">Rerouted·pending</span>':(x.status==='allocated'?'Pending':'—'));
      var photo=(w.photoIds&&w.photoIds.length)?'<button class="pm-actbtn" onclick="pmViewRowPhotos(\''+x._id+'\')">📷 '+w.photoIds.length+'</button>':'—';
      return '<tr>'+cb(x._id)+'<td class="veh">'+esc(x.vehicleNo)+'</td><td>'+esc(x.port||'')+'</td><td>'+esc(x.productType||'—')+'</td><td>'+esc(fmtCap(x.vehicleCapacity)||'—')+'</td><td>'+esc(x.ba||'—')+'</td><td>'+esc(dt+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):''))+'</td><td>'+esc(x.customerInvoiceNo||'—')+'</td><td>'+esc(w.grossWeight||'—')+'</td><td>'+esc(w.tareWeight||'—')+'</td><td>'+esc(w.netWeight||'—')+'</td><td>'+photo+'</td><td>'+stTxt+'</td><td>'+esc(x.billedByName||'')+'</td>'+pmDTCell(billed?x.billedAt:null)+'<td style="text-align:right">'+pmActions(x._id)+'</td></tr>';
    }).join('');
  } else if(pmRptTab==='depo'){
    chips=pmChip('Inbound',rows.filter(function(x){return x.destinationType==='depo'&&!x.depoInSystemAt;}).length,'depoinbound')+pmChip('At depo',rows.filter(function(x){return x.depoStage==='arrived';}).length,'depoat')+pmChip('Departed',rows.filter(function(x){return x.depoStage==='departed';}).length,'depodeparted')+pmChip('Total',rows.length,'total');
    head='<tr>'+chkTh+'<th>Vehicle</th><th>Depo</th><th>Port</th><th>Product</th><th>IN system</th><th>IN manual</th><th>Onward dest</th><th>Bill</th><th>OUT system</th><th>OUT manual</th><th>Stage</th><th></th></tr>';
    body=(pmRptChip?rows.filter(function(_z){return pmRptChipMatch(_z,pmRptChip);}):rows).map(function(x){
      var billed=x.billStatus==='billed';
      var dt=(x.destinationType&&x.destinationType!=='depo')?((PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:x.destinationType)+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):'')):'—';
      var stage=x.depoStage==='departed'?'Departed':(x.depoStage==='arrived'?'<span style="color:var(--teal);font-weight:700">At depo</span>':'<span style="color:var(--amber);font-weight:700">Inbound</span>');
      var manIn=x.depoInManualAt?portManualFmt(x.depoInManualAt):'';
      var manOut=x.depoOutManualAt?portManualFmt(x.depoOutManualAt):'';
      return '<tr>'+cb(x._id)+'<td class="veh">'+esc(x.vehicleNo)+'</td><td>'+esc(x.depoName||'')+'</td><td>'+esc(x.port||'')+'</td><td>'+esc(x.productType||'—')+'</td>'+pmDTCell(x.depoInSystemAt,x.depoInByName)+'<td>'+(manIn?esc(manIn):'<span style="color:var(--text3)">—</span>')+'</td><td>'+esc(dt)+'</td><td>'+(billed?'<span style="color:var(--green);font-weight:700">✓</span>':'—')+'</td>'+pmDTCell(x.depoStage==='departed'?x.depoOutSystemAt:null,x.depoOutByName)+'<td>'+(manOut?esc(manOut):'<span style="color:var(--text3)">—</span>')+'</td><td>'+stage+'</td><td style="text-align:right">'+pmActions(x._id)+'</td></tr>';
    }).join('');
  } else if(pmRptTab==='ba'){
    chips=pmChip('Awaiting customer',rows.filter(function(x){return x.awaitingCustomer;}).length,'baawaiting')+pmChip('Assigned',rows.filter(function(x){return !x.awaitingCustomer && x.customerName;}).length,'baassigned')+pmChip('Total',rows.length,'total');
    head='<tr>'+chkTh+'<th>Vehicle</th><th>Port</th><th>BA</th><th>Customer</th><th>Billing Type</th><th>GST</th><th>Payment</th><th>Remark</th><th>Status</th><th>Assigned</th><th></th></tr>';
    body=(pmRptChip?rows.filter(function(_z){return pmRptChipMatch(_z,pmRptChip);}):rows).map(function(x){
      var stat=x.awaitingCustomer?'<span style="color:var(--amber);font-weight:700">Awaiting customer</span>':(x.customerName?'<span style="color:var(--green);font-weight:700">Assigned</span>':'—');
      return '<tr>'+cb(x._id)+'<td class="veh">'+esc(x.vehicleNo)+'</td><td>'+esc(x.port||'')+'</td><td>'+esc(x.ba||'—')+'</td><td>'+esc(x.customerName||'—')+'</td><td>'+esc(x.billingType||'—')+'</td><td>'+esc(x.gstType||'—')+'</td><td>'+esc(x.paymentStatus||'—')+'</td><td>'+esc(x.baRemark||'—')+'</td><td>'+stat+'</td>'+pmDTCell(x.customerAssignedAt,x.customerAssignedByName)+'<td style="text-align:right">'+pmActions(x._id)+'</td></tr>';
    }).join('');
  } else {
    chips=pmChip('In',rows.filter(function(x){return x.direction==='in';}).length,'stockin')+pmChip('Out',rows.filter(function(x){return x.direction==='out';}).length,'stockout')+pmChip('Total',rows.length,'total');
    head='<tr>'+chkTh+'<th>Tanker</th><th>Location</th><th>Dir</th><th>State</th><th>Transporter</th><th>Driver</th><th>Remarks</th><th>Time</th><th>By</th><th></th></tr>';
    body=(pmRptChip?rows.filter(function(_z){return pmRptChipMatch(_z,pmRptChip);}):rows).map(function(x){
      return '<tr>'+cb(x._id)+'<td class="veh">'+esc(x.tankerNo)+'</td><td>'+esc(x.location||'')+'</td><td>'+(x.direction==='out'?'OUT':'IN')+'</td><td>'+(x.state==='filled'?'Filled':'Empty')+'</td><td>'+esc(x.transporterName||'')+'</td><td>'+esc(x.driverPhone||'')+'</td><td>'+esc(x.remarks||'')+'</td><td>'+pt(x.at)+'</td><td>'+esc(x.byName||'')+'</td><td style="text-align:right">'+(pmCanDelete?'<button class="pm-actbtn del" onclick="pmDeleteStock(\''+x._id+'\')">🗑</button>':'—')+'</td></tr>';
    }).join('');
  }
  el.innerHTML='<div class="pm-chip">'+chips+'</div>'+(rows.length?('<div class="pm-tblwrap"><table class="pm-tbl"><thead>'+head+'</thead><tbody>'+body+'</tbody></table></div>'):'<div class="port-empty">No records for this filter.</div>');
  pmUpdateSelBar();
}
async function pmDeletePort(id){ if(!pmCanDelete){toast('No delete permission','var(--red)');return;} if(!confirm('Delete this record permanently? This cannot be undone.'))return; var d=await api('/api/port/delete','POST',{id:id}); if(d&&d.success){ pmPortRows=pmPortRows.filter(function(r){return r._id!==id;}); pmSelected.delete(id); toast('Deleted'); pmRptRenderBody(); } else toast((d&&d.error)||'Failed','var(--red)'); }
async function pmDeleteStock(id){ if(!pmCanDelete){toast('No delete permission','var(--red)');return;} if(!confirm('Delete this stock entry permanently?'))return; var d=await api('/api/port/stock/delete','POST',{id:id}); if(d&&d.success){ pmStockRows=pmStockRows.filter(function(r){return r._id!==id;}); pmSelected.delete(id); toast('Deleted'); pmRptRenderBody(); } else toast((d&&d.error)||'Failed','var(--red)'); }
function pmFetchPhoto(id, cb){ if(pmPhotoCache[id]){ cb(pmPhotoCache[id]); return; } api('/api/port/photo?id='+encodeURIComponent(id)).then(function(d){ if(d&&d.success){ pmPhotoCache[id]=d.data; cb(d.data); } }); }
function pmViewRowPhotos(id){
  var x=pmPortRows.find(function(r){return r._id===id;}); if(!x)return;
  var ids=(x.weighment&&x.weighment.photoIds)?x.weighment.photoIds:[];
  if(!ids.length){ toast('No weighment photo on this record','var(--amber)'); return; }
  portModal('Weighment slip · '+escapeHtml(x.vehicleNo), ids.map(function(pid){ return '<img class="pm-bigphoto" data-pid="'+escapeHtml(pid)+'" src="'+PX_BLANK+'" style="width:100%;border-radius:10px;margin-bottom:10px;background:var(--bg2);min-height:60px">'; }).join(''));
  setTimeout(function(){ var m=document.getElementById('portModal'); if(m)m.querySelectorAll('.pm-bigphoto').forEach(function(im){ pmFetchPhoto(im.getAttribute('data-pid'),function(d){im.src=d;}); }); },30);
}
function pmViewPhoto(id){ pmFetchPhoto(id,function(data){ portModal('Weighment slip','<img src="'+data+'" style="width:100%;border-radius:10px">'); }); }
function pmViewGrn(id){
  var x=pmPortRows.find(function(r){return r._id===id;}); if(!x)return;
  var ids=x.grnPhotoIds||[]; if(!ids.length){ toast('No GRN photo on this record','var(--amber)'); return; }
  portModal('GRN · '+escapeHtml(x.vehicleNo), ids.map(function(pid){ return '<img class="pm-bigphoto" data-pid="'+escapeHtml(pid)+'" src="'+PX_BLANK+'" style="width:100%;border-radius:10px;margin-bottom:10px;background:var(--bg2);min-height:60px">'; }).join(''));
  setTimeout(function(){ var m=document.getElementById('portModal'); if(m)m.querySelectorAll('.pm-bigphoto').forEach(function(im){ pmFetchPhoto(im.getAttribute('data-pid'),function(d){im.src=d;}); }); },30);
}
function pmVehHistory(id){
  var x=pmPortRows.find(function(r){return r._id===id;}); if(!x)return;
  var rows=(x.history||[]).map(function(e){
    var t=portTime(e.at), lbl, extra='';
    if(e.ev==='arrived') lbl='Arrived · '+(e.port||'');
    else if(e.ev==='gateout'){ lbl='Gate OUT'; if(e.manualAt) extra+='<div class="pm-rsub">reg: '+escapeHtml(portManualFmt(e.manualAt))+'</div>'; }
    else if(e.ev==='allocated'||e.ev==='rerouted'){
      lbl=(e.ev==='rerouted'?'Reallocated → ':'Allocated → ')+((PORTMETA[e.destType]?PORTMETA[e.destType].l:e.destType)||'')+' '+stripLocCodes(e.destName||'');
      var w=e.weighment||{};
      if(w.netWeight||w.grossWeight) extra+='<div class="pm-rsub">Gross '+escapeHtml(w.grossWeight||'—')+' · Tare '+escapeHtml(w.tareWeight||'—')+' · Bill Qty '+escapeHtml(w.netWeight||'—')+'</div>';
    }
    else if(e.ev==='customer-assigned'){ lbl='Customer → '+(e.customerName||''); var cd=[]; if(e.billingType)cd.push('Type '+e.billingType); if(e.gstType)cd.push('GST '+e.gstType); if(e.paymentStatus)cd.push('Pay '+e.paymentStatus); if(e.ba)cd.push('BA '+e.ba); if(cd.length)extra+='<div class="pm-rsub">'+escapeHtml(cd.join(' · '))+'</div>'; if(e.remark)extra+='<div class="pm-rsub">Remark: '+escapeHtml(e.remark)+'</div>'; }
    else if(e.ev==='billed'){ lbl='Billed'; var wb=e.weighment||{}; if(wb.netWeight||wb.grossWeight) extra+='<div class="pm-rsub">Gross '+escapeHtml(wb.grossWeight||'—')+' · Tare '+escapeHtml(wb.tareWeight||'—')+' · Bill Qty '+escapeHtml(wb.netWeight||'—')+'</div>'; if(wb.photoIds&&wb.photoIds.length) extra+='<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px">'+wb.photoIds.map(function(pid){return '<img class="pm-thumb" data-pid="'+escapeHtml(pid)+'" src="'+PX_BLANK+'" onclick="pmViewPhoto(\''+escapeHtml(pid)+'\')">';}).join('')+'</div>'; }
    else if(e.ev==='depo-in'){ lbl='Depo IN'+(e.depo?(' · '+e.depo):''); if(e.manualAt) extra+='<div class="pm-rsub">Manual: '+escapeHtml(portManualFmt(e.manualAt))+'</div>'; }
    else if(e.ev==='depo-out'){ lbl='Depo OUT'+(e.depo?(' · '+e.depo):''); if(e.manualAt) extra+='<div class="pm-rsub">Manual: '+escapeHtml(portManualFmt(e.manualAt))+'</div>'; }
    else if(e.ev==='reallocate-return') lbl='Sent back to allocate';
    else if(e.ev==='endtrip'){ lbl='Trip ended'; var te=[]; if(e.tripInManualAt)te.push('IN '+portManualFmt(e.tripInManualAt)); if(e.tripOutManualAt)te.push('OUT '+portManualFmt(e.tripOutManualAt)); if(e.tripQuantity)te.push('Qty '+e.tripQuantity); if(te.length) extra+='<div class="pm-rsub">'+escapeHtml(te.join(' · '))+'</div>'; }
    else if(e.ev==='registered'){ lbl='Registered · '+(e.port||''); if(e.manualAt) extra+='<div class="pm-rsub">reg: '+escapeHtml(portManualFmt(e.manualAt))+'</div>'; }
    else if(e.ev==='gatein'){ lbl='Gate IN'; if(e.manualAt) extra+='<div class="pm-rsub">reg: '+escapeHtml(portManualFmt(e.manualAt))+'</div>'; }
    else lbl=e.ev||'';
    return '<div style="padding:9px 0;border-bottom:1px solid var(--border-l)"><div style="display:flex;justify-content:space-between;gap:10px"><span style="font-weight:600;font-size:13px">'+escapeHtml(lbl)+'</span><span style="color:var(--text3);font-size:11px;white-space:nowrap">'+t+' · '+escapeHtml(e.by||'')+'</span></div>'+extra+'</div>';
  }).join('');
  portModal('History · '+escapeHtml(x.vehicleNo), rows||'<div class="port-empty">No history.</div>');
  setTimeout(function(){ var m=document.getElementById('portModal'); if(m)m.querySelectorAll('.pm-thumb').forEach(function(im){ pmFetchPhoto(im.getAttribute('data-pid'),function(d){im.src=d;}); }); },30);
}
/* Build the AoA + sheet name for the CURRENT report tab (shared by download + WhatsApp share). */
/* ============ VEHICLE JOURNEY (combined per-vehicle lifecycle) ============ */
/* Parse a system ISO instant into IST wall-clock ms (naive), for register-vs-system comparison. */
function pmSysIST(iso){ if(!iso)return null; try{ var p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(iso)); var o={}; p.forEach(function(x){o[x.type]=x.value;}); var hh=(o.hour==='24')?'00':o.hour; return Date.UTC(+o.year,+o.month-1,+o.day,+hh,+o.minute); }catch(e){ return null; } }
function pmManMs(str){ if(!str)return null; var m=String(str).match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/); if(!m)return null; return Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5]); }
function pmDurTxt(ms,signed){ if(ms==null||isNaN(ms))return ''; var neg=ms<0; var mins=Math.round(Math.abs(ms)/60000); var h=Math.floor(mins/60), mm=mins%60; var s=(h?(h+'h'):'')+((h&&mm)?' ':'')+((mm||!h)?(mm+'m'):''); return (signed?(neg?'-':'+'):'')+s; }
function pmVarFmt(reg,sys){ var r=pmManMs(reg), s=pmSysIST(sys); if(r==null||s==null)return ''; return pmDurTxt(r-s,true); }
function pmWaitFmt(pregateReg,gateReg){ var a=pmManMs(pregateReg), b=pmManMs(gateReg); if(a==null||b==null)return ''; return pmDurTxt(a-b,false); }
function pmManDate(str){ if(!str)return''; var m=String(str).match(/(\d{4})-(\d{2})-(\d{2})/); if(!m)return String(str); var mo=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return m[3]+' '+mo[(+m[2]-1)]+' '+m[1]; }
function pmManTime(str){ if(!str)return''; var m=String(str).match(/T(\d{2}):(\d{2})/); if(!m)return''; var h=+m[1],ap=h>=12?'PM':'AM',h12=h%12; if(h12===0)h12=12; return (h12<10?'0':'')+h12+':'+m[2]+' '+ap; }
/* Reconstruct the whole journey of one vehicle from its doc fields + history array. */
function pmJourney(x){
  x=x||{}; var legs=[], cur=null;
  (x.history||[]).forEach(function(e){
    if(e.ev==='allocated'||e.ev==='rerouted'){ cur={ type:(PORTMETA[e.destType]?PORTMETA[e.destType].l:(e.destType||'')), dest:stripLocCodes(e.destName||''), at:e.at, by:e.by||'', ba:e.ba||'', bill:null }; legs.push(cur); }
    else if(e.ev==='billed' && cur){ var w=e.weighment||{}; cur.bill={ at:e.at, by:e.by||'', net:w.netWeight||'', invoice:e.invoice||'' }; }
    /* 3 Nov: a reversed step drops out of the journey (Manage vehicle / Reverse / Reset) */
    else if((e.ev==='reversed' && e.step==='allocate') || e.ev==='reset-to-alloc'){ legs=[]; cur=null; }
    else if(e.ev==='reversed' && e.step==='realloc'){ legs.pop(); cur=legs.length?legs[legs.length-1]:null; }
    else if(e.ev==='reversed' && (e.step==='bill1'||e.step==='bill2')){ for(var bi=legs.length-1;bi>=0;bi--){ if(legs[bi].bill){ legs[bi].bill=null; break; } } }
  });
  if(legs.length){ var last=legs[legs.length-1]; if(!last.ba && x.ba) last.ba=x.ba; if(last.bill && !last.bill.invoice && x.customerInvoiceNo) last.bill.invoice=x.customerInvoiceNo; }
  return {
    _id:x._id,
    std:{ token:(x.tokenNo||x.tokenNo===0)&&x.tokenNo>0?x.tokenNo:'', veh:x.vehicleNo||'', port:x.port||'', product:x.productType||'', cap:fmtCap(x.vehicleCapacity), load:portLoadLabel(x), transporter:x.transporterName||'', phone:x.driverPhone||'' },
    gate:{ sysAt:x.registeredAt, regAt:x.entryManualAt, by:x.registeredByName||'', variation:pmVarFmt(x.entryManualAt,x.registeredAt) },
    pregate:{ sysAt:x.arrivedAt, regAt:x.gateInManualAt, by:x.arrivedByName||'', variation:pmVarFmt(x.gateInManualAt,x.arrivedAt), waiting:pmWaitFmt(x.gateInManualAt,x.entryManualAt) },
    loading:{ sysAt:x.loadingInAt||null, regAt:x.loadingInManualAt||'', by:x.loadingInByName||'' },
    legs:legs,
    depot:{ name:x.depoName||'', inSys:x.depoInSystemAt, inMan:x.depoInManualAt, inBy:x.depoInByName||'', outSys:x.depoOutSystemAt, outMan:x.depoOutManualAt, outBy:x.depoOutByName||'' },
    tripEnd:{ inMan:x.tripInManualAt, outMan:x.tripOutManualAt, sysAt:x.endedAt, by:x.endedByName||'', qty:x.tripQuantity||'' },
    hasDepot: !!(x.depoName || x.depoInSystemAt),
    customer:{ name:x.customerName||'', billingType:x.billingType||'', gstType:x.gstType||'', paymentStatus:x.paymentStatus||'', remark:x.baRemark||'', ba:x.ba||'', assignedAt:x.customerAssignedAt||null, awaiting:!!x.awaitingCustomer, by:x.customerAssignedByName||'' },
    hasCustomer: !!x.customerName,
    status: x.gateOut?'Out':(x.status==='pregate'?'Awaiting IN':(x.status==='completed'?'Completed':'Inside'))
  };
}
/* Sequenced one-row-per-vehicle AoA for Excel — reallocation blocks repeat to the max in the data; Trip End last. */
/* Column registry — the download respects the user's column-picker selection (opts). Standard block always stays. */
var PM_JN_SECTIONS=[['gate','Gate'],['pregate','Pre-Gate'],['alloc','Allocation & Billing'],['depot','Depot'],['customer','BA / Customer'],['tripEnd','Trip End']];
var PM_JN_DETAILS=[['sysTimes','System times'],['regTimes','Register times'],['variation','Variation & Waiting']];
function pmJnColsGet(){ var d={gate:1,pregate:1,alloc:1,depot:1,customer:1,tripEnd:1,sysTimes:1,regTimes:1,variation:1}; try{ var s=localStorage.getItem('wheelonJnCols'); if(s){ var o=JSON.parse(s)||{}; PM_JN_SECTIONS.concat(PM_JN_DETAILS).forEach(function(g){ d[g[0]]=o[g[0]]?1:0; }); } }catch(e){} return d; }
function pmJnColsSave(o){ try{ localStorage.setItem('wheelonJnCols',JSON.stringify(o)); }catch(e){} }
/* Shared column descriptors — used by both the on-screen journey table and the Excel export. */
function pmJourneyCols(opts, maxLegs){
  if(!maxLegs||maxLegs<1)maxLegs=1;
  var cols=[];
  function add(h,f){ cols.push({h:h,f:f}); }
  add('Token No',function(j){return j.std.token;}); add('Vehicle',function(j){return j.std.veh;}); add('Port',function(j){return j.std.port;}); add('Product',function(j){return j.std.product;}); add('Capacity',function(j){return j.std.cap;}); add('Load',function(j){return j.std.load;}); add('Transporter',function(j){return j.std.transporter;}); add('Driver Phone',function(j){return j.std.phone;});
  if(opts.gate){
    if(opts.sysTimes){ add('Gate Entry Date',function(j){return pmDateOnly(j.gate.sysAt);}); add('Gate Entry Time',function(j){return pmTimeOnly(j.gate.sysAt);}); }
    add('Registered By',function(j){return j.gate.by;});
    if(opts.regTimes){ add('Actual IN Date',function(j){return pmManDate(j.gate.regAt);}); add('Actual IN Time',function(j){return pmManTime(j.gate.regAt);}); }
    if(opts.variation) add('Gate Variation',function(j){return j.gate.variation;});
  }
  if(opts.pregate){
    if(opts.sysTimes){ add('Pre-Gate Date',function(j){return pmDateOnly(j.pregate.sysAt);}); add('Pre-Gate Time',function(j){return pmTimeOnly(j.pregate.sysAt);}); }
    if(opts.regTimes) add('Pre-Gate Register',function(j){return portManualFmt(j.pregate.regAt);});
    add('Pre-Gate By',function(j){return j.pregate.by;});
    if(opts.variation){ add('Pre-Gate Variation',function(j){return j.pregate.variation;}); add('Waiting',function(j){return j.pregate.waiting;}); }
    /* Loading (between Pre-Gate and Allocation) travels with the Pre-Gate section */
    if(opts.sysTimes){ add('Loading IN Date',function(j){return j.loading.sysAt?pmDateOnly(j.loading.sysAt):'';}); add('Loading IN Time',function(j){return j.loading.sysAt?pmTimeOnly(j.loading.sysAt):'';}); }
    if(opts.regTimes) add('Loading Register',function(j){return portManualFmt(j.loading.regAt);});
    add('Loading By',function(j){return j.loading.by;});
  }
  if(opts.alloc){
    for(var i=0;i<maxLegs;i++){ (function(i){ var L=(i===0?'Allocation':'Reallocation '+i);
      add(L+' Type',function(j){return j.legs[i]?j.legs[i].type:'';}); add(L+' Date',function(j){return j.legs[i]?pmDateOnly(j.legs[i].at):'';}); add(L+' Time',function(j){return j.legs[i]?pmTimeOnly(j.legs[i].at):'';}); add(L+' Location',function(j){return j.legs[i]?j.legs[i].dest:'';}); add(L+' BA',function(j){return j.legs[i]?j.legs[i].ba:'';}); add(L+(i===0?' Allocated By':' Reallocated By'),function(j){return j.legs[i]?j.legs[i].by:'';});
      add('Billing '+(i+1)+' Date',function(j){var b=j.legs[i]&&j.legs[i].bill;return (b&&b.at)?pmDateOnly(b.at):'';}); add('Billing '+(i+1)+' Time',function(j){var b=j.legs[i]&&j.legs[i].bill;return (b&&b.at)?pmTimeOnly(b.at):'';}); add('Billing '+(i+1)+' By',function(j){var b=j.legs[i]&&j.legs[i].bill;return b?b.by:'';}); add('Billing '+(i+1)+' Bill Qty',function(j){var b=j.legs[i]&&j.legs[i].bill;return b?b.net:'';}); add('Billing '+(i+1)+' Invoice',function(j){var b=j.legs[i]&&j.legs[i].bill;return b?b.invoice:'';});
    })(i); }
  }
  if(opts.depot){ add('Depot',function(j){return j.depot.name;}); add('Depot IN Date',function(j){return j.depot.inSys?pmDateOnly(j.depot.inSys):'';}); add('Depot IN Time',function(j){return j.depot.inSys?pmTimeOnly(j.depot.inSys):'';}); add('Depot IN By',function(j){return j.depot.inBy;}); add('Depot OUT Date',function(j){return j.depot.outSys?pmDateOnly(j.depot.outSys):'';}); add('Depot OUT Time',function(j){return j.depot.outSys?pmTimeOnly(j.depot.outSys):'';}); add('Depot OUT By',function(j){return j.depot.outBy;}); }
  if(opts.customer){ add('Customer',function(j){return j.customer.name;}); add('Billing Type',function(j){return j.customer.billingType;}); add('GST',function(j){return j.customer.gstType;}); add('Payment Status',function(j){return j.customer.paymentStatus;}); add('BA Remark',function(j){return j.customer.remark;}); add('Customer Assigned Date',function(j){return j.customer.assignedAt?pmDateOnly(j.customer.assignedAt):'';}); add('Customer Assigned Time',function(j){return j.customer.assignedAt?pmTimeOnly(j.customer.assignedAt):'';}); add('Customer Assigned By',function(j){return j.customer.by;}); }
  if(opts.tripEnd){ add('Customer IN Date',function(j){return pmManDate(j.tripEnd.inMan);}); add('Customer IN Time',function(j){return pmManTime(j.tripEnd.inMan);}); add('Customer OUT Date',function(j){return pmManDate(j.tripEnd.outMan);}); add('Customer OUT Time',function(j){return pmManTime(j.tripEnd.outMan);}); add('Trip End By',function(j){return j.tripEnd.by;}); add('Trip End Qty',function(j){return j.tripEnd.qty;}); }
  add('Status',function(j){return j.status;});
  return cols;
}
function pmJourneyAoa(rows, opts){
  opts=opts||pmJnColsGet();
  var js=rows.map(pmJourney);
  var maxLegs=js.reduce(function(m,j){return Math.max(m,j.legs.length);},0)||1;
  var cols=pmJourneyCols(opts,maxLegs);
  var aoa=[cols.map(function(c){return c.h;})];
  js.forEach(function(j){ aoa.push(cols.map(function(c){return c.f(j);})); });
  return aoa;
}
function pmJnColsOpen(){
  var c=pmJnColsGet();
  function rows(list){ return list.map(function(g){ return '<label class="jn-optrow"><input type="checkbox" class="jn-opt" data-k="'+g[0]+'" '+(c[g[0]]?'checked':'')+'><span>'+g[1]+'</span></label>'; }).join(''); }
  portModal('⚙ Choose report columns',
    '<div style="font-size:12px;color:var(--text3);margin-bottom:12px;line-height:1.5">Vehicle · Port · Product · Capacity · Load · Transporter · Driver Phone always stay (the fixed block). Tick the sections and detail columns — they show in the table below and in your download.</div>'+
    '<div style="font-weight:700;font-size:11px;letter-spacing:.5px;text-transform:uppercase;color:var(--text3);margin:2px 0 4px">Sections</div>'+rows(PM_JN_SECTIONS)+
    '<div style="font-weight:700;font-size:11px;letter-spacing:.5px;text-transform:uppercase;color:var(--text3);margin:12px 0 4px">Detail columns</div>'+rows(PM_JN_DETAILS)+
    '<button class="port-btn" style="margin-top:16px" onclick="pmJnColsApply()">✓ Apply to view</button>');
}
function pmJnColsApply(){
  var o={}; [].slice.call(document.querySelectorAll('.jn-opt')).forEach(function(x){ o[x.getAttribute('data-k')]=x.checked?1:0; });
  pmJnColsSave(o); pmJnStagePick=null;
  var m=document.getElementById('portModal'); if(m)m.style.display='none';
  try{ pmRptRenderBody(); toast('✓ Columns applied'); }catch(e){}
}
/* Download the journey report — "this view" honours the on-screen Waiting/Inside/Out filter; "full" is every vehicle in the current port/date/search. Both use the chosen columns. */
function pmJourneyDownload(full){
  if(typeof XLSX==='undefined'){ toast('Excel not loaded','var(--red)'); return; }
  var rows=pmRptFiltered();
  if(!full){ rows=rows.filter(function(x){ return pmJnMatchJ(x, pmJourney(x), pmJourneyFilter); }); }
  if(!rows.length){ toast('Nothing to download for this view','var(--amber)'); return; }
  try{ var aoa=pmJourneyAoa(rows, pmJnColsGet()); var wb=XLSX.utils.book_new(); pmAddSheet(wb,'Journey',aoa); XLSX.writeFile(wb,'Wheelon_journey_'+(full?'full':(pmJourneyFilter||'view'))+'_'+(pmRptDate||'all')+'.xlsx'); toast('✓ Downloaded '+rows.length+' vehicles'); }catch(e){ toast('Export failed','var(--red)'); }
}
/* Quick stage buttons — reveal columns cumulatively along the master flow. */
var PM_JN_STAGEBTN=[['complete','Complete'],['gate','Gate'],['pregate','Pre-Gate'],['alloc','Allocation'],['billing','Billing'],['depot','Depot'],['customer','BA'],['tripEnd','Trip End']];
var pmJnStagePick=null;
function pmJnDeriveStage(){ var c=pmJnColsGet(); if(c.gate&&c.pregate&&c.alloc&&c.depot&&c.customer&&c.tripEnd)return 'complete'; if(c.customer)return 'customer'; if(c.depot)return 'depot'; if(c.alloc)return 'alloc'; if(c.pregate)return 'pregate'; if(c.gate)return 'gate'; return ''; }
function pmJnStage(stage){
  var order=['gate','pregate','alloc','depot','customer','tripEnd'];
  var uptoMap={gate:0,pregate:1,alloc:2,billing:2,depot:3,customer:4,tripEnd:5,complete:5};
  var upto=uptoMap[stage]; if(upto==null)upto=5;
  var o={sysTimes:1,regTimes:1,variation:1};
  order.forEach(function(k,i){ o[k]= (i<=upto)?1:0; });
  pmJnColsSave(o); pmJnStagePick=stage;
  try{ pmRptRenderBody(); }catch(e){}
}
/* Select-all on the Journey tab — respects the on-screen Waiting/Inside/Out filter (safe for bulk delete). */
function pmJnToggleAll(on){
  var rows=pmRptFiltered();
  var sub=rows.filter(function(x){ return pmJnMatchJ(x, pmJourney(x), pmJourneyFilter); });
  if(on) sub.forEach(function(x){pmSelected.add(x._id);}); else sub.forEach(function(x){pmSelected.delete(x._id);});
  try{ pmRptRenderBody(); }catch(e){}
}
var pmJourneyFilter='all';
function pmJourneySetFilter(f){ pmJourneyFilter=f; pmRptRenderBody(); }
function pmJourneyCss(){ if(document.getElementById('jnCss'))return; var s=document.createElement('style'); s.id='jnCss'; s.textContent='.jn-counts{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 14px}.jn-count{flex:1 1 120px;min-width:108px;background:var(--white);border:1px solid var(--border);border-radius:10px;padding:11px 13px;cursor:pointer;transition:.15s;user-select:none}.jn-count:hover{border-color:var(--primary)}.jn-count.on{border-color:var(--primary);box-shadow:0 0 0 2px rgba(226,102,30,.16)}.jn-count b{display:block;font-family:Poppins,sans-serif;font-weight:700;font-size:22px;line-height:1;font-variant-numeric:tabular-nums}.jn-count span{font-size:10.5px;color:var(--text3);text-transform:uppercase;letter-spacing:.5px;font-weight:700}.jn-timeline{display:flex;flex-direction:column;gap:10px;max-height:64vh;overflow:auto}.jn-stage{border-left:3px solid var(--c);background:var(--bg2);border-radius:8px;padding:10px 12px}.jn-st-h{font-family:Poppins,sans-serif;font-weight:700;font-size:13px;color:var(--c);margin-bottom:6px}.jn-kv{display:flex;justify-content:space-between;gap:12px;font-size:12px;padding:2px 0}.jn-kv span{color:var(--text3);white-space:nowrap}.jn-kv b{font-weight:600;text-align:right}.jn-bill{margin-top:7px;font-size:11.5px;color:var(--teal,#0a7);background:var(--white);border:1px solid var(--border);border-radius:6px;padding:5px 8px}.jn-bill.pend{color:var(--amber)}.jn-optrow{display:flex;align-items:center;gap:9px;padding:7px 2px;font-size:13.5px;cursor:pointer}.jn-optrow input{width:15px;height:15px;accent-color:var(--primary)}.jn-optrow span{font-weight:600}.jn-funnel{background:var(--white);border:1px solid var(--border);border-radius:12px;padding:13px 16px;margin:0 0 14px}.jn-funnel-h{font-family:Poppins,sans-serif;font-weight:700;font-size:12px;color:var(--text2);margin-bottom:11px}.jn-frow{display:flex;align-items:center;gap:10px;margin:0 -6px 5px;padding:3px 6px;border-radius:7px;cursor:pointer;transition:background .12s}.jn-frow:last-child{margin-bottom:0}.jn-frow:hover{background:var(--bg2)}.jn-frow.on{background:var(--bg2);box-shadow:inset 3px 0 0 var(--primary)}.jn-flabel{width:86px;font-size:11.5px;font-weight:600;color:var(--text3);flex:0 0 auto}.jn-fbar-wrap{flex:1;background:var(--bg2);border-radius:6px;height:18px;min-width:50px;overflow:hidden}.jn-fbar{display:block;height:100%;border-radius:6px;min-width:3px;transition:width .4s ease}.jn-fval{width:46px;text-align:right;font-weight:700;font-size:13px;font-variant-numeric:tabular-nums;flex:0 0 auto}.jn-strip{display:flex;align-items:center;gap:0;flex-wrap:nowrap}.jn-step{font-size:9px;font-weight:700;letter-spacing:.2px;padding:3px 6px;border:1px solid var(--border);border-radius:5px;color:var(--text3);white-space:nowrap;background:var(--white)}.jn-step.on{color:#fff}.jn-sep{width:7px;height:2px;background:var(--border);flex:0 0 auto}.jn-sep.on{background:var(--teal,#0a7d6b)}.jn-controls{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;align-items:center;margin:0 0 8px}.jn-cap{font-size:11.5px;color:var(--text3);margin:0 0 8px;text-align:right}.jn-wide{overflow-x:auto}.jn-tbl{min-width:100%}.jn-tbl th,.jn-tbl td{white-space:nowrap}.jn-vlink{color:var(--primary);font-weight:700;cursor:pointer;text-decoration:underline}.jn-stagebar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 12px}.jn-stagebar .lbl{font-size:11px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.5px;margin-right:4px}.jn-stagebtn{font-family:inherit;font-size:12px;font-weight:600;padding:6px 13px;border:1px solid var(--border);border-radius:100px;background:var(--white);color:var(--text2);cursor:pointer;transition:.12s;white-space:nowrap}.jn-stagebtn:hover{border-color:var(--primary);color:var(--primary)}.jn-stagebtn.on{background:var(--primary);border-color:var(--primary);color:#fff}.pm-stat-btn{cursor:pointer;transition:.12s}.pm-stat-btn:hover{filter:brightness(.97)}.pm-stat-btn.on{box-shadow:0 0 0 2px var(--primary);border-radius:10px}'; document.head.appendChild(s); }
var PM_JN_STAGES=[['Gate','#0e6b7a'],['Pre-Gate','#1c8a83'],['Loading','#2a9d8f'],['Allocation','#3f8f5f'],['Billing','#a8792f'],['Depot','#c26a2a'],['BA','#7b5cd6'],['Trip End','#a8453a']];
/* Which of the stages each vehicle has cleared (aligned to PM_JN_STAGES). */
function pmStageDone(j){ return [ true, !!j.pregate.sysAt, !!(j.loading&&j.loading.sysAt), j.legs.length>0, j.legs.some(function(l){return l.bill;}), j.hasDepot, !!j.hasCustomer, !!j.tripEnd.sysAt ]; }
function pmStageStrip(j){
  var d=pmStageDone(j), out='';
  PM_JN_STAGES.forEach(function(s,i){
    if(i) out+='<span class="jn-sep'+(d[i]?' on':'')+'"></span>';
    out+='<span class="jn-step'+(d[i]?' on':'')+'"'+(d[i]?(' style="background:'+s[1]+';border-color:'+s[1]+'"'):'')+' title="'+s[0]+(d[i]?' — done':' — pending')+'">'+s[0]+'</span>';
  });
  return '<div class="jn-strip">'+out+'</div>';
}
/* Does a vehicle match the active dashboard filter (count cards + funnel stages)? */
function pmJnMatchJ(x,j,filter){
  switch(filter){
    case 'waiting': return x.status==='pregate' && !x.gateOut;
    case 'inside': return x.status!=='pregate' && !x.gateOut;
    case 'out': return !!x.gateOut;
    case 'markedin': return !!x.arrivedAt;
    case 'loaded': return !!x.loadingInAt;
    case 'allocated': return j.legs.length>0;
    case 'billed': return j.legs.some(function(l){return l.bill;});
    case 'atdepot': return !!x.depoInSystemAt;
    case 'customerassigned': return !!x.customerName;
    case 'tripended': return !!x.endedAt;
    default: return true;
  }
}
function pmJourneyRenderBody(el){
  pmJourneyCss();
  var rows=pmRptFiltered();
  var jsAll=rows.map(pmJourney);
  var wi=[],ins=[],ou=[];
  rows.forEach(function(x,i){ if(x.gateOut)ou.push(i); else if(x.status==='pregate')wi.push(i); else ins.push(i); });
  var C=[['all','Total',rows.length],['waiting','Waiting IN',wi.length],['inside','Inside',ins.length],['out','Out',ou.length]];
  var chips=C.map(function(c){return '<div class="jn-count '+(pmJourneyFilter===c[0]?'on':'')+'" onclick="pmJourneySetFilter(\''+c[0]+'\')"><b>'+c[2]+'</b><span>'+c[1]+'</span></div>';}).join('');
  /* Journey funnel — vehicles that have cleared each stage; each bar filters the table. */
  var cnt=PM_JN_STAGES.map(function(){return 0;});
  jsAll.forEach(function(j){ var d=pmStageDone(j); for(var i=0;i<PM_JN_STAGES.length;i++) if(d[i]) cnt[i]++; });
  var labels=['Registered','Marked IN','Loaded','Allocated','Billed','At Depot','BA / Customer','Trip Ended'];
  var fkeys=['all','markedin','loaded','allocated','billed','atdepot','customerassigned','tripended'];
  var fmax=Math.max(1,cnt[0]);
  var funnel='<div class="jn-funnel"><div class="jn-funnel-h">📊 Journey funnel — tap a stage to see those vehicles</div>'+PM_JN_STAGES.map(function(s,i){ var pct=Math.round(cnt[i]/fmax*100); return '<div class="jn-frow'+(pmJourneyFilter===fkeys[i]?' on':'')+'" onclick="pmJourneySetFilter(\''+fkeys[i]+'\')" title="Show '+labels[i]+' vehicles"><span class="jn-flabel">'+labels[i]+'</span><span class="jn-fbar-wrap"><span class="jn-fbar" style="width:'+pct+'%;background:'+s[1]+'"></span></span><span class="jn-fval">'+cnt[i]+'</span></div>'; }).join('')+'</div>';
  var _act=pmJnStagePick||pmJnDeriveStage();
  var stagebar='<div class="jn-stagebar"><span class="lbl">Show columns</span>'+PM_JN_STAGEBTN.map(function(b){return '<button class="jn-stagebtn'+(_act===b[0]?' on':'')+'" onclick="pmJnStage(\''+b[0]+'\')">'+b[1]+'</button>';}).join('')+'</div>';
  var controls='<div class="jn-controls"><button class="btn" onclick="pmJnColsOpen()">⚙ Choose columns</button><button class="btn btn-primary" onclick="pmJourneyDownload(false)">⬇ Download this view</button><button class="btn" onclick="pmJourneyDownload(true)">⬇ Download full report</button></div>';
  /* Full journey table (same columns as the Excel), respecting the chosen columns. */
  var idx=[]; rows.forEach(function(x,i){ if(pmJnMatchJ(x, jsAll[i], pmJourneyFilter)) idx.push(i); });
  var opts=pmJnColsGet();
  var maxLegs=jsAll.reduce(function(m,j){return Math.max(m,j.legs.length);},0)||1;
  var cols=pmJourneyCols(opts,maxLegs);
  var tokenCol=cols[0];    // Token No (frozen Vehicle column is rendered explicitly below)
  var rest=cols.slice(2);  // cols[1] is Vehicle (its own frozen column); rest = everything after it
  var CAP=300, capped=idx.length>CAP, showIdx=idx.slice(0,CAP);
  var allSel = idx.length>0 && idx.every(function(i){return pmSelected.has(rows[i]._id);});
  var selAll = pmCanDelete? ('<input type="checkbox" '+(allSel?'checked':'')+' onchange="pmJnToggleAll(this.checked)" style="margin-right:6px;vertical-align:middle"> '):'';
  var head='<tr><th class="pm-frz">'+selAll+'Vehicle</th><th>'+escapeHtml(tokenCol.h)+'</th><th>Journey</th>'+rest.map(function(c){return '<th>'+escapeHtml(c.h)+'</th>';}).join('')+'<th></th></tr>';
  var body=showIdx.length? showIdx.map(function(ri){ var j=jsAll[ri], id=rows[ri]._id;
    var cb = pmCanDelete? ('<input type="checkbox" class="pm-chk" '+(pmSelected.has(id)?'checked':'')+' onchange="pmToggleSel(\''+id+'\',this.checked)" style="margin-right:6px;vertical-align:middle"> '):'';
    return '<tr><td class="pm-frz">'+cb+'<a class="jn-vlink" onclick="pmJourneyView(\''+id+'\')">'+escapeHtml(j.std.veh)+'</a></td>'+
      '<td>'+escapeHtml(tokenCol.f(j)||'')+'</td>'+
      '<td>'+pmStageStrip(j)+'</td>'+
      rest.map(function(c){ return '<td>'+escapeHtml(c.f(j)||'')+'</td>'; }).join('')+
      '<td style="text-align:right;white-space:nowrap">'+(pmCanDelete?('<button class="pm-actbtn del" onclick="pmDeletePort(\''+id+'\')">🗑</button> '):'')+'<button class="pm-actbtn" onclick="pmJourneyView(\''+id+'\')">🧭</button></td></tr>';
  }).join('') : '<tr><td colspan="'+(rest.length+4)+'" style="color:var(--text3);padding:16px">No vehicles for this filter.</td></tr>';
  var capNote=capped?'<div class="jn-cap">Showing first '+CAP+' of '+idx.length+' on screen — narrow with the filters above, or use Download for every row.</div>':'';
  el.innerHTML='<div class="jn-counts">'+chips+'</div>'+funnel+stagebar+controls+capNote+'<div class="pm-tblwrap jn-wide"><table class="pm-tbl jn-tbl"><thead>'+head+'</thead><tbody>'+body+'</tbody></table></div>';
  try{ pmUpdateSelBar(); }catch(e){}
}
function pmJourneyView(id){
  var x=(pmPortRows||[]).find(function(r){return r._id===id;}); if(!x)return;
  var j=pmJourney(x);
  function kv(l,v){ return v? '<div class="jn-kv"><span>'+l+'</span><b>'+escapeHtml(v)+'</b></div>':''; }
  function sr(sys,man){ var s=sys?portTime(sys):'', r=man?portManualFmt(man):''; return ((s?('sys '+s):'')+((s&&r)?'  ·  ':'')+(r?('reg '+r):''))||'—'; }
  var h='';
  h+='<div class="jn-stage" style="--c:#0e6b7a"><div class="jn-st-h">🚪 Gate</div>'+kv('Entry (system)',j.gate.sysAt?portTime(j.gate.sysAt):'')+kv('Actual IN (register)',j.gate.regAt?portManualFmt(j.gate.regAt):'')+kv('Variation reg−sys',j.gate.variation)+kv('Registered by',j.gate.by)+'</div>';
  h+='<div class="jn-stage" style="--c:#1c8a83"><div class="jn-st-h">🛂 Pre-Gate</div>'+kv('Marked IN (system)',j.pregate.sysAt?portTime(j.pregate.sysAt):'')+kv('Register',j.pregate.regAt?portManualFmt(j.pregate.regAt):'')+kv('Variation reg−sys',j.pregate.variation)+kv('Waiting at gate',j.pregate.waiting)+kv('By',j.pregate.by)+'</div>';
  if(!j.legs.length){ h+='<div class="jn-stage" style="--c:#3f8f5f"><div class="jn-st-h">📦 Allocation</div><div class="jn-kv"><span>Not allocated yet</span><b>—</b></div></div>'; }
  j.legs.forEach(function(lg,i){ var b=lg.bill||{};
    h+='<div class="jn-stage" style="--c:'+(i===0?'#3f8f5f':'#8a6d3b')+'"><div class="jn-st-h">'+(i===0?'📦 Allocation':'↻ Reallocation '+i)+'</div>'+kv('Destination',(lg.type||'')+(lg.dest?(' · '+lg.dest):''))+kv('When',lg.at?portTime(lg.at):'')+kv('BA',lg.ba)+kv((i===0?'Allocated by':'Reallocated by'),lg.by)+(b.at?'<div class="jn-bill">🧾 Billing '+(i+1)+' — '+escapeHtml(portTime(b.at))+(b.by?(' · '+escapeHtml(b.by)):'')+(b.net?('  ·  Net '+escapeHtml(b.net)):'')+(b.invoice?('  ·  Inv '+escapeHtml(b.invoice)):'')+'</div>':'<div class="jn-bill pend">🧾 Billing pending</div>')+'</div>';
  });
  if(j.hasDepot){ h+='<div class="jn-stage" style="--c:#c26a2a"><div class="jn-st-h">🏬 Depot'+(j.depot.name?(' · '+escapeHtml(j.depot.name)):'')+'</div>'+kv('IN',sr(j.depot.inSys,j.depot.inMan))+kv('IN by',j.depot.inBy)+kv('OUT',sr(j.depot.outSys,j.depot.outMan))+kv('OUT by',j.depot.outBy)+'</div>'; }
  if(j.tripEnd.sysAt||j.tripEnd.inMan||j.tripEnd.outMan){ h+='<div class="jn-stage" style="--c:#a8453a"><div class="jn-st-h">✅ Trip End · customer premise</div>'+kv('Customer IN',j.tripEnd.inMan?portManualFmt(j.tripEnd.inMan):'')+kv('Customer OUT',j.tripEnd.outMan?portManualFmt(j.tripEnd.outMan):'')+kv('Quantity',j.tripEnd.qty)+kv('Closed by',j.tripEnd.by)+'</div>'; }
  portModal('🧭 '+escapeHtml(j.std.veh)+' — full journey', '<div class="jn-timeline">'+h+'</div>');
}
function pmBuildTabAoa(){
  var rows=pmRptFiltered(), aoa=[], name=pmRptTab;
  if(pmRptTab==='journey'){ aoa=pmJourneyAoa(rows); }
  else if(pmRptTab==='gate'){ aoa=[['Vehicle','Port','Product Type','Capacity','Load','Transporter','Driver Phone','Entry Date','Entry Time','Registered By','In Date','In Time','In By','Out Date','Out Time','Out By','Status','Allocation','Billing','Remarks','Entry (register)','IN (register)','OUT (register)']]; rows.forEach(function(x){ var a=(x.allocCount>0)||x.status==='allocated'||x.status==='completed'; aoa.push([x.vehicleNo,x.port||'',x.productType||'',fmtCap(x.vehicleCapacity),portLoadLabel(x),x.transporterName||'',x.driverPhone||'',pmDateOnly(x.registeredAt),pmTimeOnly(x.registeredAt),x.registeredByName||'',pmDateOnly(x.arrivedAt),pmTimeOnly(x.arrivedAt),x.arrivedByName||'',x.gateOut?pmDateOnly(x.gateOutAt):'',x.gateOut?pmTimeOnly(x.gateOutAt):'',x.gateOutByName||'',(x.gateOut?'Out':(x.status==='pregate'?'Awaiting IN':'Inside')),a?'Done':'Pending',x.billStatus==='billed'?'Done':'Pending',x.remarks||'',portManualFmt(x.entryManualAt),portManualFmt(x.gateInManualAt),portManualFmt(x.gateOutManualAt)]); }); }
  else if(pmRptTab==='pregate'){ aoa=[['Vehicle','Port','Entry Date','Entry Time','Entry (register)','Registered By','Gate IN Date','Gate IN Time','Gate IN (register)','Gate IN By','Gate OUT Date','Gate OUT Time','Gate OUT (register)','Gate OUT By','Status']]; rows.forEach(function(x){ aoa.push([x.vehicleNo,x.port||'',pmDateOnly(x.registeredAt),pmTimeOnly(x.registeredAt),portManualFmt(x.entryManualAt),x.registeredByName||'',pmDateOnly(x.arrivedAt),pmTimeOnly(x.arrivedAt),portManualFmt(x.gateInManualAt),x.arrivedByName||'',x.gateOut?pmDateOnly(x.gateOutAt):'',x.gateOut?pmTimeOnly(x.gateOutAt):'',portManualFmt(x.gateOutManualAt),x.gateOutByName||'',(x.gateOut?'Out':(x.status==='pregate'?'Awaiting IN':'Inside'))]); }); }
  else if(pmRptTab==='loading'){ aoa=[['Vehicle','Port','Product Type','Capacity','Load','Transporter','Driver Phone','Gate IN Date','Gate IN Time','Gate IN (register)','Loading IN Date','Loading IN Time','Loading IN (register)','Loaded By','Status']]; rows.forEach(function(x){ var ld=!!x.loadingIn, tl=(x.status==='arrived'&&!x.gateOut&&(x.allocCount||0)===0&&!x.fromDepo&&!x.loadingIn); aoa.push([x.vehicleNo,x.port||'',x.productType||'',fmtCap(x.vehicleCapacity)||'',pmLoadTxt(x),x.transporterName||'',x.driverPhone||'',pmDateOnly(x.arrivedAt),pmTimeOnly(x.arrivedAt),portManualFmt(x.gateInManualAt),ld?pmDateOnly(x.loadingInAt):'',ld?pmTimeOnly(x.loadingInAt):'',portManualFmt(x.loadingInManualAt),x.loadingInByName||'',(ld?'Loaded':(tl?'To load':'—'))]); }); }
  else if(pmRptTab==='alloc'){ aoa=pmAllocAoa(rows); }
  else if(pmRptTab==='billing'){ var sB=rows.map(pmStops), scb=pmStopColumns(sB); aoa=[['Vehicle','Port','BA','Customer','Billing Type','GST','Pay Status','Product Type','Capacity','Destination','Bill Status','Customer Invoice','Gross','Tare','Bill Qty','Billed By','Billed At','Rerouted'].concat(scb)]; rows.forEach(function(x,ri){ var billed=x.billStatus==='billed'; var w=x.weighment||{}; var dt=(PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:(x.destinationType||''))+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):''); var row=[x.vehicleNo,x.port||'',x.ba||'',x.customerName||'',x.billingType||'',x.gstType||'',x.paymentStatus||'',x.productType||'',fmtCap(x.vehicleCapacity),dt,(billed?'Billed':(x.rerouted?'Rerouted-Pending':(x.status==='allocated'?'Pending':'-'))),x.customerInvoiceNo||'',w.grossWeight||'',w.tareWeight||'',w.netWeight||'',x.billedByName||'',billed?pmXlsTime(x.billedAt):'',x.rerouted?'Yes':'No']; for(var i=0;i<scb.length;i++)row.push(sB[ri][i]?pmStopCell(sB[ri][i]):''); aoa.push(row); }); }
  else if(pmRptTab==='depo'){ aoa=[['Vehicle','Depo','Port','Product Type','Capacity','IN System Date','IN System Time','IN Manual','Onward Destination','Bill Status','OUT System Date','OUT System Time','OUT Manual','Stage','IN By','OUT By']]; rows.forEach(function(x){ var billed=x.billStatus==='billed'; var dt=(x.destinationType&&x.destinationType!=='depo')?((PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:x.destinationType)+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):'')):''; var stage=x.depoStage==='departed'?'Departed':(x.depoStage==='arrived'?'At depo':'Inbound'); aoa.push([x.vehicleNo,x.depoName||'',x.port||'',x.productType||'',fmtCap(x.vehicleCapacity),x.depoInSystemAt?pmDateOnly(x.depoInSystemAt):'',x.depoInSystemAt?pmTimeOnly(x.depoInSystemAt):'',x.depoInManualAt?portManualFmt(x.depoInManualAt):'',dt,billed?'Billed':'Pending',x.depoOutSystemAt?pmDateOnly(x.depoOutSystemAt):'',x.depoOutSystemAt?pmTimeOnly(x.depoOutSystemAt):'',x.depoOutManualAt?portManualFmt(x.depoOutManualAt):'',stage,x.depoInByName||'',x.depoOutByName||'']); }); }
  else if(pmRptTab==='ba'){ aoa=[['Vehicle','Port','BA','Customer','Billing Type','GST','Payment Status','Remark','Status','Assigned Date','Assigned Time','Assigned By']]; rows.forEach(function(x){ aoa.push([x.vehicleNo,x.port||'',x.ba||'',x.customerName||'',x.billingType||'',x.gstType||'',x.paymentStatus||'',x.baRemark||'',(x.awaitingCustomer?'Awaiting customer':(x.customerName?'Assigned':'')),x.customerAssignedAt?pmDateOnly(x.customerAssignedAt):'',x.customerAssignedAt?pmTimeOnly(x.customerAssignedAt):'',x.customerAssignedByName||'']); }); }
  else { aoa=[['Tanker','Location','Direction','State','Transporter','Driver Contact','Remarks','Date','Time','By']]; rows.forEach(function(x){ aoa.push([x.tankerNo,x.location||'',(x.direction==='out'?'OUT':'IN'),(x.state==='filled'?'Filled':'Empty'),x.transporterName||'',x.driverPhone||'',x.remarks||'',pmDateOnly(x.at),pmTimeOnly(x.at),x.byName||'']); }); }
  return { aoa:aoa, name:name };
}
function pmTabFilename(name){ return 'Wheelon_'+name+'_'+(pmRptDate||'all')+(pmRptPort?('_'+pmRptPort):'')+'.xlsx'; }
function pmExportTab(){
  if(typeof XLSX==='undefined'){ toast('Excel not loaded','var(--red)'); return; }
  try{ var b=pmBuildTabAoa(); var wb=XLSX.utils.book_new(); pmAddSheet(wb,b.name,b.aoa); XLSX.writeFile(wb,pmTabFilename(b.name)); toast('✓ Downloaded'); }catch(e){ toast('Export failed','var(--red)'); }
}
/* Build the current tab's Excel as an in-memory File (for navigator.share). Returns null on failure. */
function pmTabExcelFile(){
  if(typeof XLSX==='undefined') return null;
  try{
    var b=pmBuildTabAoa(); var wb=XLSX.utils.book_new(); pmAddSheet(wb,b.name,b.aoa);
    var out=XLSX.write(wb,{type:'array',bookType:'xlsx'});
    var type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    var blob=new Blob([out],{type:type});
    var fn=pmTabFilename(b.name);
    return { file:new File([blob],fn,{type:type}), filename:fn };
  }catch(e){ return null; }
}
function pmRptTabLabel(){ var m={journey:'Vehicle Journey',gate:'Gate',pregate:'Pre Gate',loading:'Loading',alloc:'Allocation',billing:'Billing',ba:'BA',depo:'Depo',stock:'Stock Point'}; return m[pmRptTab]||pmRptTab; }
/* Build a readable WhatsApp text summary of the current report tab (counts + up to 30 rows). */
function pmShareText(){
  var rows=pmRptFiltered();
  var portNote=pmRptPort||'All ports', dateNote=pmRptDate||'All dates';
  var L=[]; L.push('*WHEELON — '+pmRptTabLabel()+' Report*'); L.push('Port: '+portNote+'  |  '+dateNote); L.push('');
  var CAP=30;
  if(pmRptTab==='journey'){
    var wI=rows.filter(function(x){return x.status==='pregate'&&!x.gateOut;}).length, ins=rows.filter(function(x){return x.status!=='pregate'&&!x.gateOut;}).length, ou=rows.filter(function(x){return x.gateOut;}).length;
    L.push('Waiting IN: '+wI+'   Inside: '+ins+'   Out: '+ou+'   Total: '+rows.length); L.push('');
    rows.slice(0,CAP).forEach(function(x){ var j=pmJourney(x); var last=j.legs.length?j.legs[j.legs.length-1]:null; L.push('• '+j.std.veh+' — '+j.status+(j.legs.length?(' · ↻'+j.legs.length):'')+(last?(' → '+last.type+(last.dest?(' '+last.dest):'')):'')); });
  } else if(pmRptTab==='gate'){
    var inside=rows.filter(function(x){return !x.gateOut;}).length, out=rows.filter(function(x){return x.gateOut;}).length;
    L.push('Inside: '+inside+'   Out: '+out+'   Total: '+rows.length); L.push('');
    rows.slice(0,CAP).forEach(function(x){ var a=(x.allocCount>0)||x.status==='allocated'||x.status==='completed'; L.push('• '+x.vehicleNo+' — '+(x.gateOut?('OUT '+pmTimeOnly(x.gateOutAt)):('INSIDE '+pmTimeOnly(x.arrivedAt)))+(a?' ✓Alloc':'')+(x.billStatus==='billed'?' ✓Bill':'')); });
  } else if(pmRptTab==='alloc'){
    var run=rows.filter(function(x){return x.status==='allocated';}).length, comp=rows.filter(function(x){return x.status==='completed';}).length;
    L.push('Running: '+run+'   Completed: '+comp+'   Total: '+rows.length); L.push('');
    rows.slice(0,CAP).forEach(function(x){ var s=pmStops(x); var last=s.length?s[s.length-1].dest:'—'; L.push('• '+x.vehicleNo+' — '+(x.status==='completed'?'Completed':(x.status==='allocated'?'Running':(x.status||'—')))+' → '+last+(x.reallocCount>0?(' (↻'+x.reallocCount+')'):'')); });
  } else if(pmRptTab==='loading'){
    var ldd=rows.filter(function(x){return !!x.loadingIn;}).length, tld=rows.filter(function(x){return x.status==='arrived'&&!x.gateOut&&(x.allocCount||0)===0&&!x.fromDepo&&!x.loadingIn;}).length;
    L.push('To load: '+tld+'   Loaded: '+ldd+'   Total: '+rows.length); L.push('');
    rows.slice(0,CAP).forEach(function(x){ L.push('• '+x.vehicleNo+' — '+(x.loadingIn?('Loaded '+pmTimeOnly(x.loadingInAt)+(x.loadingInByName?(' · '+x.loadingInByName):'')):'To load')); });
  } else if(pmRptTab==='billing'){
    var billed=rows.filter(function(x){return x.billStatus==='billed';}).length, pend=rows.length-billed;
    L.push('Billed: '+billed+'   Pending: '+pend+'   Total: '+rows.length); L.push('');
    rows.slice(0,CAP).forEach(function(x){ var isB=x.billStatus==='billed'; L.push('• '+x.vehicleNo+' — '+(isB?('Billed '+pmTimeOnly(x.billedAt)):(x.rerouted?'Rerouted-Pending':'Pending'))); });
  } else if(pmRptTab==='depo'){
    var dAt=rows.filter(function(x){return x.depoStage==='arrived';}).length, dOut=rows.filter(function(x){return x.depoStage==='departed';}).length, dIn=rows.filter(function(x){return x.destinationType==='depo'&&!x.depoInSystemAt;}).length;
    L.push('Inbound: '+dIn+'   At depo: '+dAt+'   Departed: '+dOut+'   Total: '+rows.length); L.push('');
    rows.slice(0,CAP).forEach(function(x){ var stg=x.depoStage==='departed'?'Departed':(x.depoStage==='arrived'?'At depo':'Inbound'); L.push('• '+x.vehicleNo+' — '+stg+(x.depoInSystemAt?(' · IN '+pmTimeOnly(x.depoInSystemAt)):'')+(x.billStatus==='billed'?' ✓Bill':'')); });
  } else {
    var iN=rows.filter(function(x){return x.direction==='in';}).length, oU=rows.filter(function(x){return x.direction==='out';}).length;
    L.push('In: '+iN+'   Out: '+oU+'   Total: '+rows.length); L.push('');
    rows.slice(0,CAP).forEach(function(x){ L.push('• '+x.tankerNo+' — '+(x.direction==='out'?'OUT':'IN')+' · '+(x.state==='filled'?'Filled':'Empty')+' · '+(x.location||'')+(x.transporterName?(' · '+x.transporterName):'')); });
  }
  if(rows.length>CAP) L.push('…and '+(rows.length-CAP)+' more (see attached Excel)');
  L.push(''); L.push('— Wheelon Fleet');
  return L.join('\n');
}
/* Share the current report tab on WhatsApp.
   1) Phones that support it (iPhone, and Android in a normal browser): native share sheet WITH the Excel
      file attached — pick WhatsApp and the file goes as a real attachment.
   2) Android app (Median) & desktop: the Excel is briefly hosted on our own server and the WhatsApp
      message carries the summary + a tap-to-download link to the full Excel (recipient gets the real file).
      Desktop also downloads the Excel locally if a link could not be created. */
async function pmShareWhatsApp(){
  if(!pmRptFiltered().length){ toast('Nothing to share on this tab','var(--amber)'); return; }
  if(typeof XLSX==='undefined'){ toast('Excel not loaded','var(--red)'); return; }
  var XLMIME='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  var b=pmBuildTabAoa(); var wb=XLSX.utils.book_new(); pmAddSheet(wb,b.name,b.aoa);
  var fn=pmTabFilename(b.name);
  var text=pmShareText();
  var isMobile=false; try{ isMobile=matchMedia('(pointer:coarse)').matches; }catch(e){}
  var ua=navigator.userAgent||'';
  var isAndroid=/Android/i.test(ua);
  var isMedian=/median|gonative/i.test(ua) || (typeof window.median!=='undefined');
  var medianAndroid=isMedian && isAndroid;   /* Median's file share works on iOS but not Android → use the link path there */
  /* 1) True file attachment where the phone supports Web Share with files (iPhone, Android browser). */
  if(isMobile && !medianAndroid && navigator.share && navigator.canShare){
    var file=null;
    try{ var arr=XLSX.write(wb,{type:'array',bookType:'xlsx'}); file=new File([new Blob([arr],{type:XLMIME})],fn,{type:XLMIME}); }catch(e){}
    if(file){ try{ if(navigator.canShare({files:[file]})){ await navigator.share({files:[file],title:'Wheelon '+pmRptTabLabel()+' Report',text:text}); return; } }catch(e){ if(e && e.name==='AbortError') return; } }
  }
  /* 2) Host the Excel briefly and share a tap-to-download link (Android app / Median + desktop). */
  var url=null;
  try{ toast('Preparing share link…'); var b64=XLSX.write(wb,{type:'base64'}); var r=await api('/api/port/report-blob','POST',{filename:fn,dataB64:b64,type:XLMIME}); if(r&&r.success&&r.url) url=r.url; }catch(e){}
  var full=text+(url?('\n\n📎 Full Excel (tap to download — link valid ~20 min):\n'+url):'');
  var enc=encodeURIComponent(full);
  if(isMobile){ window.location.href='whatsapp://send?text='+enc; }
  else {
    window.open('https://wa.me/?text='+enc,'_blank');
    if(!url){ setTimeout(function(){ try{ pmExportTab(); }catch(e){} },400); toast('Opening WhatsApp — Excel downloaded to attach'); }
    else { toast('Opening WhatsApp with report link'); }
  }
}
/* ---- Smart Report: multi-sheet Excel export (respects current filters) ---- */
function pmXlsTime(d){ if(!d)return''; try{return new Date(d).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});}catch(e){return'';} }
function pmColW(aoa){ var w=[]; aoa.forEach(function(r){ r.forEach(function(c,i){ var L=String(c==null?'':c).length; if(!w[i]||w[i]<L)w[i]=L; }); }); return w.map(function(x){return {wch:Math.min(Math.max((x||8)+2,8),42)};}); }
function pmAddSheet(wb,name,aoa){ var ws=XLSX.utils.aoa_to_sheet(aoa); ws['!cols']=pmColW(aoa); XLSX.utils.book_append_sheet(wb,ws,name); }
function pmExportExcel(){
  if(typeof XLSX==='undefined'){ toast('Excel library not loaded','var(--red)'); return; }
  function dOk(x,f){ if(!pmRptDate)return true; return (x.dateKey||istKey(x[f]||x.createdAt||x.at))===pmRptDate; }
  var portNote=pmRptPort||'All', dateNote=pmRptDate||'All dates';
  var gate=pmPortRows.filter(function(x){ if(pmRptPort&&(x.port||'')!==pmRptPort)return false; return dOk(x,'arrivedAt'); });
  var alloc=pmPortRows.filter(function(x){ if(pmRptPort&&(x.port||'')!==pmRptPort)return false; if(!dOk(x,'arrivedAt'))return false; return (x.allocCount>0)||x.status==='allocated'||x.status==='completed'; });
  var stock=pmStockRows.filter(function(x){ if(pmRptPort&&(x.location||'')!==pmRptPort)return false; return dOk(x,'at'); });
  var depo=pmPortRows.filter(function(x){ if(!x.depoName)return false; if(pmRptPort&&(x.port||'')!==pmRptPort)return false; return (!pmRptDate)||(istKey(x.depoInSystemAt||x.createdAt)===pmRptDate); });
  var gateAoa=[['Vehicle','Port','Product Type','Capacity','Load','Transporter','Driver Phone','Entry Date','Entry Time','Registered By','In Date','In Time','Out Date','Out Time','Status','Entry (register)','IN (register)','OUT (register)']];
  gate.forEach(function(x){ gateAoa.push([x.vehicleNo,x.port||'',x.productType||'',fmtCap(x.vehicleCapacity),portLoadLabel(x),x.transporterName||'',x.driverPhone||'',pmDateOnly(x.registeredAt),pmTimeOnly(x.registeredAt),x.registeredByName||'',pmDateOnly(x.arrivedAt),pmTimeOnly(x.arrivedAt),x.gateOut?pmDateOnly(x.gateOutAt):'',x.gateOut?pmTimeOnly(x.gateOutAt):'',(x.gateOut?'Out':(x.status==='pregate'?'Awaiting IN':'Inside')),portManualFmt(x.entryManualAt),portManualFmt(x.gateInManualAt),portManualFmt(x.gateOutManualAt)]); });
  var pregateAoa=[['Vehicle','Port','Entry Date','Entry Time','Entry (register)','Registered By','Gate IN Date','Gate IN Time','Gate IN (register)','Gate IN By','Gate OUT Date','Gate OUT Time','Gate OUT (register)','Gate OUT By','Status']];
  gate.forEach(function(x){ pregateAoa.push([x.vehicleNo,x.port||'',pmDateOnly(x.registeredAt),pmTimeOnly(x.registeredAt),portManualFmt(x.entryManualAt),x.registeredByName||'',pmDateOnly(x.arrivedAt),pmTimeOnly(x.arrivedAt),portManualFmt(x.gateInManualAt),x.arrivedByName||'',x.gateOut?pmDateOnly(x.gateOutAt):'',x.gateOut?pmTimeOnly(x.gateOutAt):'',portManualFmt(x.gateOutManualAt),x.gateOutByName||'',(x.gateOut?'Out':(x.status==='pregate'?'Awaiting IN':'Inside'))]); });
  var allocAoa=pmAllocAoa(alloc);
  var bStops=alloc.map(pmStops), bStopCols=pmStopColumns(bStops);
  var billAoa=[['Vehicle','Port','BA','Customer','Billing Type','GST','Pay Status','Product Type','Capacity','Destination','Bill Status','Customer Invoice','Gross','Tare','Bill Qty','Billed At','Rerouted'].concat(bStopCols)];
  alloc.forEach(function(x,ri){ var billed=x.billStatus==='billed'; var w=x.weighment||{}; var dt=(PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:(x.destinationType||''))+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):''); var row=[x.vehicleNo,x.port||'',x.ba||'',x.customerName||'',x.billingType||'',x.gstType||'',x.paymentStatus||'',x.productType||'',fmtCap(x.vehicleCapacity),dt,(billed?'Billed':(x.rerouted?'Rerouted-Pending':(x.status==='allocated'?'Pending':'-'))),x.customerInvoiceNo||'',w.grossWeight||'',w.tareWeight||'',w.netWeight||'',billed?pmXlsTime(x.billedAt):'',(x.rerouted?'Yes':'No')]; for(var i=0;i<bStopCols.length;i++)row.push(bStops[ri][i]?pmStopCell(bStops[ri][i]):''); billAoa.push(row); });
  var stockAoa=[['Tanker','Location','Direction','State','Transporter','Driver Contact','Remarks','Date','Time']];
  stock.forEach(function(x){ stockAoa.push([x.tankerNo,x.location||'',(x.direction==='out'?'OUT':'IN'),(x.state==='filled'?'Filled':'Empty'),x.transporterName||'',x.driverPhone||'',x.remarks||'',pmDateOnly(x.at),pmTimeOnly(x.at)]); });
  var depoAoa=[['Vehicle','Depo','Port','Product Type','Capacity','IN System Date','IN System Time','IN Manual','Onward Destination','Bill Status','OUT System Date','OUT System Time','OUT Manual','Stage','IN By','OUT By']];
  depo.forEach(function(x){ var billed=x.billStatus==='billed'; var dt=(x.destinationType&&x.destinationType!=='depo')?((PORTMETA[x.destinationType]?PORTMETA[x.destinationType].l:x.destinationType)+(x.destinationName?(' · '+stripLocCodes(x.destinationName)):'')):''; var stg=x.depoStage==='departed'?'Departed':(x.depoStage==='arrived'?'At depo':'Inbound'); depoAoa.push([x.vehicleNo,x.depoName||'',x.port||'',x.productType||'',fmtCap(x.vehicleCapacity),x.depoInSystemAt?pmDateOnly(x.depoInSystemAt):'',x.depoInSystemAt?pmTimeOnly(x.depoInSystemAt):'',x.depoInManualAt?portManualFmt(x.depoInManualAt):'',dt,billed?'Billed':'Pending',x.depoOutSystemAt?pmDateOnly(x.depoOutSystemAt):'',x.depoOutSystemAt?pmTimeOnly(x.depoOutSystemAt):'',x.depoOutManualAt?portManualFmt(x.depoOutManualAt):'',stg,x.depoInByName||'',x.depoOutByName||'']); });
  var sumAoa=[['WHEELON — Port Smart Report'],['Generated',pmXlsTime(new Date())],['Port filter',portNote],['Date filter',dateNote],[],['Section','Count'],
    ['Gate — Inside',gate.filter(function(x){return !x.gateOut;}).length],
    ['Gate — Out',gate.filter(function(x){return x.gateOut;}).length],
    ['Allocation — Running',alloc.filter(function(x){return x.status==='allocated';}).length],
    ['Allocation — Completed',alloc.filter(function(x){return x.status==='completed';}).length],
    ['Billing — Pending',alloc.filter(function(x){return x.status==='allocated'&&x.billStatus!=='billed';}).length],
    ['Billing — Billed',alloc.filter(function(x){return x.billStatus==='billed';}).length],
    ['Stock — In',stock.filter(function(x){return x.direction==='in';}).length],
    ['Stock — Out',stock.filter(function(x){return x.direction==='out';}).length],
    ['Depo — At depo',depo.filter(function(x){return x.depoStage==='arrived';}).length],
    ['Depo — Departed',depo.filter(function(x){return x.depoStage==='departed';}).length]];
  try{
    var wb=XLSX.utils.book_new();
    pmAddSheet(wb,'Summary',sumAoa);
    pmAddSheet(wb,'Gate',gateAoa);
    pmAddSheet(wb,'Pre Gate',pregateAoa);
    pmAddSheet(wb,'Allocation',allocAoa);
    pmAddSheet(wb,'Billing',billAoa);
    pmAddSheet(wb,'Depo',depoAoa);
    pmAddSheet(wb,'Stock Point',stockAoa);
    var fn='Wheelon_Port_Report_'+(pmRptDate||'all')+(pmRptPort?('_'+pmRptPort):'')+'.xlsx';
    XLSX.writeFile(wb,fn);
    toast('✓ Smart Report downloaded');
  }catch(e){ toast('Export failed','var(--red)'); }
}
</script>

<script>
/* ===== GPS-DIRECT (own devices via Traccar) ===== */
var gdMap=null, gdMarkers={}, gdTimer=null;
async function loadGpsDirect(){
  var d=await api('/api/gpsdirect');
  var msg=document.getElementById('gdMsg');
  if(!d||!d.success){ if(msg)msg.innerHTML='<span style="color:var(--red)">'+((d&&d.error)||'Could not load')+'</span>'; var gl=document.getElementById('gdList'); if(gl)gl.innerHTML=''; return; }
  var rows=d.rows||[];
  if(msg)msg.textContent=rows.length+' device(s) · live from '+(d.base||'Traccar');
  gdRenderList(rows); gdRenderMap(rows);
  if(gdTimer)clearInterval(gdTimer);
  gdTimer=setInterval(function(){ var pn=document.getElementById('panelGpsDirect'); if(pn&&pn.classList.contains('active'))loadGpsDirect(); else {clearInterval(gdTimer);gdTimer=null;} },15000);
}
function gdTime(t){ if(!t)return'—'; try{return new Date(t).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',second:'2-digit'});}catch(e){return t;} }
function gdRenderList(rows){
  var el=document.getElementById('gdList'); if(!el)return;
  if(!rows.length){ el.innerHTML='<div style="color:var(--text3);font-size:12px">No devices found in your Traccar account yet.</div>'; return; }
  el.innerHTML='<table class="tbl"><thead><tr><th>Device</th><th>IMEI</th><th>Status</th><th>Speed</th><th>Last fix</th><th>Location</th></tr></thead><tbody>'+
    rows.map(function(r){
      var loc=(r.lat!=null&&r.lon!=null)?('<a href="https://maps.google.com/?q='+r.lat+','+r.lon+'" target="_blank" style="color:var(--primary);font-weight:600">'+r.lat.toFixed(5)+', '+r.lon.toFixed(5)+'</a>'):'—';
      return '<tr><td><b>'+escapeHtml(r.name||'')+'</b></td><td class="mono">'+escapeHtml(r.imei||'')+'</td>'+
        '<td><span class="badge '+(r.online?'badge-green':'badge-gray')+'">'+(r.online?'Online':'Offline')+'</span></td>'+
        '<td>'+(r.speed!=null?r.speed+' km/h':'—')+'</td>'+
        '<td style="font-size:10px;color:var(--text3)">'+gdTime(r.fixTime)+'</td><td>'+loc+'</td></tr>';
    }).join('')+'</tbody></table>';
}
async function gdRenderMap(rows){
  var pts=rows.filter(function(r){return r.lat!=null&&r.lon!=null;});
  try{
    var mm=await google.maps.importLibrary('maps'); var Map=mm.Map;
    var mk=await google.maps.importLibrary('marker'); var AdvancedMarkerElement=mk.AdvancedMarkerElement;
    if(!gdMap){ gdMap=new Map(document.getElementById('gdMap'),{center:{lat:(pts[0]?pts[0].lat:22.9),lng:(pts[0]?pts[0].lon:78.6)},zoom:(pts.length?13:5),mapId:WHEELON_MAP_ID,mapTypeControl:false,streetViewControl:false,fullscreenControl:false}); }
    Object.keys(gdMarkers).forEach(function(k){ gdMarkers[k].map=null; }); gdMarkers={};
    var bounds=new google.maps.LatLngBounds();
    pts.forEach(function(r){
      var pin=document.createElement('div'); pin.textContent='🛰️'; pin.style.cssText='font-size:22px;line-height:1;transform:translateY(-6px);cursor:pointer';
      var m=new AdvancedMarkerElement({map:gdMap,position:{lat:r.lat,lng:r.lon},title:r.name+' · '+(r.speed!=null?r.speed+' km/h':'')+' · '+gdTime(r.fixTime),content:pin});
      gdMarkers[r.imei||r.name]=m; bounds.extend({lat:r.lat,lng:r.lon});
    });
    if(pts.length===1) gdMap.setCenter({lat:pts[0].lat,lng:pts[0].lon});
    else if(pts.length>1) gdMap.fitBounds(bounds);
  }catch(e){}
}
</script>

<script>
/* Cinematic gate — parallax + ignition transition (visual only; auth logic unchanged) */
function igniteToApp(){
  var lp=document.getElementById('loginPage'),wash=document.getElementById('lgWash'),card=document.getElementById('lgCard');
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function mount(){lp.style.display='none';document.getElementById('app').style.display='block';lp.classList.remove('lg-ignite');if(wash){setTimeout(function(){wash.classList.remove('on');},80);}if(card){card.classList.remove('lg-out');}routeAfterLogin();}
  if(reduce){mount();return;}
  if(card)card.classList.add('lg-out');
  setTimeout(function(){lp.classList.add('lg-ignite');},120);
  if(wash)setTimeout(function(){wash.classList.add('on');},430);
  setTimeout(mount,920);
}
(function(){
  var gate=document.getElementById('lgGate');if(!gate)return;
  if(matchMedia('(pointer:coarse)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var layers=[].slice.call(gate.querySelectorAll('[data-depth]'));
  var tx=0,ty=0,cx=0,cy=0,raf=null;
  function tick(){cx+=(tx-cx)*.07;cy+=(ty-cy)*.07;for(var i=0;i<layers.length;i++){var d=+layers[i].getAttribute('data-depth');layers[i].style.transform='translate3d('+(-cx*d*3).toFixed(2)+'px,'+(-cy*d*2).toFixed(2)+'px,0)';}raf=(Math.abs(tx-cx)>.001||Math.abs(ty-cy)>.001)?requestAnimationFrame(tick):null;}
  window.addEventListener('mousemove',function(e){var lp=document.getElementById('loginPage');if(!lp||lp.style.display==='none')return;tx=(e.clientX/window.innerWidth-.5)*2;ty=(e.clientY/window.innerHeight-.5)*2;if(!raf)raf=requestAnimationFrame(tick);},{passive:true});
})();
</script>

<script>
/* ===================================================================================================================
   3 Nov 2026 — change list C2 / C3 / C4
   C2  🛠 Manage vehicle: ONE button (port top bar + Port Management) → pick the vehicle → tick the step(s) to reverse
       (ticking a step also ticks every later one) → ↩ Reverse vehicle, or 🗑 Delete vehicle. Owner + logins ticked
       "Can manage vehicles" only. Replaces the old ↩ Reset / ↩ Reverse row buttons.
   C3  Every port login sees ALL stage pages live (same as the manager) but can act only on its own pages: the other
       pages open VIEW ONLY (action buttons faded). BA / Depo still see only their own vehicles.
   C4  ⬇ Report: every login downloads its own stage's Excel for a date range (vehicles it handled, even ones that moved
       on, were reversed or deleted). Managers also get the full Gate → Trip End report with each vehicle's current stage.
   =================================================================================================================== */
function portMayManage(){ return !!(currentUser && (currentUser.role==='admin' || currentUser.isSuperAdmin===true || currentUser.canManageVehicle===true)); }
function portMayFullReport(){ return !!(currentUser && (portMayManage() || currentUser.role==='portsuper' || currentUser.role==='portmulti')); }
/* C3: the pages a login can SEE (every stage) vs the pages it can ACT on (portMyPages). */
function portViewPages(){
  var mine=portMyPages();
  // 4 Nov (C7): the owner can untick stage pages a login may view (Port Management → Users → 👁). Own pages always show.
  var vp=(currentUser&&Array.isArray(currentUser.portViewPages))?currentUser.portViewPages:null;
  var all=PORT_PAGE_KEYS.filter(function(k){ return mine.indexOf(k)>=0 || !vp || vp.indexOf(k)>=0; });
  mine.forEach(function(k){ if(all.indexOf(k)<0) all.push(k); });   // 'transport' lands last (4 Nov: extreme right)
  return all;
}
function portIsViewOnly(pg){ pg=pg||portSuperTab; return !!pg && portMyPages().indexOf(pg)<0; }
/* Handlers that only look (tabs, filters, search, refresh, share, export, history, details) stay live on a view-only page. */
var PORT_VIEW_OK=/^(port\w*Search|portAllocFilter\w*|portTripEndFilter|portSet\w*Tab|portSetDate|portRefresh|portShareWhatsApp|portBAShareWhatsApp|portBAShareVehicle|portExportOpen|portExportDo|portPick\w*|portSetAllocPort\w*|portBillSetPort|portGateSetPort|portGateSearch|portAllocSetFilter|portAllocToggleStage|portAllocClearFilters|portTAFilter|portCustFilter|portShowHistory|portBillClearSearch|portInlNameFilter|portSelClearRerender|portGateDiff|portGateDiffExcel|portBAExcel|portTpInfo|portReport\w*|portMv\w*|pmJourneyView|portWaToken|portDetailType)$/;
function portLockActions(root){
  if(!root) return;
  var els=root.querySelectorAll('button, input, select, textarea, label.btn, .wlt-btn');
  for(var i=0;i<els.length;i++){
    var el=els[i]; if(el.getAttribute('data-vo')) continue;
    var h=el.getAttribute('onclick')||el.getAttribute('onchange')||el.getAttribute('oninput')||el.getAttribute('onkeyup')||'';
    var fn=(h.match(/^\s*(?:return\s+)?([A-Za-z_$][\w$]*)/)||[])[1]||'';
    var tag=el.tagName, typ=(el.getAttribute('type')||'').toLowerCase();
    var looksOnly = (fn && PORT_VIEW_OK.test(fn)) || (!h && (tag==='INPUT' && (typ===''||typ==='text'||typ==='search'||typ==='date')) && /search|query|find|date/i.test((el.id||'')+' '+(el.placeholder||'')));
    if(looksOnly) continue;
    if(!h && tag!=='INPUT' && tag!=='SELECT' && tag!=='TEXTAREA') continue;   // plain wrappers
    el.setAttribute('data-vo','1'); el.disabled=true; el.style.opacity='.4'; el.style.cursor='not-allowed';
    el.title='View only — your login can act only on its own page';
    if(tag==='LABEL'){ el.style.pointerEvents='none'; var inn=el.querySelector('input'); if(inn) inn.disabled=true; }
  }
}
function portViewOnlyBanner(){
  var pc=document.getElementById('portContent'); if(!pc) return;
  var b=document.getElementById('portVoBanner');
  if(!portIsViewOnly()){ if(b) b.remove(); return; }
  if(!b){ b=document.createElement('div'); b.id='portVoBanner'; b.style.cssText='margin:0 0 12px;padding:9px 13px;border-radius:10px;background:var(--bg2);border:1px dashed var(--border);font-size:12.5px;color:var(--text2)'; }
  var vh='👁 <b>View only</b> — live data from '+escapeHtml(PORT_PAGE_LBL[portSuperTab]||portSuperTab)+'. You can act only on your own page'+(portMyPages().length>1?'s':'')+': '+portMyPages().map(function(k){return escapeHtml(PORT_PAGE_LBL[k]||k);}).join(', ')+'.';
  if(b.innerHTML!==vh) b.innerHTML=vh;
  if(pc.firstChild!==b) pc.insertBefore(b, pc.firstChild);
}
var _portVoObs=null, _portVoBusy=false;
function portWatchViewOnly(){
  var pc=document.getElementById('portContent'); if(!pc || _portVoObs || typeof MutationObserver==='undefined') return;
  _portVoObs=new MutationObserver(function(){
    if(_portVoBusy) return; _portVoBusy=true;
    try{ if(portIsViewOnly()){ portViewOnlyBanner(); portLockActions(pc); } else { var b=document.getElementById('portVoBanner'); if(b) b.remove(); } }catch(e){}
    try{ _portVoObs.takeRecords(); }catch(e){}   // drop the changes made just now (never loops)
    _portVoBusy=false;
  });
  _portVoObs.observe(pc,{childList:true,subtree:true});
}
/* Top-bar buttons (every page): 🛠 Manage vehicle (granted only) and ⬇ Report (everyone). */
function portTopButtons(){
  var u=document.getElementById('portUser'); if(!u || !u.parentNode) return;
  var box=document.getElementById('portTopBtns');
  if(!box){ box=document.createElement('span'); box.id='portTopBtns'; box.style.cssText='display:inline-flex;gap:6px;margin-right:8px;flex:none'; u.parentNode.insertBefore(box,u); }
  box.innerHTML=(portMayManage()?'<button class="btn" id="portMvBtn" style="flex:none;background:#7c2d12;color:#fff;border-color:#7c2d12" onclick="portMvOpen()" title="Reverse or delete a vehicle">🛠<span class="tb-l"> Manage vehicle</span></button>':'')+
    (portMayRate()?'<button class="btn" id="portRateBtn" style="flex:none" onclick="portRateOpen()" title="Set the rate for each port, product (Propane / LPG) and billing type (FOR / EX)">💲<span class="tb-l"> Rate master</span></button>':'')+
    '<button class="btn" id="portRptBtn" style="flex:none" onclick="portReportOpen()" title="Download an Excel report for a date range">⬇<span class="tb-l"> Report</span></button>';
}

/* ---------- C2 · Manage vehicle window ---------- */
var portMvState={ vehicle:null, steps:[], pick:-1 };
function portMvOpen(){
  if(!portMayManage()){ toast('Only the owner or a login with “Can manage vehicles” can do this','var(--red)'); return; }
  portMvState={ vehicle:null, steps:[], pick:-1 };
  portModal('🛠 Manage vehicle',
    '<div style="font-size:12px;color:var(--text3);margin-bottom:10px;line-height:1.5">Type the vehicle number, pick it, then tick the step(s) to take back. Ticking a step also ticks every step after it.</div>'+
    '<input id="portMvQ" class="port-input" placeholder="Vehicle number e.g. MH04AB1234" autocomplete="off" oninput="portMvSearch()" style="margin-bottom:10px;text-transform:uppercase">'+
    '<div id="portMvList"></div><div id="portMvBody"></div>');
  setTimeout(function(){ var q=document.getElementById('portMvQ'); if(q) q.focus(); },50);
}
var _portMvT=null;
function portMvSearch(){
  if(_portMvT) clearTimeout(_portMvT);
  _portMvT=setTimeout(async function(){
    var q=pval('portMvQ'), box=document.getElementById('portMvList'); if(!box) return;
    document.getElementById('portMvBody').innerHTML='';
    if(q.replace(/[^A-Za-z0-9]/g,'').length<3){ box.innerHTML='<div style="font-size:12px;color:var(--text3)">Type at least 3 letters / digits.</div>'; return; }
    var d=await api('/api/port/manage/find?q='+encodeURIComponent(q));
    if(!(d&&d.success)){ box.innerHTML='<div style="color:var(--red);font-size:12px">'+escapeHtml((d&&d.error)||'Could not search')+'</div>'; return; }
    if(!d.rows.length){ box.innerHTML='<div style="font-size:12px;color:var(--text3)">No vehicle found.</div>'; return; }
    box.innerHTML=d.rows.map(function(r){
      var st=(r.status==='completed'?'Trip ended':r.status==='pregate'?'At Gate':r.status==='arrived'?'Inside':'Running')+(r.destinationName?(' → '+stripLocCodes(r.destinationName)):'');
      return '<div class="port-row" style="cursor:pointer" onclick="portMvPick(\''+r._id+'\')"><span><b>'+escapeHtml(r.vehicleNo)+'</b> <span style="color:var(--text3);font-size:11px">'+escapeHtml(r.port||'')+(r.tokenNo?(' · #'+r.tokenNo):'')+'</span></span><span style="font-size:11px;color:var(--text3)">'+escapeHtml(st)+' · '+portTime(r.registeredAt)+'</span></div>';
    }).join('');
  },250);
}
async function portMvPick(id){
  var d=await api('/api/port/manage/steps?id='+encodeURIComponent(id));
  if(!(d&&d.success)){ toast((d&&d.error)||'Could not open the vehicle','var(--red)'); return; }
  portMvState={ vehicle:d.vehicle, steps:d.steps||[], pick:-1 };
  var l=document.getElementById('portMvList'); if(l) l.innerHTML='';
  portMvRender();
}
/* Steps are shown in process order (oldest at the top). Index i in portMvState.steps = i-th NEWEST step. */
function portMvRender(){
  var b=document.getElementById('portMvBody'); if(!b) return;
  var v=portMvState.vehicle||{}, st=portMvState.steps, n=st.length, pick=portMvState.pick;
  var h='<div style="font-family:Poppins,sans-serif;font-weight:700;font-size:15px;margin:2px 0 8px">'+escapeHtml(v.vehicleNo||'')+' <span style="font-size:11px;color:var(--text3);font-weight:500">'+escapeHtml(v.port||'')+(v.tokenNo?(' · #'+v.tokenNo):'')+'</span></div>';
  h+='<div class="port-row" style="opacity:.75"><span>🚪 Gate entry <span style="font-size:11px;color:var(--text3)">(1st level — use Delete to remove)</span></span><span style="font-size:11px;color:var(--text3)">'+portTime(v.registeredAt)+'</span></div>';
  for(var k=n-1;k>=0;k--){
    var s=st[k], on=(pick>=0 && k<=pick);
    h+='<label class="port-row" style="cursor:pointer;'+(on?'background:#fef3c7;':'')+'"><span style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="mv-step" data-k="'+k+'" '+(on?'checked':'')+' onchange="portMvTick('+k+',this.checked)" style="width:16px;height:16px"> '+escapeHtml(s.name)+'</span><span style="font-size:11px;color:var(--text3);white-space:nowrap">'+portTime(s.at)+(s.by?(' · '+escapeHtml(s.by)):'')+'</span></label>';
  }
  if(!n) h+='<div style="font-size:12px;color:var(--text3);margin:8px 0">This vehicle is at the 1st level (Gate). Nothing to reverse — delete it if it was entered by mistake.</div>';
  var cnt=pick>=0?pick+1:0;
  h+='<div id="portMvSum" style="font-size:12px;color:var(--text2);margin:10px 0;line-height:1.5">'+(cnt?('Will take back <b>'+cnt+'</b> step'+(cnt>1?'s':'')+'. After this: <b>'+escapeHtml(st[pick].label.replace(/^.*?—\s*/,''))+'</b>.'):'Tick the step to take back.')+'</div>';
  h+='<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="port-btn" id="portMvRev" style="flex:1;background:#b45309;color:#fff" '+(cnt?'':'disabled')+' onclick="portMvReverse()">↩ Reverse vehicle</button><button class="port-btn" id="portMvDel" style="flex:1;background:#b91c1c;color:#fff" onclick="portMvDelete()">🗑 Delete vehicle</button></div>';
  b.innerHTML=h;
}
function portMvTick(k,on){ portMvState.pick = on ? k : k-1; portMvRender(); }
async function portMvReverse(){
  var st=portMvState.steps, cnt=portMvState.pick+1, v=portMvState.vehicle; if(!v||cnt<1) return;
  var b=document.getElementById('portMvRev'); if(b){ b.disabled=true; b.textContent='Working…'; }
  var d=await api('/api/port/manage/reverse','POST',{ id:v._id, count:cnt, expect:st.slice(0,cnt).map(function(s){return s.step;}) });
  if(d&&d.success){ toast('✓ '+v.vehicleNo+': '+cnt+' step'+(cnt>1?'s':'')+' taken back'); await portMvPick(v._id); try{ if(document.getElementById('portApp').style.display!=='none') portRefresh(); else if(typeof pmLoadReports==='function') pmLoadReports(); }catch(e){} }
  else { toast((d&&d.error)||'Could not reverse','var(--red)'); if(b){ b.disabled=false; b.textContent='↩ Reverse vehicle'; } }
}
function portMvDelete(){
  var v=portMvState.vehicle; if(!v) return;
  var b=document.getElementById('portMvBody'); if(!b) return;
  b.innerHTML+='<div id="portMvDelBox" style="margin-top:12px;padding:11px;border:1px solid #b91c1c;border-radius:10px;font-size:12.5px;line-height:1.5">Delete <b>'+escapeHtml(v.vehicleNo)+'</b> completely? It disappears from every page. A copy stays in the Excel reports, marked “Deleted”.<input id="portMvWhy" class="port-input" placeholder="Reason (optional)" style="margin:8px 0"><button class="port-btn" id="portMvDelYes" style="background:#b91c1c;color:#fff" onclick="portMvDeleteDo()">Yes, delete</button></div>';
  var del=document.getElementById('portMvDel'); if(del) del.disabled=true;
}
async function portMvDeleteDo(){
  var v=portMvState.vehicle; if(!v) return;
  var d=await api('/api/port/manage/delete','POST',{ id:v._id, reason:pval('portMvWhy') });
  if(d&&d.success){ toast('✓ '+v.vehicleNo+' deleted'); var m=document.getElementById('portModal'); if(m) m.style.display='none'; try{ if(document.getElementById('portApp').style.display!=='none') portRefresh(); else if(typeof pmLoadReports==='function') pmLoadReports(); }catch(e){} }
  else toast((d&&d.error)||'Could not delete','var(--red)');
}

/* ---------- C4 · Excel reports ---------- */
function portStageNow(x){
  if(x._deleted) return 'Deleted';
  if(x.status==='completed') return 'Trip End — completed';
  if(x.status==='pregate') return 'Gate — waiting for Pre-Gate IN';
  if(x.status==='arrived') return x.loadingIn ? 'Allocation — to allocate' : 'Loading — waiting';
  if(x.awaitingCustomer) return 'BA — assign customer';
  if(x.billStatus!=='billed') return (x.customerName ? 'Billing — 2nd bill pending' : 'Billing — bill pending');
  if(x.depoStage==='inbound') return 'Depot — awaiting IN';
  if(x.depoStage==='arrived') return 'Depot — at depot';
  return 'Trip End — running';
}
var PORT_RPT_UPTO={gate:'gate',pregate:'pregate',loading:'pregate',allocate:'alloc',transport:'alloc',bill:'alloc',billmgr:'alloc',depo:'depot',ba:'customer',tripend:'tripEnd'};
function portReportOpen(){
  var mine=(currentUser&&currentUser.role==='admin')?PORT_PAGE_KEYS.slice():portMyPages().filter(function(k){return k!=='transport';});
  var opts=(portMayFullReport()?'<option value="full">📋 Full report — Gate → Trip End (current stage)</option>':'')+
    mine.map(function(k){ return '<option value="'+k+'"'+(k===portSuperTab&&!portMayFullReport()?' selected':'')+'>'+escapeHtml(PORT_PAGE_LBL[k]||k)+' — vehicles this stage handled</option>'; }).join('');
  var today=istKey();
  portModal('⬇ Download report',
    '<div style="font-size:12px;color:var(--text3);margin-bottom:12px;line-height:1.5">Pick the report and the dates. Vehicles that have already moved on, were reversed or were deleted are included.</div>'+
    '<div class="port-label" style="margin-bottom:6px">Report</div><select id="prKind" class="port-input" style="margin-bottom:14px">'+opts+'</select>'+
    '<div style="display:flex;gap:10px"><div style="flex:1"><div class="port-label" style="margin-bottom:6px">From</div><input type="date" id="prFrom" class="port-input" value="'+today+'" max="'+today+'"></div>'+
    '<div style="flex:1"><div class="port-label" style="margin-bottom:6px">To</div><input type="date" id="prTo" class="port-input" value="'+today+'" max="'+today+'"></div></div>'+
    '<button class="port-btn" id="prGo" style="margin-top:16px" onclick="portReportDo()">⬇ Download Excel</button>');
}
function portReportAoa(rows, kind, stage){
  var o={gate:1,pregate:1,alloc:1,depot:1,customer:1,tripEnd:1,sysTimes:1,regTimes:1,variation:1};
  if(kind!=='full'){ var order=['gate','pregate','alloc','depot','customer','tripEnd'], up=order.indexOf(PORT_RPT_UPTO[stage]||'tripEnd'); order.forEach(function(k,i){ o[k]=(i<=up)?1:0; }); }
  var aoa=pmJourneyAoa(rows,o);
  // 18 Nov: who made each bill, the BA's billing type and the rate saved with the customer bill
  aoa[0]=aoa[0].concat(['Bill 1 by','Bill 2 by','Billing type','Rate']);
  rows.forEach(function(x,i){ aoa[i+1]=aoa[i+1].concat([(x.bill1&&x.bill1.person)||'', (x.bill2&&x.bill2.person)||'', x.billingType||'', (x.bill2&&x.bill2.rate!=null)?x.bill2.rate:'']); });
  aoa[0]=aoa[0].concat(kind==='full'?['Current Stage','Record']:[(PORT_PAGE_LBL[stage]||stage).replace(/^\W+\s*/,'')+' — acted on','Acted by','Current Stage','Record']);
  rows.forEach(function(x,i){
    var extra = kind==='full' ? [portStageNow(x), x._deleted?'Deleted':'Live'] : [x._stageAt?(pmDateOnly(x._stageAt)+' '+pmTimeOnly(x._stageAt)):'', x._stageBy||'', portStageNow(x), x._deleted?'Deleted':'Live'];
    aoa[i+1]=aoa[i+1].concat(extra);
  });
  return aoa;
}
async function portReportDo(){
  if(typeof XLSX==='undefined'){ toast('Excel not loaded','var(--red)'); return; }
  var k=pval('prKind'), from=pval('prFrom'), to=pval('prTo');
  if(!from||!to){ toast('Pick both dates','var(--amber)'); return; }
  var kind=(k==='full')?'full':'stage';
  var b=document.getElementById('prGo'); if(b){ b.disabled=true; b.textContent='Preparing…'; }
  var d=await api('/api/port/report?kind='+kind+(kind==='stage'?('&stage='+encodeURIComponent(k)):'')+'&from='+from+'&to='+to);
  if(b){ b.disabled=false; b.textContent='⬇ Download Excel'; }
  if(!(d&&d.success)){ toast((d&&d.error)||'Could not load the report','var(--red)'); return; }
  if(!d.rows.length){ toast('No vehicles for those dates','var(--amber)'); return; }
  try{
    var wb=XLSX.utils.book_new(); pmAddSheet(wb, kind==='full'?'Full report':'Stage report', portReportAoa(d.rows, kind, k));
    XLSX.writeFile(wb,'Wheelon_'+(kind==='full'?'Full':String(k))+'_'+from+(to!==from?('_to_'+to):'')+'.xlsx');
    var m=document.getElementById('portModal'); if(m) m.style.display='none';
    toast('✓ Downloaded '+d.rows.length+' vehicles'+(d.capped?' (first 20,000)':''));
  }catch(e){ toast('Export failed','var(--red)'); }
}
</script>
<script>
/* ============================================================================================================
   18 Nov 2026 — change list after the deep check (owner):
   port name under every token · tanker master auto-fill at the Gate · Billing person · Rate master · Day zero
   (owner) · tanker master + billing-person list in Port Management. The save guard and the instant list update
   sit next to api() and portRefresh() above.
   ============================================================================================================ */

/* ---- Port name under every token / vehicle number ---- */
function portPortTag(x){ return (x && x.port) ? '<span class="wlt-vport">📍 '+escapeHtml(x.port)+'</span>' : ''; }

/* ---- Tanker master at the Gate: type a number that is in the master → product, capacity and driver contact fill in ---- */
var portTankers={}, _portTankersAt=0, _psAuto={no:'',p:'',c:'',ph:''};   // _psAuto = what the auto-fill last put into the Gate form
function portLoadTankers(force){
  if(!force && _portTankersAt && (Date.now()-_portTankersAt)<300000) return;   // kept for 5 minutes
  _portTankersAt=Date.now();
  var pr=api('/api/port/vehicles');
  if(pr && pr.then) pr.then(function(v){
    if(v&&v.success){ portTAData['psVehRes']=v.vehicles||[]; portTankers=v.tankers||{}; try{ portTankerFill(); }catch(e){} }
    else _portTankersAt=0;
  }).catch(function(){ _portTankersAt=0; });
}
function portSetSelect(sel,val){
  if(!sel||!val) return;
  var ok=false; for(var i=0;i<sel.options.length;i++){ if(sel.options[i].value===val){ ok=true; break; } }
  if(!ok){ var o=document.createElement('option'); o.value=val; o.textContent=val; sel.appendChild(o); }
  sel.value=val;
}
/* true when b is ONE typing slip away from a: one wrong character, one missing / extra character, or two swapped. */
function portNear1(a,b){
  if(a===b) return false; var la=a.length, lb=b.length; if(Math.abs(la-lb)>1) return false;
  var i=0; while(i<la && i<lb && a.charAt(i)===b.charAt(i)) i++;
  if(la===lb){ if(a.slice(i+1)===b.slice(i+1)) return true; return a.charAt(i)===b.charAt(i+1) && a.charAt(i+1)===b.charAt(i) && a.slice(i+2)===b.slice(i+2); }
  return la>lb ? a.slice(i+1)===b.slice(i) : a.slice(i)===b.slice(i+1);
}
function portTankerNear(no){ var out=[], keys=Object.keys(portTankers); for(var i=0;i<keys.length && out.length<3;i++){ if(/^[A-Z0-9]+$/.test(keys[i]) && portNear1(no,keys[i])) out.push(keys[i]); } return out; }
function portTankerUse(no){ var e=document.getElementById('psVeh'); if(!e) return; e.value=no; vehInput(e); try{ portTpNote(); }catch(err){} }
/* Take back what the auto-fill put in (only the fields the operator has not changed since), so one tanker's product,
   capacity or driver contact never stays behind when the number is changed to another vehicle. */
function portTankerUnfill(){
  var a=_psAuto; _psAuto={no:'',p:'',c:'',ph:''}; if(!a.no) return;
  var p=document.getElementById('psProduct'), c=document.getElementById('psCap'), d=document.getElementById('psDriver');
  if(p && a.p && p.value===a.p) p.value='';
  if(c && a.c && c.value===a.c) c.value='';
  if(d && a.ph && d.value===a.ph) d.value='';
}
function portTankerFill(){
  var e=document.getElementById('psVeh'), note=document.getElementById('psTkNote'); if(!e||!note) return;
  var no=vehKey(e.value), t=portTankers[no];
  if(!no){ note.innerHTML=''; portTankerUnfill(); return; }
  if(t){
    if(_psAuto.no!==no){
      portTankerUnfill();
      var p=document.getElementById('psProduct'), c=document.getElementById('psCap'), d=document.getElementById('psDriver'), a={no:no,p:'',c:'',ph:''};
      if(p && t.p){ portSetSelect(p, t.p); a.p=t.p; }
      if(c && t.mt){ portSetSelect(c, t.mt+' MT'); a.c=t.mt+' MT'; }
      if(d && t.ph && !String(d.value||'').trim()){ d.value=t.ph; a.ph=t.ph; }   // a contact the operator typed is never overwritten
      _psAuto=a;
    }
    var got=[]; if(_psAuto.p) got.push('product'); if(_psAuto.c) got.push('capacity'); if(_psAuto.ph) got.push('driver contact');
    var gotTxt=got.length ? (got.length>1 ? (got.slice(0,-1).join(', ')+' and '+got[got.length-1]) : got[0])+' filled in. Check '+(got.length>1?'them':'it')+'.' : 'Check the details.';
    note.innerHTML='<div class="ps-tk ok">✓ In the tanker master'+(t.p?(' · '+escapeHtml(t.p)):'')+(t.mt?(' · '+escapeHtml(t.mt)+' MT'):'')+(t.dn?(' · driver '+escapeHtml(t.dn)):'')+' — '+gotTxt+(t.ph?'':' No driver contact in the master — type it.')+'</div>';
    return;
  }
  portTankerUnfill();
  if(!Object.keys(portTankers).length){ note.innerHTML=''; return; }   // no tanker master uploaded yet: nothing to compare with
  if(isValidVehicleNo(no)){
    var near=portTankerNear(no);
    note.innerHTML='<div class="ps-tk warn">⚠ Not in the tanker master — check the number.'+(near.length?(' Did you mean '+near.map(function(n){ return '<a href="#" onclick="portTankerUse(\''+n+'\');return false">'+n+'</a>'; }).join(' · ')+'?'):'')+'</div>';
  } else if(no.length>=9){
    note.innerHTML='<div class="ps-tk warn">Number format: 2 letters, 2 digits, 1–2 letters, then exactly 4 digits (MH49AZ9222 or HR55Q2234).</div>';
  } else note.innerHTML='';
}

/* ---- Billing person (the Billing login is shared, so every bill names who made it) ---- */
var PORT_BILL_PERSONS_DEFAULT=['Akash','Roshan','Tushar','Dhiraj','Yuvraj','Harshika','Damyanti','Harsh','Vinod','Aditya','Arohi','Nikhil','Shubham','Pratik','Ankit','Mayuri','Achal','Janak','Aman','Tirth','Darshan','Param','Ravi'];   // + Darshan, Param, Ravi (owner, 19 Nov)
var portBillPersons=PORT_BILL_PERSONS_DEFAULT.slice();
/* 18 Nov (late night, owner): NO name is preselected anywhere in Billing. When a person picks his name on a vehicle,
   the name is saved on THAT vehicle (billClaim) and every Billing screen shows it; the others take the next vehicle.
   Another screen can take a vehicle over, after a warning. The bill takes the name off. */
function portBillPersonDefault(){ return ''; }
function portBillPersonPick(v){}
var _pbBulkPerson='', _pbTake={};
function portCid(){   // this browser (the Billing login is shared, so the screen — not the login — is what picks a vehicle)
  try{ var c=localStorage.getItem('wheelon_cid'); if(!c){ c='c'+Math.random().toString(36).slice(2,10)+Date.now().toString(36); localStorage.setItem('wheelon_cid',c); } return c; }
  catch(e){ if(!window._portCidMem) window._portCidMem='c'+Math.random().toString(36).slice(2,10)+Date.now().toString(36); return window._portCidMem; }
}
/* who has picked this vehicle for billing (a pick older than the vehicle's last allocation no longer counts) */
function portBillClaim(x){
  var c=x&&x.billClaim; if(!c||!c.person) return null;
  if(x.allocatedAt && c.at && new Date(c.at).getTime()<new Date(x.allocatedAt).getTime()) return null;
  return c;
}
function portBillClaimMine(c){ return !!(c && c.cid && c.cid===portCid()); }
/* "Take over" was pressed on this screen for the pick that is on the vehicle NOW (a later pick by somebody else is a new
   notice: it shows again and has to be taken over again). */
function portBillSig(c){ return c ? (String(c.person)+'|'+String(c.at||'')) : '-'; }
function portBillTook(x){
  var id=x&&x._id, t=id?_pbTake[id]:null; if(!t) return false;
  var c=portBillClaim(x);
  if(c && !portBillClaimMine(c) && t.sig!==portBillSig(c)){ delete _pbTake[id]; return false; }
  return true;
}
function portBillTakeSet(x){ var c=portBillClaim(x); _pbTake[x._id]={ sig:portBillSig(c), from:(c?c.person:'') }; }
/* The pick of a name is a save too, and the next click (another pick, Confirm Bill) must wait for it instead of being
   refused with "Still saving…": such saves run one after the other, each waiting (a few seconds at most) for a save
   that is still on its way. */
async function portSaveIdle(maxMs){ var t0=Date.now(); while(_saveBusy && (Date.now()-t0)<(maxMs||8000)){ await new Promise(function(r){ setTimeout(r,50); }); } }
var _portSaveQ=Promise.resolve();
function portSaveQueued(fn){
  var go=function(){ return portSaveIdle().then(fn); };
  var run=_portSaveQ.then(go, go);
  _portSaveQ=run.then(function(){}, function(){});
  return run;
}
/* Saves the pick. quiet = from inside the open bill form (the page is not drawn again). Returns true when saved. */
async function portBillClaimSet(id, person, quiet){
  var x=portRows.find(function(r){return String(r._id)===String(id);});
  // takeover + from: "I take it over from <the person this screen showed>" — the server refuses if somebody else has
  // picked it since, and the page then asks again with the right name.
  var body={ id:id, person:person||'', cid:portCid() }; if(x && portBillTook(x)){ body.takeover=true; body.from=_pbTake[id].from||''; }
  // a dropdown was used, not a button: no button is to be locked as "Saving…" for this save
  var send=function(b){ return portSaveQueued(function(){ var keep=_lastClickBtn; _lastClickBtn=null; var pr=api('/api/port/bill/claim','POST',b); _lastClickBtn=keep; return pr; }); };
  var d=await send(body);
  for(var tries=0; d && d.claimed && tries<3; tries++){
    if(confirm(d.by+' is billing this vehicle.\n\nTake it over'+(person?(' for '+person):'')+'?')){ body={ id:id, person:person||'', cid:portCid(), takeover:true, from:d.by }; d=await send(body); }
    else { if(!quiet) portRefresh(); return false; }
  }
  if(d && d.success){ delete _pbTake[id]; toast(person?('✓ '+person+' is billing '+((x&&x.vehicleNo)||'this vehicle')):'✓ Name taken off'); if(!quiet) portRefresh(); return true; }
  toast((d&&d.error)||'Failed','var(--red)'); if(!quiet) portRefresh(); return false;
}
function portBillTakeOver(id){ var x=portRows.find(function(r){return String(r._id)===String(id);}); if(x) portBillTakeSet(x); portRenderNow(); }
function portBillPersonSelect(id,cur,extra){
  var o='<option value="">Select…</option>';
  portBillPersons.forEach(function(n){ o+='<option value="'+escapeHtml(n)+'"'+(n===cur?' selected':'')+'>'+escapeHtml(n)+'</option>'; });
  if(cur && portBillPersons.indexOf(cur)<0) o+='<option value="'+escapeHtml(cur)+'" selected>'+escapeHtml(cur)+'</option>';
  return '<select id="'+id+'" class="port-input pb-person"'+(extra||'')+'>'+o+'</select>';
}
function portBillPersonsOf(x){
  var p=[]; if(x.bill1&&x.bill1.person) p.push(x.bill1.person);
  if(x.bill2&&x.bill2.person&&p.indexOf(x.bill2.person)<0) p.push(x.bill2.person);
  if(!p.length&&x.billPerson) p.push(x.billPerson);
  return p;
}
/* Billing page column: who billed (billed rows) / a dropdown to pick the person (rows waiting for a bill). */
function portBillPersonCell(x){
  var done=portBillPersonsOf(x), billed=x.billStatus==='billed';
  if(billed) return done.length?escapeHtml(done.join(' · ')):'—';
  var c=portBillClaim(x), first=(done.length?('<div style="font-size:10px;color:var(--text3);margin-top:3px">1st bill: '+escapeHtml(done.join(' · '))+'</div>'):'');
  // Picked on another screen: everybody sees who is billing it; it is taken over only on purpose.
  if(c && !portBillClaimMine(c) && !portBillTook(x))
    return '<span class="wlt-badge" id="pbRowClaim_'+x._id+'" style="background:#fff3d6;color:#7a4b00;border-color:#f0cf8a;font-weight:700" title="'+escapeHtml(c.person)+' picked this vehicle'+(c.at?(' · '+portTime(c.at)):'')+'">🧾 '+escapeHtml(c.person)+' is billing</span>'+
      '<button class="wlt-btn" style="margin-left:6px;padding:3px 8px;font-size:11px" onclick="portBillTakeOver(\''+x._id+'\')" title="Bill this vehicle yourself instead">Take over</button>'+first;
  return portBillPersonSelect('pbRowPerson_'+x._id, (c && portBillClaimMine(c))?c.person:'', ' onchange="portBillClaimSet(\''+x._id+'\',this.value)" style="margin:0;padding:6px 8px;font-size:12px"')+
    ((c && !portBillClaimMine(c))?('<div style="font-size:10px;color:#7a4b00;margin-top:3px">'+escapeHtml(c.person)+' had picked it</div>'):'')+first;
}

/* ---- Rate master: one rate per port, PRODUCT (19 Nov, owner: Propane / LPG) and billing type (FOR / EX) ----
   A rate saved before 19 Nov has no product: it goes on applying to both products until the rate master is saved again. */
var portRates=[], _portRatesV='', _rmPorts=[], _rmProducts=PORT_PRODUCTS.slice();
function portRateProduct(v){ var k=String(v==null?'':v).trim().toLowerCase(); return k.indexOf('prop')===0?'Propane':(k.indexOf('lpg')===0?'LPG':''); }
function portMayRate(){ return !!(currentUser && (currentUser.isSuperAdmin===true || currentUser.canRateMaster===true)); }   // the owner + ticked logins only (an admin login is not enough)
/* The rate for a port + billing type + product: the row of that product, else a row saved without a product (old). */
function portRateOf(port,type,product){
  var t=String(type||'').toUpperCase(); if(t!=='FOR'&&t!=='EX') return null;
  var pr=portRateProduct(product), old=null;
  for(var i=0;i<portRates.length;i++){ var r=portRates[i]; if(!r || portKey(r.port)!==portKey(port) || String(r.type||'').toUpperCase()!==t) continue;
    var rp=portRateProduct(r.product);
    if(pr && rp===pr) return r;
    if(!rp && !old) old=r; }
  return old;
}
function portRateFmt(n){ var v=Number(n); if(!isFinite(v)) return ''; try{ return v.toLocaleString('en-IN',{maximumFractionDigits:2}); }catch(e){ return String(v); } }
/* Billing page "Rate" column: the rate saved with the customer bill, else today's rate for the port + the vehicle's
   product + the BA's FOR / EX. */
function portRateVal(x){
  if(x.bill2 && x.bill2.rate!=null && x.bill2.rate!=='') return { rate:x.bill2.rate, type:x.bill2.rateType||'', product:x.bill2.rateProduct||'', saved:true };
  var bt=String(x.billingType||'').toUpperCase(); if(bt!=='FOR'&&bt!=='EX') return null;
  var r=portRateOf(x.port,bt,x.productType); return { rate:(r?r.rate:null), type:bt, product:portRateProduct(x.productType), saved:false };
}
/* "Dahej · LPG · FOR" — what a rate belongs to (the product is left out when it is not known) */
function portRateWhat(x,v){ return [x.port||'', v.product||'', v.type||''].filter(function(z){ return !!z; }).join(' · '); }
function portRateCell(x){
  var v=portRateVal(x); if(!v) return '—';
  if(v.rate==null) return '<span class="wlt-badge pend" title="No rate in the rate master for '+escapeHtml(portRateWhat(x,v))+'">no rate · '+escapeHtml(v.type)+'</span>';
  return (v.saved?'<b>':'')+escapeHtml(portRateFmt(v.rate))+(v.saved?'</b>':'')+' <span style="font-size:10px;color:var(--text3);font-weight:600">'+escapeHtml(v.type)+'</span>';
}
async function portLoadRates(){ try{ var d=await api('/api/port/rates'); if(d&&d.success){ portRates=d.rows||[]; return d; } }catch(e){} return null; }
async function portRateOpen(){
  if(!portMayRate()){ toast('Only the owner or a login with “Can set the rate master” can do this','var(--red)'); return; }
  portModal('💲 Rate master','<div style="color:var(--text3);font-size:12px">Loading…</div>');
  var d=await portLoadRates();
  if(!d){ toast('Could not load the rates','var(--red)'); var m0=document.getElementById('portModal'); if(m0) m0.style.display='none'; return; }
  _rmPorts=(d.ports&&d.ports.length)?d.ports:portBillPorts();
  _rmProducts=(d.products&&d.products.length)?d.products.map(String):PORT_PRODUCTS.slice();
  // One row for every port × product × FOR / EX. A rate saved before 19 Nov (no product) applied to both products: it
  // is shown for both, so nothing changes until the owner corrects the one that differs and saves.
  var rows=[], hasOld=portRates.some(function(r){ return r && !portRateProduct(r.product); });
  var same=function(z,port,product,type){ return portKey(z.port)===portKey(port) && z.product===product && z.type===type; };
  _rmPorts.forEach(function(p){ _rmProducts.forEach(function(pr){ ['FOR','EX'].forEach(function(t){ var r=portRateOf(p,t,pr); rows.push({ port:p, product:pr, type:t, rate:(r?r.rate:'') }); }); }); });
  portRates.forEach(function(r){ if(!r) return; var t=String(r.type||'').toUpperCase(), rp=portRateProduct(r.product);
    (rp?[rp]:_rmProducts).forEach(function(pr){ if(!rows.some(function(z){ return same(z,r.port,pr,t); })) rows.push({ port:r.port, product:pr, type:t, rate:r.rate }); }); });
  portRateRender(rows, d, hasOld);
}
function portRateRowHtml(r,i){
  var po='<option value="">Port…</option>'+_rmPorts.map(function(p){ return '<option value="'+escapeHtml(p)+'"'+(portKey(p)===portKey(r.port)?' selected':'')+'>'+escapeHtml(p)+'</option>'; }).join('');
  if(r.port && !_rmPorts.some(function(p){ return portKey(p)===portKey(r.port); })) po+='<option value="'+escapeHtml(r.port)+'" selected>'+escapeHtml(r.port)+'</option>';
  var pro='<option value="">Product…</option>'+_rmProducts.map(function(p){ return '<option value="'+escapeHtml(p)+'"'+(p===r.product?' selected':'')+'>'+escapeHtml(p)+'</option>'; }).join('');
  var to='<option value="">Type…</option><option'+(r.type==='FOR'?' selected':'')+'>FOR</option><option'+(r.type==='EX'?' selected':'')+'>EX</option>';
  return '<div class="rm-row"><select class="port-input rm-port" title="Port">'+po+'</select>'+
    '<select class="port-input rm-product" title="Product">'+pro+'</select>'+
    '<select class="port-input rm-type" title="Billing type">'+to+'</select>'+
    '<input class="port-input rm-rate" type="number" inputmode="decimal" min="0" step="any" placeholder="Rate" title="Rate" value="'+escapeHtml(r.rate===''||r.rate==null?'':String(r.rate))+'"></div>';
}
/* Four boxes per rate: Port · Product · Type · Rate. On a wide screen they sit in one line under a heading; on a phone
   each rate takes two lines (Port + Product, then Type + Rate) so that nothing is cut off. */
var PORT_RATE_CSS='<style>#rmHead,#rmBody .rm-row{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1.15fr) minmax(0,.9fr) minmax(0,1.1fr);gap:8px;align-items:center}'+
  '#rmHead{font-size:11px;font-weight:600;color:var(--text3);margin-bottom:4px}#rmBody .rm-row{margin-bottom:8px}#rmBody .rm-row .port-input{margin:0;padding:8px;min-width:0;width:100%}'+
  '@media (max-width:540px){#rmHead{display:none}#rmBody .rm-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr);padding-bottom:9px;margin-bottom:9px;border-bottom:1px dashed var(--border)}}</style>';
function portRateRender(rows, d, hasOld){
  var upd=(d&&d.updatedAt)?('Last saved '+portTime(d.updatedAt)+(d.updatedByName?(' by '+escapeHtml(d.updatedByName)):'')):'No rates saved yet';
  portModal('💲 Rate master', PORT_RATE_CSS+
    '<div style="font-size:12px;color:var(--text3);margin-bottom:10px;line-height:1.5">One rate for each port, product and billing type. Billing shows this rate automatically from the vehicle\'s port and product and the FOR / EX the BA picked, and the bill keeps the rate it was made with. Leave a rate empty if that port + product + type is not used.</div>'+
    (hasOld?'<div id="rmOldNote" style="font-size:12px;color:#8a5a00;background:#fff6e0;border:1px solid #f3d38a;border-radius:8px;padding:7px 10px;margin-bottom:10px;line-height:1.5">The rates saved earlier had no product, so they are shown here for <b>both</b> Propane and LPG. Correct the ones that differ (empty a rate that is not used), then press <b>Save rates</b>.</div>':'')+
    '<div id="rmHead"><span>Port name</span><span>Product</span><span>Type</span><span>Rate</span></div>'+
    '<div id="rmBody">'+rows.map(portRateRowHtml).join('')+'</div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn btn-primary" onclick="portRateSave()">✓ Save rates</button><button class="btn" onclick="portRateAddRow()">＋ Add row</button></div>'+
    '<div style="font-size:11px;color:var(--text3);margin-top:10px">'+upd+'</div>');
  try{ var box=document.querySelector('#portModal > div'); if(box) box.style.maxWidth='560px'; }catch(e){}   // four boxes in a line need a little more room than the other popups
}
function portRateCollect(){
  var out=[]; document.querySelectorAll('#rmBody .rm-row').forEach(function(tr){
    var p=tr.querySelector('.rm-port'), pr=tr.querySelector('.rm-product'), t=tr.querySelector('.rm-type'), r=tr.querySelector('.rm-rate');
    out.push({ port:p?p.value:'', product:pr?pr.value:'', type:t?t.value:'', rate:r?String(r.value||'').trim():'' });
  });
  return out;
}
function portRateAddRow(){ var b=document.getElementById('rmBody'); if(!b) return; b.insertAdjacentHTML('beforeend', portRateRowHtml({port:'',product:'',type:'',rate:''}, 0)); }
async function portRateSave(){
  var rows=portRateCollect().filter(function(r){ return r.rate!==''; });   // a row left without a rate = no rate for that port + product + type
  var seen={};
  for(var i=0;i<rows.length;i++){
    var r=rows[i];
    if(!r.port){ toast('Pick the port for every row','var(--red)'); return; }
    if(_rmProducts.indexOf(r.product)<0){ toast('Pick the product (Propane or LPG) for '+r.port,'var(--red)'); return; }
    if(r.type!=='FOR'&&r.type!=='EX'){ toast('Pick FOR or EX for '+r.port+' '+r.product,'var(--red)'); return; }
    if(r.rate===''||!isFinite(Number(r.rate))||Number(r.rate)<0){ toast('Enter the rate for '+r.port+' '+r.product+' '+r.type,'var(--red)'); return; }
    var k=portKey(r.port)+'|'+r.product+'|'+r.type; if(seen[k]){ toast(r.port+' '+r.product+' '+r.type+' is entered twice','var(--red)'); return; } seen[k]=1;
  }
  var d=await api('/api/port/rates','POST',{ rows:rows });
  if(d&&d.success){
    portRates=d.rows||[]; toast('✓ Rates saved');
    var m=document.getElementById('portModal'); if(m) m.style.display='none';
    try{ var pa=document.getElementById('portApp'); if(pa && pa.style.display!=='none') portRenderNow(); }catch(e){}
  } else toast((d&&d.error)||'Could not save the rates','var(--red)');
}

/* ---- Day zero (owner only): delete all port data, next Gate token = 1 ---- */
async function portDayZeroOpen(){
  if(!uiIsSuperAdmin()){ toast('Only the owner can reset to day zero','var(--red)'); return; }
  portModal('🧹 Day zero','<div style="color:var(--text3);font-size:12px">Counting…</div>');
  var d=await api('/api/port/day-zero');
  if(!(d&&d.success)){ toast((d&&d.error)||'Could not read the counts','var(--red)'); var m0=document.getElementById('portModal'); if(m0) m0.style.display='none'; return; }
  var c=d.counts||{};
  var line=function(n,l){ return '<tr><td style="padding:3px 10px 3px 0;text-align:right;font-weight:700">'+(n||0)+'</td><td style="padding:3px 0">'+l+'</td></tr>'; };
  portModal('🧹 Day zero — delete all port data',
    '<div style="font-size:13px;line-height:1.6;color:var(--text2)">This deletes <b>all port data</b> so WHEELON starts clean. It cannot be undone.</div>'+
    '<table style="font-size:13px;margin:10px 0">'+line(c.portVehicles,'vehicle entries (Gate → Trip End)')+line(c.portPhotos,'photos (weighment slips, GRN)')+line(c.portDeleted,'copies of deleted vehicles')+
      line(c.tripManual,'transport-team manual entries')+line(c.rebillRequests,'rebill requests')+line(c.portFlags,'wrong-number reports')+line(c.vehicleTrips,'last-trip notes')+line(c.portStock,'stock-point entries')+'</table>'+
    '<div style="font-size:12px;line-height:1.6;color:var(--text2)">The next Gate token will be <b>1</b> (last token now: '+(d.lastToken||0)+'). From day zero a tanker can be entered again only after its previous trip is ended.<br><b>Stays:</b> users and logins, all masters, the tanker master, the rate master, the fleet dashboard.</div>'+
    '<div style="font-size:12px;color:#8a5a00;background:#fff6e0;border:1px solid #f3d38a;border-radius:8px;padding:8px 10px;margin:10px 0;line-height:1.5">Download the full Excel report first (⬇ Report by dates) if you want to keep the old entries.</div>'+
    (d.dayZeroAt?('<div style="font-size:11px;color:var(--text3);margin-bottom:8px">Last day zero: '+portTime(d.dayZeroAt)+(d.dayZeroBy?(' by '+escapeHtml(d.dayZeroBy)):'')+'</div>'):'')+
    '<label class="pa-inl-lbl">Type DELETE ALL to confirm</label><input id="dzConfirm" class="port-input" autocomplete="off" placeholder="DELETE ALL" style="margin-bottom:10px">'+
    '<button class="btn" style="background:#991b1b;color:#fff;border-color:#991b1b" onclick="portDayZeroDo()">🧹 Delete all port data</button>');
}
async function portDayZeroDo(){
  if(pval('dzConfirm')!=='DELETE ALL'){ toast('Type DELETE ALL (capital letters) to confirm','var(--red)'); return; }
  var d=await api('/api/port/day-zero','POST',{ confirm:'DELETE ALL' });
  if(d&&d.success){
    toast('✓ Day zero done — the next Gate token is 1');
    var m=document.getElementById('portModal'); if(m) m.style.display='none';
    try{ if(typeof pmLoadReports==='function') pmLoadReports(); }catch(e){}
  } else toast((d&&d.error)||'Day zero failed','var(--red)');
}

/* ---- Port Management → Masters (owner): tanker master upload + the billing-person list ---- */
function pmExtraMastersHtml(mm, billPersons){
  var n=(mm&&mm.tankerCount)||0, at=(mm&&mm.tankerUpdatedAt)?(' · updated '+portTime(mm.tankerUpdatedAt)):'';
  return '<div class="pm-master-row"><span><b>Tanker master</b> <span class="pm-muted">'+n+' tankers'+at+' — the Gate fills product, capacity and driver contact from it</span></span><span class="pm-actions"><label class="btn" style="cursor:pointer">⬆ Upload tanker list<input type="file" accept=".xlsx,.xls,.csv" style="display:none" onchange="pmTankerUpload(this)"></label></span></div>'+
    '<div class="pm-master-row"><span><b>Billing persons</b> <span class="pm-muted">'+((billPersons||[]).length)+' names — the dropdown on the Billing page</span></span><span class="pm-actions"><button class="btn" onclick="pmBillPersonsOpen()">✏ Edit list</button></span></div>';
}
var _pmTankerRows=null, _pmTankerCmp=null;
function pmTankerUpload(input){
  var f=(input.files||[])[0]; input.value=''; if(!f) return;
  if(typeof XLSX==='undefined'){ toast('Excel engine still loading — try again','var(--amber)'); return; }
  var rd=new FileReader();
  rd.onload=async function(e){
    try{
      var wb=XLSX.read(new Uint8Array(e.target.result),{type:'array'}), ws=wb.Sheets[wb.SheetNames[0]];
      var aoa=XLSX.utils.sheet_to_json(ws,{header:1,blankrows:false,defval:''});
      var hIdx=-1, cNo=-1;
      for(var r=0;r<Math.min(aoa.length,15);r++){ var ci=pmFindCol(aoa[r],['tanker no','vehicle no','truck no','tanker','vehicle']); if(ci>=0){ hIdx=r; cNo=ci; break; } }
      if(hIdx<0){ toast('No "TANKER NO" column found in the file','var(--red)'); return; }
      var h=aoa[hIdx], cType=pmFindCol(h,['type','product']), cMt=pmFindCol(h,['mt','capacity']), cCo=pmFindCol(h,['cordinator','coordinator']), cMg=pmFindCol(h,['manager']),
          cDn=pmFindCol(h,["driver's name",'driver name','drivers name']), cPh=pmFindCol(h,['contact','phone','mobile']);
      var get=function(row,c){ return c>=0 ? String(row[c]==null?'':row[c]).trim() : ''; };
      var rows=[], skipped=[], seen={};
      for(var i=hIdx+1;i<aoa.length;i++){
        var row=aoa[i]; if(!row) continue; var raw=get(row,cNo); if(!raw) continue;
        var no=vehKey(raw);
        if(!isValidVehicleNo(no)){ skipped.push({ no:raw, why:'number format' }); continue; }
        if(seen[no]){ skipped.push({ no:no, why:'repeated in the file' }); continue; } seen[no]=1;
        rows.push({ no:no, product:get(row,cType), mt:get(row,cMt), coordinator:get(row,cCo), manager:get(row,cMg), driverName:get(row,cDn), driverPhone:get(row,cPh) });
      }
      if(!rows.length){ toast('No valid tanker numbers found in the file','var(--red)'); return; }
      var cur=await api('/api/port/vehicles'); var old=(cur&&cur.success&&cur.tankers)||{}, fleet={};
      ((cur&&cur.fleet)||[]).forEach(function(n){ fleet[vehKey(n)]=1; });
      var isNew=[], changed=[], same=0;
      rows.forEach(function(t){ var o=old[t.no]; if(!o){ isNew.push(t.no); return; }
        var p=String(t.product||'').toUpperCase().indexOf('PROP')===0?'Propane':(String(t.product||'').toUpperCase().indexOf('LPG')===0?'LPG':''), mt=String(parseFloat(t.mt)||'');
        if((o.p||'')!==p || String(parseFloat(o.mt)||'')!==mt) changed.push(t.no); else same++; });
      var gone=Object.keys(old).filter(function(n){ return !seen[n]; });
      var notInFleet=Object.keys(fleet).length ? rows.filter(function(t){ return !fleet[t.no]; }).map(function(t){ return t.no; }) : null;
      var fleetOnly=Object.keys(fleet).length ? Object.keys(fleet).filter(function(n){ return !seen[n]; }) : null;
      _pmTankerRows=rows; _pmTankerCmp={ skipped:skipped, isNew:isNew, changed:changed, gone:gone, notInFleet:notInFleet, fleetOnly:fleetOnly };
      var li=function(a,b){ return '<tr><td style="padding:3px 10px 3px 0;text-align:right;font-weight:700">'+a+'</td><td style="padding:3px 0">'+b+'</td></tr>'; };
      portModal('Tanker master — check before saving',
        '<table style="font-size:13px;margin-bottom:8px">'+li(rows.length,'tankers ready to save')+li(skipped.length,'rows skipped (number not in the fixed format, or repeated)')+'</table>'+
        (skipped.length?('<div style="font-size:11.5px;color:#8a5a00;background:#fff6e0;border:1px solid #f3d38a;border-radius:8px;padding:7px 10px;margin-bottom:8px;line-height:1.6;max-height:150px;overflow:auto">'+skipped.slice(0,30).map(function(z){ return escapeHtml(z.no)+' — '+escapeHtml(z.why); }).join('<br>')+'</div>'):'')+
        '<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:var(--text3);margin:8px 0 2px">Compared with the tanker master in WHEELON now</div>'+
        '<table style="font-size:13px">'+li(isNew.length,'new')+li(changed.length,'product or MT changed')+li(same,'unchanged')+li(gone.length,'in WHEELON now but not in this file (will be removed)')+'</table>'+
        (notInFleet?('<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:var(--text3);margin:10px 0 2px">Compared with the vehicle (GPS) master</div><table style="font-size:13px">'+li(rows.length-notInFleet.length,'of these tankers are in the vehicle master')+li(notInFleet.length,'are not in the vehicle master (not tracked on the dashboard)')+li(fleetOnly.length,'vehicle-master trucks are not in this file')+'</table>'):'')+
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn btn-primary" onclick="pmTankerSave()">✓ Save '+rows.length+' tankers</button><button class="btn" onclick="pmTankerCmpExcel()">⬇ Comparison (Excel)</button></div>'+
        '<div style="font-size:11px;color:var(--text3);margin-top:8px">Saving replaces the tanker master. The vehicle (GPS) master is not changed.</div>');
    }catch(err){ toast('Could not read the file','var(--red)'); }
  };
  rd.readAsArrayBuffer(f);
}
async function pmTankerSave(){
  if(!_pmTankerRows||!_pmTankerRows.length) return;
  var d=await api('/api/port/master/replace','POST',{ type:'tanker', rows:_pmTankerRows });
  if(d&&d.success){
    toast('✓ Tanker master saved — '+d.count+' tankers'); _portTankersAt=0; _pmTankerRows=null;
    var m=document.getElementById('portModal'); if(m) m.style.display='none';
    try{ loadPortMgmt(); }catch(e){}
  } else toast((d&&d.error)||'Could not save the tanker master','var(--red)');
}
function pmTankerCmpExcel(){
  if(typeof XLSX==='undefined'||!_pmTankerRows||!_pmTankerCmp){ toast('Nothing to download','var(--amber)'); return; }
  try{
    var c=_pmTankerCmp, wb=XLSX.utils.book_new();
    var one=function(name,head,rows){ XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([head].concat(rows)), name); };
    one('Ready',['Tanker no','Product','MT','Coordinator','Manager','Driver','Driver contact'],_pmTankerRows.map(function(t){ return [t.no,t.product,t.mt,t.coordinator,t.manager,t.driverName,t.driverPhone]; }));
    one('Skipped',['As written in the file','Why'],c.skipped.map(function(z){ return [z.no,z.why]; }));
    one('New',['Tanker no'],c.isNew.map(function(n){ return [n]; }));
    one('Changed',['Tanker no'],c.changed.map(function(n){ return [n]; }));
    one('Removed',['Tanker no'],c.gone.map(function(n){ return [n]; }));
    if(c.notInFleet){ one('Not in vehicle master',['Tanker no'],c.notInFleet.map(function(n){ return [n]; })); one('Vehicle master only',['Vehicle no'],c.fleetOnly.map(function(n){ return [n]; })); }
    XLSX.writeFile(wb,'Wheelon_Tanker_master_check.xlsx');
  }catch(e){ toast('Download failed','var(--red)'); }
}
function pmBillPersonsOpen(){
  portModal('Billing persons',
    '<div style="font-size:12px;color:var(--text3);margin-bottom:8px;line-height:1.5">One name per line. This is the dropdown on the Billing page. Removing a name does not change bills already made.</div>'+
    '<textarea id="pmBpText" class="port-input" style="min-height:240px;font-family:inherit;line-height:1.6">'+escapeHtml(portBillPersons.join('\n'))+'</textarea>'+
    '<div style="margin-top:10px"><button class="btn btn-primary" onclick="pmBillPersonsSave()">✓ Save list</button></div>');
}
async function pmBillPersonsSave(){
  var el=document.getElementById('pmBpText'); if(!el) return;
  var names=String(el.value||'').split(/\r?\n/).map(function(s){ return s.trim(); }).filter(Boolean);
  if(!names.length){ toast('Enter at least one name','var(--red)'); return; }
  var d=await api('/api/port/master/replace','POST',{ type:'billperson', rows:names });
  if(d&&d.success){
    toast('✓ Billing persons saved — '+d.count+' names');
    var m=document.getElementById('portModal'); if(m) m.style.display='none';
    try{ loadPortMgmt(); }catch(e){}
  } else toast((d&&d.error)||'Could not save the list','var(--red)');
}

/* ---- Start the saved session. 18 Nov: only once every script block above has been read — on a slow network the old
   call ran too early ("routeAfterLogin is not defined") and left a blank screen. Port logins start at once; dashboard
   logins wait for the chart / Excel libraries (now loaded with "defer") to be ready. ---- */
(function(){
  var started=false; function go(){ if(started) return; started=true; restoreSession(); }
  var isPort=false; try{ var u=JSON.parse(localStorage.getItem('wheelon_user')||'null'); isPort=!!(u && wheelonIsPort(u.role)); }catch(e){}
  if(isPort || document.readyState!=='loading') go(); else document.addEventListener('DOMContentLoaded', go);
})();
</script>

</body>
</html>
