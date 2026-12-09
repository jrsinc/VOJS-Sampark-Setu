// Sampark Setu open directory. Plain JavaScript, no build step.
// Anyone with the link can search. Only admins (email + password) change the data.
// Visitors can send the admin a request for a correction, an addition or a removal. Access rules: ../firestore.rules
import { firebaseConfig } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, addDoc, deleteDoc, collection, onSnapshot, writeBatch }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const AREAS = [["anand","Anand","આણંદ"],["bakrol","Bakrol","બાકરોલ"],["vidyanagar","Vidyanagar","વિદ્યાનગર"],["karamsad","Karamsad","કરમસદ"],["mogri","Mogri","મોગરી"],["napad","Napad","નાપાડ"],["adas","Adas","અડાસ"],["other","Other","અન્ય"]];

const T = {
en: {
  title:"Sampark Setu", org:"Shree Visha Oswal Jain Samaj, Anand Ghatak", privacy:"Privacy", starting:"Opening Sampark Setu…",
  tabFind:"Find contacts", tabChange:"Request a change", tabAdmin:"Admin", signOut:"Sign out",
  adminSignin:"Admin sign-in", email:"Email", password:"Password", signIn:"Sign in", back:"Back", eLogin:"Email or password is not right.", eNotAdmin:"This account is not an admin of the directory.",
  searchPh:"Search name, business or phone", all:"All towns", loading:"Loading the directory…", none:"No families are in the directory yet.", noMatch:"No entry matches your search.",
  loadErr:"The directory did not load. Check your connection and open the page again.", families:"families", family:"family", shown:"shown",
  home:"Home", biz:"Business", edit:"Edit", remove:"Remove", removeSure:"Tap again to remove", askFix:"Request a correction", bookNo:"2024 book no.", toCheck:"Check against the book",
  chTitle:"Ask the admin for a change", chHint:"Only the admin changes the directory. Ask for a correction, a new family, or for your family's details to be removed.",
  chFamily:"Family (head of family's name)", chNote:"What should be changed, added or removed", yourName:"Your name", yourPhone:"Your mobile number",
  chSend:"Send to admin", sending:"Sending…", eName:"Enter the full name.", eChNote:"Write what should be changed, added or removed.", eYourName:"Enter your name.", eYourPhone:"Enter your mobile number so the admin can confirm with you.",
  eSend:"It was not sent. Check your connection and try again.", chDone:"Sent. The admin will update the directory.",
  admRequests:"Requests waiting", admNone:"No requests are waiting.", done:"Mark done", openEntry:"Open the entry", from:"From",
  admTools:"Directory tools", admAdd:"Add a family", admImport:"Load the 2024 book file",
  admStats:(n,b,c)=>`${n} entries, ${b} from the 2024 book, ${c} still to check against the book.`,
  impDone:(a,s)=>`Loaded ${a} entries. Skipped ${s} that were already in the directory.`, impBad:"That file is not a Sampark Setu book file. Choose book-2024.json.", impFail:"The file did not load fully. Check your connection and choose it again; entries already loaded are skipped.", impBusy:"Loading entries…",
  formNew:"Add a family", formEdit:"Edit this entry", fName:"Head of family, full name", fAddress:"Home address", fArea:"Town", fPin:"PIN code", fBiz:"Business or profession", fBizAddr:"Business address", fPhones:"Phone numbers",
  phWho:"Whose number", phNum:"Phone number", addPhone:"Add another number", save:"Save entry", saving:"Saving…", backDir:"Back to the directory", choose:"Choose a town",
  eArea:"Choose a town.", ePhone:"Add at least one phone number.", eBadPhone:"One of the phone numbers is too short. Check the digits.", eSave:"The entry was not saved. Check your connection and try again.", saved:"Saved."
},
gu: {
  title:"સંપર્ક સેતુ", org:"શ્રી વિશા ઓસવાળ જૈન સમાજ, આણંદ ઘટક", privacy:"ગોપનીયતા", starting:"સંપર્ક સેતુ ખુલી રહ્યું છે…",
  tabFind:"સંપર્ક શોધો", tabChange:"સુધારા માટે વિનંતી", tabAdmin:"એડમિન", signOut:"સાઇન આઉટ",
  adminSignin:"એડમિન સાઇન ઇન", email:"ઇમેલ", password:"પાસવર્ડ", signIn:"સાઇન ઇન", back:"પાછા", eLogin:"ઇમેલ અથવા પાસવર્ડ સાચો નથી.", eNotAdmin:"આ ખાતું યાદીનું એડમિન નથી.",
  searchPh:"નામ, વ્યવસાય અથવા ફોન નંબર શોધો", all:"બધાં ગામ", loading:"યાદી ખુલી રહી છે…", none:"યાદીમાં હજી કોઈ પરિવાર નથી.", noMatch:"તમારી શોધ મુજબ કોઈ નામ મળ્યું નથી.",
  loadErr:"યાદી ખુલી નથી. કનેક્શન તપાસીને પેજ ફરી ખોલો.", families:"પરિવાર", family:"પરિવાર", shown:"દેખાય છે",
  home:"ઘરનું સરનામું", biz:"વ્યવસાય", edit:"સુધારો", remove:"કાઢી નાખો", removeSure:"કાઢવા ફરી દબાવો", askFix:"સુધારા માટે વિનંતી", bookNo:"૨૦૨૪ પુસ્તિકા ક્રમ", toCheck:"પુસ્તિકા સાથે સરખાવો",
  chTitle:"એડમિનને સુધારા માટે કહો", chHint:"યાદીમાં ફેરફાર ફક્ત એડમિન કરે છે. સુધારો, નવો પરિવાર ઉમેરવા, અથવા તમારા પરિવારની વિગત કાઢી નાખવા માટે કહો.",
  chFamily:"પરિવાર (મુખ્ય વ્યક્તિનું નામ)", chNote:"શું બદલવાનું, ઉમેરવાનું કે કાઢવાનું છે", yourName:"તમારું નામ", yourPhone:"તમારો મોબાઇલ નંબર",
  chSend:"એડમિનને મોકલો", sending:"મોકલાય છે…", eName:"પૂરું નામ લખો.", eChNote:"શું બદલવાનું, ઉમેરવાનું કે કાઢવાનું છે તે લખો.", eYourName:"તમારું નામ લખો.", eYourPhone:"તમારો મોબાઇલ નંબર લખો, જેથી એડમિન તમારી સાથે ખાતરી કરી શકે.",
  eSend:"મોકલાયું નથી. કનેક્શન તપાસીને ફરી પ્રયત્ન કરો.", chDone:"મોકલાઈ ગયું. એડમિન યાદી સુધારશે.",
  admRequests:"બાકી વિનંતીઓ", admNone:"કોઈ વિનંતી બાકી નથી.", done:"થઈ ગયું", openEntry:"નોંધ ખોલો", from:"મોકલનાર",
  admTools:"યાદીનાં સાધનો", admAdd:"પરિવાર ઉમેરો", admImport:"૨૦૨૪ ની પુસ્તિકાની ફાઇલ લોડ કરો",
  admStats:(n,b,c)=>`કુલ ${n} નોંધ, ${b} પુસ્તિકામાંથી, ${c} પુસ્તિકા સાથે સરખાવવાની બાકી.`,
  impDone:(a,s)=>`${a} નોંધ લોડ થઈ. ${s} પહેલેથી યાદીમાં હતી તેથી છોડી.`, impBad:"આ સંપર્ક સેતુની ફાઇલ નથી. book-2024.json પસંદ કરો.", impFail:"ફાઇલ પૂરી લોડ થઈ નથી. કનેક્શન તપાસીને ફરી પસંદ કરો; લોડ થયેલી નોંધ ફરી ઉમેરાશે નહીં.", impBusy:"નોંધ લોડ થાય છે…",
  formNew:"પરિવાર ઉમેરો", formEdit:"આ નોંધ સુધારો", fName:"મુખ્ય વ્યક્તિનું પૂરું નામ", fAddress:"ઘરનું સરનામું", fArea:"ગામ", fPin:"પિન કોડ", fBiz:"વ્યવસાય", fBizAddr:"વ્યવસાયનું સરનામું", fPhones:"ફોન નંબર",
  phWho:"કોનો નંબર", phNum:"ફોન નંબર", addPhone:"બીજો નંબર ઉમેરો", save:"નોંધ સાચવો", saving:"સચવાય છે…", backDir:"યાદી પર પાછા", choose:"ગામ પસંદ કરો",
  eArea:"ગામ પસંદ કરો.", ePhone:"ઓછામાં ઓછો એક ફોન નંબર ઉમેરો.", eBadPhone:"એક ફોન નંબર ટૂંકો છે. આંકડા તપાસો.", eSave:"નોંધ સચવાઈ નથી. કનેક્શન તપાસીને ફરી પ્રયત્ન કરો.", saved:"સચવાઈ ગયું."
}};

