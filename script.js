const SEGS = [
  {
    id: "traditional",
    name: "Traditional Art",
    owner: "Aether's Segment",
    theme: "Starlight Across the Winter Trail",
    crit: [
      [
        "Theme & Character Fit",
        "Captures Aether's traveler spirit and winter/holiday warmth, incorporating subtle Anemo or seasonal touches.",
      ],
      [
        "Creativity & Concept",
        "Engaging scene composition, storytelling details, and original framing.",
      ],
      [
        "Traditional Craft & Medium Control",
        "Confident handling of physical media (linework, blending, layering, texture, lighting).",
      ],
      [
        "Mood & Visual Harmony",
        "Cohesive color palette, lighting balance, and overall visual appeal.",
      ],
    ],
  },
  {
    id: "digital",
    name: "Digital Art",
    owner: "Wanderer's Segment",
    theme: "Frost & Lanterns in the Quiet Gale",
    crit: [
      [
        "Theme & Character Fit",
        "Reflects Wanderer's dynamic presence and emotional nuance alongside winter wind and festive/lantern imagery.",
      ],
      [
        "Creativity & Concept",
        "Strong visual contrast (cold vs. warm, solitude vs. celebration) and imaginative staging.",
      ],
      [
        "Digital Technique & Rendering",
        "Clean lineart/painting, lighting/glow/effects, anatomy/proportions, and polish.",
      ],
      [
        "Composition & Atmosphere",
        "Clear focal point, depth, and evocative mood.",
      ],
    ],
  },
  {
    id: "photo",
    name: "Photo Editing",
    owner: "Heizou's Segment",
    theme: "The Holiday Mystery Case",
    crit: [
      [
        "Theme & Character Fit",
        "Captures Heizou's sharp, playful detective persona within a festive winter mystery setup.",
      ],
      [
        "Creativity & Concept",
        "Clever visual storytelling such as case-file motifs, clues, layered elements, or witty holiday details.",
      ],
      [
        "Photo Manipulation & Compositing",
        "Clean cutouts/blending, consistent lighting and shadows, balanced typography/accents, and sharp resolution.",
      ],
      [
        "Visual Flow & Aesthetic",
        "Cohesive color grading, layout hierarchy, eye-catching presentation.",
      ],
    ],
  },
  {
    id: "song",
    name: "Song Cover",
    owner: "Xiao & Venti's Segment",
    theme: "Duets for the Winter Wind",
    crit: [
      [
        "Theme & Character Fit",
        "Balances Venti's bardic warmth with Xiao's quiet restraint, fitting a winter/holiday wind motif.",
      ],
      [
        "Creativity & Concept",
        "Thoughtful song choice, harmonies/duet structure, instrumental/backing choices, or creative seasonal twist.",
      ],
      [
        "Vocal & Audio Execution",
        "Pitch, rhythm, phrasing, emotional delivery, and clean audio mixing/balance.",
      ],
      [
        "Emotional Delivery & Vibe",
        "Ability to evoke cozy, bittersweet, or uplifting holiday emotion from start to finish.",
      ],
    ],
  },
  {
    id: "writing",
    name: "Writing",
    owner: "Kazuha's Segment",
    theme: "A Leaf in the Winter Breeze",
    crit: [
      [
        "Theme & Character Fit",
        "Stays true to Kazuha's reflective, poetic voice while weaving in winter, wind, and holiday elements.",
      ],
      [
        "Creativity & Narrative/Poetic Arc",
        "Compelling premise, imagery, or emotional progression that feels fresh.",
      ],
      [
        "Writing Craft & Prose",
        "Strong word choice, rhythm, sensory detail, dialogue, and clean grammar.",
      ],
      [
        "Resonance & Pacing",
        "Smooth flow and a lingering emotional or reflective takeaway.",
      ],
    ],
  },
];
const ADMIN_ID = "noru";
const ACCOUNTS = [
  {
    id: "aether",
    name: "Aether",
    hash: "b7d780d9d738ca6315c658a5181e8f6c18479cec55eff36bffa009088fb74fbf",
  },
  {
    id: "yue",
    name: "Yue",
    hash: "981655d2f894b994c2b367f227031753e0ef49ca382b07500eeb72b715fba6a0",
  },
  {
    id: "illuga",
    name: "Illuga",
    hash: "1d59185895607ed6eb25469e02fa9fb1b3b26799030b64a5eef7cadca8c0911d",
  },
  {
    id: "flins",
    name: "Flins",
    hash: "9d6097353740663796bd48b538b1348b9c8a1a55e900047ce7b47e9bd470a313",
  },
  {
    id: "anni",
    name: "Anni",
    hash: "19ba3d4f82bea13ff20f35dd91783bef07fb3ebab2dd03c9b0e09ee64c2a07cb",
  },
  {
    id: "kokomi",
    name: "Kokomi",
    hash: "292bd027dd446774a9e074d04bab6fb89676706544dfe5724128ba353ed7bfd9",
  },
  {
    id: "noru",
    name: "Noru",
    hash: "396fb8448b44312d5bfbd95b89e4cafff79e241b658547c582495389f0cb57f2",
  },
];
const S = {
  db: null,
  me: null,
  view: "judge",
  seg: "traditional",
  conts: [],
  scores: [],
  settings: [],
  loaded: {},
  err: "",
};
Object.defineProperty(S, "reveal", {
  get() {
    const r = S.settings.find((x) => x.id === "reveal");
    return !!(r && r.on);
  },
});
Object.defineProperty(S, "isAdmin", {
  get() {
    return !!(S.me && S.me.id === ADMIN_ID);
  },
});
const $ = (s) => document.querySelector(s);
const esc = (t) =>
  String(t).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const sha = async (t) =>
  [
    ...new Uint8Array(
      await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode("wf:" + t),
      ),
    ),
  ]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
