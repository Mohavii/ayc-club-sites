// render-club.js
// Turns one club's JSON data into the club's public HTML page, using the
// exact same markup/classes as club-exemple.html so the design never drifts.
//
// This file is intentionally plain, heavily-commented JS — no framework —
// so it's easy to open and understand later even without a dev background.

const AXIS_ICONS = {
  "Citoyenneté": "citoyennete.png",
  "Santé": "sante.png",
  "Scolarité": "scolarite.png",
  "Éducation formelle": "education-formelle.png",
  "Vie active": "vie-active.png",
};

// Fixed display order for BEL roles — matches the national hierarchy.
// Roles not in this list (shouldn't normally happen, since /club bel add
// now uses a dropdown of exactly these roles) sort to the end.
const BEL_ROLE_ORDER = [
  "Président",
  "Trésorier",
  "Secrétaire",
  "Vice-Président Internes",
  "Vice-Président Externes",
  "Vice-Président Communication",
];

function belRoleRank(role) {
  const idx = BEL_ROLE_ORDER.indexOf(role);
  return idx === -1 ? BEL_ROLE_ORDER.length : idx;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatDateBadge(isoDate) {
  // "2026-03-14" -> { day: "14", month: "MARS" }
  if (!isoDate) return { day: "--", month: "---" };
  const months = ["JANV", "FÉVR", "MARS", "AVR", "MAI", "JUIN", "JUIL", "AOÛT", "SEPT", "OCT", "NOV", "DÉC"];
  const d = new Date(isoDate + "T00:00:00");
  if (isNaN(d.getTime())) return { day: "--", month: "---" };
  return { day: String(d.getDate()).padStart(2, "0"), month: months[d.getMonth()] };
}

function renderEventCard(evt) {
  const badge = evt.date ? formatDateBadge(evt.date) : null;
  const photoBlock = evt.image
    ? `<img src="${escapeHtml(evt.image)}" alt="${escapeHtml(evt.title)}" class="event-media-img">`
    : `<div class="event-media-ph">
         <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
         <span>Photo à venir</span>
       </div>`;

  return `
          <article class="event-card rail-card">
            <div class="event-media">
              ${photoBlock}
              ${badge ? `<div class="event-date-badge"><b>${escapeHtml(badge.day)}</b><span>${escapeHtml(badge.month)}</span></div>` : ""}
            </div>
            <div class="event-body">
              <span class="event-axis">${escapeHtml(evt.axis || "")}</span>
              <h3>${escapeHtml(evt.title)}</h3>
              <p>${escapeHtml(evt.description || "")}</p>
              <div class="event-meta">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                ${escapeHtml(evt.location || "")}
              </div>
            </div>
          </article>`;
}

function renderTeamCard(member) {
  const photoBlock = member.photo
    ? `<div class="team-photo">
         <img src="${escapeHtml(member.photo)}" alt="${escapeHtml(member.name)}" class="team-photo-img">
       </div>`
    : `<div class="team-photo" role="img" aria-label="Photo à venir — ${escapeHtml(member.role)}">
         <svg class="team-photo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>
         <span class="team-photo-label">Photo à venir</span>
       </div>`;

  return `
          <div class="team-card rail-card">
            ${photoBlock}
            <div class="team-role">${escapeHtml(member.role)}</div>
            <h3>${escapeHtml(member.name)}</h3>
            <p>${escapeHtml(member.description || "")}</p>
          </div>`;
}

function renderPartnerCard(partner) {
  const logoBlock = partner.logo
    ? `<div class="gov-card-logo"><img src="${escapeHtml(partner.logo)}" alt="${escapeHtml(partner.name)}" class="gov-card-logo-img"></div>`
    : "";
  return `
      <div class="gov-card">
        ${logoBlock}
        <span class="gov-tag">Partenaire local</span>
        <h3>${escapeHtml(partner.name)}</h3>
        <p>${escapeHtml(partner.description || "")}</p>
      </div>`;
}

function renderHistoryItem(item) {
  return `
      <div class="h-item">
        <div class="h-year">${escapeHtml(item.period)}</div>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.text)}</p>
      </div>`;
}

function renderClubPage(club) {
  const name = club.name || "[Nom de l'établissement]";
  // Display name puts "Youth Club" AFTER the school's name, e.g.
  // "Lycée Pilote Sekiet Ezzit Youth Club" — used everywhere the club's
  // full title is shown, instead of the old "YOUTH CLUB <name>" order.
  const displayName = `${name} Youth Club`;
  // Newest first — events without a date sort to the end (nothing to
  // compare them by), keeping their original insertion order among themselves.
  const events = [...(club.events || [])].sort((a, b) => {
    if (!a.date && !b.date) return 0;
    if (!a.date) return 1;
    if (!b.date) return -1;
    return b.date.localeCompare(a.date);
  });
  const bel = [...(club.bel || [])].sort((a, b) => belRoleRank(a.role) - belRoleRank(b.role));
  const partners = club.partners || [];
  const history = club.history || [];

  const heroImageStyle = club.heroImage
    ? ` style="background-image:url('${escapeHtml(club.heroImage)}')"`
    : "";

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(displayName)}</title>
<meta name="description" content="Le ${escapeHtml(displayName)} : événements locaux, Bureau Exécutif Local et partenaires du club.">
<link rel="icon" type="image/png" href="../../assets/favicon-32.png" sizes="32x32">
<link rel="icon" type="image/png" href="../../assets/favicon-16.png" sizes="16x16">
<link rel="icon" type="image/png" href="../../assets/favicon-192.png" sizes="192x192">
<link rel="apple-touch-icon" href="../../assets/apple-touch-icon.png">
<link rel="shortcut icon" href="../../assets/favicon.ico">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Association YOUTH CLUBs">
<meta property="og:title" content="${escapeHtml(displayName)}">
<meta property="og:description" content="Le ${escapeHtml(displayName)} : événements locaux, Bureau Exécutif Local et partenaires du club.">
<meta property="og:image" content="../../assets/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="fr_FR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(displayName)}">
<meta name="twitter:description" content="Le ${escapeHtml(displayName)}.">
<meta name="twitter:image" content="../../assets/og-image.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fjalla+One&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../theme.css">
<link rel="stylesheet" href="../../home.css">
</head>
<body>

