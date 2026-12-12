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
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)");
    const hoverCapable = window.matchMedia("(hover: hover)");

    const REST_X = 22;
    const REST_Y = 6;
    const FOLLOW_OMEGA = 22;
    const RETURN_OMEGA = 8.5;
    const SETTLE_EPS = 0.04;
    const SETTLE_VEL_EPS = 0.4;

    let header = null;
    let revealItems = [];
    let glintTargets = [];
    let scrollRaf = 0;
    let revealSweepRaf = 0;
    let scrollSweepTimer = 0;
    let glintRaf = 0;
    let lastGlintTs = 0;
    let layoutEpoch = 0;
    let isScrolled = false;
    let effectCleanups = [];
    let hasPendingReveals = () => false;
    let markItemVisible = (item) => item.classList.add("is-visible");
    const activeGlints = new Set();
    const glintStates = [];
    const settleCleanups = new Map();

    const parseDelayMs = (value) => {
      if (!value) return 0;
      const trimmed = value.trim();
      if (trimmed.endsWith("ms")) return Math.max(0, parseFloat(trimmed) || 0);
      if (trimmed.endsWith("s")) return Math.max(0, (parseFloat(trimmed) || 0) * 1000);
      return Math.max(0, parseFloat(trimmed) || 0);
    };

    const scheduleSettle = (item) => {
      if (item.classList.contains("is-settled") || settleCleanups.has(item)) return;
      if (reducedMotion.matches) {
        item.classList.add("is-settled");
        return;
      }
      const delayMs = parseDelayMs(item.style.getPropertyValue("--reveal-delay"));
      let done = false;
      let timer = 0;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        item.removeEventListener("transitionend", onTransitionEnd);
        settleCleanups.delete(item);
        if (item.isConnected) {
          item.classList.add("is-settled");
        }
      };
      const onTransitionEnd = (event) => {
        // 仅监听 opacity 过渡完成，避免鼠标提前悬停触发 transform 时误判入场结束
        if (event.target === item && event.propertyName === "opacity") {
          finish();
        }
      };
      item.addEventListener("transitionend", onTransitionEnd);
      timer = setTimeout(finish, delayMs + 520);
      settleCleanups.set(item, () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        item.removeEventListener("transitionend", onTransitionEnd);
      });
    };

    const queryTargets = () => {
      header = document.querySelector(".site-header");
      revealItems = Array.from(new Set(document.querySelectorAll("[data-reveal]")));
      glintTargets = Array.from(
        new Set(document.querySelectorAll(".hero-card, .glass-card--interactive, .legend"))
      );
      isScrolled = header?.classList.contains("is-scrolled") ?? false;
    };

    const targetsChanged = () => {
      if (header !== document.querySelector(".site-header")) return true;
      const nextReveals = document.querySelectorAll("[data-reveal]");
      if (nextReveals.length !== revealItems.length) return true;
      for (let i = 0; i < nextReveals.length; i += 1) {
        if (nextReveals[i] !== revealItems[i]) return true;
      }
      const nextGlints = document.querySelectorAll(".hero-card, .glass-card--interactive, .legend");
      if (nextGlints.length !== glintTargets.length) return true;
      for (let i = 0; i < nextGlints.length; i += 1) {
        if (nextGlints[i] !== glintTargets[i]) return true;
      }
      return false;
    };

    const syncScrollState = () => {
      if (scrollRaf) {
        cancelAnimationFrame(scrollRaf);
        scrollRaf = 0;
      }
      const nextScrolled = window.scrollY > 12;
      if (nextScrolled !== isScrolled) {
        isScrolled = nextScrolled;
        header?.classList.toggle("is-scrolled", nextScrolled);
      }
    };

    const onScroll = () => {
      layoutEpoch += 1;
      if (header && !scrollRaf) {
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
        if (!state.surface.isConnected) {
          activeGlints.delete(state);
          continue;
        }
        // 使用临界阻尼弹簧保持 pointerleave 退出时的速度连续性，避免首帧突兀回弹
        const omega = state.hovering ? FOLLOW_OMEGA : RETURN_OMEGA;
        const dx = state.currentX - state.targetX;
        const dy = state.currentY - state.targetY;
        const exp = Math.exp(-omega * dt);
        const nextX = state.targetX + (dx + (state.vx + omega * dx) * dt) * exp;
        const nextY = state.targetY + (dy + (state.vy + omega * dy) * dt) * exp;
        state.vx = (state.vx - omega * (state.vx + omega * dx) * dt) * exp;
        state.vy = (state.vy - omega * (state.vy + omega * dy) * dt) * exp;
        state.currentX = nextX;
        state.currentY = nextY;

        if (
          Math.abs(state.targetX - state.currentX) < SETTLE_EPS &&
          Math.abs(state.targetY - state.currentY) < SETTLE_EPS &&
          Math.abs(state.vx) < SETTLE_VEL_EPS &&
          Math.abs(state.vy) < SETTLE_VEL_EPS
        ) {
          state.currentX = state.targetX;
          state.currentY = state.targetY;
          state.vx = 0;
          state.vy = 0;
          if (!state.hovering) {
            clearGlintVars(state);
          } else {
            writeGlintVars(state, state.currentX, state.currentY);
          }
          activeGlints.delete(state);
          continue;
        }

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
      const atBottom = vh + window.scrollY >= document.documentElement.scrollHeight - 2;
      let hashTarget = null;
      if (window.location.hash.length > 1) {
        try {
          const rawId = decodeURIComponent(window.location.hash.slice(1));
          hashTarget = document.getElementById(rawId)?.closest("[data-reveal]") ?? null;
        } catch {
          hashTarget = null;
        }
      }
      if (window.scrollY <= 40 && !atBottom && !hashTarget) return;
      // 仅在仍存在未显示节点且带滚动偏移/锚点/页尾时批量读取一次，确保快速滚动与锚点跳转不漏显
      const passed = [];
      for (const item of revealItems) {
        if (item.classList.contains("is-visible")) continue;
        if (item === hashTarget) {
          passed.push(item);
          continue;
        }
        const rect = item.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top < vh * 0.96 || (atBottom && rect.top < vh)) {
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
      for (const cleanup of settleCleanups.values()) cleanup();
      settleCleanups.clear();
      effectCleanups.forEach((cleanup) => cleanup());
      effectCleanups = [];
    };

    const setupEffects = () => {
      teardownEffects();

      if (reducedMotion.matches) {
        revealItems.forEach((item) => item.classList.add("is-visible", "is-settled"));
        return;
      }

      if (typeof IntersectionObserver === "function") {
        const heroRemaining = new Set();
        const bodyRemaining = new Set();
        let heroObserver = null;
        let observer = null;
        let focusListenerActive = false;

        hasPendingReveals = () => heroRemaining.size > 0 || bodyRemaining.size > 0;

        const onFocusIn = (event) => {
          if (!hasPendingReveals()) return;
          const revealHost = event.target instanceof Element ? event.target.closest("[data-reveal]") : null;
          if (revealHost && !revealHost.classList.contains("is-visible")) {
            markItemVisible(revealHost);
          }
        };

        markItemVisible = (item) => {
          item.classList.add("is-visible");
          scheduleSettle(item);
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
            if (focusListenerActive) {
              document.removeEventListener("focusin", onFocusIn);
              focusListenerActive = false;
            }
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
          if (item.classList.contains("is-visible")) {
            scheduleSettle(item);
            continue;
          }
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
        if (hasPendingReveals()) {
          document.addEventListener("focusin", onFocusIn, { passive: true });
          focusListenerActive = true;
        }
        schedulePassedRevealSweep();

        effectCleanups.push(() => {
          heroRemaining.clear();
          bodyRemaining.clear();
          heroObserver?.disconnect();
          observer?.disconnect();
          heroObserver = null;
          observer = null;
          if (focusListenerActive) {
            document.removeEventListener("focusin", onFocusIn);
            focusListenerActive = false;
          }
        });
      } else {
        revealItems.forEach((item) => item.classList.add("is-visible", "is-settled"));
      }

      const onResize = () => {
        layoutEpoch += 1;
        if (hasPendingReveals()) {
          schedulePassedRevealSweep();
        }
      };
      window.addEventListener("resize", onResize, { passive: true });
      effectCleanups.push(() => window.removeEventListener("resize", onResize));

      if (!finePointer.matches || !hoverCapable.matches || glintTargets.length === 0) return;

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
          vx: 0,
          vy: 0,
          lastQx: null,
          lastQy: null
        };
        glintStates.push(state);

        const updateTargetFromEvent = (event) => {
          if (!state.rect || state.rectEpoch !== layoutEpoch) {
            state.rect = surface.getBoundingClientRect();
            state.rectEpoch = layoutEpoch;
          }
          const rawX = ((event.clientX - state.rect.left) / Math.max(state.rect.width, 1)) * 100;
          const rawY = ((event.clientY - state.rect.top) / Math.max(state.rect.height, 1)) * 100;
          state.targetX = Math.min(100, Math.max(0, rawX));
          state.targetY = Math.min(100, Math.max(0, rawY));
          scheduleGlint(state);
        };

        const onEnter = (event) => {
          if (event.pointerType === "touch") return;
          state.hovering = true;
          state.rect = surface.getBoundingClientRect();
          state.rectEpoch = layoutEpoch;
          updateTargetFromEvent(event);
        };

        const onMove = (event) => {
          if (event.pointerType === "touch") return;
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

      const settleAllGlintsImmediately = () => {
        if (!document.hidden) return;
        for (const state of glintStates) {
          state.hovering = false;
          state.rect = null;
          state.currentX = REST_X;
          state.currentY = REST_Y;
          state.targetX = REST_X;
          state.targetY = REST_Y;
          state.vx = 0;
          state.vy = 0;
          clearGlintVars(state);
        }
        stopGlintLoop();
      };

      window.addEventListener("blur", resetAllGlints);
      document.addEventListener("visibilitychange", settleAllGlintsImmediately);
      effectCleanups.push(() => {
        window.removeEventListener("blur", resetAllGlints);
        document.removeEventListener("visibilitychange", settleAllGlintsImmediately);
      });
    };

    handleRouteSync = () => {
      layoutEpoch += 1;
      if (targetsChanged()) {
        queryTargets();
        syncScrollState();
        setupEffects();
        return;
      }
      syncScrollState();
      for (const state of glintStates) {
        state.hovering = false;
        state.rect = null;
        state.currentX = REST_X;
        state.currentY = REST_Y;
        state.targetX = REST_X;
        state.targetY = REST_Y;
        state.vx = 0;
        state.vy = 0;
        clearGlintVars(state);
      }
      stopGlintLoop();
      schedulePassedRevealSweep();
    };

    const onHashChange = () => {
      layoutEpoch += 1;
      schedulePassedRevealSweep();
    };

    const onMediaChange = () => setupEffects();

    queryTargets();
    syncScrollState();
    setupEffects();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onHashChange, { passive: true });
    reducedMotion.addEventListener("change", onMediaChange);
    finePointer.addEventListener("change", onMediaChange);
    hoverCapable.addEventListener("change", onMediaChange);

    return () => {
      handleRouteSync = null;
      cancelAnimationFrame(scrollRaf);
      teardownEffects();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onHashChange);
      reducedMotion.removeEventListener("change", onMediaChange);
      finePointer.removeEventListener("change", onMediaChange);
      hoverCapable.removeEventListener("change", onMediaChange);
    };
  });
</script>