const rid = () =>
  "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function saveSession(v) {
  try {
    v
      ? sessionStorage.setItem("wfjudge", v)
      : sessionStorage.removeItem("wfjudge");
  } catch (e) {}
}
function loadSession() {
  try {
    return sessionStorage.getItem("wfjudge");
  } catch (e) {
    return null;
  }
}

function localDb() {
  const subs = {},
    mem = {};
  const read = (n) => {
    if (!mem[n]) {
      try {
        mem[n] = JSON.parse(localStorage.getItem("wf_" + n)) || {};
      } catch (e) {
        mem[n] = {};
      }
    }
    return mem[n];
  };
  const write = (n) => {
    try {
      localStorage.setItem("wf_" + n, JSON.stringify(mem[n]));
    } catch (e) {}
  };
  const emit = (n) => {
    const o = read(n);
    const snap = {
      docs: Object.keys(o).map((id) => ({ id, data: () => o[id] })),
    };
    (subs[n] || []).forEach((f) => f(snap));
  };
  window.addEventListener("storage", (e) => {
    if (e.key && e.key.indexOf("wf_") === 0) {
      const n = e.key.slice(3);
      delete mem[n];
      emit(n);
    }
  });
  return {
    collection: (n) => ({
      onSnapshot: (f) => {
        (subs[n] = subs[n] || []).push(f);
        setTimeout(() => emit(n));
      },
    }),
    doc: (p) => {
      const [n, id] = p.split("/");
      return {
        set: async (d) => {
          read(n)[id] = d;
          write(n);
          emit(n);
        },
        delete: async () => {
          delete read(n)[id];
          write(n);
          emit(n);
        },
      };
    },
  };
}
function init() {
  const h = location.hash.slice(1);
  if (SEGS.some((x) => x.id === h)) S.seg = h;
  const s = loadSession();
  const acc = ACCOUNTS.find((x) => x.id === s);
  if (acc) S.me = { id: acc.id, name: acc.name };
  const cfg =
    typeof FIREBASE_CONFIG !== "undefined"
      ? FIREBASE_CONFIG
      : typeof firebaseConfig !== "undefined"
        ? firebaseConfig
        : null;
  if (cfg && cfg.projectId) {
    if (typeof firebase === "undefined") {
      S.db = localDb();
      S.err = "Could not connect to the database";
    } else {
      firebase.initializeApp(cfg);
      S.db = firebase.firestore();
    }
  } else {
    S.db = localDb();
  }
  const sub = (name, key) =>
    S.db.collection(name).onSnapshot(
      (snap) => {
        S[key] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        S.loaded[key] = true;
        queueRender();
      },
      (e) => {
        S.err = "Could not load " + name;
        queueRender();
      },
    );
  sub("contestants", "conts");
  sub("scores", "scores");
  sub("settings", "settings");
  setTimeout(() => {
    if (!S.loaded.conts) render();
  }, 10000);
}