<div class="pattern-veil"></div>

<header class="topbar">
  <div class="topbar-inner">
    <div class="brand">
      <img src="${club.logo ? escapeHtml(club.logo) : "../../assets/logo-primary-blue.png"}" alt="${escapeHtml(displayName)}" class="brand-logo">
      <div class="brand-divider"></div>
      <div class="brand-tag">${escapeHtml(displayName)}</div>
    </div>
    <div class="menu" data-menu>
      <button type="button" class="menu-btn" data-menu-btn aria-haspopup="true" aria-expanded="false">
        <span class="menu-btn-label">Ce club</span>
        <span class="menu-btn-icon">
          <svg class="icon-open" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          <svg class="icon-close" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </span>
      </button>
      <nav class="menu-panel" data-menu-panel aria-label="Navigation du club">
      <a href="#evenements">Événements</a>
      <a href="#bel">Bureau Exécutif Local</a>
      <a href="#partenaires-locaux">Partenaires du club</a>
      <a href="/">Site national AYCs</a>
      </nav>
    </div>
  </div>
</header>

<main class="stage">

  <!-- ===================== HERO ===================== -->
  <section class="hero hero-simple"${heroImageStyle}>
    <div class="hero-copy">
      <h1 class="hero-title"><span>${escapeHtml(displayName)}</span></h1>
      <p class="hero-sub">Le club de ${escapeHtml(name)}, membre du réseau national de l'Association YOUTH CLUBs. Retrouve ici les événements du club, son Bureau Exécutif Local et ses partenaires.</p>
      <div class="hero-stats">
        ${club.founded ? `<div class="hero-stat"><b>${escapeHtml(club.founded)}</b><span>Année de fondation</span></div>` : ""}
        ${club.memberCount ? `<div class="hero-stat"><b>${escapeHtml(club.memberCount)}</b><span>Membres actifs</span></div>` : ""}
        ${club.city ? `<div class="hero-stat"><b>${escapeHtml(club.city)}</b><span>Localisation</span></div>` : ""}
      </div>
    </div>
  </section>

  ${club.forms && club.forms.join && club.forms.join.enabled && club.forms.join.fields.length ? `
  <div class="join-banner">
    <div class="join-banner-content">
      <span class="join-banner-dot" aria-hidden="true"></span>
      <p>Le formulaire d'adhésion du club est ouvert.</p>
      <a href="rejoindre/" class="btn btn-primary btn-sm">Rejoindre le club <span aria-hidden="true">→</span></a>
    </div>
  </div>` : ""}

  ${history.length ? `
  <!-- ===================== HISTOIRE DU CLUB ===================== -->
  <section class="section" id="about">
    <div class="section-head">
      <div class="section-head-copy">
        <h2>L'histoire du club</h2>
        <p>${escapeHtml(club.about || "")}</p>
      </div>
    </div>
    <div class="history-timeline">${history.map(renderHistoryItem).join("")}
    </div>
  </section>` : (club.about ? `
  <!-- ===================== À PROPOS DU CLUB ===================== -->
  <section class="section" id="about">
    <div class="section-head">
      <div class="section-head-copy">
        <h2>À propos du club</h2>
        <p>${escapeHtml(club.about)}</p>
      </div>
    </div>
  </section>` : "")}

  <!-- ===================== ÉVÉNEMENTS DU CLUB ===================== -->
  <section class="section" id="evenements">
    <div class="section-head">
      <div class="section-head-copy">
        <h2>Événements du club</h2>
        <p>Les prochaines activités organisées par le ${escapeHtml(displayName)}.</p>
      </div>
    </div>

    ${events.length ? `
    <div class="rail-wrap" data-carousel>
      <div class="rail-viewport" data-rail-viewport tabindex="0" aria-label="Événements du club, défilement horizontal">
        <div class="rail-track" data-rail-track>${events.map(renderEventCard).join("")}
        </div>
      </div>
      <div class="rail-controls">
        <div class="rail-arrows">
          <button type="button" class="rail-arrow" data-rail-prev aria-label="Événement précédent">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          <button type="button" class="rail-arrow" data-rail-next aria-label="Événement suivant">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
          </button>
        </div>
        <div class="rail-progress"><div class="rail-progress-bar" data-rail-progress></div></div>
        <div class="rail-count"><b data-rail-current>1</b>&nbsp;/&nbsp;<span data-rail-total>${events.length}</span></div>
      </div>
    </div>` : `<p class="team-note">Aucun événement publié pour le moment.</p>`}
  </section>

  <!-- ===================== BUREAU EXÉCUTIF LOCAL ===================== -->
  <section class="section" id="bel">
    <div class="section-head">
      <div class="section-head-copy">
        <h2>Le Bureau Exécutif Local</h2>
        <p>L'équipe qui coordonne le ${escapeHtml(displayName)} au quotidien, organisée en miroir du Bureau Exécutif National.</p>
      </div>
    </div>

    ${bel.length ? `
    <div class="rail-wrap" data-carousel>
      <div class="rail-viewport" data-rail-viewport tabindex="0" aria-label="Membres du Bureau Exécutif Local, défilement horizontal">
        <div class="rail-track" data-rail-track>${bel.map(renderTeamCard).join("")}
        </div>
      </div>
      <div class="rail-controls">
        <div class="rail-arrows">
          <button type="button" class="rail-arrow" data-rail-prev aria-label="Membre précédent">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          <button type="button" class="rail-arrow" data-rail-next aria-label="Membre suivant">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
          </button>
        </div>
        <div class="rail-progress"><div class="rail-progress-bar" data-rail-progress></div></div>
        <div class="rail-count"><b data-rail-current>1</b>&nbsp;/&nbsp;<span data-rail-total>${bel.length}</span></div>
      </div>
    </div>` : `<p class="team-note">Le Bureau Exécutif Local n'a pas encore été renseigné.</p>`}
    <p class="team-note">Le Bureau Exécutif Local coordonne les activités du club et rend compte au Bureau Exécutif National.</p>
  </section>

  <!-- ===================== PARTENAIRES LOCAUX ===================== -->
  <section class="section" id="partenaires-locaux">
    <div class="section-head">
      <div class="section-head-copy">
        <h2>Partenaires du club</h2>
        <p>Les acteurs locaux qui soutiennent les activités du ${escapeHtml(displayName)}.</p>
      </div>
    </div>
    ${partners.length ? `<div class="gov-grid">${partners.map(renderPartnerCard).join("")}
    </div>` : `<p class="team-note">Aucun partenaire publié pour le moment.</p>`}
  </section>

