/**
 * Interactive Birthday Album — Main Script
 * Features:
 * 1. Accessible Polaroid Carousel with smooth transitions & continuous looping
 * 2. Progressive Scroll-Driven Cupid fallback for browsers without view-timeline
 * 3. Polaroid flip notes & heart reactions
 * 4. Interactive "Make a Wish & Blow Out the Candles" finale
 * 5. Pause/Play motion control (WCAG 2.2.2)
 */

(() => {
const prefersReducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ----------------------------------------------------------
   1. Global Motion Toggle
   ---------------------------------------------------------- */
function initMotionToggle() {
  const toggleBtn = document.getElementById("motion-toggle");
  if (!toggleBtn) return;

  const labelEl = toggleBtn.querySelector(".motion-label");

  const syncLabel = () => {
    const isPaused = document.body.classList.contains("motion-paused");
    toggleBtn.setAttribute("aria-label", isPaused ? "Resume background animations" : "Pause background animations");
    if (labelEl) {
      labelEl.textContent = isPaused ? "Resume motion" : "Pause motion";
    }
  };

  if (prefersReducedMotionQuery.matches) {
    document.body.classList.add("motion-paused");
  }
  syncLabel();

  toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("motion-paused");
    syncLabel();
  });
}

/* ----------------------------------------------------------
   2. Progressive Scroll-Driven Cute Cupid Fallback
   ---------------------------------------------------------- */
function initCupidScroll() {
  const cupidSection = document.getElementById("cupid-stage");
  if (!cupidSection) return;

  const supportsNativeScrollTimeline = CSS.supports(
    "(animation-timeline: scroll()) and (animation-range: 0% 100%)"
  );

  // If native CSS scroll-driven animations work, only track fallback when unsupported
  if (supportsNativeScrollTimeline) {
    cupidSection.style.setProperty("--cupid-p", "1");
    return;
  }

  let rafPending = false;

  const updateCupidProgress = () => {
    rafPending = false;
    if (prefersReducedMotionQuery.matches || document.body.classList.contains("motion-paused")) {
      cupidSection.style.setProperty("--cupid-p", "1");
      return;
    }

    const rect = cupidSection.getBoundingClientRect();
    const totalScrollable = Math.max(1, rect.height - window.innerHeight * 0.45);
    const raw = (window.innerHeight * 0.65 - rect.top) / totalScrollable;
    const clamped = Math.min(1, Math.max(0, raw));
    cupidSection.style.setProperty("--cupid-p", clamped.toFixed(3));
  };

  const requestTick = () => {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(updateCupidProgress);
    }
  };

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick, { passive: true });
  updateCupidProgress();
}

/* ----------------------------------------------------------
   3. Polaroid Photo Carousel (Accessible + Smooth Looping)
   ---------------------------------------------------------- */
