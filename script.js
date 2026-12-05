/* =====================================================
   CONFIGURATION — modifiez uniquement ce bloc
   (la liste des cadeaux se trouve dans le fichier cadeaux.js)
   ===================================================== */
const CONFIG = {
  // Début de la célébration (heure du Maroc, UTC+1 en décembre).
  // Programme : adoration à 13h00 ; bénédiction nuptiale vers 13h55–14h15.
  startISO: "2026-12-26T13:00:00+01:00",
  startLabel: "13h00",

  // Lieu
  venueName: "EEAM Kénitra",
  venueAddress: "Kénitra, Maroc",
  mapQuery: "EEAM Kénitra Maroc",          // ← utilisé seulement si mapUrl est vide
  mapUrl: "https://maps.app.goo.gl/HXgkJa2NfwGNRgFg6", // ← lien exact (bouton « Itinéraire »)

  // Suivre la cérémonie à distance — laissez "" pour masquer un lien.
  remote: {
    meet: "https://meet.google.com/mrx-hxsk-qwe",
    facebook: "https://web.facebook.com/p/Eeam-Kenitra-100066391497147/?_rdc=1&_rdr",
    youtube: "https://www.youtube.com/@eeamkenitra1316"
  },

  // Dossier Google Drive des photos (partagé en « Tous les utilisateurs disposant du lien »).
  // Son aperçu est toujours visible sur le site ; les photos s'y affichent dès qu'elles sont ajoutées au dossier.
  albumUrl: "https://drive.google.com/drive/folders/1zzSWdjg7MfBoSsXlEp2KA8Gc35DNnV-b?usp=sharing",

  // Adresse de votre Google Apps Script (se termine par /exec) : elle sert à la fois
  // à la réservation des cadeaux ET à la réception des vœux/prières (voir README.md).
  // Laisser "" : la liste s'affiche mais la réservation et l'envoi des vœux restent désactivés.
  sheetEndpoint: "https://script.google.com/macros/s/AKfycbxsM5LeMTtwEaBRCd9WuKtvIeckTS7BHrJ22C-KR4qXAoTOoMi2UtpmX1osBk54sFmuuw/exec",

  // Comptes pour les virements — laisser la liste vide [] pour masquer ce bloc.
  // group     : "maroc" ou "france" (sert à regrouper les cartes ; l'ordre de la liste est conservé)
  // kind      : "wero" pour un transfert par numéro de téléphone (champ phone), sinon virement bancaire
  // ribGroups : découpage d'affichage du RIB (la valeur copiée reste sans espaces)
  // ribPending: true tant que le RIB n'est pas connu (affiche « bientôt disponible »)
  transfers: [
    {
      group: "maroc",
      tag: "Maroc · BMCE",
      title: "Virement BMCE",
      holder: "Melchisédek LONKOU",
      bank: "BMCE Bank",
      rib: "011330000012200000373852",
      ribGroups: [3, 3, 16, 2],
      note: "Merci d'indiquer votre nom en référence du virement."
    },
    {
      group: "maroc",
      tag: "Maroc · CIH",
      title: "Virement CIH",
      holder: "Nelly Audrey YAO LOU",
      bank: "CIH Bank",
      rib: "230450248557021100200094",
      ribGroups: [3, 3, 16, 2],
      note: "Merci d'indiquer votre nom en référence du virement."
    },
    {
      group: "france",
      kind: "wero",
      tag: "France · Wero",
      title: "Transfert Wero",
      holder: "Marie DJIKPO",
      phone: "0605697756",
      note: "Envoi instantané au numéro de téléphone ci-dessous. Merci d'indiquer votre nom dans le message."
    },
    {
      group: "france",
      tag: "France · Étranger",
      title: "Virement bancaire",
      holder: "Marie DJIKPO",
      bank: "BNP Paribas — Orvault Pt Cens (01949)",
      rib: "30004019490000076440769",
      ribGroups: [5, 5, 11, 2],
      iban: "FR7630004019490000076440769",
      note: "Merci d'indiquer votre nom en référence du virement."
    }
  ]
};