const S = { lang:"en", user:null, admin:false, members:[], requests:[], dataStatus:"loading", q:"", area:"all", view:"directory",
  editingId:null, changeFor:null, armed:null, unsub:{}, loginNote:"" };
try { const l = localStorage.getItem("sampark-lang"); if (l === "gu" || l === "en") S.lang = l; } catch (e) {}

const $ = id => document.getElementById(id);
const t = k => (T[S.lang][k] !== undefined ? T[S.lang][k] : T.en[k]) || k;
function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined && text !== null) n.textContent = String(text); return n; }
function btn(cls, text, fn) { const b = el("button", "btn" + (cls ? " " + cls : ""), text); b.type = "button"; b.addEventListener("click", fn); return b; }
const areaName = id => { const a = AREAS.find(x => x[0] === id); return a ? (S.lang === "gu" ? a[2] : a[1]) : (id || ""); };
const ascii = s => String(s || "").replace(/[૦-૯]/g, c => String(c.charCodeAt(0) - 0x0AE6)).replace(/[०-९]/g, c => String(c.charCodeAt(0) - 0x0966));
const digits = s => ascii(s).replace(/\D/g, "");
const last10 = s => { const d = digits(s); return d.length >= 10 ? d.slice(-10) : ""; };
const str = (v, max) => typeof v === "string" ? v.slice(0, max || 400) : "";
const telHref = n => "tel:" + (String(n).trim().charAt(0) === "+" ? "+" : "") + digits(n);
function setMsg(id, text, kind) { const m = $(id); m.hidden = !text; m.textContent = text || ""; m.className = "msg" + (kind ? " " + kind : ""); }
const byId = id => S.members.find(m => m.id === id) || null;

