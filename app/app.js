/* ===== Phase B2 Slime Hero (v34) ===== */
function __oraclClamp(n, a, b){ return Math.max(a, Math.min(b, n)); }

function initSlimeHero(){
  const blob = document.getElementById("slimeBlob");
  if(!blob) return;

  const elEmotion = document.getElementById("slimeEmotionLabel");
  const elStage = document.getElementById("slimeStageLabel");
  const elLevel = document.getElementById("slimeLevelLabel");
  const elXp = document.getElementById("slimeXpLabel");
  const elStreak = document.getElementById("slimeStreakLabel");
  const elTime = document.getElementById("slimeTimeLabel");
  const elTrades = document.getElementById("slimeTradesLabel");
  const fill = document.getElementById("slimeEvoFill");
  const stages = ["blob","hatchling","runner","hunter","apex"];
  const stageNames = {blob:"BLOB", hatchling:"HATCHLING", runner:"RUNNER", hunter:"HUNTER", apex:"APEX"};
  const emoNames = {chill:"CHILL", locked_in:"LOCKED IN", hype:"HYPE", confused:"CONFUSED", worried:"WORRIED", angry:"ANGRY"};

  // Persistent stats (paper / UI-only)
  const SKEY="ORACL_SLIME_STATS_V34";
  let st;
  try{ st = JSON.parse(localStorage.getItem(SKEY)||"{}"); }catch(e){ st = {}; }
  st.xp = st.xp || 0;
  st.trades = st.trades || 0;
  st.streak = st.streak || 0;
  st.startedAt = st.startedAt || Date.now();

  function computeLevel(xp){
    // 100 xp per level (simple, deterministic)
    return Math.max(1, Math.floor(xp/100)+1);
  }
  function computeStage(level){
    const idx = __oraclClamp(Math.floor((level-1)/50), 0, stages.length-1);
    return stages[idx];
  }
  function updateBar(stage, level){
    const idx = stages.indexOf(stage);
    document.querySelectorAll("#sec-slime-hero .evo-stage").forEach((n)=>{
      n.classList.toggle("active", n.getAttribute("data-stage")===stage);
    });
    const within = (level-1) % 50; // 0..49
    const stageBase = (idx*50);
    const totalLevels = 250; // 5*50
    const progressLevels = stageBase + within;
    const pct = __oraclClamp((progressLevels/(totalLevels-1))*100, 0, 100);
    if(fill) fill.style.width = pct.toFixed(1)+"%";
  }
  function setEmotionFromScanner(){
    // Try to derive from existing scanner label text
    const candidates = [
      document.getElementById("scannerState"),
      document.getElementById("scanner_state"),
      document.querySelector("[data-role='scanner-state']"),
      document.querySelector("#sec-b1 .title"),
      document.querySelector("#sec-b1 .pill-active")
    ];
    let txt="";
    for(const c of candidates){
      if(c && c.textContent){ txt = c.textContent.trim(); if(txt) break; }
    }
    const t = txt.toLowerCase();
    let emo="chill";
    if(t.includes("why no trade") || t.includes("no trade") || t.includes("waiting")) emo="chill";
    else if(t.includes("next analysis") || t.includes("analysis")) emo="locked_in";
    else if(t.includes("scanner state") || t.includes("scanning")) emo="locked_in";
    else if(t.includes("entered") || t.includes("entry") || t.includes("buy") || t.includes("signal")) emo="hype";
    else if(t.includes("managing") || t.includes("manage")) emo="worried";
    else if(t.includes("exit") || t.includes("stop") || t.includes("loss") || t.includes("rug")) emo="angry";
    else if(t.includes("mixed") || t.includes("unclear")) emo="confused";
    // Debounce changes
    if(blob.getAttribute("data-emotion")!==emo){
      blob.setAttribute("data-emotion", emo);
      if(elEmotion) elEmotion.textContent = emoNames[emo] || emo.toUpperCase();
    }
  }
  function render(){
    const level = computeLevel(st.xp);
    const stage = computeStage(level);
    blob.setAttribute("data-stage", stage);
    if(elStage) elStage.textContent = stageNames[stage] || stage.toUpperCase();
    if(elLevel) elLevel.textContent = String(level);
    if(elXp) elXp.textContent = String(st.xp);
    if(elTrades) elTrades.textContent = String(st.trades);
    if(elStreak) elStreak.textContent = String(st.streak);
    const mins = Math.floor((Date.now()-st.startedAt)/60000);
    if(elTime) elTime.textContent = mins+"m";
    updateBar(stage, level);
    setEmotionFromScanner();
    localStorage.setItem(SKEY, JSON.stringify(st));
  }

  // Hook: when a trade is appended in UI, increment XP deterministically if possible.
  // Fallback: every 30s, simulate a small trade outcome to keep XP moving in demo mode.
  function bumpFromTrade(pnlSol){
    const base = Math.round(Math.abs(pnlSol)*100); // 1 SOL => 100 XP
    const streakMult = 1 + __oraclClamp(st.streak,0,7)*0.12; // up to ~1.84x
    const timeMult = 1 + __oraclClamp(Math.floor((Date.now()-st.startedAt)/3600000),0,12)*0.02; // +2%/hr cap
    const tradeMult = 1 + __oraclClamp(Math.floor(st.trades/25),0,10)*0.03; // +3% per 25 trades
    let xp = Math.round(base * streakMult * timeMult * tradeMult);
    if(pnlSol < 0) xp = Math.round(xp*0.35); // losses still teach
    st.xp += Math.max(1, xp);
    st.trades += 1;
    if(pnlSol > 0) st.streak += 1; else st.streak = 0;
    render();
  }

  // Try to observe trade list updates if present
  const tradeList = document.getElementById("recentTrades") || document.getElementById("trades") || document.querySelector("[data-role='recent-trades']");
  if(tradeList){
    const mo = new MutationObserver((muts)=>{
      // when new child added, bump a small deterministic xp
      // if the node contains +/-, parse number if possible
      muts.forEach(m=>{
        m.addedNodes && m.addedNodes.forEach(n=>{
          const t = (n.textContent||"").toLowerCase();
          const msol = t.match(/([-+]?[0-9]*\.?[0-9]+)\s*sol/);
          if(msol){
            bumpFromTrade(parseFloat(msol[1]));
          }else{
            // default tiny win for visibility
            bumpFromTrade(0.05);
          }
        });
      });
    });
    mo.observe(tradeList, {childList:true, subtree:true});
  } else {
    // Demo mode: simulate frequent paper trades (learn fast)
    setInterval(()=>{
      // deterministic-ish sequence based on time
      const sec = Math.floor(Date.now()/1000);
      const r = (sec % 13) - 6; // -6..6
      const pnl = r>=2 ? 0.10 : (r<=-3 ? -0.08 : 0.03);
      bumpFromTrade(pnl);
    }, 30000);
  }

  render();
}


