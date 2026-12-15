/* =====================================================================
   n-League – Season 10
   DATA TIDAK LAGI DITULIS DI SINI. Semua angka ada di file data.json.
   Untuk update klasemen, cukup edit data.json (tidak perlu ubah file ini).
   ===================================================================== */

// Alamat data. Di web biasa cukup "data.json".
// Kalau dibungkus jadi aplikasi (APK), isi dengan alamat lengkap web kamu, contoh:
// "https://namakamu.github.io/n-League/data.json"
const DATA_URL = "data.json";

let SEASON_NOW, standings, scorers, champs, hist, table, plist;

/* ===== TURUNAN DATA (tidak perlu diubah) ===== */
const n0 = (x) => (x == null ? 0 : x);
const v = (x) => (x == null ? "–" : x);
const sgn = (x) => (x == null ? "–" : x > 0 ? "+" + x : x);

function build(d) {
  SEASON_NOW = d.season;
  standings = d.standings;
  scorers = d.scorers;
  champs = d.champs;
  hist = d.hist;
  table = standings.map((p, i) => ({ ...p, i }));
  table.sort((a, b) => n0(b.pts) - n0(a.pts) || n0(b.gd) - n0(a.gd) || a.i - b.i).forEach((t, r) => (t.rank = r + 1));
  plist = scorers.map((p, i) => ({ ...p, i }));
  plist.sort((a, b) => n0(b.g) - n0(a.g) || a.i - b.i).forEach((p, r) => (p.rank = r + 1));
}

/* ===== UTIL ===== */
const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const store = {
  get(k, d) { try { const x = localStorage.getItem("nl_" + k); return x === null ? d : x; } catch (e) { return d; } },
  set(k, x) { try { localStorage.setItem("nl_" + k, x); } catch (e) { /* abaikan */ } }
};
const state = { q: "", sort: { key: "rank", dir: 1 }, pq: "", psort: { key: "rank", dir: 1 }, fc: store.get("fc", "all"), fh: store.get("fh", "all") };
const empty = (t) => `<p class="empty">${t}</p>`;
const PAL = [["#1e5fd0", "#65BFFF"], ["#0b7a4b", "#00FF87"], ["#6b2fa0", "#f5c542"], ["#c8102e", "#ffffff"], ["#0ea5a4", "#ffffff"], ["#e0561b", "#ffffff"], ["#5b6574", "#e5e7eb"], ["#9b1c2e", "#f2e8cf"]];
const hash = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % PAL.length;
const avatar = (name, s = 44) => { const k = hash(name), [a, b] = PAL[k]; return `<svg class="avatar" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="av${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="#071B2D"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#av${k})"/><circle cx="32" cy="25" r="10" fill="#f0c7a0"/><path d="M11 64c2-14 10-20 21-20s19 6 21 20z" fill="${b}"/></svg>`; };
const rowCls = (r) => (r === 1 ? "z-ucl" : r <= 3 ? "z-eur" : "");
const cmp = (k, dir) => (a, b) => (typeof a[k] === "string" ? a[k].localeCompare(b[k]) : n0(a[k]) - n0(b[k])) * dir || a.rank - b.rank;
const sortHead = (cols, st) => cols.map(([k, t, cls]) => `<th data-sort="${k}" class="${cls || ""}${st.key === k ? (st.dir > 0 ? " asc" : " desc") : ""}">${t}</th>`).join("");
const stCols = [["rank", "Pos"], ["name", "Pemain", "l"], ["mp", "Match"], ["gd", "GD"], ["pts", "Poin"]];
const scCols = [["rank", "#"], ["name", "Pemain", "l"], ["mp", "Match"], ["g", "Gol"]];
const seasonOpts = (list, cur) => `<option value="all">Semua season</option>${list.map((x) => `<option value="${x.season}"${String(cur) === String(x.season) ? " selected" : ""}>Season ${x.season}</option>`).join("")}`;