/* ---------------- screens ---------------- */
const SCREENS = ["setup", "loading", "adminlogin", "app"];
function show(name) {
  SCREENS.forEach(s => { $("screen-" + s).hidden = s !== name; });
  $("tabs").hidden = name !== "app";
  $("signout-btn").hidden = !S.admin;
}
function showView(v) {
  if ((v === "admin" || v === "entry") && !S.admin) v = "directory";
  S.view = v;
  ["directory", "change", "admin", "entry"].forEach(n => { $("view-" + n).hidden = n !== v; });
  ["directory", "change", "admin"].forEach(n => $("tab-" + n).setAttribute("aria-selected", (n === v || (v === "entry" && n === "directory")) ? "true" : "false"));
  $("tab-admin").hidden = !S.admin; $("admin-link").hidden = S.admin;
  if (v === "admin") renderAdmin();
  window.scrollTo(0, 0);
}
function applyLang() {
  document.documentElement.lang = S.lang === "gu" ? "gu" : "en";
  document.querySelectorAll("[data-i18n]").forEach(n => { n.textContent = t(n.getAttribute("data-i18n")); });
  document.querySelectorAll("[data-i18n-ph]").forEach(n => { n.setAttribute("placeholder", t(n.getAttribute("data-i18n-ph"))); });
  $("lang-toggle").textContent = S.lang === "gu" ? "English" : "ગુજરાતી";
  document.querySelectorAll("select.area-select").forEach(sel => {
    const cur = sel.value; sel.textContent = "";
    const o = el("option", "", t("choose")); o.value = ""; sel.appendChild(o);
    AREAS.forEach(a => { const op = el("option", "", S.lang === "gu" ? a[2] : a[1]); op.value = a[0]; sel.appendChild(op); });
    sel.value = cur;
  });
  $("form-title").textContent = t(S.editingId ? "formEdit" : "formNew");
  relabelPhones(); renderAll();
}