// ORACL Trencher Console (UI-only) — One Page
(function(){
  const $ = (s)=>document.querySelector(s);
  // v9 micro-polish: tiny pulses to make UI feel alive
  function pulse(sel){
    const el = $(sel);
    if(!el) return;
    el.classList.remove("pulse");
    // force reflow
    void el.offsetWidth;
    el.classList.add("pulse");
  }

  const $$ = (s)=>Array.from(document.querySelectorAll(s));

  const state = {
    cfg: {
      slippage: 1.5,
      priorityFee: 0.0002,
      bribeFee: 0.0001,
      tradeAmt: 0.1,
      tp: 30,
      sl: 15,
      rememberCfg: true,
      rememberPk: false,
      pk: ""
    },
    kolCount: 0,
    botOn: false,
    history: [],
    historyPage: 1,
    historyPerPage: 12,
    streak: 0,
    orbMode: "SCANNING"
  };

  // ---- KOL list count (embedded at build time)
  const KOL_WALLETS = ["\"name\": \"Ansem (most likely)\",", "\"name\": \"Frosty Jays (Quant)\",", "\"name\": \"GoodTraderHotWallet1\",", "\"name\": \"GoodTraderHotWallet2\",", "\"name\": \"GoodTraderHotWallet3\",", "\"name\": \"GoodTraderHotWallet4\",", "\"name\": \"GoodTraderMainWallet\",", "\"name\": \"0xuezhang|985.eth\",", "\"name\": \"good trader2 (ACC/MEME)\",", "\"name\": \"minecraft test dev\",", "\"name\": \"cheffin 1-1000sol\",", "\"name\": \"RIPETH SECONDARY?\",", "\"name\": \"Truth Of Terninal\",", "\"name\": \"good trader 4 (500kpnl)\",", "\"name\": \"Truth Of Terminal 2\",", "\"name\": \"LITECOIN INSIDER?\",", "\"name\": \"\u2118\u03c5\u05c1\u05c5\u03d0\u05c1\u05c5\u0592\u1963\u05c1\u05c5\u05aa\uaab1\u05c1\u05c5\u194a\u05c1\u05c5,\",", "\"name\": \"eustaz dev wallet\",", "\"name\": \"xanse dumpin rugger\",", "\"name\": \"baller side wallet\","];
  state.kolCount = KOL_WALLETS.length;

  // ---- Persistence
  const CFG_KEY = "oracl_trencher_cfg_v3";
  const PK_KEY  = "oracl_trencher_pk_v3";

  function load(){
    try{
      const raw = localStorage.getItem(CFG_KEY);
      if(raw){
        const saved = JSON.parse(raw);
        Object.assign(state.cfg, saved);
      }
      const pk = localStorage.getItem(PK_KEY);
      if(pk && state.cfg.rememberPk){
        state.cfg.pk = pk;
      }
    }catch(e){}
  }

  function saveCfg(){
    try{
      if(state.cfg.rememberCfg){
        localStorage.setItem(CFG_KEY, JSON.stringify({
          slippage: num(state.cfg.slippage),
          priorityFee: num(state.cfg.priorityFee),
          bribeFee: num(state.cfg.bribeFee),
          tradeAmt: num(state.cfg.tradeAmt),
          tp: num(state.cfg.tp),
          sl: num(state.cfg.sl),
          rememberCfg: !!state.cfg.rememberCfg,
          rememberPk: !!state.cfg.rememberPk
        }));
      }else{
        localStorage.removeItem(CFG_KEY);
      }
    }catch(e){}
  }

  function savePk(){
    try{
      if(state.cfg.rememberPk && state.cfg.pk){
        localStorage.setItem(PK_KEY, state.cfg.pk);
      }else{
        localStorage.removeItem(PK_KEY);
      }
    }catch(e){}
  }

  function num(x){ const n = Number(x); return Number.isFinite(n)? n : 0; }

  
  function randBase58(n=44){
    const a="123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
    let s="";
    for(let i=0;i<n;i++) s += a[Math.floor(Math.random()*a.length)];
    return s;
  }
  async function copyText(t){
    try{ await navigator.clipboard.writeText(t); toast("Copied"); return true; }
    catch(e){
      try{
        const ta=document.createElement("textarea");
        ta.value=t; ta.style.position="fixed"; ta.style.left="-9999px";
        document.body.appendChild(ta); ta.select(); document.execCommand("copy");
        document.body.removeChild(ta); toast("Copied"); return true;
      }catch(e2){ toast("Copy failed"); return false; }
    }
  }

// ---- UI helpers
  function fmtSol(x){ return `${x.toFixed(3)} SOL`; }
  function fmtPct(x){ return `${x.toFixed(1)}%`; }
  function clamp(v,a,b){ return Math.max(a, Math.min(b, v)); }

  // ---- Slime emotion (auto only)
  function setSlimeMood(mood){
    // moods: off, thinking, win, loss
    const slime = $("#slime");
    const glow = $("#slimeGlow");
    slime.dataset.mood = mood;

    let hue = 0, sat = 1, bri = 1, scale = 1;
    if(mood === "off"){ hue = 210; sat=0.8; bri=0.75; scale=0.98; }
    if(mood === "thinking"){ hue = 190; sat=1.0; bri=1.0; scale=1.05; }
    if(mood === "win"){ hue = 155; sat=1.1; bri=1.05; scale=1.08; }
    if(mood === "loss"){ hue = 330; sat=0.95; bri=0.85; scale=1.02; }

    slime.style.filter = `hue-rotate(${hue}deg) saturate(${sat}) brightness(${bri}) drop-shadow(0 0 40px rgba(79,214,255,.25))`;
    slime.style.transform = `translateY(-2px) scale(${scale})`;
    glow.style.opacity = mood === "off" ? 0.45 : 0.95;
  }

  // ---- One-page scroll nav
  function hookScrollNav(){
    $$(".pill[data-scroll]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        const sel = btn.getAttribute("data-scroll");
        const el = document.querySelector(sel);
        if(el) el.scrollIntoView({behavior:"smooth", block:"start"});
      });
    });
  }

  // ---- Settings modal
  function openSettings(){
    $("#modalBackdrop").classList.remove("hidden");
    $("#settingsModal").classList.remove("hidden");
  }
  function closeSettings(){
    $("#modalBackdrop").classList.add("hidden");
    $("#settingsModal").classList.add("hidden");
  }

  function hookSettings(){
    $("#settingsBtn").addEventListener("click", openSettings);
    $("#closeSettings").addEventListener("click", closeSettings);
    $("#modalBackdrop").addEventListener("click", closeSettings);

    $$(".tab-mini").forEach(t=>{
      t.addEventListener("click", ()=>{
        $$(".tab-mini").forEach(x=>x.classList.remove("active"));
        t.classList.add("active");
        const id = t.dataset.stab;
        $$(".stab").forEach(p=>p.classList.add("hidden"));
        $("#stab-"+id).classList.remove("hidden");
      });
    });

    // bind inputs
    const bindNum = (id, key)=>{
      const el = $("#"+id);
      el.value = state.cfg[key];
      el.addEventListener("input", ()=>{ state.cfg[key]=el.value; });
    };
    bindNum("slippage","slippage");
    bindNum("priorityFee","priorityFee");
    bindNum("bribeFee","bribeFee");
    bindNum("tradeAmt","tradeAmt");
    bindNum("tp","tp");
    bindNum("sl","sl");

    $("#rememberCfg").checked = !!state.cfg.rememberCfg;
    $("#rememberCfg").addEventListener("change", e=>{
      state.cfg.rememberCfg = e.target.checked;
    });

    $("#saveCfg").addEventListener("click", ()=>{
      state.cfg.slippage = num(state.cfg.slippage);
      state.cfg.priorityFee = num(state.cfg.priorityFee);
      state.cfg.bribeFee = num(state.cfg.bribeFee);
      state.cfg.tradeAmt = num(state.cfg.tradeAmt);
      state.cfg.tp = num(state.cfg.tp);
      state.cfg.sl = num(state.cfg.sl);
      saveCfg();
      flashBadge("#scannerMode", "SAVED");
      closeSettings();
    });

    $("#resetCfg").addEventListener("click", ()=>{
      Object.assign(state.cfg, {slippage:1.5, priorityFee:0.0002, bribeFee:0.0001, tradeAmt:0.1, tp:30, sl:15});
      ["slippage","priorityFee","bribeFee","tradeAmt","tp","sl"].forEach(k=>$("#"+k).value = state.cfg[k]);
      saveCfg();
    });

    // PK
    $("#rememberPk").checked = !!state.cfg.rememberPk;
    $("#rememberPk").addEventListener("change", e=>{
      state.cfg.rememberPk = e.target.checked;
      saveCfg();
      if(!state.cfg.rememberPk){ localStorage.removeItem(PK_KEY); }
    });

    $("#pk").value = state.cfg.pk || "";
    $("#pk").addEventListener("input", e=>{ state.cfg.pk = e.target.value; });

    $("#pkShow").addEventListener("click", ()=>{
      const inp = $("#pk");
      inp.type = inp.type === "password" ? "text" : "password";
      $("#pkShow").textContent = inp.type === "password" ? "Show" : "Hide";
    });

    $("#savePk").addEventListener("click", ()=>{
      savePk();
      flashBadge("#neuralState", state.cfg.pk ? "KEY SET" : "NO KEY");
      closeSettings();
    });

    $("#clearPk").addEventListener("click", ()=>{
      state.cfg.pk = "";
      $("#pk").value = "";
      localStorage.removeItem(PK_KEY);
      closeSettings();
    });

    $("#kolCount").textContent = state.kolCount.toString();
  }

  function flashBadge(sel, txt){
    const b = $(sel);
    if(!b) return;
    const old = b.textContent;
    b.textContent = txt;
    b.style.borderColor = "rgba(79,214,255,.6)";
    setTimeout(()=>{ b.textContent = old; b.style.borderColor=""; }, 900);
  }

  // ---- Bot toggle
  function hookBotToggle(){
    const t = $("#botToggle");
    const s = $("#botState");
    t.addEventListener("change", ()=>{
      state.botOn = t.checked;
      s.textContent = state.botOn ? "ON" : "OFF";
      s.classList.toggle("on", state.botOn);
      s.classList.toggle("off", !state.botOn);
      setSlimeMood(state.botOn ? "thinking" : "off");
      $("#neuralState").textContent = state.botOn ? "SCANNING" : "IDLE";
      state.orbMode = state.botOn ? "SCANNING" : "IDLE";
    });
    // default off
    t.checked = false;
    state.botOn = false;
    s.textContent = "OFF";
    s.classList.add("off");
  }

  // ---- Charts (simple canvas)
  
  function resizeCanvasToDisplaySize(canvas){
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    if(canvas.width !== w || canvas.height !== h){
      canvas.width = w;
      canvas.height = h;
      return true;
    }
    return false;
  }

