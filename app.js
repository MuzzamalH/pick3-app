/* Pick 3 Planner App — DwelloraCo. All data stays on this device (localStorage). */
(function () {
  "use strict";
  const KEY = "pick3app.v1";
  const VERSION = "1.0.0";

  // ---------------------------------------------------------------- utils
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  const pad = (n) => String(n).padStart(2, "0");
  const dkey = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parseKey = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const todayK = () => dkey(new Date());
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const fmtDate = (k) => { const d = parseKey(k); return WD[d.getDay()] + ", " + MONTHS[d.getMonth()] + " " + d.getDate(); };
  const fmtShort = (k) => { const d = parseKey(k); return MONTHS[d.getMonth()].slice(0, 3) + " " + d.getDate(); };
  const fmtTime = (hm) => { if (!hm) return ""; let [h, m] = hm.split(":").map(Number); const ap = h < 12 ? "AM" : "PM"; h = h % 12 || 12; return h + (m ? ":" + pad(m) : "") + " " + ap; };
  const money = (n) => { const v = Math.round((Number(n) || 0) * 100) / 100; const dec = v % 1 !== 0 ? 2 : 0; return (v < 0 ? "-" : "") + (state.settings.currency || "$") + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: 2 }); };
  const monthKey = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1);

  const ICON = {
    today: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    dump: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h10M4 17h7"/><circle cx="18" cy="16" r="3"/></svg>',
    week: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4"/></svg>',
    habits: '<svg viewBox="0 0 24 24"><path d="M4 12l5 5L20 6"/></svg>',
    money: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="13" rx="3"/><circle cx="12" cy="12.5" r="2.5"/><path d="M6 10h.01M18 15h.01"/></svg>',
    more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M12 13v5M9.5 15.5h5"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
    chart: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
    save: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
    phone: '<svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>',
    help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 015.8 1c0 2-3 3-3 3M12 17h.01"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>',
    leaf: '<svg viewBox="0 0 24 24"><path d="M5 19c8 0 14-6 14-15-9 0-15 6-15 14z"/><path d="M5 19L14 10"/></svg>',
  };

  // ---------------------------------------------------------------- state
  const DEFAULT_RESET = ["Check calendar", "Clear inbox", "Plan meals", "Laundry", "Tidy one spot", "Pay bills"];
  function fresh() {
    return {
      v: 1, settings: { name: "", theme: "teal", dark: "auto", calm: false, bigtext: false, readable: false, weekStart: 0, currency: "$", reset: DEFAULT_RESET.slice(), onboarded: false, lastBackup: null },
      dump: [], days: {}, habits: [], weeks: {}, money: {}, wins: [], focusLog: [],
    };
  }
  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { state = fresh(); }
  state = Object.assign(fresh(), state); state.settings = Object.assign(fresh().settings, state.settings);
  let storageOK = true;
  let saveT = null;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); storageOK = true; } catch (e) { storageOK = false; toast("Couldn't save on this device. Please export a backup."); } }, 150);
  }
  const ui = { view: "today", cur: todayK(), dumpTab: "inbox", editing: null, weekRef: todayK(), monthRef: monthKey(new Date()), more: null, schedFor: null, helpFor: null, habitEdit: null };

  const day = (k) => (state.days[k] = state.days[k] || { picks: [], low: { text: "", done: false }, lowMode: false, ci: {}, water: 0, win: "" });
  const peekDay = (k) => state.days[k];

  // ---------------------------------------------------------------- rendering
  function applySettings() {
    const s = state.settings, r = document.documentElement;
    r.dataset.theme = s.theme;
    const dark = s.dark === "on" || (s.dark === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
    r.dataset.dark = dark; r.dataset.calm = s.calm; r.dataset.bigtext = s.bigtext; r.dataset.readable = s.readable;
    const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = dark ? "#12191C" : "#FAF6EE";
  }

  const NAV = [["today", "Today"], ["dump", "Brain dump"], ["week", "Week"], ["habits", "Habits"], ["money", "Money"], ["more", "More"]];
  function render() {
    applySettings();
    const titles = { today: ["Today", "Pick 3. That's the whole list."], dump: ["Brain dump", "Empty your head, then sort it."], week: ["This week", "3 big things and a weekly reset."], habits: ["Habits", "Small steps. Never miss twice."], money: ["Money", "Bills, spending and savings."], more: ["More", "Wins, insights, settings and backup."] };
    const [t, sub] = titles[ui.view];
    $("#app").innerHTML = `
      <nav class="nav" aria-label="Main">
        <div class="navbrand"><i>3</i><span>Pick 3 Planner</span></div>
        ${NAV.map(([v, l]) => `<button data-a="nav" data-v="${v}" class="${ui.view === v ? "on" : ""}" aria-label="${l}">${ICON[v]}<span>${l}</span></button>`).join("")}
      </nav>
      <div class="app">
        <header class="top">
          <div class="logo" aria-hidden="true">3</div>
          <div class="ttl"><b>${t}</b><span>${sub}</span></div>
          <button class="iconbtn" data-a="nav" data-v="more" data-m="settings" aria-label="Settings">${ICON.gear}</button>
        </header>
        <main id="main" class="grid" style="padding-bottom:28px">${VIEWS[ui.view]()}</main>
      </div>`;
  }

  // ---------------------------------------------------------------- TODAY
  function greeting() {
    const h = new Date().getHours(); const n = state.settings.name ? ", " + esc(state.settings.name) : "";
    return (h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening") + n;
  }
  function vToday() {
    const k = ui.cur, d = day(k), isToday = k === todayK();
    const done = d.picks.filter((p) => p.done).length;
    const sched = state.dump.filter((i) => i.pile === "schedule" && i.date === k);
    const backupNag = needsBackup();
    return `
    <div class="grid cols">
      <div class="grid">
        <section class="hero brandfill">
          <div class="ring3"></div>
          <h1>${isToday ? greeting() : fmtDate(k)}</h1>
          <div class="date">${isToday ? fmtDate(k) : (parseKey(k) < parseKey(todayK()) ? "Looking back" : "Planning ahead")} · ${done}/${d.picks.length || 3} done</div>
          <div class="dnav">
            <button data-a="day" data-n="-1" aria-label="Previous day">‹ Prev</button>
            ${isToday ? "" : `<button data-a="day" data-n="0">Today</button>`}
            <button data-a="day" data-n="1" aria-label="Next day">Next ›</button>
          </div>
          ${d.lowMode ? `<div class="lowbanner">${ICON.leaf.replace("<svg", '<svg style="width:20px;height:20px;stroke:#fff;fill:none;stroke-width:2;flex:none"')}<span>Low-energy mode is on. Just one thing today, and that's enough.</span></div>` : ""}
        </section>
        ${backupNag ? `<div class="backupwarn">${ICON.save.replace("<svg", '<svg style="width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2;flex:none"')}<span class="grow">Your planner lives on this device. Save a backup so you never lose it.</span><button class="btn sm" data-a="more" data-m="backup">Backup</button></div>` : ""}
        ${d.lowMode ? lowCard(d) : pickCard(d, k)}
        ${sched.length ? `<section class="card"><div class="hd"><h2><span class="chip sky">Scheduled for this day</span></h2></div>
          ${sched.map((i) => `<div class="line"><span class="grow">${esc(i.text)}</span><button class="btn sm ghost" data-a="sched2pick" data-id="${i.id}">Make it a Pick</button></div>`).join("")}</section>` : ""}
        ${checkinCard(d)}
      </div>
      <div class="grid">
        ${timelineCard(d, k)}
        <section class="card">
          <div class="hd"><h2><span class="chip">Win of the day</span></h2><span class="hint">one good thing</span></div>
          <textarea data-in="win" placeholder="Something that went right, big or small..." rows="2" style="min-height:60px">${esc(d.win)}</textarea>
        </section>
        <section class="card">
          <div class="hd"><h2><span class="chip lav">Quick brain dump</span></h2><span class="hint">get it out of your head</span></div>
          <div class="row"><input id="qdump" placeholder="Something on your mind?" enterkeyhint="done"><button class="btn" data-a="qdump">Add</button></div>
        </section>
      </div>
    </div>`;
  }
  function pickCard(d, k) {
    const rows = d.picks.map((p, i) => {
      const editing = ui.editing === p.id;
      return `<div class="pick ${p.done ? "done" : ""}">
        <span class="num">${i + 1}</span>
        <button class="check ${p.done ? "on" : ""}" data-a="togglePick" data-id="${p.id}" aria-label="Mark done">${ICON.check}</button>
        <div class="txt"><div>${esc(p.text)}</div>
          <div class="meta">${p.start ? `<span class="tchip">${fmtTime(p.start)} · ${p.dur || 30} min</span>` : `<button class="tchip" data-a="editPick" data-id="${p.id}" style="background:var(--card2)">+ set a time</button>`}${p.focus ? `<span class="tchip" style="background:var(--sage)">${p.focus} min focused</span>` : ""}</div>
        </div>
        ${p.done ? "" : `<button class="minibtn play" data-a="focus" data-id="${p.id}" aria-label="Start focus timer">${ICON.play}</button>`}
        <button class="minibtn" data-a="editPick" data-id="${p.id}" aria-label="Edit">${ICON.edit}</button>
      </div>
      ${editing ? `<div class="editbox">
        <input data-ed="text" value="${esc(p.text)}" aria-label="Task">
        <div class="row"><label class="grow small muted">Start<input type="time" data-ed="start" value="${p.start || ""}"></label>
          <label class="grow small muted">Minutes<select data-ed="dur">${[15, 30, 45, 60, 90, 120].map((m) => `<option ${Number(p.dur || 30) === m ? "selected" : ""}>${m}</option>`).join("")}</select></label></div>
        <div class="row"><button class="btn sm" data-a="savePick" data-id="${p.id}">Save</button><button class="btn sm ghost" data-a="pickBack" data-id="${p.id}">Back to brain dump</button><button class="btn sm ghost" data-a="delPick" data-id="${p.id}">Delete</button></div>
      </div>` : ""}`;
    }).join("");
    const inbox = state.dump.filter((i) => !i.pile).length;
    return `<section class="card">
      <div class="hd"><h2><span class="chip">Pick 3</span><span class="hint">only these count today</span></h2>
        <button class="btn sm ghost" data-a="lowMode">Low-energy day</button></div>
      ${rows || `<div class="empty"><div class="big">What are your 3 things?</div>Not 10. Just three that matter today.</div>`}
      ${d.picks.length < 3 ? `<div class="row" style="margin-top:10px"><input id="newpick" placeholder="Add thing #${d.picks.length + 1}" enterkeyhint="done"><button class="btn" data-a="addPick">Add</button></div>
        ${inbox ? `<button class="btn sm ghost" style="margin-top:8px" data-a="fromDump">+ choose from brain dump (${inbox})</button>` : ""}`
        : `<div class="full3">That's your list. Everything else can wait. ${d.picks.every((p) => p.done) ? "<b>All 3 done. Amazing.</b>" : ""}</div>`}
    </section>`;
  }
  function lowCard(d) {
    return `<section class="card"><div class="hd"><h2><span class="chip blush">Low-energy day</span><span class="hint">just this one</span></h2>
      <button class="btn sm ghost" data-a="lowMode">Back to Pick 3</button></div>
      <div class="lowcard"><div class="row">
        <button class="check ${d.low.done ? "on" : ""}" data-a="toggleLow" aria-label="Done">${ICON.check}</button>
        <input data-in="low" value="${esc(d.low.text)}" placeholder="The one small thing I'll do" style="background:rgba(255,255,255,.6)">
      </div>
      <p class="small" style="margin:10px 0 0">Rest is part of the plan. Your other picks will still be here tomorrow.</p></div>
      ${d.low.text && !d.low.done ? `<button class="btn gold full" style="margin-top:10px" data-a="focusLow">${ICON.play.replace("<svg", '<svg style="width:16px;height:16px;fill:#fff"')} Just start: 5 minutes</button>` : ""}
    </section>`;
  }
  function scale(field, val) {
    return `<div class="scale">${[1, 2, 3, 4, 5].map((n) => `<button class="${val === n ? "on" : ""}" data-a="ci" data-f="${field}" data-n="${n}" aria-label="${field} ${n}">${n}</button>`).join("")}</div>`;
  }
  function checkinCard(d) {
    return `<section class="card"><div class="hd"><h2><span class="chip sage">Check-in</span><span class="hint">1 = low, 5 = great</span></h2></div>
      <div class="cirow"><span>Energy</span>${scale("energy", d.ci.energy)}</div>
      <div class="cirow"><span>Focus</span>${scale("focus", d.ci.focus)}</div>
      <div class="cirow"><span>Mood</span>${scale("mood", d.ci.mood)}</div>
      <div class="cirow"><span>Water</span><div class="water">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<button class="${d.water >= n ? "on" : ""}" data-a="water" data-n="${n}" aria-label="${n} glasses"></button>`).join("")}</div></div>
      ${d.ci.energy && d.ci.energy <= 2 && !d.lowMode ? `<div class="full3">Running low? <button class="btn sm ghost" data-a="lowMode">Switch to low-energy day</button></div>` : ""}
    </section>`;
  }
  function timelineCard(d, k) {
    const H0 = 6, H1 = 23, PX = 34;
    let hrs = ""; for (let h = H0; h < H1; h++) hrs += `<div class="hr"><span>${fmtTime(pad(h) + ":00")}</span></div>`;
    const blocks = d.picks.filter((p) => p.start).map((p) => {
      const [h, m] = p.start.split(":").map(Number); const top = ((h + m / 60) - H0) * PX; const ht = Math.max(26, (Number(p.dur || 30) / 60) * PX - 3);
      if (h < H0 || h >= H1) return "";
      return `<div class="blk ${p.done ? "done" : ""}" style="top:${top + 1}px;height:${ht}px">${esc(p.text)}</div>`;
    }).join("");
    let now = ""; if (k === todayK()) { const n = new Date(); const t = n.getHours() + n.getMinutes() / 60; if (t >= H0 && t < H1) now = `<div class="now" style="top:${(t - H0) * PX}px"></div>`; }
    const any = d.picks.some((p) => p.start);
    return `<section class="card"><div class="hd"><h2><span class="chip sky">Time blocks</span></h2>
      ${any ? `<button class="btn sm ghost" data-a="ics">${ICON.cal.replace("<svg", '<svg style="width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2"')} Add to calendar</button>` : `<span class="hint">tap + set a time</span>`}</div>
      <div class="tl" style="height:${(H1 - H0) * PX}px;overflow:hidden">${hrs}${blocks}${now}</div></section>`;
  }

  // ---------------------------------------------------------------- DUMP
  const PILES = [["inbox", "Inbox"], ["today", "Do today"], ["schedule", "Scheduled"], ["help", "Ask for help"], ["letgo", "Let go"]];
  function vDump() {
    const tab = ui.dumpTab;
    const list = state.dump.filter((i) => (tab === "inbox" ? !i.pile : i.pile === tab)).sort((a, b) => b.t - a.t);
    const count = (p) => state.dump.filter((i) => (p === "inbox" ? !i.pile : i.pile === p)).length;
    return `
    <section class="card">
      <div class="hd"><h2><span class="chip lav">Everything on my mind</span></h2><span class="hint">one thought per line</span></div>
      <textarea id="dumpin" placeholder="Call the dentist&#10;Reply to Sam&#10;Buy birthday gift&#10;..." rows="4"></textarea>
      <button class="btn full" style="margin-top:10px" data-a="dumpAdd">Add to brain dump</button>
    </section>
    <div class="tabs">${PILES.map(([p, l]) => `<button class="${tab === p ? "on" : ""}" data-a="dtab" data-p="${p}">${l} (${count(p)})</button>`).join("")}</div>
    ${tab === "inbox" && list.length ? `<p class="hint" style="margin:0">Sort each one: do it today, give it a date, ask someone, or let it go.</p>` : ""}
    <div class="grid" style="gap:10px">
    ${list.length ? list.map((i) => dumpItem(i, tab)).join("") : `<div class="empty"><div class="big">${tab === "inbox" ? "Your head is clear" : "Nothing here yet"}</div>${tab === "inbox" ? "Write down anything that's taking up space." : ""}</div>`}
    </div>`;
  }
  function dumpItem(i, tab) {
    let extra = "";
    if (ui.schedFor === i.id) extra = `<div class="row"><input type="date" id="sd-${i.id}" value="${dkey(addDays(new Date(), 1))}"><button class="btn sm" data-a="schedSave" data-id="${i.id}">Save</button></div>`;
    if (ui.helpFor === i.id) extra = `<div class="row"><input id="hp-${i.id}" placeholder="Who could help?"><button class="btn sm" data-a="helpSave" data-id="${i.id}">Save</button></div>`;
    const sub = i.pile === "schedule" && i.date ? `<span class="tchip">${fmtShort(i.date)}</span>` : i.pile === "help" && i.who ? `<span class="tchip" style="background:var(--sage)">Ask ${esc(i.who)}</span>` : "";
    return `<div class="item">
      <div class="row"><span class="grow">${esc(i.text)}</span>${sub}<button class="minibtn" data-a="dumpDel" data-id="${i.id}" aria-label="Delete">${ICON.x}</button></div>
      ${tab === "inbox" ? `<div class="acts">
        <button class="a-today" data-a="pile" data-p="today" data-id="${i.id}">Do today</button>
        <button class="a-sched" data-a="pile" data-p="schedule" data-id="${i.id}">Schedule</button>
        <button class="a-help" data-a="pile" data-p="help" data-id="${i.id}">Ask for help</button>
        <button class="a-go" data-a="pile" data-p="letgo" data-id="${i.id}">Let it go</button></div>`
        : `<div class="row">${tab === "today" ? `<button class="btn sm" data-a="toPick" data-id="${i.id}">Add to Pick 3</button>` : ""}${tab === "letgo" ? `<span class="hint grow">Let go. Not now, not yours.</span>` : ""}<button class="btn sm ghost" data-a="pile" data-p="" data-id="${i.id}">Back to inbox</button></div>`}
      ${extra}</div>`;
  }

  // ---------------------------------------------------------------- WEEK
  function weekStartOf(k) { const d = parseKey(k); const ws = state.settings.weekStart; return addDays(d, -((d.getDay() - ws + 7) % 7)); }
  function vWeek() {
    const ws = weekStartOf(ui.weekRef), wk = dkey(ws), we = addDays(ws, 6);
    const w = (state.weeks[wk] = state.weeks[wk] || { big: ["", "", ""], reset: {}, worked: "" });
    const days = [...Array(7)].map((_, i) => dkey(addDays(ws, i)));
    const strip = days.map((k) => {
      const d = peekDay(k) || { picks: [] }; const dd = parseKey(k);
      const dots = [0, 1, 2].map((i) => `<i class="${d.picks[i] && d.picks[i].done ? "on" : ""}"></i>`).join("");
      return `<button class="wday ${k === todayK() ? "today" : ""}" data-a="gotoDay" data-k="${k}"><b>${WD[dd.getDay()].slice(0, 3).toUpperCase()}</b><span class="d">${dd.getDate()}</span><div class="dots">${dots}</div></button>`;
    }).join("");
    return `
    <section class="card"><div class="hd">
      <button class="minibtn" data-a="wk" data-n="-7" aria-label="Previous week">${ICON.left}</button>
      <div style="text-align:center"><div class="serif" style="font-size:1.2em">${fmtShort(wk)} – ${fmtShort(dkey(we))}</div><span class="small muted">Tap a day to plan it</span></div>
      <button class="minibtn" data-a="wk" data-n="7" aria-label="Next week">${ICON.right}</button></div>
      <div class="wstrip">${strip}</div></section>
    <div class="grid cols">
      <div class="grid">
        <section class="card"><div class="hd"><h2><span class="chip">3 big things</span><span class="hint">this week</span></h2></div>
          ${w.big.map((b, i) => `<div class="row" style="margin:6px 0"><span class="serif" style="color:var(--accent);font-size:1.4em;width:22px">${i + 1}</span><input data-in="big" data-i="${i}" data-w="${wk}" value="${esc(b)}" placeholder="Big thing #${i + 1}"></div>`).join("")}
        </section>
        <section class="card"><div class="hd"><h2><span class="chip blush">What worked?</span></h2><span class="hint">keep doing it</span></div>
          <textarea data-in="worked" data-w="${wk}" rows="3" placeholder="What helped this week? What will you try next week?">${esc(w.worked)}</textarea></section>
      </div>
      <div class="grid">
        <section class="card"><div class="hd"><h2><span class="chip sage">Weekly reset</span></h2><span class="small muted">${Object.values(w.reset).filter(Boolean).length}/${state.settings.reset.length}</span></div>
          ${state.settings.reset.map((r, i) => `<div class="reset"><button class="check ${w.reset[r] ? "on" : ""}" data-a="reset" data-w="${wk}" data-i="${i}" aria-label="${esc(r)}">${ICON.check}</button><span>${esc(r)}</span></div>`).join("")}
          <button class="btn sm ghost" style="margin-top:6px" data-a="more" data-m="settings">Edit checklist</button></section>
        <section class="card"><div class="hd"><h2><span class="chip sky">Energy & mood</span></h2></div>${miniChart(days)}</section>
      </div>
    </div>`;
  }
  function miniChart(days) {
    const W = 300, H = 110, P = 12;
    const pts = (f) => days.map((k, i) => { const v = (peekDay(k) || { ci: {} }).ci[f]; return v ? [P + (i * (W - 2 * P)) / (days.length - 1), H - P - ((v - 1) / 4) * (H - 2 * P)] : null; });
    const path = (arr) => { let s = "", started = false; arr.forEach((p) => { if (p) { s += (started ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1) + " "; started = true; } }); return s; };
    const e = pts("energy"), m = pts("mood");
    if (!e.some(Boolean) && !m.some(Boolean)) return `<div class="empty small">Do your daily check-in to see your week here.</div>`;
    const dots = (arr, c) => arr.filter(Boolean).map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${c}"/>`).join("");
    const grid = [1, 2, 3, 4, 5].map((v) => { const y = H - P - ((v - 1) / 4) * (H - 2 * P); return `<line x1="${P}" x2="${W - P}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-width="1"/>`; }).join("");
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${grid}<path d="${path(e)}" fill="none" stroke="var(--brand2)" stroke-width="2.5"/>${dots(e, "var(--brand2)")}<path d="${path(m)}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-dasharray="5 4"/>${dots(m, "var(--accent)")}</svg>
      <div class="legend"><span><i style="background:var(--brand2)"></i>Energy</span><span><i style="background:var(--accent)"></i>Mood</span></div>`;
  }

  // ---------------------------------------------------------------- HABITS
  const HCOLORS = ["#3F8A6B", "#C49A3C", "#2E6676", "#B5636B", "#6A5E93", "#D08C3E"];
  function streak(h) {
    // flexible streak: a single missed day doesn't break it; two misses in a row do. Today not done yet doesn't count as a miss.
    let s = 0, miss = 0, d = new Date();
    if (!h.log[dkey(d)]) d = addDays(d, -1);
    for (let i = 0; i < 400; i++) {
      if (h.log[dkey(d)]) { s++; miss = 0; } else { miss++; if (miss >= 2) break; }
      d = addDays(d, -1);
    }
    return s;
  }
  function vHabits() {
    const t = todayK(); const last7 = [...Array(7)].map((_, i) => dkey(addDays(new Date(), i - 6)));
    const rows = state.habits.map((h) => {
      const editing = ui.habitEdit === h.id;
      return `<div class="habit" style="--hc:${h.color}">
        <div><b>${esc(h.name)}</b><div class="streak">Streak <b>${streak(h)}</b> days · ${Object.keys(h.log).length} total
          <button class="small muted" data-a="habitEdit" data-id="${h.id}" style="margin-left:6px;text-decoration:underline">edit</button></div></div>
        <button class="bigcheck ${h.log[t] ? "on" : ""}" data-a="habitTog" data-id="${h.id}" data-k="${t}" aria-label="Done today">${ICON.check}</button>
        <div class="hdots">${last7.map((k) => `<button class="${h.log[k] ? "on" : ""}" data-a="habitTog" data-id="${h.id}" data-k="${k}">${WD[parseKey(k).getDay()][0]}</button>`).join("")}</div>
        ${editing ? `<div class="editbox" style="grid-column:1/-1"><input id="hn-${h.id}" value="${esc(h.name)}"><div class="row"><button class="btn sm" data-a="habitRename" data-id="${h.id}">Save</button><button class="btn sm ghost" data-a="habitDel" data-id="${h.id}">Delete habit</button></div></div>` : ""}
      </div>`;
    }).join("");
    return `<section class="card">
      <div class="hd"><h2><span class="chip sage">My habits</span></h2><span class="hint">tap a day to fill it in</span></div>
      ${rows || `<div class="empty"><div class="big">Start with one tiny habit</div>Drink water, take a walk, read 2 pages...</div>`}
      <div class="row" style="margin-top:12px"><input id="newhabit" placeholder="New habit" enterkeyhint="done"><button class="btn" data-a="habitAdd">Add</button></div>
    </section>
    <section class="card"><div class="hd"><h2><span class="chip">Never miss twice</span></h2></div>
      <p class="small" style="margin:0">Missed a day? It happens. Your streak keeps going as long as you don't miss two days in a row. Progress, not perfection.</p></section>`;
  }

  // ---------------------------------------------------------------- MONEY
  function mon(mk) { return (state.money[mk] = state.money[mk] || { income: [], bills: [], spend: [], goal: { name: "", target: 0, saved: 0 } }); }
  function vMoney() {
    const mk = ui.monthRef, m = mon(mk); const [y, mo] = mk.split("-").map(Number);
    const tin = m.income.reduce((a, b) => a + Number(b.amount || 0), 0), tb = m.bills.reduce((a, b) => a + Number(b.amount || 0), 0), ts = m.spend.reduce((a, b) => a + Number(b.amount || 0), 0);
    const isCur = mk === monthKey(new Date()); const today = new Date().getDate();
    const bills = m.bills.slice().sort((a, b) => (a.paid - b.paid) || (a.due - b.due)).map((b) => {
      let st = ""; if (b.paid) st = `<span class="due paid">Paid</span>`; else if (isCur && b.due) { const diff = b.due - today; st = diff < 0 ? `<span class="due late">Overdue</span>` : diff <= 3 ? `<span class="due soon">Due ${diff === 0 ? "today" : "in " + diff + "d"}</span>` : ""; }
      return `<div class="line"><button class="check ${b.paid ? "on" : ""}" data-a="billPaid" data-id="${b.id}" aria-label="Paid">${ICON.check}</button><div class="grow"><div>${esc(b.name)}</div><span class="small muted">${b.due ? "Due on the " + b.due + ordinal(b.due) : ""}</span></div>${st}<b>${money(b.amount)}</b><button class="minibtn" data-a="mDel" data-t="bills" data-id="${b.id}" aria-label="Delete">${ICON.x}</button></div>`;
    }).join("");
    const g = m.goal; const pct = g.target ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
    const prevMk = monthKey(new Date(y, mo - 2, 1));
    return `
    <section class="card"><div class="hd">
      <button class="minibtn" data-a="mon" data-n="-1" aria-label="Previous month">${ICON.left}</button>
      <div class="serif" style="font-size:1.25em">${MONTHS[mo - 1]} ${y}</div>
      <button class="minibtn" data-a="mon" data-n="1" aria-label="Next month">${ICON.right}</button></div>
      <div class="stats"><div class="stat"><span>Money in</span><b>${money(tin)}</b></div><div class="stat"><span>Bills</span><b>${money(tb)}</b></div><div class="stat"><span>Spent</span><b>${money(ts)}</b></div><div class="stat left"><span>Left</span><b>${money(tin - tb - ts)}</b></div></div>
    </section>
    <div class="grid cols">
      <div class="grid">
        <section class="card"><div class="hd"><h2><span class="chip butter">Bills</span></h2>${!m.bills.length && state.money[prevMk] && state.money[prevMk].bills.length ? `<button class="btn sm ghost" data-a="copyBills" data-from="${prevMk}">Copy last month's bills</button>` : ""}</div>
          ${bills || `<div class="empty small">Add your bills and tick them off when paid.</div>`}
          <div class="addgrid4" style="margin-top:10px"><input id="bn" placeholder="Bill"><input id="bd" type="number" min="1" max="31" placeholder="Day"><input id="ba" type="number" step="0.01" placeholder="Amount"><button class="btn" data-a="billAdd">Add</button></div></section>
        <section class="card"><div class="hd"><h2><span class="chip sage">Money in</span></h2></div>
          ${m.income.map((i) => `<div class="line"><span class="grow">${esc(i.name)}</span><b>${money(i.amount)}</b><button class="minibtn" data-a="mDel" data-t="income" data-id="${i.id}" aria-label="Delete">${ICON.x}</button></div>`).join("") || `<div class="empty small">Paychecks, side gigs, anything coming in.</div>`}
          <div class="addgrid" style="margin-top:10px"><input id="inn" placeholder="Source"><input id="ina" type="number" step="0.01" placeholder="Amount"><button class="btn" data-a="incAdd">Add</button></div></section>
      </div>
      <div class="grid">
        <section class="card"><div class="hd"><h2><span class="chip blush">Spending log</span></h2></div>
          <div class="addgrid"><input id="sn" placeholder="What"><input id="sa" type="number" step="0.01" placeholder="Amount"><button class="btn" data-a="spAdd">Add</button></div>
          <div style="margin-top:8px">${m.spend.slice().reverse().slice(0, 30).map((s) => `<div class="line"><span class="small muted" style="width:46px">${fmtShort(s.date)}</span><span class="grow">${esc(s.name)}</span><b>${money(s.amount)}</b><button class="minibtn" data-a="mDel" data-t="spend" data-id="${s.id}" aria-label="Delete">${ICON.x}</button></div>`).join("") || `<div class="empty small">Log it in 3 seconds, right after you spend.</div>`}</div></section>
        <section class="card"><div class="hd"><h2><span class="chip sky">Saving for</span></h2>${g.target ? `<b>${pct}%</b>` : ""}</div>
          <div class="row"><input data-in="goalName" data-m="${mk}" value="${esc(g.name)}" placeholder="New laptop, trip, emergency fund..."><input data-in="goalTarget" data-m="${mk}" type="number" value="${g.target || ""}" placeholder="Goal" style="max-width:110px"></div>
          <div class="bar" style="margin:12px 0 6px"><i style="width:${pct}%"></i></div>
          <div class="row small muted"><span class="grow">${money(g.saved)} saved${g.target ? " of " + money(g.target) : ""}</span></div>
          <div class="row" style="margin-top:8px"><input id="ga" type="number" step="0.01" placeholder="Amount"><button class="btn gold" data-a="goalAdd">+ Add to savings</button></div></section>
      </div>
    </div>`;
  }
  const ordinal = (n) => (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");

  // ---------------------------------------------------------------- MORE
  function vMore() {
    const m = ui.more;
    if (m === "wins") return vWins();
    if (m === "insights") return vInsights();
    if (m === "settings") return vSettings();
    if (m === "backup") return vBackup();
    if (m === "install") return vInstall();
    if (m === "help") return vHelp();
    const items = [["wins", "Wins jar", "Every win you've logged, in one place", ICON.star, "var(--butter)"],
      ["insights", "Insights", "Your energy, focus and follow-through", ICON.chart, "var(--sky)"],
      ["settings", "Settings", "Name, colors, dark mode, calm mode, text", ICON.gear, "var(--sage)"],
      ["backup", "Backup & devices", "Save a backup or move to a new device", ICON.save, "var(--blush)"],
      ["install", "Install the app", "Add Pick 3 to your home screen", ICON.phone, "var(--lav)"],
      ["help", "How Pick 3 works", "The method, in one minute", ICON.help, "var(--butter)"]];
    return `<div class="menu">${items.map(([k, t, s, ic, c]) => `<button data-a="more" data-m="${k}"><i style="background:${c}">${ic}</i><div><b>${t}</b><span>${s}</span></div></button>`).join("")}</div>
      <p class="small muted" style="text-align:center;margin-top:10px">Pick 3 Planner App v${VERSION} · Made by DwelloraCo<br>Your data stays on this device. No account, no tracking.</p>`;
  }
  const back = `<button class="btn sm ghost" data-a="more" data-m="" style="justify-self:start">‹ Back</button>`;
  function allWins() {
    const fromDays = Object.entries(state.days).filter(([, d]) => d.win && d.win.trim()).map(([k, d]) => ({ date: k, text: d.win.trim() }));
    return fromDays.concat(state.wins).sort((a, b) => (a.date < b.date ? 1 : -1));
  }
  function vWins() {
    const w = allWins();
    return `${back}<section class="card"><div class="hd"><h2><span class="chip">Wins jar</span></h2><span class="small muted">${w.length} wins</span></div>
      <div class="row"><input id="winin" placeholder="Add a win, any size"><button class="btn" data-a="winAdd">Add</button></div>
      ${w.length ? `<button class="btn gold full" style="margin-top:10px" data-a="winRandom">Remind me of a win</button><div id="winpick"></div>` : ""}</section>
      <div class="grid" style="gap:10px">${w.map((x) => `<div class="win"><small>${fmtDate(x.date)}</small>${esc(x.text)}</div>`).join("") || `<div class="empty"><div class="big">Your jar is waiting</div>Every "win of the day" lands here automatically.</div>`}</div>`;
  }
  function vInsights() {
    const days = [...Array(30)].map((_, i) => dkey(addDays(new Date(), i - 29)));
    let picks = 0, done = 0, low = 0; const sums = { energy: [], focus: [], mood: [] }; const byWd = [0, 0, 0, 0, 0, 0, 0];
    days.forEach((k) => { const d = peekDay(k); if (!d) return; picks += d.picks.length; const dn = d.picks.filter((p) => p.done).length; done += dn; byWd[parseKey(k).getDay()] += dn; if (d.lowMode) low++; ["energy", "focus", "mood"].forEach((f) => d.ci[f] && sums[f].push(d.ci[f])); });
    const avg = (a) => (a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : "–");
    const mins = state.focusLog.filter((f) => days.includes(f.date)).reduce((a, b) => a + b.min, 0);
    const best = Math.max(...byWd) > 0 ? WD[byWd.indexOf(Math.max(...byWd))] : "–";
    return `${back}<section class="card"><div class="hd"><h2><span class="chip sky">Last 30 days</span></h2></div>
      <div class="kpi"><div><b>${picks ? Math.round((done / picks) * 100) + "%" : "–"}</b><span>of picks done (${done}/${picks})</span></div><div><b>${mins}</b><span>minutes focused</span></div>
      <div><b>${avg(sums.energy)}</b><span>average energy</span></div><div><b>${avg(sums.mood)}</b><span>average mood</span></div>
      <div><b>${best}</b><span>your most productive day</span></div><div><b>${low}</b><span>low-energy days (rest counts)</span></div></div></section>
      <section class="card"><div class="hd"><h2><span class="chip sage">Energy & mood trend</span></h2></div>${miniChart(days)}</section>
      <p class="hint" style="text-align:center">Notice patterns, not perfection. Plan hard things for your best days.</p>`;
  }
  function sw(key, on, label, sub) { return `<div class="toggle"><div><b>${label}</b><div class="small muted">${sub}</div></div><button class="sw ${on ? "on" : ""}" data-a="set" data-k="${key}" role="switch" aria-checked="${on}" aria-label="${label}"></button></div>`; }
  function vSettings() {
    const s = state.settings;
    const themes = [["teal", "#004151"], ["sage", "#3E5C47"], ["lavender", "#4B3F72"], ["blush", "#8A4B45"], ["ocean", "#1F4E79"], ["charcoal", "#2F3437"]];
    return `${back}<section class="card"><div class="hd"><h2><span class="chip">You</span></h2></div>
      <label class="small muted">Your first name (for your greeting)<input data-in="name" value="${esc(s.name)}" placeholder="Name"></label></section>
      <section class="card"><div class="hd"><h2><span class="chip lav">Look & feel</span></h2></div>
      <div class="small muted" style="margin-bottom:8px">Color theme</div>
      <div class="swatches">${themes.map(([k, c]) => `<button class="${s.theme === k ? "on" : ""}" style="background:${c}" data-a="theme" data-k="${k}" aria-label="${k} theme"></button>`).join("")}</div>
      <div class="small muted" style="margin:14px 0 8px">Dark mode</div>
      <div class="seg">${[["auto", "Auto"], ["off", "Light"], ["on", "Dark"]].map(([k, l]) => `<button class="${s.dark === k ? "on" : ""}" data-a="dark" data-k="${k}">${l}</button>`).join("")}</div>
      <div style="margin-top:8px">${sw("calm", s.calm, "Calm mode", "No animations, softer colors")}${sw("bigtext", s.bigtext, "Bigger text", "Easier to read")}${sw("readable", s.readable, "Readable font", "Atkinson Hyperlegible, designed for low vision and dyslexia")}</div></section>
      <section class="card"><div class="hd"><h2><span class="chip sage">Planning</span></h2></div>
      <div class="small muted" style="margin-bottom:8px">Week starts on</div>
      <div class="seg">${[[0, "Sunday"], [1, "Monday"]].map(([k, l]) => `<button class="${s.weekStart === k ? "on" : ""}" data-a="ws" data-k="${k}">${l}</button>`).join("")}</div>
      <label class="small muted" style="display:block;margin-top:12px">Currency symbol<input data-in="currency" value="${esc(s.currency)}" maxlength="3" style="max-width:90px"></label>
      <label class="small muted" style="display:block;margin-top:12px">Weekly reset checklist (one per line)<textarea data-in="reset" rows="6">${esc(s.reset.join("\n"))}</textarea></label></section>
      <section class="card"><div class="hd"><h2><span class="chip blush">Start over</span></h2></div>
      <p class="small muted" style="margin-top:0">Deletes everything on this device. Export a backup first if you might want it back.</p>
      <button class="btn ghost" data-a="wipe">Erase all data</button></section>`;
  }
  function needsBackup() {
    const hasData = Object.keys(state.days).length > 3 || state.dump.length > 5;
    if (!hasData) return false;
    if (!state.settings.lastBackup) return true;
    return (Date.now() - state.settings.lastBackup) / 864e5 > 14;
  }
  function vBackup() {
    const lb = state.settings.lastBackup;
    return `${back}<section class="card"><div class="hd"><h2><span class="chip blush">Backup</span></h2></div>
      <p style="margin-top:0">Your planner is saved privately on this device. A backup file keeps it safe if you clear your browser or get a new phone.</p>
      <p class="small muted">Last backup: ${lb ? new Date(lb).toLocaleDateString() : "never"}</p>
      <button class="btn full" data-a="export">${ICON.save.replace("<svg", '<svg style="width:18px;height:18px;stroke:#fff;fill:none;stroke-width:2"')} Save backup file</button></section>
      <section class="card"><div class="hd"><h2><span class="chip sky">Restore or move devices</span></h2></div>
      <ol class="steps small" style="padding-left:18px;margin-top:0"><li>On your old device: tap <b>Save backup file</b>.</li><li>Send the file to your new device (AirDrop, email or cloud drive).</li><li>On your new device: open the app and tap <b>Restore from file</b>.</li></ol>
      <label class="btn ghost full" style="cursor:pointer">Restore from file<input type="file" id="importf" accept=".json,application/json" class="hidden"></label>
      <p class="small muted">Restoring replaces what's on this device with the backup.</p></section>`;
  }
  let deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredPrompt = e; });
  function vInstall() {
    const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    return `${back}${standalone ? `<div class="backupwarn" style="background:var(--sage)">You're using the installed app. Nice!</div>` : ""}
      ${deferredPrompt ? `<button class="btn gold full" data-a="install">Install Pick 3 now</button>` : ""}
      <section class="card"><div class="hd"><h2><span class="chip">iPhone & iPad</span></h2></div>
      <ol class="steps" style="padding-left:18px;margin:0"><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (square with an arrow).</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol></section>
      <section class="card"><div class="hd"><h2><span class="chip sage">Android</span></h2></div>
      <ol class="steps" style="padding-left:18px;margin:0"><li>Open this page in <b>Chrome</b>.</li><li>Tap the <b>⋮</b> menu.</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li></ol></section>
      <section class="card"><div class="hd"><h2><span class="chip sky">Computer (Chrome or Edge)</span></h2></div>
      <p style="margin:0">Click the <b>install</b> icon at the right end of the address bar, or bookmark this page.</p></section>
      <p class="hint" style="text-align:center">Once installed, Pick 3 opens like an app and works offline.</p>`;
  }
  function vHelp() {
    return `${back}<section class="card"><div class="hd"><h2><span class="chip">The Pick 3 method</span></h2></div>
      <ol class="steps" style="padding-left:18px;margin:0">
      <li><b>Brain dump.</b> Write down everything in your head. No order, no judging.</li>
      <li><b>Sort it.</b> Do today, schedule it, ask for help, or let it go.</li>
      <li><b>Pick 3.</b> Choose only three things for today. That's the whole list.</li>
      <li><b>Time block.</b> Give each one a time, then tap <b>Add to calendar</b> to get reminders on your phone.</li>
      <li><b>Just start.</b> Tap ▶ for a focus timer. Stuck? Start with 5 minutes.</li>
      <li><b>Check in.</b> Rate energy, focus and mood. Low energy? Switch to a low-energy day: one thing is enough.</li>
      <li><b>Notice wins.</b> Write one win a day. Your Wins jar keeps them all.</li></ol></section>
      <section class="card"><div class="hd"><h2><span class="chip sage">Good to know</span></h2></div>
      <ul class="small" style="padding-left:18px;margin:0"><li>Works offline after the first visit.</li><li>Your data stays on this device. Save a backup now and then.</li><li>This planner is an organizing tool, not medical advice or treatment.</li></ul></section>`;
  }

  const VIEWS = { today: vToday, dump: vDump, week: vWeek, habits: vHabits, money: vMoney, more: vMore };

  // ---------------------------------------------------------------- focus timer
  let timer = null;
  function openFocus(label, mins, pickRef) {
    timer = { label, total: mins * 60, left: mins * 60, end: null, running: false, pickRef, int: null };
    drawFocus(); startTimer();
  }
  function drawFocus() {
    let el = $("#focus"); if (!el) { el = document.createElement("div"); el.id = "focus"; el.className = "focus"; document.body.appendChild(el); }
    const t = timer; const R = 120, C = 2 * Math.PI * R; const frac = t.left / t.total;
    const mm = Math.floor(t.left / 60), ss = Math.floor(t.left % 60);
    el.innerHTML = `<button class="close" data-a="fClose">Close</button>
      <div class="small" style="opacity:.75;margin-bottom:6px">FOCUS</div><div class="task">${esc(t.label)}</div>
      <div class="ringwrap"><svg class="ringsvg" viewBox="0 0 280 280"><circle cx="140" cy="140" r="${R}" stroke="rgba(255,255,255,.15)" stroke-width="14" fill="none"/>
        <circle cx="140" cy="140" r="${R}" stroke="var(--accent)" stroke-width="14" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}" transform="rotate(-90 140 140)"/></svg>
      <div class="time">${pad(mm)}:${pad(ss)}</div></div>
      ${t.left > 0 ? `<div class="presets">${[5, 15, 25, 45].map((m) => `<button class="${t.total === m * 60 ? "on" : ""}" data-a="fSet" data-n="${m}">${m === 5 ? "Just start · 5" : m} min</button>`).join("")}<button data-a="fPlus">+5</button></div>
      <div class="ctl"><button class="btn" data-a="fToggle">${t.running ? "Pause" : "Start"}</button><button class="btn ghost" data-a="fReset">Reset</button></div>`
        : `<div class="serif" style="font-size:1.4em;margin:6px 0 14px">Time! Nice work.</div><div class="ctl">${t.pickRef ? `<button class="btn" data-a="fDone">Mark it done</button>` : ""}<button class="btn ghost" data-a="fSet" data-n="5">5 more minutes</button></div>`}`;
  }
  function startTimer() { const t = timer; if (!t || t.left <= 0) return; t.running = true; t.end = Date.now() + t.left * 1000; clearInterval(t.int); t.int = setInterval(tick, 250); drawFocus(); }
  function pauseTimer() { const t = timer; t.running = false; clearInterval(t.int); t.left = Math.max(0, Math.round((t.end - Date.now()) / 1000)); drawFocus(); }
  function tick() {
    const t = timer; if (!t) return;
    t.left = Math.max(0, (t.end - Date.now()) / 1000);
    if (t.left <= 0) { clearInterval(t.int); t.running = false; logFocus(Math.round(t.total / 60)); chime(); if (navigator.vibrate) navigator.vibrate([200, 100, 200]); }
    drawFocus();
  }
  function logFocus(min) {
    state.focusLog.push({ date: todayK(), min });
    if (timer.pickRef) { const d = day(timer.pickRef.k); const p = d.picks.find((x) => x.id === timer.pickRef.id); if (p) p.focus = (p.focus || 0) + min; }
    save();
  }
  function chime() {
    try { const ac = new (window.AudioContext || window.webkitAudioContext)(); [0, 0.25, 0.5].forEach((dt, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = [660, 880, 990][i]; g.gain.setValueAtTime(0.0001, ac.currentTime + dt); g.gain.exponentialRampToValueAtTime(0.25, ac.currentTime + dt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dt + 0.4); o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + dt); o.stop(ac.currentTime + dt + 0.45); }); } catch (e) {}
  }
  function closeFocus() { if (timer) { clearInterval(timer.int); if (timer.running) { const used = Math.round((timer.total - (timer.end - Date.now()) / 1000) / 60); if (used >= 1) logFocus(used); } } timer = null; const el = $("#focus"); if (el) el.remove(); render(); }

  // ---------------------------------------------------------------- misc helpers
  function toast(msg) { const old = $(".toast"); if (old) old.remove(); const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
  function confetti() {
    if (state.settings.calm) return; const c = document.createElement("div"); c.className = "confetti";
    const cols = ["#C49A3C", "#004151", "#D5E0CF", "#F2DCCF", "#D4E3E7", "#E0DAEA"];
    for (let i = 0; i < 60; i++) { const p = document.createElement("i"); p.style.left = Math.random() * 100 + "vw"; p.style.background = cols[i % cols.length]; p.style.animationDelay = Math.random() * 0.5 + "s"; p.style.animationDuration = 1.2 + Math.random() * 1 + "s"; c.appendChild(p); }
    document.body.appendChild(c); setTimeout(() => c.remove(), 2800);
  }
  function download(name, text, type) { const b = new Blob([text], { type }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function makeICS(k) {
    const d = day(k); const ymd = k.replace(/-/g, ""); const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const icsEsc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
    const ev = d.picks.filter((p) => p.start).map((p) => ["BEGIN:VEVENT", "UID:" + p.id + "-" + ymd + "@pick3", "DTSTAMP:" + stamp, "DTSTART:" + ymd + "T" + p.start.replace(":", "") + "00", "DURATION:PT" + (p.dur || 30) + "M", "SUMMARY:" + icsEsc("Pick 3: " + p.text), "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc(p.text), "TRIGGER:-PT5M", "END:VALARM", "END:VEVENT"].join("\r\n"));
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//DwelloraCo//Pick 3 Planner//EN", "CALSCALE:GREGORIAN"].concat(ev, ["END:VCALENDAR"]).join("\r\n");
  }
  function addPick(k, text) {
    const d = day(k); if (d.picks.length >= 3) { toast("Pick 3 is full. Finish or swap one first."); return false; }
    d.picks.push({ id: uid(), text, done: false }); return true;
  }

  // ---------------------------------------------------------------- events
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const a = b.dataset.a, id = b.dataset.id, k = ui.cur;
    const A = {
      nav: () => { ui.view = b.dataset.v; ui.more = b.dataset.m || null; ui.editing = null; if (ui.view === "today") ui.cur = todayK(); window.scrollTo(0, 0); },
      day: () => { const n = Number(b.dataset.n); ui.cur = n === 0 ? todayK() : dkey(addDays(parseKey(ui.cur), n)); ui.editing = null; },
      addPick: () => { const v = $("#newpick").value.trim(); if (v && addPick(k, v)) save(); },
      togglePick: () => { const d = day(k); const p = d.picks.find((x) => x.id === id); p.done = !p.done; save(); if (p.done && d.picks.length === 3 && d.picks.every((x) => x.done)) { confetti(); toast("All 3 done. That's a great day."); } },
      editPick: () => { ui.editing = ui.editing === id ? null : id; },
      savePick: () => { const p = day(k).picks.find((x) => x.id === id); const box = b.closest(".editbox"); p.text = $("[data-ed=text]", box).value.trim() || p.text; p.start = $("[data-ed=start]", box).value; p.dur = Number($("[data-ed=dur]", box).value); ui.editing = null; save(); },
      delPick: () => { const d = day(k); d.picks = d.picks.filter((x) => x.id !== id); ui.editing = null; save(); },
      pickBack: () => { const d = day(k); const p = d.picks.find((x) => x.id === id); d.picks = d.picks.filter((x) => x.id !== id); state.dump.push({ id: uid(), text: p.text, pile: null, t: Date.now() }); ui.editing = null; save(); toast("Moved back to your brain dump"); },
      fromDump: () => openPicker(),
      lowMode: () => { const d = day(k); d.lowMode = !d.lowMode; if (d.lowMode && !d.low.text) { const p = d.picks.find((x) => !x.done); if (p) d.low.text = p.text; } save(); },
      toggleLow: () => { const d = day(k); d.low.done = !d.low.done; save(); if (d.low.done) { confetti(); toast("Done. That counts."); } },
      focusLow: () => openFocus(day(k).low.text, 5, null),
      focus: () => { const p = day(k).picks.find((x) => x.id === id); openFocus(p.text, 25, { k, id }); },
      ci: () => { const d = day(k); const f = b.dataset.f, n = Number(b.dataset.n); d.ci[f] = d.ci[f] === n ? undefined : n; save(); },
      water: () => { const d = day(k); const n = Number(b.dataset.n); d.water = d.water === n ? n - 1 : n; save(); },
      ics: () => { download("pick3-" + k + ".ics", makeICS(k), "text/calendar"); toast("Open the file to add your blocks to your calendar"); },
      qdump: () => { const v = $("#qdump").value.trim(); if (v) { state.dump.push({ id: uid(), text: v, pile: null, t: Date.now() }); save(); toast("Added to brain dump"); } },
      sched2pick: () => { const i = state.dump.find((x) => x.id === id); if (addPick(k, i.text)) { state.dump = state.dump.filter((x) => x.id !== id); save(); } },
      dumpAdd: () => { const lines = $("#dumpin").value.split("\n").map((s) => s.trim()).filter(Boolean); lines.forEach((t, i) => state.dump.push({ id: uid(), text: t, pile: null, t: Date.now() + i })); if (lines.length) { save(); toast(lines.length + " thought" + (lines.length > 1 ? "s" : "") + " out of your head"); ui.dumpTab = "inbox"; } },
      dtab: () => { ui.dumpTab = b.dataset.p; ui.schedFor = ui.helpFor = null; },
      pile: () => {
        const i = state.dump.find((x) => x.id === id); const p = b.dataset.p;
        if (p === "schedule") { ui.schedFor = id; ui.helpFor = null; return; }
        if (p === "help") { ui.helpFor = id; ui.schedFor = null; return; }
        i.pile = p || null; if (!p) { delete i.date; delete i.who; }
        if (p === "today") { if (addPick(todayK(), i.text)) { state.dump = state.dump.filter((x) => x.id !== id); toast("Added to today's Pick 3"); } }
        if (p === "letgo") toast("Let it go. It's not yours to carry today.");
        save();
      },
      schedSave: () => { const i = state.dump.find((x) => x.id === id); const v = $("#sd-" + id).value; if (!v) return; i.pile = "schedule"; i.date = v; ui.schedFor = null; save(); toast("Scheduled for " + fmtShort(v)); },
      helpSave: () => { const i = state.dump.find((x) => x.id === id); i.pile = "help"; i.who = $("#hp-" + id).value.trim(); ui.helpFor = null; save(); },
      toPick: () => { const i = state.dump.find((x) => x.id === id); if (addPick(todayK(), i.text)) { state.dump = state.dump.filter((x) => x.id !== id); save(); toast("Added to today's Pick 3"); } },
      dumpDel: () => { state.dump = state.dump.filter((x) => x.id !== id); save(); },
      wk: () => { ui.weekRef = dkey(addDays(parseKey(ui.weekRef), Number(b.dataset.n))); },
      gotoDay: () => { ui.cur = b.dataset.k; ui.view = "today"; window.scrollTo(0, 0); },
      reset: () => { const w = state.weeks[b.dataset.w]; const r = state.settings.reset[Number(b.dataset.i)]; w.reset[r] = !w.reset[r]; save(); },
      habitAdd: () => { const v = $("#newhabit").value.trim(); if (v) { state.habits.push({ id: uid(), name: v, color: HCOLORS[state.habits.length % HCOLORS.length], log: {} }); save(); } },
      habitTog: () => { const h = state.habits.find((x) => x.id === id); const dk = b.dataset.k; if (h.log[dk]) delete h.log[dk]; else h.log[dk] = true; save(); },
      habitEdit: () => { ui.habitEdit = ui.habitEdit === id ? null : id; },
      habitRename: () => { const h = state.habits.find((x) => x.id === id); h.name = $("#hn-" + id).value.trim() || h.name; ui.habitEdit = null; save(); },
      habitDel: () => { if (confirmIt("Delete this habit and its history?")) { state.habits = state.habits.filter((x) => x.id !== id); save(); } },
      mon: () => { const [y, m] = ui.monthRef.split("-").map(Number); ui.monthRef = monthKey(new Date(y, m - 1 + Number(b.dataset.n), 1)); },
      billAdd: () => { const n = $("#bn").value.trim(); if (!n) return; mon(ui.monthRef).bills.push({ id: uid(), name: n, due: Number($("#bd").value) || 0, amount: Number($("#ba").value) || 0, paid: false }); save(); },
      billPaid: () => { const bl = mon(ui.monthRef).bills.find((x) => x.id === id); bl.paid = !bl.paid; save(); },
      copyBills: () => { mon(ui.monthRef).bills = state.money[b.dataset.from].bills.map((x) => ({ ...x, id: uid(), paid: false })); save(); toast("Bills copied. Nothing paid yet."); },
      incAdd: () => { const n = $("#inn").value.trim(); if (!n) return; mon(ui.monthRef).income.push({ id: uid(), name: n, amount: Number($("#ina").value) || 0 }); save(); },
      spAdd: () => { const n = $("#sn").value.trim(); const v = Number($("#sa").value); if (!n || !v) return; const now = new Date(); const mk = ui.monthRef; const dt = mk === monthKey(now) ? todayK() : mk + "-01"; mon(mk).spend.push({ id: uid(), name: n, amount: v, date: dt }); save(); },
      mDel: () => { const m = mon(ui.monthRef); m[b.dataset.t] = m[b.dataset.t].filter((x) => x.id !== id); save(); },
      goalAdd: () => { const v = Number($("#ga").value); if (!v) return; const g = mon(ui.monthRef).goal; g.saved = Math.round((Number(g.saved || 0) + v) * 100) / 100; save(); if (g.target && g.saved >= g.target) { confetti(); toast("Goal reached!"); } },
      more: () => { ui.view = "more"; ui.more = b.dataset.m || null; window.scrollTo(0, 0); },
      winAdd: () => { const v = $("#winin").value.trim(); if (v) { state.wins.push({ date: todayK(), text: v }); save(); toast("Into the jar"); } },
      winRandom: () => { const w = allWins(); const x = w[Math.floor(Math.random() * w.length)]; $("#winpick").innerHTML = `<div class="win" style="margin-top:10px"><small>${fmtDate(x.date)}</small>${esc(x.text)}</div>`; return "norender"; },
      set: () => { const kk = b.dataset.k; state.settings[kk] = !state.settings[kk]; save(); },
      theme: () => { state.settings.theme = b.dataset.k; save(); },
      dark: () => { state.settings.dark = b.dataset.k; save(); },
      ws: () => { state.settings.weekStart = Number(b.dataset.k); save(); },
      wipe: () => { if (confirmIt("Erase everything on this device? This can't be undone.")) { state = fresh(); state.settings.onboarded = true; save(); toast("All data erased"); } },
      export: () => { state.settings.lastBackup = Date.now(); save(); download("pick3-backup-" + todayK() + ".json", JSON.stringify(state, null, 1), "application/json"); toast("Backup saved. Keep it somewhere safe."); },
      install: async () => { if (deferredPrompt) { deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; render(); } },
      fClose: () => { closeFocus(); return "norender"; },
      fToggle: () => { timer.running ? pauseTimer() : startTimer(); return "norender"; },
      fReset: () => { clearInterval(timer.int); timer.running = false; timer.left = timer.total; drawFocus(); return "norender"; },
      fSet: () => { clearInterval(timer.int); timer.total = timer.left = Number(b.dataset.n) * 60; timer.running = false; startTimer(); return "norender"; },
      fPlus: () => { timer.total += 300; if (timer.running) timer.end += 300000; else timer.left += 300; drawFocus(); return "norender"; },
      fDone: () => { const d = day(timer.pickRef.k); const p = d.picks.find((x) => x.id === timer.pickRef.id); if (p) p.done = true; save(); const all = d.picks.length === 3 && d.picks.every((x) => x.done); timer = null; $("#focus").remove(); render(); if (all) confetti(); toast("Done!"); return "norender"; },
      pickChoose: () => { const i = state.dump.find((x) => x.id === id); if (addPick(k, i.text)) { state.dump = state.dump.filter((x) => x.id !== id); save(); } closeSheet(); },
      sheetClose: () => closeSheet(),
      ob: () => onboard(Number(b.dataset.step)),
      obTheme: () => { state.settings.theme = b.dataset.k; applySettings(); document.querySelectorAll("[data-a=obTheme]").forEach((x) => x.classList.toggle("on", x === b)); return "norender"; },
      obWs: () => { state.settings.weekStart = Number(b.dataset.k); document.querySelectorAll("[data-a=obWs]").forEach((x) => x.classList.toggle("on", x === b)); return "norender"; },
    };
    if (!A[a]) return;
    const r = A[a]();
    if (r !== "norender" && !(a in { sheetClose: 1, pickChoose: 1, ob: 1 })) render();
    if (a === "pickChoose") render();
  });
  // enter key on single inputs
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.shiftKey) return;
    const map = { newpick: "addPick", qdump: "qdump", newhabit: "habitAdd", winin: "winAdd", ga: "goalAdd", sa: "spAdd", ina: "incAdd", ba: "billAdd" };
    const t = e.target; if (t && map[t.id]) { e.preventDefault(); const btn = document.querySelector(`[data-a=${map[t.id]}]`); if (btn) btn.click(); }
  });
  // text fields that save as you type
  document.addEventListener("input", (e) => {
    const t = e.target, f = t.dataset && t.dataset.in; if (!f) return;
    const k = ui.cur;
    if (f === "win") day(k).win = t.value;
    else if (f === "low") day(k).low.text = t.value;
    else if (f === "big") state.weeks[t.dataset.w].big[Number(t.dataset.i)] = t.value;
    else if (f === "worked") state.weeks[t.dataset.w].worked = t.value;
    else if (f === "goalName") mon(t.dataset.m).goal.name = t.value;
    else if (f === "goalTarget") mon(t.dataset.m).goal.target = Number(t.value) || 0;
    else if (f === "name") state.settings.name = t.value.trim();
    else if (f === "currency") state.settings.currency = t.value || "$";
    else if (f === "reset") state.settings.reset = t.value.split("\n").map((s) => s.trim()).filter(Boolean);
    save();
  });
  document.addEventListener("change", (e) => {
    if (e.target.id !== "importf") return;
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const data = JSON.parse(rd.result); if (!data || !data.settings || !data.days) throw new Error("bad");
        if (!confirmIt("Replace what's on this device with this backup?")) return;
        state = Object.assign(fresh(), data); state.settings = Object.assign(fresh().settings, data.settings); state.settings.onboarded = true;
        save(); render(); toast("Backup restored");
      } catch (err) { toast("That file isn't a Pick 3 backup."); }
    };
    rd.readAsText(f);
  });
  function confirmIt(msg) { return window.confirm(msg); }

  // ---------------------------------------------------------------- sheets
  function openSheet(html) { closeSheet(); const ov = document.createElement("div"); ov.className = "ov"; ov.id = "sheet"; ov.innerHTML = `<div class="sheet">${html}</div>`; ov.addEventListener("click", (e) => { if (e.target === ov) closeSheet(); }); document.body.appendChild(ov); }
  function closeSheet() { const s = $("#sheet"); if (s) s.remove(); }
  function openPicker() {
    const items = state.dump.filter((i) => !i.pile);
    openSheet(`<div class="hd" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><h2 class="serif">Choose from brain dump</h2><button class="minibtn" data-a="sheetClose" aria-label="Close">${ICON.x}</button></div>
      <div class="grid" style="gap:8px">${items.map((i) => `<button class="item" style="text-align:left" data-a="pickChoose" data-id="${i.id}">${esc(i.text)}</button>`).join("")}</div>`);
    return "norender";
  }
  function onboard(step) {
    const s = state.settings;
    if (step === 1) { const n = $("#obname"); s.name = n ? n.value.trim() : s.name; }
    if (step === 3) { s.onboarded = true; save(); closeSheet(); ui.view = "dump"; render(); toast("Start by emptying your head"); return; }
    save();
    const themes = [["teal", "#004151"], ["sage", "#3E5C47"], ["lavender", "#4B3F72"], ["blush", "#8A4B45"], ["ocean", "#1F4E79"], ["charcoal", "#2F3437"]];
    const screens = [
      `<div style="text-align:center"><div class="logo" style="width:64px;height:64px;border-radius:18px;background:var(--brand);color:#fff;display:grid;place-items:center;font-family:var(--serif);font-size:36px;margin:0 auto 14px">3</div>
        <h2 class="serif" style="font-size:1.6em">Welcome to Pick 3</h2><p class="muted">Empty your head, pick three things, and give them a time. That's it.</p></div>
        <label class="small muted">What should we call you?<input id="obname" placeholder="Your first name" value="${esc(s.name)}"></label>
        <button class="btn full" style="margin-top:14px" data-a="ob" data-step="1">Continue</button>`,
      `<h2 class="serif" style="font-size:1.4em;margin-bottom:12px">Make it yours</h2>
        <div class="small muted" style="margin-bottom:8px">Pick a color</div>
        <div class="swatches">${themes.map(([k, c]) => `<button class="${s.theme === k ? "on" : ""}" style="background:${c}" data-a="obTheme" data-k="${k}" aria-label="${k}"></button>`).join("")}</div>
        <div class="small muted" style="margin:16px 0 8px">Your week starts on</div>
        <div class="seg">${[[0, "Sunday"], [1, "Monday"]].map(([k, l]) => `<button class="${s.weekStart === k ? "on" : ""}" data-a="obWs" data-k="${k}">${l}</button>`).join("")}</div>
        <button class="btn full" style="margin-top:18px" data-a="ob" data-step="2">Continue</button>`,
      `<h2 class="serif" style="font-size:1.4em">Your data stays with you</h2>
        <p>No account and no tracking. Everything is saved privately on this device and works offline.</p>
        <p class="small muted">Tip: add Pick 3 to your home screen (More › Install the app) and save a backup now and then.</p>
        <button class="btn gold full" data-a="ob" data-step="3">Start my brain dump</button>`,
    ];
    openSheet(screens[Math.min(step, 2)]);
  }

  // ---------------------------------------------------------------- boot
  if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => state.settings.dark === "auto" && applySettings());
  render();
  if (!state.settings.onboarded) onboard(0);
  // ask the browser to keep our data (not auto-clear it)
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register("sw.js").catch(() => {});
  // refresh the "now" line and date rollover every minute
  setInterval(() => { if (ui.view === "today" && !$("#sheet") && !$("#focus") && !document.activeElement.matches("input,textarea,select")) render(); }, 60000);
  window.__pick3 = { state: () => state, ui };
})();