/* ---------------- directory ---------------- */
function clean(id, d) {
  d = d || {}; const ph = Array.isArray(d.phones) ? d.phones : [];
  return { id, name: str(d.name, 120) || "—", address: str(d.address), area: str(d.area, 30) || "other", pin: str(d.pin, 10),
    business: str(d.business, 160), bizAddress: str(d.bizAddress), source: d.source === "book" ? "book" : "admin",
    bookNo: typeof d.bookNo === "number" ? d.bookNo : null, needsReview: d.needsReview === true,
    phones: ph.slice(0, 10).map(p => ({ label: str(p && p.label, 60), number: str(p && p.number, 24) })).filter(p => p.number) };
}
function matches(m) {
  if (S.area !== "all" && m.area !== S.area) return false;
  const q = ascii(S.q).trim().toLowerCase(); if (!q) return true;
  const hay = ascii([m.name, m.address, m.pin, m.business, m.bizAddress, areaName(m.area)].concat(m.phones.map(p => p.label)).join(" ").toLowerCase());
  if (hay.indexOf(q) >= 0) return true;
  const qd = q.replace(/\D/g, "");
  return qd.length >= 3 && m.phones.some(p => digits(p.number).indexOf(qd) >= 0);
}
function renderChips() {
  const box = $("area-chips"); box.textContent = "";
  const counts = {}; S.members.forEach(m => { counts[m.area] = (counts[m.area] || 0) + 1; });
  const chip = (id, label) => { const b = el("button", "chip", label); b.type = "button"; b.setAttribute("aria-pressed", S.area === id ? "true" : "false");
    b.addEventListener("click", () => { S.area = id; renderChips(); renderList(); }); box.appendChild(b); };
  chip("all", t("all"));
  AREAS.forEach(a => { const n = counts[a[0]] || 0; chip(a[0], (S.lang === "gu" ? a[2] : a[1]) + (n ? " " + n : "")); });
}
function renderList() {
  const list = $("member-list"), state = $("list-state"), count = $("count-line");
  list.textContent = ""; state.textContent = ""; state.hidden = true; count.textContent = "";
  if (S.dataStatus !== "ready") { state.hidden = false; state.appendChild(el("span", "", S.dataStatus === "loading" ? t("loading") : t("loadErr"))); return; }
  if (!S.members.length) { state.hidden = false; state.appendChild(el("span", "", t("none"))); if (S.admin) state.appendChild(btn("primary", t("admImport"), () => showView("admin"))); return; }
  const shown = S.members.filter(matches), total = S.members.length;
  count.textContent = total + " " + (total === 1 ? t("family") : t("families")) + (shown.length !== total ? " · " + shown.length + " " + t("shown") : "");
  if (!shown.length) { state.hidden = false; state.appendChild(el("span", "", t("noMatch"))); return; }
  const frag = document.createDocumentFragment();
  shown.forEach(m => frag.appendChild(card(m)));
  list.appendChild(frag);
}
function card(m) {
  const c = el("article", "card"), head = el("div", "card-head");
  head.appendChild(el("h2", "", m.name)); head.appendChild(el("span", "pill", areaName(m.area))); c.appendChild(head);
  if (S.admin && (m.bookNo || m.needsReview)) {
    const tags = el("div", "tags");
    if (m.bookNo) tags.appendChild(el("span", "pill", t("bookNo") + " " + m.bookNo));
    if (m.needsReview) tags.appendChild(el("span", "pill warn", t("toCheck")));
    c.appendChild(tags);
  }
  const addr = [m.address, m.pin].filter(Boolean).join("\n");
  if (addr) { const r = el("div", "row"); r.appendChild(el("span", "k", t("home"))); r.appendChild(el("span", "v", addr)); c.appendChild(r); }
  const biz = [m.business, m.bizAddress].filter(Boolean).join("\n");
  if (biz) { const r = el("div", "row"); r.appendChild(el("span", "k", t("biz"))); r.appendChild(el("span", "v", biz)); c.appendChild(r); }
  if (m.phones.length) {
    const ul = el("ul", "phones");
    m.phones.forEach(p => { const li = el("li"); li.appendChild(el("span", "", p.label || m.name));
      const a = el("a", "", p.number); a.href = telHref(p.number); li.appendChild(a); ul.appendChild(li); });
    c.appendChild(ul);
  }
  const act = el("div", "card-actions");
  if (S.admin) {
    act.appendChild(btn("", t("edit"), () => { loadForm(m); showView("entry"); }));
    const d = btn("danger", S.armed === m.id ? t("removeSure") : t("remove"), () => {
      if (S.armed !== m.id) { S.armed = m.id; renderList(); return; }
      S.armed = null; d.disabled = true; deleteDoc(doc(db, "members", m.id)).catch(() => renderList());
    });
    act.appendChild(d);
  } else {
    act.appendChild(btn("", t("askFix"), () => { S.changeFor = m; $("ch-family").value = m.name; $("ch-note").value = ""; setMsg("change-msg", ""); showView("change"); $("ch-note").focus(); }));
  }
  c.appendChild(act);
  return c;
}

