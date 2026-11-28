<script>
  import { onMount } from "svelte";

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
    let glintRaf = 0;
    let lastGlintTs = 0;
    let layoutEpoch = 0;
    let isScrolled = header?.classList.contains("is-scrolled") ?? false;
    let effectCleanups = [];
    const activeGlints = new Set();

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
    };

    const stopGlintLoop = () => {
      cancelAnimationFrame(glintRaf);
      glintRaf = 0;
      lastGlintTs = 0;
      activeGlints.clear();
    };

    const stepGlints = (now) => {
      const dt = lastGlintTs ? Math.min(0.05, Math.max(0.001, (now - lastGlintTs) * 0.001)) : 1 / 60;
      lastGlintTs = now;

      for (const state of Array.from(activeGlints)) {
        const speed = state.hovering ? FOLLOW_SPEED : RETURN_SPEED;
        const factor = 1 - Math.exp(-speed * dt);
        const dx = state.targetX - state.currentX;
        const dy = state.targetY - state.currentY;

        if (Math.abs(dx) < SETTLE_EPS && Math.abs(dy) < SETTLE_EPS) {
          state.currentX = state.targetX;
          state.currentY = state.targetY;
          if (!state.hovering) {
            state.surface.style.removeProperty("--glint-x");
            state.surface.style.removeProperty("--glint-y");
            state.lastWrittenX = "";
            state.lastWrittenY = "";
          } else {
            state.writeVars(state.currentX, state.currentY);
          }
          activeGlints.delete(state);
          continue;
        }

        state.currentX += dx * factor;
        state.currentY += dy * factor;
        state.writeVars(state.currentX, state.currentY);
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

    const teardownEffects = () => {
      stopGlintLoop();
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
        const observeReveal = (rootMargin, threshold) =>
          new IntersectionObserver(
            (entries, obs) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  entry.target.classList.add("is-visible");
                  obs.unobserve(entry.target);
                }
              });
            },
            { rootMargin, threshold }
          );

        const heroObserver = observeReveal("0px", 0.01);
        const observer = observeReveal("0px 0px -4% 0px", 0.01);

        revealItems.forEach((item) => {
          if (!item.classList.contains("is-visible")) {
            (item.closest(".hero") ? heroObserver : observer).observe(item);
          }
        });

        effectCleanups.push(() => {
          heroObserver.disconnect();
          observer.disconnect();
        });
      } else {
        revealItems.forEach((item) => item.classList.add("is-visible"));
      }

      if (!finePointer.matches || glintTargets.length === 0) return;

      const glintStates = [];
      const onResize = () => {
        layoutEpoch += 1;
      };
      window.addEventListener("resize", onResize, { passive: true });
      effectCleanups.push(() => window.removeEventListener("resize", onResize));

      glintTargets.forEach((surface) => {
        const state = {
          surface,
          rect: null,
          rectEpoch: -1,
          hovering: false,
          currentX: REST_X,
          currentY: REST_Y,
          targetX: REST_X,
          targetY: REST_Y,
          lastWrittenX: "",
          lastWrittenY: "",
          writeVars(x, y) {
            const fx = `${x.toFixed(2)}%`;
            const fy = `${y.toFixed(2)}%`;
            if (fx !== this.lastWrittenX) {
              this.lastWrittenX = fx;
              surface.style.setProperty("--glint-x", fx);
            }
            if (fy !== this.lastWrittenY) {
              this.lastWrittenY = fy;
              surface.style.setProperty("--glint-y", fy);
            }
          }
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
          surface.style.removeProperty("--glint-x");
          surface.style.removeProperty("--glint-y");
        });
      });

      const onWindowBlur = () => {
        glintStates.forEach((state) => {
          if (state.hovering) {
            state.hovering = false;
            state.rect = null;
            state.targetX = REST_X;
            state.targetY = REST_Y;
            scheduleGlint(state);
          }
        });
      };
      window.addEventListener("blur", onWindowBlur);
      effectCleanups.push(() => window.removeEventListener("blur", onWindowBlur));
    };

    const onMediaChange = () => setupEffects();

    syncScrollState();
    setupEffects();
    window.addEventListener("scroll", onScroll, { passive: true });
    reducedMotion.addEventListener("change", onMediaChange);
    finePointer.addEventListener("change", onMediaChange);

    return () => {
      cancelAnimationFrame(scrollRaf);
      teardownEffects();
      window.removeEventListener("scroll", onScroll);
      reducedMotion.removeEventListener("change", onMediaChange);
      finePointer.removeEventListener("change", onMediaChange);
    };
  });
</script>
