/**
 * NeoPlay Minecraft Server - Main Interactive Logic
 * Features:
 * - One-click IP copy with Clipboard API & Fallback
 * - Toast Notification System ("IP скопирован! Ждём тебя в игре!")
 * - 3D Card Tilt & Holographic Hover Reactions
 * - Web Audio API Cyber Synth Sound Effects (Mute/Unmute support)
 * - Server Rules Modal
 * - Mobile Navigation Menu
 * - IntersectionObserver Scroll Animations
 */

(function () {
  'use strict';

  // Server Configuration
  const SERVER_CONFIG = {
    ip: 'neoplay.mcsh.gg',
    port: '',
    maxPlayers: 100,
    tps: 20.0,
    version: '26.2',
    edition: 'Vanilla Java 26.2',
    discord: 'https://discord.gg/7ANWRRBVRX',
    telegram: 'https://t.me/+72xr32CZ1YsxNmVi'
  };

  // Sound Engine (Pure Web Audio API - zero dependencies, instant response)
  class CyberAudio {
    constructor() {
      this.ctx = null;
      this.enabled = false;
    }

    init() {
      if (!this.ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
          this.ctx = new AudioContext();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    toggle() {
      this.init();
      this.enabled = !this.enabled;
      if (this.enabled) {
        this.playSuccess();
      }
      return this.enabled;
    }

    playClick() {
      if (!this.enabled || !this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.06);

        gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.06);
      } catch (e) {
        // Audio error silent fallback
      }
    }

    playSuccess() {
      if (!this.enabled || !this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, this.ctx.currentTime);
        osc.frequency.setValueAtTime(780, this.ctx.currentTime + 0.08);
        osc.frequency.setValueAtTime(1040, this.ctx.currentTime + 0.16);

        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.28);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.28);
      } catch (e) {}
    }

    playWhoosh() {
      if (!this.enabled || !this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.12);

        gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.12);
      } catch (e) {}
    }
  }

  const audio = new CyberAudio();

  // Toast Notification Manager
  function showToast(title, message, duration = 4000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <div class="toast-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-desc">${message}</div>
      </div>
    `;

    container.appendChild(toast);
    audio.playSuccess();

    // Trigger animation
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    // Auto dismiss
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 400);
    }, duration);
  }

  // Copy IP to Clipboard with Feedback
  function setupIpCopy() {
    const ipButtons = document.querySelectorAll('[data-copy-ip]');

    ipButtons.forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        const ipToCopy = btn.getAttribute('data-copy-ip') || (SERVER_CONFIG.port ? SERVER_CONFIG.ip + ':' + SERVER_CONFIG.port : SERVER_CONFIG.ip);
        
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(ipToCopy);
          } else {
            // Fallback for older contexts
            const textarea = document.createElement('textarea');
            textarea.value = ipToCopy;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.focus();
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
          }

          // Visual Card Update
          const copyCard = btn.closest('.ip-copy-card') || btn;
          copyCard.classList.add('copied');
          
          const btnText = copyCard.querySelector('.btn-copy-text');
          const originalText = btnText ? btnText.textContent : '';
          if (btnText) {
            btnText.textContent = 'Скопировано!';
          }

          // Show required toast alert
          showToast(
            'IP скопирован!',
            'Ждём тебя в игре! Адрес: ' + ipToCopy
          );

          setTimeout(() => {
            copyCard.classList.remove('copied');
            if (btnText && originalText) {
              btnText.textContent = originalText;
            }
          }, 3000);

        } catch (err) {
          showToast('Ошибка копирования', 'Выделите IP вручную: ' + ipToCopy);
        }
      });
    });
  }

  // Mobile Navigation
  function setupMobileMenu() {
    const toggleBtn = document.getElementById('mobileToggle');
    const navMenu = document.getElementById('navMenu');
    if (!toggleBtn || !navMenu) return;

    toggleBtn.addEventListener('click', () => {
      toggleBtn.classList.toggle('active');
      navMenu.classList.toggle('active');
      audio.playClick();
    });

    // Close menu when clicking navigation links
    const navLinks = navMenu.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        toggleBtn.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }

  // Header Scroll State
  function setupHeaderScroll() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const onScroll = () => {
      if (window.scrollY > 40) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 3D Tilt Effect on Cards
  function setupCardTilt() {
    // Only enable on desktop pointer devices
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const cards = document.querySelectorAll('.feature-card');
    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -6;
        const rotateY = ((x - centerX) / centerX) * 6;

        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-8px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Sound Toggle Controller
  function setupSoundToggle() {
    const soundBtn = document.getElementById('soundToggleBtn');
    if (!soundBtn) return;

    soundBtn.addEventListener('click', () => {
      const isEnabled = audio.toggle();
      if (isEnabled) {
        soundBtn.classList.add('active');
        soundBtn.setAttribute('title', 'Звуковые эффекты: ВКЛ');
        showToast('Звук включен', 'Киберпанк эффекты интерфейса активны', 2500);
      } else {
        soundBtn.classList.remove('active');
        soundBtn.setAttribute('title', 'Звуковые эффекты: ВЫКЛ');
        showToast('Звук выключен', 'Интерфейс переведен в беззвучный режим', 2500);
      }
    });

    // Add sound feedback on interactive elements
    document.querySelectorAll('.btn-cyber-primary, .btn-cyber-secondary, .nav-link, .modal-close-btn').forEach(el => {
      el.addEventListener('mouseenter', () => audio.playWhoosh());
      el.addEventListener('click', () => audio.playClick());
    });
  }

  // Modal Dialogs Manager
  function setupModals() {
    const rulesModal = document.getElementById('rulesModal');

    window.closeModal = function(modalId) {
      const modal = document.getElementById(modalId);
      if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
        audio.playClick();
      }
    };

    // Close on backdrop click
    [rulesModal].forEach(modal => {
      if (!modal) return;
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.classList.remove('active');
          document.body.style.overflow = '';
        }
      });
    });

    // Close on Escape key
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (rulesModal && rulesModal.classList.contains('active')) window.closeModal('rulesModal');
      }
    });

    document.querySelectorAll('[data-open-rules]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (rulesModal) {
          rulesModal.classList.add('active');
          document.body.style.overflow = 'hidden';
          audio.playClick();
        }
      });
    });
  }

  // Scroll Reveal Animations
  function setupScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px'
    });

    document.querySelectorAll('.reveal').forEach(el => {
      observer.observe(el);
    });
  }

  // Init all interactive systems on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    setupIpCopy();
    setupMobileMenu();
    setupHeaderScroll();
    setupCardTilt();
    setupSoundToggle();
    setupModals();
    setupScrollReveal();
  });
})();