function initCarousel() {
  const memories = Array.isArray(window.ALBUM_MEMORIES) ? window.ALBUM_MEMORIES : [];
  const carousel = document.querySelector(".carousel");
  if (!carousel || memories.length === 0) return;

  const track = carousel.querySelector(".carousel-track");
  const prevBtn = carousel.querySelector('[data-direction="previous"]');
  const nextBtn = carousel.querySelector('[data-direction="next"]');
  const markersNav = carousel.querySelector(".carousel-markers");
  const statusEl = carousel.querySelector("#carousel-status");

  // Populate Polaroid slides
  const fragment = document.createDocumentFragment();
  memories.forEach((item, index) => {
    const slide = document.createElement("div");
    slide.className = "carousel-slide";
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-roledescription", "slide");
    slide.setAttribute("aria-label", `${index + 1} of ${memories.length}`);
    slide.dataset.index = String(index);
    slide.dataset.markerName = `Go to photo ${index + 1}`;
    slide.style.setProperty("--card-tilt", `${item.tilt ?? 0}deg`);

    slide.innerHTML = `
      <article class="polaroid-card">
        <div class="polaroid-face polaroid-front">
          <div class="polaroid-photo-frame">
            <img
              class="polaroid-backdrop"
              src="${item.src}"
              alt=""
              aria-hidden="true"
              loading="${index === 0 ? "eager" : "lazy"}"
            >
            <img
              class="polaroid-photo"
              src="${item.src}"
              alt="${item.alt}"
              loading="${index === 0 ? "eager" : "lazy"}"
              width="${item.width || 800}"
              height="${item.height || 600}"
            >
            <div class="photo-like-overlay" aria-hidden="true">
              <span class="twitter-heart">
                <span class="heart-ring"></span>
                <span class="heart-sparkles">
                  <span class="sparkle s1"></span>
                  <span class="sparkle s2"></span>
                  <span class="sparkle s3"></span>
                  <span class="sparkle s4"></span>
                  <span class="sparkle s5"></span>
                  <span class="sparkle s6"></span>
                  <span class="sparkle s7"></span>
                </span>
                <svg class="heart-svg" viewBox="0 0 24 24" width="68" height="68">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </span>
            </div>
          </div>
          <div class="polaroid-meta">
            <p class="polaroid-date">${item.date}</p>
            <p class="polaroid-caption">${item.caption}</p>
            <div class="polaroid-actions">
              <button
                type="button"
                class="polaroid-action-btn like-btn"
                aria-pressed="false"
                aria-label="Love memory ${index + 1}"
              >
                <span class="twitter-heart" aria-hidden="true">
                  <span class="heart-ring"></span>
                  <span class="heart-sparkles">
                    <span class="sparkle s1"></span>
                    <span class="sparkle s2"></span>
                    <span class="sparkle s3"></span>
                    <span class="sparkle s4"></span>
                    <span class="sparkle s5"></span>
                    <span class="sparkle s6"></span>
                    <span class="sparkle s7"></span>
                  </span>
                  <svg class="heart-svg" viewBox="0 0 24 24" width="18" height="18">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                </span>
                <span class="like-label">Love</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    `;

    fragment.appendChild(slide);
  });

  track.innerHTML = "";
  track.appendChild(fragment);

  const slides = Array.from(track.children);
  const canLoop = slides.length >= 3;

  // Fallback for browsers without CSS sibling-count()
  if (!CSS.supports("order: sibling-count()")) {
    track.style.setProperty("--children-count", String(slides.length));
  }

  // Build marker buttons
  const markerButtons = slides.map((slide, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "carousel-marker";
    btn.setAttribute("aria-label", slide.dataset.markerName || `Go to slide ${index + 1}`);
    if (index === 0) btn.setAttribute("aria-current", "true");
    markersNav.appendChild(btn);
    return btn;
  });

  // Wire Polaroid heart reactions
  slides.forEach((slide) => {
    const likeBtn = slide.querySelector(".like-btn");
    const photoFrame = slide.querySelector(".polaroid-photo-frame");
    const photoOverlay = slide.querySelector(".photo-like-overlay");
    let likeAnimTimer = null;
    let overlayAnimTimer = null;

    const triggerTwitterLike = (playOverlay = false) => {
      likeBtn.setAttribute("aria-pressed", "true");
      likeBtn.querySelector(".like-label").textContent = "Loved";

      likeBtn.classList.remove("is-twitter-liking");
      void likeBtn.offsetWidth;
      likeBtn.classList.add("is-twitter-liking");
      clearTimeout(likeAnimTimer);
      likeAnimTimer = setTimeout(() => {
        likeBtn.classList.remove("is-twitter-liking");
      }, 700);

      if (playOverlay && photoOverlay) {
        photoOverlay.classList.remove("is-bursting", "is-twitter-liking");
        void photoOverlay.offsetWidth;
        photoOverlay.classList.add("is-bursting", "is-twitter-liking");
        clearTimeout(overlayAnimTimer);
        overlayAnimTimer = setTimeout(() => {
          photoOverlay.classList.remove("is-bursting", "is-twitter-liking");
        }, 800);
      }
    };

    likeBtn.addEventListener("click", () => {
      const pressed = likeBtn.getAttribute("aria-pressed") === "true";
      if (!pressed) {
        triggerTwitterLike(false);
      } else {
        likeBtn.classList.remove("is-twitter-liking");
        likeBtn.setAttribute("aria-pressed", "false");
        likeBtn.querySelector(".like-label").textContent = "Love";
      }
    });

    if (photoFrame) {
      let lastTapTime = 0;
      let lastBurstAt = 0;

      const handlePhotoDoubleLike = () => {
        const now = Date.now();
        if (now - lastBurstAt < 350) return;
        lastBurstAt = now;
        triggerTwitterLike(true);
      };

      photoFrame.addEventListener("dblclick", handlePhotoDoubleLike);
      photoFrame.addEventListener(
        "touchend",
        (event) => {
          if (event.changedTouches.length !== 1) return;
          const now = Date.now();
          if (now - lastTapTime < 280) {
            handlePhotoDoubleLike();
            lastTapTime = 0;
          } else {
            lastTapTime = now;
          }
        },
        { passive: true }
      );
    }
  });

  // Carousel scroll & looping state
  let settledIndex = 0;
  let activeMarkerIndex = 0;
  let pendingTargetIndex = null;
  let ignoreSettleAtScrollLeft = null;
  let queuedDirection = null;
  let markerTripActive = false;
  let scrollRafPending = false;
  let settleTimer = null;

  const getVisualSlides = () => {
    return [...slides].sort((a, b) => a.offsetLeft - b.offsetLeft);
  };

  const getCenterScrollLeftForSlide = (slide) => {
    return slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
  };

  const getNearestVisualSlide = () => {
    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let bestSlide = slides[0];
    let bestDist = Infinity;
    for (const slide of slides) {
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
      const dist = Math.abs(slideCenter - trackCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestSlide = slide;
      }
    }
    return bestSlide;
  };

  const setActiveMarker = (index) => {
    if (index === activeMarkerIndex) return;
    markerButtons.forEach((btn, i) => {
      if (i === index) {
        btn.setAttribute("aria-current", "true");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
    activeMarkerIndex = index;
  };

  const syncButtonsForFinite = (currentIndex) => {
    if (canLoop) {
      prevBtn.disabled = false;
      nextBtn.disabled = false;
      return;
    }
    const prevWasFocused = document.activeElement === prevBtn;
    const nextWasFocused = document.activeElement === nextBtn;
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === slides.length - 1;
    if (prevBtn.disabled && prevWasFocused) nextBtn.focus();
    if (nextBtn.disabled && nextWasFocused) prevBtn.focus();
  };

  const withCompensatedReorder = (anchorSlide, applyOrderFn, lockOverflow = true) => {
    const beforeOffset = anchorSlide.offsetLeft;
    const prevSnap = track.style.scrollSnapType;
    const prevBehavior = track.style.scrollBehavior;
    track.style.scrollSnapType = "none";
    track.style.scrollBehavior = "auto";

    if (lockOverflow) {
      track.style.overflowX = "hidden";
    }

    applyOrderFn();

    const afterOffset = anchorSlide.offsetLeft;
    const delta = afterOffset - beforeOffset;
    if (delta !== 0) {
      track.scrollLeft += delta;
    }

    void track.offsetWidth;
    track.style.scrollSnapType = prevSnap;
    track.style.scrollBehavior = prevBehavior;

    if (lockOverflow) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          track.style.overflowX = "";
        });
      });
    }
  };

  const scrollToSlide = (targetSlide) => {
    track.style.overflowX = "";
    const targetLeft = getCenterScrollLeftForSlide(targetSlide);
    if (Math.abs(targetLeft - track.scrollLeft) < 2) {
      ignoreSettleAtScrollLeft = null;
      return;
    }
    ignoreSettleAtScrollLeft = Math.round(track.scrollLeft);
    const behavior =
      prefersReducedMotionQuery.matches || document.body.classList.contains("motion-paused")
        ? "instant"
        : "smooth";
    track.scrollTo({ left: targetLeft, behavior });
  };

  const stepCarousel = (direction) => {
    if (markerTripActive) {
      queuedDirection = direction;
      return;
    }

    const baseIndex = pendingTargetIndex !== null ? pendingTargetIndex : settledIndex;
    const baseSlide = slides[baseIndex];

    // Ensure wrap neighbor is parked if user clicks rapidly near either end
    if (canLoop && (baseIndex <= 1 || baseIndex >= slides.length - 2)) {
      const currentVar = track.style.getPropertyValue("--current").trim();
      if (currentVar !== String(baseIndex)) {
        withCompensatedReorder(
          baseSlide,
          () => {
            track.style.setProperty("--current", String(baseIndex));
          },
          false
        );
      }
    }

    const visual = getVisualSlides();
    const visualPos = visual.indexOf(baseSlide);
    if (visualPos === -1) return;

    const nextVisualPos =
      direction === "next"
        ? Math.min(visual.length - 1, visualPos + 1)
        : Math.max(0, visualPos - 1);

    const targetSlide = visual[nextVisualPos];
    if (!targetSlide) return;

    const targetIndex = Number(targetSlide.dataset.index);
    pendingTargetIndex = targetIndex;
    setActiveMarker(targetIndex);
    scrollToSlide(targetSlide);
  };

  prevBtn.addEventListener("click", () => stepCarousel("previous"));
  nextBtn.addEventListener("click", () => stepCarousel("next"));

  markerButtons.forEach((btn, index) => {
    btn.addEventListener("click", () => {
      if (index === settledIndex && pendingTargetIndex === null) return;

      pendingTargetIndex = index;
      setActiveMarker(index);

      if (canLoop) {
        markerTripActive = true;
        const currentAnchor = getNearestVisualSlide();
        withCompensatedReorder(
          currentAnchor,
          () => {
            track.style.removeProperty("--current");
          },
          false
        );
      }

      scrollToSlide(slides[index]);
    });
  });

  // Keyboard arrow navigation when focused on the track itself
  track.addEventListener("keydown", (event) => {
    if (event.target !== track) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepCarousel("next");
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepCarousel("previous");
    }
  });

  // Live marker sync throttled to rAF
  track.addEventListener(
    "scroll",
    () => {
      if (pendingTargetIndex !== null) return;
      if (scrollRafPending) return;
      scrollRafPending = true;
      requestAnimationFrame(() => {
        scrollRafPending = false;
        if (pendingTargetIndex !== null) return;
        const nearest = getNearestVisualSlide();
        setActiveMarker(Number(nearest.dataset.index));
      });
    },
    { passive: true }
  );

  // Settle handler
  const handleSettle = (isInitial = false) => {
    const roundedScrollLeft = Math.round(track.scrollLeft);
    if (!isInitial && ignoreSettleAtScrollLeft !== null && roundedScrollLeft === ignoreSettleAtScrollLeft) {
      return;
    }
    ignoreSettleAtScrollLeft = null;

    // If a scripted scroll hasn't quite finished reaching pendingTargetIndex, wait
    const nearestSlide = getNearestVisualSlide();
    const nearestIndex = Number(nearestSlide.dataset.index);

    if (pendingTargetIndex !== null && nearestIndex !== pendingTargetIndex) {
      return;
    }

    pendingTargetIndex = null;
    const prevSettled = settledIndex;
    settledIndex = nearestIndex;
    setActiveMarker(settledIndex);
    syncButtonsForFinite(settledIndex);

    const wasMarkerTrip = markerTripActive;
    markerTripActive = false;

    if (canLoop) {
      const currentVar = track.style.getPropertyValue("--current").trim();
      if (currentVar !== String(settledIndex)) {
        withCompensatedReorder(
          slides[settledIndex],
          () => {
            track.style.setProperty("--current", String(settledIndex));
          },
          !wasMarkerTrip && !queuedDirection
        );
      }
    }

    if (!isInitial && settledIndex !== prevSettled && statusEl) {
      statusEl.textContent = `Photo ${settledIndex + 1} of ${slides.length}`;
    }

    if (queuedDirection) {
      const dir = queuedDirection;
      queuedDirection = null;
      stepCarousel(dir);
    }
  };

  if ("onscrollend" in window) {
    track.addEventListener("scrollend", () => handleSettle(false));
  } else {
    track.addEventListener(
      "scroll",
      () => {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => handleSettle(false), 120);
      },
      { passive: true }
    );
  }

  // Initial silent parking and center alignment
  if (canLoop) {
    track.style.setProperty("--current", "0");
  }
  requestAnimationFrame(() => {
    track.scrollTo({ left: getCenterScrollLeftForSlide(slides[0]), behavior: "instant" });
    syncButtonsForFinite(0);
    handleSettle(true);
  });

  // Fallback slide-scale effect for browsers without CSS view(inline)
  if (
    !CSS.supports("(animation-timeline: view()) and (animation-range: entry)") &&
    !prefersReducedMotionQuery.matches
  ) {
    const anims = new Map();
    slides.forEach((slide) => {
      const anim = slide.animate(
        [
          { transform: "scale(0.88)", opacity: 0.62 },
          { transform: "scale(1)", opacity: 1 },
          { transform: "scale(0.88)", opacity: 0.62 }
        ],
        { duration: 1, fill: "both" }
      );
      anim.pause();
      anims.set(slide, anim);
    });

    const tickEffects = () => {
      if (document.body.classList.contains("motion-paused")) {
        slides.forEach((slide) => {
          anims.get(slide).currentTime = 0.5;
        });
        return;
      }
      const trackRect = track.getBoundingClientRect();
      slides.forEach((slide) => {
        const rect = slide.getBoundingClientRect();
        const centerProgress =
          (rect.left + rect.width / 2 - trackRect.left) / Math.max(1, trackRect.width);
        const clamped = Math.min(1, Math.max(0, centerProgress));
        anims.get(slide).currentTime = clamped;
      });
    };

    track.addEventListener("scroll", tickEffects, { passive: true });
    window.addEventListener("resize", tickEffects, { passive: true });
    tickEffects();
  }
}