let shownSeg = null;
function go(id) {
  if (!SEGS.some((x) => x.id === id)) return;
  S.seg = id;
  try {
    history.replaceState(null, "", "#" + id);
  } catch (e) {}
  render();
}
window.addEventListener("hashchange", () => {
  const id = location.hash.slice(1);
  if (id !== S.seg) go(id);
});
function step(d) {
  const i = SEGS.findIndex((x) => x.id === S.seg);
  const n = SEGS[i + d];
  if (n) {
    go(n.id);
    window.scrollTo({ top: 0 });
  }
}
document.addEventListener("keydown", (e) => {
  if (!S.me || e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target.tagName;
  if (t === "INPUT" || t === "SELECT" || t === "TEXTAREA") return;
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
});
let sx = 0,
  sy = 0,
  swipe = false;
document.addEventListener(
  "touchstart",
  (e) => {
    swipe = !!S.me && !e.target.closest("input,select,textarea,.segs");
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
  },
  { passive: true },
);
document.addEventListener(
  "touchend",
  (e) => {
    if (!swipe) return;
    const dx = e.changedTouches[0].clientX - sx,
      dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) >= 80 && Math.abs(dy) < 50) step(dx < 0 ? 1 : -1);
  },
  { passive: true },
);
const wide = window.matchMedia
  ? window.matchMedia("(min-width:900px)")
  : { matches: false };
if (wide.addEventListener) wide.addEventListener("change", () => render());
let rq = 0;
function queueRender() {
  if (rq) return;
  rq = requestAnimationFrame(() => {
    rq = 0;
    render();
  });
}
const photoCache = new Map();
function photoSrc(c) {
  if (!c.photo || c.photo.indexOf("data:") !== 0) return c.photo || "";
  const hit = photoCache.get(c.id);
  if (hit && hit.data === c.photo) return hit.url;
  try {
    const m = c.photo.match(/^data:([^;]+);base64,(.*)$/);
    const bin = atob(m[2]);
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([u], { type: m[1] }));
    if (hit) URL.revokeObjectURL(hit.url);
    photoCache.set(c.id, { data: c.photo, url });
    return url;
  } catch (e) {
    return c.photo;
  }
}
const SHELL =
  '<div class="layout"><aside class="statuscol" id="jtable"></aside><aside class="side"><div id="navbox"></div><div class="jpanel" id="jstatus"></div></aside><section class="content" id="content"></section></div>';