</main>

<footer class="page-footer">
  <div class="footer-affiliation">
    <span class="footer-affiliation-label">Association</span>
    <img src="../../assets/logo-secondary-color.png" alt="Association YOUTH CLUBs" class="footer-logo">
  </div>
  <span class="footer-meta">${escapeHtml(displayName)} · Membre du réseau national Association YOUTH CLUBs</span>
</footer>

<script>
(function(){
  "use strict";

  /* ---------- Header menu (button + dropdown panel) ---------- */
  var menuRoot = document.querySelector('[data-menu]');
  if (menuRoot){
    var menuBtn = menuRoot.querySelector('[data-menu-btn]');
    var menuPanel = menuRoot.querySelector('[data-menu-panel]');

    function closeMenu(){
      menuRoot.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
    function openMenu(){
      menuRoot.classList.add('is-open');
      menuBtn.setAttribute('aria-expanded', 'true');
    }
    function toggleMenu(){
      if (menuRoot.classList.contains('is-open')) closeMenu(); else openMenu();
    }

    menuBtn.addEventListener('click', function(e){
      e.stopPropagation();
      toggleMenu();
    });
    document.addEventListener('click', function(e){
      if (!menuRoot.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape') closeMenu();
    });
    menuPanel.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', closeMenu);
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealTargets = document.querySelectorAll('.section-head, .gov-card');
  revealTargets.forEach(function(el){ el.classList.add('reveal-on-scroll'); });
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if (entry.isIntersecting){ entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  document.querySelectorAll('.reveal-on-scroll').forEach(function(el){ io.observe(el); });

  var railWraps = document.querySelectorAll('.rail-wrap');
  var railIo = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if (entry.isIntersecting){ entry.target.classList.add('is-visible'); railIo.unobserve(entry.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  railWraps.forEach(function(el){ railIo.observe(el); });

  /* ---------- Carousels ---------- */
  var carousels = document.querySelectorAll('[data-carousel]');
  carousels.forEach(function(root){
    var viewport = root.querySelector('[data-rail-viewport]');
    var track = root.querySelector('[data-rail-track]');
    var prevBtn = root.querySelector('[data-rail-prev]');
    var nextBtn = root.querySelector('[data-rail-next]');
    var progressBar = root.querySelector('[data-rail-progress]');
    var currentEl = root.querySelector('[data-rail-current]');
    var totalEl = root.querySelector('[data-rail-total]');
    var cards = Array.prototype.slice.call(track.children);
    if (totalEl) totalEl.textContent = cards.length;
    cards.forEach(function(card, i){ card.style.setProperty('--card-i', i); });

    function cardStep(){
      if (!cards.length) return 0;
      var style = window.getComputedStyle(track);
      var gap = parseFloat(style.columnGap || style.gap || 0) || 0;
      return cards[0].getBoundingClientRect().width + gap;
    }
    function activeIndex(){
      var step = cardStep();
      if (!step) return 0;
      return Math.round(viewport.scrollLeft / step);
    }
    function updateUI(){
      var idx = Math.min(cards.length - 1, Math.max(0, activeIndex()));
      var maxScroll = track.scrollWidth - viewport.clientWidth;
      if (currentEl) currentEl.textContent = idx + 1;
      if (progressBar){
        var pct = maxScroll > 0 ? (viewport.scrollLeft / maxScroll) * 100 : 100;
        pct = Math.max(6, Math.min(100, pct));
        progressBar.style.width = pct + '%';
      }
      if (prevBtn) prevBtn.disabled = viewport.scrollLeft <= 2;
      if (nextBtn) nextBtn.disabled = viewport.scrollLeft >= maxScroll - 2;
    }
    function goTo(index){
      var step = cardStep();
      index = Math.min(cards.length - 1, Math.max(0, index));
      viewport.scrollTo({ left: index * step, behavior: 'smooth' });
    }
    if (prevBtn) prevBtn.addEventListener('click', function(){ goTo(activeIndex() - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function(){ goTo(activeIndex() + 1); });

    var scrollTimer = null;
    viewport.addEventListener('scroll', function(){
      if (scrollTimer) window.cancelAnimationFrame(scrollTimer);
      scrollTimer = window.requestAnimationFrame(updateUI);
    }, { passive: true });
    window.addEventListener('resize', updateUI);

    var isDown = false, startX = 0, startScroll = 0, moved = false;
    viewport.addEventListener('mousedown', function(e){
      isDown = true; moved = false;
      viewport.classList.add('is-dragging');
      startX = e.pageX;
      startScroll = viewport.scrollLeft;
    });
    window.addEventListener('mouseup', function(){
      if (!isDown) return;
      isDown = false;
      viewport.classList.remove('is-dragging');
      updateUI();
    });
    window.addEventListener('mousemove', function(e){
      if (!isDown) return;
      var dx = e.pageX - startX;
      if (Math.abs(dx) > 4) moved = true;
      viewport.scrollLeft = startScroll - dx;
    });
    viewport.addEventListener('click', function(e){
      if (moved){ e.preventDefault(); e.stopPropagation(); }
    }, true);
    viewport.addEventListener('keydown', function(e){
      if (e.key === 'ArrowRight'){ e.preventDefault(); goTo(activeIndex() + 1); }
      if (e.key === 'ArrowLeft'){ e.preventDefault(); goTo(activeIndex() - 1); }
    });
    updateUI();
  });
})();
</script>

</body>
</html>
`;
}

function renderFormField(field) {
  const req = field.required ? "required" : "";
  const reqLabel = field.required ? "" : ' <span class="form-field-hint">(optionnel)</span>';
  if (field.type === "checkbox") {
    return `
        <div class="form-field form-field-full form-field-checkbox">
          <input type="checkbox" id="${escapeHtml(field.id)}" name="${escapeHtml(field.id)}" ${req}>
          <label for="${escapeHtml(field.id)}">${escapeHtml(field.label)}${reqLabel}</label>
        </div>`;
  }
  if (field.type === "date") {
    return `
        <div class="form-field">
          <label for="${escapeHtml(field.id)}">${escapeHtml(field.label)}${reqLabel}</label>
          <input type="date" id="${escapeHtml(field.id)}" name="${escapeHtml(field.id)}" ${req}>
        </div>`;
  }
  if (field.type === "drive_link") {
    return `
        <div class="form-field form-field-full">
          <label for="${escapeHtml(field.id)}">${escapeHtml(field.label)}${reqLabel}</label>
          <input type="url" id="${escapeHtml(field.id)}" name="${escapeHtml(field.id)}" placeholder="https://drive.google.com/..." ${req}>
          <p class="form-field-hint">Assure-toi que le lien est accessible ("Toute personne disposant du lien").</p>
        </div>`;
  }
  if (field.type === "checkbox_group" && Array.isArray(field.options)) {
    const inputType = field.multiSelect ? "checkbox" : "radio";
    const options = field.options
      .map((opt, i) => {
        const optId = `${escapeHtml(field.id)}__${i}`;
        return `
          <div class="form-field-option">
            <input type="${inputType}" id="${optId}" name="${escapeHtml(field.id)}${field.multiSelect ? "[]" : ""}" value="${escapeHtml(opt)}">
            <label for="${optId}">${escapeHtml(opt)}</label>
          </div>`;
      })
      .join("");
    return `
        <div class="form-field form-field-full form-field-checkbox-group" data-required="${field.required ? "1" : "0"}" data-name="${escapeHtml(field.id)}">
          <span class="form-field-group-label">${escapeHtml(field.label)}${reqLabel}</span>
          ${options}
        </div>`;
  }
  // short_text (default)
  return `
        <div class="form-field">
          <label for="${escapeHtml(field.id)}">${escapeHtml(field.label)}${reqLabel}</label>
          <input type="text" id="${escapeHtml(field.id)}" name="${escapeHtml(field.id)}" ${req}>
        </div>`;
}

// Renders the public submission page for one form (join or one of the 3
// team forms). apiBaseUrl is the bot's Vercel URL, since submissions post
// there (not to GitHub Pages, which can't run server code).
function renderFormPage(club, formId, form, apiBaseUrl) {
  const displayName = `${club.name} Youth Club`;
  const isOpen = form && form.enabled && form.fields && form.fields.length > 0;
  // One localStorage key per club+form — so blocking a repeat submission
  // on the join form doesn't also block that same visitor from a team
  // form, and vice versa. Cleared if the person clears browser data or
  // uses a different browser/device (cookie/localStorage-level block, as
  // requested — not IP-based, to avoid blocking multiple real students
  // on the same school wifi).
  const storageKey = `ayc_submitted_${club.slug}_${formId}`;

  const body = isOpen
    ? `
    <div class="form-already-submitted" id="alreadySubmittedNote" style="display:none;">
      <p class="form-closed-note">Tu as déjà soumis ce formulaire depuis cet appareil. Si c'est une erreur, contacte le Bureau Exécutif Local.</p>
    </div>
    <form id="applyForm" class="form-grid" novalidate>
      ${form.fields.map(renderFormField).join("")}
      <div class="form-submit-state" id="formState"></div>
      <div class="form-actions">
        <button type="submit" class="btn btn-primary" id="formSubmitBtn">Envoyer <span aria-hidden="true">→</span></button>
        <p class="form-note">Tes réponses sont transmises directement au Bureau Exécutif Local.</p>
      </div>
    </form>
    <script>
      (function(){
        var STORAGE_KEY = ${JSON.stringify(storageKey)};
        var form = document.getElementById('applyForm');
        var alreadyNote = document.getElementById('alreadySubmittedNote');
        var stateEl = document.getElementById('formState');
        var btn = document.getElementById('formSubmitBtn');

        function alreadySubmitted(){
          try { return window.localStorage.getItem(STORAGE_KEY) === '1'; }
          catch (e) { return false; } // localStorage unavailable (private mode etc.) — fail open, don't block
        }
        function markSubmitted(){
          try { window.localStorage.setItem(STORAGE_KEY, '1'); } catch (e) {}
        }

        if (alreadySubmitted()){
          form.style.display = 'none';
          alreadyNote.style.display = 'block';
        }

        form.addEventListener('submit', function(e){
          e.preventDefault();
          if (alreadySubmitted()){
            form.style.display = 'none';
            alreadyNote.style.display = 'block';
            return;
          }
          stateEl.className = 'form-submit-state';
          stateEl.textContent = '';

          // novalidate is set above so required checkbox-group fields (which
          // don't map to a single native input) still block submission —
          // native HTML5 "required" can't express "at least one of these
          // checkboxes", so this checks it manually before posting.
          var missingGroup = null;
          Array.from(form.querySelectorAll('.form-field-checkbox-group[data-required="1"]')).forEach(function(group){
            if (missingGroup) return;
            var anyChecked = Array.from(group.querySelectorAll('input')).some(function(i){ return i.checked; });
            if (!anyChecked) missingGroup = group;
          });
          if (missingGroup) {
            stateEl.className = 'form-submit-state is-error';
            stateEl.textContent = 'Merci de sélectionner au moins une option pour les champs obligatoires.';
            return;
          }

          btn.disabled = true;
          btn.textContent = 'Envoi...';

          var data = {};
          Array.from(form.elements).forEach(function(el){
            if (!el.name) return;
            // Checkbox-group fields are rendered as name="fieldId[]" (multi-select)
            // or name="fieldId" with type=radio (single-select) — both collapse
            // back down to the plain fieldId key the server expects, collecting
            // every checked value into an array so multi-select answers aren't
            // silently overwritten by the last checkbox alone.
            var isGroupCheckbox = el.type === 'checkbox' && /\[\]$/.test(el.name);
            var isGroupRadio = el.type === 'radio';
            if (isGroupCheckbox) {
              var key = el.name.replace(/\[\]$/, '');
              if (!Array.isArray(data[key])) data[key] = [];
              if (el.checked) data[key].push(el.value);
            } else if (isGroupRadio) {
              if (el.checked) data[el.name] = el.value;
              else if (!(el.name in data)) data[el.name] = null;
            } else {
              data[el.name] = el.type === 'checkbox' ? el.checked : el.value;
            }
          });

          fetch(${JSON.stringify(apiBaseUrl)} + '/api/submit-form', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ clubSlug: ${JSON.stringify(club.slug)}, formId: ${JSON.stringify(formId)}, answers: data })
          })
          .then(function(res){ return res.json().then(function(json){ return { ok: res.ok, json: json }; }); })
          .then(function(result){
            if (!result.ok) throw new Error((result.json && result.json.error) || 'Erreur');
            markSubmitted();
            stateEl.className = 'form-submit-state is-success';
            stateEl.textContent = 'Merci ! Ta candidature a bien été envoyée.';
            form.reset();
            btn.textContent = 'Envoyé ✓';
          })
          .catch(function(err){
            stateEl.className = 'form-submit-state is-error';
            stateEl.textContent = "Une erreur est survenue lors de l'envoi. Réessaie dans quelques instants.";
            btn.disabled = false;
            btn.textContent = 'Envoyer →';
          });
        });
      })();
    </script>`
    : `<div class="form-grid"><p class="form-closed-note">Ce formulaire n'est pas ouvert pour le moment. Reviens plus tard ou contacte le club directement.</p></div>`;

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(form ? form.title : "Formulaire")} · ${escapeHtml(displayName)}</title>
<meta name="description" content="${escapeHtml(form ? form.title : "Formulaire")} — ${escapeHtml(displayName)}.">
<link rel="icon" type="image/png" href="../../../assets/favicon-32.png" sizes="32x32">
<link rel="icon" type="image/png" href="../../../assets/favicon-16.png" sizes="16x16">
<link rel="icon" type="image/png" href="../../../assets/favicon-192.png" sizes="192x192">
<link rel="apple-touch-icon" href="../../../assets/apple-touch-icon.png">
<link rel="shortcut icon" href="../../../assets/favicon.ico">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Association YOUTH CLUBs">
<meta property="og:title" content="${escapeHtml(form ? form.title : "Formulaire")} · ${escapeHtml(displayName)}">
<meta property="og:locale" content="fr_FR">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fjalla+One&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../../theme.css">
<link rel="stylesheet" href="../../../home.css">
</head>
<body>

<div class="pattern-veil"></div>

<header class="topbar">
  <div class="topbar-inner">
    <div class="brand">
      <img src="${club.logo ? escapeHtml(club.logo) : "../../../assets/logo-primary-blue.png"}" alt="${escapeHtml(displayName)}" class="brand-logo">
      <div class="brand-divider"></div>
      <div class="brand-tag">${escapeHtml(displayName)}</div>
    </div>
    <div class="menu" data-menu>
      <button type="button" class="menu-btn" data-menu-btn aria-haspopup="true" aria-expanded="false">
        <span class="menu-btn-label">Ce club</span>
        <span class="menu-btn-icon">
          <svg class="icon-open" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          <svg class="icon-close" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </span>
      </button>
      <nav class="menu-panel" data-menu-panel aria-label="Navigation du club">
      <a href="../">Retour au club</a>
      <a href="/">Site national AYCs</a>
      </nav>
    </div>
  </div>
</header>

<main class="stage">
  <section class="section reveal-on-scroll">
    <div class="section-head">
      <div class="section-head-copy">
        <h2>${escapeHtml(form ? form.title : "Formulaire")}</h2>
        <p>${escapeHtml(displayName)}</p>
      </div>
    </div>
    ${body}
  </section>
</main>

<footer class="page-footer">
  <div class="footer-affiliation">
    <span class="footer-affiliation-label">Association</span>
    <img src="../../../assets/logo-secondary-color.png" alt="Association YOUTH CLUBs" class="footer-logo">
  </div>
  <span class="footer-meta">${escapeHtml(displayName)}</span>
</footer>

<script>
(function(){
  "use strict";

  /* ---------- Header menu (button + dropdown panel) ---------- */
  var menuRoot = document.querySelector('[data-menu]');
  if (menuRoot){
    var menuBtn = menuRoot.querySelector('[data-menu-btn]');
    var menuPanel = menuRoot.querySelector('[data-menu-panel]');
    function closeMenu(){ menuRoot.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
    function openMenu(){ menuRoot.classList.add('is-open'); menuBtn.setAttribute('aria-expanded', 'true'); }
    menuBtn.addEventListener('click', function(e){ e.stopPropagation(); menuRoot.classList.contains('is-open') ? closeMenu() : openMenu(); });
    document.addEventListener('click', function(e){ if (!menuRoot.contains(e.target)) closeMenu(); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeMenu(); });
    menuPanel.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', closeMenu); });
  }

  /* ---------- Scroll reveal (fade in on load + on scroll) ---------- */
  var revealTargets = document.querySelectorAll('.reveal-on-scroll');
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if (entry.isIntersecting){ entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  revealTargets.forEach(function(el){ io.observe(el); });
})();
</script>

</body>
</html>
`;
}

function renderSchoolCard(club) {
  return `      <a href="clubs/${escapeHtml(club.slug)}/" class="school-card">
        <div class="school-card-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 8l10 5 10-5-10-5Z"/><path d="M6 10v6c0 1.5 2.7 3 6 3s6-1.5 6-3v-6"/></svg>
        </div>
        <h3>${escapeHtml(club.name)}</h3>
        <p>${escapeHtml(club.city)}</p>
      </a>`;
}

module.exports = { renderClubPage, renderSchoolCard, renderFormPage };
