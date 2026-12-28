(function(){
"use strict";

/* ---------- Référentiel ---------- */
const GROUPS = {
  rev:{n:"Revenus", col:"var(--rev)"},
  fix:{n:"Charges fixes", col:"var(--fix)"},
  var:{n:"Dépenses courantes", col:"var(--var)"},
  epa:{n:"Épargne", col:"var(--epa)"},
  int:{n:"Ignoré", col:"var(--int)"}
};
const DEFAULT_CATS = [
  ["salaire","Salaire","rev"],["primes","Primes","rev"],["aides","CAF & aides","rev"],["rembours","Remboursements santé","rev"],["autresrev","Autres revenus","rev"],
  ["logement","Loyer / crédit immo","fix"],["energie","Énergie & eau","fix"],["assur","Assurances","fix"],["telecom","Internet & mobile","fix"],["credit","Crédit auto / conso","fix"],["mutuelle","Mutuelle","fix"],["abos","Abonnements","fix"],["impots","Impôts","fix"],["frais","Frais bancaires","fix"],
  ["courses","Courses","var"],["transport","Carburant & transports","var"],["resto","Restos & sorties","var"],["shopping","Shopping","var"],["sante","Santé","var"],["loisirs","Loisirs & voyages","var"],["sport","Sport","var"],["cadeaux","Cadeaux","var"],["voiture","Entretien voiture","var"],["retrait","Retraits espèces","var"],["divers","Divers","var"],
  ["epargne","Virement vers épargne","epa"],
  ["interne","Entre mes comptes","int"]
].map(([id,n,g])=>({id,n,g}));
let CATS = DEFAULT_CATS;
let CAT = Object.fromEntries(CATS.map(c=>[c.id,c]));
function refreshCats(){
  const sc = state && state.settings && Array.isArray(state.settings.cats) && state.settings.cats.length ? state.settings.cats : DEFAULT_CATS;
  CATS = sc; CAT = Object.fromEntries(CATS.map(c=>[c.id,c]));
}
function ensureCustomCats(){ if(!Array.isArray(state.settings.cats) || !state.settings.cats.length) state.settings.cats = DEFAULT_CATS.map(c=>({...c})); }
const CAT_COLORS = ["#CFE8F5","#9FC2D4","#6F93A6","#CBA65E","#E2CC9A","#9C7F45"];
function catColor(c){ return c ? (c.col || GROUPS[c.g].col) : "var(--warn)"; }
/* Apparence : clair par défaut, sombre ou automatique au choix. Seul ce choix est gardé hors du coffre, pour l'écran du code PIN. */
const DARK_MQ=window.matchMedia?matchMedia("(prefers-color-scheme: dark)"):null;
let themeMode="light"; try{ themeMode=localStorage.getItem("bp-theme")||"light"; }catch(e){}
function setTheme(m){
  themeMode=["light","dark","auto"].includes(m)?m:"light";
  try{ localStorage.setItem("bp-theme",themeMode); }catch(e){}
  const dark=themeMode==="dark"||(themeMode==="auto"&&DARK_MQ&&DARK_MQ.matches);
  document.documentElement.setAttribute("data-theme",dark?"dark":"light");
  const tc=document.querySelector('meta[name="theme-color"]'); if(tc) tc.content=dark?"#0B0C0F":"#EFF0F4";
}
setTheme(themeMode);
if(DARK_MQ&&DARK_MQ.addEventListener) DARK_MQ.addEventListener("change",()=>{ if(themeMode==="auto") setTheme("auto"); });
function applyUI(){
  const ui = (state.settings && state.settings.ui) || {};
  setTheme(ui.mode||"light");
  const h=document.getElementById("hello");
  if(h){ const n=(ui.name||"").trim(); h.classList.toggle("hidden",!n); if(n){ const hr=new Date().getHours(); h.textContent=(hr<18?"Salut ":"Bonsoir ")+n; } }
}

// Règles par défaut : enseignes françaises courantes (mot-clé dans le libellé, en majuscules sans accent)
const DEFAULT_RULES = [
  ["LIVRET A","epargne"],["LDDS","epargne"],["LIVRET DEV","epargne"],["LEP ","epargne"],["ASSURANCE VIE","epargne"],["PREDICA","epargne"],["PEA ","epargne"],
  ["SALAIRE","salaire"],["PAIE ","salaire"],["MIMI FAMILY","salaire"],
  ["CAF ","aides"],["C.A.F","aides"],["ALLOC","aides"],["PRIME ACTIVITE","aides"],
  ["CPAM","rembours"],["AMELI","rembours"],["CAISSE PRIMAIRE","rembours"],
  ["DGFIP","impots"],["IMPOT","impots"],["FINANCES PUBLIQUES","impots"],
  ["LOYER","logement"],["FONCIA","logement"],["NEXITY","logement"],["CITYA","logement"],
  ["EDF","energie"],["ENGIE","energie"],["TOTALENERGIES ELEC","energie"],["TOTAL ENERGIES GAZ","energie"],["VEOLIA","energie"],["SUEZ","energie"],["SAUR","energie"],["EKWATEUR","energie"],["MINT ENERGIE","energie"],
  ["PACIFICA","assur"],["MAIF","assur"],["MACIF","assur"],["MATMUT","assur"],["AXA","assur"],["ALLIANZ","assur"],["GROUPAMA","assur"],["DIRECT ASSURANCE","assur"],["LEOCARE","assur"],["LUKO","assur"],
  ["ORANGE","telecom"],["SOSH","telecom"],["SFR","telecom"],["RED BY SFR","telecom"],["BOUYGUES","telecom"],["FREE MOBILE","telecom"],["FREE TELECOM","telecom"],["FREE HAUT DEBIT","telecom"],
  ["CETELEM","credit"],["COFIDIS","credit"],["SOFINCO","credit"],["DIAC","credit"],["CREDIPAR","credit"],["FLOA","credit"],["ONEY","credit"],
  ["MUTUELLE","mutuelle"],["HARMONIE","mutuelle"],["ALAN","mutuelle"],["MGEN","mutuelle"],["SWISS LIFE","mutuelle"],
  ["NETFLIX","abos"],["SPOTIFY","abos"],["DEEZER","abos"],["DISNEY","abos"],["CANAL+","abos"],["CANAL +","abos"],["PRIME VIDEO","abos"],["AMAZON PRIME","abos"],["APPLE.COM","abos"],["ITUNES","abos"],["GOOGLE PLAY","abos"],["YOUTUBE","abos"],["ICLOUD","abos"],["CLAUDE.AI","abos"],["ANTHROPIC","abos"],["OPENAI","abos"],["CHATGPT","abos"],["DAZN","abos"],["MOLOTOV","abos"],
  ["COTIS","frais"],["FRAIS ","frais"],["COMMISSION","frais"],["AGIOS","frais"],["CREDIT AGRICOLE ASSU","assur"],
  ["LECLERC","courses"],["CARREFOUR","courses"],["AUCHAN","courses"],["INTERMARCHE","courses"],["ITM ","courses"],["LIDL","courses"],["ALDI","courses"],["SUPER U","courses"],["HYPER U","courses"],["U EXPRESS","courses"],["SYSTEME U","courses"],["CASINO","courses"],["MONOPRIX","courses"],["FRANPRIX","courses"],["PICARD","courses"],["GRAND FRAIS","courses"],["NETTO","courses"],["LEADER PRICE","courses"],["BIOCOOP","courses"],["SPAR","courses"],["COCCINELLE","courses"],["BOULANGERIE","courses"],["MARCHE","courses"],
  ["TOTAL","transport"],["ESSO","transport"],["AVIA","transport"],["SHELL","transport"],["BP ","transport"],["STATION","transport"],["CARBU","transport"],["VINCI","transport"],["ASF","transport"],["SANEF","transport"],["APRR","transport"],["AUTOROUTE","transport"],["PEAGE","transport"],["SNCF","transport"],["OUIGO","transport"],["TISSEO","transport"],["UBER ","transport"],["BLABLACAR","transport"],["PARKING","transport"],["INDIGO","transport"],
  ["UBER EATS","resto"],["UBER *EATS","resto"],["DELIVEROO","resto"],["MCDONALD","resto"],["MC DONALD","resto"],["BURGER KING","resto"],["KFC","resto"],["O TACOS","resto"],["RESTAU","resto"],["BRASSERIE","resto"],["PIZZ","resto"],["SUSHI","resto"],["BAR ","resto"],["CAFE","resto"],["STARBUCKS","resto"],["COURTEPAILLE","resto"],["BUFFALO","resto"],["HIPPOPOTAMUS","resto"],
  ["AMAZON","shopping"],["AMZN","shopping"],["ZALANDO","shopping"],["VINTED","shopping"],["SHEIN","shopping"],["H&M","shopping"],["H & M","shopping"],["ZARA","shopping"],["KIABI","shopping"],["CELIO","shopping"],["JULES","shopping"],["FNAC","shopping"],["DARTY","shopping"],["BOULANGER","shopping"],["IKEA","shopping"],["ACTION","shopping"],["LEROY MERLIN","shopping"],["CASTORAMA","shopping"],["BRICO","shopping"],["CDISCOUNT","shopping"],["ALIEXPRESS","shopping"],["TEMU","shopping"],["SEPHORA","shopping"],["NOCIBE","shopping"],["GIFI","shopping"],["LA FOIR","shopping"],
  ["PHARMACIE","sante"],["PHARMA","sante"],["DOCTOLIB","sante"],["DR ","sante"],["MEDECIN","sante"],["DENTISTE","sante"],["OPTIC","sante"],["KRYS","sante"],["AFFLELOU","sante"],["LABO","sante"],
  ["DECATHLON","sport"],["INTERSPORT","sport"],["GO SPORT","sport"],["BASIC FIT","sport"],["BASIC-FIT","sport"],["FITNESS PARK","sport"],["KEEP COOL","sport"],["L'ORANGE BLEUE","sport"],["ON AIR","sport"],["NEOFIT","sport"],["MYPROTEIN","sport"],
  ["AIRBNB","loisirs"],["BOOKING","loisirs"],["RYANAIR","loisirs"],["EASYJET","loisirs"],["VOLOTEA","loisirs"],["AIR FRANCE","loisirs"],["CINEMA","loisirs"],["PATHE","loisirs"],["CGR","loisirs"],["KINEPOLIS","loisirs"],["TICKETMASTER","loisirs"],["FNAC SPECTACLE","loisirs"],["STEAM","loisirs"],["PLAYSTATION","loisirs"],["NINTENDO","loisirs"],["SHOTGUN","loisirs"],
  ["NORAUTO","voiture"],["FEU VERT","voiture"],["SPEEDY","voiture"],["MIDAS","voiture"],["POINT S","voiture"],["GARAGE","voiture"],["CONTROLE TECH","voiture"],["DEKRA","voiture"],["AUTOSUR","voiture"],["LAVAGE","voiture"],
  ["RETRAIT","retrait"],["DAB ","retrait"]
];

const FR_MONTHS = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const DEFAULT_ACCOUNTS = [
  {id:"cc",n:"Compte courant",cap:0,bal:0},
  {id:"livA",n:"Livret A",cap:22950,bal:0},
  {id:"ljeune",n:"Livret Jeune",cap:1600,bal:0},
  {id:"ldds",n:"LDDS",cap:12000,bal:0},
  {id:"lep",n:"LEP",cap:10000,bal:0},
  {id:"pea",n:"PEA",cap:150000,bal:0},
  {id:"av",n:"Assurance vie",cap:0,bal:0}
];

/* ---------- Outils ---------- */
const $ = s=>document.querySelector(s);
const esc = s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const eur = (v,dec)=>{const n=Math.abs(v)<0.005?0:v; return n.toLocaleString("fr-FR",{style:"currency",currency:"EUR",minimumFractionDigits:dec===0?0:2,maximumFractionDigits:dec===0?0:2});};
const norm = s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase();
const ym = d=>d.slice(0,7);
const todayISO = ()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
const uid = ()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function cleanLabel(l){
  let s = String(l||"").replace(/\s+/g," ").trim();
  s = s.replace(/^PAIEMENT PAR CARTE\s*/i,"").replace(/^CARTE\s+X\d{4}\s*/i,"").replace(/\bX\d{4}\b/g,"")
       .replace(/^PRLV SEPA\s*/i,"").replace(/^PRELEVEMENT( SEPA)?\s*/i,"").replace(/^VIR(EMENT)?( SEPA)?( RECU| EMIS)?\s*(\/DE\s*)?/i,"")
       .replace(/\b\d{2}\/\d{2}(\/\d{2,4})?\b/g,"").replace(/\s+/g," ").trim();
  return s || String(l||"").trim();
}
function prettyLabel(l){
  const c=cleanLabel(l);
  if(c!==c.toUpperCase()) return c;
  return c.toLowerCase().replace(/(^|[\s\-'/*.(])([a-zà-ÿ])/g,(m,p,ch)=>p+ch.toUpperCase());
}
function merchantKey(label){
  const w = norm(cleanLabel(label)).replace(/[^A-Z0-9&'+.* ]/g," ").split(/\s+/).filter(x=>x.length>=2 && !/^\d+$/.test(x));
  return w.slice(0,2).join(" ");
}

/* ---------- État ---------- */
const state = {
  settings: null,       // {budgets, rules, accounts, snaps}
  months: {},           // "2026-11": [tx]
  demo: false,
  view: "home",
  cur: todayISO().slice(0,7),
  filter: "all",
  q: ""
};
function defaultSettings(){
  return {budgets:{logement:0,courses:300,transport:150,resto:120,shopping:80,loisirs:80,abos:40,telecom:30},rules:[],accounts:DEFAULT_ACCOUNTS.map(a=>({...a})),snaps:{},started:false,cats:null,ui:{accent:"cobalt",theme:"auto",name:""},goals:[]};
}

/* ---------- Stockage : base Claude si dispo, sinon cet appareil ---------- */
/* ---------- Stockage chiffré sur l'appareil ----------
   Les données sont chiffrées en AES-GCM 256 bits avec une clé dérivée du code PIN (PBKDF2, SHA-256, 310 000 itérations).
   Le PIN n'est jamais enregistré. Sans lui, le contenu stocké est illisible. */
const SEC_KEY="budget-perso-secure-v1";
const Sec={
  key:null, salt:null, iter:310000,
  b64(u8){ let s=""; u8.forEach(b=>s+=String.fromCharCode(b)); return btoa(s); },
  ub64(t){ const s=atob(t); const u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u; },
  async derive(pin,salt,iter){ const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pin),"PBKDF2",false,["deriveKey"]);
    return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:iter,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]); },
  rec(){ try{ const r=localStorage.getItem(SEC_KEY); return r?JSON.parse(r):null; }catch(e){ return null; } },
  async encryptObj(obj){ const iv=crypto.getRandomValues(new Uint8Array(12)); const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},this.key,new TextEncoder().encode(JSON.stringify(obj))));
    return {v:1,kdf:"PBKDF2-SHA256",iter:this.iter,salt:this.b64(this.salt),iv:this.b64(iv),ct:this.b64(ct)}; },
  async save(obj){ const rec=await this.encryptObj(obj); localStorage.setItem(SEC_KEY,JSON.stringify(rec)); return rec; },
  async open(pin,rec){ const salt=this.ub64(rec.salt); const key=await this.derive(pin,salt,rec.iter||310000);
    const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:this.ub64(rec.iv)},key,this.ub64(rec.ct));
    this.key=key; this.salt=salt; this.iter=rec.iter||310000; return JSON.parse(new TextDecoder().decode(pt)); },
  async create(pin){ this.salt=crypto.getRandomValues(new Uint8Array(16)); this.iter=310000; this.key=await this.derive(pin,this.salt,this.iter); }
};
/* Face ID / Touch ID : clé d'accès (WebAuthn) avec l'extension PRF.
   Le téléphone fournit un secret seulement après Face ID ; ce secret déchiffre la clé des données.
   Ni le PIN, ni la clé en clair ne sont enregistrés. */
const FID_KEY="budget-perso-faceid";
const Fid={
  ctl:null, pend:null,
  rec(){ try{ const f=JSON.parse(localStorage.getItem(FID_KEY)||"null"), r=Sec.rec(); return f&&r&&f.ds===r.salt?f:null; }catch(e){ return null; } },
  clear(){ try{ localStorage.removeItem(FID_KEY); }catch(e){} },
  async can(){ try{ return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); }catch(e){ return false; } },
  async wrapKey(secret,salt){ const k=await crypto.subtle.importKey("raw",secret,"HKDF",false,["deriveKey"]);
    return crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt,info:new TextEncoder().encode("budget-perso-faceid")},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]); },
  async ask(id,salt){ if(this.ctl) this.ctl.abort(); const ctl=this.ctl=new AbortController();
    try{ const c=await navigator.credentials.get({signal:ctl.signal,publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:"public-key",id,transports:["internal"]}],userVerification:"required",timeout:60000,extensions:{prf:{eval:{first:salt}}}}});
      const p=c.getClientExtensionResults().prf; return p&&p.results&&p.results.first||null; }
    finally{ if(this.ctl===ctl) this.ctl=null; } },
  /* 1. vérifie le PIN et garde la clé brute en mémoire, 2. crée la clé d'accès, 3. chiffre la clé avec son secret */
  async bits(pin){ const rec=Sec.rec(), salt=Sec.ub64(rec.salt), iter=rec.iter||310000;
    const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pin),"PBKDF2",false,["deriveBits"]);
    const raw=await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:iter,hash:"SHA-256"},base,256);
    const key=await crypto.subtle.importKey("raw",raw,"AES-GCM",false,["decrypt"]);
    await crypto.subtle.decrypt({name:"AES-GCM",iv:Sec.ub64(rec.iv)},key,Sec.ub64(rec.ct)); return {raw,ds:rec.salt}; },
  async create(){ const salt=crypto.getRandomValues(new Uint8Array(32));
    const c=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:"Budget perso"},user:{id:crypto.getRandomValues(new Uint8Array(16)),name:"Budget perso",displayName:"Budget perso"},
      pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],authenticatorSelection:{authenticatorAttachment:"platform",residentKey:"required",userVerification:"required"},timeout:60000,extensions:{prf:{eval:{first:salt}}}}});
    const p=c.getClientExtensionResults().prf; if(!p||(!p.enabled&&!p.results)) throw new Error("prf");
    return {id:new Uint8Array(c.rawId),salt,secret:p.results&&p.results.first||null}; },
  async finish(b,cr,secret){ const iv=crypto.getRandomValues(new Uint8Array(12)), k=await this.wrapKey(secret,cr.salt);
    const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},k,b.raw));
    localStorage.setItem(FID_KEY,JSON.stringify({v:1,id:Sec.b64(cr.id),salt:Sec.b64(cr.salt),iv:Sec.b64(iv),ct:Sec.b64(ct),ds:b.ds})); },
  async open(){ const f=this.rec(); if(!f) throw new Error("absent"); const salt=Sec.ub64(f.salt), secret=await this.ask(Sec.ub64(f.id),salt); if(!secret) throw new Error("prf");
    const raw=await crypto.subtle.decrypt({name:"AES-GCM",iv:Sec.ub64(f.iv)},await this.wrapKey(secret,salt),Sec.ub64(f.ct));
    const key=await crypto.subtle.importKey("raw",raw,"AES-GCM",false,["encrypt","decrypt"]), rec=Sec.rec();
    const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:Sec.ub64(rec.iv)},key,Sec.ub64(rec.ct));
    Sec.key=key; Sec.salt=Sec.ub64(rec.salt); Sec.iter=rec.iter||310000; return JSON.parse(new TextDecoder().decode(pt)); },
  render(){ const el=$("#fidBox"); if(!el) return; const on=!!this.rec();
    el.innerHTML=`<div class="set-item"><span><b>Face ID</b><br><span class="small muted">${on?"Activé. Ton code PIN marche toujours en secours.":"Ouvre l'app sans taper ton code PIN."}</span></span><button class="btn sm quiet" id="fidBtn" type="button">${on?"Désactiver":"Activer"}</button></div>`;
    $("#fidBtn").onclick=()=>{ if(on){ this.clear(); this.render(); toast("Face ID désactivé"); } else this.setup(); }; },
  async setup(){ if(!await this.can()){ toast("Face ID n'est pas disponible sur cet appareil ou ce navigateur"); return; }
    let b=null, cr=null;
    openSheet(`<h2>Activer Face ID</h2><p class="small muted" id="fidMsg" style="margin-top:10px">Entre ton code PIN une dernière fois. Ton téléphone te proposera ensuite d'enregistrer une clé d'accès « Budget perso » : accepte.</p>
      <div class="field"><input id="fidPin" type="password" inputmode="numeric" maxlength="8" placeholder="Code PIN" aria-label="Code PIN" autocomplete="off"></div><p class="small" id="fidErr" role="alert" style="color:var(--or)"></p>
      <div class="field"><button class="btn block" id="fidGo">Continuer</button><button class="btn quiet block" id="fidNo" style="margin-top:8px">Annuler</button></div>`,()=>{
      $("#fidNo").onclick=closeSheet;
      $("#fidGo").onclick=async()=>{ const go=$("#fidGo"), err=$("#fidErr"); err.textContent=""; go.disabled=true;
        try{
          if(!b){ try{ b=await this.bits($("#fidPin").value.trim()); }catch(_){ err.textContent="Code incorrect."; return; } }
          let secret=null;
          if(!cr){ cr=await this.create(); secret=cr.secret; }
          else secret=await this.ask(cr.id,cr.salt);
          if(!secret){ if(!go.isConnected) return; $("#fidPin").parentNode.classList.add("hidden"); $("#fidMsg").textContent="Clé enregistrée. Il reste une vérification Face ID pour terminer."; go.textContent="Terminer avec Face ID"; return; }
          if(!go.isConnected) return;
          await this.finish(b,cr,secret); closeSheet(); this.render(); toast("Face ID activé");
        }catch(e){ err.textContent=e&&e.message==="prf"?"Ton téléphone ne permet pas de protéger les données avec Face ID ici. Il faut iOS 18 ou plus récent, avec l'app Mots de passe d'Apple.":"Face ID annulé ou refusé. Tu peux réessayer."; }
        finally{ go.disabled=false; } };
    }); }
};
const store = {
  mode:"local", timers:{}, dirty:{},
  async init(){ setSync("Verrouillé", false); Lock.show(); },
  afterUnlock(data){
    applyLoaded(data&&data.settings||null, data&&data.months||{}, false);
    setSync("Chiffré sur cet appareil", true);
    bqCheck(false); Actu.load();
  },
  async saveLocal(){
    if(!Sec.key) return;
    try{ await Sec.save({settings:state.settings, months:state.months}); }
    catch(e){ toast(e&&e.name==="QuotaExceededError"?"Mémoire pleine : exporte puis efface d'anciens mois.":"Impossible d'enregistrer sur cet appareil"); }
  },
  write(docId){
    if(state.demo) return;
    clearTimeout(this.timers.local); this.timers.local=setTimeout(()=>this.saveLocal(),250);
  }
};
/* Écran de verrouillage : création du PIN, déverrouillage, code oublié */
const Lock={
  mode:"open", fails:0, until:0,
  show(){
    const rec=Sec.rec(); this.mode = rec ? "open" : "create";
    $("#lock").classList.remove("hidden"); $("#pin1").value=""; $("#pin2").value=""; $("#lockErr").textContent="";
    $("#pin2").classList.toggle("hidden",this.mode!=="create");
    $("#lockForgot").classList.toggle("hidden",this.mode!=="open");
    const fid=this.mode==="open"&&!!Fid.rec(); $("#lockFid").classList.toggle("hidden",!fid);
    $("#lockMsg").textContent = this.mode==="create" ? "Choisis un code PIN de 4 à 8 chiffres. Il chiffre tes données sur ce téléphone : sans lui, personne ne peut les lire. Ne l'oublie pas, il ne peut pas être récupéré." : fid?"Ouvre avec Face ID ou ton code PIN.":"Entre ton code PIN.";
    $("#lockGo").textContent = this.mode==="create" ? "Créer mon code" : "Déverrouiller";
    $("#pin1").placeholder = this.mode==="create" ? "Nouveau code" : "Code PIN";
    if(!fid){ setTimeout(()=>{ if(document.activeElement!==$("#pin2")) $("#pin1").focus(); },100); return; }
    let skip=false; try{ skip=sessionStorage.getItem("bp-nofid")==="1"; sessionStorage.removeItem("bp-nofid"); }catch(e){}
    if(!skip && !document.hidden) this.face(true);
  },
  async face(auto){ const err=$("#lockErr"); err.textContent="";
    try{ const data=await Fid.open(); if($("#lock").classList.contains("hidden")||Sec.opened) return; Sec.opened=true; this.fails=0; this.hide(); store.afterUnlock(data); }
    catch(e){ if(!auto && !(e&&e.name==="AbortError")) err.textContent="Face ID n'a pas abouti. Réessaie ou entre ton code PIN."; } },
  hide(){ $("#lock").classList.add("hidden"); },
  async submit(){
    const p1=$("#pin1").value.trim(), err=$("#lockErr");
    if(!/^\d{4,8}$/.test(p1)){ err.textContent="Le code doit faire de 4 à 8 chiffres."; return; }
    if(Date.now()<this.until){ err.textContent=`Trop d'essais. Réessaie dans ${Math.ceil((this.until-Date.now())/1000)} s.`; return; }
    $("#lockGo").disabled=true; err.textContent= this.mode==="create"?"Création…":"Vérification…";
    try{
      if(this.mode==="create"||this.mode==="change"){
        if($("#pin2").value.trim()!==p1){ err.textContent="Les deux codes ne sont pas identiques."; return; }
        const keep = this.mode==="change" ? {settings:state.settings, months:state.months} : null;
        await Sec.create(p1);
        if(keep){ const had=!!Fid.rec(); await Sec.save(keep); this.hide(); if(had) Fid.clear(); Fid.render(); toast(had?"Code PIN modifié. Réactive Face ID juste ici.":"Code PIN modifié"); return; }
        await Sec.save({settings:null, months:{}});
        this.hide(); store.afterUnlock(null);
      } else {
        const data=await Sec.open(p1, Sec.rec());
        if(Fid.ctl) Fid.ctl.abort(); if(Sec.opened) return; Sec.opened=true; this.fails=0; this.hide(); store.afterUnlock(data);
      }
    }catch(e){
      this.fails++; const wait=this.fails>=5?Math.min(300,15*Math.pow(2,this.fails-5)):0; this.until=Date.now()+wait*1000;
      err.textContent = wait? `Code incorrect. Patiente ${wait} s avant de réessayer.` : "Code incorrect.";
      $("#pin1").value=""; $("#pin1").focus();
    }finally{ $("#lockGo").disabled=false; }
  },
  change(){ this.mode="change"; $("#lockFid").classList.add("hidden"); $("#lock").classList.remove("hidden"); $("#pin1").value=""; $("#pin2").value=""; $("#pin2").classList.remove("hidden"); $("#lockForgot").classList.add("hidden");
    $("#lockMsg").textContent="Choisis ton nouveau code PIN, puis confirme-le."; $("#lockGo").textContent="Changer mon code"; $("#lockErr").textContent=""; $("#pin1").placeholder="Nouveau code";
    if(!document.getElementById("lockCancel")){ const b=document.createElement("button"); b.type="button"; b.id="lockCancel"; b.className="forgot"; b.textContent="Annuler"; b.onclick=()=>{ this.hide(); }; $("#lockForm").after(b); }
    setTimeout(()=>{ if(document.activeElement!==$("#pin2")) $("#pin1").focus(); },100); },
  forgot(){
    openSheet(`<h2>Code oublié</h2><p class="small muted" style="margin-top:10px">Ton code PIN ne peut pas être récupéré : il sert de clé de chiffrement. La seule solution est d'effacer les données de cet appareil et de repartir de zéro, ou de restaurer une sauvegarde (il te faudra le code utilisé au moment de cette sauvegarde).</p>
      <div class="field"><button class="btn danger block" id="forgotWipe">Effacer et repartir de zéro</button><button class="btn quiet block" id="forgotNo" style="margin-top:8px">Annuler</button></div>`,()=>{
      $("#forgotNo").onclick=closeSheet; $("#forgotWipe").onclick=()=>{ try{ localStorage.removeItem(SEC_KEY); }catch(e){} Fid.clear(); location.reload(); }; });
  }
};
document.getElementById("lockForm").addEventListener("submit",e=>{ e.preventDefault(); const lc=document.getElementById("lockCancel"); if(lc && Lock.mode!=="change") lc.remove(); Lock.submit(); });
/* Page gardée en mémoire par le téléphone, plus ancienne que ce fichier : on ajoute ce qui lui manque */
if(!$("#lockFid")){ const b=document.createElement("button"); b.type="button"; b.id="lockFid"; b.className="btn quiet hidden"; b.textContent="Utiliser Face ID"; $("#lockForgot").before(b); }
if(!$("#fidBox")){ const d=document.createElement("div"); d.id="fidBox"; $("#pinChange").parentNode.before(d); }
document.getElementById("lockFid").addEventListener("click",()=>Lock.face(false));
document.getElementById("lockForgot").addEventListener("click",()=>Lock.forgot());
/* Verrouillage automatique après 3 minutes en arrière-plan */
let hiddenAt=0;
document.addEventListener("visibilitychange",()=>{ if(document.hidden) hiddenAt=Date.now(); else if(hiddenAt && Date.now()-hiddenAt>3*60*1000 && Sec.key) location.reload(); });
function saveSettings(){ store.write("settings"); }
function saveMonth(m){ mvCache=null; store.write("m-"+m); }