function renderWho() {
  const key = S.me ? (S.isAdmin ? "A" : "J") + S.me.name : "";
  if (S.whoKey === key) return;
  S.whoKey = key;
  const who = $("#who");
  who.innerHTML = "";
  if (!S.me) return;
  const p = document.createElement("span");
  p.className = "pill";
  p.textContent = (S.isAdmin ? "Admin" : "Judge") + ": " + S.me.name;
  who.appendChild(p);
  const b = document.createElement("button");
  b.textContent = "Log out";
  b.onclick = () => {
    saveSession(null);
    S.me = null;
    S.view = "judge";
    render();
  };
  who.appendChild(b);
}
function render() {
  const app = $("#app");
  if (!S.db) return;
  renderWho();
  if (!S.loaded.settings) {
    app.innerHTML = "";
    S.shell = "";
    return;
  }
  if (!S.me) {
    if (S.shell !== "login") {
      app.innerHTML = loginHtml();
      S.shell = "login";
      bindLogin();
    }
    return;
  }
  if (S.view === "status" && wide.matches) S.view = "judge";
  const tabs = [
    ["judge", "Score"],
    ["results", "Results"],
    ["status", "Status"],
  ];
  if (S.isAdmin) tabs.push(["admin", "Manage"]);
  const seg = SEGS.find((x) => x.id === S.seg);
  const idx = SEGS.indexOf(seg);
  const statusView = S.view === "status";
  const tabsHtml =
    '<div class="tabs">' +
    tabs
      .map(
        (t) =>
          `<button class="${S.view === t[0] ? "on" : ""}" data-v="${t[0]}">${t[1]}</button>`,
      )
      .join("") +
    "</div>";
  const segsHtml =
    '<div class="segs" role="tablist">' +
    SEGS.map(
      (x) =>
        `<button role="tab" aria-selected="${S.seg === x.id}" class="${S.seg === x.id ? "on" : ""}" data-s="${x.id}">${esc(x.name)}</button>`,
    ).join("") +
    "</div>";
  const errHtml = S.err ? `<p class="err">${esc(S.err)}</p>` : "";
  let content;
  if (statusView) {
    content = errHtml + statusHtml();
  } else {
    const prev = SEGS[idx - 1],
      next = SEGS[idx + 1];
    content =
      `<div class="card"><strong>${esc(seg.owner)} · ${esc(seg.name)}</strong><div>${esc(seg.theme)}</div></div>` +
      errHtml;
    content +=
      S.view === "judge"
        ? judgeHtml(seg)
        : S.view === "results"
          ? resultsHtml(seg)
          : adminHtml(seg);
    content += `<div class="pager">${prev ? `<button data-s="${prev.id}">← ${esc(prev.name)}</button>` : "<span></span>"}${next ? `<button data-s="${next.id}">${esc(next.name)} →</button>` : "<span></span>"}</div>`;
  }
  if (S.shell !== "app") {
    app.innerHTML = SHELL;
    S.shell = "app";
    S.cache = {};
  }
  const keyOf = (i) =>
    i.id || (i.dataset.c ? i.dataset.c + ":" + i.dataset.i : "");
  const vals = {};
  app.querySelectorAll("#content input").forEach((i) => {
    if (i.type !== "file" && keyOf(i)) vals[keyOf(i)] = i.value;
  });
  const ae = document.activeElement;
  const fk = ae && ae.matches && ae.matches("#content input") ? keyOf(ae) : "";
  let sel = null;
  try {
    if (fk) sel = [ae.selectionStart, ae.selectionEnd];
  } catch (e) {}
  const cp = $("#cp");
  const hold = !!(cp && cp.files && cp.files.length);
  const put = (id, html) => {
    if (S.cache[id] === html) return false;
    $("#" + id).innerHTML = html;
    S.cache[id] = html;
    return true;
  };
  const oldNav = app.querySelector(".segs");
  const keep = oldNav ? oldNav.scrollLeft : 0;
  put("jtable", statusHtml());
  put("jstatus", panelHtml());
  if (put("navbox", (statusView ? "" : segsHtml) + tabsHtml)) {
    const nb = $("#navbox");
    nb.querySelectorAll("[data-v]").forEach(
      (b) =>
        (b.onclick = () => {
          S.view = b.dataset.v;
          render();
        }),
    );
    nb.querySelectorAll("[data-s]").forEach(
      (b) =>
        (b.onclick = () => {
          go(b.dataset.s);
          window.scrollTo({ top: 0 });
        }),
    );
    const nav = nb.querySelector(".segs");
    if (nav) {
      nav.scrollLeft = keep;
      if (shownSeg !== S.seg) {
        shownSeg = S.seg;
        const on = nav.querySelector(".on");
        if (on)
          nav.scrollLeft =
            on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
      }
    }
  }
  if (!hold && put("content", content)) {
    const all = [...app.querySelectorAll("#content input")];
    all.forEach((i) => {
      const k = keyOf(i);
      if (k && i.type !== "file" && k in vals) i.value = vals[k];
    });
    if (fk) {
      const el = all.find((i) => keyOf(i) === fk);
      if (el) {
        el.focus();
        try {
          if (sel) el.setSelectionRange(sel[0], sel[1]);
        } catch (e) {}
      }
    }
    $("#content")
      .querySelectorAll("[data-s]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            go(b.dataset.s);
            window.scrollTo({ top: 0 });
          }),
      );
    if (!statusView) {
      if (S.view === "judge") bindJudge(seg);
      if (S.view === "admin") bindAdmin(seg);
      if (S.view === "results" && $("#si"))
        $("#si").onclick = () => saveImage(seg);
    }
  }
}