/* ===== HALAMAN ===== */
const pages = {
  home() {
    return `
    <section class="hero">
      <div>
        <span class="pill">Season ${SEASON_NOW}</span>
        <h1>n<em>-</em>League</h1>
        <p>Klasemen, pencetak gol, dan sejarah juara dalam satu tempat.</p>
        <a class="btn" href="#standings">Lihat klasemen</a><a class="btn ghost" href="#scorers">Top scorers</a>
      </div>
    </section>
    <div class="grid">
      <div class="card s7"><h2>Standings <a href="#standings">Lihat semua</a></h2>
        <table class="tbl mini-tbl"><thead><tr><th>Pos</th><th class="l">Pemain</th><th>Match</th><th>GD</th><th>Poin</th></tr></thead>
        <tbody>${table.slice(0, 5).map((t) => `<tr class="${rowCls(t.rank)}"><td class="pos">${t.rank}</td><td class="club">${avatar(t.name, 28)}<span>${t.name}</span></td><td>${v(t.mp)}</td><td>${sgn(t.gd)}</td><td class="pts">${v(t.pts)}</td></tr>`).join("")}</tbody></table></div>
      <div class="card s5"><h2>Top Scorers <a href="#scorers">Lihat semua</a></h2>
        ${plist.slice(0, 3).map((p) => `<div class="mini">${avatar(p.name, 44)}<span>${p.rank}. ${p.name}</span><b>${v(p.g)} gol</b></div>`).join("")}</div>
    </div>`;
  },

  standings() {
    return `<div class="head"><p class="kicker">Season ${SEASON_NOW}</p><h1>League Standings</h1></div>
    <div class="tools"><input id="q" type="search" placeholder="Cari pemain…" value="${state.q}" aria-label="Cari pemain"><span class="hint">Klik judul kolom untuk mengurutkan.</span></div>
    <div class="tablewrap"><table class="tbl" id="st"><thead><tr id="sth"></tr></thead><tbody></tbody></table></div>`;
  },

  scorers() {
    const p = plist[0];
    return `<div class="head"><p class="kicker">Season ${SEASON_NOW}</p><h1>Top Scorers</h1></div>
    <div class="spot">${avatar(p.name, 110)}<div><span class="tag" style="margin:0">#1</span><h2>${p.name}</h2>
      <div class="mini"><div><b>${v(p.mp)}</b><span>Match</span></div></div></div>
      <div class="num">${v(p.g)}<small>gol</small></div></div>
    <div class="tools"><input id="pq" type="search" placeholder="Cari pemain…" value="${state.pq}" aria-label="Cari pemain"></div>
    <div class="tablewrap"><table class="tbl" id="sc"><thead><tr id="sch"></tr></thead><tbody></tbody></table></div>`;
  },

  champions() {
    return `<div class="head"><p class="kicker">Hall of Fame</p><h1>Champions History</h1></div>
    <div class="tools"><select id="fc" aria-label="Filter season">${seasonOpts(champs, state.fc)}</select></div>
    <div class="tl" id="cl"></div>`;
  },

  history() {
    return `<div class="head"><p class="kicker">Golden Boot</p><h1>Scoring History</h1><p>Tiga pencetak gol terbanyak setiap season. Peraih Golden Boot ditandai khusus.</p></div>
    <div class="tools"><select id="fh" aria-label="Filter season">${seasonOpts(hist, state.fh)}</select></div>
    <div id="hl"></div>`;
  }
};

