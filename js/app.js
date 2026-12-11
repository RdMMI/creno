/* =========================================================
   CRÉNO — Logique interactive (iPhone, filtres, simulateur, modale)
   ========================================================= */

const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwlNQPkiw0QMtM8xLH_e8runpanBC_4NchTWYGZB-pnX5EOkd_VyEr-Fi0A_VAmoTBFIw/exec';

let currentPhoneCourse = PHONE_CLASSES[0];
let activeFilter = 'all';
let toastTimeout = null;

// ---------- 0. ANALYTICS (POSTHOG) ----------
// Envoie un événement PostHog si le module analytics est chargé.
function trackEvent(name, properties) {
  if (typeof window.crenoTrack === 'function') {
    window.crenoTrack(name, properties);
  }
}

// Mémorise le minuteur utilisé pour ne pas spammer les événements du simulateur.
let simulatorTrackTimeout = null;

// ---------- 1. MOCKUP IPHONE INTERACTIF ----------
function switchPhoneScreen(screen) {
  ['home', 'detail', 'confirm', 'studio'].forEach(id => {
    const el = document.getElementById('phone-screen-' + id);
    if (el) {
      el.classList.add('hidden');
      el.classList.remove('flex');
    }
  });

  const activeEl = document.getElementById('phone-screen-' + screen);
  if (activeEl) {
    activeEl.classList.remove('hidden');
    if (screen === 'detail' || screen === 'confirm') {
      activeEl.classList.add('flex');
    }
  }

  const tabEleve = document.getElementById('phoneTabEleve');
  const tabStudio = document.getElementById('phoneTabStudio');
  if (screen === 'studio') {
    tabStudio.className = 'py-1.5 rounded-full bg-forest text-limecreno transition-all shadow-sm';
    tabEleve.className = 'py-1.5 rounded-full text-forest/75 hover:text-forest transition-all';
  } else {
    tabEleve.className = 'py-1.5 rounded-full bg-forest text-limecreno transition-all shadow-sm';
    tabStudio.className = 'py-1.5 rounded-full text-forest/75 hover:text-forest transition-all';
  }
}

function openPhoneDetail(idx) {
  currentPhoneCourse = PHONE_CLASSES[idx] || PHONE_CLASSES[0];
  const imgEl = document.getElementById('phone-detail-img');
  imgEl.style.display = 'block';
  imgEl.src = currentPhoneCourse.img;

  document.getElementById('phone-detail-title').textContent = currentPhoneCourse.title;
  document.getElementById('phone-detail-price').textContent = currentPhoneCourse.price;
  document.getElementById('phone-detail-old').textContent = currentPhoneCourse.oldPrice;
  document.getElementById('phone-detail-studio').textContent = currentPhoneCourse.studio;
  document.getElementById('phone-detail-address').textContent = currentPhoneCourse.address;
  document.getElementById('phone-detail-date').textContent = currentPhoneCourse.date;
  document.getElementById('phone-detail-spots').textContent = currentPhoneCourse.spots;
  document.getElementById('phone-detail-btn-price').textContent = currentPhoneCourse.btnPrice;

  switchPhoneScreen('detail');

  // Enregistre l'ouverture d'une fiche cours de la démo.
  trackEvent('demo_course_opened', {
    course_title: currentPhoneCourse.title,
    studio: currentPhoneCourse.studio
  });
}

function triggerPhoneBooking() {
  document.getElementById('phone-confirm-text').innerHTML =
    `${currentPhoneCourse.title} · ${currentPhoneCourse.studio}<br/>Présentez votre pass 5 min avant le cours.`;
  switchPhoneScreen('confirm');
  spawnPhoneConfetti();

  // Enregistre la réservation simulée dans le mockup iPhone.
  trackEvent('demo_booking_completed', {
    course_title: currentPhoneCourse.title,
    studio: currentPhoneCourse.studio,
    price: currentPhoneCourse.price
  });
}

