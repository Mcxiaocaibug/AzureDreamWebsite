<script>
  import { afterNavigate } from "$app/navigation";
  import { onMount } from "svelte";

  let handleRouteSync = null;

  afterNavigate((navigation) => {
    if (navigation.type !== "enter") {
      handleRouteSync?.();
    }
  });

  onMount(() => {
    const header = document.querySelector(".site-header");
    const revealItems = Array.from(new Set(document.querySelectorAll("[data-reveal]")));
    const glintTargets = Array.from(
      new Set(document.querySelectorAll(".hero-card, .glass-card--interactive, .legend"))
    );
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)");

    const REST_X = 22;
    const REST_Y = 6;
    const FOLLOW_SPEED = 16;
    const RETURN_SPEED = 6.5;
    const SETTLE_EPS = 0.04;

    let scrollRaf = 0;
    let revealSweepRaf = 0;
    let scrollSweepTimer = 0;
    let glintRaf = 0;
    let lastGlintTs = 0;
    let layoutEpoch = 0;
    let isScrolled = header?.classList.contains("is-scrolled") ?? false;
    let effectCleanups = [];
    let hasPendingReveals = () => false;
    let markItemVisible = (item) => item.classList.add("is-visible");
    const activeGlints = new Set();
    const glintStates = [];

    const syncScrollState = () => {
      scrollRaf = 0;
      const nextScrolled = window.scrollY > 12;
      if (nextScrolled !== isScrolled) {
        isScrolled = nextScrolled;
        header?.classList.toggle("is-scrolled", nextScrolled);
      }
    };

    const onScroll = () => {
      layoutEpoch += 1;
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(syncScrollState);
      }
      if (hasPendingReveals()) {
        clearTimeout(scrollSweepTimer);
        scrollSweepTimer = setTimeout(schedulePassedRevealSweep, 180);
      }
    };

    const stopGlintLoop = () => {
      cancelAnimationFrame(glintRaf);
      glintRaf = 0;
      lastGlintTs = 0;
      activeGlints.clear();
    };

    const writeGlintVars = (state, x, y) => {
      const qx = Math.round(x * 100);
      const qy = Math.round(y * 100);
      if (qx !== state.lastQx) {
        state.lastQx = qx;
        state.surface.style.setProperty("--glint-x", `${(qx * 0.01).toFixed(2)}%`);
      }
      if (qy !== state.lastQy) {
        state.lastQy = qy;
        state.surface.style.setProperty("--glint-y", `${(qy * 0.01).toFixed(2)}%`);
      }
    };

    const clearGlintVars = (state) => {
      if (state.lastQx !== null) {
        state.lastQx = null;
        state.surface.style.removeProperty("--glint-x");
      }
      if (state.lastQy !== null) {
        state.lastQy = null;
        state.surface.style.removeProperty("--glint-y");
      }
    };

    const stepGlints = (now) => {
      const dt = lastGlintTs ? Math.min(0.05, Math.max(0.001, (now - lastGlintTs) * 0.001)) : 1 / 60;
      lastGlintTs = now;

      for (const state of activeGlints) {
        const speed = state.hovering ? FOLLOW_SPEED : RETURN_SPEED;
        const factor = 1 - Math.exp(-speed * dt);
        const dx = state.targetX - state.currentX;
        const dy = state.targetY - state.currentY;

        if (Math.abs(dx) < SETTLE_EPS && Math.abs(dy) < SETTLE_EPS) {
          state.currentX = state.targetX;
          state.currentY = state.targetY;
          if (!state.hovering) {
            clearGlintVars(state);
          } else {
            writeGlintVars(state, state.currentX, state.currentY);
          }
          activeGlints.delete(state);
          continue;
        }

        state.currentX += dx * factor;
        state.currentY += dy * factor;
        writeGlintVars(state, state.currentX, state.currentY);
      }

      if (activeGlints.size > 0) {
        glintRaf = requestAnimationFrame(stepGlints);
      } else {
        glintRaf = 0;
        lastGlintTs = 0;
      }
    };

    const scheduleGlint = (state) => {
      activeGlints.add(state);
      if (!glintRaf) {
        lastGlintTs = 0;
        glintRaf = requestAnimationFrame(stepGlints);
      }
    };

    const revealScrolledPast = () => {
      revealSweepRaf = 0;
      if (!hasPendingReveals()) return;
      const vh = window.innerHeight;
      const atBottom = window.scrollY > 0 && vh + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (window.scrollY <= 40 && !atBottom) return;
      // 仅在仍存在未显示节点且带滚动偏移或到达页尾时批量读取一次，确保全部区块触发并及时释放 Observer
      const passed = [];
      for (const item of revealItems) {
        if (item.classList.contains("is-visible")) continue;
        const rect = item.getBoundingClientRect();
        if (rect.bottom <= 0 || (atBottom && rect.top < vh)) {
          passed.push(item);
        }
      }
      for (const item of passed) {
        markItemVisible(item);
      }
    };

    const schedulePassedRevealSweep = () => {
      if (hasPendingReveals() && !revealSweepRaf) {
        revealSweepRaf = requestAnimationFrame(revealScrolledPast);
      }
    };

    const teardownEffects = () => {
      clearTimeout(scrollSweepTimer);
      cancelAnimationFrame(revealSweepRaf);
      revealSweepRaf = 0;
      hasPendingReveals = () => false;
      markItemVisible = (item) => item.classList.add("is-visible");
      stopGlintLoop();
      glintStates.length = 0;
      effectCleanups.forEach((cleanup) => cleanup());
      effectCleanups = [];
    };

    const setupEffects = () => {
      teardownEffects();

      if (reducedMotion.matches) {
        revealItems.forEach((item) => item.classList.add("is-visible"));
        return;
      }

      if (typeof IntersectionObserver === "function") {
        const heroRemaining = new Set();
        const bodyRemaining = new Set();
        let heroObserver = null;
        let observer = null;

        hasPendingReveals = () => heroRemaining.size > 0 || bodyRemaining.size > 0;

        markItemVisible = (item) => {
          item.classList.add("is-visible");
          if (heroObserver && heroRemaining.delete(item)) {
            heroObserver.unobserve(item);
            if (heroRemaining.size === 0) {
              heroObserver.disconnect();
              heroObserver = null;
            }
          }
          if (observer && bodyRemaining.delete(item)) {
            observer.unobserve(item);
            if (bodyRemaining.size === 0) {
              observer.disconnect();
              observer = null;
            }
          }
          if (!hasPendingReveals()) {
            clearTimeout(scrollSweepTimer);
          }
        };

        const onIntersect = (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting || entry.boundingClientRect.bottom <= 0) {
              markItemVisible(entry.target);
            }
          }
        };

        for (const item of revealItems) {
          if (item.classList.contains("is-visible")) continue;
          if (item.closest(".hero")) {
            if (!heroObserver) {
              heroObserver = new IntersectionObserver(onIntersect, { rootMargin: "0px", threshold: 0.01 });
            }
            heroRemaining.add(item);
            heroObserver.observe(item);
          } else {
            if (!observer) {
              observer = new IntersectionObserver(onIntersect, {
                rootMargin: "0px 0px -4% 0px",
                threshold: 0.01
              });
            }
            bodyRemaining.add(item);
            observer.observe(item);
          }
        }
        schedulePassedRevealSweep();

        effectCleanups.push(() => {
          heroRemaining.clear();
          bodyRemaining.clear();
          heroObserver?.disconnect();
          observer?.disconnect();
          heroObserver = null;
          observer = null;
        });
      } else {
        revealItems.forEach((item) => item.classList.add("is-visible"));
      }

      if (!finePointer.matches || glintTargets.length === 0) return;

      const onResize = () => {
        layoutEpoch += 1;
      };
      window.addEventListener("resize", onResize, { passive: true });
      effectCleanups.push(() => window.removeEventListener("resize", onResize));

      for (const surface of glintTargets) {
        const state = {
          surface,
          rect: null,
          rectEpoch: -1,
          hovering: false,
          currentX: REST_X,
          currentY: REST_Y,
          targetX: REST_X,
          targetY: REST_Y,
          lastQx: null,
          lastQy: null
        };
        glintStates.push(state);

        const updateTargetFromEvent = (event) => {
          if (!state.rect || state.rectEpoch !== layoutEpoch) {
            state.rect = surface.getBoundingClientRect();
            state.rectEpoch = layoutEpoch;
          }
          state.targetX = ((event.clientX - state.rect.left) / Math.max(state.rect.width, 1)) * 100;
          state.targetY = ((event.clientY - state.rect.top) / Math.max(state.rect.height, 1)) * 100;
          scheduleGlint(state);
        };

        const onEnter = (event) => {
          state.hovering = true;
          state.rect = surface.getBoundingClientRect();
          state.rectEpoch = layoutEpoch;
          updateTargetFromEvent(event);
        };

        const onMove = (event) => {
          state.hovering = true;
          updateTargetFromEvent(event);
        };

        const onLeave = () => {
          state.hovering = false;
          state.rect = null;
          state.targetX = REST_X;
          state.targetY = REST_Y;
          scheduleGlint(state);
        };

        surface.addEventListener("pointerenter", onEnter, { passive: true });
        surface.addEventListener("pointermove", onMove, { passive: true });
        surface.addEventListener("pointerleave", onLeave, { passive: true });
        surface.addEventListener("pointercancel", onLeave, { passive: true });

        effectCleanups.push(() => {
          surface.removeEventListener("pointerenter", onEnter);
          surface.removeEventListener("pointermove", onMove);
          surface.removeEventListener("pointerleave", onLeave);
          surface.removeEventListener("pointercancel", onLeave);
          clearGlintVars(state);
        });
      }

      const resetAllGlints = () => {
        for (const state of glintStates) {
          if (state.hovering) {
            state.hovering = false;
            state.rect = null;
            state.targetX = REST_X;
            state.targetY = REST_Y;
            scheduleGlint(state);
          }
        }
      };

      window.addEventListener("blur", resetAllGlints);
      effectCleanups.push(() => window.removeEventListener("blur", resetAllGlints));
    };

    handleRouteSync = () => {
      layoutEpoch += 1;
      syncScrollState();
      for (const state of glintStates) {
        state.hovering = false;
        state.rect = null;
        state.currentX = REST_X;
        state.currentY = REST_Y;
        state.targetX = REST_X;
        state.targetY = REST_Y;
        clearGlintVars(state);
      }
      stopGlintLoop();
      schedulePassedRevealSweep();
    };

    const onMediaChange = () => setupEffects();

    syncScrollState();
    setupEffects();
    window.addEventListener("scroll", onScroll, { passive: true });
    reducedMotion.addEventListener("change", onMediaChange);
    finePointer.addEventListener("change", onMediaChange);

    return () => {
      handleRouteSync = null;
      cancelAnimationFrame(scrollRaf);
      teardownEffects();
      window.removeEventListener("scroll", onScroll);
      reducedMotion.removeEventListener("change", onMediaChange);
      finePointer.removeEventListener("change", onMediaChange);
    };
  });
</script>