/* ---------------- admin: one family ---------------- */
function phoneRow(label, number) {
  const box = $("phone-rows"), i = box.children.length, row = el("div", "ph-row");
  const a = el("input"); a.type = "text"; a.id = "ph-label-" + i; a.maxLength = 60; a.value = label || ""; a.dataset.ph = "who";
  const b = el("input"); b.type = "tel"; b.id = "ph-num-" + i; b.maxLength = 24; b.value = number || ""; b.dataset.ph = "num";
  const x = el("button", "x", "×"); x.type = "button"; x.setAttribute("aria-label", "Remove number");
  x.addEventListener("click", () => { if (box.children.length > 1) row.remove(); else { a.value = ""; b.value = ""; } $("add-phone").hidden = box.children.length >= 10; });
  row.append(a, b, x); box.appendChild(row); relabelPhones();
  $("add-phone").hidden = box.children.length >= 10;
}
function relabelPhones() {
  document.querySelectorAll("#phone-rows input").forEach(i => { const k = i.dataset.ph === "who" ? t("phWho") : t("phNum"); i.placeholder = k; i.setAttribute("aria-label", k); });
}
function loadForm(m) {
  S.editingId = m ? m.id : null;
  $("f-name").value = m ? m.name : ""; $("f-address").value = m ? m.address : ""; $("f-area").value = m ? m.area : ""; $("f-pin").value = m ? m.pin : "";
  $("f-biz").value = m ? m.business : ""; $("f-bizaddr").value = m ? m.bizAddress : "";
  $("phone-rows").textContent = "";
  (m && m.phones.length ? m.phones : [{ label: "", number: "" }]).forEach(p => phoneRow(p.label, p.number));
  setMsg("form-msg", ""); $("form-title").textContent = t(m ? "formEdit" : "formNew");
}
function readForm() {
  const name = $("f-name").value.trim(), area = $("f-area").value;
  if (!name) { setMsg("form-msg", t("eName"), "err"); $("f-name").focus(); return null; }
  if (!area) { setMsg("form-msg", t("eArea"), "err"); $("f-area").focus(); return null; }
  const phones = []; let bad = false;
  Array.from($("phone-rows").children).forEach(row => {
    const ins = row.querySelectorAll("input"), num = ascii(ins[1].value).trim(); if (!num) return;
    if (digits(num).length < 6) { bad = true; return; }
    phones.push({ label: ins[0].value.trim().slice(0, 60), number: num.slice(0, 24) });
  });
  if (bad) { setMsg("form-msg", t("eBadPhone"), "err"); return null; }
  if (!phones.length) { setMsg("form-msg", t("ePhone"), "err"); return null; }
  return { name: name.slice(0, 120), address: $("f-address").value.trim().slice(0, 400), area, pin: ascii($("f-pin").value).trim().slice(0, 10),
    business: $("f-biz").value.trim().slice(0, 160), bizAddress: $("f-bizaddr").value.trim().slice(0, 400), phones, needsReview: false, updatedAt: Date.now() };
}

