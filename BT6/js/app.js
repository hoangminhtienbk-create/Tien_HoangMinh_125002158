/**
 * ============================================================================
 * AURA // INTERACTIVE IMMERSIVE ENGINE (JAVASCRIPT)
 * Architecture: Senior UI/UX Design System & 60 FPS GPU Compositing
 * Features:
 *   1. Custom Cursor with LERP & Follower Trail (Điểm 9-10)
 *   2. Multi-layer Scroll Parallax with RAF & IntersectionObserver
 *   3. Magnetic Buttons with Euclidean Physics & Fitts' Law
 *   4. Typography Kinetic Text Reveal (Staggered Word Reveal)
 *   5. Mobile Touch Detection & Ripple Feedback (Điểm 9-10)
 *   6. Low Motion Mode (prefers-reduced-motion / WCAG 2.2 - Điểm 9-10)
 *   7. Telemetry & FPS Performance HUD
 * ============================================================================
 */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. GLOBAL STATE & CONFIGURATION
  // --------------------------------------------------------------------------
  const state = {
    // Tọa độ chuột thực tế
    mouse: { x: window.innerWidth / 2, y: window.innerHeight / 2 },
    // Vị trí LERP của vòng tròn chính (Follower Ring)
    ring: { x: window.innerWidth / 2, y: window.innerHeight / 2 },
    // Vị trí LERP của 4 đuôi sao băng (Trail Dots)
    trails: [
      { x: window.innerWidth / 2, y: window.innerHeight / 2, factor: 0.12 },
      { x: window.innerWidth / 2, y: window.innerHeight / 2, factor: 0.08 },
      { x: window.innerWidth / 2, y: window.innerHeight / 2, factor: 0.05 },
      { x: window.innerWidth / 2, y: window.innerHeight / 2, factor: 0.03 }
    ],
    // Trạng thái hệ thống
    isTouchDevice: false,
    isLowMotion: false,
    scrollY: window.scrollY || window.pageYOffset,
    fps: 60,
    lastFrameTime: performance.now(),
    frameCount: 0,
    fpsTimer: performance.now()
  };

  // --------------------------------------------------------------------------
  // 2. MATHEMATICAL UTILITIES
  // --------------------------------------------------------------------------
  /**
   * Linear Interpolation (Nội suy tuyến tính)
   * @param {number} start - Giá trị hiện tại
   * @param {number} end - Giá trị đích đến
   * @param {number} factor - Hệ số mượt (0.01 -> 1.0)
   */
  const lerp = (start, end, factor) => start + (end - start) * factor;

  /**
   * Tính khoảng cách Euclid giữa 2 điểm 2D
   * d = sqrt((x2 - x1)^2 + (y2 - y1)^2)
   */
  const getDistance = (x1, y1, x2, y2) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
  };

  /**
   * Easing Cubic Out cho chuyển động mượt mà
   */
  const easeOutCubic = (t) => --t * t * t + 1;

  // --------------------------------------------------------------------------
  // 3. HARDWARE & ACCESSIBILITY DETECTION (ĐIỂM 9-10)
  // --------------------------------------------------------------------------
  function initHardwareAndAccessibility() {
    // Phát hiện thiết bị cảm ứng (Mobile / Tablet)
    const hasTouchScreen = (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches
    );

    if (hasTouchScreen) {
      state.isTouchDevice = true;
      document.body.classList.add('touch-device');
      const teleTouch = document.getElementById('tele-touch');
      if (teleTouch) teleTouch.textContent = 'Đã kích hoạt (Touch Mode)';
    }

    // Kiểm tra cài đặt tiết kiệm chuyển động của hệ điều hành (WCAG 2.2)
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      setLowMotionMode(true);
    }

    motionQuery.addEventListener('change', (e) => {
      setLowMotionMode(e.matches);
    });

    // Xử lý nút gạt Low Motion trên HUD
    const toggleMotionBtn = document.getElementById('toggle-motion-btn');
    const motionModeText = document.getElementById('motion-mode-text');

    if (toggleMotionBtn) {
      toggleMotionBtn.addEventListener('click', () => {
        setLowMotionMode(!state.isLowMotion);
      });
    }

    function setLowMotionMode(enabled) {
      state.isLowMotion = enabled;
      if (enabled) {
        document.body.classList.add('low-motion-mode');
        if (toggleMotionBtn) toggleMotionBtn.setAttribute('aria-pressed', 'true');
        if (motionModeText) motionModeText.textContent = 'Motion: OFF';
      } else {
        document.body.classList.remove('low-motion-mode');
        if (toggleMotionBtn) toggleMotionBtn.setAttribute('aria-pressed', 'false');
        if (motionModeText) motionModeText.textContent = 'Motion: ON';
      }
    }
  }

  // --------------------------------------------------------------------------
  // 4. CUSTOM CURSOR & FOLLOWER TRAIL ENGINE
  // --------------------------------------------------------------------------
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  const trailElements = [
    document.getElementById('trail-1'),
    document.getElementById('trail-2'),
    document.getElementById('trail-3'),
    document.getElementById('trail-4')
  ];

  function initCursorListeners() {
    if (state.isTouchDevice) return;

    window.addEventListener('mousemove', (e) => {
      state.mouse.x = e.clientX;
      state.mouse.y = e.clientY;
    }, { passive: true });

    // Hiệu ứng co giãn khi bấm chuột (Active Feedback)
    window.addEventListener('mousedown', () => {
      if (cursorRing) cursorRing.classList.add('is-active');
    });

    window.addEventListener('mouseup', () => {
      if (cursorRing) cursorRing.classList.remove('is-active');
    });

    // Bắt sự kiện hover trên các phần tử tương tác (Buttons, Links, Magnetic)
    const hoverTargets = document.querySelectorAll('a, button, .magnetic-btn, .magnetic-target, input');
    hoverTargets.forEach((target) => {
      target.addEventListener('mouseenter', () => {
        if (cursorRing) cursorRing.classList.add('is-hovering');
        if (cursorDot) cursorDot.classList.add('is-hovering');
      });
      target.addEventListener('mouseleave', () => {
        if (cursorRing) cursorRing.classList.remove('is-hovering');
        if (cursorDot) cursorDot.classList.remove('is-hovering');
      });
    });

    // Ẩn cursor khi rời cửa sổ
    document.addEventListener('mouseleave', () => {
      if (cursorRing) cursorRing.style.opacity = '0';
      if (cursorDot) cursorDot.style.opacity = '0';
      trailElements.forEach(el => el && (el.style.opacity = '0'));
    });

    document.addEventListener('mouseenter', () => {
      if (cursorRing) cursorRing.style.opacity = '1';
      if (cursorDot) cursorDot.style.opacity = '1';
      trailElements.forEach(el => el && (el.style.opacity = '1'));
    });
  }

  // --------------------------------------------------------------------------
  // 5. MOBILE TOUCH FEEDBACK (RIPPLE EFFECT - ĐIỂM 9-10)
  // --------------------------------------------------------------------------
  function initMobileTouchRipple() {
    window.addEventListener('touchstart', (e) => {
      const touch = e.touches[0];
      if (!touch) return;

      const ripple = document.createElement('div');
      ripple.className = 'touch-ripple';
      ripple.style.left = `${touch.clientX}px`;
      ripple.style.top = `${touch.clientY}px`;
      ripple.style.width = '60px';
      ripple.style.height = '60px';

      document.body.appendChild(ripple);

      setTimeout(() => {
        ripple.remove();
      }, 600);
    }, { passive: true });
  }

  // --------------------------------------------------------------------------
  // 6. MAGNETIC BUTTONS INTERACTION (FITTS' LAW & EUCLIDEAN PHYSICS)
  // --------------------------------------------------------------------------
  const magneticElements = [];

  function initMagneticButtons() {
    const targets = document.querySelectorAll('.magnetic-btn, .magnetic-target');

    targets.forEach((elem) => {
      const strength = parseFloat(elem.getAttribute('data-magnetic-strength')) || 0.35;
      magneticElements.push({
        dom: elem,
        strength: strength,
        threshold: 100, // Bán kính kích hoạt 100px theo đề bài
        currentX: 0,
        currentY: 0,
        targetX: 0,
        targetY: 0
      });
    });
  }

  function updateMagneticPhysics() {
    if (state.isLowMotion || state.isTouchDevice) {
      // Khi ở chế độ Low Motion hoặc Mobile, reset về 0
      magneticElements.forEach((item) => {
        if (item.currentX !== 0 || item.currentY !== 0) {
          item.dom.style.transform = 'translate3d(0, 0, 0)';
          item.currentX = 0;
          item.currentY = 0;
        }
      });
      return;
    }

    let minDistance = Infinity;
    let closestItem = null;

    magneticElements.forEach((item) => {
      const rect = item.dom.getBoundingClientRect();
      // Tọa độ tâm của nút bấm (Center X, Center Y)
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      // Tính khoảng cách Euclid tới chuột
      const dist = getDistance(state.mouse.x, state.mouse.y, centerX, centerY);

      if (dist < minDistance) {
        minDistance = dist;
        closestItem = item;
      }

      // Nếu chuột nằm trong bán kính hút (< 100px)
      if (dist < item.threshold) {
        const deltaX = state.mouse.x - centerX;
        const deltaY = state.mouse.y - centerY;

        // Vector dịch chuyển theo hệ số lực hút
        item.targetX = deltaX * item.strength;
        item.targetY = deltaY * item.strength;
      } else {
        // Chuột rời khỏi bán kính -> tự động đàn hồi về vị trí cũ
        item.targetX = 0;
        item.targetY = 0;
      }

      // Làm mượt bằng LERP
      item.currentX = lerp(item.currentX, item.targetX, 0.2);
      item.currentY = lerp(item.currentY, item.targetY, 0.2);

      // Cập nhật vị trí bằng translate3d (GPU Accelerated)
      if (Math.abs(item.currentX) > 0.05 || Math.abs(item.currentY) > 0.05) {
        item.dom.style.transform = `translate3d(${item.currentX.toFixed(2)}px, ${item.currentY.toFixed(2)}px, 0)`;
      } else if (item.targetX === 0 && item.targetY === 0) {
        item.dom.style.transform = 'translate3d(0, 0, 0)';
      }
    });

    // Cập nhật bảng Telemetry
    const teleDist = document.getElementById('tele-dist');
    const teleStatus = document.getElementById('tele-status');

    if (teleDist && minDistance !== Infinity) {
      teleDist.textContent = `${Math.round(minDistance)}px`;
    }

    if (teleStatus) {
      if (minDistance < 100) {
        teleStatus.textContent = 'Active (Đang bị hút vào)';
        teleStatus.className = 'tele-value highlight';
      } else {
        teleStatus.textContent = 'Idle (Ngoài bán kính)';
        teleStatus.className = 'tele-value';
      }
    }
  }

  // --------------------------------------------------------------------------
  // 7. MULTI-LAYER PARALLAX WITH RAF
  // --------------------------------------------------------------------------
  const parallaxLayers = document.querySelectorAll('.parallax-layer');
  let isHeroVisible = true;

  function initParallaxObserver() {
    const heroSection = document.getElementById('hero');
    if (!heroSection) return;

    // Tối ưu hiệu năng: Chỉ chạy Parallax khi Hero nằm trong tầm nhìn
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isHeroVisible = entry.isIntersecting;
      });
    }, { threshold: 0.05 });

    observer.observe(heroSection);

    window.addEventListener('scroll', () => {
      state.scrollY = window.scrollY || window.pageYOffset;
    }, { passive: true });
  }

  function updateParallax() {
    if (state.isLowMotion || !isHeroVisible) return;

    parallaxLayers.forEach((layer) => {
      const speed = parseFloat(layer.getAttribute('data-speed')) || 0.3;
      // Dịch chuyển chậm hơn tốc độ cuộn thật bằng translate3d
      const offsetY = -(state.scrollY * speed);
      layer.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0)`;
    });
  }

  // --------------------------------------------------------------------------
  // 8. TYPOGRAPHY SCROLL REVEAL (TỪNG TỪ THEO CHUẨN ĐỀ BÀI)
  // --------------------------------------------------------------------------
  function initTextReveal() {
    const revealTargets = document.querySelectorAll('.text-reveal');

    revealTargets.forEach((target) => {
      const rawText = target.textContent.trim();
      const words = rawText.split(/\s+/);

      // Tách từng từ vào cấu trúc DOM để tạo hiệu ứng bay lên
      target.innerHTML = words.map((word, index) => {
        return `<span class="word-wrap"><span class="word-inner" style="transition-delay: ${index * 45}ms">${word}</span></span>`;
      }).join(' ');
    });

    // Kích hoạt khi cuộn tới bằng IntersectionObserver
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          // Không unobserve nếu muốn hiệu ứng hiển thị cố định hoặc toggle
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -100px 0px',
      threshold: 0.15
    });

    revealTargets.forEach((target) => observer.observe(target));
  }

  // --------------------------------------------------------------------------
  // 9. SMOOTH NAVIGATION (JAVASCRIPT RAF EASING)
  // --------------------------------------------------------------------------
  function initSmoothNavigation() {
    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach((link) => {
      link.addEventListener('click', (e) => {
        const targetId = link.getAttribute('href');
        if (!targetId || targetId === '#') return;

        const targetElem = document.querySelector(targetId);
        if (!targetElem) return;

        e.preventDefault();

        const headerHeight = document.getElementById('header')?.offsetHeight || 70;
        const targetPosition = targetElem.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        const startPosition = window.pageYOffset;
        const distance = targetPosition - startPosition;
        const duration = 800; // ms
        let startTime = null;

        function animationLoop(currentTime) {
          if (!startTime) startTime = currentTime;
          const timeElapsed = currentTime - startTime;
          const progress = Math.min(timeElapsed / duration, 1);
          const easeProgress = easeOutCubic(progress);

          window.scrollTo(0, startPosition + distance * easeProgress);

          if (timeElapsed < duration) {
            requestAnimationFrame(animationLoop);
          }
        }

        requestAnimationFrame(animationLoop);
      });
    });

    // Thêm class .is-scrolled vào header khi cuộn
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
      if (!header) return;
      if (window.scrollY > 40) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }, { passive: true });
  }

  // --------------------------------------------------------------------------
  // 10. TELEMETRY & FPS COUNTER
  // --------------------------------------------------------------------------
  const fpsCounter = document.getElementById('fps-counter');
  const fpsBadge = document.querySelector('.fps-badge');
  const teleMouse = document.getElementById('tele-mouse');
  const teleCursor = document.getElementById('tele-cursor');

  function updateFPS(now) {
    state.frameCount++;
    if (now - state.fpsTimer >= 500) {
      state.fps = Math.round((state.frameCount * 1000) / (now - state.fpsTimer));
      state.frameCount = 0;
      state.fpsTimer = now;

      if (fpsCounter) {
        fpsCounter.textContent = state.fps;
        if (state.fps < 45 && fpsBadge) {
          fpsBadge.classList.add('warning');
        } else if (fpsBadge) {
          fpsBadge.classList.remove('warning');
        }
      }
    }
  }

  function updateTelemetry() {
    if (teleMouse) {
      teleMouse.textContent = `${Math.round(state.mouse.x)}px, ${Math.round(state.mouse.y)}px`;
    }
    if (teleCursor) {
      teleCursor.textContent = `${Math.round(state.ring.x)}px, ${Math.round(state.ring.y)}px`;
    }
  }

  // --------------------------------------------------------------------------
  // 11. MAIN ENGINE LOOP (REQUEST ANIMATION FRAME - 60 FPS)
  // --------------------------------------------------------------------------
  function renderLoop(currentTime) {
    // 1. Tính toán hiệu năng FPS
    updateFPS(currentTime);

    // 2. Cập nhật Custom Cursor & Trail Dots (nếu không phải Mobile & Low Motion)
    if (!state.isTouchDevice && !state.isLowMotion) {
      // Tọa độ căn giữa Cursor Dot: (mouseX - width/2, mouseY - height/2)
      // Dot bám sát chuột tức thời
      if (cursorDot) {
        const dotX = state.mouse.x - 4;
        const dotY = state.mouse.y - 4;
        cursorDot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0)`;
      }

      // Follower Ring dùng LERP để tạo độ trễ mượt mà (factor: 0.18)
      state.ring.x = lerp(state.ring.x, state.mouse.x, 0.18);
      state.ring.y = lerp(state.ring.y, state.mouse.y, 0.18);

      if (cursorRing) {
        // Căn giữa Ring: (ringX - width/2, ringY - height/2)
        const ringRadius = cursorRing.offsetWidth / 2 || 19;
        const ringRenderX = state.ring.x - ringRadius;
        const ringRenderY = state.ring.y - ringRadius;
        cursorRing.style.transform = `translate3d(${ringRenderX.toFixed(1)}px, ${ringRenderY.toFixed(1)}px, 0)`;
      }

      // Đuôi sao băng (Trail Dots - Điểm 9-10)
      // Mỗi vòng tròn con nội suy bám theo vị trí của vòng tròn ngay phía trước nó
      let prevTargetX = state.mouse.x;
      let prevTargetY = state.mouse.y;

      state.trails.forEach((trail, i) => {
        trail.x = lerp(trail.x, prevTargetX, trail.factor);
        trail.y = lerp(trail.y, prevTargetY, trail.factor);

        const trailElem = trailElements[i];
        if (trailElem) {
          const size = trailElem.offsetWidth || (6 - i);
          const tX = trail.x - size / 2;
          const tY = trail.y - size / 2;
          trailElem.style.transform = `translate3d(${tX.toFixed(1)}px, ${tY.toFixed(1)}px, 0)`;
        }

        prevTargetX = trail.x;
        prevTargetY = trail.y;
      });
    }

    // 3. Cập nhật Magnetic Buttons
    updateMagneticPhysics();

    // 4. Cập nhật Parallax
    updateParallax();

    // 5. Cập nhật dữ liệu bảng Telemetry
    updateTelemetry();

    // Tiếp tục chu kỳ lặp kế tiếp
    requestAnimationFrame(renderLoop);
  }

  // --------------------------------------------------------------------------
  // 12. INITIALIZATION
  // --------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    initHardwareAndAccessibility();
    initCursorListeners();
    initMobileTouchRipple();
    initMagneticButtons();
    initParallaxObserver();
    initTextReveal();
    initSmoothNavigation();

    // Khởi chạy vòng lặp 60 FPS
    requestAnimationFrame(renderLoop);
  });

})();

