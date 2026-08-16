/* ============================================
   Saket Saurabh — Software Engineer Portfolio Script
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile Menu Toggle
  initMobileNav();

  // 2. Cursor Spotlight
  if (!isReducedMotion && window.innerWidth > 768) {
    initCursorSpotlight();
  }

  // 3. 3D Physics Tilt
  if (!isReducedMotion) {
    init3DTilt();
  }

  // 4. Scroll Reveal
  initScrollReveal();

  // 5. Certification Lightbox Modal
  initCertLightbox();

  // 6. Project Filters System
  initProjectFilters();
});

function initMobileNav() {
  const navContainer = document.querySelector('.navlist');
  if (!navContainer) return;

  if (document.querySelector('.mobile-nav-toggle')) return;

  const toggleBtn = document.createElement('button');
  toggleBtn.className = 'mobile-nav-toggle';
  toggleBtn.setAttribute('aria-label', 'Toggle Navigation');
  toggleBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';

  const navWrapper = navContainer.parentElement;
  if (navWrapper) {
    navWrapper.insertBefore(toggleBtn, navContainer);
  }

  toggleBtn.addEventListener('click', () => {
    const isOpen = navContainer.classList.toggle('mobile-open');
    toggleBtn.innerHTML = isOpen 
      ? '<i class="fa-solid fa-xmark"></i>' 
      : '<i class="fa-solid fa-bars"></i>';
    toggleBtn.setAttribute('aria-expanded', isOpen);
  });

  navContainer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navContainer.classList.remove('mobile-open');
      if (toggleBtn) {
        toggleBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
        toggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  });
}

function initCursorSpotlight() {
  let rafId = null;
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (!rafId) {
      rafId = requestAnimationFrame(() => {
        document.body.style.setProperty('--mouse-x', `${mouseX}px`);
        document.body.style.setProperty('--mouse-y', `${mouseY}px`);
        rafId = null;
      });
    }
  });
}

function init3DTilt() {
  const cards = document.querySelectorAll('[data-tilt]');
  cards.forEach(card => {
    let bounds = card.getBoundingClientRect();
    
    const updateBounds = () => {
      bounds = card.getBoundingClientRect();
    };

    window.addEventListener('resize', updateBounds);
    window.addEventListener('scroll', updateBounds, { passive: true });

    card.addEventListener('mousemove', (e) => {
      const x = e.clientX - bounds.left;
      const y = e.clientY - bounds.top;
      
      const centerX = bounds.width / 2;
      const centerY = bounds.height / 2;
      
      const maxTilt = 6;
      const rotateX = ((centerY - y) / centerY) * maxTilt;
      const rotateY = ((x - centerX) / centerX) * maxTilt;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`;
      card.style.setProperty('--glare-x', `${(x / bounds.width) * 100}%`);
      card.style.setProperty('--glare-y', `${(y / bounds.height) * 100}%`);
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
      card.style.transition = 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)';
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none';
    });
  });
}

function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal, .card, .block, .timeline-item');
  if (!revealElements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -30px 0px'
  });

  revealElements.forEach(el => observer.observe(el));
}

function initCertLightbox() {
  let modal = document.getElementById('cert-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'cert-modal';
    modal.className = 'cert-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Certificate Image Viewer');
    modal.innerHTML = `
      <div class="cert-modal-backdrop"></div>
      <div class="cert-modal-content">
        <button class="cert-modal-close" aria-label="Close modal">&times;</button>
        <div class="cert-modal-image-wrapper">
          <img id="cert-modal-img" src="" alt="Certificate Preview">
        </div>
        <div class="cert-modal-info">
          <h3 id="cert-modal-title"></h3>
          <p id="cert-modal-issuer"></p>
          <div id="cert-modal-action"></div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  const modalImg = document.getElementById('cert-modal-img');
  const modalTitle = document.getElementById('cert-modal-title');
  const modalIssuer = document.getElementById('cert-modal-issuer');
  const modalAction = document.getElementById('cert-modal-action');
  const closeBtn = modal.querySelector('.cert-modal-close');
  const backdrop = modal.querySelector('.cert-modal-backdrop');

  let activeTrigger = null;

  function openModal(imageSrc, titleText, issuerText, verifyUrl) {
    modalImg.src = imageSrc;
    modalImg.alt = titleText || 'Certificate Preview';
    modalTitle.textContent = titleText || 'Certificate';
    modalIssuer.textContent = issuerText || '';

    if (verifyUrl && verifyUrl !== '#' && verifyUrl !== 'undefined') {
      modalAction.innerHTML = `<a href="${verifyUrl}" target="_blank" rel="noopener" class="cert-verify-btn">Verify Credential <i class="fa-solid fa-arrow-up-right-from-square"></i></a>`;
    } else {
      modalAction.innerHTML = '';
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
    if (activeTrigger) {
      activeTrigger.focus();
      activeTrigger = null;
    }
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-cert-img]');
    if (trigger) {
      e.preventDefault();
      activeTrigger = trigger;
      const imgSrc = trigger.getAttribute('data-cert-img');
      const title = trigger.getAttribute('data-cert-title') || trigger.querySelector('h3')?.textContent;
      const issuer = trigger.getAttribute('data-cert-issuer') || trigger.querySelector('.cert-meta')?.textContent;
      const verify = trigger.getAttribute('data-cert-url') || trigger.querySelector('.cert-link')?.getAttribute('href');
      openModal(imgSrc, title, issuer, verify);
    }
  });

  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });
}

function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.project-filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  if (!filterBtns.length || !projectCards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.getAttribute('data-filter');

      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      projectCards.forEach(card => {
        const cardCat = card.getAttribute('data-category') || '';
        // Categories can be comma-separated or matched directly
        if (category === 'all' || cardCat === category || cardCat.includes(category)) {
          card.style.display = '';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 10);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(10px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });
    });
  });
}