function drawLineChart(canvas, data, color){
    const ctx = canvas.getContext("2d");
    resizeCanvasToDisplaySize(canvas);
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0,0,w,h);

    // grid
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = "rgba(79,214,255,.35)";
    for(let i=1;i<6;i++){
      const y = (h/6)*i;
      ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if(!data.length) return;
    const min = Math.min(...data), max = Math.max(...data);
    const pad = (max-min)*0.15 + 0.0001;
    const lo = min - pad, hi = max + pad;

    const xStep = w/(data.length-1);
    ctx.lineWidth = 2;
    ctx.strokeStyle = color || "rgba(70,255,182,.9)";
    ctx.beginPath();
    data.forEach((v,i)=>{
      const x = i*xStep;
      const y = h - ((v-lo)/(hi-lo))*h;
      if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    });
    ctx.stroke();

    // fill
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = color || "rgba(70,255,182,.9)";
    ctx.lineTo(w,h); ctx.lineTo(0,h); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }

  // ---- Orb animation
  function startOrb(){
    const c = $("#orb");
    const ctx = c.getContext("2d");
    let t = 0;
    function frame(){
      resizeCanvasToDisplaySize(c);
      const w = c.width, h = c.height;
      ctx.clearRect(0,0,w,h);

      // subtle gradient bg
      const g = ctx.createRadialGradient(w*0.5, h*0.45, 10, w*0.5, h*0.5, w*0.55);
      g.addColorStop(0, "rgba(79,214,255,.14)");
      g.addColorStop(1, "rgba(0,0,0,.0)");
      ctx.fillStyle = g;
      ctx.fillRect(0,0,w,h);

      // particles orbiting
      const cx = w*0.5, cy = h*0.5;
      const R = Math.min(w,h)*0.32;
      const dots = 42;

      for(let i=0;i<dots;i++){
        const a = (i/dots)*Math.PI*2 + t*0.012*(state.botOn?1:0.25);
        const r = R*(0.75 + 0.35*Math.sin(i*1.7 + t*0.02));
        const x = cx + Math.cos(a)*r;
        const y = cy + Math.sin(a)*r*0.78;
        const pulse = 0.5 + 0.5*Math.sin(t*0.06 + i);
        const col = state.botOn ? `rgba(79,214,255,${0.15+0.25*pulse})` : `rgba(127,151,198,${0.10+0.12*pulse})`;
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(x,y, 1.2+1.4*pulse, 0, Math.PI*2); ctx.fill();
      }

      // core
      const core = ctx.createRadialGradient(cx, cy, 8, cx, cy, R*1.1);
      const on = state.botOn;
      core.addColorStop(0, on? "rgba(70,255,182,.20)" : "rgba(127,151,198,.10)");
      core.addColorStop(0.35, on? "rgba(79,214,255,.18)" : "rgba(127,151,198,.08)");
      core.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = core;
      ctx.beginPath(); ctx.arc(cx, cy, R*1.05, 0, Math.PI*2); ctx.fill();

      t++;
      requestAnimationFrame(frame);
    }
    frame();
  }

  // ---- Scanner (DexScreener read-only; fallback)
  async function scanDex(query){
    const list = $("#scanList");
    list.innerHTML = "";
    $("#scannerMode").textContent = "DEXSCREENER";
    $("#neuralState").textContent = state.botOn ? "SCANNING" : "IDLE";
    $("#neuralSub").textContent = query ? `Searching: ${query}` : "Scanning boosted/trending";

    // Show thinking mood when bot on
    if(state.botOn) setSlimeMood("thinking");

    try{
      const url = query
        ? `https://api.dexscreener.com/latest/dex/search/?q=${encodeURIComponent(query)}`
        : `https://api.dexscreener.com/token-boosts/latest/v1`;
      const res = await fetch(url, {mode:"cors"});
      const data = await res.json();

      let pairs = [];
      if(Array.isArray(data)) {
        // token-boosts/latest returns array of boosts; not directly pairs
        // We'll fallback to a default search for "SOL" to populate.
        const res2 = await fetch(`https://api.dexscreener.com/latest/dex/search/?q=SOL`, {mode:"cors"});
        const data2 = await res2.json();
        pairs = (data2 && data2.pairs) ? data2.pairs.slice(0, 12) : [];
      } else {
        pairs = (data && data.pairs) ? data.pairs.slice(0, 12) : [];
      }

      if(!pairs.length) throw new Error("No pairs");
      renderScanPairs(pairs, false);
    }catch(e){
      // fallback simulated
      $("#scannerMode").textContent = "SIMULATED";
      renderScanPairs(simPairs(query), true);
    }
  }

  function simPairs(q){
    const base = ["WIF","BONK","POPCAT","MEW","BOME","SLERF","MOTHER","GIGA","TRUMP","FART","GOAT","PONKE"];
    const pick = base.sort(()=>Math.random()-0.5).slice(0, 10);
    return pick.map((s,i)=>({
      baseToken:{symbol:s, name:`${s} Token`},
      priceUsd:(0.0002 + Math.random()*0.12).toFixed(6),
      priceChange:{h24:(-25 + Math.random()*65).toFixed(2)},
      liquidity:{usd: Math.round(20000 + Math.random()*900000)},
      volume:{h24: Math.round(5000 + Math.random()*2500000)}
    }));
  }

  function renderScanPairs(pairs, simulated){
    const list = $("#scanList");
    pairs.forEach(p=>{
      const sym = p.baseToken?.symbol || "—";
      const name = p.baseToken?.name || "";
      const ch = Number(p.priceChange?.h24 ?? (Math.random()*30-10));
      const price = Number(p.priceUsd ?? (Math.random()*0.1));
      const liq = Number(p.liquidity?.usd ?? (Math.random()*500000));
      const vol = Number(p.volume?.h24 ?? (Math.random()*1500000));

      const el = document.createElement("div");
      el.className = "item";
      el.innerHTML = `
        <div class="l">
          <div class="t">${sym}</div>
          <div class="m">${name || (simulated ? "sim feed" : "dex feed")} • liq $${liq.toLocaleString()} • vol $${vol.toLocaleString()}</div>
        </div>
        <div class="r">
          <div class="p">$${price.toFixed(6)}</div>
          <div class="m ${ch>=0?'good':'bad'}">${ch>=0?'+':''}${ch.toFixed(1)}% 24h</div>
        </div>
      `;
      list.appendChild(el);
    });
  }

  function hookScanner(){
    $("#scanBtn").addEventListener("click", ()=>scanDex($("#scanQuery").value.trim()));
    $("#scanQuery").addEventListener("keydown", (e)=>{ if(e.key==="Enter") scanDex($("#scanQuery").value.trim()); });
    scanDex(""); // initial
  }

  // ---- Fake trading stream (UI-only)
  function seedData(){
    const strategies = ["CORE","SCALP","CONV","REACT"];
    const tokens = ["WANGHAI","kiwi","LAIN","EQQ","Alpha","Eric","sperm","SPECTER","PFC","MCTGA","Anus","Safe-shrek","SPERM"];
    const reasons = ["take profit","trailing stop","max hold","stop loss","manual"];
    state.history = Array.from({length: 62}, (_,i)=>{
      const strat = strategies[Math.floor(Math.random()*strategies.length)];
      const token = tokens[Math.floor(Math.random()*tokens.length)];
      const entry = +(0.03 + Math.random()*0.9).toFixed(4);
      const pnlPct = +(-12 + Math.random()*58).toFixed(1);
      const profit = +(entry*(pnlPct/100)).toFixed(4);
      const res = pnlPct >= 0 ? "WIN" : "LOSS";
      return {
        token, strat, entry, profit, pnlPct, res,
        addr: randBase58(44),
        ico: (token||"").slice(0,2).toUpperCase(),
        hold: `${Math.floor(1+Math.random()*58)}m ${Math.floor(Math.random()*59)}s`,
        exit: reasons[Math.floor(Math.random()*reasons.length)]
      };
    });
    state.streak = Math.floor(Math.random()*7);
  }

  function renderHistory(){
    const tbody = $("#historyTable tbody");
    tbody.innerHTML = "";
    const total = Math.max(1, Math.ceil(state.history.length / state.historyPerPage));
    state.historyPage = clamp(state.historyPage, 1, total);
    const start = (state.historyPage-1)*state.historyPerPage;
    const page = state.history.slice(start, start+state.historyPerPage);

    page.forEach(r=>{
      const tr = document.createElement("tr");
      const profitClass = r.profit >= 0 ? "good" : "bad";
      tr.innerHTML = `
        <td>
          <div class="tkn">
            <div class="tkn-ico">${r.ico || (r.token||"").slice(0,2).toUpperCase()}</div>
            <div>
              <div class="t">${r.token}</div>
              <div style="display:flex; align-items:center; gap:8px; margin-top:2px">
                <div class="addr">${(r.addr||"").slice(0,4)}…${(r.addr||"").slice(-4)}</div>
                <button class="copy" data-copy="${r.addr||''}">COPY</button>
              </div>
            </div>
          </div>
        </td>
        <td><span class="badge">${r.strat}</span></td>
        <td>${r.entry.toFixed(4)}</td>
        <td class="${profitClass}">${r.profit>=0?'+':''}${r.profit.toFixed(4)}</td>
        <td class="${profitClass}">${r.pnlPct>=0?'+':''}${r.pnlPct.toFixed(1)}%</td>
        <td><span class="${r.res==='WIN'?'good':'bad'}" style="font-weight:900">${r.res}</span></td>
        <td>${r.hold}</td>
        <td class="muted">${r.exit}</td>
      `;
      tbody.appendChild(tr);
    });

    $("#histCount").textContent = `${state.history.length} total`;
    $("#pageNum").textContent = state.historyPage.toString();
    $("#pageTotal").textContent = total.toString();
  }

  function hookPager(){
    $("#prevPage").addEventListener("click", ()=>{ state.historyPage--; renderHistory(); });
    $("#nextPage").addEventListener("click", ()=>{ state.historyPage++; renderHistory(); });
  }

  function renderRecent(){
    const list = $("#recentList");
    list.innerHTML = "";
    const recent = state.history.slice(0, 7);
    recent.forEach(r=>{
      const el = document.createElement("div");
      el.className = "item";
      el.innerHTML = `
        <div class="l">
          <div class="tkn">
            <div class="tkn-ico">${r.ico || (r.token||"").slice(0,2).toUpperCase()}</div>
            <div>
              <div class="t">${r.token}</div>
              <div class="addr">${(r.addr||"").slice(0,4)}…${(r.addr||"").slice(-4)}</div>
            </div>
          </div>
          <div class="m">${r.strat} • ${r.hold} • ${r.exit}</div>
        </div>
        <div class="r">
          <div class="p ${r.pnlPct>=0?'good':'bad'}">${r.pnlPct>=0?'+':''}${r.pnlPct.toFixed(1)}%</div>
          <button class="copy" data-copy="${r.addr||''}">COPY</button>
        </div>
      `;
      list.appendChild(el);
    });
  }

  function renderStrats(){
    const box = $("#strats");
    const strats = [
      {k:"CORE", wr:47.4, pnl:+1.19, trades:154},
      {k:"SCALP", wr:49.1, pnl:+0.33, trades:327},
      {k:"CONV", wr:42.9, pnl:+0.08, trades:64},
      {k:"REACT", wr:45.0, pnl:+0.21, trades:40},
    ];
    box.innerHTML = "";
    strats.forEach(s=>{
      const el = document.createElement("div");
      el.className = "mini";
      el.innerHTML = `
        <div class="badge">${s.k}</div>
        <div style="display:flex; justify-content:space-between; margin-top:8px">
          <div>
            <div class="muted tiny">Win rate</div>
            <div class="n">${s.wr.toFixed(1)}%</div>
          </div>
          <div style="text-align:right">
            <div class="muted tiny">PnL</div>
            <div class="n ${s.pnl>=0?'good':'bad'}">${s.pnl>=0?'+':''}${s.pnl.toFixed(2)} SOL</div>
          </div>
        </div>
        <div class="muted tiny" style="margin-top:6px">${s.trades} trades</div>
      `;
      box.appendChild(el);
    });
  }

  function renderLearning(){
    $("#learnLeft").innerHTML = `
      <div class="muted tiny">Exit Alpha (24h)</div>
      <div style="margin-top:8px; display:flex; justify-content:space-between"><span class="muted tiny">Take profit</span><b class="good">+12%</b></div>
      <div style="margin-top:6px; display:flex; justify-content:space-between"><span class="muted tiny">Trailing</span><b class="good">+7%</b></div>
      <div style="margin-top:6px; display:flex; justify-content:space-between"><span class="muted tiny">Stop loss</span><b class="bad">-3%</b></div>
      <div style="margin-top:10px" class="muted tiny">Not financial advice. UI-only learning.</div>
    `;
    $("#learnRight").innerHTML = `
      <div class="muted tiny">Rejection What-if (24h)</div>
      <div style="margin-top:8px; display:flex; justify-content:space-between"><span class="muted tiny">Max slippage</span><b class="warn">3.0%</b></div>
      <div style="margin-top:6px; display:flex; justify-content:space-between"><span class="muted tiny">Min liquidity</span><b class="warn">$50k</b></div>
      <div style="margin-top:6px; display:flex; justify-content:space-between"><span class="muted tiny">Cooldown</span><b class="warn">30s</b></div>
      <div style="margin-top:10px" class="muted tiny">Preset suggestions only.</div>
    `;
    $("#lsSuccess").textContent = "5";
    $("#lsBlocked").textContent = "1";
    $("#lsTesting").textContent = "3";
  }

  function renderInsights(){
    $("#insightsText").innerHTML = `
      <div class="muted tiny">Cycle 20</div>
      <div style="margin-top:8px">
        PATTERN CYCLE • system actively self-improving with 24h + 7d metrics.
        Only 1 new trade since last analysis; volatility conditions are mixed.
      </div>
      <div style="margin-top:8px" class="muted tiny">
        This is UI text mirroring the vibe/structure you want (not a claim of real AI execution).
      </div>
    `;
  }

  function renderTopMetrics(){
    // simulated summary
    const balance = 98.487;
    const pnl = 2.175;
    const wr = 48.0;
    const trades = 626;
    const next = "0/36 trades";
    const best = "SCALPER 49%";

    $("#mBalance").textContent = fmtSol(balance);
    $("#mBalanceSub").textContent = `wallet • tracked ${state.kolCount} KOLs`;
    $("#mPnl").textContent = `${pnl>=0?'+':''}${pnl.toFixed(3)} SOL`;
    $("#mPnlSub").textContent = `cumulative`;
    $("#mWr").textContent = `${wr.toFixed(1)}%`;
    $("#mWrSub").textContent = `win rate`;
    $("#mTrades").textContent = trades.toString();
    $("#mTradesSub").textContent = `all time`;
    $("#mNext").textContent = next;
    $("#mNextSub").textContent = `analysis`;
    $("#mBest").textContent = best.split(" ")[0];
    $("#mBestSub").textContent = best;

    $("#hotStreak").textContent = state.streak.toString();
    const streakSec = document.querySelector("#sec-streak");
    if(streakSec){
      if(state.streak >= 3){ streakSec.classList.add("show"); }
      else { streakSec.classList.remove("show"); }
    }


    // Evolution
    const xp = 16800;
    const xpMax = 25000;
    $("#xpText").textContent = `${xp.toLocaleString()} XP`;
    $("#xpBar").style.width = `${(xp/xpMax*100).toFixed(1)}%`;
    $("#statAcc").textContent = "+1500";
    $("#statAdapt").textContent = "+1530";
    $("#statRisk").textContent = "+0";
  }

  function drawCharts(){
    const pnlData = [];
    let x = 0.2;
    for(let i=0;i<60;i++){
      x += (Math.random()*0.12 - 0.04);
      pnlData.push(x);
    }
    const wrData = [];
    let y = 0.42;
    for(let i=0;i<60;i++){
      y += (Math.random()*0.03 - 0.01);
      wrData.push(clamp(y, 0.2, 0.8));
    }
    drawLineChart($("#pnlChart"), pnlData, "rgba(70,255,182,.9)");
    drawLineChart($("#wrChart"), wrData.map(v=>v*100), "rgba(79,214,255,.9)");
  }

  // ---- Trade outcome to drive slime emotion (auto)
  function tickTradeEmotion(){
    if(!state.botOn) { setSlimeMood("off"); return; }
    // Use recent history as proxy
    const r = state.history[Math.floor(Math.random()*Math.min(10, state.history.length))];
    if(!r){ setSlimeMood("thinking"); return; }
    setSlimeMood(r.res === "WIN" ? "win" : "loss");
    setTimeout(()=>{ if(state.botOn) setSlimeMood("thinking"); }, 900);
  }

  
  // ---- Phase B1: Scanner State Engine (UI-only)
  const scan = {
    state: "SCANNING",
    mode: "KOL CLUSTERS",
    tNext: Date.now() + 2200,
    token: "—",
    why: "—",
    block: "—",
    action: "—",
    trace: []
  };
  const scanStates = ["SCANNING","TRACKING","FILTERING","CANDIDATE_FOUND","WAITING","ENTERED","MANAGING","EXITED"];
  function setScanState(s){
    scan.state = s;
    const b = $("#scanStateBadge");
    if(b) b.textContent = s.replace("_"," ");
    // pipe highlight
    const pipe = $("#scanPipe");
    if(pipe){
      const labels = ["Scanning","Tracking","Filtering","Candidate","Waiting","Entered","Managing","Exited"];
      [...pipe.querySelectorAll(".step")].forEach((el,i)=>{
        el.classList.toggle("on", labels[i].toUpperCase().replace(" ","_") === s || (s==="CANDIDATE_FOUND" && i===3));
      });
    }
    // badge moods
    const a = $("#analysisBadge");
    if(a) a.textContent = (s==="CANDIDATE_FOUND"||s==="WAITING") ? "EVAL" : (s==="ENTERED"||s==="MANAGING") ? "MANAGE" : "QUEUE";
  }
  function pushTrace(txt, kind){
    const t = new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});
    scan.trace.unshift({t, txt, kind: kind||"TRACE"});
    while(scan.trace.length>18) scan.trace.pop();
    const list = $("#decisionTrace");
    if(!list) return;
    list.innerHTML = "";
    scan.trace.slice(0, 10).forEach(row=>{
      const el = document.createElement("div");
      el.className = "item";
      el.innerHTML = `
        <div class="l">
          <div class="t">${row.t} • ${row.kind}</div>
          <div class="m">${row.txt}</div>
        </div>
        <div class="r"><div class="m muted">B1</div></div>
      `;
      list.appendChild(el);
    });
  }
  function setChips(chips){
    const wrap = $("#scanChips");
    if(!wrap) return;
    wrap.innerHTML = "";
    chips.forEach(c=>{
      const el = document.createElement("div");
      el.className = "chip" + (c.type ? " "+c.type : "");
      el.textContent = c.text;
      wrap.appendChild(el);
    });
  }
  function setWhy(items, regimeTxt){
    const wrap = $("#whyList");
    if(wrap){
      wrap.innerHTML = "";
      items.forEach(it=>{
        const el = document.createElement("div");
        el.className = "w";
        el.innerHTML = `<div class="t">${it.t}</div><div class="m">${it.m}</div>`;
        wrap.appendChild(el);
      });
    }
    const r = $("#regimeExplain");
    if(r) r.textContent = regimeTxt || "—";
  }
  function updateNextAnalysis(){
    const set = (id,v)=>{ const el=$(id); if(el) el.textContent=v; };
    set("#naToken", scan.token);
    set("#naWhy", scan.why);
    set("#naBlock", scan.block);
    set("#naAction", scan.action);
  }

  function tickScanner(){
    // countdown
    const now = Date.now();
    const left = Math.max(0, scan.tNext - now);
    const cd = $("#scanCountdown");
    if(cd) cd.textContent = (left/1000).toFixed(1)+"s";
    const mode = $("#scanMode");
    if(mode) mode.textContent = scan.mode;

    if(now < scan.tNext) return;
    scan.tNext = now + (1800 + Math.random()*2200);

    const regimes = ["CHOP","TREND","MANIA"];
    const reg = regimes[Math.floor(Math.random()*regimes.length)];

    // pick candidate token sometimes
    const toks = ["WIF","BONK","POPCAT","MEW","BOME","PONKE","GOAT","GIGA","MOTHER","FART"];
    const cand = toks[Math.floor(Math.random()*toks.length)];
    const conf = Math.floor(52 + Math.random()*40);
    const liqOk = Math.random() > 0.22;
    const slipOk = Math.random() > 0.28;
    const rot = ["EARLY→MID","MID→LATE","MIXED"][Math.floor(Math.random()*3)];
    const volPulse = Math.random() > 0.4;

    // chips
    setChips([
      {text:`Regime: ${reg}`, type: reg==="CHOP"?"warn":""},
      {text:`Rotation: ${rot}`},
      {text:`Confidence: ${conf}%`},
      {text:`Liquidity: ${liqOk?"OK":"LOW"}`, type: liqOk?"":"bad"},
      {text:`Slippage: ${slipOk?"OK":"HIGH"}`, type: slipOk?"":"warn"},
      {text:`Pulse: ${volPulse?"YES":"NO"}`, type: volPulse?"":"warn"}
    ]);

    // state transitions
    if(scan.state === "SCANNING"){
      scan.mode = "KOL CLUSTERS";
      setScanState(Math.random()<0.7 ? "TRACKING" : "FILTERING");
      pushTrace("Sweep complete: clustering KOL activity into signals.", "SCAN");
    } else if(scan.state === "TRACKING"){
      setScanState("FILTERING");
      pushTrace("Tracking: wallet clusters moving into new tickers.", "TRACK");
    } else if(scan.state === "FILTERING"){
      // candidate found occasionally
      if(Math.random() < 0.62){
        setScanState("CANDIDATE_FOUND");
        scan.token = cand;
        scan.why = `Rotation ${rot} + momentum pulse`;
        pushTrace(`Candidate found: ${cand} • ${scan.why}`, "CANDIDATE");
      } else {
        setScanState("SCANNING");
        scan.token = "—"; scan.why="—"; scan.block="—"; scan.action="—";
        pushTrace("No clean candidates. Continue scanning.", "FILTER");
      }
    } else if(scan.state === "CANDIDATE_FOUND"){
      // evaluate blockers
      const blockers = [];
      if(reg==="CHOP") blockers.push("Chop regime (stand-down bias)");
      if(!liqOk) blockers.push("Liquidity too thin");
      if(!slipOk) blockers.push("Slippage above limit");
      if(!volPulse) blockers.push("No volume pulse");

      if(blockers.length){
        setScanState("WAITING");
        scan.block = blockers[0];
        scan.action = "WAIT (no forced trades)";
        pushTrace(`Stand down: ${blockers[0]}.`, "BLOCK");
        // explain why
        setWhy([
          {t:"Stand-down gate", m:blockers[0]},
          {t:"Safety first", m:"No entry until filters pass (liq + slip + regime)."},
          {t:"Next step", m:"Keep watching rotation + pulse; re-evaluate next tick."}
        ], `${reg}: bias = ${reg==="CHOP"?"Stand down":"Selective"} • confidence=${conf}%`);
        // slime mood
        if(typeof setMood === "function") setMood("thinking");
      } else {
        setScanState("ENTERED");
        scan.block = "—";
        scan.action = "ENTER (simulated)";
        pushTrace(`Entry approved (simulated): ${scan.token}`, "ENTER");
        setWhy([
          {t:"Entry allowed", m:"All gates passed (regime + liq + slip + pulse)."},
          {t:"Size", m:"Small sizing enforced while learning."},
          {t:"Plan", m:"Manage to TP/SL ladder; exit if confidence decays."}
        ], `${reg}: bias = Active • confidence=${conf}%`);
        if(typeof setMood === "function") setMood("win");
      }
      updateNextAnalysis();
    } else if(scan.state === "WAITING"){
      // waiting can revert back
      if(Math.random() < 0.55){
        setScanState("FILTERING");
        scan.block = "—";
        scan.action = "RE-EVAL";
        pushTrace("Re-evaluating candidate conditions.", "WAIT");
      } else {
        setScanState("SCANNING");
        scan.token="—"; scan.why="—"; scan.block="—"; scan.action="—";
        pushTrace("Cooldown: returning to scanning.", "WAIT");
      }
      updateNextAnalysis();
    } else if(scan.state === "ENTERED"){
      setScanState("MANAGING");
      scan.action = "MANAGE (TP/SL)";
      pushTrace("Position live (simulated): monitoring TP/SL + decay.", "MANAGE");
      updateNextAnalysis();
    } else if(scan.state === "MANAGING"){
      // exit sometimes
      if(Math.random() < 0.45){
        setScanState("EXITED");
        scan.action = "EXIT (simulated)";
        pushTrace(`Exit complete (simulated): ${scan.token}`, "EXIT");
        if(typeof setMood === "function") setMood(Math.random()<0.7 ? "win" : "loss");
      } else {
        pushTrace("Holding: no exit triggers yet.", "MANAGE");
      }
      updateNextAnalysis();
    } else if(scan.state === "EXITED"){
      setScanState("SCANNING");
      scan.token="—"; scan.why="—"; scan.block="—"; scan.action="—";
      pushTrace("Reset complete. Back to scanning.", "RESET");
      updateNextAnalysis();
    }

    // keep UI badges in sync
    updateNextAnalysis();
  }

  // ---- Init
  
  function hookCopyButtons(){
    document.addEventListener("click", (e)=>{
      const btn = e.target && e.target.closest ? e.target.closest(".copy") : null;
      if(!btn) return;
      const t = btn.getAttribute("data-copy") || "";
      if(!t) return;
      copyText(t);
      e.preventDefault();
      e.stopPropagation();
    });
  }

function init(){
    load();
    hookScrollNav();
    hookSettings();
    hookBotToggle();
    hookCopyButtons();
    seedData();
    renderTopMetrics();
    renderStrats();
    renderInsights();
    renderLearning();
    renderHistory();
    renderRecent();
    hookPager();
    hookScanner();
    startOrb();
    drawCharts();

    window.addEventListener("resize", ()=>{ drawCharts(); });

    // periodic UI “activity”
    setSlimeMood("off");
    setInterval(()=>{ tickTradeEmotion(); }, 4200);

    // ensure sections are on ONE page (no tab routing)
  }

  init();
})();


try{ initSlimeHero(); }catch(e){}
