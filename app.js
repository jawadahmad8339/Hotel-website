// Royalton Hotel – Rawalpindi | Interactive Portal Script

const ROOM_DETAILS = {
  'Standard Room': {
    subtitle: 'Double Bed · Up to 2 Guests',
    description:
      'Well-appointed guest room with warm bedside lighting, climate-controlled air conditioning, complimentary breakfast, and reliable free Wi-Fi.',
    highlights: ['Free Wi-Fi', 'Air Conditioning', 'Complimentary Breakfast', '24/7 Front Desk Support'],
  },
  'Deluxe Room': {
    subtitle: 'Queen Bed & Lounge Seating · Up to 2 Guests',
    description:
      'Bright, spacious room featuring a tufted headboard, dedicated seating corner, laundry service on request, and full essential amenities.',
    highlights: ['Free Wi-Fi', 'Air Conditioning', 'Laundry Service', 'Dedicated Lounge Seating'],
  },
  'Twin Bed Room': {
    subtitle: 'Two Single Beds · Up to 2 Guests',
    description:
      'Ideal for colleagues or travel companions, offering two comfortable single beds, on-site free parking, and quiet rest in central Rawalpindi.',
    highlights: ['Free Wi-Fi', 'Free Parking', 'Complimentary Breakfast', 'Two Single Beds'],
  },
  'Family Room': {
    subtitle: 'Multi-Bed Configuration · Up to 4 Guests',
    description:
      'Generous family accommodation designed for group comfort with easy access to Liaquat Bagh and nearby dining along Liaqat Road.',
    highlights: ['Free Wi-Fi', 'Air Conditioning', 'Complimentary Breakfast', 'Spacious Family Layout'],
  },
};

let galleryItems = [];
let currentGalleryIndex = 0;

document.addEventListener('DOMContentLoaded', () => {
  initScrollEffects();
  initScrollReveal();
  initGalleryItems();
  initDefaultDates();
  initModalBackdrops();
});

function initScrollEffects() {
  const header = document.getElementById('site-header');
  const progress = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');
  const navLinks = document.querySelectorAll('header nav a.nav-link');
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  const onScroll = () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

    if (progress) progress.style.width = `${pct}%`;
    if (header) header.classList.toggle('is-scrolled', scrollY > 24);
    if (backToTop) backToTop.classList.toggle('is-visible', scrollY > 420);

    // Highlight active section in nav
    let activeId = 'home';
    for (const section of sections) {
      const top = section.offsetTop - 130;
      if (scrollY >= top) activeId = section.id;
    }
    navLinks.forEach((link) => {
      const hrefId = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('is-active', hrefId === activeId);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  reveals.forEach((el) => observer.observe(el));
}

function initGalleryItems() {
  const cards = document.querySelectorAll('[data-gallery-item]');
  galleryItems = Array.from(cards).map((btn, idx) => {
    btn.dataset.galleryIndex = String(idx);
    const img = btn.querySelector('img');
    const caption = btn.dataset.caption || img?.alt || 'Royalton Hotel';
    return {
      src: img?.getAttribute('src') || '',
      caption,
    };
  });
}

function initDefaultDates() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const fmt = (d) => d.toISOString().split('T')[0];
  const heroIn = document.getElementById('hero-checkin');
  const heroOut = document.getElementById('hero-checkout');
  const modalIn = document.getElementById('modal-checkin');
  const modalOut = document.getElementById('modal-checkout');

  const todayStr = fmt(today);
  const tomorrowStr = fmt(tomorrow);

  [heroIn, modalIn].forEach((input) => {
    if (!input) return;
    input.min = todayStr;
    if (!input.value) input.value = todayStr;
  });

  [heroOut, modalOut].forEach((input) => {
    if (!input) return;
    input.min = tomorrowStr;
    if (!input.value) input.value = tomorrowStr;
  });

  const syncCheckoutMin = (inEl, outEl) => {
    if (!inEl || !outEl) return;
    inEl.addEventListener('change', () => {
      if (!inEl.value) return;
      const d = new Date(inEl.value);
      d.setDate(d.getDate() + 1);
      const nextStr = fmt(d);
      outEl.min = nextStr;
      if (!outEl.value || outEl.value <= inEl.value) {
        outEl.value = nextStr;
      }
    });
  };

  syncCheckoutMin(heroIn, heroOut);
  syncCheckoutMin(modalIn, modalOut);
}

function initModalBackdrops() {
  ['lightbox-modal', 'room-modal', 'booking-modal'].forEach((id) => {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        if (id === 'lightbox-modal') closeLightbox();
        if (id === 'room-modal') closeRoomModal();
        if (id === 'booking-modal') closeBookingModal();
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    const lightbox = document.getElementById('lightbox-modal');
    const isLightboxOpen = lightbox && !lightbox.classList.contains('hidden');

    if (e.key === 'Escape') {
      closeLightbox();
      closeRoomModal();
      closeBookingModal();
    } else if (isLightboxOpen && e.key === 'ArrowRight') {
      stepLightbox(1);
    } else if (isLightboxOpen && e.key === 'ArrowLeft') {
      stepLightbox(-1);
    }
  });
}

function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  const icon = document.getElementById('mobile-menu-icon');
  if (!menu) return;
  const open = menu.classList.toggle('is-open');
  if (icon) icon.textContent = open ? 'close' : 'menu';
}

function closeMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  const icon = document.getElementById('mobile-menu-icon');
  if (!menu) return;
  menu.classList.remove('is-open');
  if (icon) icon.textContent = 'menu';
}

function showModal(modal) {
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  requestAnimationFrame(() => {
    modal.classList.add('is-open');
  });
  document.body.style.overflow = 'hidden';
}

function hideModal(modal) {
  if (!modal || modal.classList.contains('hidden')) return;
  modal.classList.remove('is-open');
  setTimeout(() => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    const anyOpen = ['lightbox-modal', 'room-modal', 'booking-modal'].some((id) => {
      const el = document.getElementById(id);
      return el && !el.classList.contains('hidden');
    });
    if (!anyOpen) document.body.style.overflow = '';
  }, 220);
}

function openLightboxFromCard(btn) {
  const idx = Number(btn.dataset.galleryIndex || 0);
  currentGalleryIndex = idx;
  renderLightboxItem(idx);
  showModal(document.getElementById('lightbox-modal'));
}

function stepLightbox(delta) {
  if (!galleryItems.length) return;
  currentGalleryIndex = (currentGalleryIndex + delta + galleryItems.length) % galleryItems.length;
  renderLightboxItem(currentGalleryIndex);
}

function renderLightboxItem(idx) {
  const item = galleryItems[idx];
  if (!item) return;
  const imgEl = document.getElementById('lightbox-img');
  const captionEl = document.getElementById('lightbox-caption');
  const counterEl = document.getElementById('lightbox-counter');
  if (imgEl) {
    imgEl.src = item.src;
    imgEl.alt = item.caption;
  }
  if (captionEl) captionEl.textContent = item.caption;
  if (counterEl) counterEl.textContent = `${idx + 1} / ${galleryItems.length}`;
}

function closeLightbox() {
  hideModal(document.getElementById('lightbox-modal'));
}

function openRoomModal(roomName) {
  const info = ROOM_DETAILS[roomName] || ROOM_DETAILS['Standard Room'];
  document.getElementById('room-modal-title').textContent = `${roomName} — Details`;
  document.getElementById('room-modal-subtitle').textContent = info.subtitle;
  document.getElementById('room-modal-desc').textContent = info.description;

  const listEl = document.getElementById('room-modal-highlights');
  if (listEl) {
    listEl.innerHTML = info.highlights
      .map(
        (item) =>
          `<span class="inline-flex items-center gap-1.5 rounded bg-secondary-container/70 px-3 py-1 font-label text-label-sm text-on-secondary-container">
            <span class="material-symbols-outlined text-body-sm text-secondary" aria-hidden="true">check_circle</span>
            ${item}
          </span>`
      )
      .join('');
  }

  document.getElementById('room-modal-book').onclick = () => {
    closeRoomModal();
    setTimeout(() => openBookingModal(roomName), 230);
  };

  showModal(document.getElementById('room-modal'));
}

function closeRoomModal() {
  hideModal(document.getElementById('room-modal'));
}

function openBookingModal(roomName) {
  const roomSelect = document.getElementById('modal-room-type');
  if (roomSelect && roomName) roomSelect.value = roomName;
  document.getElementById('booking-confirmation-banner').classList.add('hidden');
  showModal(document.getElementById('booking-modal'));
}

function closeBookingModal() {
  hideModal(document.getElementById('booking-modal'));
}

function handleHeroSearch(e) {
  e.preventDefault();
  const heroIn = document.getElementById('hero-checkin').value;
  const heroOut = document.getElementById('hero-checkout').value;
  const heroGuests = document.getElementById('hero-guests').value;

  document.getElementById('modal-checkin').value = heroIn;
  document.getElementById('modal-checkout').value = heroOut;

  const modalGuests = document.getElementById('modal-guests');
  if (modalGuests) {
    const guestMap = {
      '1': '1 Guest',
      '2': '2 Guests',
      '3': '3 Guests',
      '4': '4 Guests',
      '5+': '4 Guests',
    };
    modalGuests.value = guestMap[heroGuests] || '2 Guests';
  }

  openBookingModal(heroGuests === '3' || heroGuests === '4' || heroGuests === '5+' ? 'Family Room' : 'Deluxe Room');
}

function submitQuickBooking(e) {
  e.preventDefault();
  const ref = 'RH-2026-' + Math.floor(1000 + Math.random() * 9000);
  document.getElementById('booking-ref-code').textContent = ref;
  const banner = document.getElementById('booking-confirmation-banner');
  banner.classList.remove('hidden');
  banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function handleContactSubmit(e) {
  e.preventDefault();
  const status = document.getElementById('contact-status');
  status.classList.remove('hidden');
  e.target.reset();
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
