
;
// /assets/languages.js
'use strict';
(()=>{
const supported=['en','fr','es','ar','pt','de','it','nl','zh','ja','hi'];let language='en',catalog={},scheduled=false;
try{const saved=localStorage.getItem('relay.language.v1');if(supported.includes(saved))language=saved}catch{}
const sources=new WeakMap(),attributes=new WeakMap();
const safeIDs=['title','subtitle','crumb','loginBtn','workspaceLabel','tableTitle','trackSubmit','refreshStatus'];
function t(text){return catalog[text]?.[language]||text}
function paintText(node){const value=node.nodeValue,old=sources.get(node);let original=old&&value===old.last?old.original:value;const trimmed=original.trim();if(!catalog[trimmed])return;const next=original.replace(trimmed,t(trimmed));sources.set(node,{original,last:next});if(value!==next)node.nodeValue=next}
function apply(){document.documentElement.lang=language;document.documentElement.dir=language==='ar'?'rtl':'ltr';
 document.querySelectorAll('[data-relay-ui],[data-relay-enum],#stats,#opsQueue,#newShipmentBtn,.enhanced-route-info small,.mapbox-map-switch button,'+safeIDs.map(id=>'#'+id).join(',')).forEach(el=>{if(el.closest('[data-relay-no-translate],script,style,textarea'))return;const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node;while(node=walker.nextNode())paintText(node)});
 document.querySelectorAll('[data-relay-attributes]').forEach(el=>{let record=attributes.get(el)||{};for(const name of ['placeholder','aria-label','title']){const current=el.getAttribute(name);if(!current)continue;const old=record[name],original=old&&current===old.last?old.original:current;if(!catalog[original])continue;const next=t(original);record[name]={original,last:next};if(current!==next)el.setAttribute(name,next)}attributes.set(el,record)});
 document.querySelectorAll('[data-relay-language]').forEach(el=>{el.value=language;el.setAttribute('aria-label',t('Language'))});
}
function queue(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;apply()})}
function setLanguage(value){if(!supported.includes(value))return;language=value;try{localStorage.setItem('relay.language.v1',value)}catch{}apply();window.dispatchEvent(new CustomEvent('relay:language',{detail:{language}}))}
window.RelayI18n={t,apply,setLanguage,get language(){return language}};
function boot(){const holder=document.createElement('div');holder.className='relay-language';holder.innerHTML='<select data-relay-language aria-label="Language" dir="ltr"><option value="en" lang="en">English</option><option value="fr" lang="fr">Français</option><option value="es" lang="es">Español</option><option value="ar" lang="ar">العربية</option><option value="pt" lang="pt">Português</option><option value="de" lang="de">Deutsch</option><option value="it" lang="it">Italiano</option><option value="nl" lang="nl">Nederlands</option><option value="zh" lang="zh">简体中文</option><option value="ja" lang="ja">日本語</option><option value="hi" lang="hi">हिन्दी</option></select>';holder.title='Interface labels only. Shipment notes remain as entered.';holder.setAttribute('data-relay-attributes','');const target=document.querySelector('.nav-tools')||document.querySelector('main .topbar .right')||document.querySelector('main .topbar')||document.querySelector('header');(target||document.body).append(holder);holder.querySelector('select').addEventListener('change',e=>setLanguage(e.target.value));
 new MutationObserver(queue).observe(document.body,{childList:true,characterData:true,subtree:true});
 apply();fetch('/assets/languages.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('Unavailable');return r.json()}).then(data=>{catalog=data;apply()}).catch(()=>{holder.title='Translations unavailable. English labels remain available.'});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();


;
// /assets/livechat.js
"use strict";
(() => {
  // Smartsupp supplies its own chat widget. No custom launcher/settings UI.
  const initialChatOff =
    new URL(location.href).searchParams.get("relay_chat") === "off";
  async function boot() {
    try {
      let optedOut = initialChatOff;
      try {
        optedOut ||= sessionStorage.getItem("relay.chat.disabled.v1") === "1";
      } catch {}
      if (optedOut || window.__relaySmartsuppStarted) return;
      const response = await fetch("/api/site-tools", {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!response.ok) return;
      const config = await response.json();
      if (
        !config.smartsupp_key ||
        (location.pathname.startsWith("/admin") &&
          !config.smartsupp_admin_enabled) ||
        window.__relaySmartsuppStarted
      )
        return;
      window.__relaySmartsuppStarted = true;
      window._smartsupp = {
        ...(window._smartsupp || {}),
        key: config.smartsupp_key,
      };
      if (!window.smartsupp) {
        const stub = function () {
          stub._.push(arguments);
        };
        stub._ = [];
        window.smartsupp = stub;
      }
      window.smartsupp("analyticsConsent", false);
      window.smartsupp("marketingConsent", false);
      // Recording/privacy settings still require review in the provider dashboard.
      const script = document.createElement("script");
      script.src = "https://www.smartsuppchat.com/loader.js?";
      script.async = true;
      script.charset = "utf-8";
      script.referrerPolicy = "origin";
      script.dataset.relaySmartsupp = "true";
      script.onerror = () => {
        script.remove();
        console.warn("Optional live chat could not load.");
      };
      document.head.append(script);
    } catch {
      /* Optional chat must never prevent tracking or administrator sign-in. */
    }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();


;
// /assets/demo-data.js
'use strict';
(()=>{
const sample=[
{id:'RLY-DEMO-20481',recipient:'Amara Johnson',recipient_email:'amara@example.com',origin:'Lagos',origin_country:'Nigeria',destination:'London',destination_country:'United Kingdom',weight:24.5,mode:'air',source:'own_network',status:'in_transit',estimated_delivery:'2026-10-25'},
{id:'RLY-DEMO-20480',recipient:'Nordic Trade Ltd.',recipient_email:'logistics@example.com',origin:'Shanghai',origin_country:'China',destination:'Rotterdam',destination_country:'Netherlands',weight:12400,mode:'sea',source:'own_network',status:'customs_clearance',estimated_delivery:'2026-11-08'},
{id:'RLY-DEMO-20479',recipient:'David Okonkwo',recipient_email:'david@example.com',origin:'New York',origin_country:'United States',destination:'Dubai',destination_country:'United Arab Emirates',weight:8.2,mode:'air',source:'partner',carrier:'FedEx',external_tracking:'DEMO-NOT-A-REAL-TRACKING-NUMBER',status:'delivered',estimated_delivery:'2026-10-21'},
{id:'RLY-DEMO-20478',recipient:'Maison Atelier',recipient_email:'orders@example.com',origin:'Paris',origin_country:'France',destination:'Berlin',destination_country:'Germany',weight:360,mode:'land',source:'own_network',status:'out_for_delivery',estimated_delivery:'2026-10-23'},
{id:'RLY-DEMO-20477',recipient:'Grace Eze',recipient_email:'grace@example.com',origin:'Singapore',origin_country:'Singapore',destination:'Accra',destination_country:'Ghana',weight:85,mode:'multimodal',source:'own_network',status:'booked',estimated_delivery:'2026-11-02'},
{id:'RLY-DEMO-20476',recipient:'Atlas Industries',recipient_email:'atlas@example.com',origin:'Hamburg',origin_country:'Germany',destination:'Cape Town',destination_country:'South Africa',weight:8200,mode:'sea',source:'own_network',status:'on_hold',estimated_delivery:null}
];
function makeSamples(){const rows=sample.map(s=>({...s,tracking_token:'demo-'+s.id,created_at:'2026-10-20T09:00:00Z',updated_at:'2026-10-22T10:30:00Z',events:[{status:'booked',location:s.origin_country,public_note:'Shipment registered with Relay',created_at:'2026-10-20T09:00:00Z'},...(s.status!=='booked'?[{status:s.status,location:s.status==='delivered'?s.destination_country:s.origin_country,public_note:'Sample tracking milestone — demonstration only',created_at:'2026-10-22T10:30:00Z'}]:[])]}));const s=rows.find(s=>s.id==='RLY-DEMO-20481');Object.assign(s.events[0],{latitude:6.5244,longitude:3.3792,map_public:true,location:'Lagos demo hub'});Object.assign(s.events[1],{latitude:51.5074,longitude:-0.1278,map_public:true,location:'London demo hub'});Object.assign(s,{category:'parcel',route_origin_label:'Lagos demo hub',route_origin_lat:6.5244,route_origin_lon:3.3792,route_destination_label:'London demo hub',route_destination_lat:51.5074,route_destination_lon:-0.1278,route_public:true});return rows}

window.relayDemoSeed=makeSamples;
})();


;
// /assets/interface.js
'use strict';
(()=>{
const paths={
'menu':'<path d="M4 6h16M4 12h16M4 18h16"/>',
'x':'<path d="m6 6 12 12M6 18 18 6"/>',
'layout':'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
'package':'<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 5v10l9 5 9-5V8M12 13v10M7 6l10 6"/>',
'globe':'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
'alert':'<path d="m12 3 10 18H2L12 3Zm0 6v5m0 3v1"/>',
'wallet':'<path d="M20 8V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h16v11H5a3 3 0 0 1-3-3V6m14 6h5v5h-5v-5Z"/>',
'bank':'<path d="m3 8 9-5 9 5H3Zm1 13h16M6 11v6m6-6v6m6-6v6M2 21h20"/>',
'credit-card':'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 10h20m-15 6h3"/>',
'check':'<path d="m5 12 4 4L19 6"/>',
'check-circle':'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
'clock':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
'pause':'<path d="M8 5v14M16 5v14"/>',
'customs':'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2m-6 7h6m-6 4 2 2 4-4"/>',
'arrow-up-right':'<path d="M7 17 17 7M7 7h10v10"/>',
'arrow-right':'<path d="M4 12h16m-6-6 6 6-6 6"/>',
'arrow-left':'<path d="M20 12H4m6-6-6 6 6 6"/>',
'chevron-down':'<path d="m6 9 6 6 6-6"/>',
'plus':'<path d="M12 4v16M4 12h16"/>',
'download':'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
'file':'<path d="M14 2H5v20h14V7l-5-5Zm0 0v6h5M8 13h8m-8 4h6"/>',
'search':'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
'shield':'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',
'help':'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4m0 3v1"/>',
'plane':'<path d="m22 2-7 20-4-9-9-4L22 2ZM11 13l6-6"/>',
'ship':'<path d="M5 13V6h14v7M9 6V3h6v3m-3 4v10M2 14l10-4 10 4-4 6H6l-4-6Zm0 8c2-2 4-2 6 0 2-2 4-2 6 0 2-2 4-2 6 0"/>',
 'truck':'<path d="M2 5h12v12H2V5Zm12 5h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
'route':'<circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 5h9a4 4 0 0 1 0 8H8a4 4 0 0 0 0 8h9"/>',
'activity':'<path d="M2 12h5l3-9 4 18 3-9h5"/>',
'copy':'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
'refresh':'<path d="M20 7v5h-5M4 17v-5h5M5 8a8 8 0 0 1 13-3l2 3M4 16l2 3a8 8 0 0 0 13-3"/>'
};
window.relayIcon=(name,size=18)=>`<svg class="relay-icon" width="${Number(size)||18}" height="${Number(size)||18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.package}</svg>`;
function paint(){document.querySelectorAll('[data-icon]').forEach(el=>{const name=el.getAttribute('data-icon');el.removeAttribute('data-icon');el.innerHTML=window.relayIcon(name)})}
let queued=false;new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;paint()})}}).observe(document.documentElement,{childList:true,subtree:true});
paint();
let previousFocus=null,oldOverflow='';
const mobile=window.matchMedia('(max-width: 800px)');
function drawer(open){const aside=document.getElementById('adminSidebar'),toggle=document.getElementById('mobileMenu');if(!aside||!toggle)return;open=Boolean(open&&mobile.matches);if(open&&!document.body.classList.contains('drawer-open')){previousFocus=document.activeElement;oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden'}document.body.classList.toggle('drawer-open',open);toggle.setAttribute('aria-expanded',String(open));const backdrop=document.getElementById('sidebarBackdrop');if(backdrop)backdrop.hidden=!open;const main=document.querySelector('body:not([data-page]) main');if(main)main.inert=open;if(open){aside.setAttribute('role','dialog');aside.setAttribute('aria-modal','true');aside.setAttribute('aria-label','Admin navigation');aside.removeAttribute('inert');document.getElementById('closeSidebar')?.focus()}else{aside.removeAttribute('role');aside.removeAttribute('aria-modal');aside.removeAttribute('aria-label');if(mobile.matches)aside.setAttribute('inert','');else aside.removeAttribute('inert');document.body.style.overflow=oldOverflow;if(previousFocus&&document.contains(previousFocus))previousFocus.focus();previousFocus=null}}
window.relayDrawer=drawer;
function setup(){document.getElementById('mobileMenu')?.addEventListener('click',()=>drawer(!document.body.classList.contains('drawer-open')));document.getElementById('closeSidebar')?.addEventListener('click',()=>drawer(false));document.getElementById('sidebarBackdrop')?.addEventListener('click',()=>drawer(false));document.getElementById('adminSidebar')?.addEventListener('click',e=>{if(e.target.closest('button.nav,a,.help button'))drawer(false)});if(mobile.matches)document.getElementById('adminSidebar')?.setAttribute('inert','');}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
mobile.addEventListener('change',()=>drawer(false));
document.addEventListener('keydown',e=>{if(!document.body.classList.contains('drawer-open'))return;if(e.key==='Escape'){e.preventDefault();drawer(false)}if(e.key==='Tab'){const elements=Array.from(document.querySelectorAll('#adminSidebar button:not([disabled]),#adminSidebar a[href]')).filter(el=>el.getClientRects().length);if(!elements.length)return;const first=elements[0],last=elements[elements.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
})();


;
// /assets/payments.js
"use strict";
(() => {
  const e = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const label = (v) =>
    String(v || "")
      .replaceAll("_", " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  const active = (p) =>
    p.activated_at && ["requested", "submitted"].includes(p.status);
  const blocked = (s) =>
    (s.payments || []).some((p) => active(p) && p.blocks_progress);
  const stamp = () => new Date().toISOString();
  function rows() {
    let list;
    try {
      list = JSON.parse(localStorage.getItem("relayGlobalDemoV1"));
    } catch {}
    if (Array.isArray(list)) {
      if (typeof shipments !== "undefined") shipments = list;
      return list;
    }
    if (typeof shipments !== "undefined") return shipments;
    return window.relayDemoSeed?.() || [];
  }
  function save(list) {
    localStorage.setItem("relayGlobalDemoV1", JSON.stringify(list));
  }
  async function request(path, data) {
    const r = await fetch("/api" + path, {
      credentials: "same-origin",
      method: data ? "POST" : "GET",
      cache: "no-store",
      ...(!data ? { signal: AbortSignal.timeout(20000) } : {}),
      headers: { "Content-Type": "application/json", "X-Relay-Client": "web" },
      ...(data ? { body: JSON.stringify(data) } : {}),
    });
    const d = await r.json();
    if (!r.ok)
      throw Error(
        typeof d.detail === "string"
          ? d.detail
          : d.detail?.message || JSON.stringify(d.detail) || "Request failed.",
      );
    return d;
  }
  async function call(sid, isDemo, admin, action = "", data = null, pid = "") {
    if (!isDemo)
      return request(
        (admin ? "/shipments/" : "/track/") +
          encodeURIComponent(sid) +
          "/payments" +
          (pid ? "/" + encodeURIComponent(pid) : "") +
          (action ? "/" + action : ""),
        data,
      );
    const list = rows(),
      s = list.find(
        (s) =>
          s.id.toUpperCase() === sid.toUpperCase() || s.tracking_token === sid,
      );
    if (!s) throw Error("Demo shipment not found.");
    s.payments = s.payments || [];
    if (!data)
      return {
        items: s.payments.filter((p) => admin || p.activated_at),
        blocking: blocked(s),
        currencies: [
          "USD",
          "GBP",
          "EUR",
          "NGN",
          "CAD",
          "AUD",
          "AED",
          "CNY",
          "JPY",
          "CHF",
          "ZAR",
          "SGD",
          "GHS",
          "KES",
        ],
      };
    const now = stamp();
    let p = s.payments.find((p) => p.id === pid);
    if (!pid) {
      if (s.status === "cancelled")
        throw Error("Cancelled shipments cannot request payment.");
      if (
        s.status === "delivered" &&
        (data.blocks_progress || data.activate_at)
      )
        throw Error(
          "Delivered shipments allow only immediate non-blocking requests.",
        );
      if (s.payments.length >= 50) throw Error("Request limit reached.");
      p = {
        ...data,
        id: "PAY-DEMO-" + crypto.randomUUID().slice(0, 8),
        amount: Number(data.amount).toFixed(2),
        status: "requested",
        activated_at:
          !data.activate_at || data.activate_at === s.status ? now : null,
        created_at: now,
        updated_at: now,
        submissions: [],
        public_message: "",
        method: "manual_transfer",
      };
      p.transfer_memo = p.id;
      s.payments.unshift(p);
    } else if (!p) throw Error("Payment request not found.");
    else if (action === "submit") {
      if (!active(p) || s.status === "cancelled")
        throw Error("This request is not accepting references.");
      if (p.status === "submitted")
        throw Error("A reference is already under review.");
      p.submissions.unshift({
        id: crypto.randomUUID(),
        reference: data.reference,
        note: data.note,
        status: "submitted",
        created_at: now,
      });
      p.status = "submitted";
      p.public_message =
        "Reference received. Awaiting manual verification; this is not payment confirmation.";
      p.updated_at = now;
    } else if (action === "review") {
      if (p.updated_at !== data.expected_updated_at)
        throw Error("This request changed. Reopen payments and review again.");
      if (
        data.confirmation !== data.action.toUpperCase() ||
        data.review_note.trim().length < 5
      )
        throw Error(
          "Enter the exact confirmation and a meaningful review note.",
        );
      if (
        ["verified", "cancelled"].includes(p.status) ||
        (data.action !== "cancel" && p.status !== "submitted")
      )
        throw Error("This request can no longer be reviewed.");
      if (data.action === "reject" && data.public_message.trim().length < 5)
        throw Error("Explain the rejection to the customer.");
      p.status = {
        verify: "verified",
        reject: "requested",
        cancel: "cancelled",
      }[data.action];
      p.updated_at = now;
      p.public_message =
        data.public_message ||
        (data.action === "verify"
          ? "Payment verified manually by Relay."
          : "This payment request has been cancelled. Do not transfer funds.");
      if (data.action === "verify") p.verified_at = now;
      const sub = p.submissions.find((x) => x.status === "submitted");
      if (sub)
        Object.assign(sub, {
          status: {
            verify: "verified",
            reject: "rejected",
            cancel: "cancelled",
          }[data.action],
          reviewed_at: now,
          review_note: data.review_note,
        });
    }
    s.updated_at = now;
    save(list);
    return p;
  }
  function assertProgress(s, status) {
    if (
      status !== s.status &&
      !["on_hold", "cancelled"].includes(status) &&
      blocked(s)
    )
      throw Error(
        "Payment verification is required before this shipment can advance. Verify or cancel its blocking payment request first.",
      );
  }
  function afterStatus(s, status) {
    for (const p of s.payments || []) {
      if (!["requested", "submitted"].includes(p.status)) continue;
      if (status === "cancelled") {
        p.status = "cancelled";
        p.public_message = "Shipment cancelled. No automatic refund is issued.";
        p.updated_at = stamp();
        for (const sub of p.submissions || [])
          if (sub.status === "submitted") sub.status = "cancelled";
      } else if (!p.activated_at && p.activate_at === status) {
        p.activated_at = stamp();
        p.updated_at = stamp();
      }
    }
  }
  function card(p, admin = false) {
    const scheduled = !p.activated_at;
    return `<article class="pay-card" data-payment="${e(p.id)}"><div class="pay-card-top"><div><h4 class="pay-title">${e(p.title)}</h4><div class="pay-amount">${e(p.currency)} ${e(p.amount)}</div></div><span class="pay-tag ${scheduled ? "scheduled" : e(p.status)}">${relayIcon(scheduled ? "clock" : p.status === "verified" ? "check-circle" : p.status === "submitted" ? "clock" : "wallet", 13)} ${scheduled ? "Scheduled" : p.status === "submitted" ? "Awaiting verification" : p.status === "verified" ? "Verified" : label(p.status)}</span></div><div class="pay-gate ${!p.blocks_progress ? "clear" : ""}">${relayIcon(p.blocks_progress ? "pause" : "shield", 13)} <span>${["verified", "cancelled"].includes(p.status) ? "Resolved request · no longer holds shipment progress." : p.blocks_progress ? "Blocks further shipment progress until verified or cancelled." : "Informational request · does not block shipment progress."}${scheduled ? " Activates when " + e(label(p.activate_at)) + " is published." : ""}</span></div>${p.public_message ? `<div class="pay-public-message">${e(p.public_message)}</div>` : ""}${p.status === "requested" || admin ? `<div class="pay-bank"><div><label>Payee</label><strong>${e(p.payee_name)}</strong></div><div><label>Bank / transfer provider</label><strong>${e(p.bank_name)}</strong></div><div class="wide"><label>Account / transfer details</label><strong>${e(p.account_details)}</strong></div><div class="wide"><label>Payment memo</label><strong>${e(p.transfer_memo || p.id)}</strong></div><div class="wide"><label>Instructions</label><div class="pay-instructions">${e(p.instructions)}</div></div></div>` : ""}<div class="pay-meta"><span>${e(p.id)}</span>${p.verified_at ? "<span>Verified " + e(new Date(p.verified_at).toLocaleString()) + "</span>" : ""}</div>${!admin && p.status === "requested" ? `<div class="pay-actions"><span class="pay-info">Transfer the exact amount using your bank, then submit your reference. Relay does not collect funds on this page.</span><button class="button primary" data-submit-payment="${e(p.id)}">${relayIcon("bank", 15)} Submit transfer reference</button></div>` : ""}</article>`;
  }
  window.RelayPayments = {
    call,
    card,
    assertProgress,
    afterStatus,
    blocked,
    escape: e,
  };
  let context = null,
    generation = 0;
  async function show(ctx, force = false) {
    const root = document.getElementById("trackingResult");
    if (!root) return;
    const changed =
      !context ||
      context.reference !== ctx.reference ||
      context.demo !== ctx.demo;
    if (changed) {
      generation++;
      document.getElementById("payDialog")?.close();
    }
    context = ctx;
    const version = generation;
    let section = root.querySelector("#customerPayments");
    if (section && section.dataset.shipmentReference !== ctx.reference) {
      section.remove();
      section = null;
    }
    if (!section) {
      section = document.createElement("section");
      section.id = "customerPayments";
      section.className = "pay-section";
      section.dataset.shipmentReference = ctx.reference;
      section.setAttribute("aria-label", "Milestone payments");
      section.innerHTML =
        '<div class="pay-section-heading"><div><h3>Pay as your shipment moves.</h3><p>Manual transfers, requested at the right milestones. Only Relay administrators can verify received funds.</p></div><button type="button" class="button ghost" data-refresh-payments>Refresh payments</button></div><p class="pay-refresh-status" data-pay-status role="status" aria-live="polite">Checking milestone payments…</p><div data-pay-content></div>';
      root.append(section);
      section.querySelector("[data-refresh-payments]").onclick = () =>
        show(context, true);
    }
    if (section._paymentLoading) {
      if (force) section._paymentRefreshAgain = true;
      return;
    }
    if (!force && Date.now() - (section._lastPaymentAttempt || 0) < 1000)
      return;
    section._lastPaymentAttempt = Date.now();
    section._paymentLoading = true;
    section.setAttribute("aria-busy", "true");
    const button = section.querySelector("[data-refresh-payments]"),
      status = section.querySelector("[data-pay-status]");
    button.disabled = true;
    if (force) status.textContent = "Refreshing payment information…";
    try {
      const data = await call(ctx.reference, ctx.demo, false);
      if (version !== generation || !section.isConnected) return;
      const fingerprint = JSON.stringify([ctx.demo, data.blocking, data.items]);
      if (fingerprint !== section._paymentFingerprint) {
        section.querySelector("[data-pay-content]").innerHTML =
          `${ctx.demo ? '<div class="pay-warning"><strong>Demo only — do not send money.</strong> Requests and reviews are simulated in this browser. No real funds move.</div>' : ""}${data.blocking ? '<div class="pay-warning">A payment request is holding further shipment progress. Submitting a reference alone does not release the hold; Relay must verify the transfer.</div>' : ""}${data.items.length ? data.items.map((p) => card(p)).join("") : '<div class="pay-empty">No published payment requests for this shipment. Any future milestone requests appear here when activated.</div>'}<div class="pay-safety">Confirm unfamiliar or changed banking instructions with your known Relay contact before transferring. Never send passwords, PINs, card numbers or one-time codes. Anyone with your private tracking link can view these payment instructions.</div>`;
        section._paymentFingerprint = fingerprint;
        section.querySelectorAll("[data-submit-payment]").forEach(
          (b) =>
            (b.onclick = () =>
              submitDialog(
                ctx,
                data.items.find((p) => p.id === b.dataset.submitPayment),
              )),
        );
      }
      status.classList.remove("pay-error");
      const message =
        "Payment information up to date · checks automatically every 15 seconds.";
      if (status.textContent !== message) status.textContent = message;
    } catch (err) {
      if (version === generation && section.isConnected) {
        status.classList.add("pay-error");
        status.textContent =
          (section._paymentFingerprint
            ? "Could not refresh payments. Displayed information may be out of date. "
            : "Could not load payment information. ") +
          err.message +
          " Use Refresh payments to retry.";
      }
    } finally {
      section._paymentLoading = false;
      section.removeAttribute("aria-busy");
      button.disabled = false;
      if (section._paymentRefreshAgain) {
        section._paymentRefreshAgain = false;
        if (section.isConnected && version === generation) show(context, true);
      }
    }
  }

  function submitDialog(ctx, p) {
    if (document.getElementById("payDialog")?.open) return;
    const dialog = document.createElement("dialog");
    dialog.className = "pay-customer-dialog";
    dialog.id = "payDialog";
    dialog.innerHTML = `<h2>Tell us about your transfer.</h2><p>${e(p.title)}</p><div class="pay-amount">${e(p.currency)} ${e(p.amount)}</div><div class="pay-warning">${ctx.demo ? "Demo only. Do not send real money." : "Only submit after completing your bank transfer."} A reference is not proof of payment. Relay will check actual receipt before marking this request verified.</div><form class="pay-customer-form"><label for="transferReference">Bank transfer reference</label><input data-relay-attributes id="transferReference" name="reference" required minlength="3" maxlength="120" autocomplete="off" placeholder="Reference from your transfer confirmation"><label for="transferNote">Note to Relay (optional)</label><textarea data-relay-attributes id="transferNote" name="note" maxlength="300" rows="2" placeholder="Do not include bank passwords or sensitive details."></textarea><div class="pay-error" role="alert" hidden></div><div class="actions"><button class="button" type="button" data-close><span data-relay-ui>Cancel</span></button><button class="button primary" type="submit">Submit reference</button></div></form>`;
    document.body.appendChild(dialog);
    let busy = false;
    dialog.addEventListener("cancel", (event) => {
      if (busy) event.preventDefault();
    });
    dialog.addEventListener("close", () => dialog.remove());
    dialog.querySelector("[data-close]").onclick = () => dialog.close();
    dialog.querySelector("form").onsubmit = async (event) => {
      event.preventDefault();
      busy = true;
      dialog.querySelectorAll("button").forEach((b) => (b.disabled = true));
      try {
        await call(
          ctx.reference,
          ctx.demo,
          false,
          "submit",
          Object.fromEntries(new FormData(event.target)),
          p.id,
        );
        dialog.close();
        if (context?.reference === ctx.reference) await show(ctx, true);
      } catch (err) {
        const error = dialog.querySelector(".pay-error");
        error.hidden = false;
        error.textContent = err.message;
      } finally {
        busy = false;
        dialog.querySelectorAll("button").forEach((b) => (b.disabled = false));
      }
    };
    dialog.showModal();
  }
  window.addEventListener("relay:shipment", (event) => show(event.detail));
  function poll(force = false) {
    if (
      !document.hidden &&
      context &&
      document.getElementById("customerPayments")?.dataset.shipmentReference ===
        context.reference
    )
      show(context, force);
  }
  let paymentTimer;
  function startPolling() {
    clearInterval(paymentTimer);
    paymentTimer = setInterval(() => poll(), 15000);
  }
  startPolling();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) poll(true);
  });
  window.addEventListener("pagehide", () => clearInterval(paymentTimer));
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      startPolling();
      poll(true);
    }
  });
  window.addEventListener("storage", (event) => {
    if (event.key === "relayGlobalDemoV1" && context?.demo) poll(true);
  });
})();


;
// /assets/customer.js
"use strict";
(() => {
  const $ = (id) => document.getElementById(id),
    esc = (s) =>
      String(s ?? "").replace(
        /[&<>"']/g,
        (c) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[c],
      );
  const label = (s) =>
    String(s || "")
      .replaceAll("_", " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  const paths = {
    plane: '<path d="m22 2-7 20-4-9-9-4L22 2ZM11 13l6-6"/>',
    ship: '<path d="M5 13V6h14v7M9 6V3h6v3m-3 4v10M2 14l10-4 10 4-4 6H6l-4-6Zm0 8c2-2 4-2 6 0 2-2 4-2 6 0 2-2 4-2 6 0"/>',
    truck:
      '<path d="M2 5h12v12H2V5Zm12 5h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
    globe:
      '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    calendar:
      '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h3"/>',
    doc: '<path d="M14 2H5v20h14V7l-5-5Zm0 0v6h5M8 13h8m-8 4h6"/>',
    refresh:
      '<path d="M20 7v5h-5M4 17v-5h5M5 8a8 8 0 0 1 13-3l2 3M4 16l2 3a8 8 0 0 0 13-3"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4m0 3v1"/>',
  };
  const icon = (k) =>
    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[k] || paths.globe}</svg>`;
  const modeIcon = (m) =>
    icon({ land: "truck", sea: "ship", air: "plane" }[m] || "globe");
  let config = {},
    demo = false,
    reference = "",
    current = null,
    inFlight = false,
    toastTimer,
    refreshTimer;
  function toast(t) {
    $("toast").textContent = t;
    $("toast").classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").classList.add("hidden"), 5000);
  }
  async function api(path, signal) {
    const r = await fetch("/api" + path, {
      cache: "no-store",
      signal: signal || AbortSignal.timeout(20000),
      credentials: "same-origin",
    });
    let d;
    try {
      d = await r.json();
    } catch {
      throw Error(
        "Tracking is temporarily unavailable. Please try again shortly.",
      );
    }
    if (!r.ok)
      throw Error(
        typeof d.detail === "string"
          ? d.detail
          : "Tracking is temporarily unavailable. Please try again shortly.",
      );
    return d;
  }
  function normalized(value) {
    let s = value.trim();
    if (/^https?:\/\//i.test(s)) {
      try {
        s = new URL(s).searchParams.get("ref") || "";
      } catch {
        s = "";
      }
    }
    if (!s || s.length > 100)
      throw Error(
        "Enter a valid Relay tracking number or private tracking link.",
      );
    return s;
  }
  function demoRows() {
    try {
      const list = JSON.parse(
        localStorage.getItem("relayGlobalDemoV1") || "null",
      );
      if (Array.isArray(list) && list.length) return list;
    } catch {}
    return window.relayDemoSeed ? window.relayDemoSeed() : [];
  }
  function publicCopy(s) {
    return {
      id: s.id,
      estimated_arrival_at: s.estimated_arrival_at,
      category: s.category,
      status: s.status,
      mode: s.mode,
      source: s.source,
      carrier: s.carrier,
      origin_country: s.origin_country,
      destination_country: s.destination_country,
      estimated_delivery: s.estimated_delivery,
      updated_at: s.updated_at,
      events: (s.events || []).map((e) => ({
        status: e.status,
        location: e.location,
        public_note: e.public_note,
        created_at: e.created_at,
      })),
      tracking_source: "Sample milestones — demonstration only",
      carrier_connected: false,
    };
  }
  async function fetchShipment(ref, signal) {
    if (demo) {
      const s = demoRows().find(
        (s) =>
          String(s.id).toUpperCase() === ref.toUpperCase() ||
          s.tracking_token === ref,
      );
      if (!s)
        throw Error(
          "No shipment found. Check the reference or try RLY-DEMO-20481 in demo mode.",
        );
      return publicCopy(s);
    }
    return api("/track/" + encodeURIComponent(ref), signal);
  }
  function timeLabel(s) {
    const d = new Date(s);
    return Number.isNaN(d.valueOf())
      ? "Date unavailable"
      : d.toLocaleString(undefined, {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          timeZoneName: "short",
        });
  }
  function dateLabel(s, long = false) {
    if (!s) return "To be confirmed";
    const d = new Date(s + "T12:00:00");
    return Number.isNaN(d.valueOf())
      ? "To be confirmed"
      : d.toLocaleDateString("en-GB", {
          day: "numeric",
          month: long ? "long" : "short",
          year: "numeric",
        });
  }
  function etaInfo(s) {
    if (s.status === "awaiting_delivery_details")
      return { title: "Before dispatch", value: "Delivery details pending", explain: "Relay is waiting for delivery details before dispatch. An arrival estimate is not available yet." };
    if (s.status === "delivered")
      return {
        title: "Journey complete",
        value: "Delivered",
        explain:
          "Delivery has been recorded by Relay operations. See the latest milestone for details.",
      };
    if (s.status === "cancelled")
      return {
        title: "Shipment cancelled",
        value: "Cancelled",
        explain:
          "No arrival estimate is active for this shipment. Contact your sender or Relay shipping contact for assistance.",
      };
    if (s.status === "on_hold")
      return {
        title: "Delivery estimate",
        value: "Under review",
        explain:
          "Your shipment is on hold. Any previous estimate may change. Please check the latest milestone or contact your shipping contact.",
      };
    if (s.estimated_arrival_at) {
      const passed = new Date(s.estimated_arrival_at) < new Date();
      return {
        title: passed ? "Previous arrival estimate" : "Estimated arrival",
        value: timeLabel(s.estimated_arrival_at),
        explain: passed
          ? "This published estimate has passed. Await a revised estimate from operations."
          : "Published by Relay operations. Displayed in your local timezone; not a guarantee or a Mapbox driving-time estimate.",
      };
    }
    if (!s.estimated_delivery)
      return {
        title: "Estimated arrival",
        value: "To be confirmed",
        explain:
          "An arrival estimate has not yet been published. Please check back for an update.",
      };
    const today = new Date(),
      localDay = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
      ].join("-");
    const passed = s.estimated_delivery < localDay;
    return {
      title: passed ? "Previous arrival estimate" : "Estimated arrival",
      value: dateLabel(s.estimated_delivery),
      explain: passed
        ? "This estimate has passed. A revised arrival date has not been published. Contact your sender or Relay shipping contact."
        : "Provided by Relay operations. Transit, customs and delivery conditions may change this estimate.",
    };
  }
  function badge(s) {
    return `<span class="badge ${esc(s)}"><span data-relay-enum>${esc(label(s))}</span></span>`;
  }
  function supportMarkup(s) {
    const href = config.support_email
      ? "mailto:" +
        encodeURIComponent(config.support_email) +
        "?subject=" +
        encodeURIComponent("Shipment enquiry — " + s.id)
      : "/#support";
    return `<section class="support-card"><h3>${icon("help")} &nbsp; A little help along the way?</h3><p>Have a question about this delivery? Keep your tracking reference handy and contact ${config.support_email ? "Relay support" : "your sender or Relay shipping contact"}.</p><a href="${esc(href)}">${config.support_email ? "Contact Relay support" : "Visit the help center"} ↗</a></section>`;
  }
  function trackingHTML(s) {
    const eta = etaInfo(s),
      history = [...(s.events || [])].reverse();
    const completed =
      {
        booked: 1,
        picked_up: 2,
        at_origin: 2,
        in_transit: 3,
        customs_clearance: 3,
        out_for_delivery: 4,
        delivered: 5,
      }[s.status] || 1;
    return `<div class="track-layout"><section class="panel"><div class="shipment-header"><div><div class="overline"><span data-relay-ui>YOUR SHIPMENT</span></div><h2>${esc(s.id)}</h2></div>${badge(s.status)}</div><div class="route-summary"><div class="country-label"><small><span data-relay-ui>FROM</span></small>${esc(s.origin_country||'Details pending')}</div><div class="route-connector">${modeIcon(s.mode)}</div><div class="country-label end"><small><span data-relay-ui>TO</span></small>${esc(s.destination_country||'Details pending')}</div></div><div class="milestone-bar" aria-hidden="true">${Array.from({ length: 5 }, (_, i) => `<span class="${i < completed ? "complete" : ""}"></span>`).join("")}</div><div class="shipment-context"><span>${modeIcon(s.mode)} ${s.mode?esc(label(s.mode))+' shipping':'Shipment details pending'}</span><span>${icon("globe")} ${s.source === "partner" ? "Carrier partner" : "Relay network"}</span></div><div class="timeline-head"><h3><span data-relay-ui>Your shipment journey</span></h3><small><span data-relay-ui>Latest update first</span></small></div><div class="timeline-list">${history.length ? history.map((e) => `<article class="event"><div class="event-top"><h4><span data-relay-enum>${esc(label(e.status))}</span></h4><time datetime="${esc(e.created_at)}">${esc(timeLabel(e.created_at))}</time></div>${e.location ? `<div class="event-location">${esc(e.location)}</div>` : ""}${e.public_note ? `<p>${esc(e.public_note)}</p>` : ""}</article>`).join("") : '<article class="event"><h4><span data-relay-ui>No milestones published yet.</span></h4></article>'}</div><div class="timeline-foot"><span>${demo ? "Sample milestones · not actual shipping activity" : "Milestones published by Relay operations · not GPS"}</span><span id="refreshStatus"><span data-relay-ui>Refreshes every 15 seconds</span></span></div></section><aside class="track-sidebar"><section class="panel sidebar-panel"><div class="eta-icon">${icon("calendar")}</div><span class="eta-label" data-relay-ui>${esc(eta.title)}</span><div class="eta-day" data-relay-ui>${esc(eta.value)}</div><p class="eta-explain">${esc(eta.explain)}</p><hr class="sidebar-divider"><div class="sidebar-meta"><span><span data-relay-ui>Shipping method</span></span><strong><span data-relay-enum>${esc(s.mode?label(s.mode):'Not set')}</span></strong></div><div class="sidebar-meta"><span><span data-relay-ui>Last shipment update</span></span><strong>${esc(timeLabel(s.updated_at))}</strong></div>${s.source === "partner" ? `<div class="sidebar-meta"><span><span data-relay-ui>Carrier reference</span></span><strong>${esc(s.carrier || "Partner carrier")}</strong></div><p class="small-note" style="font-size:10px;color:#97a387;line-height:1.8">Carrier automation is not connected. Relay operations publishes updates manually.</p>` : ""}<hr class="sidebar-divider"><a class="button" href="/receipt?ref=${encodeURIComponent(reference)}">${icon("doc")} Shipment summary ↗</a><button class="button ghost" id="copyTracking">${icon("copy")} Copy tracking link</button><button class="button ghost" id="refreshTracking">${icon("refresh")} Refresh tracking</button><p class="sidebar-note"><span data-relay-ui>No account needed. Share this reference only with people you trust.</span></p></section>${supportMarkup(s)}</aside></div>`;
  }
  function bindTracking() {
    const copy = $("copyTracking");
    if (copy)
      copy.onclick = async () => {
        const url =
          location.origin + "/track?ref=" + encodeURIComponent(reference);
        try {
          await navigator.clipboard.writeText(url);
          toast("Private tracking link copied.");
        } catch {
          toast("Copy the current page address to share this tracking result.");
        }
      };
    const refresh = $("refreshTracking");
    if (refresh) refresh.onclick = () => loadTracking(true);
  }
  function showError(message, stale = false) {
    const e = $("trackingError");
    if (e) {
      e.textContent = stale
        ? "We couldn’t refresh this shipment. The details below may be out of date. " +
          message
        : message;
      e.classList.remove("hidden");
    }
  }
  function clearError() {
    $("trackingError")?.classList.add("hidden");
  }
  async function loadTracking(background = false) {
    if (!reference || inFlight || (background && document.hidden)) return;
    inFlight = true;
    const requested = reference;
    const button = $("trackSubmit");
    if (button && !background) {
      button.disabled = true;
      button.textContent = "Tracking…";
    }
    clearError();
    try {
      const s = await fetchShipment(requested);
      if (requested !== reference) return;
      current = s;
      const retainedMap = $("customerRoute"),
        retainedPayments = $("customerPayments");
      if (retainedMap) retainedMap.remove();
      if (retainedPayments) retainedPayments.remove();
      $("trackingResult").innerHTML = trackingHTML(s);
      if (retainedMap && retainedMap.dataset.shipmentReference === requested)
        $("trackingResult").append(retainedMap);
      if (
        retainedPayments &&
        retainedPayments.dataset.shipmentReference === requested
      )
        $("trackingResult").insertBefore(
          retainedPayments,
          retainedMap?.isConnected ? retainedMap : null,
        );
      bindTracking();
      window.relayPaymentContext = { reference, shipment: s, demo };
      window.dispatchEvent(
        new CustomEvent("relay:shipment", {
          detail: window.relayPaymentContext,
        }),
      );
      history.replaceState(
        null,
        "",
        "/track?ref=" + encodeURIComponent(reference),
      );
      document.title = label(s.status) + " · " + s.id + " — Relay";
    } catch (e) {
      if (requested !== reference) return;
      showError(e.message, Boolean(background && current));
      if (!background) {
        current = null;
        $("trackingResult").innerHTML =
          '<section class="tracking-empty"><div class="round-icon">' +
          icon("help") +
          '</div><h2>Let’s double-check that reference.</h2><p>Use the reference exactly as it appears in your confirmation, or paste your private tracking link. If you still need help, contact your sender.</p><a href="/#support" class="button ghost">Visit the help center ↗</a></section>';
      } else if ($("refreshStatus"))
        $("refreshStatus").textContent =
          "Refresh unavailable · information may be stale";
    } finally {
      inFlight = false;
      if (button && !background) {
        button.disabled = false;
        button.innerHTML = "Track ↗";
      }
    }
  }
  function receiptHTML(s) {
    const eta = etaInfo(s);
    return `<div class="receipt-title"><div><a class="brand" href="/"><span class="brand-mark">↗</span><span>relay<span class="brand-dot">.</span></span></a><p style="margin-top:10px">Global logistics · Land, sea and air</p></div><div><h1><span data-relay-ui>Shipment summary</span></h1><div class="receipt-id">${esc(s.id)}</div></div></div><div class="receipt-grid"><div><label><span data-relay-ui>Origin</span></label><strong>${esc(s.origin_country||'Details pending')}</strong></div><div><label><span data-relay-ui>Destination</span></label><strong>${esc(s.destination_country||'Details pending')}</strong></div><div><label><span data-relay-ui>Shipping method</span></label><strong><span data-relay-enum>${esc(label(s.mode))}</span></strong></div><div><label><span data-relay-ui>Shipment status</span></label><strong><span data-relay-enum>${esc(label(s.status))}</span></strong></div><div><label>${esc(eta.title)}</label><strong>${esc(eta.value)}</strong></div><div><label><span data-relay-ui>Last shipment update</span></label><strong>${esc(timeLabel(s.updated_at))}</strong></div></div><p style="font-size:11px;line-height:1.9">${esc(eta.explain)}</p><h3 style="font-size:14px;margin-top:30px"><span data-relay-ui>Published tracking milestones</span></h3><table><thead><tr><th><span data-relay-ui>DATE & TIME</span></th><th><span data-relay-ui>MILESTONE</span></th><th><span data-relay-ui>PUBLIC LOCATION / UPDATE</span></th></tr></thead><tbody>${(s.events || []).map((e) => `<tr><td>${esc(timeLabel(e.created_at))}</td><td><span data-relay-enum>${esc(label(e.status))}</span></td><td>${esc(e.location || "—")}${e.public_note ? `<small>${esc(e.public_note)}</small>` : ""}</td></tr>`).join("")}</tbody></table><div class="receipt-disclaimer"><strong>Shipment information only.</strong> This summary is not an invoice, payment receipt, bill of lading or proof of delivery. It includes only public tracking information, not recipient contact details or full addresses. Arrival dates are estimates, not guarantees.<br>Generated in your browser: ${esc(timeLabel(new Date().toISOString()))}.${demo ? "<br><strong>DEMO DOCUMENT — sample shipment data only.</strong>" : ""}</div>`;
  }
  async function receipt() {
    try {
      const value = new URLSearchParams(location.search).get("ref") || "";
      reference = normalized(value);
      const s = await fetchShipment(reference);
      current = s;
      $("receiptResult").innerHTML = receiptHTML(s);
      $("backToTracking").href = "/track?ref=" + encodeURIComponent(reference);
      $("printSummary").disabled = false;
      $("printSummary").onclick = () => window.print();
    } catch (e) {
      showError(e.message);
      $("receiptResult").innerHTML =
        '<h2 style="font-size:23px">No shipment summary available.</h2><p style="font-size:12px">Open your shipment’s tracking page, then choose “Shipment summary.”</p>';
    }
  }
  async function init() {
    const page = document.body.dataset.page;
    try {
      config = await api("/config");
      demo = Boolean(config.demo_available);
      if (demo) {
        $("environment").classList.add("visible");
        if ($("demoHint")) $("demoHint").hidden = false;
      }
      if (config.support_email && $("supportContact"))
        $("supportContact").innerHTML =
          '<a class="button ghost" href="mailto:' +
          esc(encodeURIComponent(config.support_email)) +
          '">Contact Relay support ↗</a>';
    } catch {
      if (page !== "home")
        showError(
          "We couldn’t check service availability. Please try again shortly.",
        );
    }
    const demoFill = $("demoFill");
    if (demoFill)
      demoFill.onclick = () => {
        $("trackingReference").value = "RLY-DEMO-20481";
        $("trackingReference").focus();
      };
    if (page === "home") {
      $("homeTrack").onsubmit = (e) => {
        e.preventDefault();
        try {
          const ref = normalized($("trackingReference").value);
          location.href = "/track?ref=" + encodeURIComponent(ref);
        } catch (e) {
          toast(e.message);
        }
      };
      return;
    }
    if (page === "receipt") {
      await receipt();
      return;
    }
    $("trackingForm").onsubmit = async (e) => {
      e.preventDefault();
      try {
        const next = normalized($("trackingReference").value);
        if (inFlight) {
          toast("Please wait for the current tracking request to finish.");
          return;
        }
        reference = next;
        current = null;
        await loadTracking(false);
      } catch (e) {
        showError(e.message);
      }
    };
    const ref = new URLSearchParams(location.search).get("ref");
    if (ref) {
      $("trackingReference").value = ref;
      try {
        reference = normalized(ref);
        $("trackingResult").innerHTML =
          '<div class="panel skeleton" role="status" aria-label="Loading shipment"><div class="loading-pulse"></div><div class="loading-pulse"></div><div class="loading-pulse"></div></div>';
        await loadTracking();
      } catch (e) {
        showError(e.message);
        $("trackingResult").innerHTML = "";
      }
    }
    refreshTimer = setInterval(() => {
      if (current) loadTracking(true);
    }, 15000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && reference && current) loadTracking(true);
    });
    window.addEventListener("pagehide", () => clearInterval(refreshTimer));
  }
  init();
})();


;
// /assets/public-menu.js
"use strict";
(() => {
  const button = document.getElementById("publicMenuToggle"),
    panel = document.getElementById("publicMobileNav");
  if (!button || !panel) return;
  const T = (text) => window.RelayI18n?.t(text) || text;
  const heading = document.createElement("div");
  heading.className = "public-drawer-heading";
  const title = document.createElement("span");
  title.textContent = "Navigation";
  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "public-drawer-close";
  closeButton.setAttribute("aria-label", T("Close navigation"));
  closeButton.textContent = "×";
  heading.append(title, closeButton);
  panel.prepend(heading);
  const backdrop = document.createElement("div");
  backdrop.className = "public-menu-backdrop";
  backdrop.hidden = true;
  backdrop.setAttribute("aria-hidden", "true");
  panel.parentElement.append(backdrop);
  let timer,
    inerted = [];
  const isOpen = () => button.getAttribute("aria-expanded") === "true";
  function lock() {
    let node = panel;
    while (
      node.parentElement &&
      node.parentElement !== document.documentElement
    ) {
      for (const sibling of node.parentElement.children) {
        if (
          sibling !== node &&
          sibling !== backdrop &&
          !["SCRIPT", "STYLE", "LINK"].includes(sibling.tagName)
        ) {
          inerted.push([sibling, sibling.inert]);
          sibling.inert = true;
        }
      }
      node = node.parentElement;
    }
  }
  function close(returnFocus = false) {
    const wasOpen = isOpen();
    clearTimeout(timer);
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", T("Open navigation"));
    panel.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    panel.inert = true;
    panel.removeAttribute("aria-modal");
    panel.removeAttribute("role");
    document.body.classList.remove("public-drawer-open");
    for (const [node, previous] of inerted) node.inert = previous;
    inerted = [];
    const hide = () => {
      panel.hidden = true;
      backdrop.hidden = true;
    };
    if (!wasOpen || matchMedia("(prefers-reduced-motion: reduce)").matches)
      hide();
    else timer = setTimeout(hide, 240);
    if (returnFocus && wasOpen) button.focus();
  }
  function open() {
    clearTimeout(timer);
    panel.hidden = false;
    panel.inert = false;
    backdrop.hidden = false;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    button.setAttribute("aria-expanded", "true");
    button.setAttribute("aria-label", T("Close navigation"));
    lock();
    document.body.classList.add("public-drawer-open");
    void panel.offsetWidth;
    panel.classList.add("is-open");
    backdrop.classList.add("is-open");
    closeButton.focus();
  }
  button.addEventListener("click", () => (isOpen() ? close(true) : open()));
  closeButton.addEventListener("click", () => close(true));
  backdrop.addEventListener("click", () => close(true));
  document.addEventListener("keydown", (event) => {
    if (!isOpen()) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Tab") {
      const items = [
        ...panel.querySelectorAll("a[href],button:not([disabled])"),
      ];
      const first = items[0],
        last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  panel.addEventListener("click", (event) => {
    if (event.target.closest("a")) close();
  });
  matchMedia("(min-width:1201px)").addEventListener("change", (event) => {
    if (event.matches) close();
  });
  window.addEventListener("relay:language", () => {
    button.setAttribute(
      "aria-label",
      T(isOpen() ? "Close navigation" : "Open navigation"),
    );
    closeButton.setAttribute("aria-label", T("Close navigation"));
  });
})();


;
// /assets/service-catalog.js
"use strict";
(() => {
  const search = document.getElementById("serviceSearch");
  const cards = Array.from(document.querySelectorAll("[data-service-card]"));
  const filters = Array.from(
    document.querySelectorAll("[data-service-filter]"),
  );
  let category = "all";
  function apply() {
    const query = (search?.value || "").trim().toLowerCase();
    let shown = 0;
    for (const card of cards) {
      const matches =
        (category === "all" || card.dataset.group === category) &&
        (!query || card.dataset.search.includes(query));
      card.hidden = !matches;
      if (matches) shown++;
    }
    const count = document.getElementById("serviceCount");
    if (count) count.textContent = shown + " / " + cards.length + " services";
    const empty = document.getElementById("serviceEmpty");
    if (empty) empty.hidden = shown !== 0;
  }
  if (search) {
    search.addEventListener("input", apply);
    for (const button of filters)
      button.addEventListener("click", () => {
        category = button.dataset.serviceFilter;
        for (const item of filters)
          item.setAttribute("aria-pressed", String(item === button));
        apply();
      });
    apply();
  }
  const form = document.getElementById("quoteForm"),
    slug = new URL(location.href).searchParams.get("service");
  if (form && slug && /^[a-z0-9-]{1,80}$/.test(slug)) {
    fetch("/assets/service-catalog.json", { credentials: "same-origin" })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((services) => {
        const title = Object.hasOwn(services, slug) ? services[slug] : null;
        if (!title) return;
        const notice = document.createElement("p");
        notice.className = "selected-service-note";
        notice.id = "selectedServiceNote";
        notice.textContent = "Service enquiry: " + title;
        form.prepend(notice);
        const notes = form.elements.namedItem("notes");
        if (notes && !notes.value)
          notes.value = "Service requested: " + title + "\n";
      })
      .catch(() => {});
  }
})();