let firstLoad=true;
function applyLoaded(s, months, fromDb){
  if(state.demo && !(s && s.started)) { /* reste en démo tant que rien de réel */ }
  const hasReal = s && s.started;
  if(hasReal){
    state.demo=false;
    state.settings = Object.assign(defaultSettings(), s);
    state.months = months;
    if(!state.settings.flow){ state.settings.flow=1; if(!state.settings.accounts.some(a=>/JEUNE/.test(norm(a.n)))) state.settings.accounts.splice(2,0,{id:"ljeune",n:"Livret Jeune",cap:1600,bal:0}); saveSettings(); }
  } else if(firstLoad || state.demo){
    loadDemo();
  }
  firstLoad=false;
  render();
}

/* ---------- Exemple ---------- */
function loadDemo(){
  state.demo=true;
  const s=defaultSettings();
  s.accounts=[{id:"cc",n:"Compte courant",cap:0,bal:1240,bk:"ca"},{id:"livA",n:"Livret A",cap:22950,bal:8400,bk:"ca"},{id:"ldds",n:"LDDS",cap:12000,bal:3100,bk:"ca"},{id:"lep",n:"LEP",cap:10000,bal:0,bk:"ca"},
    {id:"pea",n:"PEA",cap:150000,bal:0,bk:"fortuneo",cash:12,h:[{id:"h1",n:"Amundi PEA MSCI World",t:"FR001400U5Q4",sym:"DCAM.PAR",tgt:60,q:120,pru:6.1,px:6.385,pxAt:"2026-11-12",chg:0.46,pxSrc:"clôture"},{id:"h2",n:"Amundi PEA Nasdaq-100",t:"FR001400ZGR7",sym:"PNAS.PAR",tgt:20,q:40,pru:6.5,px:6.767,pxAt:"2026-11-12",chg:0.4,pxSrc:"clôture"}]},
    {id:"cry",n:"Crypto",cap:0,bal:0,bk:"coinbase",cash:0,h:[{id:"h3",n:"Bitcoin",t:"",sym:"BTC",q:0.004,pru:55000,px:62038,pxAt:"2026-11-13 15:52",pxSrc:"live"}]},
    {id:"av",n:"Assurance vie",cap:0,bal:1500,bk:"linxea"}];
  const now=new Date(); const months={};
  for(let k=5;k>=0;k--){ const d=new Date(now.getFullYear(),now.getMonth()-k,1); s.snaps[d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")]=14200+ (5-k)*480 + (k%2?-150:120); }
  s.goals=[{id:"g1",n:"Voyage au Japon",target:3000,date:"2027-06",saved:1200,acc:""},{id:"g2",n:"Apport appartement",target:20000,date:"2028-12",saved:0,acc:"livA"}];
  s.budgets={logement:520,energie:70,assur:45,telecom:30,mutuelle:0,abos:40,courses:280,transport:160,resto:120,shopping:80,loisirs:80,sport:30,divers:40};
  const m=state.cur; const day=n=>m+"-"+String(n).padStart(2,"0");
  const lim=(m===todayISO().slice(0,7))?new Date().getDate():28;
  const rows=[
    [1,"VIR SEPA RECU /DE MIMI FAMILY SALAIRE",1850],[2,"PRLV SEPA FONCIA LOYER",-520],[3,"CARTE X1234 02/11 LECLERC MURET",-68.42],[4,"PRLV SEPA FREE MOBILE",-19.99],
    [4,"CARTE X1234 03/11 TOTAL ACCESS CARBONNE",-54.10],[5,"VIR LIVRET A",-200],[6,"PRLV SEPA NETFLIX.COM",-13.49],[7,"CARTE X1234 06/11 O TACOS TOULOUSE",-11.90],
    [8,"PRLV SEPA EDF CLIENTS PARTICULIERS",-64],[9,"CARTE X1234 08/11 LIDL CARBONNE",-31.25],[10,"CARTE X1234 09/11 DECATHLON PORTET",-39.99],[11,"CARTE X1234 10/11 PHARMACIE DU CENTRE",-8.6],
    [11,"CARTE X1234 10/11 SUMUP *LA GUINGUETTE",-22],[12,"PRLV SEPA BASIC FIT",-29.99]
  ];
  months[m]=rows.filter(r=>r[0]<=lim).map(([dd,l,a])=>{const t={id:uid(),d:day(dd),l,a,c:null,s:"csv"}; t.c=classify(l,a,s.rules); return t;});
  // mois précédents (exemple) pour le bilan
  const extra=[[15,"CARTE X1234 LECLERC MURET",-72],[18,"CARTE X1234 TOTAL ACCESS CARBONNE",-48],[20,"CARTE X1234 BRASSERIE DU CAPITOLE",-26],[22,"CARTE X1234 AMAZON EU",-34],[25,"CARTE X1234 LIDL CARBONNE",-41]];
  const [cy,cm]=m.split("-").map(Number);
  for(let k=1;k<=5;k++){ const d=new Date(cy,cm-1-k,1); const pm=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"); const f=1+((k*37)%9-4)/14;
    months[pm]=rows.concat(extra).map(([dd,l,a])=>{ const amt=(a>0||/LOYER|FREE|NETFLIX|BASIC|LIVRET/.test(l))?a:Math.round(a*f*(1+((dd*k)%7-3)/18)*100)/100; const t={id:uid(),d:pm+"-"+String(Math.min(dd,28)).padStart(2,"0"),l,a:amt,c:null,s:"csv"}; t.c=classify(l,amt,s.rules); return t; }); }
  state.settings=s; state.months=months;
}

/* ---------- Classement ---------- */
function classify(label, amount, userRules){
  const L = norm(label);
  const rules = (userRules||state.settings?.rules||[]);
  for(const r of rules){ if(r.k && CAT[r.c] && L.includes(norm(r.k))) return r.c; }
  // les règles longues d'abord pour éviter "TOTAL" avant "TOTALENERGIES ELEC"
  for(const [k,c] of SORTED_DEFAULTS){ if(L.includes(k)) {
    if(!CAT[c]) continue;
    const g = CAT[c].g;
    if(g==="rev" && amount<0) continue;
    return c; } }
  return null;
}
const SORTED_DEFAULTS = DEFAULT_RULES.map(([k,c])=>[norm(k),c]).sort((a,b)=>b[0].length-a[0].length);

/* ---------- Calculs ---------- */
function monthTx(m){ return (state.months[m]||[]).slice().sort((a,b)=>b.d.localeCompare(a.d)); }
function summary(m){
  const tx=state.months[m]||[]; const byCat={}; let rev=0,fix=0,vr=0,epa=0,todo=0,todoAmt=0;
  for(const t of tx){
    const c=t.c && CAT[t.c] ? CAT[t.c] : null; const g=c?c.g:(t.a>=0?"rev":"var");
    if(!c){ todo++; if(t.a<0) todoAmt+=-t.a; }
    if(g==="int") continue;
    if(g==="rev"){ rev+=t.a; }
    else { const spent=-t.a; if(g==="fix") fix+=spent; else if(g==="epa") epa+=spent; else vr+=spent; }
    const key=c?c.id:"__todo"; byCat[key]=(byCat[key]||0)+(g==="rev"?t.a:-t.a);
  }
  const bud=state.settings.budgets||{}; let budDep=0;
  for(const c of CATS){ if((c.g==="fix"||c.g==="var") && bud[c.id]) budDep+=+bud[c.id]; }
  return {rev,fix,vr,epa,dep:fix+vr,todo,todoAmt,byCat,budDep};
}

/* ---------- Flux : ce qui entre, ce qui sort, ce qui part vers chaque livret ----------
   Un virement d'épargne porte le champ « to » : l'identifiant du livret concerné ("" = l'utilisateur a dit « aucun »). */
const isCurrentAcc=a=>/COURANT|CHEQUE|COMPTE DE DEPOT/.test(norm(a.n));
function savAccs(){ const mv=allMoves(); return (state.settings.accounts||[]).filter(a=>!isCurrentAcc(a)).map((a,i)=>[a,(mv[a.id]?2:0)+(accValue(a)>0?1:0),i]).sort((x,y)=>y[1]-x[1]||x[2]-y[2]).map(x=>x[0]); }
const accName=id=>((state.settings.accounts||[]).find(a=>a.id===id)||{}).n||"";
function epaCat(){ return CAT.epargne&&CAT.epargne.g==="epa" ? "epargne" : (CATS.find(c=>c.g==="epa")||{}).id||null; }
const isEpa=t=>!!(t.c&&CAT[t.c]&&CAT[t.c].g==="epa");
const looksTransfer=t=>/\bVIR(EMENT)?S?\b|VERSEMENT/.test(norm(t.l));
/* Reconnaît le livret dans le libellé : son nom, ou ses abréviations courantes à la banque */
const ACC_WORDS=[[/JEUNE/,"\\bL(IV(RET)?)?\\.? ?JEUNES?\\b|\\bMOZAIC\\b"],[/^LIVRET A$/,"\\bLIV(RET)?\\.? ?A\\b"],[/LDD|DURABLE/,"\\bLDDS?\\b|DEV(ELOPPEMENT)?\\.? DUR"],[/^LEP$|POPULAIRE/,"\\bLEP\\b|EPARGNE POP"],[/^PEA/,"\\bPEA\\b|\\bFORTUNEO\\b|BOURSE DIRECT"],[/ASSURANCE VIE/,"ASSURANCE ?VIE|\\bPREDICA\\b"]];
function accFromLabel(l){
  const L=norm(l).replace(/[^A-Z0-9]+/g," ").trim(); let best=null, bl=0;
  for(const a of state.settings.accounts||[]){ if(isCurrentAcc(a)) continue; const n=norm(a.n).replace(/[^A-Z0-9]+/g," ").trim(); if(n.length<3) continue;
    const w=ACC_WORDS.find(x=>x[0].test(n)); let hit=(" "+L+" ").includes(" "+n+" ")?n.length+10:0; if(!hit&&w&&new RegExp(w[1]).test(L)) hit=5;
    if(hit>bl){ best=a.id; bl=hit; } }
  return best;
}
/* Mémoire des virements : libellé complet d'abord, puis libellé court. Un libellé qui sert pour deux livrets n'est plus deviné. */
const trKeys=l=>{ const f=norm(l).replace(/\b\d{1,2}[\/.]\d{1,2}([\/.]\d{2,4})?\b/g," ").replace(/[^A-Z0-9]+/g," ").trim(); return ["F:"+f,"C:"+f.replace(/\b\w*\d\w*\b/g," ").replace(/ +/g," ").trim()]; };
function learnTo(l,to){ const T=state.settings.tr=state.settings.tr||{}; for(const k of trKeys(l)){ if(k.length<5) continue; T[k]=(k in T)&&T[k]!==to?null:to; } }
function guessTo(t){ const by=accFromLabel(t.l); if(by) return by; const T=state.settings.tr||{}; for(const k of trKeys(t.l)) if(T[k]&&(state.settings.accounts||[]).some(a=>a.id===T[k])) return T[k]; return null; }
function assignTransfers(){
  const ec=epaCat(); if(!ec) return; let any=false;
  for(const m of Object.keys(state.months)){ let ch=false;
    for(const t of state.months[m]){
      if(t.to&&!accName(t.to)){ delete t.to; ch=true; }
      if(t.to!==undefined||(t.c&&!isEpa(t))||(!isEpa(t)&&!looksTransfer(t))) continue;
      const to=guessTo(t); if(to){ t.to=to; if(!t.c) t.c=ec; ch=true; }
    }
    if(ch){ any=true; if(!state.demo) saveMonth(m); } }
  if(any) mvCache=null;
}
let mvCache=null;
function allMoves(){ if(mvCache) return mvCache; const o={}; for(const m of Object.keys(state.months)) for(const t of state.months[m]) if(t.to&&isEpa(t)) (o[t.to]=o[t.to]||[]).push({d:t.d,a:-t.a,l:t.l}); return mvCache=o; }
const movedSince=(id,d0)=>(allMoves()[id]||[]).reduce((s,x)=>s+(x.d>d0?x.a:0),0);
/* Flux d'un mois. L'épargne n'est pas une dépense : elle est comptée à part, livret par livret. */
function flow(m){
  const S=summary(m), to={}; let none=0, other=0;
  for(const t of state.months[m]||[]){ if(isEpa(t)){ if(t.to) to[t.to]=(to[t.to]||0)-t.a; else none-=t.a; } else if(t.c&&CAT[t.c]&&CAT[t.c].g==="int") other+=t.a; }
  return {S,rev:S.rev,dep:S.dep,epa:S.epa,to,none,other,net:S.rev-S.dep};
}
/* Solde du compte courant au début du mois, recalculé à partir du dernier solde donné par la banque */
function opening(m){
  const b=state.settings.bank||{}; const cc=(b.comptes||[]).filter(c=>bqKind(c)==="cc"&&Number.isFinite(c.bal)); if(!b.on||!cc.length) return null;
  const ms=Object.keys(state.months).filter(k=>(state.months[k]||[]).some(t=>t.s==="csv")).sort(); if(!ms.length||m<=ms[0]) return null;
  let v=cc.reduce((s,c)=>s+c.bal,0); for(const k of ms) if(k>=m) for(const t of state.months[k]) if(t.s==="csv") v-=t.a;
  for(const g of b.gone||[]){ const p=String(g.bk||"").split("|"); if(p[1]&&p[1].slice(0,7)>=m) v-=parseFloat(p[2])||0; }
  return Math.round(v*100)/100;
}
/* montant choisi par toi (budget, plafond) : sans « ,00 » quand il est rond */
const eurB=v=>eur(v,Number.isInteger(v)?0:2);
const sgn=(v,d)=>(v>0.004?"+":"")+eur(v,d);
function renderFlow(){
  const m=state.cur, F=flow(m), isCur=m===todayISO().slice(0,7), [y,mo]=m.split("-").map(Number), dim=new Date(y,mo,0).getDate(), op=opening(m);
  $("#resteLabel").textContent=sgn(F.net); $("#resteVal").textContent=isCur?"ce mois-ci":"en "+FR_MONTHS[mo-1];
  $("#resteSub").textContent=(F.rev||F.dep)?`${eur(F.rev)} entrés, ${eur(F.dep)} dépensés.`+(Math.abs(F.epa)>0.004?`\n${F.epa>0?`${eur(F.epa)} mis de côté en plus`:`${eur(-F.epa)} repris sur ton épargne`}.`:""):"Rien pour ce mois. Synchronise ta banque ou touche +.";
  // courbe du compte, jour par jour
  const tx=(state.months[m]||[]).filter(t=>op==null||t.s==="csv"), per=Array(dim+1).fill(0); for(const t of tx) per[Math.min(dim,+t.d.slice(8))]+=t.a;
  const end=isCur?new Date().getDate():dim; let v=op||0; const V=[v]; for(let d=1;d<=end;d++){ v+=per[d]; V.push(v); }
  $("#accCurve").classList.toggle("hidden",!tx.length);
  if(tx.length){
    const lo=Math.min(0,...V), hi=Math.max(1,...V), W=320,H=110,p=7, X=d=>(d/dim*(W-2*p)+p).toFixed(1), Y=q=>(p+(hi-q)/(hi-lo||1)*(H-2*p)).toFixed(1);
    $("#curveT").textContent=op==null?"Entrées moins sorties, jour par jour":"Ton compte courant"; $("#curveV").textContent=op==null?sgn(v):eur(v);
    let path=`M${X(0)} ${Y(V[0])}`; for(let d=1;d<V.length;d++) path+=` H${X(d)} V${Y(V[d])}`;
    $("#curveS").setAttribute("aria-label",`De ${eur(V[0])} le 1er à ${eur(v)} le ${end}`);
    $("#curveS").innerHTML=`<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="#5E636F" stroke-width="1" stroke-dasharray="3 5" vector-effect="non-scaling-stroke"/><path d="${path} V${Y(0)} H${X(0)} Z" fill="var(--or)" opacity=".13"/><path d="${path}" fill="none" stroke="var(--or)" stroke-width="2.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
    $("#curveE").textContent=dim;
  }
  // cascade : entrées, dépenses, puis chaque livret
  const R=[]; if(op!=null) R.push({n:"Solde au 1er",v:op,base:1});
  R.push({n:"Entrées",v:F.rev,f:"__rev",c:"in"},{n:"Dépenses",v:-F.dep,f:"__dep",c:"out"});
  Object.entries(F.to).filter(x=>Math.abs(x[1])>0.004).sort((a,b)=>b[1]-a[1]).forEach(([id,a])=>R.push({n:(a>0?"Vers ":"Depuis ")+accName(id),v:-a,f:"__to:"+id,c:"sav"}));
  if(Math.abs(F.none)>0.004) R.push({n:"Livret à préciser",v:-F.none,f:"__to:",c:"sav"});
  if(Math.abs(F.other)>0.004) R.push({n:"Entre mes comptes",v:F.other,f:"__int",c:"sav"});
  let cum=0,mn=0,mx=0; for(const r of R){ r.a=cum; cum+=r.v; r.b=cum; mn=Math.min(mn,cum); mx=Math.max(mx,cum); }
  R.push({n:op!=null?(isCur?"Solde aujourd'hui":"Solde fin de mois"):"Il reste",v:cum,a:0,b:cum,base:1,last:1});
  const rg=mx-mn||1, pc=q=>(q-mn)/rg*100;
  $("#flowRows").innerHTML=R.map(r=>{ const tag=r.f!=null?"button":"div"; return `<${tag} class="fl ${r.last?"last":""}" ${r.f!=null?`data-go="tx" data-filter="${esc(r.f)}"`:""}><span class="fn">${esc(r.n)}</span><span class="fv">${r.base?eur(r.v):sgn(r.v)}</span><span class="ft"><i class="${r.c||"base"}" style="left:${pc(Math.min(r.a,r.b)).toFixed(2)}%;width:${Math.max(.8,Math.abs(r.b-r.a)/rg*100).toFixed(2)}%"></i></span></${tag}>`; }).join("");
  const man=(state.months[m]||[]).filter(t=>t.s!=="csv").reduce((s,t)=>s+t.a,0);
  $("#flowNote").textContent=op!=null&&Math.abs(man)>0.004?`Tes saisies à la main (${sgn(man)}) sont comptées ici, mais pas dans le solde de la banque.`:""; $("#flowNote").classList.toggle("hidden",!$("#flowNote").textContent);
}
/* Bilan : entrées et sorties mois par mois, puis le détail par livret */
function renderFlowBilan(months){
  const P=months.map(m=>({m,F:flow(m)})), act=P.filter(p=>(state.months[p.m]||[]).length), n=Math.max(1,act.length);
  const avg=act.reduce((s,p)=>s+p.F.net,0)/n;
  $("#bilTitle").innerHTML=`${sgn(avg)}<br>par mois`; $("#bilSub").textContent=act.length?`En moyenne sur ${act.length} mois, avant épargne. Le mois en cours est compté tel quel.`:"Rien à comparer pour l'instant.";
  const W=340,H=190,pt=22,pb=22,ch=H-pt-pb, max=Math.max(1,...P.map(p=>Math.max(p.F.rev,p.F.dep+Math.max(0,p.F.epa)))), gw=W/P.length, bw=Math.min(18,gw*.32), h=v=>Math.max(0,v)/max*ch;
  $("#flowChart").innerHTML=`<line class="grid" x1="0" x2="${W}" y1="${H-pb}" y2="${H-pb}"/>`+P.map((p,i)=>{ const x=gw*(i+.5), b=H-pb, a=h(p.F.rev), d=h(p.F.dep), e=h(p.F.epa);
    return `<g data-bgo="${p.m}" style="cursor:pointer"><rect x="${gw*i}" y="0" width="${gw}" height="${H}" fill="transparent"/><rect x="${x-bw-1.5}" y="${b-a}" width="${bw}" height="${a}" rx="3" fill="var(--cristal)"/><rect x="${x+1.5}" y="${b-d}" width="${bw}" height="${d}" rx="3" fill="var(--or)"/>${e>1?`<rect x="${x+1.5}" y="${b-d-e-1.5}" width="${bw}" height="${e}" rx="3" fill="#8C7340"/>`:""}<text x="${x}" y="${H-6}" text-anchor="middle">${MON_S[+p.m.slice(5)-1]}</text>${P.length<=6&&(p.F.rev||p.F.dep)?`<text x="${x}" y="${Math.min(b-a,b-d-e)-7}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${p.F.net>0?"+":""}${Math.round(p.F.net).toLocaleString("fr-FR")}</text>`:""}</g>`; }).join("");
  const tot={}; P.forEach(p=>{ Object.entries(p.F.to).forEach(([k,v])=>tot[k]=(tot[k]||0)+v); if(Math.abs(p.F.none)>0.004) tot[""]=(tot[""]||0)+p.F.none; });
  const L=Object.entries(tot).filter(x=>Math.abs(x[1])>0.004).sort((a,b)=>b[1]-a[1]), cur=P[P.length-1].F;
  $("#bilSav").innerHTML=L.length?L.map(([k,v])=>`<div class="set-item"><span><b>${esc(k?accName(k):"Livret à préciser")}</b><br><span class="small muted">${sgn(k?cur.to[k]||0:cur.none)} ce mois-ci</span></span><b>${sgn(v)}</b></div>`).join(""):`<div class="empty">Aucun virement vers un livret sur la période.</div>`;
}

/* ---------- Rendu ---------- */
function setSync(txt,on){ $("#syncTxt").textContent=txt; $("#syncDot").classList.toggle("on",!!on); }
function render(){
  if(!state.settings) return;
  refreshCats(); applyUI(); mvCache=null; assignTransfers();
  try{ syncAv(); }catch(e){}
  const [y,mo]=state.cur.split("-").map(Number);
  $("#monthTitle").textContent = FR_MONTHS[mo-1] + (y!==new Date().getFullYear()?" "+y:"");
  $("#demoBanner").classList.toggle("hidden",!state.demo);
  document.querySelectorAll("[data-go]").forEach(b=>{ if(b.classList.contains("tab")) b.setAttribute("aria-current", b.dataset.go===state.view?"page":"false"); });
  ["home","bil","tx","epa","set"].forEach(v=>$("#v-"+v).classList.toggle("hidden",v!==state.view));
  const hasMonth=state.view==="home"||state.view==="tx"; ["#prevM","#nextM"].forEach(q=>$(q).classList.toggle("hidden",!hasMonth));
  if(!hasMonth) $("#monthTitle").textContent={bil:"Bilan",epa:"Épargne",set:""}[state.view]||"";
  renderSyncBtn();
  if(state.view==="bil") renderBilan();
  if(state.view==="home") renderHome();
  if(state.view==="tx") renderTx();
  if(state.view==="epa") renderEpa();
  if(state.view==="set") renderSet();
}

function catDot(id){ const c=CAT[id]; const col=catColor(c); return `<i class="sw" style="background:${col}"></i>`; }
function initials(t){ const c=t.c&&CAT[t.c]; const w=cleanLabel(t.l).replace(/[^A-Za-zÀ-ÿ0-9 ]/g,"").trim(); return esc((w[0]||"?").toUpperCase()+(w.split(" ")[1]?.[0]||w[1]||"").toUpperCase()); }
function txRow(t){
  const c=t.c&&CAT[t.c]; const col=catColor(c);
  const [yy,mm,dd]=t.d.split("-");
  return `<button class="tx ${c?"":"todo"}" data-tx="${esc(t.id)}" data-m="${esc(ym(t.d))}">
    <span class="ic" style="--ic:${c?col:"var(--or)"}">${initials(t)}</span>
    <span style="min-width:0"><div class="l">${esc(t.note||prettyLabel(t.l))}</div><div class="c">${c?(c.g==="epa"?(t.to?esc((t.a<0?"Vers ":"Depuis ")+accName(t.to)):t.to===""?esc(c.n):'<b>Livret à préciser</b>'):esc(c.n)):'<b>À classer</b>'}</div></span>
    <span class="r"><span class="a ${t.a>0?"pos":""}">${t.a>0?"+":""}${eur(t.a,true)}</span><span class="dt">${+dd} ${["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."][+mm-1]}</span></span></button>`;
}

function renderHome(){
  const S=summary(state.cur);
  const isCur = state.cur===todayISO().slice(0,7);
  const [y,mo]=state.cur.split("-").map(Number);
  const dim=new Date(y,mo,0).getDate(); const daysLeft=isCur? dim-new Date().getDate()+1 : 0;
  renderFlow();
  if(S.budDep>0){ const reste=S.budDep-S.dep; $("#budLine").textContent = reste<0?`Budget dépassé de ${eur(-reste)}`:isCur?`Il te reste ${eur(reste)}, soit ${eur(reste/Math.max(1,daysLeft))} par jour`:`${eur(reste)} non dépensés sur ${eurB(S.budDep)}`; }
  drawPace(isCur,dim);
  const nTodo=(state.months[state.cur]||[]).filter(t=>!t.c||(isEpa(t)&&t.to===undefined)).length;
  $("#todoChip").innerHTML = nTodo? `<button class="chip warn" data-go="tx" data-filter="__todo">${nTodo} à classer</button>` : "";
  const bud=state.settings.budgets||{};
  const rows=CATS.filter(c=>(c.g==="fix"||c.g==="var") && ((S.byCat[c.id]||0)>0.004 || +bud[c.id]>0))
    .map(c=>({c,spent:S.byCat[c.id]||0,b:+bud[c.id]||0}))
    .sort((a,b)=>b.spent-a.spent || b.b-a.b);
  const top=rows.filter(r=>r.spent>0.004).slice(0,6), shown=state.allCats||!top.length?rows:top, more=rows.length-top.length;
  $("#catList").innerHTML = rows.length? `<div class="cases">${shown.map((r,i)=>{
    const over=r.b>0&&r.spent>r.b+0.004, pct=r.b>0?Math.min(100,r.spent/r.b*100):(S.dep>0?r.spent/S.dep*100:0);
    const big=eur(r.spent), sub=r.b>0?(over?`${eur(r.spent-r.b)} de trop`:`sur ${eurB(r.b)} prévus`):`${Math.round(pct)} % des dépenses`;
    return `<button class="ink case" style="--i:${i}" data-go="tx" data-filter="${esc(r.c.id)}"><span class="n">${esc(r.c.n)}</span><span class="v shine">${big}</span><span class="s ${over?"over":""}">${sub}</span><span class="bar"><span style="width:${pct}%"></span></span></button>`;
  }).join("")}</div>${top.length&&more>0?`<button class="linkbtn" id="moreCats" style="display:block;margin:8px auto 0;min-height:44px">${state.allCats?"Voir moins":more>1?`Voir les ${more} autres`:"Voir la dernière"}</button>`:""}` : `<div class="empty card">Aucune dépense ce mois-ci.<br>Touche + pour en ajouter une, ou synchronise ta banque.</div>`;
  $("#pieOpen").classList.toggle("hidden",!(S.dep>0));
  const last=monthTx(state.cur).slice(0,5);
  $("#lastTx").innerHTML = last.length? `<div class="group">${last.map(txRow).join("")}</div>` : `<div class="empty card">Rien pour ce mois.</div>`;
}
/* Courbe du mois : ce qu'il reste des dépenses courantes, comparé à un rythme régulier */
function drawPace(isCur,dim){
  const bud=state.settings.budgets||{}; const tot=CATS.filter(c=>c.g==="var").reduce((a,c)=>a+(+bud[c.id]||0),0);
  const box=$("#pace"); box.classList.toggle("hidden",!(tot>0)); if(!(tot>0)) return;
  const per=Array(dim+1).fill(0);
  for(const t of state.months[state.cur]||[]){ const c=t.c&&CAT[t.c]; const g=c?c.g:(t.a>=0?"rev":"var"); if(g==="var") per[Math.min(dim,+t.d.slice(8))]-=t.a; }
  const fut=state.cur>todayISO().slice(0,7), end=isCur?new Date().getDate():fut?0:dim; let left=tot; const vals=[tot]; for(let d=1;d<=end;d++){ left-=per[d]; vals.push(left); }
  const lo=Math.min(0,...vals), hi=Math.max(tot,...vals), W=320,H=104,p=7; const x=d=>(d/dim*(W-2*p)+p).toFixed(1), y=v=>(p+(hi-v)/(hi-lo||1)*(H-2*p)).toFixed(1);
  const plan=tot*(1-end/dim), diff=left-plan;
  $("#paceState").textContent = left<0?"Budget courant dépassé":diff>=0?`${eur(diff)} d'avance`:`${eur(-diff)} de trop à ce stade`;
  $("#paceEnd").textContent=dim;
  $("#paceSvg").setAttribute("aria-label",`Dépenses courantes : il reste ${eur(left)} sur ${eur(tot)}, le rythme prévu serait ${eur(plan)}`);
  $("#paceSvg").innerHTML=`<line x1="${x(0)}" y1="${y(tot)}" x2="${x(dim)}" y2="${y(0)}" stroke="#7A808E" stroke-width="1.5" stroke-dasharray="3 5" vector-effect="non-scaling-stroke"/><polyline points="${vals.map((v,d)=>x(d)+","+y(v)).join(" ")}" fill="none" stroke="var(--or)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><line x1="${x(end)}" y1="${y(left)}" x2="${x(end)}" y2="${y(left)}" stroke="var(--or)" stroke-width="11" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
}
function renderSyncBtn(){ const b=document.getElementById("syncBtn"); if(!b) return; const k=state.settings&&state.settings.bank; b.classList.toggle("hidden",!(k&&k.key)||state.view==="set"); b.classList.toggle("busy",bqBusy); }

/* Classement rapide : les catégories les plus utilisées, en une touche */
function renderQuick(S){
  const el=$("#quick"), todo=monthTx(state.cur).filter(t=>!t.c||(isEpa(t)&&t.to===undefined)), t=todo[0]; if(!t){ el.innerHTML=""; return; }
  if(isEpa(t)||(looksTransfer(t)&&!classify(t.l,t.a))){
    const A=savAccs().slice(0,4), sure=isEpa(t);
    el.innerHTML=`<div class="ink quick"><div class="q1"><span>${sure?(t.a<0?"Vers quel livret ?":"Depuis quel livret ?"):"Un virement avec un livret ?"}</span><span>${todo.length} restante${todo.length>1?"s":""}</span></div>
      <div class="q2"><span>${esc(prettyLabel(t.l))}</span><span>${t.a>0?"+":""}${eur(t.a,true)}</span></div><div class="q1" style="margin:-8px 0 12px">Le ${+t.d.slice(8)} ${FR_MONTHS[+t.d.slice(5,7)-1]}</div>
      <div class="q3">${A.map(a=>`<button type="button" data-qto="${esc(a.id)}" data-qt="${esc(t.id)}">${esc(a.n)}</button>`).join("")}${sure?`<button type="button" data-qto="" data-qt="${esc(t.id)}">Aucun de ceux-là</button>`:`<button type="button" data-tx="${esc(t.id)}" data-m="${esc(ym(t.d))}">Non, autre chose</button>`}</div></div>`;
    return;
  }
  const n={}; for(const m of Object.keys(state.months)) for(const x of state.months[m]) if(x.c&&CAT[x.c]&&(x.a>0)===(t.a>0)) n[x.c]=(n[x.c]||0)+1;
  const def=t.a>0?["salaire","autresrev","interne"]:["courses","resto","shopping"];
  const best=[...new Set(Object.keys(n).sort((a,b)=>n[b]-n[a]).concat(def))].filter(c=>CAT[c]).slice(0,3);
  el.innerHTML=`<div class="ink quick"><div class="q1"><span>À classer, le ${+t.d.slice(8)} ${FR_MONTHS[+t.d.slice(5,7)-1]}</span><span>${todo.length} restante${todo.length>1?"s":""}</span></div>
    <div class="q2"><span>${esc(prettyLabel(t.l))}</span><span>${t.a>0?"+":""}${eur(t.a,true)}</span></div>
    <div class="q3">${best.map(c=>`<button type="button" data-qc="${esc(c)}" data-qt="${esc(t.id)}">${esc(CAT[c].n)}</button>`).join("")}<button type="button" data-tx="${esc(t.id)}" data-m="${esc(ym(t.d))}">Autre</button></div></div>`;
}
function quickClassify(id,cat){
  const m=state.cur, t=(state.months[m]||[]).find(x=>x.id===id); if(!t||!CAT[cat]) return; if(state.demo){ toast("Touche « Commencer » pour classer tes vraies opérations"); return; }
  t.c=cat; saveMonth(m); const key=merchantKey(t.l); let n=0;
  if(key&&CAT[cat].g!=="int"){
    state.settings.rules=(state.settings.rules||[]).filter(r=>norm(r.k)!==norm(key)); state.settings.rules.unshift({k:key,c:cat}); saveSettings();
    for(const mm of Object.keys(state.months)){ let ch=false; for(const x of state.months[mm]) if(!x.c&&norm(x.l).includes(norm(key))){ x.c=cat; n++; ch=true; } if(ch) saveMonth(mm); }
  }
  render(); toast(n?`Classé, avec ${n} autre${n>1?"s":""} du même marchand`:"Classé, je m'en souviendrai");
}
function quickTo(id,to){
  const m=state.cur, t=(state.months[m]||[]).find(x=>x.id===id); if(!t) return; if(state.demo){ toast("Touche « Commencer » pour classer tes vraies opérations"); return; }
  t.c=isEpa(t)?t.c:epaCat(); t.to=to; if(to) learnTo(t.l,to); saveMonth(m); saveSettings(); render(); toast(to?`Rattaché à ${accName(to)}`:"C'est noté");
}
document.addEventListener("click",e=>{ const w=e.target.closest("[data-qto]"); if(w){ quickTo(w.dataset.qt,w.dataset.qto); return; } const q=e.target.closest("[data-qc]"); if(q){ quickClassify(q.dataset.qt,q.dataset.qc); return; } if(e.target.id==="moreCats"){ state.allCats=!state.allCats; renderHome(); } });

function renderTx(){
  const tx=monthTx(state.cur); const S=summary(state.cur);
  const nTodo=tx.filter(t=>!t.c||(isEpa(t)&&t.to===undefined)).length;
  $("#txTitle").innerHTML = nTodo ? `${nTodo} opération${nTodo>1?"s":""}<br>à classer` : `Tes<br>opérations`;
  renderQuick(S);
  const used=[...new Set(tx.map(t=>t.c).filter(Boolean))];
  const fl=[["all","Tout"],["__todo",`À classer${nTodo?" ("+nTodo+")":""}`],["__dep","Dépenses"],["__rev","Entrées"]].concat([...new Set(tx.filter(t=>t.to).map(t=>t.to))].map(id=>["__to:"+id,accName(id)]), used.filter(id=>!(CAT[id]&&CAT[id].g==="epa")).map(id=>[id,CAT[id]?.n||id]));
  $("#filters").innerHTML = fl.map(([id,n])=>`<button class="fbtn" data-filter="${esc(id)}" aria-pressed="${state.filter===id}">${esc(n)}</button>`).join("");
  const q=norm(state.q);
  const list=tx.filter(t=>{
    if(q && !norm(t.l).includes(q) && !norm(CAT[t.c]?.n||"").includes(q)) return false;
    const f=state.filter;
    if(f==="all") return true; if(f==="__todo") return !t.c||(isEpa(t)&&t.to===undefined); const g=t.c&&CAT[t.c]?CAT[t.c].g:(t.a>=0?"rev":"var"); if(f==="__dep") return g==="var"||g==="fix"; if(f==="__rev") return g==="rev"; if(f==="__int") return g==="int"; if(f==="__to:") return isEpa(t)&&!t.to; if(f.startsWith("__to:")) return t.to===f.slice(5); return t.c===f;
  });
  if(!list.length){ $("#txList").innerHTML=`<div class="empty">${tx.length?"Aucune opération ne correspond.":"Aucune opération ce mois-ci."}</div>`; return; }
  let html="", lastDay="";
  for(const t of list){
    if(t.d!==lastDay){ if(lastDay) html+=`</div>`; const d=new Date(t.d+"T12:00:00"); const dayTot=list.filter(x=>x.d===t.d).reduce((a,x)=>a+x.a,0); html+=`<div class="day row between"><span>${d.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})}</span><span>${dayTot>0?"+":""}${eur(dayTot,true)}</span></div><div class="group">`; lastDay=t.d; }
    html+=txRow(t);
  }
  if(lastDay) html+=`</div>`;
  $("#txList").innerHTML=html;
}

function renderEpa(){
  const acc=state.settings.accounts||[]; const tot=acc.reduce((s,a)=>s+accValue(a),0);
  $("#patVal").textContent=eur(tot);
  const snaps=state.settings.snaps||{}; const keys=Object.keys(snaps).sort().slice(-12);
  if(keys.length>=2){ const first=snaps[keys[0]]; const diff=tot-first; $("#patSub").textContent=`${diff>=0?"+":""}${eur(diff,Number.isInteger(first)?0:2)} depuis ${FR_MONTHS[+keys[0].slice(5)-1]} ${keys[0].slice(0,4)}`; }
  else $("#patSub").textContent="Tous tes comptes réunis. La courbe apparaît dès le deuxième mois.";
  drawSpark(keys.map(k=>snaps[k]));
  const accRow=a=>{
    const v=accValue(a), cap=+a.cap||0; const pct=cap?Math.min(100,v/cap*100):0;
    const H=a.h||[]; const pf=perf(a);
    const bits=[brokerName(a)].filter(Boolean);
    if(H.length) bits.push(`${H.length} ligne${H.length>1?"s":""}`);
    let sub=bits.join(", ");
    if(H.length && pf.cost>0) sub+=` <span class="${pf.pv>=0?"up":"down"}">${pf.pv>=0?"+":""}${eur(pf.pv)} (${pf.pv>=0?"+":""}${(pf.pv/pf.cost*100).toFixed(1).replace(".",",")} %)</span>`;
    else if(cap) sub+=(sub?", ":"")+`reste ${eurB(Math.max(0,cap-v))} avant le plafond`;
    else if(!sub) sub="Sans plafond";
    const mv=(allMoves()[a.id]||[]).filter(x=>x.d.slice(0,7)===todayISO().slice(0,7)).reduce((q,x)=>q+x.a,0); if(Math.abs(mv)>0.004) sub=`<b style="color:var(--or)">${sgn(mv)} ce mois-ci</b><br>`+sub;
    return `<button class="acc" data-acc="${esc(a.id)}">${brokerIcon(a)}<span class="n">${esc(a.n)}</span><span class="b">${eur(v)}</span>
      <span class="s">${sub}</span><span></span>
      ${H.length?allocBar(a):cap?`<span class="bar"><span style="width:${pct}%"></span></span>`:""}</button>`;
  };
  const full=acc.filter(a=>Math.abs(accValue(a))>0.004||(a.h||[]).length), zero=acc.filter(a=>!full.includes(a));
  $("#accList").innerHTML = (full.map(a=>accRow(a).replace('class="acc"','class="acc ink"')).join("") + (zero.length?`<div class="card" style="padding:2px 16px">${zero.map(accRow).join("")}</div>`:"")) || `<div class="empty card">Aucun compte.</div>`;
  $("#patCard").classList.toggle("hidden",!(tot>0));
  renderGoals();
  renderMarkets(); renderNews();
  const nw=state.settings.news; if(mcpNs && nw && nw.ok && (!nw.at || Date.now()-new Date(nw.at).getTime()>6*3600*1000)) setTimeout(()=>refreshNews(true),900);
  const m=state.settings.mkt; if(mcpNs && m && m.ok && !state.demo && (!m.at || Date.now()-new Date(m.at).getTime()>12*3600*1000)) setTimeout(()=>refreshQuotes(true),600);
}
function monthsUntil(ymStr){ if(!ymStr) return 0; const [y,m]=ymStr.split("-").map(Number); const n=new Date(); return (y-n.getFullYear())*12+(m-(n.getMonth()+1)); }
function goalSaved(g){ if(g.acc){ const a=(state.settings.accounts||[]).find(x=>x.id===g.acc); if(a) return accValue(a); } return +g.saved||0; }
function renderGoals(){
  const goals=state.settings.goals||[];
  if(!goals.length){ $("#goalList").innerHTML=`<div class="card small muted">Un voyage, une voiture, un apport ? Ajoute un objectif pour savoir combien mettre de côté chaque mois.</div>`; return; }
  $("#goalList").innerHTML=goals.map(g=>{
    const sv=goalSaved(g), tg=+g.target||0, pct=tg?Math.min(100,sv/tg*100):0, left=Math.max(0,tg-sv), mo=monthsUntil(g.date);
    const done=tg>0&&sv>=tg;
    const [gy,gm]=(g.date||"").split("-");
    const when=g.date?`${FR_MONTHS[+gm-1]} ${gy}`:"";
    let sub = done ? "Objectif atteint" : (g.date ? (mo>0 ? `Encore ${eur(left)}, soit ${eur(left/mo)} par mois jusqu'en ${when}` : `Échéance passée (${when}), il manque ${eur(left)}`) : `Encore ${eur(left)}`);
    const accN = g.acc ? ((state.settings.accounts||[]).find(x=>x.id===g.acc)||{}).n : "";
    return `<button class="goal ink ${done?"done":""}" data-goal="${esc(g.id)}"><span class="t"><b>${esc(g.n)}</b><span class="small"><b style="font-family:var(--body);font-size:15px">${eur(sv)}</b> <span class="muted">/ ${eur(tg)}</span></span></span>
      <span class="bar"><span style="width:${pct}%"></span></span>
      <span class="small ${done?"":"muted"}" style="${done?"color:var(--good);font-weight:700":""}">${esc(sub)}${accN?` · suit le ${esc(accN)}`:""}</span></button>`;
  }).join("");
}
function editGoal(g){
  const isNew=!g; const go=g?{...g}:{id:uid(),n:"",target:0,date:"",saved:0,acc:""};
  const accs=state.settings.accounts||[];
  openSheet(`<div class="row between"><h2>${isNew?"Nouvel objectif":esc(go.n)}</h2>${isNew?"":`<button class="btn sm danger" id="delGoal">Supprimer</button>`}</div>
    <div class="field"><label for="gN">Nom</label><input id="gN" value="${esc(go.n)}" placeholder="ex. Voyage, voiture, apport…"></div>
    <div class="field"><label for="gT">Montant visé (€)</label><input id="gT" class="amount-in" inputmode="decimal" value="${go.target||""}" placeholder="0"></div>
    <div class="field"><label for="gD">Pour quand</label><input id="gD" type="month" value="${esc(go.date||"")}"></div>
    <div class="field"><label for="gA">Argent mis de côté sur</label><select id="gA"><option value="">Je l'indique moi-même</option>${accs.map(a=>`<option value="${esc(a.id)}" ${a.id===go.acc?"selected":""}>${esc(a.n)} (${eur(accValue(a))})</option>`).join("")}</select></div>
    <div class="field" id="gSw"><label for="gS">Déjà mis de côté (€)</label><input id="gS" inputmode="decimal" value="${go.saved||""}" placeholder="0"></div>
    <div class="field"><button class="btn block" id="saveGoal">Enregistrer</button></div>`,()=>{
    const tog=()=>$("#gSw").classList.toggle("hidden",!!$("#gA").value); tog(); $("#gA").onchange=tog;
    if(isNew) setTimeout(()=>$("#gN").focus(),80);
    const num=v=>{const x=parseFloat(String(v).replace(/\s/g,"").replace(",","."));return isNaN(x)?0:x;};
    if(!isNew) $("#delGoal").onclick=()=>{ if(state.demo) exitDemoIfNeeded(); state.settings.goals=(state.settings.goals||[]).filter(x=>x.id!==go.id); saveSettings(); closeSheet(); render(); };
    $("#saveGoal").onclick=()=>{
      const n=$("#gN").value.trim(); const t=num($("#gT").value);
      if(!n){ $("#gN").focus(); toast("Donne un nom à l'objectif"); return; }
      if(!t){ $("#gT").focus(); toast("Indique le montant visé"); return; }
      if(state.demo) exitDemoIfNeeded();
      const nv={...go,n,target:t,date:$("#gD").value||"",acc:$("#gA").value,saved:num($("#gS").value)};
      const list=state.settings.goals=state.settings.goals||[]; const i=list.findIndex(x=>x.id===nv.id); if(i>=0) list[i]=nv; else list.push(nv);
      saveSettings(); closeSheet(); render();
    };
  });
}
function drawSpark(vals){
  const svg=$("#spark");
  if(vals.length<2){ svg.innerHTML=""; return; }
  const W=320,H=90,p=8; const mn=Math.min(...vals),mx=Math.max(...vals); const rg=mx-mn||1;
  const pts=vals.map((v,i)=>[p+i*(W-2*p)/(vals.length-1), H-p-(v-mn)/rg*(H-2*p)]);
  const line=pts.map((q,i)=>(i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)).join(" ");
  const last=pts[pts.length-1];
  svg.innerHTML=`<line x1="0" x2="${W}" y1="${H-p}" y2="${H-p}" stroke="var(--line)" stroke-width="1"/>
    <path d="${line} L${last[0]} ${H-p} L${pts[0][0]} ${H-p} Z" fill="var(--epa)" opacity=".12"/>
    <path d="${line}" fill="none" stroke="var(--epa)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    <circle cx="${last[0]}" cy="${last[1]}" r="4" fill="var(--epa)"/>`;
}

