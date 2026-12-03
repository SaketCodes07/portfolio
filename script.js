/* ============================================
   Saket Saurabh — Software Engineer Portfolio Script
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile Menu Toggle
  initMobileNav();

  // 2. Cursor Glow
  if (!isReducedMotion && window.innerWidth > 768) {
    initCursorGlow();
  }

  // 2b. Cursor Dot + Click Ripples
  if (!isReducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    initCursorDot();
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

  // 7. Live LeetCode Stats Sync
  initLeetCodeStats();

  // 8. Project Report Pop-up Modal
  initProjectReportModal();

});

function initMobileNav() {
  const navContainer = document.querySelector('.navlist');
  if (!navContainer) return;

  if (document.querySelector('.mobile-nav-toggle')) return;

  const toggleBtn = document.createElement('button');
  toggleBtn.className = 'mobile-nav-toggle';
  toggleBtn.setAttribute('aria-label', 'Toggle Navigation');
  toggleBtn.innerHTML = '<span aria-hidden="true">&#9776;</span>';

  const navWrapper = navContainer.parentElement;
  if (navWrapper) {
    navWrapper.insertBefore(toggleBtn, navContainer);
  }

  toggleBtn.addEventListener('click', () => {
    const isOpen = navContainer.classList.toggle('mobile-open');
    toggleBtn.innerHTML = isOpen
      ? '<span aria-hidden="true">&#10005;</span>'
      : '<span aria-hidden="true">&#9776;</span>';
    toggleBtn.setAttribute('aria-expanded', isOpen);
  });

  navContainer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navContainer.classList.remove('mobile-open');
      if (toggleBtn) {
        toggleBtn.innerHTML = '<span aria-hidden="true">&#9776;</span>';
        toggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  });
}

function initCursorGlow() {
  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.appendChild(glow);

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let currentX = mouseX;
  let currentY = mouseY;
  let visible = false;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!visible) {
      visible = true;
      glow.classList.add('visible');
    }
  });

  document.addEventListener('mouseleave', () => {
    visible = false;
    glow.classList.remove('visible');
  });

  function animate() {
    currentX += (mouseX - currentX) * 0.12;
    currentY += (mouseY - currentY) * 0.12;
    glow.style.left = currentX + 'px';
    glow.style.top = currentY + 'px';
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

function initCursorDot() {
  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let currentX = mouseX;
  let currentY = mouseY;
  let visible = false;
  let rafId = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!visible) {
      visible = true;
      dot.classList.add('visible');
    }
    if (!rafId) rafId = requestAnimationFrame(animate);
  }, { passive: true });

  document.documentElement.addEventListener('mouseleave', () => {
    visible = false;
    dot.classList.remove('visible');
  });

  function animate() {
    currentX += (mouseX - currentX) * 0.18;
    currentY += (mouseY - currentY) * 0.18;
    dot.style.left = currentX + 'px';
    dot.style.top = currentY + 'px';
    if (Math.abs(mouseX - currentX) > 0.1 || Math.abs(mouseY - currentY) > 0.1 || visible) {
      rafId = requestAnimationFrame(animate);
    } else {
      rafId = 0;
    }
  }

  document.addEventListener('click', (e) => {
    const ripple = document.createElement('div');
    ripple.className = 'click-ripple';
    ripple.style.left = e.clientX + 'px';
    ripple.style.top = e.clientY + 'px';
    document.body.appendChild(ripple);
    ripple.addEventListener('animationend', () => {
      ripple.remove();
    });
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

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    revealElements.forEach(el => el.classList.add('visible'));
    return;
  }

  revealElements.forEach(el => {
    if (el.classList.contains('reveal') && el.getBoundingClientRect().top > window.innerHeight * 0.92) {
      el.classList.add('reveal-ready');
    }
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -8% 0px'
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

function initLeetCodeStats() {
  const totalEls = document.querySelectorAll('[data-leetcode-total]');
  const totalTextEls = document.querySelectorAll('[data-leetcode-total-text]');
  const easyEls = document.querySelectorAll('[data-leetcode-easy]');
  const mediumEls = document.querySelectorAll('[data-leetcode-medium]');
  const hardEls = document.querySelectorAll('[data-leetcode-hard]');
  const aboutTagEls = document.querySelectorAll('[data-leetcode-about-tag]');

  if (!totalEls.length && !totalTextEls.length && !easyEls.length && !aboutTagEls.length) return;

  const updateUI = (stats) => {
    if (!stats || typeof stats.total !== 'number' || stats.total <= 0) return;

    totalEls.forEach(el => { el.textContent = `${stats.total}+`; });
    totalTextEls.forEach(el => { el.textContent = `${stats.total}+ problems`; });
    easyEls.forEach(el => { el.textContent = `${stats.easy} Easy`; });
    mediumEls.forEach(el => { el.textContent = `${stats.medium} Medium`; });
    hardEls.forEach(el => { el.textContent = `${stats.hard} Hard`; });
    aboutTagEls.forEach(el => { el.textContent = `DSA in C++ (${stats.total}+ Solved)`; });
  };

  // 1. Instant update from localStorage cache if available
  try {
    const cached = localStorage.getItem('leetcode_stats_cache');
    if (cached) {
      const parsed = JSON.parse(cached);
      updateUI(parsed.stats);
    }
  } catch (e) {}

  // 2. Fetch fresh live stats from API endpoints
  const endpoints = [
    'https://alfa-leetcode-api.onrender.com/userProfile/CYfuDA9UeS',
    'https://leetcode-stats-api.herokuapp.com/CYfuDA9UeS'
  ];

  async function fetchStats() {
    for (const url of endpoints) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000);
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!res.ok) continue;
        const data = await res.json();

        let stats = null;
        if (data.totalSolved !== undefined) {
          stats = {
            total: Number(data.totalSolved),
            easy: Number(data.easySolved ?? 0),
            medium: Number(data.mediumSolved ?? 0),
            hard: Number(data.hardSolved ?? 0)
          };
        } else if (data.total !== undefined) {
          stats = {
            total: Number(data.total),
            easy: Number(data.easy ?? 0),
            medium: Number(data.medium ?? 0),
            hard: Number(data.hard ?? 0)
          };
        }

        if (stats && stats.total > 0) {
          updateUI(stats);
          try {
            localStorage.setItem('leetcode_stats_cache', JSON.stringify({ stats, updated: Date.now() }));
          } catch (e) {}
          break;
        }
      } catch (err) {
        // Try next fallback endpoint
      }
    }
  }

  fetchStats();
}

function initProjectReportModal() {
  let modal = document.getElementById('project-report-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'project-report-modal';
    modal.className = 'project-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Project Engineering Report');
    modal.innerHTML = `
      <div class="project-modal-backdrop"></div>
      <div class="project-modal-content">
        <button class="project-modal-close" aria-label="Close modal">&times;</button>
        <div id="project-report-body"></div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  const modalBody = document.getElementById('project-report-body');
  const closeBtn = modal.querySelector('.project-modal-close');
  const backdrop = modal.querySelector('.project-modal-backdrop');
  let activeTrigger = null;

  const PROJECT_REPORTS = {
    'california-housing': {
      title: 'California Housing ML & FastAPI Studio',
      badge: 'Latest · Full-Stack ML',
      meta: 'August 2026 · Python, FastAPI, Scikit-Learn, Joblib, Pydantic, Render, GitHub Pages',
      overview: 'Full-stack machine learning deployment project demonstrating how a trained model can be converted into a production-style prediction service. It uses the California Housing dataset to train a Random Forest regressor, exposing HTTP REST endpoints via FastAPI and serving an interactive web dashboard on GitHub Pages.',
      workflow: [
        { step: 'Dataset & Training', detail: 'Trained Random Forest Regressor (~100 decision trees, R² ≈ 0.805) on 20,640 California census records.' },
        { step: 'Model Persistence', detail: 'Serialized model artifacts and feature columns to .joblib files for O(1) server startup loading.' },
        { step: 'FastAPI REST Service', detail: 'Serves /predict (single record) and /predict-file (batch CSV), plus /health and teaching endpoints for path parameters, query parameters and request-body validation.' },
        { step: 'Validation & CSV Stream', detail: 'Pydantic schemas validate inputs (range checks on latitude/longitude, positive features). StreamingResponse returns the batch CSV with a prediction for every valid row.' },
        { step: 'Deployment', detail: 'Static dashboard hosted on GitHub Pages; FastAPI backend hosted on Render.' }
      ],
      highlights: [
        'Auto-generated OpenAPI / Swagger UI (/docs) and ReDoc documentation',
        'Supports single-record JSON inference and multi-row batch CSV predictions',
        'Input validation plus checks for file extension, missing columns and empty uploads',
        'Automated endpoint test script (test_endpoints.py); frontend and backend fully decoupled with CORS'
      ],
      links: [
        { label: 'Live Studio', url: 'https://saket-saurabh-07.github.io/FastAPI-Project_MLmodel-deployement/', icon: 'fa-arrow-up-right-from-square' },
        { label: 'GitHub Repo', url: 'https://github.com/SAKET-SAURABH-07/FastAPI-Project_MLmodel-deployement', icon: 'fa-arrow-up-right-from-square' }
      ]
    },
    'geetlit': {
      title: 'Geetlit — LeetCode to GitHub Sync Tool',
      badge: 'Latest · Dev Tool',
      meta: 'July 2026 · HTML, CSS, JavaScript (ES6+), GitHub API, Local Storage',
      overview: 'Geetlit is a browser-based developer productivity tool that automates LeetCode progress tracking. It eliminates manual record keeping by capturing solved problem metadata and synchronizing formatted Markdown logs directly to a target GitHub repository.',
      workflow: [
        { step: 'Problem Entry', detail: 'You enter the problem number and an optional title; Geetlit records the exact date and time of completion.' },
        { step: 'Markdown Log Gen', detail: 'Generates a formatted Markdown log file for each solved problem.' },
        { step: 'GitHub API Sync', detail: 'Commits the log to your chosen user/org, repository, branch and folder through the GitHub REST API using fine-grained personal access tokens.' },
        { step: 'Local Storage State', detail: 'Keeps configuration and sync state in browser Local Storage; failed syncs stay pending so they can be retried.' }
      ],
      highlights: [
        'No custom backend: the browser talks directly to the GitHub REST API',
        'Bulk import for existing history, as a single commit or one file per problem',
        'Live URL preview, Synced / Pending / Error status indicators and toast notifications',
        'Data stays in the browser, so clearing site data deletes unsynced logs (documented caution)'
      ],
      links: [
        { label: 'GitHub Repo', url: 'https://github.com/SAKET-SAURABH-07/Geetlit', icon: 'fa-arrow-up-right-from-square' }
      ]
    },
    'tactivision': {
      title: 'TactiVision-AI — Tactical Video Analytics',
      badge: 'Latest · AI / Computer Vision',
      meta: 'July 2026 · Python, YOLOv8, OpenCV, Computer Vision, Object Tracking',
      overview: 'TactiVision-AI (also called OpenShape AI) is a football player detection, tracking and team-classification pipeline built on YOLOv8 and ByteTrack, structured as a clean, modular object-oriented codebase.',
      workflow: [
        { step: 'FootballDetector', detail: 'Runs YOLOv8 tracking inference (ByteTrack) on every frame; the model is loaded once and reused.' },
        { step: 'TeamClassifier', detail: 'Extracts each player\'s dominant jersey colour (grass-filtered), caches it by track ID and clusters colours into stable Team A / Team B labels.' },
        { step: 'TacticalAnalyzer', detail: 'Architectural hook for future tactical analysis such as formations and connection graphs; currently a pass-through.' },
        { step: 'Visualizer', detail: 'Draws team-coloured bounding boxes, track IDs and team labels onto each frame.' }
      ],
      highlights: [
        'PlayerTracker orchestrates all four stages and owns video I/O; main.py is a thin entry point',
        'Single config.py as the source of truth for model, confidence, paths and team colours',
        'Re-clusters team colours only when a new track ID appears, keeping labels stable',
        'Built through a structured, approval-driven refactor for maintainability'
      ],
      links: [
        { label: 'GitHub Repo', url: 'https://github.com/SAKET-SAURABH-07/TactiVision-AI', icon: 'fa-arrow-up-right-from-square' }
      ]
    },
    'resume-rag': {
      title: 'Resume Assistant RAG Chatbot',
      badge: 'Latest · RAG / LLM / AI',
      meta: '2026 · Python, LangChain, HuggingFace, ChromaDB, Vector Embeddings',
      overview: 'Resume Assistant RAG is a retrieval-augmented generation application that enables recruiters and hiring managers to interactively query candidate background, technical skills, project architectures, and work experience conversationally.',
      workflow: [
        { step: 'Document Ingestion', detail: 'Parses candidate resume PDFs and splits content into semantic text chunks.' },
        { step: 'Vector Embedding', detail: 'Generates dense vector embeddings using HuggingFace sentence transformer models.' },
        { step: 'ChromaDB Indexing', detail: 'Stores and indexes embeddings in Chroma Vector DB for similarity retrieval.' },
        { step: 'LangChain Retrieval', detail: 'Retrieves top-k context chunks based on user queries and injects into LLM prompt.' },
        { step: 'Conversational UI', detail: 'Delivers grounded answers via terminal CLI and web application interfaces.' }
      ],
      highlights: [
        'Contextual RAG pipeline preventing LLM hallucinations by grounding answers in real document context',
        'Chroma Vector DB for fast semantic similarity search',
        'Dual interface: Interactive terminal CLI + Web UI'
      ],
      links: [
        { label: 'GitHub Repo', url: 'https://github.com/SAKET-SAURABH-07/ChatBot-RaG-Project', icon: 'fa-arrow-up-right-from-square' }
      ]
    },
    'signboard-rec': {
      title: 'Signboard Recognition System',
      badge: 'Industrial LOR · Computer Vision',
      meta: 'July 2025 – September 2025 · Python, YOLOv8x, OpenCV',
      overview: 'Industrial-training team project (with Simran and Payoli) building a real-time traffic signboard detector with YOLOv8x and OpenCV. My role: Machine Learning Model Trainer & Data Analyst, covering EDA, annotation checks, training, tuning, evaluation and model handover to the Streamlit app.',
      workflow: [
        { step: 'EDA & Validation', detail: 'Analysed class distribution, checked for imbalance and validated annotations on a 2,390-image multi-condition road-sign dataset.' },
        { step: 'YOLOv8x Training', detail: 'Configured, trained and hyperparameter-tuned YOLOv8x; compared multiple experiments to pick the best model.' },
        { step: 'Evaluation', detail: 'Measured precision, recall, F1 and mAP, then handed the final model over for integration into the Streamlit application.' }
      ],
      highlights: [
        'mAP@0.5 of 95.2%, precision 93.8%, recall 91.5%',
        'Official Letter of Recommendation from GTBIT (Oct 2025)',
        'Co-authored research paper: Road Signs Detection Using Deep Learning-Based Object Detection Techniques'
      ],
      links: [
        { label: 'GitHub Repo', url: 'https://github.com/SAKET-SAURABH-07/Road_Signs_Detection_HE3', icon: 'fa-arrow-up-right-from-square' }
      ]
    },
    'cgpa-predictor': {
      title: 'SGPA / CGPA Predictor App',
      badge: 'ML Web App',
      meta: 'June 2025 – July 2025 · Python, Scikit-Learn, Streamlit, Pandas',
      overview: 'Machine learning web application designed to predict student academic performance. Benchmarked 5 regression algorithms on 900+ student records to identify the optimal predictive model.',
      workflow: [
        { step: 'Data Collection', detail: 'Analyzed 900+ anonymized student academic performance records.' },
        { step: 'Model Benchmarking', detail: 'Evaluated 5 regression models: Linear Regression, Ridge, Lasso, Random Forest and SVR.' },
        { step: 'Evaluation & Selection', detail: 'Chose the best model by R² score and MSE; saved the final model and scaler with Joblib.' },
        { step: 'Streamlit Deployment', detail: 'Deployed an interactive Streamlit app with sliders for inputs, instant prediction and a graph comparing the result with other students.' }
      ],
      highlights: [
        'Benchmarked 5 regression models before deployment',
        'Model and scaler persisted with Joblib for deployment',
        'Live web app with slider inputs and a dynamic comparison graph'
      ],
      links: [
        { label: 'Live Streamlit App', url: 'https://cgpa-predictor-made-by-saketsaurabh.streamlit.app/', icon: 'fa-arrow-up-right-from-square' }
      ]
    },
    'face-recognition': {
      title: 'Face Recognition Attendance System',
      badge: 'Computer Vision',
      meta: '2024 · Python, OpenCV, face_recognition, SQLite',
      overview: 'Touchless, automated attendance system using real-time webcam video feeds to detect registered faces and log attendance records with exact timestamps.',
      workflow: [
        { step: 'Webcam Stream', detail: 'Captures continuous live video feed via OpenCV.' },
        { step: 'Face Encoding', detail: 'Generates 128-dimensional facial landmark embeddings using dlib.' },
        { step: 'Euclidean Match', detail: 'Matches live embeddings against stored student profiles.' },
        { step: 'Attendance Log', detail: 'Logs timestamped entry into CSV and SQLite database.' }
      ],
      highlights: [
        'Real-time webcam identification with instant visual feedback',
        'Prevents duplicate attendance logging within configurable cooldown windows',
        'Exports timestamped attendance logs to CSV and SQLite'
      ],
      links: [
        { label: 'GitHub Repo', url: 'https://github.com/SAKET-SAURABH-07/FACE_RECOGNITION_SYSTEM', icon: 'fa-arrow-up-right-from-square' }
      ]
    },
    'hand-gesture': {
      title: 'Hand Gesture Login System',
      badge: 'System App / Vision Security',
      meta: 'Python, OpenCV, MediaPipe, SQLite, PyInstaller',
      overview: 'Biometric security application allowing users to authenticate into system accounts using predefined hand gestures captured via standard webcams.',
      workflow: [
        { step: 'Hand Tracking', detail: 'Tracks 21 3D hand coordinates in real-time using MediaPipe Hands framework.' },
        { step: 'Gesture Code Matching', detail: 'Converts landmark coordinate angles into dynamic authentication passwords.' },
        { step: 'SQLite Database', detail: 'Validates gesture keycodes against stored encrypted user credentials.' },
        { step: 'EXE Distribution', detail: 'Packaged into a standalone Windows executable (.exe) via PyInstaller.' }
      ],
      highlights: [
        'Experimental biometric security using computer vision gesture passwords',
        'MediaPipe 21-point hand landmark tracking',
        'Packaged into standalone Windows desktop executable'
      ],
      links: [
        { label: 'Download EXE', url: 'https://drive.google.com/file/d/1-qCGlEI02FRFd8XFB86Nb-iHqriInMtF/view?usp=sharing', icon: 'fa-download' }
      ]
    },
    'pdf-extractor': {
      title: 'PDF to Text & OCR Extractor',
      badge: 'Web Utility / OCR',
      meta: 'HTML5, CSS3, JavaScript (ES6+), Tesseract.js, PDF.js',
      overview: 'In-browser document processing tool for extracting text from native PDFs and performing Optical Character Recognition (OCR) on scanned image PDFs without backend servers.',
      workflow: [
        { step: 'Drag & Drop Upload', detail: 'Receives user PDF documents via drag-and-drop file interface.' },
        { step: 'PDF.js Parsing', detail: 'Renders PDF document pages into client-side canvas elements.' },
        { step: 'Tesseract.js OCR', detail: 'Runs WebAssembly Tesseract.js OCR workers to extract text from images.' },
        { step: 'Privacy-First Export', detail: 'All parsing occurs locally in browser memory without sending data to servers.' }
      ],
      highlights: [
        'Client-side WebAssembly OCR powered by Tesseract.js',
        '100% privacy-preserving — zero server uploads required',
        'Drag-and-drop interface with copy & download TXT options'
      ],
      links: [
        { label: 'Live Demo', url: 'https://saket-saurabh-07.github.io/pdf-extractor-saket/', icon: 'fa-arrow-up-right-from-square' }
      ]
    },
    'text-to-speech': {
      title: 'Text-to-Speech Accessibility App',
      badge: 'Mobile App',
      meta: 'Kotlin, Android Studio, Android TextToSpeech API',
      overview: 'Native Android application built to assist users with speech or visual impairments by synthesizing typed text into natural spoken audio.',
      workflow: [
        { step: 'Text Input', detail: 'User enters text into clean Android UI interface.' },
        { step: 'Native Engine', detail: 'Passes string payload to Android TextToSpeech framework engine.' },
        { step: 'Speech Output', detail: 'Controls pitch, speed, and language to synthesize real-time voice output.' }
      ],
      highlights: [
        'Native Kotlin Android application built in Android Studio',
        'Customizable pitch, speech rate, and language controls',
        'Accessibility-focused UI design'
      ],
      links: [
        { label: 'Download APK', url: 'https://www.dropbox.com/scl/fi/dj7hgouyiwnpwlt4uytoz/texttospeech.apk?rlkey=obk1rwci66y99ydey8egxhovl&st=l0ah8li1&dl=0', icon: 'fa-download' }
      ]
    },
    'aster-row': {
      title: 'Aster & Row — AI Customer Support Agent',
      badge: 'GenAI · Backend · Evaluation',
      meta: '2026 · Python 3.12, FastAPI, BM25 retrieval, PyYAML, pytest',
      overview: 'An evaluated, grounded and privacy-safe AI support agent for a fictional ecommerce brand. It copes with conflicting and superseded policy documents, prompt injections hidden in documents, private order fields and multi-turn context.',
      workflow: [
        { step: 'Knowledge Base Ingestion', detail: 'Parses YAML frontmatter (status, effective date, authority, supersedes) and chunks Markdown by heading hierarchy.' },
        { step: 'Metadata-Aware Retrieval', detail: 'BM25 index with heading boosts that favours active official policies and penalises superseded ones; flags source conflicts and abstains when unsupported.' },
        { step: 'Safe Order Lookup', detail: 'A deterministic order tool strips PII and internal fields before anything reaches the model.' },
        { step: 'Guardrails & Tracing', detail: 'Safety guard against prompt injection, session memory, JSON tracing, and a pluggable LLM backend (OpenAI, Gemini or Anthropic).' }
      ],
      highlights: [
        '22-case evaluation suite: baseline 11/22 (50%) improved to 22/22',
        '23 unit and integration tests passing',
        'Bug Diary documenting 4 root-caused defects, each with a fix and regression test',
        'REST API (POST /api/chat, GET /api/orders/{id}) plus CLI and demo script'
      ],
      links: []
    },
    'resumatch': {
      title: 'ResuMatch — AI Resume ↔ Job Description Matcher',
      badge: 'GenAI · Automation',
      meta: '2026 · n8n, Docker, Groq (gpt-oss-120b), Cloudflare Tunnel, MCP',
      overview: 'A 15-node n8n workflow that scores one resume against many job-description PDFs using grounded, anti-hallucination prompting and a schema-enforced structured output.',
      workflow: [
        { step: 'Ingestion & Extraction', detail: 'A form accepts one resume and N job-description PDFs; text is extracted in memory.' },
        { step: 'Validation Guardrails', detail: 'Inputs are validated, and each JD is processed in isolation so one bad PDF does not fail the batch.' },
        { step: 'Structured LLM Chain', detail: 'Groq-hosted model returns schema-enforced JSON; prompt rules score only explicit requirements and never invent experience.' },
        { step: 'Report', detail: 'Produces a Markdown comparison report with matched skills, gaps and evidence citations.' }
      ],
      highlights: [
        'Benchmark run: 84/100 match, 14 matched skills, 5 gaps and 6 evidence citations in about 2.1 s',
        'Runs in Docker, exposed over HTTPS with a Cloudflare Tunnel (no port forwarding)',
        'Interactive Excalidraw architecture diagram included in the repo'
      ],
      links: [
        { label: 'GitHub Repo', url: 'https://github.com/SAKET-SAURABH-07/n8n-ResuMatch-Project-', icon: 'fa-arrow-up-right-from-square' }
      ]
    },
    'fake-job': {
      title: 'Fake Job Posting Detection',
      badge: 'NLP · Machine Learning',
      meta: '2026 · Python, scikit-learn, XGBoost, NLTK, TF-IDF, JavaScript, Chart.js',
      overview: 'End-to-end NLP pipeline that classifies job postings as real or fraudulent. It was my 3Skill internship capstone, with a model that runs entirely in the browser.',
      workflow: [
        { step: 'Data & Preprocessing', detail: 'EMSCAD dataset of 17,880 postings (95.2% genuine, 4.8% fraudulent); tokenisation, lemmatisation and stop-word removal.' },
        { step: 'Features & Models', detail: '5,000 TF-IDF features; seven algorithms benchmarked with GridSearchCV tuning.' },
        { step: 'Evaluation', detail: 'Accuracy, precision, recall, F1 and ROC-AUC. Best model: Linear SVM with F1 0.836, 98.6% accuracy and ROC-AUC 0.987.' },
        { step: 'Browser Deployment', detail: 'A Logistic Regression model, chosen deliberately because its weights export to JSON, gives instant predictions on GitHub Pages with no server.' }
      ],
      highlights: [
        'Honest deployment trade-off: the browser model favours recall (87.3%) over precision',
        'Interactive dashboard with model comparison and EDA charts',
        'Fully static deployment on GitHub Pages'
      ],
      links: []
    },
    'cpu-lab': {
      title: 'CPU Inference Lab — LLM Benchmarking',
      badge: 'LLM Systems · Benchmarking',
      meta: 'Oct 2026 · Python, llama.cpp, Qwen2.5-0.5B (Q4_K_M)',
      overview: 'A reproducible lab asking what actually limits LLM speed on a plain desktop CPU. Every hypothesis is committed before each run, and results ship with raw data and environment snapshots.',
      workflow: [
        { step: 'Predict First', detail: 'Predictions are written to docs/predictions.md before any benchmark and never edited afterwards.' },
        { step: 'Reproducible Runs', detail: 'Pinned llama.cpp build, SHA-256 hashes for artifacts, and a JSON snapshot of the hardware and software environment.' },
        { step: 'Honest Statistics', detail: 'Mean, sample standard deviation and CV are recomputed from raw per-repetition samples and cross-checked against llama-bench.' }
      ],
      highlights: [
        'Baseline on an i5-12400F: about 344.5 tok/s prefill and 45.4 tok/s decode',
        'One prediction missed (decode came out faster than the memory-bandwidth ceiling) and is documented as an open question',
        'Analysis code covered by unit tests using hand-verifiable values'
      ],
      links: [
        { label: 'GitHub Repo', url: 'https://github.com/SAKET-SAURABH-07/cpu-inference-ollama_lab', icon: 'fa-arrow-up-right-from-square' }
      ]
    },
    'flyrank-search': {
      title: 'Search Intelligence — FlyRank AI Internship',
      badge: 'Internship · Applied ML',
      meta: 'Jul – Sep 2026 · Python, Pandas, NumPy, scikit-learn',
      overview: 'Internship project on anonymised search data: predicting search-trend direction and flagging potential search decay, then turning the results into ranked, data-driven recommendations.',
      workflow: [
        { step: 'Data Preparation', detail: 'Preprocessing and feature engineering on the search dataset.' },
        { step: 'Modelling', detail: 'Supervised models validated with time-aware splits to avoid leakage.' },
        { step: 'Evaluation & Recommendations', detail: 'Performance evaluation, then ranked recommendations.' },
        { step: 'Documentation', detail: 'Methodology, results, limitations and reproducibility written up as a public research artifact.' }
      ],
      highlights: [
        'Time-aware validation instead of random splits',
        'Completion certificate: AI Fluency + Machine Learning (Sep 2026)'
      ],
      links: []
    },
    'portfolio-website': {
      title: 'Software Engineer & Full-Stack Portfolio',
      badge: 'Web Engineering',
      meta: 'HTML5, CSS3, JavaScript (ES6+), Python FastAPI, SQLite, GitHub Pages',
      overview: 'Central showcase portfolio with a dark glassmorphic UI, 3D tilt interactions, project and certificate lightboxes, project filters, live LeetCode stats and a working contact form.',
      workflow: [
        { step: 'Glassmorphic Frontend', detail: 'Semantic HTML5, CSS variables, tilt animations and scroll reveal, responsive down to phone width.' },
        { step: 'Live LeetCode Sync', detail: 'Client-side script that fetches LeetCode statistics and caches them in Local Storage.' },
        { step: 'Contact Form', detail: 'Form submissions are delivered through Formspree. The repo also includes an optional FastAPI + SQLite contact backend.' }
      ],
      highlights: [
        'Responsive dark-theme architecture with custom CSS variables',
        'Accessible modals (Escape to close, focus return) and a mobile navigation menu',
        'Optional FastAPI contact backend with SQLite storage and SMTP notifications'
      ],
      links: [
        { label: 'Live Site', url: 'https://saketcodes07.github.io', icon: 'fa-arrow-up-right-from-square' },
        { label: 'GitHub Repo', url: 'https://github.com/SaketCodes07/portfolio', icon: 'fa-arrow-up-right-from-square' }
      ]
    }
  };

  function openProjectReport(projectId) {
    const data = PROJECT_REPORTS[projectId];
    if (!data) return;

    let workflowHTML = '';
    if (data.workflow && data.workflow.length) {
      workflowHTML = `
        <div class="project-report-section">
          <h4><i class="fa-solid fa-gears" style="color:var(--accent-cyan);"></i> Engineering Pipeline &amp; Workflow</h4>
          <div class="project-report-flow">
            ${data.workflow.map(w => `
              <div class="project-report-flow-item">
                <span class="project-report-flow-step">▶ ${w.step}:</span>
                <span>${w.detail}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    let highlightsHTML = '';
    if (data.highlights && data.highlights.length) {
      highlightsHTML = `
        <div class="project-report-section">
          <h4><i class="fa-solid fa-bullseye" style="color:var(--accent-blue);"></i> Key Technical Achievements</h4>
          <div class="project-report-highlights">
            <ul>
              ${data.highlights.map(h => `<li><i class="fa-solid fa-check"></i> ${h}</li>`).join('')}
            </ul>
          </div>
        </div>
      `;
    }

    let linksHTML = '';
    if (data.links && data.links.length) {
      linksHTML = `
        <div class="project-report-section" style="margin-bottom: 0;">
          <h4><i class="fa-solid fa-link" style="color:var(--accent-violet);"></i> Project Resources &amp; Links</h4>
          <div style="display: flex; gap: 1rem; flex-wrap: wrap; margin-top: 0.75rem;">
            ${data.links.map(l => `
              <a href="${l.url}" target="_blank" rel="noopener" class="cert-verify-btn">
                ${l.label} <i class="fa-solid ${l.icon}"></i>
              </a>
            `).join('')}
          </div>
        </div>
      `;
    }

    modalBody.innerHTML = `
      <div class="project-report-header">
        <div class="project-report-badge-row">
          <span class="project-tag">${data.badge}</span>
        </div>
        <h2 class="project-report-title">${data.title}</h2>
        <p class="project-report-meta">${data.meta}</p>
      </div>

      <div class="project-report-section">
        <h4><i class="fa-solid fa-circle-info" style="color:var(--accent-blue);"></i> Project Overview</h4>
        <p>${data.overview}</p>
      </div>

      ${workflowHTML}
      ${highlightsHTML}
      ${linksHTML}
    `;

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
    const trigger = e.target.closest('[data-project-id]');
    if (trigger) {
      // If user clicked directly on an external link inside card, don't hijack unless it's the report trigger button
      if (e.target.closest('a') && !e.target.closest('.btn-report-trigger')) {
        return;
      }
      e.preventDefault();
      activeTrigger = trigger;
      const projectId = trigger.getAttribute('data-project-id');
      openProjectReport(projectId);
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
