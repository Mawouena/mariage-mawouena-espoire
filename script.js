/* =====================================================
   CONFIGURATION — modifiez uniquement ce bloc
   (la liste des cadeaux se trouve dans le fichier cadeaux.js)
   ===================================================== */
const CONFIG = {
  // Date et heure de la bénédiction (heure du Maroc, UTC+1 en décembre)
  // Heure de début : 13h00 (selon les invitations) ; fin estimée 15h00
  startISO: "2026-12-26T13:00:00+01:00",
  startLabel: "13h00",
  endLabel: "15h00",

  // Lieu
  venueName: "EEAM Kénitra",
  venueAddress: "Kénitra, Maroc",          // ← mettez l'adresse exacte de la paroisse
  mapQuery: "EEAM Kénitra Maroc",          // ← texte utilisé pour la carte intégrée
  mapUrl: "https://maps.app.goo.gl/HXgkJa2NfwGNRgFg6", // ← lien exact de la paroisse (bouton « itinéraire »)

  // Suivi en direct (ex. lien Google Meet) — laisser "" pour masquer le bouton
  liveUrl: "",

  // Dossier Google Drive des photos (partagé en « Tous les utilisateurs disposant du lien »).
  // Collez le lien du dossier : https://drive.google.com/drive/folders/XXXXXXXX
  // Laisser "" tant que le dossier n'existe pas.
  albumUrl: "https://drive.google.com/drive/folders/1zzSWdjg7MfBoSsXlEp2KA8Gc35DNnV-b?usp=sharing",

  // Réception des vœux : créez un formulaire gratuit sur https://formspree.io
  // et collez l'adresse ici (ex. "https://formspree.io/f/xxxxxxx").
  // Laisser "" : les vœux restent seulement affichés sur l'appareil de l'invité.
  wishesEndpoint: "",

  // Réservation des cadeaux partagée entre tous les invités :
  // collez ici l'adresse de l'application Google Apps Script (voir README.md, étape « Cadeaux »).
  // Laisser "" : la liste s'affiche, mais la réservation reste désactivée.
  reservationEndpoint: "",

  // Contribution par virement — laisser la liste vide [] pour masquer ce bloc.
  // Exemple (à remplacer par vos vraies coordonnées) :
  // { title: "Depuis le Maroc", holder: "Nom du titulaire", bank: "Nom de la banque",
  //   rib: "RIB 24 chiffres", note: "Indiquez votre nom en référence du virement." },
  // { title: "Depuis la France / l'étranger", holder: "Nom du titulaire", bank: "Nom de la banque",
  //   iban: "FR76 …", bic: "XXXXXXXX", note: "Indiquez votre nom en référence du virement." }
  transfers: [
    {
      title: "Depuis le Maroc",
      holder: "Melchisédek LOUNKOU",
      rib: "011330000012200000373852",
      note: "Indiquez votre nom en référence du virement."
    },
    {
      title: "Depuis la France / l'étranger",
      holder: "Marie DJIKPO",
      bank: "BNP Paribas — Orvault Pt Cens (01949)",
      rib: "30004019490000076440769",
      iban: "FR7630004019490000076440769",
      note: "Indiquez votre nom en référence du virement."
    }
  ]
};

/* =====================================================
   CODE — pas besoin de modifier en dessous
   ===================================================== */
