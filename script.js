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
  const s = loadSession();
  const acc = ACCOUNTS.find((x) => x.id === s);
  if (acc) S.me = { id: acc.id, name: acc.name };
  const cfg = typeof FIREBASE_CONFIG !== "undefined" ? FIREBASE_CONFIG : null;
  if (cfg && typeof firebase !== "undefined") {
    firebase.initializeApp(cfg);
    S.db = firebase.firestore();
  } else {
    S.db = localDb();
  }
  const sub = (name, key) =>
    S.db.collection(name).onSnapshot(
      (snap) => {
        S[key] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        S.loaded[key] = true;
        render();
      },
      (e) => {
        S.err = "Could not load " + name;
        render();
      },
    );
  sub("contestants", "conts");
  sub("scores", "scores");
  sub("settings", "settings");
  setTimeout(() => {
    if (!S.loaded.conts) render();
  }, 10000);
}

function render() {
  const a = document.activeElement;
  if (
    a &&
    a.matches &&
    a.matches(
      "main input[type=number], main input[type=password], main input[type=text]",
    ) &&
    !a.dataset.safe
  )
    return;
  const who = $("#who");
  who.innerHTML = "";
  if (S.me) {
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
  const app = $("#app");
  if (!S.db) return;
  if (!S.loaded.settings) {
    app.innerHTML = "";
    return;
  }
  if (!S.me) {
    app.innerHTML = loginHtml();
    bindLogin();
    return;
  }
  const tabs = [
    ["judge", "Score"],
    ["results", "Results"],
  ];
  if (S.isAdmin) tabs.push(["admin", "Manage"]);
  let h =
    '<div class="tabs">' +
    tabs
      .map(
        (t) =>
          `<button class="${S.view === t[0] ? "on" : ""}" data-v="${t[0]}">${t[1]}</button>`,
      )
      .join("") +
    "</div>";
  h +=
    '<div class="segs">' +
    SEGS.map(
      (s) =>
        `<button class="${S.seg === s.id ? "on" : ""}" data-s="${s.id}">${esc(s.name)}</button>`,
    ).join("") +
    "</div>";
  const seg = SEGS.find((s) => s.id === S.seg);
  h += `<div class="card"><strong>${esc(seg.owner)} · ${esc(seg.name)}</strong><div>${esc(seg.theme)}</div></div>`;
  if (S.err) h += `<p class="err">${esc(S.err)}</p>`;
  h +=
    S.view === "judge"
      ? judgeHtml(seg)
      : S.view === "results"
        ? resultsHtml(seg)
        : adminHtml(seg);
  app.innerHTML = h;
  app.querySelectorAll("[data-v]").forEach(
    (b) =>
      (b.onclick = () => {
        S.view = b.dataset.v;
        render();
      }),
  );
  app.querySelectorAll("[data-s]").forEach(
    (b) =>
      (b.onclick = () => {
        S.seg = b.dataset.s;
        render();
      }),
  );
  if (S.view === "judge") bindJudge(seg);
  if (S.view === "admin") bindAdmin(seg);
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

const colorFor = (n) =>
  "hsl(" +
  ([...n].reduce((a, c) => a + c.charCodeAt(0), 0) % 360) +
  " 55% 55%)";
function avatar(c) {
  return c.photo
    ? `<img class="av" src="${esc(c.photo)}" alt="">`
    : `<div class="av" style="background:${colorFor(c.name)};color:#fff">${esc(c.name.slice(0, 1).toUpperCase())}</div>`;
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
<div class="row" style="margin-top:10px"><button class="pri" data-save="${c.id}">Save score</button><span class="mute" data-msg="${c.id}"></span></div></div>`;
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
          msg.textContent = "Saved";
        } catch (e) {
          msg.textContent =
            "Could not save: " + (e.message || "permission denied");
        }
      }),
  );
  document.querySelectorAll("input[data-c]").forEach((i) => {
    i.dataset.safe = "1";
  });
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
  let h = "";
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

function adminHtml(seg) {
  const cs = S.conts.filter((c) => c.segment === seg.id);
  let h = `<div class="card"><strong>Add contestant</strong><div class="row" style="margin-top:10px"><input id="cn" placeholder="Name" data-safe="1"><input id="cp" type="file" accept="image/*" data-safe="1"><button class="pri" id="ca">Add</button></div><p class="err" id="ce"></p></div>`;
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