function renderSet(){
  const ui=state.settings.ui||{};
  $("#uiBox").innerHTML=`
    <div class="field" style="margin-top:0"><label for="uName">Ton prénom</label><input id="uName" value="${esc(ui.name||"")}" placeholder="Affiché en haut de l'app"></div>
    <div class="field"><label>Couleurs de l'app</label><div class="seg seg3" style="background:var(--paper)">${[["light","Clair"],["dark","Sombre"],["auto","Auto"]].map(([k,l])=>`<button type="button" data-theme-set="${k}" aria-pressed="${(ui.mode||"light")===k}">${l}</button>`).join("")}</div></div>`;
  $("#catEdit").innerHTML=["rev","fix","var","epa","int"].map(g=>{
    const list=CATS.filter(c=>c.g===g); if(!list.length) return "";
    return `<div class="grouplabel">${GROUPS[g].n}</div>`+list.map(c=>`<button class="catrow" data-editcat="${esc(c.id)}"><span class="row"><i class="sw" style="background:${catColor(c)};width:12px;height:12px;border-radius:4px"></i>${esc(c.n)}</span><span class="muted small">Modifier</span></button>`).join("");
  }).join("");
  const bud=state.settings.budgets||{};
  const groups=["fix","var","epa"].filter(g=>CATS.some(c=>c.g===g));
  let html="";
  for(const g of groups){
    html+=`<div class="grouplabel">${GROUPS[g].n}</div>`;
    html+=CATS.filter(c=>c.g===g).map(c=>`<div class="set-item"><label for="b-${c.id}" class="row">${catDot(c.id)}${esc(c.n)}</label><input class="budget-in" id="b-${c.id}" inputmode="decimal" data-bud="${c.id}" value="${bud[c.id]?esc(bud[c.id]):""}" placeholder="0 €" aria-label="Budget ${esc(c.n)}"></div>`).join("");
  }
  $("#budList").innerHTML=html;
  const tot=CATS.filter(c=>c.g==="fix"||c.g==="var").reduce((s,c)=>s+(+bud[c.id]||0),0);
  $("#budTot").textContent=`${eur(tot)} de dépenses / mois`;
  const rules=state.settings.rules||[];
  $("#ruleList").innerHTML = rules.length? rules.map((r,i)=>`<div class="set-item"><span><b>${esc(r.k)}</b> <span class="muted">→ ${esc(CAT[r.c]?.n||r.c)}</span></span><button class="btn sm quiet" data-delrule="${i}">Retirer</button></div>`).join("")
    : `<div class="small muted">Aucune règle perso pour l'instant. Quand tu corriges la catégorie d'une opération, l'app te propose de s'en souvenir.</div>`;
  renderPayslips(); renderBank();
  $("#storeInfo").textContent = "Tes données sont chiffrées et enregistrées sur ce téléphone. Fais une sauvegarde de temps en temps (elle reste chiffrée avec ton code PIN) et range-la par exemple dans iCloud Drive.";
  const ak=document.getElementById("avKey"); if(ak && document.activeElement!==ak) ak.value=avKey();
}