/* ----------------------------------------------------------
   4. Make a Wish / Blow Out Candles Finale
   ---------------------------------------------------------- */
function initBirthdayCandles() {
  const candleButtons = Array.from(document.querySelectorAll(".candle-btn"));
  const blowAllBtn = document.getElementById("blow-all-btn");
  const relightBtn = document.getElementById("relight-btn");
  const counterEl = document.getElementById("candle-counter");
  const wishReveal = document.getElementById("wish-reveal");
  const confettiLayer = document.getElementById("confetti-layer");

  if (candleButtons.length === 0) return;

  const total = candleButtons.length;
  let celebrationShown = false;

  const launchConfetti = () => {
    if (!confettiLayer) return;
    if (prefersReducedMotionQuery.matches || document.body.classList.contains("motion-paused")) {
      return;
    }

    confettiLayer.innerHTML = "";
    const symbols = ["♥", "✦", "★", "♡", "✿"];
    const colors = ["#e5383b", "#ffccd5", "#faf6f2", "#e6b85c", "#ff758f", "#ffd166"];

    for (let i = 0; i < 34; i += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.textContent = symbols[i % symbols.length];
      piece.style.color = colors[i % colors.length];

      const angle = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.35;
      const dist = 75 + Math.random() * 195;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist - 45;
      const rot = (Math.random() - 0.5) * 320;

      piece.style.setProperty("--tx", `${tx.toFixed(0)}px`);
      piece.style.setProperty("--ty", `${ty.toFixed(0)}px`);
      piece.style.setProperty("--rot", `${rot.toFixed(0)}deg`);
      piece.style.animationDelay = `${(Math.random() * 0.16).toFixed(2)}s`;

      confettiLayer.appendChild(piece);
    }
  };

  const syncWishState = () => {
    const litCount = candleButtons.filter((btn) => !btn.classList.contains("is-out")).length;

    if (litCount === 0) {
      counterEl.textContent = "All 5 candles blown out — wish made!";
      blowAllBtn.hidden = true;
      relightBtn.hidden = false;
      wishReveal.hidden = false;
      if (!celebrationShown) {
        celebrationShown = true;
        launchConfetti();
      }
    } else {
      celebrationShown = false;
      counterEl.textContent = `${litCount} of ${total} candles lit — tap a flame or blow them all out!`;
      blowAllBtn.hidden = false;
      relightBtn.hidden = true;
      wishReveal.hidden = true;
    }
  };

  const extinguishCandle = (btn) => {
    if (btn.classList.contains("is-out")) return;
    btn.classList.add("is-out");
    btn.setAttribute("aria-pressed", "true");
    btn.setAttribute("aria-label", `Candle ${btn.dataset.candle} blown out`);
  };

  candleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.classList.contains("is-out")) {
        btn.classList.remove("is-out");
        btn.setAttribute("aria-pressed", "false");
        btn.setAttribute("aria-label", `Blow out candle ${btn.dataset.candle}`);
      } else {
        extinguishCandle(btn);
      }
      syncWishState();
    });
  });

  blowAllBtn.addEventListener("click", () => {
    const lit = candleButtons.filter((btn) => !btn.classList.contains("is-out"));
    const instant =
      prefersReducedMotionQuery.matches || document.body.classList.contains("motion-paused");

    if (instant) {
      lit.forEach(extinguishCandle);
      syncWishState();
      return;
    }

    lit.forEach((btn, idx) => {
      setTimeout(() => {
        extinguishCandle(btn);
        syncWishState();
      }, idx * 110);
    });
  });

  relightBtn.addEventListener("click", () => {
    candleButtons.forEach((btn) => {
      btn.classList.remove("is-out");
      btn.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-label", `Blow out candle ${btn.dataset.candle}`);
    });
    if (confettiLayer) confettiLayer.innerHTML = "";
    syncWishState();
  });

  syncWishState();
}

/* ----------------------------------------------------------
   Initialize
   ---------------------------------------------------------- */
initMotionToggle();
initCupidScroll();
initCarousel();
initBirthdayCandles();
})();