/* ---------------- admin: requests and tools ---------------- */
function renderAdmin() {
  if (!S.admin) return;
  const rl = $("request-list"); rl.textContent = "";
  if (!S.requests.length) rl.appendChild(el("p", "hint", t("admNone")));
  S.requests.forEach(r => {
    const c = el("article", "card flat");
    c.appendChild(el("h3", "", r.memberName || "—"));
    const line = el("div", "hint"); line.appendChild(document.createTextNode(t("from") + ": " + r.name + " · "));
    const a = el("a", "", r.phone); a.href = telHref(r.phone); line.appendChild(a); c.appendChild(line);
    if (r.note) c.appendChild(el("div", "note", r.note));
    const act = el("div", "card-actions"), m = r.memberId ? byId(r.memberId) : null;
    if (m) act.appendChild(btn("", t("openEntry"), () => { loadForm(m); showView("entry"); }));
    else act.appendChild(btn("", t("admAdd"), () => { loadForm(null); $("f-name").value = r.memberName || ""; showView("entry"); }));
    act.appendChild(btn("good", t("done"), e => { e.currentTarget.disabled = true; deleteDoc(doc(db, "requests", r.id)).catch(() => renderAdmin()); }));
    c.appendChild(act); rl.appendChild(c);
  });
  const fromBook = S.members.filter(m => m.source === "book").length, toCheck = S.members.filter(m => m.needsReview).length;
  $("adm-stats").textContent = t("admStats")(S.members.length, fromBook, toCheck);
}
async function importBook(file) {
  setMsg("import-msg", t("impBusy"));
  let arr;
  try { arr = JSON.parse(await file.text()); if (arr && !Array.isArray(arr)) arr = arr.families; } catch (e) { arr = null; }
  if (!Array.isArray(arr) || !arr.length || !arr.every(e => e && typeof e.no === "number" && typeof e.name === "string")) { setMsg("import-msg", t("impBad"), "err"); return; }
  const have = new Set(S.members.map(m => m.id)), todo = []; let skipped = 0;
  arr.forEach(e => {
    const id = "book-" + (typeof e.key === "string" && /^[a-z0-9]{1,8}$/.test(e.key) ? e.key : String(e.no).padStart(3, "0"));
    if (have.has(id)) { skipped++; return; }
    const phones = (Array.isArray(e.phones) ? e.phones : []).map(p => ({ label: str(p && p.label, 60), number: str(p && p.number, 24) })).filter(p => p.number);
    todo.push({ id, data: { name: str(e.name, 120), address: str(e.address), area: AREAS.some(a => a[0] === e.area) ? e.area : "other", pin: str(e.pin, 10),
      business: str(e.business, 160), bizAddress: str(e.bizAddress), phones, source: "book", bookNo: e.no, needsReview: e.check === true, updatedAt: Date.now() } });
  });
  try {
    for (let i = 0; i < todo.length; i += 300) {
      const batch = writeBatch(db);
      todo.slice(i, i + 300).forEach(x => batch.set(doc(db, "members", x.id), x.data));
      await batch.commit();
    }
    setMsg("import-msg", t("impDone")(todo.length, skipped), "ok");
  } catch (e) { setMsg("import-msg", t("impFail"), "err"); }
}
function renderAll() { renderChips(); renderList(); if (S.view === "admin") renderAdmin(); }

/* ---------------- start ---------------- */
const configured = firebaseConfig && firebaseConfig.apiKey && !/^PASTE/.test(firebaseConfig.apiKey);
let app, auth, db;

function startData() {
  Object.keys(S.unsub).forEach(k => { if (S.unsub[k]) { S.unsub[k](); S.unsub[k] = null; } });
  S.requests = [];
  S.unsub.members = onSnapshot(collection(db, "members"), snap => {
    S.members = snap.docs.map(d => clean(d.id, d.data())).sort((a, b) => a.name.localeCompare(b.name));
    S.dataStatus = "ready"; renderAll();
  }, () => { S.dataStatus = "error"; renderList(); });
  if (!S.admin) return;
  S.unsub.requests = onSnapshot(collection(db, "requests"), snap => {
    S.requests = snap.docs.map(d => { const x = d.data() || {}; return { id: d.id, name: str(x.name, 120), phone: str(x.phone, 24), note: str(x.note, 600),
      memberId: str(x.memberId, 60), memberName: str(x.memberName, 120), at: typeof x.at === "number" ? x.at : 0 }; }).sort((a, b) => a.at - b.at);
    if (S.view === "admin") renderAdmin();
  }, () => {});
}