function countCatUse(id){ let n=0; for(const m of Object.keys(state.months)) for(const t of state.months[m]) if(t.c===id) n++; return n; }
function editCat(c){
  const isNew=!c; const ca=c?{...c}:{id:"c"+uid(),n:"",g:"var",col:""};
  let g=ca.g, col=ca.col||"";
  const used=isNew?0:countCatUse(ca.id);
  const segG=()=>[["rev","Revenus"],["fix","Charges fixes"],["var","Courantes"],["epa","Épargne"]].map(([k,n])=>`<button type="button" data-g="${k}" aria-pressed="${g===k}">${n}</button>`).join("");
  const sw=()=>[`<button type="button" class="swatch" data-col="" aria-label="Couleur du groupe" aria-pressed="${!col}" style="background:${GROUPS[g].col}"></button>`].concat(CAT_COLORS.map(x=>`<button type="button" class="swatch" data-col="${x}" aria-label="Couleur ${x}" aria-pressed="${col===x}" style="background:${x}"></button>`)).join("");
  openSheet(`<div class="row between"><h2>${isNew?"Nouvelle catégorie":"Catégorie"}</h2>${isNew?"":`<button class="btn sm danger" id="delCat">Supprimer</button>`}</div>
    <div class="field"><label for="cN">Nom</label><input id="cN" value="${esc(ca.n)}" placeholder="ex. Neo Tolosia, Animaux, Coiffeur…"></div>
    <div class="field"><label>Type</label><div class="seg seg4" id="cG">${segG()}</div></div>
    <div class="field"><label>Couleur</label><div class="swatches" id="cC">${sw()}</div></div>
    <p class="small muted hidden" id="delWarn" style="margin:12px 2px 0"></p>
    <div class="field"><button class="btn block" id="saveCat">Enregistrer</button></div>`,()=>{
    if(isNew) setTimeout(()=>$("#cN").focus(),80);
    $("#cG").addEventListener("click",e=>{ const b=e.target.closest("[data-g]"); if(!b) return; g=b.dataset.g; $("#cG").innerHTML=segG(); $("#cC").innerHTML=sw(); });
    $("#cC").addEventListener("click",e=>{ const b=e.target.closest("[data-col]"); if(!b) return; col=b.dataset.col; $("#cC").innerHTML=sw(); });
    if(!isNew) $("#delCat").onclick=()=>{
      const w=$("#delWarn");
      if(w.classList.contains("hidden") && used){ w.textContent=`${used} opération${used>1?"s":""} de cette catégorie repasseront en « À classer ». Touche encore Supprimer pour confirmer.`; w.classList.remove("hidden"); return; }
      if(state.demo) exitDemoIfNeeded();
      ensureCustomCats(); state.settings.cats=state.settings.cats.filter(x=>x.id!==ca.id);
      delete state.settings.budgets[ca.id];
      state.settings.rules=(state.settings.rules||[]).filter(r=>r.c!==ca.id);
      for(const m of Object.keys(state.months)){ let ch=false; for(const t of state.months[m]) if(t.c===ca.id){ t.c=null; ch=true; } if(ch) saveMonth(m); }
      saveSettings(); closeSheet(); render(); toast("Catégorie supprimée");
    };
    $("#saveCat").onclick=()=>{
      const n=$("#cN").value.trim(); if(!n){ $("#cN").focus(); toast("Donne un nom à la catégorie"); return; }
      if(state.demo) exitDemoIfNeeded();
      ensureCustomCats();
      const nv={id:ca.id,n,g}; if(col) nv.col=col;
      const list=state.settings.cats; const i=list.findIndex(x=>x.id===nv.id); if(i>=0) list[i]=nv; else list.push(nv);
      saveSettings(); closeSheet(); render();
    };
  });
}

/* ---------- Feuilles (ajout / édition) ---------- */
function closeSheet(){ $("#sheetRoot").innerHTML=""; }
function openSheet(html, onMount){
  $("#sheetRoot").innerHTML=`<div class="scrim" id="scrim"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
  $("#scrim").addEventListener("click",e=>{ if(e.target.id==="scrim") closeSheet(); });
  onMount && onMount($("#sheetRoot .sheet"));
}
function catPicker(sel, sign){
  const order = sign>0 ? ["rev","epa","int","var","fix"] : ["var","fix","epa","int","rev"];
  return order.map(g=>`<div class="grouplabel">${GROUPS[g].n}</div><div class="catgrid">${CATS.filter(c=>c.g===g).map(c=>`<button type="button" data-pick="${c.id}" aria-pressed="${sel===c.id}">${catDot(c.id)}${esc(c.n)}</button>`).join("")}</div>`).join("");
}
function exitDemoIfNeeded(){
  if(!state.demo) return;
  state.demo=false; const s=defaultSettings(); s.started=true; state.settings=s; state.months={};
  saveSettings();
}
function editTx(t, m){
  const isNew=!t;
  const tx = t? {...t} : {id:uid(), d: state.cur===todayISO().slice(0,7)?todayISO():state.cur+"-01", l:"", a:0, c:null, s:"man"};
  let sign = tx.a>0?1:-1; let cat=tx.c;
  const oldKey = merchantKey(tx.l); const oldCat=tx.c;
  openSheet(`
    <div class="row between"><h2>${isNew?"Nouvelle opération":"Opération"}</h2>${isNew?"":`<button class="btn sm danger" id="delTx">Supprimer</button>`}</div>
    <div class="field"><div class="seg"><button type="button" id="sgD" aria-pressed="${sign<0}">Dépense</button><button type="button" id="sgR" aria-pressed="${sign>0}">Rentrée</button></div></div>
    <div class="field"><label for="fA">Montant (€)</label><input id="fA" class="amount-in" inputmode="decimal" placeholder="0,00" value="${tx.a?String(Math.abs(tx.a)).replace(".",","):""}"></div>
    <div class="field"><label for="fL">Libellé</label><input id="fL" placeholder="ex. Leclerc, plein d'essence…" value="${esc(isNew?"":cleanLabel(tx.l))}"></div>
    <div class="field"><label for="fD">Date</label><input id="fD" type="date" value="${tx.d}"></div>
    <div class="field"><label>Catégorie</label><div id="pick">${catPicker(cat,sign)}</div></div>
    <div class="field hidden" id="toRow"><label for="fTo">Livret concerné</label><select id="fTo"><option value="">Aucun ou à préciser</option>${savAccs().map(a=>`<option value="${esc(a.id)}" ${a.id===tx.to?"selected":""}>${esc(a.n)}</option>`).join("")}</select></div>
    <label class="check hidden" id="learnRow"><input type="checkbox" id="learn" checked><span>Toujours classer <b id="learnKey"></b> dans <b id="learnCat"></b></span></label>
    <div class="field"><button class="btn block" id="saveTx">${isNew?"Ajouter":"Enregistrer"}</button></div>
  `, sh=>{
    const fA=$("#fA"); if(isNew) setTimeout(()=>fA.focus(),80);
    const setSign=s=>{ sign=s; $("#sgD").setAttribute("aria-pressed",s<0); $("#sgR").setAttribute("aria-pressed",s>0); $("#pick").innerHTML=catPicker(cat,sign); };
    $("#sgD").onclick=()=>setSign(-1); $("#sgR").onclick=()=>setSign(1);
    const updLearn=()=>{
      $("#toRow").classList.toggle("hidden",!(cat&&CAT[cat]&&CAT[cat].g==="epa"));
      const key=merchantKey(isNew?$("#fL").value:tx.l);
      const show = !!cat && !!key && cat!==oldCat && CAT[cat].g!=="int";
      $("#learnRow").classList.toggle("hidden",!show);
      if(show){ $("#learnKey").textContent="« "+key+" »"; $("#learnCat").textContent=CAT[cat].n; }
    };
    $("#pick").addEventListener("click",e=>{ const b=e.target.closest("[data-pick]"); if(!b) return; cat=b.dataset.pick; $("#pick").querySelectorAll("[data-pick]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.pick===cat)); updLearn(); });
    $("#fL").addEventListener("input",()=>{ if(isNew && !cat){ const c=classify($("#fL").value, sign); if(c){ cat=c; $("#pick").innerHTML=catPicker(cat,sign);} } updLearn(); });
    if(!isNew) $("#delTx").onclick=()=>{
      const arr=state.months[m]||[]; bqForget(tx); state.months[m]=arr.filter(x=>x.id!==tx.id); saveMonth(m); closeSheet(); render(); toast("Opération supprimée");
    };
    $("#saveTx").onclick=()=>{
      const v=parseFloat(String(fA.value).replace(/\s/g,"").replace(",","."));
      if(!v || isNaN(v)){ fA.focus(); toast("Indique un montant"); return; }
      const lab=$("#fL").value.trim();
      const d=$("#fD").value||tx.d;
      if(state.demo){ exitDemoIfNeeded(); }
      const nt={...tx, a:Math.round(Math.abs(v)*sign*100)/100, d, c:cat};
      if(isNew || lab!==cleanLabel(tx.l)) nt.l = lab || (cat?CAT[cat].n:"Opération");
      if(cat&&CAT[cat].g==="epa"){ nt.to=$("#fTo").value; if(nt.to&&nt.to!==tx.to&&!isNew){ learnTo(tx.l,nt.to); saveSettings(); } } else delete nt.to;
      // retirer de l'ancien mois si la date a changé
      if(!isNew){ const om=m; state.months[om]=(state.months[om]||[]).filter(x=>x.id!==tx.id); if(om!==ym(d)) saveMonth(om); }
      const nm=ym(d); (state.months[nm]=state.months[nm]||[]).push(nt); saveMonth(nm);
      if(isNew){ const twin=findTwin(nt,"csv"); if(twin){ const [ty,tm,td]=twin.d.split("-"); setTimeout(()=>toast(`Attention : une opération de ${eur(Math.abs(twin.a),true)} existe déjà le ${+td}/${tm} (${cleanLabel(twin.l)})`),300); } }
      // apprentissage
      if(!$("#learnRow").classList.contains("hidden") && $("#learn").checked){
        const key=merchantKey(nt.l);
        const rules=state.settings.rules=(state.settings.rules||[]).filter(r=>norm(r.k)!==norm(key));
        rules.unshift({k:key,c:cat}); saveSettings();
        // reclasser les autres opérations à classer du même marchand
        let n=0; for(const mm of Object.keys(state.months)){ let ch=false; for(const x of state.months[mm]){ if(!x.c && norm(x.l).includes(norm(key))){ x.c=cat; n++; ch=true; } } if(ch) saveMonth(mm); }
        if(n) toast(`${n} autre${n>1?"s":""} opération${n>1?"s":""} classée${n>1?"s":""} aussi`);
      }
      state.cur=nm; closeSheet(); render();
    };
    updLearn();
  });
}
/* ---------- Courtiers et portefeuilles ---------- */
const BROKERS=[["bourso","BoursoBank","BB"],["tr","Trade Republic","TR"],["fortuneo","Fortuneo","FO"],["degiro","Degiro","DG"],["saxo","Saxo","SX"],["ibkr","Interactive Brokers","IB"],["bd","Bourse Direct","BD"],["ca","Crédit Agricole","CA"],["linxea","Linxea","LX"],["ramify","Ramify","RA"],["yomoni","Yomoni","YO"],["nalo","Nalo","NA"],["goodvest","Goodvest","GV"],["revolut","Revolut","RV"],["binance","Binance","BN"],["coinbase","Coinbase","CB"],["kraken","Kraken","KR"]];
const BRK=Object.fromEntries(BROKERS.map(b=>[b[0],b]));
function initialsOf(n){ const w=String(n||"").replace(/[^A-Za-zÀ-ÿ0-9 ]/g," ").trim().split(/\s+/).filter(Boolean); return ((w[0]||"?")[0]+((w[1]||w[0]||"")[w[1]?0:1]||"")).toUpperCase(); }
function brokerName(a){ return a.bk&&BRK[a.bk]?BRK[a.bk][1]:(a.bkn||""); }
function brokerTone(key){ let h=0; for(const ch of String(key)) h=(h*31+ch.charCodeAt(0))>>>0; return h%2?"var(--or)":"var(--cristal)"; }
function brokerIcon(a,sm){ const n=brokerName(a); const label=a.bk&&BRK[a.bk]?BRK[a.bk][2]:(n?initialsOf(n):initialsOf(a.n)); const tone=n?brokerTone(a.bk||n):null;
  return `<span class="bk${sm?" sm":""}${tone?"":" none"}" style="${tone?`--bk:${tone}`:""}" aria-hidden="true">${esc(label)}</span>`; }
function accValue(a){ const H=a.h||[]; if(!H.length) return (+a.bal||0)+(a.d0&&!a.bq?movedSince(a.id,a.d0):0); return (+a.cash||0)+H.reduce((s,x)=>s+(+x.q||0)*(+x.px||0),0); }
function perf(a){ let val=0,cost=0; (a.h||[]).forEach(x=>{ val+=(+x.q||0)*(+x.px||0); if(+x.pru) cost+=(+x.q||0)*(+x.pru||0); }); return {val,cost,pv:cost?val-cost:0}; }
const ALLOC_TONES=["var(--or)","var(--cristal)","color-mix(in srgb,var(--or) 55%,var(--noir))","color-mix(in srgb,var(--cristal) 55%,var(--noir))","color-mix(in srgb,var(--or) 30%,var(--noir))","color-mix(in srgb,var(--cristal) 30%,var(--noir))"];
function allocBar(a){ const H=(a.h||[]).map(x=>({n:x.n,v:(+x.q||0)*(+x.px||0)})).filter(x=>x.v>0).sort((p,q)=>q.v-p.v); const cash=+a.cash||0; if(cash>0) H.push({n:"Liquidités",v:cash}); const tot=H.reduce((s,x)=>s+x.v,0)||1;
  return `<span class="alloc" title="Répartition">${H.map((x,i)=>`<i style="width:${x.v/tot*100}%;background:${ALLOC_TONES[i%ALLOC_TONES.length]}" title="${esc(x.n)}"></i>`).join("")}</span>`; }
const numIn=v=>{ const x=parseFloat(String(v??"").replace(/\s/g,"").replace(",",".")); return isNaN(x)?0:x; };
const fmtIn=v=>v?String(v).replace(".",","):"";

function editAcc(a, draft){
  const isNew=!a && !draft;
  const acc = draft || (a?JSON.parse(JSON.stringify(a)):{id:uid(),n:"",cap:0,bal:0,h:[]});
  acc.h=acc.h||[];
  const hasH=acc.h.length>0;
  const brokerChips=()=>BROKERS.map(b=>`<button type="button" data-bk="${b[0]}" aria-pressed="${acc.bk===b[0]}"><span class="bk sm" style="--bk:${brokerTone(b[0])}">${b[2]}</span>${esc(b[1])}</button>`).join("")+`<button type="button" data-bk="__other" aria-pressed="${!acc.bk&&!!acc.bkn}"><span class="bk sm none">+</span>Autre</button>`;
  const pf=perf(acc);
  const holdRows = acc.h.map((x,i)=>{ const v=(+x.q||0)*(+x.px||0), c=(+x.q||0)*(+x.pru||0), pv=c?v-c:null;
    return `<button class="hold" data-hold="${i}"><span><b>${esc(x.n)}</b><br><span class="small muted">${x.t?esc(x.t)+", ":""}${String(+x.q||0).replace(".",",")} × ${eur(+x.px||0,true)}</span></span>
      <span><span class="v">${eur(v)}</span>${pv!=null?`<br><span class="p ${pv>=0?"up":"down"}">${pv>=0?"+":""}${eur(pv)} (${pv>=0?"+":""}${(pv/c*100).toFixed(1).replace(".",",")} %)</span>`:""}</span></button>`; }).join("");
  openSheet(`
    <div class="row between"><div class="row">${brokerIcon(acc)}<h2>${isNew?"Nouveau compte":esc(acc.n||"Compte")}</h2></div>${isNew?"":`<button class="btn sm danger" id="delAcc">Retirer</button>`}</div>
    ${hasH?`<div class="field"><label>Valeur totale</label><div class="amount-in" style="border:1px solid var(--line);border-radius:12px;background:var(--paper)">${eur(accValue(acc))}</div></div>
      <div class="field"><label for="aCash">Liquidités sur le compte (€)</label><input id="aCash" inputmode="decimal" value="${fmtIn(acc.cash)}" placeholder="0"></div>`
    :`<div class="field"><label for="aB">Solde actuel (€)</label><input id="aB" class="amount-in" inputmode="decimal" value="${fmtIn(Math.round(accValue(acc)*100)/100)}" placeholder="0">${acc.d0&&!acc.bq?`<span class="small muted">Suivi avec tes virements depuis le ${acc.d0.split("-").reverse().join("/")}. Corrige-le si besoin, avec les intérêts par exemple.</span>`:""}</div>`}
    ${(allMoves()[acc.id]||[]).length?`<div class="field"><label>Derniers virements</label><div class="card" style="padding:4px 14px;background:var(--paper)">${allMoves()[acc.id].slice().sort((p,q)=>q.d.localeCompare(p.d)).slice(0,6).map(x=>`<div class="set-item"><span>${x.d.split("-").reverse().join("/")}</span><b>${sgn(x.a,true)}</b></div>`).join("")}</div></div>`:""}
    <div class="field"><label for="aN">Nom</label><input id="aN" value="${esc(acc.n)}" placeholder="ex. PEA, CTO, Livret jeune…"></div>
    <div class="field"><label>Banque ou courtier</label><div class="brokers" id="bkList">${brokerChips()}</div>
      <input id="bkOther" class="${!acc.bk&&acc.bkn?"":"hidden"}" value="${esc(acc.bkn||"")}" placeholder="Nom de ta banque ou de ton courtier" style="margin-top:8px"></div>
    <div class="field"><label for="aC">Plafond (€, laisse vide si aucun)</label><input id="aC" inputmode="decimal" value="${acc.cap||""}"></div>
    <div class="field"><div class="row between"><label>Ce que contient le compte</label><button type="button" class="linkbtn" id="addHold">Ajouter une ligne</button></div>
      <div class="card" style="padding:4px 14px">${hasH?holdRows+`<div class="total-line"><span class="small muted">Plus-value latente</span><b class="${pf.pv>=0?"up":"down"}">${pf.cost?`${pf.pv>=0?"+":""}${eur(pf.pv)}`:"–"}</b></div>${allocBar(acc)}<div style="height:8px"></div>`
        :`<p class="small muted" style="margin:10px 0">Pour un PEA, un compte-titres, une assurance vie ou des cryptos : ajoute tes actions, ETF ou fonds. La valeur du compte se calcule toute seule à partir des quantités et des cours.</p>`}</div></div>
    <div class="field"><button class="btn block" id="saveAcc">Enregistrer</button></div>`, ()=>{
    const collect=()=>{ acc.n=$("#aN").value.trim(); acc.cap=numIn($("#aC").value); if($("#aB")){ const nv=numIn($("#aB").value); if(Math.abs(nv-accValue(acc))>0.004||!acc.d0){ acc.bal=nv; if(!isCurrentAcc(acc)) acc.d0=todayISO(); } } if($("#aCash")) acc.cash=numIn($("#aCash").value); if(!acc.bk) acc.bkn=$("#bkOther").value.trim(); };
    if(isNew) setTimeout(()=>$("#aN").focus(),80);
    $("#bkList").addEventListener("click",e=>{ const b=e.target.closest("[data-bk]"); if(!b) return; const k=b.dataset.bk;
      if(k==="__other"){ acc.bk=""; $("#bkOther").classList.remove("hidden"); $("#bkOther").focus(); }
      else { acc.bk = acc.bk===k ? "" : k; acc.bkn=""; $("#bkOther").classList.add("hidden"); }
      $("#bkList").innerHTML=brokerChips(); });
    $("#addHold").onclick=()=>{ collect(); editHolding(acc,-1,isNew); };
    document.querySelectorAll("[data-hold]").forEach(b=>b.onclick=()=>{ collect(); editHolding(acc,+b.dataset.hold,isNew); });
    if(!isNew) $("#delAcc").onclick=()=>{ if(state.demo) exitDemoIfNeeded(); state.settings.accounts=state.settings.accounts.filter(x=>x.id!==acc.id); snap(); saveSettings(); closeSheet(); render(); };
    $("#saveAcc").onclick=()=>{
      collect();
      if(!acc.n){ $("#aN").focus(); toast("Donne un nom au compte"); return; }
      if(state.demo) exitDemoIfNeeded();
      const list=state.settings.accounts; const i=list.findIndex(x=>x.id===acc.id); if(i>=0) list[i]=acc; else list.push(acc);
      snap(); saveSettings(); closeSheet(); render();
    };
  });
}
function editHolding(acc, idx, accIsNew){
  const x = idx>=0 ? {...acc.h[idx]} : {id:uid(),n:"",t:"",q:0,pru:0,px:0};
  const back=()=>editAcc(null, acc);
  openSheet(`<div class="row between"><h2>${idx>=0?"Modifier la ligne":"Nouvelle ligne"}</h2>${idx>=0?`<button class="btn sm danger" id="delHold">Retirer</button>`:""}</div>
    <p class="small muted" style="margin:6px 0 0">Dans ${esc(acc.n||"ce compte")}</p>
    <div class="field"><label for="hN">Nom</label><input id="hN" value="${esc(x.n)}" placeholder="ex. ETF MSCI World, Air Liquide, Bitcoin"></div>
    <div class="field"><label for="hT">Code ou ISIN (facultatif)</label><input id="hT" value="${esc(x.t||"")}" placeholder="ex. FR001400U5Q4"></div>
    <div class="field"><label for="hS">Symbole pour le cours automatique</label>
      <div class="row"><input id="hS" style="flex:1" value="${esc(x.sym||"")}" placeholder="ex. DCAM.PAR, PNAS.PAR, BTC" autocapitalize="characters"><button type="button" class="btn sm quiet" id="hFind">Trouver</button></div>
      <span class="small muted" id="hSHint">Actions et ETF de Paris : code suivi de .PAR. Cryptos : BTC, ETH… Laisse vide pour saisir le cours à la main.</span></div>
    <div class="field"><label for="hQ">Quantité</label><input id="hQ" inputmode="decimal" value="${fmtIn(x.q)}" placeholder="0"></div>
    <div class="field"><label for="hP">Prix de revient unitaire (€)</label><input id="hP" inputmode="decimal" value="${fmtIn(x.pru)}" placeholder="ce que tu as payé par part"></div>
    <div class="field"><label for="hX">Cours actuel (€)</label><input id="hX" inputmode="decimal" value="${fmtIn(x.px)}" placeholder="le prix d'une part aujourd'hui"></div>
    <div class="field"><label for="hG">Part visée dans ce compte (%, facultatif)</label><input id="hG" inputmode="decimal" value="${fmtIn(x.tgt)}" placeholder="ex. 60 pour un cœur MSCI World à 60 %"></div>
    <p class="small muted" id="hCalc" style="margin:12px 2px 0"></p>
    <div class="field"><button class="btn block" id="saveHold">Valider</button><button class="btn quiet block" id="backHold" style="margin-top:8px">Retour au compte</button></div>`,()=>{
    const calc=()=>{ const q=numIn($("#hQ").value),p=numIn($("#hP").value),c=numIn($("#hX").value); const v=q*c, k=q*p;
      $("#hCalc").innerHTML = q&&c ? `Valeur ${eur(v,true)}${k?`, plus-value <span class="${v-k>=0?"up":"down"}">${v-k>=0?"+":""}${eur(v-k,true)}</span>`:""}` : "Le cours n'est pas mis à jour tout seul : change-le quand tu veux faire le point."; };
    ["hQ","hP","hX"].forEach(id=>$("#"+id).addEventListener("input",calc)); calc();
    $("#hT").addEventListener("change",()=>{ const k=$("#hT").value.trim().toUpperCase(); if(!$("#hS").value && ISIN_SYM[k]) $("#hS").value=ISIN_SYM[k]; });
    $("#hFind").onclick=()=>findSymbol($("#hN").value.trim()||$("#hT").value.trim());
    if(idx<0) setTimeout(()=>$("#hN").focus(),80);
    $("#backHold").onclick=back;
    if(idx>=0) $("#delHold").onclick=()=>{ acc.h.splice(idx,1); back(); };
    $("#saveHold").onclick=()=>{ const n=$("#hN").value.trim(); if(!n){ $("#hN").focus(); toast("Donne un nom à la ligne"); return; }
      const wasEmpty=!acc.h.length;
      const sym=$("#hS").value.trim().toUpperCase();
      const nv={...x,n,t:$("#hT").value.trim(),sym,q:numIn($("#hQ").value),pru:numIn($("#hP").value),px:numIn($("#hX").value),tgt:numIn($("#hG").value)||null};
      if(nv.px!==x.px){ nv.pxAt=todayISO(); nv.pxSrc="manuel"; }
      if(idx>=0) acc.h[idx]=nv; else acc.h.push(nv);
      if(wasEmpty && acc.cash==null) acc.cash=0;
      back(); };
  });
}
function _oldEditAcc(a){
  const isNew=!a; const acc=a?{...a}:{id:uid(),n:"",cap:0,bal:0};
  openSheet(`
    <div class="row between"><h2>${isNew?"Nouveau compte":esc(acc.n)}</h2>${isNew?"":`<button class="btn sm danger" id="delAcc">Retirer</button>`}</div>
    <div class="field"><label for="aB">Solde actuel (€)</label><input id="aB" class="amount-in" inputmode="decimal" value="${acc.bal?String(acc.bal).replace(".",","):""}" placeholder="0"></div>
    <div class="field"><label for="aN">Nom</label><input id="aN" value="${esc(acc.n)}" placeholder="ex. Livret jeune, CTO…"></div>
    <div class="field"><label for="aC">Plafond (€, laisse vide si aucun)</label><input id="aC" inputmode="decimal" value="${acc.cap||""}"></div>
    <div class="field"><button class="btn block" id="saveAcc">Enregistrer</button></div>`, ()=>{
    setTimeout(()=>$("#aB").focus(),80);
    if(!isNew) $("#delAcc").onclick=()=>{ if(state.demo) exitDemoIfNeeded(); state.settings.accounts=state.settings.accounts.filter(x=>x.id!==acc.id); snap(); saveSettings(); closeSheet(); render(); };
    $("#saveAcc").onclick=()=>{
      const num=s=>{const v=parseFloat(String(s).replace(/\s/g,"").replace(",","."));return isNaN(v)?0:v;};
      const n=$("#aN").value.trim(); if(!n){ $("#aN").focus(); toast("Donne un nom au compte"); return; }
      if(state.demo) exitDemoIfNeeded();
      const nv={...acc,n,bal:num($("#aB").value),cap:num($("#aC").value)};
      const list=state.settings.accounts; const i=list.findIndex(x=>x.id===nv.id); if(i>=0) list[i]=nv; else list.push(nv);
      snap(); saveSettings(); closeSheet(); render();
    };
  });
}
function snap(){ const tot=(state.settings.accounts||[]).reduce((s,a)=>s+accValue(a),0); state.settings.snaps=state.settings.snaps||{}; state.settings.snaps[todayISO().slice(0,7)]=Math.round(tot*100)/100; }

/* ---------- Cours automatiques (connecteur Alpha Vantage) ----------
   Clé gratuite : 1 requête par seconde, 25 par jour. On espace les appels et on compte. */
const AV="Alpha Vantage MCP Server";
const CRYPTOS=new Set(["BTC","ETH","SOL","XRP","ADA","DOGE","BNB","DOT","AVAX","LINK","LTC","MATIC","ATOM","TRX","XLM","USDC","USDT"]);
const ISIN_SYM={"FR001400U5Q4":"DCAM.PAR","FR001400ZGR7":"PNAS.PAR"};
let mcpNs=null;
/* Hors Claude : appel direct à l'API Alpha Vantage avec la clé de l'utilisateur (gardée chiffrée). */
function avKey(){ return (state.settings&&state.settings.avKey)||""; }
function syncAv(){ mcpNs = avKey() ? { callTool: async (server,tool,input)=>{
    const q=new URLSearchParams({function:tool, apikey:avKey()}); Object.entries(input||{}).forEach(([k,v])=>q.set(k,v));
    let r; try{ r=await fetch("https://www.alphavantage.co/query?"+q.toString(),{cache:"no-store",referrerPolicy:"no-referrer"}); }catch(e){ throw {code:"server_unavailable"}; }
    if(!r.ok) throw {code:"server_unavailable"};
    const j=await r.json(); return {payload:j}; } } : null; }
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function avQuota(){ const k="av-"+todayISO(); let n=0; try{ n=+localStorage.getItem(k)||0; }catch(e){} return {k,n}; }
function avCount(){ const q=avQuota(); try{ localStorage.setItem(q.k,String(q.n+1)); }catch(e){} }
function avErr(p){ return p && typeof p==="object" && (p.error || p.Note || p.Information || p["Error Message"]) ? (p.error&&p.error.message)||p.Note||p.Information||p["Error Message"] : null; }
async function avCall(tool,input){
  avCount();
  const r=await mcpNs.callTool(AV,tool,{...input,datatype:"json"},{cache:{staleTime:20*60*1000,gcTime:12*3600*1000}});
  let p=r.payload; if(typeof p==="string"){ try{ p=JSON.parse(p); }catch(e){} }
  const e=avErr(p); if(e) throw {code:/per day|daily/i.test(e)?"quota":/1 request per second|sparingly|per second/i.test(e)?"burst":/apikey|api key/i.test(e)?"badkey":/Invalid API call/i.test(e)?"notfound":"av", message:e};
  return p;
}
async function fetchQuote(sym){
  if(CRYPTOS.has(sym)){
    const p=await avCall("CURRENCY_EXCHANGE_RATE",{from_currency:sym,to_currency:"EUR"});
    const q=p&&p["Realtime Currency Exchange Rate"]; if(!q) throw {code:"notfound"};
    return {px:+q["5. Exchange Rate"], at:String(q["6. Last Refreshed"]||"").slice(0,16), chg:null, live:true};
  }
  const p=await avCall("GLOBAL_QUOTE",{symbol:sym});
  const q=p&&p["Global Quote"]; if(!q||!q["05. price"]) throw {code:"notfound"};
  return {px:+q["05. price"], at:q["07. latest trading day"]||"", chg:parseFloat(q["10. change percent"])||0, live:false};
}
function trackedHoldings(){ const out=[]; (state.settings.accounts||[]).forEach(a=>(a.h||[]).forEach(h=>{ if(h.sym) out.push({a,h}); })); return out; }
let mktBusy=false;
async function refreshQuotes(auto){
  if(mktBusy) return; if(!mcpNs){ if(!auto) toast("Ajoute ta clé Alpha Vantage dans Réglages"); return; }
  const list=trackedHoldings(); const syms=[...new Set(list.map(x=>x.h.sym))];
  if(!syms.length){ if(!auto) toast("Ajoute un symbole à tes lignes pour suivre leur cours"); return; }
  const q=avQuota(); const room=Math.max(0,25-q.n);
  if(!room){ if(!auto) toast("Limite gratuite de 25 requêtes atteinte aujourd'hui"); return; }
  mktBusy=true; const btn=$("#mktRefresh"); if(btn) btn.textContent="Actualisation…";
  const res={}; let errMsg="";
  for(const [i,sym] of syms.slice(0,room).entries()){
    if(i) await sleep(1300);
    try{ res[sym]=await fetchQuote(sym); }
    catch(e){
      const c=e&&e.code;
      if(c==="quota"){ errMsg="Limite gratuite de 25 requêtes atteinte aujourd'hui."; try{ localStorage.setItem(avQuota().k,"25"); }catch(_){} break; }
      if(c==="burst"){ await sleep(2000); try{ res[sym]=await fetchQuote(sym); continue; }catch(_){ } }
      if(c==="server_unavailable"){ errMsg="Pas de connexion à Alpha Vantage. Réessaie quand tu as du réseau."; break; }
      if(c==="badkey"){ errMsg="Ta clé Alpha Vantage est refusée. Vérifie-la dans Réglages."; break; }
      if(c==="server_not_connected"||c==="needs_reauth"){ errMsg="Reconnecte Alpha Vantage dans claude.ai, Paramètres, Connecteurs."; break; }
      if(c==="not_in_manifest"||c==="not_granted"||c==="approval_required"){ errMsg="L'app n'a pas encore l'autorisation d'utiliser Alpha Vantage. Touche « Actualiser les cours » pour l'autoriser."; break; }
      res[sym]={err: c==="notfound"?"Symbole introuvable":"Cours indisponible"};
    }
  }
  if(state.demo && Object.values(res).some(r=>r.px)){ /* en démo on met à jour sans enregistrer */ }
  let n=0;
  list.forEach(({h})=>{ const r=res[h.sym]; if(!r) return; if(r.err){ h.pxErr=r.err; return; } h.px=r.px; h.pxAt=r.at; h.chg=r.chg; h.pxSrc=r.live?"live":"clôture"; delete h.pxErr; n++; });
  if(n){ state.settings.mkt={at:new Date().toISOString(),ok:true}; snap(); saveSettings(); }
  mktBusy=false; if(btn) btn.textContent="Actualiser les cours";
  render(); if(!auto) toast(errMsg || (n?`${n} cours mis à jour`:"Aucun cours n'a pu être mis à jour"));
}
async function findSymbol(term){
  const hint=$("#hSHint");
  if(!mcpNs){ hint.textContent="Ajoute ta clé Alpha Vantage dans Réglages pour la recherche automatique."; return; }
  if(!term){ hint.textContent="Écris d'abord le nom ou l'ISIN de la ligne."; return; }
  const k=term.trim().toUpperCase(); if(ISIN_SYM[k]){ $("#hS").value=ISIN_SYM[k]; hint.textContent="Symbole trouvé."; return; }
  if(CRYPTOS.has(k)){ $("#hS").value=k; hint.textContent="Crypto reconnue, cours en temps réel."; return; }
  hint.textContent="Recherche…";
  try{
    const p=await avCall("SYMBOL_SEARCH",{keywords:term});
    const m=(p&&p.bestMatches||[]).slice(0,6);
    if(!m.length){ hint.textContent="Aucun résultat. Essaie le code de cotation (ex. AI.PAR pour Air Liquide) ou saisis le cours à la main."; return; }
    const fr=m.find(x=>/\.PAR$/.test(x["1. symbol"]))||m.find(x=>x["8. currency"]==="EUR")||m[0];
    hint.innerHTML=`Résultats : ${m.map(x=>`<button type="button" class="linkbtn" data-sym="${esc(x["1. symbol"])}">${esc(x["1. symbol"])}</button> <span class="muted">${esc((x["2. name"]||"").slice(0,30))}, ${esc(x["8. currency"]||"")}</span>`).join("<br>")}`;
    $("#hS").value=fr["1. symbol"];
    hint.querySelectorAll("[data-sym]").forEach(b=>b.onclick=()=>{ $("#hS").value=b.dataset.sym; });
  }catch(e){ hint.textContent = e&&e.code==="quota" ? "Limite gratuite de 25 requêtes atteinte aujourd'hui." : "Recherche indisponible pour l'instant."; }
}
function renderMarkets(){
  const el=document.getElementById("mktList"); if(!el) return;
  const list=trackedHoldings();
  const sec=document.getElementById("mktSection");
  if(!list.length){ el.innerHTML=`<div class="small muted">${mcpNs?"Ajoute un symbole à une ligne de ton PEA ou de tes cryptos (DCAM.PAR, PNAS.PAR, BTC…) et ses cours se mettront à jour ici.":"Pour les cours automatiques, colle ta clé Alpha Vantage gratuite dans Réglages, Sécurité et cours de bourse."}</div>`; $("#mktRefresh").classList.toggle("hidden",!mcpNs); return; }
  $("#mktRefresh").classList.toggle("hidden",!mcpNs);
  const seen=new Set();
  const rows=list.filter(({h})=>!seen.has(h.sym)&&seen.add(h.sym)).map(({a,h})=>{
    const ch=h.chg; const at=h.pxAt?(h.pxSrc==="live"?`en direct, ${h.pxAt.slice(11,16)}`:h.pxSrc==="manuel"?`saisi le ${h.pxAt.split("-").reverse().slice(0,2).join("/")}`:`clôture du ${String(h.pxAt).split("-").reverse().slice(0,2).join("/")}`):"jamais mis à jour";
    return `<div class="mkt"><span><b>${esc(h.n)}</b><br><span class="small muted">${esc(h.sym)}, ${esc(at)}${h.pxErr?`, <span class="down">${esc(h.pxErr)}</span>`:""}</span></span>
      <span><span class="px">${h.px?eur(h.px,true):"–"}</span>${ch!=null&&h.pxSrc!=="manuel"?`<br><span class="ch ${ch>=0?"up":"down"}">${ch>=0?"+":""}${ch.toFixed(2).replace(".",",")} %</span>`:""}</span></div>`; }).join("");
  const q=avQuota();
  el.innerHTML = rows + `<div class="mkt-foot">Cours Alpha Vantage : clôture de la veille pour la Bourse de Paris, temps réel pour les cryptos. ${q.n} requête${q.n>1?"s":""} sur 25 utilisée${q.n>1?"s":""} aujourd'hui.</div>`;
}