(function () {
  const $ = (id) => document.getElementById(id);
  const start = new Date(CONFIG.startISO);

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* Textes dépendant de la config */
  const longDate = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Casablanca"
  }).format(start);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  $("heroDate").textContent = cap(longDate) + " · Kénitra, Maroc";
  $("progDate").textContent = cap(longDate) + " — Kénitra, Maroc";
  $("blessTime").innerHTML = CONFIG.startLabel + "<br>–<br>" + CONFIG.endLabel;
  $("timeLabel").textContent = CONFIG.startLabel;
  document.querySelectorAll(".venueName").forEach((el) => (el.textContent = CONFIG.venueName));
  $("venueAddress").textContent = CONFIG.venueAddress;

  const q = encodeURIComponent(CONFIG.mapQuery);
  $("mapLink").href = CONFIG.mapUrl || ("https://maps.google.com/?q=" + q);
  $("mapFrame").src = "https://maps.google.com/maps?q=" + q + "&output=embed&z=15";

  if (CONFIG.liveUrl) { $("liveBtn").href = CONFIG.liveUrl; $("liveBtn").hidden = false; }

  /* Photos : dossier Google Drive */
  if (CONFIG.albumUrl) {
    $("albumBtn").href = CONFIG.albumUrl;
    $("albumBtn").hidden = false;
    $("photosText").textContent =
      "Retrouvez ici les photos de la bénédiction : parcourez le dossier, ouvrez votre photo puis téléchargez-la.";
    const m = CONFIG.albumUrl.match(/\/folders\/([A-Za-z0-9_-]+)/) || CONFIG.albumUrl.match(/[?&]id=([A-Za-z0-9_-]+)/);
    if (m) {
      $("driveFrame").src = "https://drive.google.com/embeddedfolderview?id=" + m[1] + "#grid";
      $("driveWrap").hidden = false;
    }
  }

  /* Copier dans le presse-papiers */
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

  /* Cadeaux : virements */
  const transfers = Array.isArray(CONFIG.transfers) ? CONFIG.transfers : [];
  const ACCOUNT_FIELDS = [
    ["holder", "Titulaire", false],
    ["bank", "Banque", false],
    ["rib", "RIB", true],
    ["iban", "IBAN", true],
    ["bic", "BIC / SWIFT", true]
  ];
  transfers.forEach((acc) => {
    const box = el("article", "account");
    box.appendChild(el("h4", null, acc.title || "Virement"));
    ACCOUNT_FIELDS.forEach(([key, label, copy]) => {
      if (!acc[key]) return;
      const row = el("div", "account__row");
      row.appendChild(el("span", "account__label", label));
      row.appendChild(el("span", "account__value", acc[key]));
      if (copy) row.appendChild(copyButton(acc[key], "Copier"));
      box.appendChild(row);
    });
    if (acc.note) box.appendChild(el("p", "account__note", acc.note));
    $("accountList").appendChild(box);
  });
  if (transfers.length) $("transferBlock").hidden = false;

  /* Cadeaux : liste avec réservation */
  const gifts = (typeof GIFT_LIST !== "undefined" && Array.isArray(GIFT_LIST) ? GIFT_LIST : [])
    .filter((g) => g && g.id && g.name)
    .map((g) => Object.assign({}, g, { id: String(g.id) }));
  const hasBackend = !!CONFIG.reservationEndpoint;
  const demo = new URLSearchParams(location.search).has("demo"); // ?demo=1 : test local sans serveur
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
    const r = await fetch(CONFIG.reservationEndpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // évite la requête préliminaire CORS
      body: JSON.stringify(payload)
    });
    return r.json();
  }
  async function fetchReserved() {
    if (hasBackend) {
      const sep = CONFIG.reservationEndpoint.indexOf("?") === -1 ? "?" : "&";
      const r = await fetch(CONFIG.reservationEndpoint + sep + "t=" + Date.now());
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
      body.appendChild(el("h4", null, g.name));
      if (g.desc) body.appendChild(el("p", "giftcard__desc", g.desc));
      if (g.link && /^https?:\/\//i.test(g.link)) {
        const a = el("a", "giftcard__link", "Voir le modèle ↗");
        a.href = g.link; a.target = "_blank"; a.rel = "noopener";
        body.appendChild(a);
      }

      if (isMine) {
        body.appendChild(el("p", "giftcard__mine", "✅ Vous avez choisi ce cadeau"));
        const c = el("button", "btn btn--outline btn--small", "Annuler mon choix");
        c.type = "button";
        c.addEventListener("click", () => onCancel(g));
        body.appendChild(c);
      } else if (taken) {
        const b = el("button", "btn btn--small", "Déjà choisi 🎁");
        b.type = "button"; b.disabled = true;
        body.appendChild(b);
      } else {
        const b = el("button", "btn btn--gold btn--small", canReserve ? "Je choisis ce cadeau" : "Bientôt disponible");
        b.type = "button"; b.disabled = !canReserve;
        b.addEventListener("click", () => openDialog(g));
        body.appendChild(b);
      }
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

  /* Compte à rebours */
  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    const diff = start - new Date();
    if (diff <= 0) {
      $("countdown").hidden = true;
      $("cdDone").hidden = false;
      return;
    }
    const s = Math.floor(diff / 1000);
    $("cdDays").textContent = Math.floor(s / 86400);
    $("cdHours").textContent = pad(Math.floor((s % 86400) / 3600));
    $("cdMins").textContent = pad(Math.floor((s % 3600) / 60));
    $("cdSecs").textContent = pad(s % 60);
  }
  tick();
  setInterval(tick, 1000);

  /* Menu mobile */
  const burger = $("burger"), links = $("navLinks");
  burger.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
  });
  links.addEventListener("click", (e) => {
    if (e.target.tagName === "A") { links.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  });

  /* Vœux */
  const STORE = "voeux-mawouena-espoir";
  const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch (e) { return []; } };
  const save = (arr) => { try { localStorage.setItem(STORE, JSON.stringify(arr)); } catch (e) {} };

  function render() {
    const list = $("wishList");
    list.textContent = "";
    load().slice().reverse().forEach((w) => {
      const card = document.createElement("article");
      card.className = "wish";
      const head = document.createElement("div");
      head.className = "wish__head";
      const name = document.createElement("span");
      name.className = "wish__name";
      name.textContent = w.mood + " " + w.name;
      const side = document.createElement("span");
      side.className = "wish__side";
      side.textContent = w.side;
      head.appendChild(name); head.appendChild(side);
      const msg = document.createElement("p");
      msg.className = "wish__msg";
      msg.textContent = w.msg;
      card.appendChild(head); card.appendChild(msg);
      list.appendChild(card);
    });
  }
  render();

  $("wishForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("wishStatus");
    const name = $("wishName").value.trim();
    const msg = $("wishMsg").value.trim();
    if (!name || !msg) { status.textContent = "Merci de renseigner votre prénom et votre message."; return; }

    const wish = {
      name, msg,
      side: $("wishSide").value,
      mood: (document.querySelector('input[name="mood"]:checked') || {}).value || "❤️"
    };

    let sent = false;
    if (CONFIG.wishesEndpoint) {
      try {
        const r = await fetch(CONFIG.wishesEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(wish)
        });
        sent = r.ok;
      } catch (err) { sent = false; }
    }

    const all = load(); all.push(wish); save(all); render();
    $("wishForm").reset();
    status.textContent = CONFIG.wishesEndpoint && !sent
      ? "Votre vœu est affiché ici, mais l'envoi aux mariés a échoué. Réessayez plus tard."
      : "Merci ! Votre vœu a bien été enregistré 💌";
  });
})();
