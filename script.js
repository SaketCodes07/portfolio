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

  // Fallback: if IntersectionObserver never fires (e.g. content already in view on load),
  // force-show all elements after 800ms to prevent invisible content
  const fallbackTimer = setTimeout(() => {
    revealElements.forEach(el => el.classList.add('visible'));
  }, 800);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0,           // trigger as soon as 1px enters viewport
    rootMargin: '0px 0px 0px 0px'
  });

  revealElements.forEach(el => observer.observe(el));

  // Cancel fallback if observer fires quickly
  revealElements.forEach(el => {
    const originalAdd = el.classList.add.bind(el.classList);
    el.classList.add = (...args) => {
      if (args.includes('visible')) clearTimeout(fallbackTimer);
      originalAdd(...args);
    };
  });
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
    'https://leetcode-stats-api.herokuapp.com/CYfuDA9UeS',
    'http://localhost:8000/api/leetcode-stats'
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
        { step: 'FastAPI REST Service', detail: 'Exposes 11 REST endpoints across 5 modules (Prediction, Batch CSV, Student Marks, Loan Engine, Customer Analytics).' },
        { step: 'Validation & CSV Stream', detail: 'Pydantic v2 schemas enforce field constraints (422 responses). StreamingResponse with io.StringIO returns enriched batch CSV files.' },
        { step: 'CI/CD & Cloud Deploy', detail: 'Automated GitHub Actions workflow deploys static frontend to GitHub Pages; Python ASGI backend runs on Render.' }
      ],
      highlights: [
        '11 REST endpoints with auto-generated OpenAPI / Swagger UI docs (/docs)',
        'Supports single-record JSON inference and multi-row batch CSV predictions',
        '9 automated integration tests covering ML inference correctness and API responses',
        'Complete frontend & backend decoupling with CORS middleware support'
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
        { step: 'Problem Capture', detail: 'Captures LeetCode problem title, submission code, difficulty tag, and timestamp.' },
        { step: 'Markdown Log Gen', detail: 'Generates structured Markdown files with formatted code blocks and complexity notes.' },
        { step: 'GitHub API Sync', detail: 'Uses GitHub REST API via Personal Access Tokens to commit files directly to repository.' },
        { step: 'Local Storage State', detail: 'Maintains user configuration and synchronization state in browser LocalStorage.' }
      ],
      highlights: [
        'Automates GitHub repository commits without requiring a custom backend server',
        'Client-side Local Storage persistence for offline state management',
        'Structured Markdown generator for clean competitive programming logs'
      ],
      links: [
        { label: 'GitHub Repo', url: 'https://github.com/SAKET-SAURABH-07/Geetlit', icon: 'fa-arrow-up-right-from-square' }
      ]
    },
    'tactivision': {
      title: 'TactiVision-AI — Tactical Video Analytics',
      badge: 'Latest · AI / Computer Vision',
      meta: 'July 2026 · Python, YOLOv8, OpenCV, Computer Vision, Object Tracking',
      overview: 'TactiVision-AI is an AI-powered football video analytics system leveraging computer vision and object detection algorithms to extract spatial data, tracking vectors, and tactical visual insights from football match footage.',
      workflow: [
        { step: 'Video Stream Capture', detail: 'Reads high-framerate football match video feeds using OpenCV.' },
        { step: 'YOLOv8 Object Detection', detail: 'Detects players, referees, and the ball with bounding box spatial coordinates.' },
        { step: 'Multi-Object Tracking', detail: 'Assigns persistent tracking IDs across consecutive frames to analyze movement.' },
        { step: 'Team Classification', detail: 'Groups players into teams based on jersey visual color clustering.' },
        { step: 'Tactical Analysis', detail: 'Generates player speed metrics, movement heatmaps, and spatial team distribution.' }
      ],
      highlights: [
        'Real-time deep learning object detection using YOLOv8',
        'Persistent player identity tracking across video frames',
        'Visual team color clustering and tactical heatmap synthesis'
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
      overview: 'Real-time traffic signboard detection and classification system developed using YOLOv8x object detection architecture. Recognized with an official Letter of Recommendation from GTBIT for technical excellence.',
      workflow: [
        { step: 'Dataset Preparation', detail: 'Curated and annotated traffic signboard dataset covering mandatory, cautionary, and informatory signs.' },
        { step: 'YOLOv8x Model Training', detail: 'Trained extra-large YOLOv8x model architecture for high detection accuracy.' },
        { step: 'Real-Time Inference', detail: 'Processed live webcam/video feeds with OpenCV bounding box visualization and class alerts.' }
      ],
      highlights: [
        'Earned official Letter of Recommendation from GTBIT department faculty',
        'High mAP@0.5 detection accuracy across diverse road sign classes',
        'Real-time frame processing optimized for driver assistance systems'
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
        { step: 'Model Benchmarking', detail: 'Evaluated 5 regression algorithms (Linear, Ridge, Decision Tree, Random Forest, Gradient Boosting).' },
        { step: 'Evaluation & Selection', detail: 'Selected Random Forest Regressor based on highest R² score and lowest MSE.' },
        { step: 'Streamlit Deployment', detail: 'Deployed user-facing interactive web dashboard on Streamlit Community Cloud.' }
      ],
      highlights: [
        'Benchmarked 5 distinct ML regression models before deployment',
        'Tested on 900+ real student performance dataset records',
        'Deployed live web app with interactive subject input forms'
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
    'portfolio-website': {
      title: 'Software Engineer & Full-Stack Portfolio',
      badge: 'Web Engineering',
      meta: 'HTML5, CSS3, JavaScript (ES6+), Python FastAPI, SQLite, GitHub Pages',
      overview: 'Central showcase portfolio website designed with a dark glassmorphic UI system, 3D tilt interactions, live LeetCode stats synchronization, detailed project report modal architecture, and contact backend API.',
      workflow: [
        { step: 'Glassmorphic Frontend', detail: 'Structured with semantic HTML5, CSS variables, tilt animations, and scroll reveal.' },
        { step: 'Live LeetCode Sync', detail: 'Client-side script fetching live LeetCode submission statistics with LocalStorage caching.' },
        { step: 'FastAPI Contact Backend', detail: 'Python FastAPI backend service storing messages in SQLite with optional SMTP notifications.' }
      ],
      highlights: [
        'Responsive dark-theme architecture with custom CSS variables',
        'Live background auto-sync for LeetCode problem solving stats',
        'FastAPI contact-form backend service with SQLite database'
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