/* ---------- Actus finance : titres publics rassemblés par GitHub (actus.py), aucune donnée personnelle envoyée ---------- */
const ACTU_URL="https://raw.githubusercontent.com/pixmaxime7-hub/budget-perso/actus/actus.json", ACTU_KEY="budget-perso-actus";
const Actu={
  d:null, at:0, busy:false, f:"p", ko:false,
  F:[["p","Pour toi"],["bourse","Bourse"],["argent","Argent"],["eco","Économie"]],
  clean(o){ if(!o||!Array.isArray(o.items)||isNaN(new Date(o.maj))) return null;
    const items=o.items.slice(0,120).filter(x=>x&&typeof x.t==="string"&&/^https:\/\/[^\s"'<>]+$/.test(x.u)&&!isNaN(new Date(x.d))).map(x=>({t:x.t.slice(0,200),u:x.u,s:String(x.s||"").slice(0,40),r:String(x.r||"eco"),d:x.d,p:x.p?1:0}));
    return items.length?{maj:o.maj,items}:null; },
  ago(iso){ const m=Math.max(0,Math.round((Date.now()-new Date(iso))/60000)); return m<2?"à l'instant":m<60?`il y a ${m} min`:m<1440?`il y a ${Math.floor(m/60)} h`:m<2880?"hier":`il y a ${Math.floor(m/1440)} jours`; },
  row(x){ return `<a class="news" href="${esc(x.u)}" target="_blank" rel="noopener noreferrer"><b>${esc(x.t)}</b><span>${esc(x.s)}, ${esc(this.ago(x.d))}</span></a>`; },
  pick(f){ return this.d.items.filter(x=>f==="p"?x.p:x.r===f); },
  maj(){ return `Mis à jour ${this.ago(this.d.maj)}${this.ko?", pas de réseau":""}.`; },
  async load(force){
    if(!this.d){ try{ this.d=this.clean(JSON.parse(localStorage.getItem(ACTU_KEY)||"null")); }catch(e){} this.render(); }
    if(this.busy||(!force&&Date.now()-this.at<5*60000)) return; this.busy=true;
    const ctl=new AbortController(), to=setTimeout(()=>ctl.abort(),12000);
    try{ const res=await fetch(ACTU_URL+"?t="+Math.floor(Date.now()/60000),{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:ctl.signal}); if(!res.ok) throw 0;
      const d=this.clean(await res.json()); if(!d) throw 0; this.d=d; this.at=Date.now(); this.ko=false; try{ localStorage.setItem(ACTU_KEY,JSON.stringify(d)); }catch(e){} }
    catch(e){ this.ko=true; }
    finally{ clearTimeout(to); this.busy=false; this.render(); } },
  render(){ const sec=$("#actuSec"); if(!sec) return; sec.classList.toggle("hidden",!this.d); if(!this.d) return;
    let L=this.pick("p").slice(0,3); if(L.length<3) L=L.concat(this.d.items.filter(x=>!L.includes(x)).slice(0,3-L.length));
    $("#actuList").innerHTML=L.map(x=>this.row(x)).join("");
    if($("#actuFull")) this.full(); },
  full(){ const L=this.pick(this.f); $("#actuTabs").innerHTML=this.F.map(([k,n])=>`<button type="button" class="fbtn" data-af="${k}" aria-pressed="${k===this.f}">${n}</button>`).join("");
    $("#actuFull").innerHTML=L.length?L.map(x=>this.row(x)).join(""):`<p class="small muted">Rien de récent dans cette rubrique.</p>`; $("#actuMaj").textContent=this.maj(); },
  open(){ openSheet(`<h2>Actus finance</h2><div id="actuTabs" style="display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 16px"></div><div id="actuFull"></div>
      <div class="row" style="gap:10px;justify-content:space-between;margin-top:16px"><span class="small muted" id="actuMaj"></span><button class="btn sm quiet" id="actuRe" type="button">Actualiser</button></div>`,()=>{
      this.full(); $("#actuTabs").onclick=e=>{ const b=e.target.closest("[data-af]"); if(b){ this.f=b.dataset.af; this.full(); } };
      $("#actuRe").onclick=async()=>{ const b=$("#actuRe"); b.disabled=true; b.textContent="Actualisation…"; await this.load(true); if(b.isConnected){ b.disabled=false; b.textContent="Actualiser"; } }; }); this.load(); }
};
document.addEventListener("visibilitychange",()=>{ if(!document.hidden && Sec.key) Actu.load(); });

/* ---------- Actu éco (connecteur Exa) ---------- */
const EXA="Exa";
function parseExa(txt){
  if(typeof txt!=="string") return [];
  return txt.split(/\n---\n/).map(b=>{
    const g=k=>{ const m=b.match(new RegExp("^"+k+":\\s*(.+)$","m")); return m?m[1].trim():""; };
    const t=g("Title").replace(/\s+-\s+(Investir|Boursorama|Capital\.fr|Les Echos|BFM.*|Zonebourse|Le Figaro.*)$/,"");
    const tt=t.replace(/\s+-\s+\d{2}\/\d{2}\/\d{4}\s+à\s+\d{2}:\d{2}$/,""); const u=g("URL"); const pub=g("Published");
    const hl=(b.split(/^Highlights:\s*$/m)[1]||"").replace(/^#.*$/mg,"").replace(/\s+/g," ").trim();
    let src=""; try{ src=new URL(u).hostname.replace(/^www\./,""); }catch(e){}
    return {t:tt.slice(0,180),u,pub,src,hl:hl.slice(0,600)};
  }).filter(x=>x.t&&/^https?:/.test(x.u));
}
let newsBusy=false;
async function refreshNews(auto){
  if(newsBusy) return;
  if(!mcpNs){ if(!auto) toast("L'actu passe par ton connecteur Exa : ouvre l'app depuis Claude"); return; }
  newsBusy=true; const b=$("#newsRefresh"); if(b) b.textContent="Chargement…";
  const d=new Date(); const jour=d.toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"});
  try{
    const r=await mcpNs.callTool(EXA,"web_search_exa",{
      query:"article d'actualité du jour sur la Bourse de Paris, les marchés financiers et l'économie (CAC 40, BCE, inflation, taux) publié par un média économique français",
      objective:`Trouver 5 articles d'actualité économique et boursière publiés le ${jour} par des médias français fiables (Les Echos, Investir, Boursorama, Zonebourse, BFM Bourse, Capital, Le Figaro Économie). Exclure pages d'accueil, forums et contenus sponsorisés.`,
      numResults:5},{cache:{staleTime:3*3600*1000,gcTime:24*3600*1000}});
    const txt = r.content && r.content.find(c=>c.type==="text") ? r.content.filter(c=>c.type==="text").map(c=>c.text).join("\n---\n") : (typeof r.payload==="string"?r.payload:"");
    const items=parseExa(txt).slice(0,5);
    if(!items.length) throw {code:"empty"};
    state.settings.news={at:new Date().toISOString(),ok:true,items:items.map(({t,u,pub,src})=>({t,u,pub,src})),brief:null};
    newsCache=items; saveSettings();
  }catch(e){
    const c=e&&e.code;
    if(!auto) toast(c==="server_not_connected"||c==="needs_reauth"?"Reconnecte Exa dans claude.ai, Paramètres, Connecteurs"
      : c==="not_in_manifest"||c==="approval_required"?"L'app n'a pas l'autorisation d'utiliser Exa. Réessaie et accepte la demande."
      : c==="empty"?"Aucun article trouvé pour aujourd'hui":"Actu indisponible pour l'instant");
  }finally{ newsBusy=false; if(b) b.textContent="Actualiser"; renderNews(); }
}
let newsCache=null;
async function briefNews(){
  const items=newsCache||[]; if(!items.length||!sampleFn) return;
  const el=$("#briefBox"); el.innerHTML=`<span class="spin"></span><span class="small muted">Claude résume l'actu…</span>`;
  try{
    const out=await sampleFn.json(`Voici des extraits d'articles économiques du jour. Écris un brief en français pour un jeune épargnant qui investit dans un PEA (ETF MSCI World, Nasdaq-100, émergents) et suit un peu le Bitcoin.
Réponds uniquement avec un tableau JSON de 3 chaînes, chacune une phrase courte (moins de 25 mots) écrite avec tes propres mots, sans citer les articles mot pour mot, sans conseil d'achat ou de vente.
Exemple : ["Les Bourses européennes hésitent, freinées par la remontée du pétrole.", "...", "..."]

${items.map((x,i)=>`[${i+1}] ${x.t} (${x.src})
${(x.hl||"").slice(0,500)}`).join("\n\n")}`,{modelTier:"quick",cache:{gcTime:6*3600*1000}});
    const lines=(Array.isArray(out)?out:[]).map(String).filter(Boolean).slice(0,3);
    if(!lines.length) throw 0;
    state.settings.news.brief=lines; saveSettings(); renderNews();
  }catch(e){ el.innerHTML=`<span class="small muted">${e&&e.code==="not_granted"?"Résumé refusé : recharge la page pour qu'on te redemande.":"Le résumé n'a pas pu être fait. Réessaie plus tard."}</span>`; }
}
function relTime(iso){ if(!iso) return ""; const d=new Date(iso); if(isNaN(d)) return ""; const today=todayISO(); const ds=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  const hm=d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}); return ds===today?`aujourd'hui, ${hm}`:d.toLocaleDateString("fr-FR",{day:"numeric",month:"short"})+`, ${hm}`; }
function renderNews(){
  const el=document.getElementById("newsList"); if(!el) return;
  const n=state.settings.news; const btn=$("#newsRefresh");
  btn.classList.toggle("hidden",!mcpNs);
  if(!n||!n.items||!n.items.length){ el.innerHTML=`<div class="small muted">${mcpNs?"Les titres économiques du jour (Bourse de Paris, taux, inflation), trouvés par ton connecteur Exa dans les médias français.":"L'actu passe par ton connecteur Exa. Ouvre l'app depuis Claude pour l'utiliser."}</div>`; btn.textContent="Charger l'actu du jour"; return; }
  btn.textContent="Actualiser";
  const brief = n.brief&&n.brief.length ? `<div class="brief"><span class="small muted">En bref</span><ul>${n.brief.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`
    : (sampleFn&&newsCache?`<div class="brief" id="briefBox"><button class="btn sm quiet" id="briefBtn">Résumer en 3 points</button></div>`:"");
  el.innerHTML = brief + n.items.map(x=>`<a class="news" href="${esc(x.u)}" target="_blank" rel="noopener"><b>${esc(x.t)}</b><span>${esc(x.src)}${x.pub?", "+esc(relTime(x.pub)):""}</span></a>`).join("")
    + `<div class="mkt-foot">Articles trouvés par Exa, mis à jour ${esc(relTime(n.at))}. Touche un titre pour lire l'article sur le site du média.</div>`;
  const bb=document.getElementById("briefBtn"); if(bb) bb.onclick=briefNews;
}

/* ---------- Bilan : évolution sur plusieurs mois ---------- */
state.bil={n:6,sel:null,cat:null};
function lastMonths(n){ const out=[]; const [y,m]=todayISO().slice(0,7).split("-").map(Number); for(let k=n-1;k>=0;k--){ const d=new Date(y,m-1-k,1); out.push(d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")); } return out; }
const MON_S=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
function renderBilan(){
  const B=state.bil, months=lastMonths(B.n);
  $("#bilPeriod").innerHTML=[[3,"3 mois"],[6,"6 mois"],[12,"12 mois"]].map(([k,l])=>`<button type="button" data-bn="${k}" aria-pressed="${B.n===k}">${l}</button>`).join("");
  const per=months.map(m=>({m,S:summary(m),by:spendBy(m,"all")}));
  const withData=per.filter(p=>(state.months[p.m]||[]).length);
  const nm=Math.max(1,withData.length);
  const tot=k=>per.reduce((a,p)=>a+p.S[k],0);
  const avgDep=tot("dep")/nm, avgRev=tot("rev")/nm, avgEpa=tot("epa")/nm;
  const heavy=withData.slice().sort((a,b)=>b.S.dep-a.S.dep)[0];
  const taux=tot("rev")?(tot("rev")-tot("dep"))/tot("rev"):null;
  $("#bilKpi").innerHTML=`
    <div class="stat"><div class="k"><i class="sw" style="background:var(--var)"></i>Dépenses / mois</div><div class="v">${eur(avgDep)}</div></div>
    <div class="stat"><div class="k"><i class="sw" style="background:var(--rev)"></i>Revenus / mois</div><div class="v">${eur(avgRev)}</div></div>
    <div class="stat"><div class="k"><i class="sw" style="background:var(--epa)"></i>Mis de côté / mois</div><div class="v">${eur(avgEpa)}</div></div>
    <div class="stat"><div class="k"><i class="sw" style="background:var(--muted)"></i>${taux!=null?"Taux d'épargne":"Mois le plus lourd"}</div><div class="v">${taux!=null?Math.round(taux*100)+" %":heavy?MON_S[+heavy.m.slice(5)-1]:"–"}</div></div>`;
  renderFlowBilan(months);
  // catégories principales de la période
  const totals={}; per.forEach(p=>Object.entries(p.by).forEach(([k,v])=>{ if(v>0) totals[k]=(totals[k]||0)+v; }));
  const ranked=Object.entries(totals).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  const top=ranked.slice(0,5); const hasOther=ranked.length>5;
  const series=top.map((k,i)=>({k,n:k==="__todo"?"À classer":(CAT[k]?CAT[k].n:k),col:k==="__todo"?"var(--muted)":PIE_TONES[i%PIE_TONES.length]}));
  if(hasOther) series.push({k:"__other",n:"Autres",col:"color-mix(in srgb,var(--cristal) 20%,var(--noir))"});
  const val=(p,k)=> k==="__other" ? Object.entries(p.by).filter(([c])=>!top.includes(c)).reduce((a,[,v])=>a+Math.max(0,v),0) : Math.max(0,p.by[k]||0);
  $("#bilLegend").innerHTML=`<button class="fbtn" data-bc="" aria-pressed="${!B.cat}">Toutes</button>`+series.map(sr=>`<button class="fbtn" data-bc="${esc(sr.k)}" aria-pressed="${B.cat===sr.k}"><i class="sw" style="background:${sr.col};margin-right:6px"></i>${esc(sr.n)}</button>`).join("");
  // graphique en barres empilées
  const W=340,H=220,padL=36,padB=22,padT=8, cw=W-padL-4, ch=H-padB-padT;
  const shown=B.cat?series.filter(x=>x.k===B.cat):series;
  const colTot=per.map(p=>shown.reduce((a,sr)=>a+val(p,sr.k),0));
  const budTot=B.cat? (+(state.settings.budgets||{})[B.cat]||0) : CATS.filter(c=>c.g==="fix"||c.g==="var").reduce((a,c)=>a+(+(state.settings.budgets||{})[c.id]||0),0);
  let max=Math.max(1,...colTot, budTot*1.05); const step=Math.pow(10,Math.floor(Math.log10(max)))/2; max=Math.ceil(max/step)*step;
  const y=v=>padT+ch-(v/max)*ch; const bw=cw/per.length*.62, gx=i=>padL+cw/per.length*(i+.5);
  let svg="";
  for(let k=0;k<=4;k++){ const v=max/4*k; svg+=`<line class="grid" x1="${padL}" x2="${W-4}" y1="${y(v)}" y2="${y(v)}"/><text x="${padL-6}" y="${y(v)+3}" text-anchor="end">${v>=1000?(v/1000).toFixed(v%1000?1:0).replace(".",",")+" k":Math.round(v)}</text>`; }
  per.forEach((p,i)=>{ let acc=0; const dim=B.sel!=null&&B.sel!==i;
    shown.forEach(sr=>{ const v=val(p,sr.k); if(v<=0) return; const y0=y(acc), y1=y(acc+v); acc+=v;
      svg+=`<rect class="bar${dim?" dim":""}" data-bi="${i}" x="${gx(i)-bw/2}" y="${y1}" width="${bw}" height="${Math.max(0,y0-y1-.8)}" rx="2" fill="${sr.col}"><title>${esc(sr.n)} : ${eur(v)}</title></rect>`; });
    svg+=`<text x="${gx(i)}" y="${H-6}" text-anchor="middle"${p.m===todayISO().slice(0,7)?' style="fill:var(--or)"':""}>${MON_S[+p.m.slice(5)-1]}</text>`; });
  const avg=colTot.reduce((a,b)=>a+b,0)/nm;
  if(avg>0) svg+=`<line class="avg" x1="${padL}" x2="${W-4}" y1="${y(avg)}" y2="${y(avg)}"/><text x="${W-4}" y="${y(avg)-4}" text-anchor="end" style="fill:var(--cristal)">moy. ${eur(avg)}</text>`;
  if(budTot>0) svg+=`<line class="budget" x1="${padL}" x2="${W-4}" y1="${y(budTot)}" y2="${y(budTot)}"/><text x="${padL+2}" y="${y(budTot)-4}" style="fill:var(--or)">budget ${eurB(budTot)}</text>`;
  $("#bilChart").innerHTML=svg;
  // détail du mois touché
  if(B.sel!=null && per[B.sel]){ const p=per[B.sel]; const parts=shown.map(sr=>[sr.n,val(p,sr.k)]).filter(x=>x[1]>0);
    $("#bilDetail").innerHTML=`<b style="color:var(--ink);text-transform:capitalize">${FR_MONTHS[+p.m.slice(5)-1]} ${p.m.slice(0,4)}</b> : ${eur(colTot[B.sel])}${parts.length?", dont "+parts.slice(0,4).map(x=>`${esc(x[0])} ${eur(x[1])}`).join(", "):""}. <button class="linkbtn" data-bgo="${p.m}">Voir ce mois</button>`; }
  else $("#bilDetail").textContent = withData.length<2 ? "Le bilan se remplit au fil des mois : importe aussi tes mois précédents pour voir l'évolution." : "";
  // tableau par catégorie
  // tendance sur des mois complets : les 3 derniers mois terminés comparés aux 3 précédents
  const m7=lastMonths(7), recent=m7.slice(3,6), before=m7.slice(0,3);
  const rows=ranked.map(k=>{ const vals=per.map(p=>Math.max(0,p.by[k]||0)); const sum=vals.reduce((a,b)=>a+b,0);
    const a1=recent.reduce((a,m)=>a+Math.max(0,spendBy(m,"all")[k]||0),0)/recent.length, a0=before.length?before.reduce((a,m)=>a+Math.max(0,spendBy(m,"all")[k]||0),0)/before.length:0;
    return {k,n:k==="__todo"?"À classer":(CAT[k]?CAT[k].n:k),vals,avg:sum/nm,trend:a0>5?(a1-a0)/a0:null}; });

  $("#bilCats").innerHTML = rows.length ? rows.map(r=>`<button class="bcat" data-bc="${esc(r.k)}"><span><b style="font-weight:600">${catDot(r.k)} ${esc(r.n)}</b><br>${r.trend!=null&&Math.abs(r.trend)>=.05?`<span class="tr ${r.trend>0?"down":"up"}">${r.trend>0?"en hausse":"en baisse"} de ${Math.round(Math.abs(r.trend)*100)} % sur 3 mois</span>`:`<span class="tr muted">${r.trend==null?"pas assez d'historique":"stable"}</span>`}</span>
      <span class="spk">${(()=>{ const mx=Math.max(1,...r.vals); return r.vals.map((v,i)=>`<i class="${i===r.vals.length-1?"last":""}" style="height:${Math.max(1,v/mx*22)}px"></i>`).join(""); })()}</span>
      <span class="amt">${eur(r.avg)}</span></button>`).join("") : `<div class="empty">Aucune dépense sur la période.</div>`;
}

/* ---------- Camembert des dépenses ---------- */
const PIE_TONES=["var(--or)","var(--cristal)","color-mix(in srgb,var(--or) 68%,var(--noir))","color-mix(in srgb,var(--cristal) 62%,var(--noir))","color-mix(in srgb,var(--or) 45%,var(--cristal))","color-mix(in srgb,var(--or) 42%,var(--noir))","color-mix(in srgb,var(--cristal) 38%,var(--noir))","color-mix(in srgb,var(--cristal) 20%,var(--noir))"];
function spendBy(m, mode){
  const by={};
  for(const t of (state.months[m]||[])){
    const c=t.c&&CAT[t.c]; const g=c?c.g:(t.a<0?"var":"rev");
    if(g!=="fix"&&g!=="var") continue;
    if(mode==="var"&&g!=="var") continue; if(mode==="fix"&&g!=="fix") continue;
    const k=c?c.id:"__todo"; by[k]=(by[k]||0)-t.a;
  }
  return by;
}
function prevMonth(m){ const [y,mo]=m.split("-").map(Number); const d=new Date(y,mo-2,1); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"); }
function openPie(mode){
  mode=mode||"all";
  const m=state.cur, by=spendBy(m,mode), prev=spendBy(prevMonth(m),mode);
  let rows=Object.entries(by).filter(([k,v])=>v>0.004).map(([k,v])=>({k,v,n:k==="__todo"?"À classer":(CAT[k]?CAT[k].n:k)})).sort((a,b)=>b.v-a.v);
  if(rows.length>8){ const rest=rows.slice(7); rows=rows.slice(0,7); rows.push({k:"__other",v:rest.reduce((s,x)=>s+x.v,0),n:`Autres (${rest.length})`,ks:rest.map(x=>x.k)}); }
  const tot=rows.reduce((s,x)=>s+x.v,0);
  rows.forEach((r,i)=>r.col=r.k==="__todo"?"var(--muted)":PIE_TONES[i%PIE_TONES.length]);
  const [y,mo]=m.split("-");
  const R0=42, C=2*Math.PI*R0; let acc=0; const gap=rows.length>1?0.6:0;
  const arcs=rows.map((r,i)=>{ const len=r.v/tot*C; const a=`<circle class="seg-arc" data-i="${i}" cx="50" cy="50" r="${R0}" fill="none" stroke="${r.col}" stroke-width="13" stroke-dasharray="${Math.max(0,len-gap)} ${C}" stroke-dashoffset="${-acc}" transform="rotate(-90 50 50)" style="animation-delay:${i*60}ms"><title>${esc(r.n)}</title></circle>`; acc+=len; return a; }).join("");
  const segBtn=(k,l)=>`<button type="button" data-pmode="${k}" aria-pressed="${mode===k}">${l}</button>`;
  const pct=v=>tot?Math.round(v/tot*100):0;
  const delta=r=>{ if(r.k==="__other"||r.k==="__todo") return ""; const p=prev[r.k]||0; if(!p) return ""; const d=r.v-p; if(Math.abs(d)<1) return ""; return `<span class="${d>0?"down":"up"}" style="font-size:12px">${d>0?"+":"−"}${eur(Math.abs(d))} vs ${FR_MONTHS[+prevMonth(m).slice(5)-1].slice(0,4)}.</span>`; };
  openSheet(`<div class="row between"><h2>Où part l'argent</h2><span class="small muted" style="text-transform:capitalize">${FR_MONTHS[+mo-1]} ${y}</span></div>
    <div class="field" style="margin-top:12px"><div class="seg seg3" id="pieMode">${segBtn("all","Tout")}${segBtn("var","Courantes")}${segBtn("fix","Fixes")}</div></div>
    ${tot? `<div class="pie-wrap anim" id="pieWrap"><svg viewBox="0 0 100 100" role="img" aria-label="Répartition des dépenses">${arcs}</svg>
      <div class="pie-center"><div><div class="v" id="pieV">${eur(tot)}</div><div class="k" id="pieK">dépensés ce mois</div></div></div></div>
      <div class="legend" id="pieLeg">${rows.map((r,i)=>`<button type="button" data-li="${i}" aria-pressed="false"><span class="dot" style="background:${r.col}"></span><span><b style="font-weight:600">${esc(r.n)}</b><br>${delta(r)}</span><span style="font-weight:700">${eur(r.v)}</span><span class="pc">${pct(r.v)} %</span></button>`).join("")}</div>
      <p class="small muted" style="margin:10px 2px 0">Touche une part ou une ligne pour la mettre en avant, touche-la encore pour voir ses opérations.</p>`
    : `<div class="empty">Aucune dépense ${mode==="fix"?"fixe ":mode==="var"?"courante ":""}ce mois-ci.</div>`}`,()=>{
    $("#pieMode").addEventListener("click",e=>{ const b=e.target.closest("[data-pmode]"); if(b) openPie(b.dataset.pmode); });
    if(!tot) return;
    let sel=-1;
    const pick=i=>{
      if(sel===i){ const r=rows[i]; closeSheet(); state.view="tx"; state.filter=r.k==="__other"?"__dep":r.k; render(); window.scrollTo(0,0); return; }
      sel=i;
      document.querySelectorAll("#pieWrap .seg-arc").forEach(a=>{ const on=+a.dataset.i===i; a.classList.toggle("dim",!on); a.setAttribute("stroke-width",on?"16":"13"); });
      document.querySelectorAll("#pieLeg [data-li]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.li===i));
      $("#pieV").textContent=eur(rows[i].v); $("#pieK").textContent=`${rows[i].n}, ${pct(rows[i].v)} %`;
    };
    document.querySelectorAll("#pieWrap .seg-arc").forEach(a=>a.addEventListener("click",()=>pick(+a.dataset.i)));
    document.querySelectorAll("#pieLeg [data-li]").forEach(b=>b.addEventListener("click",()=>pick(+b.dataset.li)));
  });
}

/* ---------- Répartition du patrimoine ---------- */
const LIVRETS=/LIVRET|LDDS|LDD\b|LEP|PEL|CEL|LIVRET JEUNE/;
const CRYPTO_BK=new Set(["binance","coinbase","kraken"]);
function assetType(a,h){
  if(h){ if(CRYPTOS.has(String(h.sym||"").toUpperCase()) || CRYPTO_BK.has(a.bk) || /CRYPTO/.test(norm(a.n))) return "Crypto"; return "Actions et ETF"; }
  const N=norm(a.n);
  if(/CRYPTO/.test(N)||CRYPTO_BK.has(a.bk)) return "Crypto";
  if(LIVRETS.test(N)) return "Épargne réglementée";
  if(/ASSURANCE VIE|\bAV\b|PER\b|PEE/.test(N)) return "Assurance vie et retraite";
  if(/PEA|CTO|TITRES/.test(N)) return "Actions et ETF";
  return "Comptes courants";
}
function allocRows(mode){
  const accs=state.settings.accounts||[]; const map=new Map();
  const add=(k,n,v,extra)=>{ if(v<=0.004) return; const r=map.get(k)||{k,n,v:0,...extra}; r.v+=v; map.set(k,r); };
  for(const a of accs){
    const H=a.h||[];
    if(mode==="acc"){ add(a.id,a.n,accValue(a),{acc:a.id}); continue; }
    if(!H.length){ const t=assetType(a); add(mode==="type"?t:a.id, mode==="type"?t:a.n, +a.bal||0, {acc:a.id}); continue; }
    const accTot=accValue(a);
    for(const h of H){ const v=(+h.q||0)*(+h.px||0); const t=assetType(a,h);
      if(mode==="type") add(t,t,v); else add(a.id+"/"+h.id, h.n, v, {acc:a.id, accN:a.n, tgt:h.tgt, inAcc:accTot?v/accTot*100:0}); }
    if(+a.cash>0){ if(mode==="type") add("Liquidités","Liquidités",+a.cash); else add(a.id+"/cash","Liquidités "+a.n,+a.cash,{acc:a.id}); }
  }
  return [...map.values()].sort((x,y)=>y.v-x.v);
}
function openAlloc(mode){
  mode=mode||"type";
  let rows=allocRows(mode);
  if(rows.length>8){ const rest=rows.slice(7); rows=rows.slice(0,7); rows.push({k:"__other",v:rest.reduce((s,x)=>s+x.v,0),n:`Autres (${rest.length})`}); }
  const tot=rows.reduce((s,x)=>s+x.v,0);
  rows.forEach((r,i)=>r.col=PIE_TONES[i%PIE_TONES.length]);
  const R0=42, C=2*Math.PI*R0; let acc=0; const gap=rows.length>1?0.6:0;
  const arcs=rows.map((r,i)=>{ const len=r.v/tot*C; const a=`<circle class="seg-arc" data-i="${i}" cx="50" cy="50" r="${R0}" fill="none" stroke="${r.col}" stroke-width="13" stroke-dasharray="${Math.max(0,len-gap)} ${C}" stroke-dashoffset="${-acc}" transform="rotate(-90 50 50)" style="animation-delay:${i*60}ms"><title>${esc(r.n)}</title></circle>`; acc+=len; return a; }).join("");
  const pct=v=>tot?Math.round(v/tot*100):0;
  const segBtn=(k,l)=>`<button type="button" data-amode="${k}" aria-pressed="${mode===k}">${l}</button>`;
  const sub=r=>{
    if(mode==="line"&&r.accN){ const inA=Math.round(r.inAcc); const t=r.tgt; let s=`${esc(r.accN)} : ${inA} % du compte`;
      if(t){ const d=inA-t; s+=`, visé ${t} % <span class="${Math.abs(d)<=3?"up":"down"}">${Math.abs(d)<=3?"(dans la cible)":d>0?`(+${d} pts)`:`(${d} pts)`}</span>`; } return `<br><span class="small muted">${s}</span>`; }
    return "";
  };
  openSheet(`<div class="row between"><h2>Mon patrimoine</h2><span class="small muted">${eur(tot)}</span></div>
    <div class="field" style="margin-top:12px"><div class="seg seg3" id="allocMode">${segBtn("type","Par type")}${segBtn("acc","Par compte")}${segBtn("line","Par ligne")}</div></div>
    ${tot?`<div class="pie-wrap anim" id="allocWrap"><svg viewBox="0 0 100 100" role="img" aria-label="Répartition du patrimoine">${arcs}</svg>
      <div class="pie-center"><div><div class="v" id="allocV">${eur(tot)}</div><div class="k" id="allocK">au total</div></div></div></div>
      <div class="legend" id="allocLeg">${rows.map((r,i)=>`<button type="button" data-li="${i}" aria-pressed="false"><span class="dot" style="background:${r.col}"></span><span><b style="font-weight:600">${esc(r.n)}</b>${sub(r)}</span><span style="font-weight:700">${eur(r.v)}</span><span class="pc">${pct(r.v)} %</span></button>`).join("")}</div>
      <p class="small muted" style="margin:10px 2px 0">${mode==="line"?"Indique une part visée dans la fiche d'une ligne pour comparer ta répartition réelle à ton plan.":"Touche une part pour la mettre en avant, touche-la encore pour ouvrir le compte."}</p>`
    :`<div class="empty">Ajoute tes comptes et leurs soldes dans l'onglet Épargne pour voir la répartition.</div>`}`,()=>{
    $("#allocMode").addEventListener("click",e=>{ const b=e.target.closest("[data-amode]"); if(b) openAlloc(b.dataset.amode); });
    if(!tot) return;
    let sel=-1;
    const pick=i=>{
      const r=rows[i];
      if(sel===i){ const id=r.acc||(r.k&&r.k.split("/")[0]); const a=(state.settings.accounts||[]).find(x=>x.id===id); if(a){ editAcc(a); } return; }
      sel=i;
      document.querySelectorAll("#allocWrap .seg-arc").forEach(a=>{ const on=+a.dataset.i===i; a.classList.toggle("dim",!on); a.setAttribute("stroke-width",on?"16":"13"); });
      document.querySelectorAll("#allocLeg [data-li]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.li===i));
      $("#allocV").textContent=eur(r.v); $("#allocK").textContent=`${r.n}, ${pct(r.v)} %`;
    };
    document.querySelectorAll("#allocWrap .seg-arc").forEach(a=>a.addEventListener("click",()=>pick(+a.dataset.i)));
    document.querySelectorAll("#allocLeg [data-li]").forEach(b=>b.addEventListener("click",()=>pick(+b.dataset.li)));
  });
}

/* ---------- Transition entre les pages ---------- */
const VIEW_ORDER=["home","bil","tx","epa","set"];
function animateView(prev,next){
  const tab=document.querySelector(`.tab[data-go="${next}"]`);
  if(tab){ tab.classList.remove("pop"); void tab.offsetWidth; tab.classList.add("pop"); }
  if(prev===next) return;
  const el=document.getElementById("v-"+next); if(!el) return;
  const cls=VIEW_ORDER.indexOf(next)>VIEW_ORDER.indexOf(prev)?"view-in-right":"view-in-left";
  el.classList.remove("view-in-right","view-in-left"); void el.offsetWidth; el.classList.add(cls);
  clearTimeout(el._vt); el._vt=setTimeout(()=>el.classList.remove(cls),700);
}

/* ---------- Doublons ---------- */
function dayDiff(a,b){ return Math.abs((new Date(a+"T12:00:00"))-(new Date(b+"T12:00:00")))/864e5; }
function findTwin(t, src, exclude){
  let best=null, bd=99;
  for(const m of Object.keys(state.months)) for(const x of state.months[m]){
    if(x.id===t.id || (exclude&&exclude.has(x.id))) continue;
    if(src==="banque" ? x.src!=="banque" : src==="csv" ? x.s!=="csv" : x.s!=="man") continue;
    if(Math.abs(x.a-t.a)>0.009) continue;
    const dd=dayDiff(x.d,t.d); if(dd<=5 && dd<bd){ best=x; bd=dd; }
  }
  return best;
}

/* ---------- Import CSV ---------- */
function parseCSV(text){
  const firstLines=text.split(/\r?\n/).slice(0,40).join("\n");
  const sep = (firstLines.match(/;/g)||[]).length >= (firstLines.match(/,/g)||[]).length/2 ? ";" : (firstLines.includes("\t")?"\t":",");
  const rows=[]; let row=[], f="", q=false;
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(q){ if(ch==='"'){ if(text[i+1]==='"'){ f+='"'; i++; } else q=false; } else f+=ch; }
    else if(ch==='"') q=true;
    else if(ch===sep){ row.push(f); f=""; }
    else if(ch==="\n"){ row.push(f); rows.push(row); row=[]; f=""; }
    else if(ch!=="\r") f+=ch;
  }
  if(f||row.length){ row.push(f); rows.push(row); }
  return rows;
}
function toNum(s){ if(s==null) return NaN; let t=String(s).replace(/[\s\u00a0\u202f€]/g,""); if(!t) return NaN; if(/,\d{1,2}$/.test(t)) t=t.replace(/\./g,"").replace(",","."); else t=t.replace(/,/g,""); return parseFloat(t); }
function toISO(s){ const m=String(s).trim().match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/); if(m){ let y=+m[3]; if(y<100) y+=2000; return y+"-"+String(+m[2]).padStart(2,"0")+"-"+String(+m[1]).padStart(2,"0"); } const m2=String(s).trim().match(/^(\d{4})-(\d{2})-(\d{2})/); return m2?m2[0]:null; }
function importRows(rows){
  let h=-1, ci={};
  for(let i=0;i<Math.min(rows.length,60);i++){
    const r=rows[i].map(x=>norm(x).trim());
    const d=r.findIndex(x=>x.startsWith("DATE")); const l=r.findIndex(x=>x.startsWith("LIBELL")||x==="DESCRIPTION"||x.startsWith("OPERATION")&&!x.startsWith("OPERATION DATE"));
    if(d>=0 && l>=0){ h=i; ci.d=d; ci.l=l; ci.deb=r.findIndex(x=>x.startsWith("DEBIT")); ci.cre=r.findIndex(x=>x.startsWith("CREDIT")); ci.amt=r.findIndex(x=>x.startsWith("MONTANT")); break; }
  }
  if(h<0) return {err:"Je ne trouve pas les colonnes Date et Libellé dans ce fichier."};
  const out=[];
  for(let i=h+1;i<rows.length;i++){
    const r=rows[i]; const d=toISO(r[ci.d]||""); if(!d) continue;
    let a=NaN;
    if(ci.amt>=0) a=toNum(r[ci.amt]);
    else { const db=toNum(r[ci.deb]); const cr=toNum(r[ci.cre]); a = (!isNaN(cr)&&cr!==0?Math.abs(cr):0) - (!isNaN(db)&&db!==0?Math.abs(db):0); if(isNaN(db)&&isNaN(cr)) a=NaN; }
    if(isNaN(a) || a===0) continue;
    const l=String(r[ci.l]||"").replace(/\s+/g," ").trim();
    out.push({d,l,a:Math.round(a*100)/100});
  }
  return {rows:out};
}
async function handleCSV(file){
  if(/\.(pdf|jpe?g|png|webp|heic)$/i.test(file.name) || /^image\/|pdf/.test(file.type)) return handleDoc(file);
  const buf=await file.arrayBuffer();
  let text=new TextDecoder("utf-8").decode(buf);
  if(text.includes(String.fromCharCode(0xFFFD))) text=new TextDecoder("windows-1252").decode(buf);
  const res=importRows(parseCSV(text));
  if(res.err){ toast(res.err); return; }
  if(!res.rows.length){ toast("Aucune opération trouvée dans ce fichier."); return; }
  if(state.demo) exitDemoIfNeeded();
  // anti-doublons : même date + même montant + même libellé, en comptant les répétitions
  const key=t=>t.d+"|"+t.a.toFixed(2)+"|"+norm(t.l).replace(/[^A-Z0-9]/g,"");
  const have={}; for(const m of Object.keys(state.months)) for(const t of state.months[m]) { const k=key(t); have[k]=(have[k]||0)+1; }
  const seen={}; let added=0,dup=0,todo=0,merged=0; const touched=new Set(); const used=new Set();
  for(const r of res.rows){
    const k=key(r); seen[k]=(seen[k]||0)+1;
    if(seen[k] <= (have[k]||0)){ dup++; continue; }
    const bt=findTwin({id:"",d:r.d,a:r.a},"banque",used); if(bt){ used.add(bt.id); dup++; continue; }
    // une saisie à la main du même montant à quelques jours près : on la complète au lieu de doubler
    const twin=findTwin({id:"",d:r.d,a:r.a},"man",used);
    if(twin){
      used.add(twin.id); const om=ym(twin.d);
      const note=cleanLabel(twin.l);
      twin.d=r.d; twin.l=r.l; twin.s="csv"; if(note) twin.note=note;
      if(!twin.c) twin.c=classify(r.l,r.a);
      const nm=ym(r.d);
      if(om!==nm){ state.months[om]=state.months[om].filter(x=>x.id!==twin.id); (state.months[nm]=state.months[nm]||[]).push(twin); touched.add(om); }
      touched.add(nm); merged++; continue;
    }
    const t={id:uid(),d:r.d,l:r.l,a:r.a,c:classify(r.l,r.a),s:"csv"}; if(!t.c) todo++;
    const m=ym(r.d); (state.months[m]=state.months[m]||[]).push(t); touched.add(m); added++;
  }
  touched.forEach(saveMonth);
  const latest=[...touched].sort().pop(); if(latest) state.cur=latest;
  openSheet(`<h2>Relevé importé</h2>
    <div class="tiles" style="margin-top:14px"><div class="tile"><div class="k">Ajoutées</div><div class="v">${added}</div></div><div class="tile"><div class="k">Déjà présentes</div><div class="v">${dup}</div></div>${merged?`<div class="tile" style="grid-column:1/-1"><div class="k">Saisies à la main reconnues</div><div class="v">${merged}</div><div class="small muted">Complétées avec les infos de la banque, sans doublon.</div></div>`:""}</div>
    <p class="small muted" style="margin:12px 2px 0">${todo? `${todo} opération${todo>1?"s":""} n'ont pas pu être classées toute seules. Classe-les une fois, l'app retiendra le marchand.` : "Tout a été classé automatiquement."}</p>
    <div class="field"><button class="btn block" id="goTodo">${todo?"Classer maintenant":"Voir le mois"}</button></div>`,()=>{
      $("#goTodo").onclick=()=>{ closeSheet(); state.view=todo?"tx":"home"; state.filter=todo?"__todo":"all"; render(); };
  });
  render();
}

/* ---------- Import de documents (fiche de paie, ticket, facture, relevé d'épargne) ---------- */
let sampleFn=null;
(async()=>{ try{ sampleFn = window.claude && window.claude.use ? await window.claude.use("sample") : null; }catch(e){ sampleFn=null; }
  })();
function loadScript(src){ return new Promise((ok,ko)=>{ const sc=document.createElement("script"); sc.src=src; sc.onload=ok; sc.onerror=ko; document.head.appendChild(sc); }); }
let pdfReady=null;
function ensurePdf(){
  if(!pdfReady){
    pdfReady = (window.pdfjsLib?Promise.resolve():loadScript("vendor/pdf.min.js")).then(()=>{ window.pdfjsLib.GlobalWorkerOptions.workerSrc="vendor/pdf.worker.min.js"; return window.pdfjsLib; });
  }
  return pdfReady;
}
async function readPdf(file){
  const lib=await ensurePdf();
  const doc=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer()), isEvalSupported:false}).promise;
  const n=Math.min(doc.numPages,8); let text=""; const imgs=[];
  for(let i=1;i<=n;i++){
    const pg=await doc.getPage(i);
    const tc=await pg.getTextContent();
    let lastY=null; for(const it of tc.items){ const y=it.transform?Math.round(it.transform[5]):0; text += (lastY!==null && Math.abs(y-lastY)>3 ? "\n" : " ") + it.str; lastY=y; }
    text+="\n\n";
    if(i<=2){ const vp=pg.getViewport({scale:1.7}); const c=document.createElement("canvas"); c.width=vp.width; c.height=vp.height;
      await pg.render({canvasContext:c.getContext("2d"),viewport:vp}).promise;
      imgs.push(await new Promise(r=>c.toBlob(r,"image/jpeg",0.85))); }
  }
  return {text:text.replace(/[ \t]+/g," ").trim(), imgs};
}
function catListForPrompt(){ return CATS.map(c=>`${c.id} = ${c.n} (${GROUPS[c.g].n})`).join("\n"); }
function docPrompt(text){
  const accs=(state.settings.accounts||[]).map(a=>a.n).join(", ");
  return `Tu lis un document financier personnel français pour une app de budget. Il peut s'agir d'un relevé de compte bancaire ou de captures d'écran d'une appli bancaire (liste d'opérations), d'une fiche de paie (bulletin de salaire), d'un ticket de caisse, d'une facture, d'un relevé de livret ou d'assurance vie, d'un avis d'impôt ou d'autre chose. Nous sommes le ${new Date().toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})}.

Réponds uniquement avec un objet JSON de cette forme :
{"type":"releve_bancaire|fiche_paie|ticket|facture|releve_epargne|avis_impot|autre",
 "resume":"une phrase courte en français",
 "operations":[{"date":"AAAA-MM-JJ","libelle":"texte court","montant":-12.5,"categorie":"id"}],
 "fiche_paie":null ou {"periode":"AAAA-MM","employeur":"","brut":0,"net_avant_impot":0,"impot_preleve":0,"net_paye":0,"date_paiement":"AAAA-MM-JJ ou vide","conges_restants":null},
 "solde_compte":null ou {"compte":"nom du compte","solde":0,"date":"AAAA-MM-JJ"}}

Règles :
- Montants en euros, nombres décimaux avec un point. Dépense = négatif, rentrée = positif.
- Relevé bancaire ou captures d'écran d'appli bancaire : une opération par ligne d'opération visible, avec son libellé tel qu'affiché (raccourci si très long), son montant signé (débit = négatif, crédit = positif) et sa date. Si l'année n'est pas affichée, déduis-la (l'opération ne peut pas être dans le futur). Si plusieurs images se chevauchent, ne compte qu'une fois une même opération. Ignore les soldes, totaux, opérations « à venir » ou en attente d'autorisation si elles sont signalées comme telles, et les en-têtes.
- Fiche de paie : une seule opération, positive, du montant NET PAYÉ (net à payer après impôt), catégorie "salaire", datée du jour de paiement s'il figure, sinon du dernier jour de la période.
- Ticket ou facture : une opération négative du total TTC, avec la catégorie la plus probable.
- Relevé d'épargne : remplis solde_compte (comptes connus de l'utilisateur : ${accs}) et ne mets pas d'opération sauf versement explicite.
- Si une valeur est illisible, mets null. N'invente rien.
- categorie doit être un de ces id :
${catListForPrompt()}
${text?`
Texte extrait du document :
"""
${text.slice(0,12000)}
"""`:"\nLe document est fourni en image."}`;
}
let docBusy=false;
async function handleDoc(input, mode){
  const files = Array.isArray(input)? input : (input && typeof input.length==="number" && !(input instanceof Blob) ? Array.from(input) : [input]);
  if(!files.length) return;
  if(docBusy) return;
  if(!sampleFn){ toast("La lecture de documents n'est pas disponible ici"); return; }
  docBusy=true;
  openSheet(`<h2>Lecture du document</h2><p class="small muted" style="margin:12px 0"><span class="spin"></span><span id="docStep">Préparation du fichier…</span></p><p class="small muted">Ça prend en général 10 à 40 secondes.</p><div class="field"><button class="btn quiet block" id="docStop">Annuler</button></div>`);
  const ctl=new AbortController(); $("#docStop").onclick=()=>{ ctl.abort(); closeSheet(); };
  try{
    let text="", imgs=[];
    for(const file of files){
      const isPdf = file.type==="application/pdf" || /\.pdf$/i.test(file.name||"");
      if(isPdf){ const r=await readPdf(file); if(r.text.replace(/\s/g,"").length>=150) text+=(text?"\n\n":"")+r.text; else imgs.push(...r.imgs); }
      else imgs.push(file);
    }
    const st=()=>document.getElementById("docStep");
    let merged=null;
    const mergeOut=o=>{ if(!o||typeof o!=="object") return; if(!merged){ merged={...o,operations:[...(o.operations||[])]}; return; }
      merged.operations.push(...(o.operations||[])); if(!merged.fiche_paie&&o.fiche_paie) merged.fiche_paie=o.fiche_paie; if(!merged.solde_compte&&o.solde_compte) merged.solde_compte=o.solde_compte; if(o.type==="releve_bancaire") merged.type="releve_bancaire"; };
    if(text){ if(st()) st().textContent="Claude lit le document…"; mergeOut(await sampleFn.json(docPrompt(text),{signal:ctl.signal})); }
    if(imgs.length){
      const lim = sampleFn.limits ? await sampleFn.limits().catch(()=>null) : null;
      if(!lim || !lim.images){ throw {code:"images_unavailable"}; }
      const per=Math.max(1,Math.min(lim.images.maxCount||4,6)); const lots=Math.ceil(imgs.length/per);
      for(let k=0;k<lots;k++){
        if(ctl.signal.aborted) return;
        if(st()) st().textContent = lots>1 ? `Claude lit les captures (${k+1} sur ${lots})…` : (imgs.length>1?`Claude lit tes ${imgs.length} captures…`:"Claude lit le document…");
        mergeOut(await sampleFn.json(docPrompt(""),{images:imgs.slice(k*per,(k+1)*per),signal:ctl.signal}));
      }
    }
    if(ctl.signal.aborted) return;
    showDocResult(merged||{}, mode);
  }catch(e){
    if(e && e.code==="cancelled") return;
    const msg = !e||!e.code ? "Ce fichier n'a pas pu être lu. Essaie un PDF ou une photo plus nette."
      : e.code==="not_granted" ? "Tu n'as pas autorisé l'app à utiliser Claude. Recharge la page pour qu'elle te le redemande."
      : e.code==="images_unavailable" ? "Ce document est une image et la lecture d'images n'est pas disponible ici."
      : e.code==="image_rejected" ? "Image refusée : essaie une photo plus légère en JPEG ou PNG."
      : e.code==="rate_limited" ? "Trop de demandes pour l'instant. Réessaie dans quelques minutes."
      : e.code==="invalid_json" ? "Claude n'a pas réussi à extraire les montants. Réessaie avec une version plus nette."
      : "La lecture a échoué. Réessaie dans un instant.";
    openSheet(`<h2>Document non lu</h2><p class="small muted" style="margin-top:10px">${esc(msg)}</p><div class="field"><button class="btn quiet block" id="docOk">Fermer</button></div>`,()=>{ $("#docOk").onclick=closeSheet; });
  }finally{ docBusy=false; }
}
const numOr=(v)=>{ const n=typeof v==="number"?v:parseFloat(String(v??"").replace(/\s/g,"").replace(",",".")); return isNaN(n)?null:n; };
function validDate(d){ return typeof d==="string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null; }
function showDocResult(o, mode){
  const isBank = o.type==="releve_bancaire" || mode==="bank";
  const seenOp=new Set();
  const ops=(Array.isArray(o.operations)?o.operations:[]).map(op=>{ const l=String(op.libelle||"Opération").slice(0,80), a=Math.round((numOr(op.montant)||0)*100)/100;
      return {d:validDate(op.date)||todayISO(), l, a, c: classify(l,a) || (CAT[op.categorie]?op.categorie:null)}; })
    .filter(op=>{ if(!op.a) return false; const k=op.d+"|"+op.a.toFixed(2)+"|"+norm(op.l).replace(/[^A-Z0-9]/g,""); if(seenOp.has(k)) return false; seenOp.add(k); return true; })
    .sort((x,y)=>y.d.localeCompare(x.d));
  const fp=o.fiche_paie && typeof o.fiche_paie==="object" ? o.fiche_paie : null;
  const sc=o.solde_compte && typeof o.solde_compte==="object" && numOr(o.solde_compte.solde)!=null ? o.solde_compte : null;
  let accMatch=null; if(sc){ const k=norm(sc.compte||""); accMatch=(state.settings.accounts||[]).find(a=>k && (k.includes(norm(a.n))||norm(a.n).includes(k))); }
  const twins=ops.map(op=>findTwin({id:"",d:op.d,a:op.a},"csv")||findTwin({id:"",d:op.d,a:op.a},"man"));
  const nNew=twins.filter(t=>!t).length;
  const catOpts=sel=>`<option value="">À classer</option>`+CATS.map(c=>`<option value="${c.id}" ${c.id===sel?"selected":""}>${esc(c.n)}</option>`).join("");
  const fpHtml = fp ? `<div class="card" style="margin-top:12px"><div class="row between" style="margin-bottom:10px"><b>Fiche de paie ${fp.periode?esc(monthLabel(fp.periode)):""}</b><span class="small muted">${esc(fp.employeur||"")}</span></div>
    <div class="kv">${[["Salaire brut",fp.brut],["Net avant impôt",fp.net_avant_impot],["Impôt prélevé à la source",fp.impot_preleve]].filter(r=>numOr(r[1])!=null).map(r=>`<span class="muted">${r[0]}</span><span>${eur(numOr(r[1]),true)}</span>`).join("")}
    ${numOr(fp.net_paye)!=null?`<span>Net payé</span><span class="hl">${eur(numOr(fp.net_paye),true)}</span>`:""}
    ${numOr(fp.conges_restants)!=null?`<span class="muted">Congés restants</span><span>${String(numOr(fp.conges_restants)).replace(".",",")} j</span>`:""}</div>
    <label class="check"><input type="checkbox" id="keepFp" checked><span>Garder ce résumé dans « Mes fiches de paie »</span></label></div>` : "";
  const scHtml = sc ? `<div class="card" style="margin-top:12px"><b>Solde ${esc(sc.compte||"")}</b> : <span style="font-family:var(--num);color:var(--or)">${eur(numOr(sc.solde),true)}</span>
    ${accMatch?`<label class="check"><input type="checkbox" id="setBal" checked><span>Mettre à jour le solde de mon compte « ${esc(accMatch.n)} »</span></label>`:`<p class="small muted" style="margin:8px 0 0">Aucun de tes comptes ne porte ce nom. Ajoute-le dans l'onglet Épargne pour suivre son solde.</p>`}</div>` : "";
  const opsHtml = ops.length ? `${ops.length>3?`<div class="row between" style="margin:14px 2px 0"><span class="small muted">${ops.length} opération${ops.length>1?"s":""} lue${ops.length>1?"s":""}, ${nNew} nouvelle${nNew>1?"s":""}</span><button type="button" class="linkbtn" id="docAll">Tout cocher</button></div>`:""}<div class="card" style="margin-top:8px">${ops.map((op,i)=>`<div class="doc-op"><input type="checkbox" data-opi="${i}" ${twins[i]?"":"checked"} aria-label="Ajouter ${esc(op.l)}">
      <div><div style="font-weight:600">${esc(prettyLabel(op.l))}</div><div class="small muted">${op.d.split("-").reverse().join("/")}${twins[i]?` · déjà présente (${esc(prettyLabel(twins[i].l))})`:""}</div><select data-opc="${i}" aria-label="Catégorie">${catOpts(op.c)}</select></div>
      <button type="button" data-flip="${i}" aria-label="Inverser débit et crédit" style="background:none;border:0;padding:0;font-weight:700;${op.a>0?"color:var(--or)":"color:var(--ink)"}">${op.a>0?"+":""}${eur(op.a,true)}</button></div>`).join("")}</div>` : "";
  openSheet(`<h2>${esc(({releve_bancaire:"Opérations bancaires",fiche_paie:"Fiche de paie",ticket:"Ticket de caisse",facture:"Facture",releve_epargne:"Relevé d'épargne",avis_impot:"Avis d'impôt"})[o.type]||"Document lu")}</h2>
    ${o.resume?`<p class="small muted" style="margin:8px 0 0">${esc(String(o.resume).slice(0,240))}</p>`:""}
    ${fpHtml}${scHtml}${opsHtml}
    ${!ops.length&&!fp&&!sc?`<p class="small muted" style="margin-top:12px">Je n'ai trouvé aucun montant à ajouter dans ce document.</p>`:""}
    <p class="small muted" style="margin:12px 2px 0">Vérifie les montants avant de valider : la lecture automatique peut se tromper.</p>
    <div class="field"><button class="btn block" id="docSave">Ajouter à mon budget</button><button class="btn quiet block" id="docCancel" style="margin-top:8px">Annuler</button></div>`,()=>{
    $("#docCancel").onclick=closeSheet;
    document.querySelectorAll("[data-flip]").forEach(b=>b.addEventListener("click",()=>{ const i=+b.dataset.flip; ops[i].a=-ops[i].a; b.textContent=(ops[i].a>0?"+":"")+eur(ops[i].a,true); b.style.color=ops[i].a>0?"var(--or)":"var(--ink)"; }));
    const all=$("#docAll"); if(all) all.onclick=()=>{ const boxes=[...document.querySelectorAll("[data-opi]")]; const on=!boxes.every(b=>b.checked); boxes.forEach(b=>b.checked=on); all.textContent=on?"Tout décocher":"Tout cocher"; };
    $("#docSave").onclick=()=>{
      if(state.demo) exitDemoIfNeeded();
      let added=0; const touched=new Set();
      ops.forEach((op,i)=>{ const cb=document.querySelector(`[data-opi="${i}"]`); if(!cb||!cb.checked) return;
        const c=document.querySelector(`[data-opc="${i}"]`).value||null;
        const t={id:uid(),d:op.d,l:op.l,a:op.a,c,s:isBank?"csv":"man",src:isBank?"capture":"doc"}; const m=ym(op.d); (state.months[m]=state.months[m]||[]).push(t); touched.add(m); added++; });
      touched.forEach(saveMonth);
      if(fp && $("#keepFp") && $("#keepFp").checked){
        const rec={periode:String(fp.periode||"").slice(0,7),employeur:String(fp.employeur||"").slice(0,60),brut:numOr(fp.brut),netAvant:numOr(fp.net_avant_impot),pas:numOr(fp.impot_preleve),net:numOr(fp.net_paye),conges:numOr(fp.conges_restants)};
        const list=state.settings.payslips=(state.settings.payslips||[]).filter(x=>!(x.periode===rec.periode && norm(x.employeur)===norm(rec.employeur)));
        list.push(rec); list.sort((a,b)=>b.periode.localeCompare(a.periode));
      }
      if(sc && accMatch && $("#setBal") && $("#setBal").checked){ accMatch.bal=Math.round(numOr(sc.solde)*100)/100; if(!isCurrentAcc(accMatch)) accMatch.d0=todayISO(); snap(); }
      saveSettings(); closeSheet();
      const latest=[...touched].sort().pop(); if(latest) state.cur=latest;
      render(); toast(added?`${added} opération${added>1?"s":""} ajoutée${added>1?"s":""}`:"Document enregistré");
    };
  });
}
function monthLabel(p){ const [y,m]=String(p).split("-"); return m?FR_MONTHS[+m-1]+" "+y:p; }
function renderPayslips(){
  const el=document.getElementById("payList"); if(!el) return;
  const list=state.settings.payslips||[];
  if(!list.length){ el.innerHTML=`<div class="small muted">Importe une fiche de paie au-dessus : son brut, son net et l'impôt prélevé s'afficheront ici, mois par mois.</div>`; return; }
  const year=new Date().getFullYear()+"";
  const ytd=list.filter(x=>x.periode.startsWith(year));
  const sum=k=>ytd.reduce((a,x)=>a+(x[k]||0),0);
  el.innerHTML = (ytd.length?`<div class="kv" style="margin-bottom:12px"><span class="muted">Net payé en ${year}</span><span class="hl">${eur(sum("net"))}</span><span class="muted">Brut cumulé</span><span>${eur(sum("brut"))}</span><span class="muted">Impôt prélevé</span><span>${eur(sum("pas"))}</span></div>`:"")
    + list.map((x,i)=>`<div class="set-item"><span><b style="text-transform:capitalize">${esc(monthLabel(x.periode))}</b><br><span class="small muted">${esc(x.employeur||"")}${x.brut!=null?` · brut ${eur(x.brut)}`:""}${x.pas!=null?` · impôt ${eur(x.pas)}`:""}</span></span><span class="row"><b>${x.net!=null?eur(x.net):"–"}</b><button class="btn sm quiet" data-delpay="${i}" aria-label="Retirer">Retirer</button></span></div>`).join("");
}

/* ---------- Lecture locale : relevés PDF du Crédit Agricole et texte copié depuis une capture ----------
   Tout se fait sur le téléphone, sans IA ni envoi sur Internet. */
const AMT_RE=/^[+\-−–]?\s?\d{1,3}(?:[ .  ]\d{3})*,\d{2}(?:\s?€)?$/;
const toAmt=t=>parseFloat(String(t).replace(/[€\s  .]/g,"").replace(/[−–]/g,"-").replace(",","."));
const CREDIT_HINT=/VIR(EMENT)?\s*(SEPA\s*)?(RECU|EN VOTRE FAVEUR|INST(ANTANE)?\s*RECU)|REMISE|REMBOURSEMENT|REMB\b|SALAIRE|\bCAF\b|AVOIR|INTERETS|CREDIT\b/;
function statementYearMonth(text){
  let best=null; const re=/(\d{2})[.\/](\d{2})[.\/](\d{4})/g; let m;
  while((m=re.exec(text))){ const d=m[3]+"-"+m[2]+"-"+m[1]; if(+m[2]>=1&&+m[2]<=12 && (!best||d>best)) best=d; }
  return best || todayISO();
}
function withYear(dd,mm,yy,ref){
  if(yy) return (yy.length===2?"20"+yy:yy)+"-"+mm+"-"+dd;
  let y=+ref.slice(0,4); if(+mm>+ref.slice(5,7)+1) y--; return y+"-"+mm+"-"+dd;
}
async function parsePdfStatement(file){
  const lib=await ensurePdf();
  const doc=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
  const pages=[]; let all="";
  for(let i=1;i<=doc.numPages;i++){ const pg=await doc.getPage(i); const tc=await pg.getTextContent();
    const items=tc.items.filter(it=>it.str&&it.str.trim()).map(it=>({s:it.str.trim(),x:it.transform[4],y:Math.round(it.transform[5]),w:it.width||0}));
    pages.push(items); all+=items.map(x=>x.s).join(" ")+"\n"; }
  const ref=statementYearMonth(all); const ops=[]; let debX=null, creX=null;
  for(const items of pages){
    const lines=[]; items.sort((a,b)=>b.y-a.y||a.x-b.x).forEach(it=>{ const L=lines.find(l=>Math.abs(l.y-it.y)<=2.5); if(L) L.items.push(it); else lines.push({y:it.y,items:[it]}); });
    lines.forEach(L=>L.items.sort((a,b)=>a.x-b.x));
    let open=null, cont=0;
    for(const L of lines){
      const txt=L.items.map(i=>i.s).join(" "); const N=norm(txt);
      const d=L.items.find(i=>/^D[EÉ]BIT/i.test(norm(i.s))), c=L.items.find(i=>/^CR[EÉ]DIT/i.test(norm(i.s)));
      if(d&&c){ debX=d.x+d.w/2; creX=c.x+c.w/2; open=null; continue; }
      if(/SOLDE|TOTAL DES OPERATIONS|ANCIEN SOLDE|NOUVEAU SOLDE|REPORT/.test(N)){ open=null; continue; }
      const first=L.items[0]; const dm=first && first.s.match(/^(\d{2})[.\/](\d{2})(?:[.\/](\d{2,4}))?$/);
      const amts=L.items.filter(i=>AMT_RE.test(i.s));
      if(dm && amts.length){
        const amt=amts[amts.length-1]; let v=Math.abs(toAmt(amt.s));
        const label=L.items.filter(i=>i!==first && !amts.includes(i) && !/^\d{2}[.\/]\d{2}([.\/]\d{2,4})?$/.test(i.s)).map(i=>i.s).join(" ").trim();
        let sign;
        if(/^[+]/.test(amt.s)) sign=1; else if(/^[\-−–]/.test(amt.s)) sign=-1;
        else if(debX!=null&&creX!=null){ const cx=amt.x+amt.w/2; sign=Math.abs(cx-creX)<Math.abs(cx-debX)?1:-1; }
        else sign=CREDIT_HINT.test(norm(label))?1:-1;
        open={date:withYear(dm[1],dm[2],dm[3],ref), libelle:label||"Opération", montant:sign*v}; ops.push(open); cont=0; continue;
      }
      if(open && !dm && !amts.length && cont<2 && txt.length<60 && !/PAGE \d|RELEVE|CREDIT AGRICOLE|IBAN|BIC/.test(N)){ open.libelle=(open.libelle+" "+txt).trim(); cont++; }
    }
  }
  return ops;
}
async function importStatements(files){
  openSheet(`<h2>Lecture du relevé</h2><p class="small muted" style="margin:12px 0"><span class="spin"></span>Lecture sur ce téléphone…</p>`);
  try{
    let ops=[];
    for(const f of files){ if(!(f.type==="application/pdf"||/\.pdf$/i.test(f.name||""))) continue; ops=ops.concat(await parsePdfStatement(f)); }
    if(!ops.length){ openSheet(`<h2>Aucune opération trouvée</h2><p class="small muted" style="margin-top:10px">Ce PDF ne contient pas de lignes d'opérations lisibles. Vérifie qu'il s'agit bien d'un relevé de compte (et pas d'un scan), ou utilise « Coller une capture ».</p><div class="field"><button class="btn quiet block" id="nOk">Fermer</button></div>`,()=>{ $("#nOk").onclick=closeSheet; }); return; }
    showDocResult({type:"releve_bancaire",resume:`${ops.length} opération${ops.length>1?"s":""} lue${ops.length>1?"s":""} sur ce téléphone. Touche un montant pour inverser débit et crédit si besoin.`,operations:ops},"bank");
  }catch(e){ openSheet(`<h2>Relevé illisible</h2><p class="small muted" style="margin-top:10px">Ce fichier n'a pas pu être ouvert. Télécharge-le à nouveau depuis l'appli Ma Banque.</p><div class="field"><button class="btn quiet block" id="nOk">Fermer</button></div>`,()=>{ $("#nOk").onclick=closeSheet; }); }
}
const FR_MON_RE="janvier|fevrier|février|mars|avril|mai|juin|juillet|aout|août|septembre|octobre|novembre|decembre|décembre";
function parsePasted(txt){
  const lines=String(txt||"").split(/\r?\n/).map(l=>l.replace(/\s+/g," ").trim()).filter(Boolean);
  const today=todayISO(); let cur=today; const ops=[]; let pending=[];
  const monIdx=w=>{ const n=norm(w).toLowerCase(); return ["janvier","fevrier","mars","avril","mai","juin","juillet","aout","septembre","octobre","novembre","decembre"].indexOf(n)+1; };
  for(const line of lines){
    const N=norm(line);
    if(/^AUJOURD.?HUI/.test(N)){ cur=today; pending=[]; continue; }
    if(/^HIER/.test(N)){ const d=new Date(); d.setDate(d.getDate()-1); cur=d.toISOString().slice(0,10); pending=[]; continue; }
    const dh=line.match(new RegExp("^(?:(?:lun|mar|mer|jeu|ven|sam|dim)[a-z.]*\\s+)?(\\d{1,2})\\s+("+FR_MON_RE+")\\.?(?:\\s+(\\d{4}))?$","i"));
    if(dh){ const mm=String(monIdx(dh[2])).padStart(2,"0"); cur=withYear(String(+dh[1]).padStart(2,"0"),mm,dh[3],today); pending=[]; continue; }
    const dn=line.match(/^(\d{2})[\/.](\d{2})(?:[\/.](\d{2,4}))?$/); if(dn){ cur=withYear(dn[1],dn[2],dn[3],today); continue; }
    const inl=line.match(/^(.*?)\s+([+\-−–]?\s?\d{1,3}(?:[ .  ]\d{3})*,\d{2})\s?€?$/);
    const only=AMT_RE.test(line);
    if(only||(inl&&inl[1]&&!/^\d/.test(inl[1]))){
      const amtTxt=only?line:inl[2]; let label=only?pending.slice(-2).join(" "):inl[1]; if(!label) label="Opération";
      let v=Math.abs(toAmt(amtTxt)); if(!v){ pending=[]; continue; }
      const sign=/^[+]/.test(amtTxt.trim())?1:/^[\-−–]/.test(amtTxt.trim())?-1:(CREDIT_HINT.test(norm(label))?1:-1);
      if(!/SOLDE|A VENIR|EN COURS D.AUTORISATION/.test(norm(label))) ops.push({date:cur,libelle:label,montant:sign*v});
      pending=[]; continue;
    }
    if(/^(SOLDE|OPERATIONS?|MES COMPTES|COMPTE|RECHERCHER|FILTRER|VOIR PLUS|A VENIR)/.test(N)) { pending=[]; continue; }
    pending.push(line); if(pending.length>3) pending.shift();
  }
  return ops;
}
function openPaste(){
  openSheet(`<h2>Coller le texte d'une capture</h2>
    <ol class="steps"><li>Ouvre ta capture de l'appli Ma Banque dans Photos</li><li>Appuie longuement sur le texte, puis « Tout sélectionner » et « Copier »</li><li>Colle-le ci-dessous. Tu peux coller plusieurs captures à la suite</li></ol>
    <div class="field"><textarea id="pasteTxt" rows="9" style="border:1px solid var(--line);background:var(--paper);border-radius:12px;padding:11px 12px;font:inherit;color:inherit;resize:vertical" placeholder="Colle ici le texte copié"></textarea></div>
    <div class="field"><button class="btn block" id="pasteGo">Lire les opérations</button><button class="btn quiet block" id="pasteNo" style="margin-top:8px">Annuler</button></div>`,()=>{
    $("#pasteNo").onclick=closeSheet;
    $("#pasteGo").onclick=()=>{ const ops=parsePasted($("#pasteTxt").value);
      if(!ops.length){ toast("Aucune opération reconnue. Vérifie que le texte contient des montants comme -12,50 €."); return; }
      showDocResult({type:"releve_bancaire",resume:`${ops.length} opération${ops.length>1?"s":""} reconnue${ops.length>1?"s":""}. Vérifie les dates et touche un montant pour inverser débit et crédit si besoin.`,operations:ops},"bank"); };
  });
}

/* ---------- Export ---------- */
async function offerFile(filename, data, mime){
  try{
    const dl = window.claude && window.claude.use ? await window.claude.use("downloads") : null;
    if(dl){ await dl.save({filename, data}); return; }
  }catch(e){ if(e && e.code) { toast("Téléchargement annulé"); return; } }
  try{ const blob=new Blob([data],{type:mime}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=filename; a.click(); }
  catch(e){ toast("Téléchargement impossible ici"); }
}
function exportCSV(){
  const all=[].concat(...Object.values(state.months)).sort((a,b)=>a.d.localeCompare(b.d));
  if(!all.length){ toast("Aucune opération à exporter"); return; }
  const lines=["Date;Libellé;Catégorie;Groupe;Montant"].concat(all.map(t=>{ const c=CAT[t.c]; const [y,m,d]=t.d.split("-");
    return [d+"/"+m+"/"+y, '"'+cleanLabel(t.l).replace(/"/g,'""')+'"', c?c.n:"À classer", c?GROUPS[c.g].n:"", String(t.a).replace(".",",")].join(";"); }));
  offerFile("operations-budget.csv","\uFEFF"+lines.join("\r\n"),"text/csv");
}
async function exportJSON(){ if(!Sec.key){ toast("Déverrouille d'abord l'app"); return; } const rec=await Sec.encryptObj({settings:state.settings,months:state.months}); offerFile("sauvegarde-budget-"+todayISO()+".json", JSON.stringify({app:"budget-perso",...rec}), "application/json"); toast("Sauvegarde chiffrée créée"); }

/* ---------- Toast ---------- */
let tt; function toast(msg){ $("#toastRoot").innerHTML=`<div class="toast" role="status">${esc(msg)}</div>`; clearTimeout(tt); tt=setTimeout(()=>$("#toastRoot").innerHTML="",2600); }

/* ---------- Événements ---------- */
document.addEventListener("click",e=>{
  const go=e.target.closest("[data-go]"); if(go){ const prev=state.view; state.view=go.dataset.go; if(go.dataset.filter) state.filter=go.dataset.filter; else if(state.view==="tx" && !go.dataset.filter && go.classList.contains("tab")) state.filter="all"; render(); window.scrollTo(0,0); animateView(prev,state.view); return; }
  const f=e.target.closest("[data-filter]"); if(f){ state.filter=f.dataset.filter; render(); return; }
  const tx=e.target.closest("[data-tx]"); if(tx){ const m=tx.dataset.m; const t=(state.months[m]||[]).find(x=>x.id===tx.dataset.tx); if(t) editTx(t,m); return; }
  const ac=e.target.closest("[data-acc]"); if(ac){ const a=state.settings.accounts.find(x=>x.id===ac.dataset.acc); if(a) editAcc(a); return; }
  const gl=e.target.closest("[data-goal]"); if(gl){ const g=(state.settings.goals||[]).find(x=>x.id===gl.dataset.goal); if(g) editGoal(g); return; }
  const ec=e.target.closest("[data-editcat]"); if(ec){ const c=CAT[ec.dataset.editcat]; if(c) editCat(c); return; }
  const ac2=e.target.closest("[data-accent]"); if(ac2){ if(state.demo) exitDemoIfNeeded(); state.settings.ui={...(state.settings.ui||{}),accent:ac2.dataset.accent}; saveSettings(); render(); return; }
  const th=e.target.closest("[data-theme-set]"); if(th){ if(state.demo) exitDemoIfNeeded(); state.settings.ui={...(state.settings.ui||{}),mode:th.dataset.themeSet}; saveSettings(); render(); return; }
  const dr=e.target.closest("[data-delrule]"); if(dr){ state.settings.rules.splice(+dr.dataset.delrule,1); saveSettings(); render(); return; }
});
$("#fab").onclick=()=>editTx(null);
$("#addAcc").onclick=()=>editAcc(null);
$("#addGoal").onclick=()=>editGoal(null);
$("#mktRefresh").onclick=()=>refreshQuotes(false);
$("#pieOpen").onclick=()=>openPie();
document.getElementById("v-bil").addEventListener("click",e=>{
  const bn=e.target.closest("[data-bn]"); if(bn){ state.bil.n=+bn.dataset.bn; state.bil.sel=null; renderBilan(); return; }
  const bc=e.target.closest("[data-bc]"); if(bc){ const k=bc.dataset.bc||null; state.bil.cat = state.bil.cat===k?null:k; renderBilan(); if(bc.classList.contains("bcat")) document.getElementById("bilChart").scrollIntoView({behavior:"smooth",block:"center"}); return; }
  const bi=e.target.closest("[data-bi]"); if(bi){ const i=+bi.dataset.bi; state.bil.sel = state.bil.sel===i?null:i; renderBilan(); return; }
  const bg=e.target.closest("[data-bgo]"); if(bg&&(state.months[bg.dataset.bgo]||[]).length){ const prev=state.view; state.cur=bg.dataset.bgo; state.view="home"; render(); window.scrollTo(0,0); animateView(prev,"home"); }
});
$("#patCard").addEventListener("click",()=>openAlloc());
$("#patCard").addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); openAlloc(); } });
$("#newsRefresh").onclick=()=>refreshNews(false);
if($("#actuAll")) $("#actuAll").onclick=()=>Actu.open();
$("#addCat").onclick=()=>editCat(null);
$("#uiBox").addEventListener("change",e=>{ if(e.target.id!=="uName") return; if(state.demo) exitDemoIfNeeded(); state.settings.ui={...(state.settings.ui||{}),name:e.target.value.trim()}; saveSettings(); applyUI(); });
$("#prevM").onclick=()=>{ const [y,m]=state.cur.split("-").map(Number); const d=new Date(y,m-2,1); state.cur=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"); render(); };
$("#nextM").onclick=()=>{ const [y,m]=state.cur.split("-").map(Number); const d=new Date(y,m,1); state.cur=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"); render(); };
$("#q").addEventListener("input",e=>{ state.q=e.target.value; renderTx(); });
$("#startReal").onclick=()=>{ exitDemoIfNeeded(); render(); toast("C'est parti : ajoute ta première opération ou importe ton relevé"); };
$("#docIn").addEventListener("change",e=>{ const f=e.target.files[0]; e.target.value=""; if(f) handleDoc(f); });
$("#bankIn").addEventListener("change",e=>{ const fs=Array.from(e.target.files||[]); e.target.value=""; if(fs.length) importStatements(fs); });
document.addEventListener("click",e=>{ if(e.target.closest(".pasteBtn")) openPaste(); });
document.addEventListener("click",e=>{ const b=e.target.closest("[data-delpay]"); if(!b) return; state.settings.payslips.splice(+b.dataset.delpay,1); saveSettings(); renderSet(); });
$("#csvIn").addEventListener("change",e=>{ const f=e.target.files[0]; if(f) handleCSV(f).catch(()=>toast("Fichier illisible")); e.target.value=""; });
$("#jsonIn").addEventListener("change",async e=>{ const f=e.target.files[0]; e.target.value=""; if(!f) return;
  let o; try{ o=JSON.parse(await f.text()); }catch(_){ toast("Ce fichier n'est pas une sauvegarde valide"); return; }
  if(!o || !o.ct || !o.salt || !o.iv){ toast("Ce fichier n'est pas une sauvegarde chiffrée de Budget perso"); return; }
  openSheet(`<h2>Restaurer la sauvegarde</h2><p class="small muted" style="margin-top:10px">Entre le code PIN utilisé au moment de cette sauvegarde. Les données actuelles de cet appareil seront remplacées.</p>
    <div class="field"><input id="rPin" type="password" inputmode="numeric" placeholder="Code PIN de la sauvegarde" autocomplete="off"></div><p class="small" id="rErr" style="color:var(--or)"></p>
    <div class="field"><button class="btn block" id="rGo">Restaurer</button><button class="btn quiet block" id="rNo" style="margin-top:8px">Annuler</button></div>`,()=>{
    $("#rNo").onclick=closeSheet;
    $("#rGo").onclick=async()=>{ try{ const data=await Sec.open($("#rPin").value.trim(), o); localStorage.setItem(SEC_KEY, JSON.stringify({v:1,kdf:o.kdf,iter:o.iter,salt:o.salt,iv:o.iv,ct:o.ct}));
        closeSheet(); if(!Fid.rec()) Fid.clear(); state.demo=false; store.afterUnlock(data); Fid.render(); toast("Sauvegarde restaurée. Ton code PIN est maintenant celui de la sauvegarde."); }
      catch(_){ $("#rErr").textContent="Code incorrect pour cette sauvegarde."; } };
  }); });
$("#budList").addEventListener("change",e=>{ const i=e.target.closest("[data-bud]"); if(!i) return; if(state.demo) exitDemoIfNeeded(); const v=parseFloat(String(i.value).replace(/\s/g,"").replace(",",".")); if(isNaN(v)||v<=0) delete state.settings.budgets[i.dataset.bud]; else state.settings.budgets[i.dataset.bud]=v; saveSettings(); renderSet(); });
$("#expCsv").onclick=exportCSV;
$("#pinChange").onclick=()=>Lock.change();
$("#lockNow").onclick=()=>{ try{ sessionStorage.setItem("bp-nofid","1"); }catch(e){} location.reload(); };
Fid.render();
$("#avKey").addEventListener("change",e=>{ if(state.demo) exitDemoIfNeeded(); state.settings.avKey=e.target.value.trim(); saveSettings(); syncAv(); renderSet(); toast(state.settings.avKey?"Clé Alpha Vantage enregistrée":"Clé retirée"); }); $("#expJson").onclick=exportJSON;
$("#wipe").onclick=()=>openSheet(`<h2>Tout effacer ?</h2><p class="small muted">Toutes tes opérations, budgets, comptes et règles seront supprimés. Fais une sauvegarde avant si tu veux les garder.</p><div class="field"><button class="btn danger block" id="okWipe">Oui, tout effacer</button><button class="btn quiet block" id="noWipe" style="margin-top:8px">Annuler</button></div>`,()=>{
  $("#noWipe").onclick=closeSheet;
  $("#okWipe").onclick=()=>{ const ms=Object.keys(state.months); state.demo=false; const s=defaultSettings(); s.started=true; state.settings=s; state.months={}; ms.forEach(saveMonth); saveSettings(); closeSheet(); render(); toast("Tout a été effacé"); };
});
document.addEventListener("keydown",e=>{ if(e.key==="Escape") closeSheet(); });

/* ---------- Banque : synchronisation du Crédit Agricole ----------
   L'app appelle le serveur privé (Supabase), qui lit le compte via Enable Banking, en lecture seule.
   La clé APP_KEY est gardée chiffrée avec le reste des données. Elle n'est jamais écrite dans ce fichier. */
const BQ_URL="https://leapovocdvciwhybkwys.supabase.co/functions/v1/Banque/";
let bqBusy=false;
function bq(){ return state.settings.bank=state.settings.bank||{}; }
async function bqCall(route,body,key){
  let r;
  try{ r=await fetch(BQ_URL+route,{method:body?"POST":"GET",headers:{"x-app-key":key||bq().key||"",...(body?{"Content-Type":"application/json"}:{})},body:body?JSON.stringify(body):undefined,cache:"no-store",credentials:"omit"}); }
  catch(e){ throw new Error("Serveur injoignable. Vérifie ta connexion, puis le secret APP_URL dans Supabase."); }
  const d=await r.json().catch(()=>({}));
  if(!r.ok){ const err=new Error(d.erreur||("Le serveur a répondu "+r.status)); err.code=r.status; throw err; }
  return d;
}
const bqKey=(d,a,l)=>d+"|"+a.toFixed(2)+"|"+norm(l).replace(/[^A-Z0-9]/g,"");
const bqCle=c=>norm(c.nom).replace(/[^A-Z0-9]/g,"")+"-"+(c.fin||"");
function bqKind(c){ if(c.type==="CARD") return "card"; if(c.type==="SVGS"||/LIVRET|LDD|\bLEP\b|\bPEL\b|\bCEL\b|EPARGNE/.test(norm(c.nom))) return "epa"; if(c.type==="LOAN") return "pret"; return "cc"; }
function bqSolde(c){ const S=(c.soldes||[]).filter(s=>Number.isFinite(s.montant)); for(const k of ["CLBD","ITBD","XPCD","ITAV","CLAV"]){ const s=S.find(x=>x.type===k); if(s) return s.montant; } return S.length?S[0].montant:null; }
/* Rapproche un compte de la banque d'un compte de l'onglet Épargne */
function bqAccount(c){
  const L=state.settings.accounts||[], k=bqCle(c), hit=L.find(a=>a.bq===k); if(hit) return hit;
  const free=L.filter(a=>!a.bq && !(a.h||[]).length), n=norm(c.nom), kind=bqKind(c);
  const cand=kind==="epa" ? free.filter(a=>norm(a.n).length>2 && n.includes(norm(a.n))) : kind==="cc" ? free.filter(a=>/COURANT|CHEQUE|DEPOT/.test(norm(a.n))) : [];
  if(cand.length!==1) return null; cand[0].bq=k; return cand[0];
}
/* Ajoute les opérations sans créer de doublon. Renvoie le décompte. */
function bqMerge(comptes){
  const out={added:0,dup:0,merged:0,todo:0,wait:0,touched:new Set()};
  const all=[]; for(const m of Object.keys(state.months)) for(const t of state.months[m]) all.push(t);
  const gone=bq().gone||[];
  for(const c of comptes){
    if(bqKind(c)!=="cc") continue;
    const cle=bqCle(c), ops=[];
    for(const o of c.operations||[]){
      if(!o.definitif){ out.wait++; continue; }
      const a=Math.round(Number(o.montant)*100)/100, d=validDate(o.date);
      if(!d||!a||!Number.isFinite(a)||(o.devise&&o.devise!=="EUR")) continue;
      const l=String(o.libelle||"Opération").replace(/\s+/g," ").trim().slice(0,140)||"Opération";
      ops.push({d,a,l,bk:cle+"|"+bqKey(d,a,l),br:o.ref?cle+"|"+o.ref+"|"+a.toFixed(2):null,done:false});
    }
    // 1. déjà venues de la banque, ou supprimées par l'utilisateur : par référence, puis par contenu
    const known=all.filter(t=>t.bk).concat(gone).map(t=>({bk:t.bk,br:t.br,used:false}));
    for(const o of ops) if(o.br){ const k=known.find(x=>!x.used&&x.br===o.br); if(k){ k.used=o.done=true; out.dup++; } }
    for(const o of ops) if(!o.done){ const k=known.find(x=>!x.used&&x.bk===o.bk); if(k){ k.used=o.done=true; out.dup++; } }
    // 2. déjà importées d'un relevé ou d'une capture : même montant, même jour d'abord, puis à 3 jours près
    const old=all.filter(t=>!t.bk&&t.s==="csv");
    for(const max of [0,3]) for(const o of ops) if(!o.done){
      const t=old.filter(x=>!x.bk&&Math.abs(x.a-o.a)<.005&&dayDiff(x.d,o.d)<=max).sort((x,y)=>dayDiff(x.d,o.d)-dayDiff(y.d,o.d))[0];
      if(t){ t.bk=o.bk; if(o.br) t.br=o.br; o.done=true; out.dup++; out.touched.add(ym(t.d)); }
    }
    // 3. saisies à la main : on les complète ; sinon on ajoute
    const used=new Set();
    for(const o of ops) if(!o.done){
      const tw=findTwin({id:"",d:o.d,a:o.a},"man",used);
      if(tw){
        used.add(tw.id); const om=ym(tw.d), nm=ym(o.d), note=cleanLabel(tw.l);
        Object.assign(tw,{d:o.d,l:o.l,s:"csv",src:"banque",bk:o.bk}); if(o.br) tw.br=o.br; if(note) tw.note=note; if(!tw.c) tw.c=classify(o.l,o.a);
        if(om!==nm){ state.months[om]=state.months[om].filter(x=>x.id!==tw.id); (state.months[nm]=state.months[nm]||[]).push(tw); out.touched.add(om); }
        out.touched.add(nm); out.merged++; continue;
      }
      const t={id:uid(),d:o.d,l:o.l,a:o.a,c:classify(o.l,o.a),s:"csv",src:"banque",bk:o.bk}; if(o.br) t.br=o.br; if(!t.c) out.todo++;
      const m=ym(o.d); (state.months[m]=state.months[m]||[]).push(t); all.push(t); out.touched.add(m); out.added++;
    }
  }
  return out;
}
/* Une opération supprimée à la main ne doit pas revenir à la prochaine synchronisation */
function bqForget(t){ if(!t||!t.bk) return; const b=bq(); (b.gone=b.gone||[]).push({bk:t.bk,br:t.br||null}); saveSettings(); }

async function bqSync(){
  if(bqBusy) return; if(!bq().key){ bqSetup(); return; }
  bqBusy=true; renderBank();
  openSheet(`<h2>Synchronisation</h2><p class="small muted" style="margin:12px 0"><span class="spin"></span>Lecture de ton compte. La première fois, ça peut prendre une minute.</p>`);
  try{
    const b=bq(), last=b.last?new Date(b.last):null, days=last?(Date.now()-last)/864e5:999;
    const body=days>75?{complet:true}:{depuis:new Date(last-10*864e5).toISOString().slice(0,10)};
    const r=await bqCall("synchroniser",body);
    const before=JSON.stringify({settings:state.settings,months:state.months});
    const res=bqMerge(r.comptes||[]);
    const nb=bq(); nb.last=new Date().toISOString(); nb.expire=r.expire||nb.expire||null; nb.on=true; nb.pending=false;
    nb.comptes=(r.comptes||[]).map(c=>{ const a=bqAccount(c), s=bqSolde(c); if(a&&s!=null) a.bal=Math.round(s*100)/100; return {nom:String(c.nom||"Compte").slice(0,60),fin:c.fin||"",type:c.type||null,bal:s}; });
    snap(); res.touched.forEach(saveMonth); saveSettings();
    if(res.added||res.merged) state.cur=[...res.touched].sort().pop();
    const partial=(r.comptes||[]).some(c=>c.incomplet), card=(r.comptes||[]).some(c=>bqKind(c)==="card");
    render();
    openSheet(`<h2>Compte à jour</h2>
      <div class="tiles" style="margin-top:14px"><div class="tile"><div class="k">Ajoutées</div><div class="v" id="bqAdded">${res.added}</div></div><div class="tile"><div class="k">Déjà présentes</div><div class="v" id="bqDup">${res.dup}</div></div>${res.merged?`<div class="tile" style="grid-column:1/-1"><div class="k">Saisies à la main reconnues</div><div class="v">${res.merged}</div></div>`:""}</div>
      ${nb.comptes.length?`<div class="card" style="margin-top:12px">${bqRows(nb.comptes)}</div>`:""}
      <p class="small muted" style="margin:12px 2px 0">${res.todo?`${res.todo} opération${res.todo>1?"s":""} à classer. Classe-les une fois, l'app retiendra le marchand.`:"Tout est classé."}${res.wait?` ${res.wait} opération${res.wait>1?"s":""} en attente à la banque : elle${res.wait>1?"s":""} arrivera${res.wait>1?"ont":""} une fois validée${res.wait>1?"s":""}.`:""}${partial?" L'historique est très long : seule une partie a été lue.":""}${card?" Les cartes à débit différé ne sont pas détaillées, pour éviter de compter deux fois.":""}</p>
      <div class="field"><button class="btn block" id="bqOk">${res.todo?"Classer maintenant":"Voir le mois"}</button>${res.added||res.merged||res.touched.size?`<button class="btn quiet block" id="bqUndo" style="margin-top:8px">Annuler cet import</button>`:""}</div>`,()=>{
      $("#bqOk").onclick=()=>{ closeSheet(); state.view=res.todo?"tx":"home"; state.filter=res.todo?"__todo":"all"; render(); };
      const u=$("#bqUndo"); if(u) u.onclick=()=>{ const o=JSON.parse(before); state.settings=o.settings; state.months=o.months; saveSettings(); closeSheet(); render(); toast("Import annulé"); };
    });
  }catch(e){
    if(e.code===409){ bq().on=false; saveSettings(); }
    openSheet(`<h2>Synchronisation impossible</h2><p class="small muted" style="margin-top:10px" id="bqErr">${esc(e.message)}</p><div class="field">${e.code===409?`<button class="btn block" id="bqRe">Connecter ma banque</button>`:""}<button class="btn quiet block" id="bqNo" style="margin-top:8px">Fermer</button></div>`,()=>{ $("#bqNo").onclick=closeSheet; const x=$("#bqRe"); if(x) x.onclick=bqConnect; });
  }finally{ bqBusy=false; renderBank(); }
}
function bqSetup(){
  openSheet(`<h2>Relier ma banque</h2><p class="small muted" style="margin-top:10px">Colle la clé « Budget perso APP_KEY » enregistrée dans l'app Mots de passe. Elle est gardée chiffrée avec ton code PIN.</p>
    <div class="field"><label for="bqK">Clé APP_KEY</label><input id="bqK" type="password" autocomplete="off" autocapitalize="off" spellcheck="false"></div><p class="small" id="bqKErr" role="alert" style="color:var(--or);margin:8px 2px 0"></p>
    <div class="field"><button class="btn block" id="bqKOk">Continuer</button></div>`,()=>{
    $("#bqKOk").onclick=async()=>{ const k=$("#bqK").value.trim(), er=$("#bqKErr"); if(k.length<32){ er.textContent="Cette clé est trop courte. Copie-la en entier."; return; }
      $("#bqKOk").disabled=true; er.textContent="Vérification…";
      try{ const s=await bqCall("etat",null,k); if(state.demo) exitDemoIfNeeded(); const b=bq(); b.key=k; b.on=!!s.connecte; b.expire=s.expire||null; saveSettings(); render(); if(b.on) bqSync(); else bqConnect(); }
      catch(e){ er.textContent=e.code===401?"Ce n'est pas la même clé que dans Supabase.":e.message; $("#bqKOk").disabled=false; } }; });
}
async function bqConnect(){
  openSheet(`<h2>Choisis ta caisse</h2><p class="small muted" style="margin:12px 0"><span class="spin"></span>Chargement de la liste…</p>`);
  try{
    const L=((await bqCall("banques")).banques||[]).map(x=>x.nom).sort((a,b)=>a.localeCompare(b,"fr")); if(!L.length) throw new Error("Aucune caisse trouvée.");
    openSheet(`<h2>Choisis ta caisse</h2><div class="field"><label for="bqB">Caisse régionale</label><select id="bqB"><option value="">Choisir…</option>${L.map(n=>`<option ${n===bq().banque?"selected":""}>${esc(n)}</option>`).join("")}</select></div>
      <p class="small" id="bqBErr" role="alert" style="color:var(--or);margin:8px 2px 0"></p><div class="field"><button class="btn block" id="bqBOk">Continuer</button></div>`,()=>{
      $("#bqBOk").onclick=async()=>{ const n=$("#bqB").value, er=$("#bqBErr"); if(!n){ er.textContent="Choisis ta caisse dans la liste."; return; } $("#bqBOk").disabled=true; er.textContent="Préparation…";
        try{ const d=await bqCall("connecter",{banque:n}); if(!/^https:\/\//.test(d.url||"")) throw new Error("Adresse de connexion invalide.");
          const b=bq(); b.banque=n; b.pending=true; b.prev=b.expire||null; saveSettings();
          openSheet(`<h2>Autorise l'accès</h2><ol class="steps" style="margin-top:12px"><li>Touche le bouton et valide dans Ma Banque.</li><li>Vérifie qu'on te demande un accès à tes comptes, jamais un paiement.</li><li>Reviens ici : la synchronisation démarre toute seule.</li></ol>
            <div class="field"><a class="btn block" id="bqGo" href="${esc(d.url)}" target="_blank" rel="noopener noreferrer" style="text-align:center;text-decoration:none;display:block">Ouvrir le Crédit Agricole</a><button class="btn quiet block" id="bqDone" style="margin-top:8px">J'ai validé</button></div>`,()=>{ $("#bqDone").onclick=()=>bqCheck(true); });
        }catch(e){ er.textContent=e.message; $("#bqBOk").disabled=false; } }; });
  }catch(e){ openSheet(`<h2>Connexion impossible</h2><p class="small muted" style="margin-top:10px">${esc(e.message)}</p><div class="field"><button class="btn quiet block" id="bqNo">Fermer</button></div>`,()=>{ $("#bqNo").onclick=closeSheet; }); }
}
/* Au retour de la banque : vérifie si la nouvelle autorisation est arrivée, puis synchronise */
async function bqCheck(manual){
  if(!Sec.key||state.demo||bqBusy||!bq().key||!bq().pending) return;
  try{ const s=await bqCall("etat"), b=bq(); if(!b.pending) return;
    if(s.connecte && (s.expire||"")!==(b.prev||"")){ b.pending=false; b.on=true; b.expire=s.expire||null; b.last=null; saveSettings(); bqSync(); }
    else if(manual) toast("Pas encore reçu : termine la validation dans Ma Banque");
  }catch(e){ if(manual) toast(e.message); }
}
function bqOff(){
  openSheet(`<h2>Déconnecter ma banque ?</h2><p class="small muted" style="margin-top:10px">L'accès au compte est retiré. Les opérations déjà importées restent dans l'app.</p><div class="field"><button class="btn danger block" id="bqY">Déconnecter</button><button class="btn quiet block" id="bqN" style="margin-top:8px">Annuler</button></div>`,()=>{
    $("#bqN").onclick=closeSheet; $("#bqY").onclick=async()=>{ $("#bqY").disabled=true; try{ await bqCall("deconnecter",{}); const b=bq(); b.on=b.pending=false; b.expire=null; b.comptes=[]; saveSettings(); closeSheet(); render(); toast("Banque déconnectée"); }catch(e){ $("#bqY").disabled=false; toast(e.message); } }; });
}
function bqRows(L){ return L.map((c,i)=>{ const linked=(state.settings.accounts||[]).some(a=>a.bq===bqCle(c)); const k=bqKind(c);
  return `<div class="set-item"><span><b>${esc(prettyLabel(c.nom))}</b>${c.fin?` <span class="muted small">···${esc(c.fin)}</span>`:""}${linked||k==="card"||k==="pret"?"":`<br><button type="button" class="linkbtn" data-bqlink="${i}">Ajouter à mon patrimoine</button>`}</span><span style="font-family:var(--num)">${c.bal==null?"–":eur(c.bal,true)}</span></div>`; }).join(""); }
function renderBank(){
  renderSyncBtn();
  const box=document.getElementById("bankBox"); if(!box||!state.settings) return; const b=state.settings.bank||{};
  if(!b.key){ box.innerHTML=`<p class="small muted" style="margin:0">Relie ton Crédit Agricole pour récupérer tes opérations sans relevé. L'accès est en lecture seule : l'app ne peut faire aucun paiement.</p><button type="button" class="btn block" data-bq="setup">Relier ma banque</button>`; return; }
  const left=b.expire?Math.ceil((new Date(b.expire)-Date.now())/864e5):null, dead=left!=null&&left<=0, on=b.on&&!dead;
  box.innerHTML=`${on?`<div class="small muted">${b.last?"Dernière synchro : "+new Date(b.last).toLocaleString("fr-FR",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}):"Jamais synchronisé"}${left!=null?`<br>Autorisation valable encore ${left} jour${left>1?"s":""}`:""}</div>`:`<div class="small muted">${b.pending?"En attente de ta validation dans Ma Banque.":dead?"L'autorisation a expiré, reconnecte ta banque.":"Aucune banque connectée."}</div>`}
    ${on&&(b.comptes||[]).length?`<div>${bqRows(b.comptes)}</div>`:""}
    ${on?`<button type="button" class="btn block" data-bq="sync" ${bqBusy?"disabled":""}>Synchroniser</button>`:`<button type="button" class="btn block" data-bq="connect">Connecter ma banque</button>`}
    <div class="row" style="gap:8px;flex-wrap:wrap">${b.pending?`<button type="button" class="btn sm quiet" data-bq="check">J'ai validé</button>`:""}${on?`<button type="button" class="btn sm quiet" data-bq="connect">Renouveler l'accès</button><button type="button" class="btn sm quiet" data-bq="off">Déconnecter</button>`:""}<button type="button" class="btn sm quiet" data-bq="setup">Changer la clé</button></div>`;
}
document.addEventListener("click",e=>{
  const x=e.target.closest("[data-bq]"); if(x){ ({setup:bqSetup,sync:bqSync,connect:bqConnect,check:()=>bqCheck(true),off:bqOff})[x.dataset.bq](); return; }
  const l=e.target.closest("[data-bqlink]"); if(l){ const c=(bq().comptes||[])[+l.dataset.bqlink]; if(!c) return; const a={id:uid(),n:prettyLabel(c.nom),cap:0,bal:Math.round((c.bal||0)*100)/100,bq:bqCle(c)}; state.settings.accounts.push(a); snap(); saveSettings(); l.remove(); render(); toast("Compte ajouté à ton patrimoine"); }
});
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) setTimeout(()=>bqCheck(false),400); });

/* ---------- Démarrage ---------- */
loadDemo(); render();
store.init();
})();

/* ---------- Installation hors connexion ---------- */
if("serviceWorker" in navigator && location.protocol==="https:"){ window.addEventListener("load",()=>{ navigator.serviceWorker.register("sw.js").catch(()=>{}); }); }