function wire() {
  $("lang-toggle").addEventListener("click", () => { S.lang = S.lang === "gu" ? "en" : "gu"; try { localStorage.setItem("sampark-lang", S.lang); } catch (e) {} applyLang(); });
  document.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.view === "change") { S.changeFor = null; $("ch-family").value = ""; $("ch-note").value = ""; setMsg("change-msg", ""); }
    showView(b.dataset.view);
  }));
  $("search-box").addEventListener("input", e => { S.q = e.target.value; renderList(); });
  $("signout-btn").addEventListener("click", () => signOut(auth).catch(() => {}));

  $("change-form").addEventListener("submit", async ev => {
    ev.preventDefault();
    const family = $("ch-family").value.trim(), note = $("ch-note").value.trim(), who = $("ch-name").value.trim(), phone = ascii($("ch-phone").value).trim();
    if (!family) { setMsg("change-msg", t("eName"), "err"); return; }
    if (!note) { setMsg("change-msg", t("eChNote"), "err"); return; }
    if (!who) { setMsg("change-msg", t("eYourName"), "err"); return; }
    if (digits(phone).length < 6) { setMsg("change-msg", t("eYourPhone"), "err"); return; }
    const b = $("ch-send"); b.disabled = true; b.textContent = t("sending");
    const m = S.changeFor && S.changeFor.name === family ? S.changeFor : null;
    try {
      await addDoc(collection(db, "requests"), { name: who.slice(0, 120), phone: phone.slice(0, 24), note: note.slice(0, 600), memberId: m ? m.id : "", memberName: family.slice(0, 120), at: Date.now() });
      $("ch-note").value = ""; setMsg("change-msg", t("chDone"), "ok");
    } catch (e) { setMsg("change-msg", t("eSend"), "err"); }
    b.disabled = false; b.textContent = t("chSend");
  });

  $("admin-link").addEventListener("click", () => { setMsg("admin-msg", ""); show("adminlogin"); });
  $("ad-back").addEventListener("click", () => show("app"));
  $("admin-form").addEventListener("submit", async ev => {
    ev.preventDefault();
    const b = $("ad-go"); b.disabled = true; setMsg("admin-msg", "");
    try { await signInWithEmailAndPassword(auth, $("ad-email").value.trim(), $("ad-pass").value); $("ad-pass").value = ""; }
    catch (e) { setMsg("admin-msg", t("eLogin"), "err"); }
    b.disabled = false;
  });

  $("add-phone").addEventListener("click", () => phoneRow("", ""));
  $("entry-back").addEventListener("click", () => showView("directory"));
  $("adm-add").addEventListener("click", () => { loadForm(null); showView("entry"); $("f-name").focus(); });
  $("reg-form").addEventListener("submit", async ev => {
    ev.preventDefault();
    const data = readForm(); if (!data) return;
    const id = S.editingId || ("adm-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
    if (!S.editingId) data.source = "admin";
    const b = $("save-btn"); b.disabled = true; b.textContent = t("saving");
    try { await setDoc(doc(db, "members", id), data, { merge: true }); S.editingId = id; setMsg("form-msg", t("saved"), "ok"); $("form-title").textContent = t("formEdit"); }
    catch (e) { setMsg("form-msg", t("eSave"), "err"); }
    b.disabled = false; b.textContent = t("save");
  });
  $("import-file").addEventListener("change", e => { const f = e.target.files && e.target.files[0]; if (f) importBook(f); e.target.value = ""; });
}

wire(); loadForm(null); applyLang();
if (!configured) show("setup");
else {
  app = initializeApp(firebaseConfig); auth = getAuth(app); db = getFirestore(app);
  onAuthStateChanged(auth, async user => {
    S.user = user; S.admin = false;
    if (user) {                                   // only admins ever sign in
      let ok = false;
      try { ok = (await getDoc(doc(db, "admins", user.uid))).exists(); } catch (e) {}
      if (!ok) { S.loginNote = t("eNotAdmin"); await signOut(auth).catch(() => {}); return; }
      S.admin = true;
    }
    startData(); show("app"); showView("directory"); renderAll();
    if (!user && S.loginNote) { show("adminlogin"); setMsg("admin-msg", S.loginNote, "err"); S.loginNote = ""; }
  });
}