/* ===== PEMBARUAN BAGIAN DINAMIS ===== */
function updateStandings() {
  $("#sth").innerHTML = sortHead(stCols, state.sort);
  const q = state.q.trim().toLowerCase();
  const rows = table.filter((t) => t.name.toLowerCase().includes(q)).sort(cmp(state.sort.key, state.sort.dir));
  $("#st tbody").innerHTML = rows.length
    ? rows.map((t) => `<tr class="${rowCls(t.rank)}"><td class="pos">${t.rank}</td><td class="club">${avatar(t.name, 34)}<span>${t.name}</span></td><td>${v(t.mp)}</td><td>${sgn(t.gd)}</td><td class="pts">${v(t.pts)}</td></tr>`).join("")
    : `<tr><td colspan="5" class="muted">Pemain tidak ditemukan.</td></tr>`;
}
function updateScorers() {
  $("#sch").innerHTML = sortHead(scCols, state.psort);
  const q = state.pq.trim().toLowerCase();
  const rows = plist.filter((p) => p.name.toLowerCase().includes(q)).sort(cmp(state.psort.key, state.psort.dir));
  $("#sc tbody").innerHTML = rows.length
    ? rows.map((p) => `<tr class="${rowCls(p.rank)}"><td class="pos">${p.rank}</td><td class="club">${avatar(p.name, 34)}<span>${p.name}</span></td><td>${v(p.mp)}</td><td class="g">${v(p.g)}</td></tr>`).join("")
    : `<tr><td colspan="4" class="muted">Pemain tidak ditemukan.</td></tr>`;
}
function updateChamps() {
  const list = champs.filter((c) => state.fc === "all" || String(c.season) === String(state.fc)).sort((a, b) => b.season - a.season);
  $("#cl").innerHTML = list.length ? list.map((c) => `<article class="tl-item"><div class="tl-season">Season ${c.season}</div>
    <div class="card champ">${avatar(c.champion, 64)}<div><h3>${c.champion}</h3><div class="ru">Runner-up: ${c.runner}</div></div>
    <dl><div><dd>${v(c.pts)}</dd><dt>Poin</dt></div></dl></div></article>`).join("")
    : empty("Tidak ada data juara.");
}
function updateHist() {
  const list = hist.filter((h) => state.fh === "all" || String(h.season) === String(state.fh)).sort((a, b) => b.season - a.season);
  $("#hl").innerHTML = list.length ? list.map((h) => `<div class="hs"><h3>Season ${h.season}</h3>${h.top.map((p, i) =>
    `<div class="hrow${i === 0 ? " win" : ""}">${avatar(p.name, i === 0 ? 60 : 44)}<span>${p.name}${i === 0 ? '<span class="tag">GOLDEN BOOT</span>' : ""}</span><span class="gl">${v(p.g)}</span></div>`).join("")}</div>`).join("")
    : empty("Tidak ada riwayat top scorer.");
}

/* ===== ROUTER ===== */
const inits = { standings: updateStandings, scorers: updateScorers, champions: updateChamps, history: updateHist };
function go() {
  let r = location.hash.slice(1);
  if (!pages[r]) r = "home";
  $("#app").innerHTML = `<div class="page">${pages[r]()}</div>`;
  if (inits[r]) inits[r]();
  $$("#menu a").forEach((a) => a.classList.toggle("on", a.dataset.r === r));
  $("#menu").classList.remove("open");
  $("#burger").setAttribute("aria-expanded", "false");
  window.scrollTo(0, 0);
}

/* ===== EVENT ===== */
document.addEventListener("click", (e) => {
  const th = e.target.closest("th[data-sort]");
  if (th) {
    const isSt = !!th.closest("#st"), st = isSt ? state.sort : state.psort, k = th.dataset.sort;
    st.dir = st.key === k ? -st.dir : (k === "rank" || k === "name" ? 1 : -1);
    st.key = k;
    return isSt ? updateStandings() : updateScorers();
  }
  if (e.target.closest("#burger")) {
    const open = $("#menu").classList.toggle("open");
    $("#burger").setAttribute("aria-expanded", open);
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "q") { state.q = e.target.value; updateStandings(); }
  if (e.target.id === "pq") { state.pq = e.target.value; updateScorers(); }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "fc") { state.fc = e.target.value; store.set("fc", state.fc); updateChamps(); }
  if (e.target.id === "fh") { state.fh = e.target.value; store.set("fh", state.fh); updateHist(); }
});
window.addEventListener("hashchange", go);

/* ===== MUAT DATA (selalu ambil yang terbaru dari server) ===== */
async function load() {
  $("#app").innerHTML = empty("Memuat data…");
  let d = null;
  try {
    const res = await fetch(DATA_URL + (DATA_URL.includes("?") ? "&" : "?") + "t=" + Date.now(), { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    d = await res.json();
    store.set("data", JSON.stringify(d)); // simpan cadangan untuk mode offline
  } catch (e) {
    try { d = JSON.parse(store.get("data", "null")); } catch (e2) { d = null; }
  }
  if (!d) { $("#app").innerHTML = empty("Data belum bisa dimuat. Cek koneksi internet lalu muat ulang."); return; }
  build(d);
  go();
}
load();