function loginHtml() {
  return `<div class="login-wrap"><div class="card login"><label class="fl" for="lu">Username</label><input id="lu" autocomplete="username" autocapitalize="none"><label class="fl" for="lp">PIN</label><div class="pw"><input id="lp" type="password" autocomplete="current-password"><button type="button" id="ls" class="ghost">Show</button></div><button class="pri" id="lb">Log in</button><p class="err" id="le"></p></div></div>`;
}
function bindLogin() {
  $("#ls").onclick = () => {
    const i = $("#lp"),
      h = i.type === "password";
    i.type = h ? "text" : "password";
    $("#ls").textContent = h ? "Hide" : "Show";
  };
  ["#lu", "#lp"].forEach((s) =>
    $(s).addEventListener("keydown", (e) => {
      if (e.key === "Enter") $("#lb").click();
    }),
  );
  $("#lb").onclick = async () => {
    const u = $("#lu").value.trim().toLowerCase(),
      p = $("#lp").value;
    const j = ACCOUNTS.find((x) => x.id === u);
    if (!j || j.hash !== (await sha(p))) {
      $("#le").textContent = "Wrong username or PIN.";
      return;
    }
    saveSession(u);
    S.me = { id: u, name: j.name };
    render();
  };
}

function avatar(c) {
  return c.photo
    ? `<img class="av" src="${esc(photoSrc(c))}" alt="">`
    : `<div class="av">${esc(c.name.slice(0, 1).toUpperCase())}</div>`;
}
const myScore = (cid) => S.scores.find((x) => x.id === S.me.id + "__" + cid);
function judgeHtml(seg) {
  const cs = S.conts.filter((c) => c.segment === seg.id);
  if (!S.loaded.conts) return "";
  if (!cs.length) return '<div class="card mute">No contestants yet.</div>';
  return cs
    .map((c) => {
      const m = myScore(c.id);
      const v = m ? m.v : [];
      const tot = (v || []).reduce((a, b) => a + (+b || 0), 0);
      return `<div class="card"><div class="cont">${avatar(c)}<div style="flex:1;min-width:180px"><strong>${esc(c.name)}</strong></div><div class="total" data-t="${c.id}">${m ? tot + " / 100" : "—"}</div></div>
<div class="crit" style="margin-top:12px">${seg.crit.map((k, i) => `<div><label title="${esc(k[1])}">${esc(k[0])} (0–25)</label><input type="number" min="0" max="25" step="0.5" data-c="${c.id}" data-i="${i}" value="${v[i] !== undefined ? esc(v[i]) : ""}"></div>`).join("")}</div>
<div class="row" style="margin-top:10px"><button class="pri" data-save="${c.id}">Save score</button><span class="mute" data-msg="${c.id}">${S.flash === c.id ? "Saved" : ""}</span></div></div>`;
    })
    .join("");
}
function bindJudge(seg) {
  document.querySelectorAll("[data-save]").forEach(
    (b) =>
      (b.onclick = async () => {
        const cid = b.dataset.save;
        const ins = [...document.querySelectorAll(`input[data-c="${cid}"]`)];
        const v = ins.map((i) =>
          Math.max(0, Math.min(25, parseFloat(i.value) || 0)),
        );
        const msg = document.querySelector(`[data-msg="${cid}"]`);
        if (ins.some((i) => i.value === "")) {
          msg.textContent = "Fill in all four criteria.";
          return;
        }
        try {
          await S.db
            .doc("scores/" + S.me.id + "__" + cid)
            .set({ judge: S.me.id, contestant: cid, segment: seg.id, v });
          S.flash = cid;
          render();
          setTimeout(() => {
            if (S.flash === cid) {
              S.flash = "";
              render();
            }
          }, 2000);
        } catch (e) {
          msg.textContent =
            "Could not save: " + (e.message || "permission denied");
        }
      }),
  );
}