function spawnPhoneConfetti() {
  const layer = document.getElementById('phoneConfettiLayer');
  if (!layer) return;
  layer.innerHTML = '';
  const colors = ['#C8F928', '#FFFFFF', '#E3FC8E', '#4ADE80'];
  for (let i = 0; i < 28; i++) {
    const dot = document.createElement('div');
    dot.className = 'phone-confetti';
    dot.style.left = Math.random() * 100 + '%';
    dot.style.top = (Math.random() * 15 - 10) + '%';
    dot.style.backgroundColor = colors[i % colors.length];
    dot.style.animationDelay = (Math.random() * 0.35) + 's';
    layer.appendChild(dot);
  }
}

// ---------- 2. CRÉNEAUX EN DIRECT & COMPTES À REBOURS ----------
function formatCountdown(totalSec) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m} min ${String(s).padStart(2, '0')} s`;
}

function renderLiveClasses() {
  const grid = document.getElementById('liveClassesGrid');
  if (!grid) return;

  const items = activeFilter === 'all'
    ? LIVE_CLASSES
    : LIVE_CLASSES.filter(c => c.category === activeFilter);

  grid.innerHTML = items.map(c => `
    <article class="group rounded-[28px] overflow-hidden bg-white shadow-card hover:shadow-2xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col border border-forest/10">
      <div class="relative h-48 studio-img-fallback overflow-hidden">
        <img src="${c.img}"
             onerror="this.style.display='none'"
             alt="${c.title} chez ${c.studio}"
             class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <span class="absolute top-3 left-3 bg-white/95 text-forest text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">${c.badge}</span>
        <span class="absolute top-3 right-3 bg-white/95 text-forest text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">${c.rating}</span>
      </div>
      <div class="p-6 flex-1 flex flex-col justify-between text-forest">
        <div>
          <div class="inline-flex items-center gap-1.5 bg-[#F7F8F5] border border-forest/10 text-forest text-[11px] font-bold px-3 py-1 rounded-full mb-3">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
            <span>Commence dans <span class="live-countdown" data-id="${c.id}">${formatCountdown(c.secondsLeft)}</span></span>
          </div>

          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="font-title font-bold text-3xl text-forest leading-tight">${c.title}</h3>
              <p class="text-xs font-semibold text-forest/65 mt-0.5">${c.studio} · ${c.distance}</p>
            </div>
            <div class="text-right shrink-0">
              <span class="block text-xs line-through text-forest/45 font-semibold">${c.oldPrice} €</span>
              <span class="block text-2xl font-extrabold text-forest leading-none">${c.price} €</span>
            </div>
          </div>
        </div>

        <button onclick="openBookingModal(${c.id})"
                class="mt-6 w-full bg-[#0E1F12] hover:bg-[#162D1C] text-white font-bold text-sm py-3.5 rounded-2xl transition-colors">
          Réserver · ${c.spots} ${c.spots > 1 ? 'places restantes' : 'place restante'}
        </button>
      </div>
    </article>
  `).join('');
}

function filterClasses(category, btn) {
  activeFilter = category;
  document.querySelectorAll('.filter-pill').forEach(b => {
    b.className = 'filter-pill px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-white text-forest hover:bg-[#0E1F12] hover:text-white transition-all';
  });
  if (btn) {
    btn.className = 'filter-pill px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-[#0E1F12] text-white shadow-sm transition-all';
  }
  renderLiveClasses();

  // Enregistre le filtre choisi dans le catalogue.
  trackEvent('catalog_filtered', { category: category });
}

function startLiveCountdowns() {
  setInterval(() => {
    LIVE_CLASSES.forEach(c => {
      if (c.secondsLeft > 1) {
        c.secondsLeft -= 1;
      }
    });
    document.querySelectorAll('.live-countdown').forEach(el => {
      const id = Number(el.dataset.id);
      const item = LIVE_CLASSES.find(c => c.id === id);
      if (item) el.textContent = formatCountdown(item.secondsLeft);
    });
  }, 1000);
}

// ---------- 3. SIMULATEUR STUDIO (REVENU MENSUEL UNIQUEMENT) ----------
function updateStudioCalculator() {
  const spots = Number(document.getElementById('sliderSpotsPerClass').value);
  const classesPerWeek = Number(document.getElementById('sliderClassesPerWeek').value);
  const price = Number(document.getElementById('sliderLastMinutePrice').value);

  const monthly = spots * classesPerWeek * price * 4;

  document.getElementById('valSpotsPerClass').textContent = spots;
  document.getElementById('valClassesPerWeek').textContent = classesPerWeek;
  document.getElementById('valLastMinutePrice').textContent = price;

  document.getElementById('outMonthly').innerHTML =
    `+ ${monthly.toLocaleString('fr-FR')} € <span class="text-3xl sm:text-4xl text-white/90">/ mois</span>`;

  // Enregistre l'utilisation du simulateur après une courte pause.
  clearTimeout(simulatorTrackTimeout);
  simulatorTrackTimeout = setTimeout(() => {
    trackEvent('studio_simulator_updated', {
      spots_per_class: spots,
      classes_per_week: classesPerWeek,
      last_minute_price: price,
      monthly_revenue: monthly
    });
  }, 1200);
}

// ---------- 4. FORMULAIRES D'INSCRIPTION (GOOGLE SHEETS) & CONFETTIS ----------
function launchPageConfetti() {
  const colors = ['#C8F928', '#0E1F12', '#FFFFFF', '#4ADE80'];
  for (let i = 0; i < 36; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.left = (15 + Math.random() * 70) + 'vw';
    el.style.top = (15 + Math.random() * 20) + 'vh';
    el.style.backgroundColor = colors[i % colors.length];
    el.style.animationDelay = (Math.random() * 0.35) + 's';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1900);
  }
}

async function sendToGoogleSheet(fields) {
  const payload = new URLSearchParams(fields);

  await fetch(GOOGLE_SCRIPT_URL, {
    method: 'POST',
    mode: 'no-cors',
    body: payload
  });
}

async function handleClientSignup(e) {
  e.preventDefault();
  const emailInput = document.getElementById('clientEmailInput');
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const email = emailInput.value.trim();

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Inscription...';
  }

  try {
    await sendToGoogleSheet({
      profil: 'Élève',
      source: 'Accès prioritaire élèves',
      email: email
    });

    emailInput.value = '';
    document.getElementById('clientEmailSuccess').classList.remove('hidden');
    launchPageConfetti();
    showToast('Inscription élève confirmée ! Vous recevrez les alertes créneaux en avant-première.');

    // Enregistre l'inscription élève sans transmettre l'adresse e-mail.
    trackEvent('student_signup_completed', { source: 'Accès prioritaire élèves' });
  } catch (err) {
    console.error(err);
    showToast('Impossible de contacter le serveur. Vérifiez votre connexion.');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "M'inscrire gratuitement";
    }
  }
}

async function handleStudioSignup(e) {
  e.preventDefault();
  const nameInput = document.getElementById('studioNameInput');
  const emailInput = document.getElementById('studioEmailInput');
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const studioName = nameInput.value.trim();
  const email = emailInput.value.trim();

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Envoi en cours...';
  }

  try {
    await sendToGoogleSheet({
      profil: 'Studio',
      source: 'Partenaire studio',
      nom_studio: studioName,
      email: email
    });

    nameInput.value = '';
    emailInput.value = '';
    if (studioName) {
      document.getElementById('studioSuccessText').textContent =
        `Merci ${studioName} ! Votre demande partenaire est enregistrée, notre équipe vous recontacte très vite.`;
    }
    document.getElementById('studioEmailSuccess').classList.remove('hidden');
    launchPageConfetti();
    showToast('Demande studio enregistrée ! Nous vous recontactons très vite.');

    // Enregistre la demande partenaire sans transmettre l'adresse e-mail.
    trackEvent('studio_signup_completed', { source: 'Partenaire studio' });
  } catch (err) {
    console.error(err);
    showToast('Impossible de contacter le serveur. Vérifiez votre connexion.');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Devenir studio partenaire';
    }
  }
}

// ---------- 5. MODALE RÉSERVATION RAPIDE (GOOGLE SHEETS) ----------
function openBookingModal(classId) {
  const c = LIVE_CLASSES.find(item => item.id === classId);
  if (!c) return;

  const discount = Math.round((1 - c.price / c.oldPrice) * 100);

  // Enregistre l'ouverture de la modale de réservation.
  trackEvent('booking_modal_opened', {
    course_title: c.title,
    studio: c.studio,
    price: c.price,
    discount_percent: discount
  });

  const body = document.getElementById('bookingModalBody');
  body.innerHTML = `
    <span class="inline-block px-3 py-1 rounded-full bg-[#C8F928] text-[#0E1F12] text-[11px] font-extrabold uppercase tracking-wider mb-3">
      Réservation dernière minute · -${discount}%
    </span>
    <h3 class="font-title font-bold text-4xl text-forest leading-none">${c.title}</h3>
    <p class="text-sm font-medium text-forest/70 mt-1 mb-4">${c.studio} · ${c.distance}</p>
    <div class="rounded-2xl bg-[#F7F8F5] p-4 mb-5 flex items-center justify-between border border-forest/10">
      <div>
        <span class="block text-xs font-semibold text-forest/60">Tarif CRÉNO</span>
        <span class="text-2xl font-extrabold text-forest">${c.price},00 €</span>
        <span class="text-xs line-through text-forest/45 ml-1.5 font-semibold">${c.oldPrice} €</span>
      </div>
      <span class="text-xs font-bold bg-white px-3 py-1.5 rounded-full border border-forest/10">⏱️ ${formatCountdown(c.secondsLeft)}</span>
    </div>
    <form onsubmit="confirmQuickBooking(event, '${c.title.replace(/'/g, "\\'")}', '${c.studio.replace(/'/g, "\\'")}', ${c.price})" class="space-y-3">
      <input id="quickBookingEmail" type="email" required placeholder="Votre adresse e-mail pour recevoir votre pass"
             class="w-full min-w-0 box-border rounded-full bg-[#F7F8F5] border border-forest/15 px-5 py-3.5 text-sm focus:outline-none focus:border-forest" />
      <button type="submit" class="w-full bg-[#C8F928] hover:bg-[#B8E81D] text-[#0E1F12] font-extrabold py-3.5 rounded-full shadow-md transition-colors">
        Confirmer ma place · ${c.price},00 €
      </button>
    </form>
  `;

  const modal = document.getElementById('bookingModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeBookingModal() {
  const modal = document.getElementById('bookingModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

async function confirmQuickBooking(e, courseTitle, studioName, price) {
  e.preventDefault();
  const emailInput = document.getElementById('quickBookingEmail');
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const email = emailInput.value.trim();

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Réservation...';
  }

  try {
    await sendToGoogleSheet({
      profil: 'Élève',
      source: 'Réservation rapide',
      cours: courseTitle,
      nom_studio: studioName,
      email: email
    });

    closeBookingModal();
    launchPageConfetti();
    showToast(`Place réservée chez ${studioName} ! Votre pass CRÉNO vous attend.`);

    // Enregistre la réservation confirmée sans transmettre l'adresse e-mail.
    trackEvent('booking_completed', {
      course_title: courseTitle,
      studio: studioName,
      price: price
    });
  } catch (err) {
    console.error(err);
    showToast('Impossible de contacter le serveur. Vérifiez votre connexion.');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = `Confirmer ma place · ${price},00 €`;
    }
  }
}

// ---------- 6. TOAST, MENU MOBILE & SCROLL REVEAL ----------
function showToast(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  toast.classList.remove('translate-y-24', 'opacity-0');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.add('translate-y-24', 'opacity-0');
  }, 4200);
}

function toggleMobileMenu() {
  document.getElementById('mobileMenu').classList.toggle('hidden');
}

function initRevealAnimations() {
  const elements = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    elements.forEach(el => el.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('js-reveal-ready');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  elements.forEach(el => observer.observe(el));

  // Fallback de sécurité
  setTimeout(() => {
    elements.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 120) {
        el.classList.add('is-visible');
      }
    });
  }, 600);
}

// ---------- INITIALISATION ----------
document.addEventListener('DOMContentLoaded', () => {
  renderLiveClasses();
  startLiveCountdowns();
  updateStudioCalculator();
  initRevealAnimations();

  const bookingModal = document.getElementById('bookingModal');
  if (bookingModal) {
    bookingModal.addEventListener('click', (e) => {
      if (e.target.id === 'bookingModal') closeBookingModal();
    });
  }
});