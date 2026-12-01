/**
 * MANJUNATH DESAI — PORTFOLIO APPLICATION ENGINE
 * Modular vanilla JavaScript powering:
 * - Dark/Light theme & accent persistence
 * - Scroll progress, active section spy & reveal observer
 * - Interactive Applied AI Diagnostics Workbench (Canvas + Grad-CAM)
 * - System Architecture Inspector with safe syntax highlighting
 * - Project filtering & cross-section navigation links
 * - Executive Brief, ATS Resume Print, Developer CLI & AI Assistant
 */

(function () {
  'use strict';

  const state = {
    activeAiModel: 'xray',
    selectedSampleIndex: 0,
    heatmapVisible: false,
    activeLayer: 'frontend',
    commandHistory: [],
    historyIndex: -1,
    toastTimer: null
  };

  // =========================================================================
  // UTILITIES
  // =========================================================================
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-message');
    if (!toast || !toastMsg) return;

    toastMsg.textContent = message;
    toast.classList.add('visible');

    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      toast.classList.remove('visible');
    }, 2800);
  }

  function copyText(value, successLabel) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(value).then(() => {
        showToast(successLabel || `Copied: ${value}`);
      }).catch(() => {
        fallbackCopy(value, successLabel);
      });
    } else {
      fallbackCopy(value, successLabel);
    }
  }

  function fallbackCopy(value, successLabel) {
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      showToast(successLabel || `Copied: ${value}`);
    } catch (err) {
      showToast(`Value: ${value}`);
    }
    document.body.removeChild(area);
  }

  // (Avatar photo uses inline onload/onerror handlers with default MD monogram fallback)

  // =========================================================================
  // 1. THEME & ACCENT MANAGEMENT
  // =========================================================================
  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function applyTheme(theme, notify) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('portfolio_theme', next);
    } catch (e) {}

    const sunIcon = document.getElementById('theme-icon-sun');
    const moonIcon = document.getElementById('theme-icon-moon');
    const metaTheme = document.querySelector('meta[name="theme-color"]');

    if (next === 'light') {
      sunIcon?.classList.add('hidden');
      moonIcon?.classList.remove('hidden');
      if (metaTheme) metaTheme.setAttribute('content', '#fafafa');
    } else {
      sunIcon?.classList.remove('hidden');
      moonIcon?.classList.add('hidden');
      if (metaTheme) metaTheme.setAttribute('content', '#09090b');
    }

    if (notify) {
      showToast(next === 'light' ? 'Theme: Alabaster Light' : 'Theme: Obsidian Dark');
    }
  }

  function applyAccent(accent, notify) {
    const allowed = ['cobalt', 'emerald', 'indigo'];
    const target = allowed.includes(accent) ? accent : 'cobalt';
    if (target === 'cobalt') {
      document.documentElement.removeAttribute('data-accent');
    } else {
      document.documentElement.setAttribute('data-accent', target);
    }
    try {
      localStorage.setItem('portfolio_accent', target);
    } catch (e) {}

    if (notify) {
      showToast(`Accent updated: ${target}`);
    }
  }

  // =========================================================================
  // 2. LIVE BENGALURU IST CLOCK
  // =========================================================================
  function updateClock() {
    const clockEl = document.getElementById('clock-display');
    if (!clockEl) return;
    try {
      const formatted = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date());
      clockEl.textContent = `${formatted} IST`;
    } catch (e) {
      clockEl.textContent = 'IST';
    }
  }

  // =========================================================================
  // 3. SCROLL PROGRESS, SPY & REVEAL ANIMATIONS
  // =========================================================================
  function initScrollFeatures() {
    const progressEl = document.getElementById('scroll-progress');
    const updateBar = () => {
      if (!progressEl) return;
      const scrollTop = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
      progressEl.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', updateBar, { passive: true });
    updateBar();

    // Scroll reveal
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.05, rootMargin: '0px 0px 80px 0px' }
      );
      revealEls.forEach((el) => revealObserver.observe(el));

      // Active navigation spy
      const navLinks = document.querySelectorAll('.nav-link[data-section]');
      const sections = Array.from(navLinks)
        .map((link) => document.getElementById(link.getAttribute('data-section')))
        .filter(Boolean);

      const spyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              navLinks.forEach((l) => {
                l.classList.toggle('active', l.getAttribute('data-section') === id);
              });
            }
          });
        },
        { rootMargin: '-35% 0px -55% 0px' }
      );
      sections.forEach((sec) => spyObserver.observe(sec));
    } else {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }
  }

  // =========================================================================
  // 4. APPLIED AI DIAGNOSTICS WORKBENCH
  // =========================================================================
  const aiLabData = {
    xray: {
      repoName: 'CHEST-X-RAY',
      repoStack: 'TorchXRayVision (ResNet-50) · Flask · OpenCV CLAHE',
      repoUrl: 'https://github.com/Manjunathdesai18/CHEST-X-RAY',
      hudSpec: 'DICOM · CLAHE Normalized · ResNet-50',
      samples: [
        {
          tag: 'Case 01',
          title: 'Pulmonary Infiltration',
          type: 'infiltration',
          latencyMs: 38,
          results: [
            { label: 'Infiltration / Opacity', prob: 94.2, tone: 'danger' },
            { label: 'Bacterial Pneumonia', prob: 88.5, tone: 'warn' },
            { label: 'Consolidation', prob: 41.0, tone: 'accent' },
            { label: 'Cardiomegaly', prob: 12.4, tone: 'neutral' },
            { label: 'Clear Lung Fields', prob: 3.1, tone: 'success' }
          ],
          heatmapCenter: { x: 0.67, y: 0.61, radius: 0.23 },
          explanation:
            'Grad-CAM gradient activations concentrate across the lower right pulmonary lobe, corresponding to localized alveolar opacity and consolidation patterns.'
        },
        {
          tag: 'Case 02',
          title: 'Lobar Pneumonia',
          type: 'pneumonia',
          latencyMs: 41,
          results: [
            { label: 'Lobar Pneumonia', prob: 96.8, tone: 'danger' },
            { label: 'Infiltration', prob: 73.4, tone: 'warn' },
            { label: 'Pleural Effusion', prob: 35.1, tone: 'accent' },
            { label: 'Atelectasis', prob: 18.2, tone: 'neutral' },
            { label: 'Clear Lung Fields', prob: 1.8, tone: 'success' }
          ],
          heatmapCenter: { x: 0.33, y: 0.56, radius: 0.21 },
          explanation:
            'ResNet-50 feature maps highlight increased density along the left middle and lower pleural zone, aligning with lobar consolidation.'
        },
        {
          tag: 'Case 03',
          title: 'Normal Radiograph',
          type: 'normal',
          latencyMs: 34,
          results: [
            { label: 'Clear Lung Fields', prob: 98.4, tone: 'success' },
            { label: 'Atelectasis', prob: 5.2, tone: 'neutral' },
            { label: 'Cardiomegaly', prob: 4.1, tone: 'neutral' },
            { label: 'Infiltration', prob: 2.3, tone: 'neutral' },
            { label: 'Pneumonia', prob: 0.9, tone: 'danger' }
          ],
          heatmapCenter: { x: 0.5, y: 0.5, radius: 0.04 },
          explanation:
            'Bilateral lung fields show symmetrical radiolucency. Baseline Grad-CAM gradients remain diffuse with no pathological focal cluster.'
        }
      ]
    },
    deepfake: {
      repoName: 'anti (Deepfake Detection)',
      repoStack: 'PyTorch · MTCNN · EfficientNet-B4 · FastAPI',
      repoUrl: 'https://github.com/Manjunathdesai18/anti',
      hudSpec: 'MTCNN Alignment · EfficientNet-B4',
      samples: [
        {
          tag: 'Sample A',
          title: 'Face-Swap Synthesis',
          type: 'synthetic_swap',
          latencyMs: 29,
          results: [
            { label: 'Synthetic Manipulation Score', prob: 97.4, tone: 'danger' },
            { label: 'Landmark Warp Anomaly', prob: 91.8, tone: 'warn' },
            { label: 'Boundary Blending Artifact', prob: 84.3, tone: 'accent' },
            { label: 'Authentic Capture Score', prob: 2.6, tone: 'success' }
          ],
          heatmapCenter: { x: 0.5, y: 0.53, radius: 0.21 },
          explanation:
            'EfficientNet-B4 spatial activations isolate frequency discrepancies and blending seams along the lower jawline and periorbital contour.'
        },
        {
          tag: 'Sample B',
          title: 'Diffusion Portrait',
          type: 'diffusion_gen',
          latencyMs: 31,
          results: [
            { label: 'Synthetic Manipulation Score', prob: 95.1, tone: 'danger' },
            { label: 'High-Frequency Noise Delta', prob: 88.6, tone: 'warn' },
            { label: 'Corneal Texture Asymmetry', prob: 79.2, tone: 'accent' },
            { label: 'Authentic Capture Score', prob: 4.9, tone: 'success' }
          ],
          heatmapCenter: { x: 0.48, y: 0.43, radius: 0.17 },
          explanation:
            'Grad-CAM highlights corneal specular mismatch and synthetic dermal micro-texture periodicity typical of diffusion generators.'
        },
        {
          tag: 'Sample C',
          title: 'Authentic Capture',
          type: 'authentic',
          latencyMs: 27,
          results: [
            { label: 'Authentic Capture Score', prob: 99.1, tone: 'success' },
            { label: 'Landmark & Grain Coherence', prob: 96.5, tone: 'accent' },
            { label: 'Synthetic Manipulation Score', prob: 0.9, tone: 'danger' }
          ],
          heatmapCenter: { x: 0.5, y: 0.5, radius: 0.04 },
          explanation:
            'Consistent sensor grain and coherent MTCNN landmark geometry across the facial plane with negligible artifact activation.'
        }
      ]
    }
  };

  function renderAiLab() {
    const model = aiLabData[state.activeAiModel];
    const sampleContainer = document.getElementById('sample-buttons');
    const repoNameEl = document.getElementById('ai-repo-name');
    const repoStackEl = document.getElementById('ai-repo-stack');
    const repoLinkEl = document.getElementById('ai-repo-link');
    const hudSpecEl = document.getElementById('ai-hud-spec');

    if (repoNameEl) repoNameEl.textContent = model.repoName;
    if (repoStackEl) repoStackEl.textContent = model.repoStack;
    if (repoLinkEl) repoLinkEl.href = model.repoUrl;
    if (hudSpecEl) hudSpecEl.textContent = model.hudSpec;

    if (sampleContainer) {
      sampleContainer.innerHTML = '';
      model.samples.forEach((sample, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `sample-btn ${idx === state.selectedSampleIndex ? 'active' : ''}`;
        btn.innerHTML = `
          <span class="sample-btn-tag">${escapeHtml(sample.tag)}</span>
          <span class="sample-btn-title">${escapeHtml(sample.title)}</span>
        `;
        btn.addEventListener('click', () => {
          state.selectedSampleIndex = idx;
          state.heatmapVisible = false;
          renderAiLab();
        });
        sampleContainer.appendChild(btn);
      });
    }

    drawScanCanvas();
    renderProbabilities();
  }

  function drawScanCanvas() {
    const canvas = document.getElementById('ai-scan-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = 640;
    const h = 400;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const sample = aiLabData[state.activeAiModel].samples[state.selectedSampleIndex];

    // Base clinical frame
    ctx.fillStyle = '#070a10';
    ctx.fillRect(0, 0, w, h);

    // Subtle precision coordinate grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 32; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 32; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    if (state.activeAiModel === 'xray') {
      // Thoracic spine column
      const spineGrad = ctx.createLinearGradient(296, 40, 344, 40);
      spineGrad.addColorStop(0, 'rgba(30, 41, 59, 0.2)');
      spineGrad.addColorStop(0.5, 'rgba(148, 163, 184, 0.28)');
      spineGrad.addColorStop(1, 'rgba(30, 41, 59, 0.2)');
      ctx.fillStyle = spineGrad;
      ctx.fillRect(298, 48, 44, 304);

      // Left & Right lung fields
      const leftLung = ctx.createRadialGradient(215, 205, 18, 215, 205, 130);
      leftLung.addColorStop(0, sample.type === 'pneumonia' ? 'rgba(100, 116, 139, 0.42)' : 'rgba(30, 41, 59, 0.55)');
      leftLung.addColorStop(0.75, 'rgba(15, 23, 42, 0.72)');
      leftLung.addColorStop(1, 'rgba(7, 10, 16, 0)');
      ctx.fillStyle = leftLung;
      ctx.beginPath();
      ctx.ellipse(218, 206, 78, 118, -0.08, 0, Math.PI * 2);
      ctx.fill();

      const rightLung = ctx.createRadialGradient(422, 205, 18, 422, 205, 130);
      rightLung.addColorStop(0, sample.type === 'infiltration' ? 'rgba(148, 163, 184, 0.45)' : 'rgba(30, 41, 59, 0.55)');
      rightLung.addColorStop(0.75, 'rgba(15, 23, 42, 0.72)');
      rightLung.addColorStop(1, 'rgba(7, 10, 16, 0)');
      ctx.fillStyle = rightLung;
      ctx.beginPath();
      ctx.ellipse(422, 206, 78, 118, 0.08, 0, Math.PI * 2);
      ctx.fill();

      // Clavicles
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.34)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(304, 96);
      ctx.quadraticCurveTo(230, 82, 146, 108);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(336, 96);
      ctx.quadraticCurveTo(410, 82, 494, 108);
      ctx.stroke();

      // Ribcage arcs
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const yBase = 122 + i * 34;
        const spread = 125 + Math.sin((i / 5) * Math.PI) * 32;
        ctx.beginPath();
        ctx.moveTo(304, yBase - 10);
        ctx.quadraticCurveTo(210, yBase, 304 - spread, yBase + 22);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(336, yBase - 10);
        ctx.quadraticCurveTo(430, yBase, 336 + spread, yBase + 22);
        ctx.stroke();
      }

      // Cardiac silhouette
      ctx.fillStyle = 'rgba(148, 163, 184, 0.26)';
      ctx.beginPath();
      ctx.ellipse(342, 236, 44, 54, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Subtle clinical footer marker
      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText(`CASE ID: RX-2026-0${state.selectedSampleIndex + 1} · PA THORAX`, 18, h - 16);
    } else {
      // Deepfake facial geometry mesh
      const cx = 320;
      const cy = 205;

      // Detection reticle
      const isAuthentic = sample.type === 'authentic';
      ctx.strokeStyle = isAuthentic ? 'rgba(16, 185, 129, 0.72)' : 'rgba(239, 68, 68, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(204, 62, 232, 280);

      // Corner ticks
      ctx.lineWidth = 2.5;
      const box = { x: 204, y: 62, w: 232, h: 280, len: 16 };
      const corners = [
        [box.x, box.y, 1, 1],
        [box.x + box.w, box.y, -1, 1],
        [box.x, box.y + box.h, 1, -1],
        [box.x + box.w, box.y + box.h, -1, -1]
      ];
      corners.forEach(([x, y, sx, sy]) => {
        ctx.beginPath();
        ctx.moveTo(x, y + sy * box.len);
        ctx.lineTo(x, y);
        ctx.lineTo(x + sx * box.len, y);
        ctx.stroke();
      });

      // Facial oval + wireframe mesh lines
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.42)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 86, 114, 0, 0, Math.PI * 2);
      ctx.stroke();

      const landmarks = [
        [282, 174], [302, 170], [338, 170], [358, 174], // brow/eyes
        [288, 190], [352, 190],                         // pupils
        [320, 174], [320, 212], [308, 224], [332, 224], // nose bridge/base
        [292, 258], [320, 254], [348, 258], [320, 270], // mouth
        [258, 240], [282, 286], [320, 312], [358, 286], [382, 240] // jaw
      ];

      ctx.strokeStyle = 'rgba(59, 130, 246, 0.28)';
      ctx.lineWidth = 1;
      for (let i = 0; i < landmarks.length - 1; i++) {
        ctx.beginPath();
        ctx.moveTo(landmarks[i][0], landmarks[i][1]);
        ctx.lineTo(landmarks[i + 1][0], landmarks[i + 1][1]);
        ctx.stroke();
      }

      ctx.fillStyle = '#60a5fa';
      landmarks.forEach(([lx, ly]) => {
        ctx.beginPath();
        ctx.arc(lx, ly, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText(
        isAuthentic ? 'STATUS: AUTHENTIC BIOMETRIC COHERENCE' : 'STATUS: ARTIFACT ANOMALY FLAGGED',
        18,
        h - 16
      );
    }

    // Grad-CAM thermal activation overlay
    if (state.heatmapVisible) {
      const cx = sample.heatmapCenter.x * w;
      const cy = sample.heatmapCenter.y * h;
      const r = sample.heatmapCenter.radius * w;

      const heat = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      heat.addColorStop(0, 'rgba(239, 68, 68, 0.85)');
      heat.addColorStop(0.35, 'rgba(245, 158, 11, 0.65)');
      heat.addColorStop(0.68, 'rgba(59, 130, 246, 0.38)');
      heat.addColorStop(1, 'rgba(59, 130, 246, 0)');

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = heat;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const camIndicator = document.getElementById('ai-cam-indicator');
    const camStatus = document.getElementById('ai-cam-status');
    if (camStatus && camIndicator) {
      if (state.heatmapVisible) {
        camStatus.textContent = 'Grad-CAM: Active';
        camIndicator.style.background = '#10b981';
      } else {
        camStatus.textContent = 'Grad-CAM: Standby';
        camIndicator.style.background = '#64748b';
      }
    }
  }

  function renderProbabilities() {
    const probContainer = document.getElementById('ai-prob-bars');
    const diagnosisText = document.getElementById('ai-diagnosis-text');
    const latencyBadge = document.getElementById('ai-latency-badge');

    const sample = aiLabData[state.activeAiModel].samples[state.selectedSampleIndex];

    if (latencyBadge) {
      latencyBadge.textContent = state.heatmapVisible
        ? `Latency: ${sample.latencyMs} ms`
        : 'Latency: -- ms';
    }

    if (diagnosisText) {
      diagnosisText.textContent = state.heatmapVisible
        ? sample.explanation
        : 'Select a sample case and run Grad-CAM analysis to inspect simulated feature map activations and class probabilities.';
    }

    if (!probContainer) return;
    probContainer.innerHTML = '';

    sample.results.forEach((item) => {
      const row = document.createElement('div');
      const pct = state.heatmapVisible ? item.prob : 0;
      const toneClass = `prob-fill-${item.tone || 'accent'}`;

      row.innerHTML = `
        <div class="prob-row-top">
          <span class="prob-label">${escapeHtml(item.label)}</span>
          <span class="prob-value">${state.heatmapVisible ? item.prob.toFixed(1) + '%' : '0.0%'}</span>
        </div>
        <div class="prob-track">
          <div class="prob-fill ${toneClass}" style="width: ${pct}%"></div>
        </div>
      `;
      probContainer.appendChild(row);
    });
  }

  function runInference() {
    const beam = document.getElementById('ai-scan-beam');
    const runBtn = document.getElementById('run-inference-btn');
    if (beam) beam.classList.remove('hidden');
    if (runBtn) {
      runBtn.disabled = true;
      runBtn.textContent = 'Computing Activation Maps...';
    }

    setTimeout(() => {
      if (beam) beam.classList.add('hidden');
      state.heatmapVisible = true;
      if (runBtn) {
        runBtn.disabled = false;
        runBtn.innerHTML = `
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="5 3 19 12 5 21 5 3"></polygon>
          </svg>
          <span>Run Grad-CAM Analysis</span>
        `;
      }
      drawScanCanvas();
      renderProbabilities();
    }, 650);
  }

  // =========================================================================
  // 5. SYSTEM ARCHITECTURE INSPECTOR & SAFE SYNTAX HIGHLIGHTING
  // =========================================================================
  const architectureData = {
    frontend: {
      badge: 'Layer 01 · Client',
      title: 'Frontend & Interactive UX Layer',
      techStack: 'React.js, Vite, Tailwind CSS, Redux Toolkit, Axios',
      overview:
        'Modular component hierarchy engineered for fast initial paint, predictable state flow, and resilient API communication via token-aware interceptors.',
      standards: [
        '5+ responsive client applications shipped',
        'Role-based route protection & optimistic UI state',
        'Centralized Axios request/response error interceptors'
      ],
      filename: 'src/services/apiClient.js',
      code: `// Axios client with automated Bearer JWT injection
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = \`Bearer \${token}\`;
  }
  return config;
});

export default apiClient;`
    },
    gateway: {
      badge: 'Layer 02 · API & Auth',
      title: 'API Gateway & Security Services',
      techStack: 'FastAPI, Node.js (Express), JWT, Pydantic, bcrypt',
      overview:
        'Asynchronous REST endpoints enforcing strict payload validation, cryptographic password verification, and stateless role-based authorization.',
      standards: [
        'Schema-enforced inputs with Pydantic & Express validators',
        'Stateless JWT authentication with role claims',
        'Explicit CORS policies and parameterized request handling'
      ],
      filename: 'app/dependencies/auth.py',
      code: `# FastAPI dependency for role-based JWT verification
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
import jwt

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

async def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        username = payload.get("sub")
        role = payload.get("role")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return {"username": username, "role": role}
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Validation failed")`
    },
    ai: {
      badge: 'Layer 03 · Inference Core',
      title: 'Applied AI & Explainability Pipeline',
      techStack: 'PyTorch, TorchXRayVision (ResNet-50), EfficientNet-B4, OpenCV, Grad-CAM',
      overview:
        'Deterministic preprocessing with OpenCV CLAHE normalization feeding ResNet-50 and EfficientNet-B4 models with backward gradient hooks for visual verification.',
      standards: [
        '18 thoracic pathologies classified via TorchXRayVision',
        '99.4% facial landmark detection fidelity via MTCNN',
        'Explainable spatial heatmaps via Grad-CAM hooks'
      ],
      filename: 'inference/gradcam.py',
      code: `# PyTorch Grad-CAM visual activation extractor
import torch
import torch.nn.functional as F

class GradCAM:
    def __init__(self, model, target_layer):
        self.model = model
        self.target_layer = target_layer
        self.gradients = None
        target_layer.register_forward_hook(self.save_activation)
        target_layer.register_full_backward_hook(self.save_gradient)

    def generate_heatmap(self, input_tensor, class_idx):
        output = self.model(input_tensor)
        self.model.zero_grad()
        output[0, class_idx].backward()
        weights = torch.mean(self.gradients, dim=[2, 3], keepdim=True)
        cam = torch.sum(weights * self.activations, dim=1).squeeze()
        return F.relu(cam)`
    },
    database: {
      badge: 'Layer 04 · Persistence',
      title: 'Relational & Document Storage',
      techStack: 'MySQL (InnoDB), MongoDB (Mongoose), SQLite',
      overview:
        'Purpose-fit storage strategy pairing MongoDB for flexible menu and cart documents with indexed MySQL schemas for ACID financial billing records.',
      standards: [
        'ACID transaction guarantees for invoice operations',
        'Composite indexes on high-frequency lookup columns',
        'Parameterized SQL queries preventing injection'
      ],
      filename: 'migrations/001_invoices.sql',
      code: `-- MySQL schema for enterprise billing invoices
CREATE TABLE invoices (
    invoice_id VARCHAR(36) PRIMARY KEY,
    client_name VARCHAR(120) NOT NULL,
    total_amount DECIMAL(12, 2) NOT NULL,
    status ENUM('PAID', 'PENDING', 'OVERDUE') DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_client_status (client_name, status)
) ENGINE=InnoDB;`
    },
    cloud: {
      badge: 'Layer 05 · Cloud & CI/CD',
      title: 'Containerization & Cloud Delivery',
      techStack: 'Docker, Docker Compose, AWS EC2, AWS S3, GitHub Actions',
      overview:
        'Reproducible multi-container services deployed to AWS EC2 with static asset offloading on S3 and automated build checks via GitHub Actions.',
      standards: [
        'Multi-service Docker Compose orchestration',
        'Static media and artifact storage on AWS S3',
        'Automated GitHub Actions CI/CD pipelines'
      ],
      filename: 'docker-compose.yml',
      code: `# Multi-service container orchestration
version: '3.8'
services:
  web-client:
    build: ./client
    ports: ["3000:80"]
    restart: always

  ai-inference-api:
    build: ./backend
    ports: ["8000:8000"]
    environment:
      - MODEL_WEIGHTS_PATH=/models/resnet50_xray.pth
      - AWS_S3_BUCKET=manjunath-diagnostics-assets`
    }
  };

  function highlightCode(rawCode) {
    const escaped = escapeHtml(rawCode);
    const tokenRegex = /(&#39;(?:(?!&#39;).)*&#39;|&quot;(?:(?!&quot;).)*&quot;|`[^`]*`)|((?:^|\s)#.*$|\/\/.*$|--.*$)|\b(import|from|export|default|const|let|var|return|if|async|await|def|class|try|except|raise|CREATE|TABLE|PRIMARY|KEY|NOT|NULL|DEFAULT|ENUM|INDEX|ENGINE)\b|\b(\d+)\b/gm;

    return escaped.replace(tokenRegex, (match, str, comment, kw, num) => {
      if (str) return `<span class="tok-str">${str}</span>`;
      if (comment) return `<span class="tok-cm">${comment}</span>`;
      if (kw) return `<span class="tok-kw">${kw}</span>`;
      if (num) return `<span class="tok-num">${num}</span>`;
      return match;
    });
  }

  function renderArchitectureDetails(layerKey) {
    const data = architectureData[layerKey];
    const container = document.getElementById('arch-details');
    if (!container || !data) return;

    container.innerHTML = `
      <div class="arch-meta-col">
        <div class="section-kicker" style="margin-bottom: 0;">${escapeHtml(data.badge)}</div>
        <h3 style="font-family: var(--font-display); font-size: 22px; font-weight: 700; color: var(--text-primary);">${escapeHtml(data.title)}</h3>
        <div class="font-mono" style="font-size: 12px; color: var(--accent-text);">${escapeHtml(data.techStack)}</div>
        <p style="font-size: 14.5px; color: var(--text-secondary); line-height: 1.65;">${escapeHtml(data.overview)}</p>
        <div class="arch-standards">
          ${data.standards.map((s) => `<div class="arch-standard-item"><span>${escapeHtml(s)}</span></div>`).join('')}
        </div>
      </div>

      <div class="code-window">
        <div class="code-header">
          <span class="code-filename">${escapeHtml(data.filename)}</span>
          <button type="button" class="code-copy-btn" id="copy-arch-code-btn">Copy</button>
        </div>
        <pre class="code-pre"><code>${highlightCode(data.code)}</code></pre>
      </div>
    `;

    const copyBtn = document.getElementById('copy-arch-code-btn');
    copyBtn?.addEventListener('click', () => {
      copyText(data.code, `Copied ${data.filename}`);
    });
  }

  // =========================================================================
  // 6. CLI TERMINAL ENGINE
  // =========================================================================
  const terminalCommands = {
    help: () => [
      'Available commands:',
      '  about          Summary & contact details',
      '  skills         Core technical stack',
      '  projects       Shipped repositories',
      '  experience     Career & training timeline',
      '  ai-eval        Simulated ResNet-50 benchmark',
      '  theme dark     Switch to Obsidian Dark theme',
      '  theme light    Switch to Alabaster Light theme',
      '  accent cobalt  Set cobalt blue accent (also: emerald, indigo)',
      '  resume         Open printable CV modal',
      '  contact        Print email, phone & profiles',
      '  clear          Clear terminal history',
      '  exit           Close terminal'
    ].join('\n'),
    about: () =>
      [
        'MANJUNATH DESAI — Full-Stack & Applied AI Software Engineer',
        'Education : MCA (8.66 CGPA) · RVITM, VTU Bengaluru',
        'Location  : Bengaluru, Karnataka, India',
        'Email     : manjunathdesai9900@gmail.com',
        'Phone     : +91 7338087525',
        'GitHub    : https://github.com/Manjunathdesai18',
        'LinkedIn  : https://linkedin.com/in/manjunathdesai18'
      ].join('\n'),
    skills: () =>
      [
        'Languages  : Java | Python | JavaScript (ES6+) | SQL | HTML5 / CSS3',
        'Frontend   : React.js | Redux Toolkit | Tailwind CSS | Vite | Axios',
        'Backend    : Node.js | Express.js | FastAPI | Spring Boot | JWT',
        'Applied AI : PyTorch | TorchXRayVision | OpenCV | MTCNN | Grad-CAM',
        'Databases  : MySQL | MongoDB (Mongoose) | SQLite',
        'Cloud/Ops  : Docker | Docker Compose | AWS (EC2, S3) | GitHub Actions'
      ].join('\n'),
    projects: () =>
      [
        '1. Pulmonary Disease Prediction  -> github.com/Manjunathdesai18/CHEST-X-RAY',
        '2. CraveBite Smart Food Delivery -> github.com/Manjunathdesai18/Food-Delivery-main',
        '3. Deepfake Detection CNN        -> github.com/Manjunathdesai18/anti',
        '4. Billing Invoice Portal        -> github.com/Manjunathdesai18/invoice-portal'
      ].join('\n'),
    experience: () =>
      [
        '• Feb 2026 – May 2026 | Web Development Intern @ Edutainer Technologies',
        '• Feb 2026 – Apr 2026 | Cloud Computing Trainee @ Edufyi Tech Solutions',
        '• Apr 2024 – Jun 2024 | Java Full Stack Trainee @ FUEL'
      ].join('\n'),
    'ai-eval': () =>
      [
        'Model     : TorchXRayVision ResNet-50 (Simulated Evaluation)',
        'Case      : Pulmonary Infiltration (CLAHE Preprocessed)',
        'Top Class : Infiltration / Opacity (94.2%)',
        'Secondary : Bacterial Pneumonia (88.5%)',
        'Latency   : 38 ms'
      ].join('\n'),
    contact: () =>
      [
        'Email    : manjunathdesai9900@gmail.com',
        'Phone    : +91 7338087525',
        'GitHub   : https://github.com/Manjunathdesai18',
        'LinkedIn : https://linkedin.com/in/manjunathdesai18'
      ].join('\n')
  };

  function handleTerminalCommand(rawInput) {
    const output = document.getElementById('terminal-output');
    if (!output) return;
    const raw = rawInput.trim();
    if (!raw) return;

    state.commandHistory.push(raw);
    state.historyIndex = state.commandHistory.length;

    const cmdEl = document.createElement('div');
    cmdEl.innerHTML = `<span style="color:#10b981;">$</span> <span style="color:#f4f4f5;">${escapeHtml(raw)}</span>`;
    output.appendChild(cmdEl);

    const normalized = raw.toLowerCase();
    let result = '';

    if (normalized === 'clear') {
      output.innerHTML = '';
      return;
    } else if (normalized === 'exit') {
      closeModal('terminal-modal');
      return;
    } else if (normalized === 'resume') {
      openModal('resume-modal');
      result = 'Opened Curriculum Vitae viewer.';
    } else if (normalized === 'theme light' || normalized === 'theme dark') {
      const target = normalized.split(' ')[1];
      applyTheme(target, true);
      result = `Switched theme to ${target}.`;
    } else if (normalized.startsWith('accent ')) {
      const accent = normalized.split(' ')[1];
      if (['cobalt', 'emerald', 'indigo'].includes(accent)) {
        applyAccent(accent, true);
        result = `Switched accent preset to ${accent}.`;
      } else {
        result = 'Available accents: cobalt, emerald, indigo';
      }
    } else if (terminalCommands[normalized]) {
      result = terminalCommands[normalized]();
    } else {
      result = `Command not found: "${raw}". Type "help" to list commands.`;
    }

    const resEl = document.createElement('pre');
    resEl.style.margin = '0';
    resEl.style.whiteSpace = 'pre-wrap';
    resEl.style.fontFamily = 'inherit';
    resEl.style.color = '#a1a1aa';
    resEl.textContent = result;
    output.appendChild(resEl);
    output.scrollTop = output.scrollHeight;
  }

  // =========================================================================
  // 7. PORTFOLIO AI ASSISTANT
  // =========================================================================
  const copilotKnowledge = [
    {
      triggers: ['strength', 'skill', 'stack', 'tech', 'proficient'],
      reply:
        'Manjunath builds across the full stack and applied computer vision: React.js, Tailwind CSS, Node.js, Express, FastAPI, PyTorch (ResNet-50, EfficientNet-B4), MySQL, MongoDB, Docker, and AWS (EC2, S3).'
    },
    {
      triggers: ['x-ray', 'xray', 'chest', 'pulmonary', 'resnet', 'grad-cam'],
      reply:
        'His Chest X-Ray project (github.com/Manjunathdesai18/CHEST-X-RAY) classifies 18 thoracic pathologies using TorchXRayVision (ResNet-50), OpenCV CLAHE normalization, Grad-CAM spatial heatmaps, and automated PDF reports.'
    },
    {
      triggers: ['cravebite', 'food', 'stripe', 'delivery', 'mern'],
      reply:
        'CraveBite (github.com/Manjunathdesai18/Food-Delivery-main) is a full-stack MERN food ordering platform with React Context cart state, Stripe Checkout payments, JWT authentication, and an admin order console.'
    },
    {
      triggers: ['deepfake', 'cnn', 'efficientnet', 'mtcnn', 'face'],
      reply:
        'The Deepfake Detection pipeline (github.com/Manjunathdesai18/anti) pairs MTCNN facial landmark alignment with EfficientNet-B4, FastAPI endpoints, and a Streamlit inspection UI.'
    },
    {
      triggers: ['billing', 'invoice', 'openai', 'portal', 'mysql'],
      reply:
        'The Billing Invoice Portal (github.com/Manjunathdesai18/invoice-portal) combines React, Node/Express, MySQL, PDFKit vector invoices, SMTP dispatch, and OpenAI revenue insights.'
    },
    {
      triggers: ['education', 'cgpa', 'rvitm', 'degree', 'mca', 'bsc'],
      reply:
        'Manjunath holds an MCA from R V Institute of Technology and Management (VTU Bengaluru) with an 8.66 CGPA (2024–2026), and a B.Sc. in Mathematics & Computer Science with an 8.15 CGPA.'
    },
    {
      triggers: ['role', 'hire', 'available', 'open', 'location', 'contact', 'interview'],
      reply:
        'He is actively open to Full-Stack Software Engineer, Applied AI / ML Engineer, and Backend roles in Bengaluru (on-site, hybrid, or remote). Reach him at manjunathdesai9900@gmail.com or +91 7338087525.'
    },
    {
      triggers: ['resume', 'cv', 'pdf'],
      reply: 'Click the "Resume" button in the top navigation bar to view or print/save his ATS-ready CV as a PDF.'
    }
  ];

  function answerAssistant(query) {
    const q = query.toLowerCase();
    for (const item of copilotKnowledge) {
      if (item.triggers.some((t) => q.includes(t))) {
        return item.reply;
      }
    }
    return 'Manjunath Desai is a Full-Stack & Applied AI Engineer (MCA 8.66 CGPA) skilled in React, Node.js, FastAPI, PyTorch, Docker, and AWS. Ask about his Chest X-Ray AI model, CraveBite, experience, or availability!';
  }

  function handleAssistantSubmit(text) {
    const container = document.getElementById('copilot-messages');
    if (!container || !text.trim()) return;

    const userMsg = document.createElement('div');
    userMsg.className = 'chat-msg chat-msg-user';
    userMsg.textContent = text.trim();
    container.appendChild(userMsg);

    const botMsg = document.createElement('div');
    botMsg.className = 'chat-msg chat-msg-bot';
    botMsg.textContent = answerAssistant(text);
    container.appendChild(botMsg);
    container.scrollTop = container.scrollHeight;
  }

  // =========================================================================
  // 8. MODAL MANAGEMENT
  // =========================================================================
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('hidden');
    if (id === 'terminal-modal') {
      setTimeout(() => document.getElementById('terminal-input')?.focus(), 40);
    }
  }

  function closeModal(id) {
    document.getElementById(id)?.classList.add('hidden');
  }

  function closeAllModals() {
    closeModal('recruiter-modal');
    closeModal('resume-modal');
    closeModal('terminal-modal');
  }

  // =========================================================================
  // 9. INITIALIZATION
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    // Sync theme icons on load
    applyTheme(getTheme(), false);

    // Clock
    updateClock();
    setInterval(updateClock, 30000);

    // Scroll progress & animations
    initScrollFeatures();

    // Theme toggle
    document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
      applyTheme(getTheme() === 'dark' ? 'light' : 'dark', true);
    });

    // Mobile drawer
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileNav = document.getElementById('mobile-nav');
    mobileBtn?.addEventListener('click', () => {
      const isHidden = mobileNav?.classList.toggle('hidden');
      mobileBtn.setAttribute('aria-expanded', String(!isHidden));
    });
    document.querySelectorAll('.mobile-link').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav?.classList.add('hidden');
        mobileBtn?.setAttribute('aria-expanded', 'false');
      });
    });

    // Project filters
    const filterBtns = document.querySelectorAll('.proj-filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        projectCards.forEach((card) => {
          const cat = card.getAttribute('data-category');
          card.style.display = filter === 'all' || cat === filter ? 'flex' : 'none';
        });
      });
    });

    // Cross-links from projects into AI Lab & Architecture
    document.querySelectorAll('[data-open-lab]').forEach((link) => {
      link.addEventListener('click', () => {
        const modelKey = link.getAttribute('data-open-lab');
        if (aiLabData[modelKey]) {
          state.activeAiModel = modelKey;
          state.selectedSampleIndex = 0;
          state.heatmapVisible = true;
          document.querySelectorAll('.ai-tab-btn').forEach((t) => {
            t.classList.toggle('active', t.getAttribute('data-model') === modelKey);
          });
          renderAiLab();
        }
      });
    });

    document.querySelectorAll('[data-open-arch]').forEach((link) => {
      link.addEventListener('click', () => {
        const layerKey = link.getAttribute('data-open-arch');
        if (architectureData[layerKey]) {
          state.activeLayer = layerKey;
          document.querySelectorAll('.arch-node-btn').forEach((n) => {
            n.classList.toggle('active', n.getAttribute('data-layer') === layerKey);
          });
          renderArchitectureDetails(layerKey);
        }
      });
    });

    // AI Workbench setup
    document.querySelectorAll('.ai-tab-btn').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.ai-tab-btn').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        state.activeAiModel = tab.getAttribute('data-model');
        state.selectedSampleIndex = 0;
        state.heatmapVisible = false;
        renderAiLab();
      });
    });
    document.getElementById('run-inference-btn')?.addEventListener('click', runInference);
    document.getElementById('toggle-heatmap-btn')?.addEventListener('click', () => {
      state.heatmapVisible = !state.heatmapVisible;
      drawScanCanvas();
      renderProbabilities();
    });
    renderAiLab();

    // Architecture layer selector
    document.querySelectorAll('.arch-node-btn').forEach((node) => {
      node.addEventListener('click', () => {
        document.querySelectorAll('.arch-node-btn').forEach((n) => n.classList.remove('active'));
        node.classList.add('active');
        const layer = node.getAttribute('data-layer');
        state.activeLayer = layer;
        renderArchitectureDetails(layer);
      });
    });
    renderArchitectureDetails('frontend');

    // Copy buttons
    document.querySelectorAll('[data-copy]').forEach((pill) => {
      pill.addEventListener('click', () => {
        const val = pill.getAttribute('data-copy');
        if (val) copyText(val, `Copied: ${val}`);
      });
    });

    // Contact form: compose mailto + clipboard backup
    const contactForm = document.getElementById('contact-form');
    contactForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('name')?.value.trim() || '';
      const senderEmail = document.getElementById('email')?.value.trim() || '';
      const subject = document.getElementById('subject')?.value || 'Engineering Opportunity';
      const body = document.getElementById('message')?.value.trim() || '';

      const formattedText = `From: ${name} (${senderEmail})\nSubject: ${subject}\n\n${body}`;
      copyText(formattedText, 'Opening email client & copied message backup');

      const mailtoUrl = `mailto:manjunathdesai9900@gmail.com?subject=${encodeURIComponent(
        `[Portfolio] ${subject} — ${name}`
      )}&body=${encodeURIComponent(`${body}\n\nReply-to: ${name} (${senderEmail})`)}`;
      window.location.href = mailtoUrl;
      contactForm.reset();
    });

    // Modals: Recruiter Brief, Resume, CLI
    document.getElementById('recruiter-mode-btn')?.addEventListener('click', () => openModal('recruiter-modal'));
    document.getElementById('mobile-recruiter-trigger')?.addEventListener('click', () => {
      mobileNav?.classList.add('hidden');
      openModal('recruiter-modal');
    });
    document.getElementById('close-recruiter-btn')?.addEventListener('click', () => closeModal('recruiter-modal'));
    document.getElementById('recruiter-cv-btn')?.addEventListener('click', () => {
      closeModal('recruiter-modal');
      openModal('resume-modal');
    });

    document.getElementById('resume-trigger')?.addEventListener('click', () => openModal('resume-modal'));
    document.getElementById('hero-resume-btn')?.addEventListener('click', () => openModal('resume-modal'));
    document.getElementById('footer-resume-btn')?.addEventListener('click', () => openModal('resume-modal'));
    document.getElementById('close-resume-btn')?.addEventListener('click', () => closeModal('resume-modal'));
    document.getElementById('print-resume-btn')?.addEventListener('click', () => window.print());

    document.getElementById('terminal-trigger')?.addEventListener('click', () => openModal('terminal-modal'));
    document.getElementById('footer-cli-btn')?.addEventListener('click', () => openModal('terminal-modal'));
    document.getElementById('mobile-terminal-trigger')?.addEventListener('click', () => {
      mobileNav?.classList.add('hidden');
      openModal('terminal-modal');
    });
    document.getElementById('close-terminal-btn')?.addEventListener('click', () => closeModal('terminal-modal'));

    // Backdrop click to close modals
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.add('hidden');
      });
    });

    // CLI input history & enter
    const terminalInput = document.getElementById('terminal-input');
    terminalInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        handleTerminalCommand(terminalInput.value);
        terminalInput.value = '';
      } else if (e.key === 'ArrowUp') {
        if (state.historyIndex > 0) {
          state.historyIndex--;
          terminalInput.value = state.commandHistory[state.historyIndex] || '';
        }
      } else if (e.key === 'ArrowDown') {
        if (state.historyIndex < state.commandHistory.length - 1) {
          state.historyIndex++;
          terminalInput.value = state.commandHistory[state.historyIndex] || '';
        } else {
          state.historyIndex = state.commandHistory.length;
          terminalInput.value = '';
        }
      }
    });

    // AI Assistant controls
    const copilotBtn = document.getElementById('ai-copilot-btn');
    const copilotPanel = document.getElementById('ai-copilot-panel');
    const closeCopilotBtn = document.getElementById('close-copilot-btn');
    const copilotForm = document.getElementById('copilot-form');
    const copilotInput = document.getElementById('copilot-input');

    const toggleAssistant = (open) => {
      if (!copilotPanel || !copilotBtn) return;
      const shouldOpen = typeof open === 'boolean' ? open : copilotPanel.classList.contains('is-closed');
      copilotPanel.classList.toggle('is-closed', !shouldOpen);
      copilotBtn.setAttribute('aria-expanded', String(shouldOpen));
      if (shouldOpen) setTimeout(() => copilotInput?.focus(), 60);
    };

    copilotBtn?.addEventListener('click', () => toggleAssistant());
    closeCopilotBtn?.addEventListener('click', () => toggleAssistant(false));
    copilotForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (copilotInput?.value) {
        handleAssistantSubmit(copilotInput.value);
        copilotInput.value = '';
      }
    });
    document.querySelectorAll('.copilot-quick-pill').forEach((chip) => {
      chip.addEventListener('click', () => {
        const q = chip.getAttribute('data-question');
        if (q) handleAssistantSubmit(q);
      });
    });

    // Global keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.key === '~' || e.key === '`') && !isTyping && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        const modal = document.getElementById('terminal-modal');
        if (modal?.classList.contains('hidden')) openModal('terminal-modal');
        else closeModal('terminal-modal');
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const modal = document.getElementById('terminal-modal');
        if (modal?.classList.contains('hidden')) openModal('terminal-modal');
        else closeModal('terminal-modal');
      } else if (e.key === 'Escape') {
        closeAllModals();
        toggleAssistant(false);
        mobileNav?.classList.add('hidden');
      }
    });
  });
})();