function computeRanks(seg) {
  const cs = S.conts.filter((c) => c.segment === seg.id);
  return cs
    .map((c) => {
      const sc = S.scores.filter((s) => s.contestant === c.id);
      const totals = sc.map((s) => s.v.reduce((a, b) => a + (+b || 0), 0));
      const avg = totals.length
        ? totals.reduce((a, b) => a + b, 0) / totals.length
        : 0;
      const per = seg.crit.map((_, i) =>
        sc.length ? sc.reduce((a, s) => a + (+s.v[i] || 0), 0) / sc.length : 0,
      );
      return { c, avg, n: sc.length, per };
    })
    .sort((a, b) => b.avg - a.avg);
}
function resultsHtml(seg) {
  const totalJudges = ACCOUNTS.length;
  if (!S.reveal && !S.isAdmin)
    return '<div class="card mute">Results are hidden.</div>';
  const r = computeRanks(seg);
  if (!r.length) return '<div class="card mute">No contestants yet.</div>';
  const done = r.every((x) => x.n >= totalJudges);
  let h =
    '<div class="row" style="margin-bottom:14px"><button class="pri" id="si">Save as image</button></div>';
  if (r[0].n > 0)
    h += `<div class="card win"><div class="mute">${done ? "Winner" : "Leading"}</div><div class="cont" style="align-items:center">${avatar(r[0].c)}<div><strong style="font-size:1.2rem">${esc(r[0].c.name)}</strong><div>${r[0].avg.toFixed(2)} / 100</div></div></div></div>`;
  h +=
    '<div class="card">' +
    r
      .map(
        (x, i) =>
          `<div class="rank"><div class="pos">${i + 1}</div>${avatar(x.c)}<div style="flex:1"><strong>${esc(x.c.name)}</strong><div class="mute">${x.per.map((p, j) => esc(seg.crit[j][0].split(" ")[0]) + " " + p.toFixed(1)).join(" · ")}</div><div class="mute">${x.n} of ${totalJudges} judges scored</div></div><div class="total">${x.avg.toFixed(2)}</div></div>`,
      )
      .join("") +
    "</div>";
  return h;
}