/* =====================================================
   CODE — pas besoin de modifier en dessous
   ===================================================== */
(function () {
  // Si un élément manque dans la page, on renvoie un élément « poubelle » : le reste du site continue de fonctionner.
  const $ = (id) => document.getElementById(id) || document.createElement("div");
  const params = new URLSearchParams(location.search);
  const start = new Date(CONFIG.startISO);
  const endpoint = CONFIG.sheetEndpoint || "";

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- Compte à rebours (en premier : il ne dépend d'aucune autre partie du site) ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  let timer = null;
  function tick() {
    const diff = start - new Date();
    if (diff <= 0) {
      $("countdown").hidden = true;
      $("cdDone").hidden = false;
      if (timer) clearInterval(timer);
      return;
    }
    const s = Math.floor(diff / 1000);
    $("cdDays").textContent = Math.floor(s / 86400);
    $("cdHours").textContent = pad(Math.floor((s % 86400) / 3600));
    $("cdMins").textContent = pad(Math.floor((s % 3600) / 60));
    $("cdSecs").textContent = pad(s % 60);
  }
  tick();
  timer = setInterval(tick, 1000);

  /* ---------- Textes dépendant de la config ---------- */
  const longDate = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Casablanca"
  }).format(start);

  $("heroDate").textContent = cap(longDate) + " · " + CONFIG.venueName;
  $("remoteTime").textContent = CONFIG.startLabel;
  $("progDate").textContent = cap(longDate) + " · Début de la célébration à " + CONFIG.startLabel;
  $("lieuDate").textContent = cap(longDate);
  $("timeLabel").textContent = CONFIG.startLabel;
  document.querySelectorAll(".venueName").forEach((n) => (n.textContent = CONFIG.venueName));
  $("venueAddress").textContent = CONFIG.venueAddress;

  const q = encodeURIComponent(CONFIG.mapQuery);
  $("mapLink").href = CONFIG.mapUrl || ("https://maps.google.com/?q=" + q);

  /* ---------- Suivre à distance : Google Meet, Facebook, YouTube ---------- */
  const REMOTE = [
    { key: "meet", icon: "🎥", label: "Google Meet", sub: "Rejoindre la visioconférence" },
    { key: "facebook", icon: "📘", label: "Facebook", sub: "Page de l'EEAM Kénitra" },
    { key: "youtube", icon: "▶️", label: "YouTube", sub: "Chaîne de l'EEAM Kénitra" }
  ];
  const remote = CONFIG.remote || {};
  let remoteCount = 0;
  REMOTE.forEach((r) => {
    const url = remote[r.key];
    if (!url || !/^https?:\/\//i.test(url)) return;
    const a = el("a", "remote__btn remote__btn--" + r.key);
    a.href = url; a.target = "_blank"; a.rel = "noopener";
    a.appendChild(el("span", "remote__icon", r.icon));
    const t = el("span", "remote__txt");
    t.appendChild(el("b", null, r.label));
    t.appendChild(el("small", null, r.sub));
    a.appendChild(t);
    $("remoteList").appendChild(a);
    remoteCount++;
  });
  if (remoteCount) { $("remoteBlock").hidden = false; $("liveBtn").hidden = false; }

  /* ---------- Photos : dossier Google Drive (cadre toujours visible ; les photos s'y affichent dès qu'elles sont ajoutées au dossier) ---------- */
  if (CONFIG.albumUrl) {
    $("albumBtn").href = CONFIG.albumUrl;
    $("albumBtn").hidden = false;
    $("photosText").textContent =
      "Les photos s'affichent ici dès qu'elles sont ajoutées au dossier. Ouvrez une photo pour la voir en grand et la télécharger.";
    const m = CONFIG.albumUrl.match(/\/folders\/([A-Za-z0-9_-]+)/) || CONFIG.albumUrl.match(/[?&]id=([A-Za-z0-9_-]+)/);
    if (m) {
      $("driveFrame").src = "https://drive.google.com/embeddedfolderview?id=" + m[1] + "#grid";
    }
  }

  /* ---------- Copier dans le presse-papiers ---------- */
  function copyButton(value, label) {
    const b = el("button", "btn btn--outline btn--small", "📋 " + label);
    b.type = "button";
    b.addEventListener("click", () => {
      const done = () => {
        b.textContent = "✅ Copié";
        setTimeout(() => (b.textContent = "📋 " + label), 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done, () => window.prompt("Copiez :", value));
      } else {
        window.prompt("Copiez :", value);
      }
    });
    return b;
  }

  /* ---------- Virements : cartes bancaires ---------- */
  const BANK_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M3 9.5 12 4l9 5.5"/><path d="M5 10v7M9.5 10v7M14.5 10v7M19 10v7"/><path d="M3 20h18"/><path d="M4 17h16"/></svg>';

  const groupBy = (s, sizes) => {
    const out = []; let i = 0;
    (sizes || []).forEach((n) => { out.push(s.slice(i, i + n)); i += n; });
    if (i < s.length) out.push(s.slice(i));
    return out.join(" ");
  };
  const groupIban = (s) => s.replace(/(.{4})/g, "$1 ").trim();

  const PHONE_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/><path d="M10 6.5h4"/></svg>';

  const GROUPS = {
    maroc: { title: "🇲🇦 Depuis le Maroc" },
    france: { title: "🌍 Depuis la France / l'étranger" }
  };
  const groupGrids = {};
  function gridFor(key) {
    const g = GROUPS[key] ? key : "autre";
    if (!groupGrids[g]) {
      const wrap = el("div", "accounts__group");
      if (GROUPS[g]) wrap.appendChild(el("h4", "accounts__title", GROUPS[g].title));
      const grid = el("div", "accounts__grid");
      wrap.appendChild(grid);
      groupGrids[g] = grid;
      $("accountList").appendChild(wrap);
    }
    return groupGrids[g];
  }

  const transfers = Array.isArray(CONFIG.transfers) ? CONFIG.transfers : [];
  // Ordre d'affichage : Maroc d'abord, puis France / étranger ; l'ordre de la liste est conservé dans chaque groupe.
  const ordered = ["maroc", "france"].flatMap((k) => transfers.filter((t) => t.group === k))
    .concat(transfers.filter((t) => t.group !== "maroc" && t.group !== "france"));
  ordered.forEach((acc) => {
    const card = el("article", "bank" + (acc.kind === "wero" ? " bank--wero" : ""));

    const head = el("header", "bank__head");
    const logo = el("span", "bank__logo"); logo.innerHTML = acc.kind === "wero" ? PHONE_ICON : BANK_ICON;
    const titles = el("div");
    titles.appendChild(el("div", "bank__tag", acc.tag || "Virement"));
    titles.appendChild(el("h4", null, acc.title || "Virement bancaire"));
    head.appendChild(logo); head.appendChild(titles);
    card.appendChild(head);

    const body = el("div", "bank__body");
    function row(label, shown, copyValue, isNumber) {
      const r = el("div", "bank__row");
      r.appendChild(el("span", "bank__label", label));
      r.appendChild(el("span", "bank__value" + (isNumber ? " bank__value--num" : ""), shown));
      if (copyValue) r.appendChild(copyButton(copyValue, "Copier le " + label));
      body.appendChild(r);
    }
    if (acc.holder) row(acc.kind === "wero" ? "Bénéficiaire" : "Titulaire", acc.holder);
    if (acc.bank) row("Banque", acc.bank);
    if (acc.phone) row("Numéro Wero", groupBy(acc.phone, [2, 2, 2, 2, 2]), acc.phone, true);
    if (acc.rib) row("RIB", groupBy(acc.rib, acc.ribGroups), acc.rib, true);
    else if (acc.ribPending) {
      const r = el("div", "bank__row");
      r.appendChild(el("span", "bank__label", "RIB"));
      r.appendChild(el("span", "bank__value bank__value--soon", "Bientôt disponible"));
      body.appendChild(r);
    }
    if (acc.iban) row("IBAN", groupIban(acc.iban), acc.iban, true);
    if (acc.bic) row("BIC", acc.bic, acc.bic, true);
    if (acc.note) body.appendChild(el("p", "bank__note", acc.note));
    card.appendChild(body);

    gridFor(acc.group).appendChild(card);
  });
  if (transfers.length) $("transferBlock").hidden = false;

  /* ---------- Cadeaux : liste avec réservation ---------- */
  const gifts = (typeof GIFT_LIST !== "undefined" && Array.isArray(GIFT_LIST) ? GIFT_LIST : [])
    .filter((g) => g && g.id && g.name)
    .map((g) => Object.assign({}, g, { id: String(g.id) }));
  const hasBackend = !!endpoint;
  const demo = params.has("demo"); // ?demo=1 : test sans serveur (choix gardés sur l'appareil)
  const canReserve = hasBackend || demo;
  const MINE_KEY = "cadeaux-choisis-mawouena-espoire";
  const DEMO_KEY = "cadeaux-demo-mawouena-espoire";
  const reserved = new Set();

  const readJSON = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const newToken = () => {
    const a = new Uint8Array(12);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.from(a, (x) => x.toString(16).padStart(2, "0")).join("");
  };

  async function post(payload) {
    const r = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // évite la requête préliminaire CORS
      body: JSON.stringify(payload)
    });
    return r.json();
  }
  async function fetchReserved() {
    if (hasBackend) {
      const sep = endpoint.indexOf("?") === -1 ? "?" : "&";
      const r = await fetch(endpoint + sep + "t=" + Date.now());
      const d = await r.json();
      if (!d || !d.ok || !Array.isArray(d.reserved)) throw new Error("réponse invalide");
      return d.reserved.map(String);
    }
    return demo ? Object.keys(readJSON(DEMO_KEY)) : [];
  }
  async function reserveGift(g, name, contact, token) {
    if (hasBackend) return post({ action: "reserve", id: g.id, label: g.name, name, contact, token });
    const d = readJSON(DEMO_KEY);
    if (d[g.id]) return { ok: false, error: "taken" };
    d[g.id] = token; writeJSON(DEMO_KEY, d);
    return { ok: true };
  }
  async function cancelGift(g, token) {
    if (hasBackend) return post({ action: "cancel", id: g.id, token });
    const d = readJSON(DEMO_KEY);
    delete d[g.id]; writeJSON(DEMO_KEY, d);
    return { ok: true };
  }

  const notice = $("giftNotice");
  function say(msg) {
    notice.textContent = msg || "";
    notice.hidden = !msg;
  }

  function renderGifts() {
    const grid = $("giftGrid");
    grid.textContent = "";
    const mine = readJSON(MINE_KEY);
    const list = gifts.slice().sort((a, b) => Number(reserved.has(a.id)) - Number(reserved.has(b.id)));

    if (canReserve) {
      const free = gifts.filter((g) => !reserved.has(g.id)).length;
      $("giftCount").textContent = free + " cadeau" + (free > 1 ? "x" : "") + " encore disponible" + (free > 1 ? "s" : "") + " sur " + gifts.length;
      $("giftCount").hidden = false;
    }

    list.forEach((g) => {
      const taken = reserved.has(g.id);
      const isMine = taken && !!mine[g.id];
      const card = el("article", "giftcard" + (taken ? " giftcard--taken" : ""));

      if (g.image) {
        const img = el("img");
        img.src = g.image; img.alt = g.name; img.loading = "lazy";
        card.appendChild(img);
      }
      const body = el("div", "giftcard__body");
      const top = el("div");
      top.appendChild(el("h4", null, g.name));
      if (g.desc) top.appendChild(el("p", "giftcard__desc", g.desc));
      if (g.link && /^https?:\/\//i.test(g.link)) {
        const a = el("a", "giftcard__link", "Voir le modèle ↗");
        a.href = g.link; a.target = "_blank"; a.rel = "noopener";
        top.appendChild(a);
      }
      body.appendChild(top);

      const actions = el("div");
      if (isMine) {
        actions.appendChild(el("p", "giftcard__mine", "✅ Vous avez choisi ce cadeau"));
        const c = el("button", "btn btn--outline btn--small", "Annuler mon choix");
        c.type = "button";
        c.addEventListener("click", () => onCancel(g));
        actions.appendChild(c);
      } else if (taken) {
        const b = el("button", "btn btn--small", "Déjà choisi 🎁");
        b.type = "button"; b.disabled = true;
        actions.appendChild(b);
      } else {
        const b = el("button", "btn btn--gold btn--small", canReserve ? "Je choisis ce cadeau" : "Bientôt disponible");
        b.type = "button"; b.disabled = !canReserve;
        b.addEventListener("click", () => openDialog(g));
        actions.appendChild(b);
      }
      body.appendChild(actions);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  const dlg = $("giftDialog");
  let current = null;
  function openDialog(g) {
    current = g;
    $("giftDialogTitle").textContent = g.name;
    $("giftFormStatus").textContent = "";
    $("giftConfirm").disabled = false;
    $("giftForm").reset();
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    $("giftName").focus();
  }
  function closeDialog() {
    if (typeof dlg.close === "function") dlg.close(); else dlg.removeAttribute("open");
  }
  $("giftCancel").addEventListener("click", closeDialog);

  $("giftForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!current) return;
    const name = $("giftName").value.trim();
    const contact = $("giftContact").value.trim();
    const status = $("giftFormStatus");
    if (!name) { status.textContent = "Merci d'indiquer votre nom."; return; }

    $("giftConfirm").disabled = true;
    status.textContent = "Enregistrement…";
    const g = current, token = newToken();
    try {
      const res = await reserveGift(g, name, contact, token);
      if (res && res.ok) {
        const mine = readJSON(MINE_KEY); mine[g.id] = token; writeJSON(MINE_KEY, mine);
        reserved.add(g.id);
        closeDialog(); renderGifts();
        say("Merci " + name + " ! Vous avez choisi : " + g.name + ". Les autres invités ne le verront plus comme disponible. 💝");
      } else if (res && res.error === "taken") {
        reserved.add(g.id);
        closeDialog(); renderGifts();
        say("Ce cadeau vient d'être choisi par quelqu'un d'autre. Merci d'en choisir un autre 🙏");
      } else {
        throw new Error((res && res.error) || "erreur");
      }
    } catch (err) {
      status.textContent = "Une erreur est survenue. Vérifiez votre connexion puis réessayez.";
      $("giftConfirm").disabled = false;
    }
  });

  async function onCancel(g) {
    if (!window.confirm("Annuler votre choix pour « " + g.name + " » ? Il redeviendra disponible pour les autres.")) return;
    const mine = readJSON(MINE_KEY);
    try {
      const res = await cancelGift(g, mine[g.id]);
      if (res && res.ok) {
        delete mine[g.id]; writeJSON(MINE_KEY, mine);
        reserved.delete(g.id);
        renderGifts();
        say("Votre choix a été annulé : le cadeau est de nouveau disponible.");
      } else {
        say("Impossible d'annuler pour le moment. Contactez les mariés.");
      }
    } catch (err) {
      say("Impossible d'annuler pour le moment. Vérifiez votre connexion.");
    }
  }

  async function refreshGifts(first) {
    try {
      const ids = await fetchReserved();
      reserved.clear(); ids.forEach((id) => reserved.add(id));
      if (!first) say("");
    } catch (err) {
      if (first) say("Impossible de vérifier les cadeaux déjà choisis pour le moment. Un cadeau déjà pris vous sera signalé au moment de choisir.");
    }
    renderGifts();
  }

  if (gifts.length) {
    $("giftListBlock").hidden = false;
    if (!canReserve) say("La réservation en ligne ouvrira très bientôt. Vous pouvez déjà découvrir la liste.");
    else if (demo && !hasBackend) say("Mode test : les choix ne sont enregistrés que sur cet appareil.");
    renderGifts();
    if (canReserve) {
      refreshGifts(true);
      setInterval(() => { if (!document.hidden && !dlg.open) refreshGifts(false); }, 45000);
    }
  }

  /* Section Cadeaux visible seulement s'il y a quelque chose à montrer */
  if (gifts.length || transfers.length) {
    $("cadeaux").hidden = false;
  } else {
    document.querySelectorAll('[data-optional="gifts"]').forEach((n) => (n.hidden = true));
  }



  /* ---------- Menu mobile ---------- */
  const burger = $("burger"), links = $("navLinks");
  function closeMenu() { links.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  burger.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
  });
  links.addEventListener("click", (e) => { if (e.target.tagName === "A") closeMenu(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  /* ---------- Présence, vœux & prières : envoyés en privé vers votre Google Sheet ---------- */
  function wishMsg(text, kind, where) {
    ["presenceStatus", "wishStatus"].forEach((id) => { $(id).textContent = ""; $(id).className = "form__status"; });
    const t = $(where === "presence" ? "presenceStatus" : "wishStatus");
    t.textContent = text;
    t.className = "form__status" + (kind ? " is-" + kind : "");
  }
  const sendBtns = [$("presenceSend"), $("wishSend")];
  let lastBtn = "wish";
  $("presenceSend").addEventListener("click", () => { lastBtn = "presence"; });
  $("wishSend").addEventListener("click", () => { lastBtn = "wish"; });

  if (!hasBackend && !demo) {
    sendBtns.forEach((b) => (b.disabled = true));
    wishMsg("L'envoi ouvrira très bientôt. Merci de votre patience 🙏", "", "wish");
  }

  $("wishForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const from = (e.submitter && e.submitter.id === "presenceSend") ? "presence" : (e.submitter ? "wish" : lastBtn);
    const name = $("wishName").value.trim();
    const msg = $("wishMsg").value.trim();
    const kind = (document.querySelector('input[name="kind"]:checked') || {}).value || "Vœu";
    const presence = (document.querySelector('input[name="presence"]:checked') || {}).value || "";

    if (from === "presence" && !presence) { wishMsg("Choisissez « En présentiel » ou « En ligne ».", "err", "presence"); return; }
    if (from === "wish" && !msg) { wishMsg("Écrivez votre vœu ou votre prière avant d'envoyer.", "err", "wish"); return; }
    if (presence && !name) { wishMsg("Merci d'indiquer votre nom pour confirmer votre présence.", "err", from); $("wishName").focus(); return; }

    sendBtns.forEach((b) => (b.disabled = true));
    wishMsg("Envoi en cours…", "", from);
    try {
      if (hasBackend) {
        const res = await post({ action: "wish", name, kind, message: msg, presence, website: $("wishWebsite").value });
        if (!res || !res.ok) throw new Error("échec");
      }
      $("wishForm").reset();
      const first = name ? " " + name.split(" ")[0] : "";
      const parts = [];
      if (msg) parts.push(kind === "Prière" ? "votre prière nous est bien parvenue" : "votre vœu nous est bien parvenu");
      if (presence) parts.push(presence === "En ligne" ? "nous avons noté que vous serez avec nous en ligne" : "nous avons noté que vous serez avec nous en présentiel");
      wishMsg("Merci" + first + " ! " + cap(parts.join(" et ")) + " 💌", "ok", from);
    } catch (err) {
      wishMsg("L'envoi a échoué. Vérifiez votre connexion puis réessayez.", "err", from);
    }
    sendBtns.forEach((b) => (b.disabled = false));
  });
})();
