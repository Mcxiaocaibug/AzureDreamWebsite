<script>
  import { onMount } from "svelte";

  onMount(() => {
    const header = document.querySelector(".site-header");
    const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));
    const glintTargets = Array.from(document.querySelectorAll(".hero-card, .glass-card--interactive, .legend"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)");
    const cleanups = [];
    let frame = 0;
    let isScrolled = false;

    const updateScrollState = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const nextScrolled = window.scrollY > 12;
        if (nextScrolled !== isScrolled) {
          isScrolled = nextScrolled;
          header?.classList.toggle("is-scrolled", nextScrolled);
        }
      });
    };

    if (!reducedMotion.matches) {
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
      const observer = observeReveal("0px 0px -5%", 0.04);

      revealItems.forEach((item) => {
        (item.closest(".hero") ? heroObserver : observer).observe(item);
      });

      cleanups.push(() => {
        heroObserver.disconnect();
        observer.disconnect();
      });

      if (finePointer.matches) {
        glintTargets.forEach((surface) => {
          let rect = null;
          let glintRaf = 0;

          const onEnter = () => {
            rect = surface.getBoundingClientRect();
          };
          const onMove = (event) => {
            if (!rect) rect = surface.getBoundingClientRect();
            const clientX = event.clientX;
            const clientY = event.clientY;
            cancelAnimationFrame(glintRaf);
            glintRaf = requestAnimationFrame(() => {
              const x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 100;
              const y = ((clientY - rect.top) / Math.max(rect.height, 1)) * 100;
              surface.style.setProperty("--glint-x", `${x.toFixed(1)}%`);
              surface.style.setProperty("--glint-y", `${y.toFixed(1)}%`);
            });
          };
          const onLeave = () => {
            rect = null;
            cancelAnimationFrame(glintRaf);
            surface.style.removeProperty("--glint-x");
            surface.style.removeProperty("--glint-y");
          };

          surface.addEventListener("pointerenter", onEnter, { passive: true });
          surface.addEventListener("pointermove", onMove, { passive: true });
          surface.addEventListener("pointerleave", onLeave);
          cleanups.push(() => {
            cancelAnimationFrame(glintRaf);
            surface.removeEventListener("pointerenter", onEnter);
            surface.removeEventListener("pointermove", onMove);
            surface.removeEventListener("pointerleave", onLeave);
          });
        });
      }
    } else {
      revealItems.forEach((item) => item.classList.add("is-visible"));
    }

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      cleanups.forEach((cleanup) => cleanup());
      window.removeEventListener("scroll", updateScrollState);
    };
  });
</script>