function loadPhotos(r) {
  return Promise.all(
    r.map(
      (x) =>
        new Promise((res) => {
          if (!x.c.photo) return res(null);
          const i = new Image();
          i.onload = () => res(i);
          i.onerror = () => res(null);
          i.src = x.c.photo;
        }),
    ),
  );
}
function download(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
async function saveImage(seg) {
  const r = computeRanks(seg);
  if (!r.length) return;
  const imgs = await loadPhotos(r);
  const W = 1600,
    P = 60,
    scale = 2,
    rowH = 100,
    headH = 56,
    topH = 230;
  const H = topH + headH + r.length * rowH + P;
  const cv = document.createElement("canvas");
  cv.width = W * scale;
  cv.height = H * scale;
  const g = cv.getContext("2d");
  g.scale(scale, scale);
  const font = (w, s) =>
    w + " " + s + "px system-ui,-apple-system,'Segoe UI',sans-serif";
  const fit = (t, maxW) => {
    if (g.measureText(t).width <= maxW) return t;
    while (t.length > 1 && g.measureText(t + "…").width > maxW)
      t = t.slice(0, -1);
    return t + "…";
  };
  const line = (x1, y, x2, c, w) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x1, y);
    g.lineTo(x2, y);
    g.stroke();
  };
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, W, H);
  g.textBaseline = "middle";
  g.textAlign = "center";
  const title = "PROJECT GOTH’S SPECIAL! WINTER WINDS CONTEST!";
  let ts = 44;
  g.font = font("700", ts);
  while (g.measureText(title).width > W - 2 * P && ts > 20) {
    ts -= 2;
    g.font = font("700", ts);
  }
  g.fillStyle = "#111111";
  g.fillText(title, W / 2, 72);
  g.font = font("600", 32);
  g.fillText(seg.name, W / 2, 134);
  g.font = font("400", 22);
  g.fillStyle = "#777777";
  g.fillText(seg.owner + " · " + seg.theme, W / 2, 178);
  const tx = P,
    tw = W - 2 * P,
    rankW = 80,
    contW = 420,
    finalW = 180;
  const nJ = ACCOUNTS.length,
    judW = (tw - rankW - contW - finalW) / nJ;
  const hy = topH;
  g.fillStyle = "#777777";
  g.font = font("600", 20);
  g.fillText("#", tx + rankW / 2, hy + headH / 2);
  g.textAlign = "left";
  g.fillText("Contestant", tx + rankW + 20, hy + headH / 2);
  g.textAlign = "center";
  ACCOUNTS.forEach((a, i) =>
    g.fillText(
      a.name,
      tx + rankW + contW + judW * i + judW / 2,
      hy + headH / 2,
    ),
  );
  g.fillText("Final", tx + tw - finalW / 2, hy + headH / 2);
  line(tx, hy + headH, tx + tw, "#111111", 1.5);
  r.forEach((x, i) => {
    const y = hy + headH + i * rowH,
      cy = y + rowH / 2;
    if (i < r.length - 1) line(tx, y + rowH, tx + tw, "#e6e6e6", 1);
    g.textAlign = "center";
    g.fillStyle = "#777777";
    g.font = font("500", 28);
    g.fillText(String(i + 1), tx + rankW / 2, cy);
    const pr = 32,
      px = tx + rankW + 20 + pr;
    g.save();
    g.beginPath();
    g.arc(px, cy, pr, 0, Math.PI * 2);
    g.closePath();
    g.clip();
    if (imgs[i]) {
      g.drawImage(imgs[i], px - pr, cy - pr, pr * 2, pr * 2);
    } else {
      g.fillStyle = "#eeeeee";
      g.fillRect(px - pr, cy - pr, pr * 2, pr * 2);
      g.fillStyle = "#777777";
      g.font = font("600", 28);
      g.fillText(x.c.name.slice(0, 1).toUpperCase(), px, cy + 1);
    }
    g.restore();
    g.textAlign = "left";
    g.fillStyle = "#111111";
    g.font = font("600", 28);
    g.fillText(fit(x.c.name, contW - pr * 2 - 50), px + pr + 18, cy);
    g.textAlign = "center";
    g.font = font("500", 24);
    ACCOUNTS.forEach((a, k) => {
      const sc = S.scores.find(
        (z) => z.contestant === x.c.id && z.judge === a.id,
      );
      const cx = tx + rankW + contW + judW * k + judW / 2;
      if (sc) {
        g.fillStyle = "#111111";
        g.fillText(fmt(sc.v.reduce((p, q) => p + (+q || 0), 0)), cx, cy);
      } else {
        g.fillStyle = "#bbbbbb";
        g.fillText("—", cx, cy);
      }
    });
    g.fillStyle = "#111111";
    g.font = font("700", 34);
    g.fillText(x.n ? x.avg.toFixed(2) : "—", tx + tw - finalW / 2, cy);
  });
  cv.toBlob((b) => download(b, "winter-winds-" + seg.id + ".png"), "image/png");
}
function judgeRows() {
  return ACCOUNTS.map((a) => {
    const per = SEGS.map((sg) => {
      const cs = S.conts.filter((c) => c.segment === sg.id);
      const done = cs.filter((c) =>
        S.scores.some((x) => x.judge === a.id && x.contestant === c.id),
      ).length;
      return { done, total: cs.length };
    });
    const done = per.reduce((p, q) => p + q.done, 0),
      total = per.reduce((p, q) => p + q.total, 0);
    const state =
      total > 0 && done === total
        ? "Done"
        : done === 0
          ? "Not started"
          : "In progress";
    return { a, per, done, total, state };
  });
}
function panelHtml() {
  const rows = judgeRows();
  const finished = rows.filter((r) => r.state === "Done").length;
  return (
    `<div class="jhead"><span>Judges</span><span>${finished}/${rows.length}</span></div>` +
    rows
      .map(
        (r) =>
          `<div class="jrow${r.state === "Done" ? " done" : ""}${S.me && S.me.id === r.a.id ? " me" : ""}"><span class="dot"></span><span class="jn">${esc(r.a.name)}</span><span class="jst">${r.state === "Done" ? "Done" : r.total ? r.done + "/" + r.total : "—"}</span></div>`,
      )
      .join("")
  );
}
function statusHtml() {
  const rows = judgeRows();
  const finished = rows.filter((r) => r.state === "Done").length;
  const cell = (p) =>
    !p.total ? "—" : p.done === p.total ? "✓" : p.done + "/" + p.total;
  let h = `<div class="card"><strong>${finished === rows.length && rows.length ? "All judges are done" : finished + " of " + rows.length + " judges done"}</strong></div>`;
  h +=
    '<div class="card tblwrap"><table class="tbl"><thead><tr><th>Judge</th>' +
    SEGS.map((x) => `<th>${esc(x.name)}</th>`).join("") +
    "<th>Status</th></tr></thead><tbody>" +
    rows
      .map(
        (r) =>
          `<tr><td>${esc(r.a.name)}</td>${r.per.map((p) => `<td class="${p.total && p.done === p.total ? "ok" : "mute"}">${cell(p)}</td>`).join("")}<td class="${r.state === "Done" ? "ok" : "mute"}">${r.state}</td></tr>`,
      )
      .join("") +
    "</tbody></table></div>";
  return h;
}
function adminHtml(seg) {
  const cs = S.conts.filter((c) => c.segment === seg.id);
  let h = `<div class="card"><strong>Add contestant</strong><div class="row" style="margin-top:10px"><input id="cn" placeholder="Name"><input id="cp" type="file" accept="image/*"><button class="pri" id="ca">Add</button></div><p class="err" id="ce"></p></div>`;
  h +=
    '<div class="card"><strong>Contestants</strong>' +
    (cs.length
      ? cs
          .map(
            (c) =>
              `<div class="rank">${avatar(c)}<div style="flex:1">${esc(c.name)}</div><button class="del" data-dc="${c.id}">Remove</button></div>`,
          )
          .join("")
      : '<p class="mute">None yet.</p>') +
    "</div>";
  h += `<div class="card"><strong>Results</strong><div class="row" style="margin-top:10px"><button id="rv" class="${S.reveal ? "on" : ""}">${S.reveal ? "Hide results" : "Reveal results"}</button></div></div>`;
  return h;
}
function shrink(file) {
  return new Promise((res, rej) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const n = 200,
        cv = document.createElement("canvas");
      cv.width = cv.height = n;
      const m = Math.min(img.width, img.height),
        sx = (img.width - m) / 2,
        sy = (img.height - m) / 2;
      cv.getContext("2d").drawImage(img, sx, sy, m, m, 0, 0, n, n);
      URL.revokeObjectURL(url);
      res(cv.toDataURL("image/jpeg", 0.75));
    };
    img.onerror = () => rej(new Error("bad image"));
    img.src = url;
  });
}
function bindAdmin(seg) {
  $("#ca").onclick = async () => {
    const name = $("#cn").value.trim(),
      f = $("#cp").files[0];
    if (!name) {
      $("#ce").textContent = "Enter a name.";
      return;
    }
    let photo = "";
    try {
      if (f) photo = await shrink(f);
    } catch (e) {
      $("#ce").textContent = "Could not read that image.";
      return;
    }
    try {
      await S.db
        .doc("contestants/" + rid())
        .set({ name, segment: seg.id, photo });
      $("#cn").value = "";
      $("#cp").value = "";
      document.activeElement.blur();
      render();
    } catch (e) {
      $("#ce").textContent = "Could not save: " + (e.message || "error");
    }
  };
  document.querySelectorAll("[data-dc]").forEach(
    (b) =>
      (b.onclick = async () => {
        if (!b.dataset.ok) {
          b.dataset.ok = "1";
          b.textContent = "Confirm";
          return;
        }
        const id = b.dataset.dc;
        await S.db.doc("contestants/" + id).delete();
        for (const s of S.scores.filter((x) => x.contestant === id))
          await S.db.doc("scores/" + s.id).delete();
      }),
  );
  $("#rv").onclick = () => S.db.doc("settings/reveal").set({ on: !S.reveal });
}
init();
