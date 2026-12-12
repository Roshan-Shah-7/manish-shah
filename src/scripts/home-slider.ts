/* Hero image slider (autoplay, swipe, zoom) — extracted from src/pages/index.astro */
  (() => {
    const figureElement = document.querySelector<HTMLElement>(".hero-figure");
    if (!figureElement) return;

    const sliderFigure: HTMLElement = figureElement;

    const slides = Array.from(
      sliderFigure.querySelectorAll<HTMLElement>("[data-hero-slide]"),
    );

    if (!slides.length) return;

    const DURATION = 6000;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let index = 0;
    let timer = 0;
    let startStamp = 0;
    let remaining = DURATION;
    let autoplay = false;
    let paused = false;
    let previousTimer = 0;
    const zoomAnims = new Map<number, Animation>();

    function animateZoom(slideIndex: number): void {
      if (reducedMotion) return;
      const image = slides[slideIndex]?.querySelector<HTMLElement>(
        ".hero-figure-img",
      );
      if (!image) return;
      zoomAnims.get(slideIndex)?.cancel();
      const animation = image.animate(
        [{ transform: "scale(1.05)" }, { transform: "scale(1)" }],
        {
          duration: 6000,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
        },
      );
      zoomAnims.set(slideIndex, animation);
    }

    function render(): void {
      const previous = slides.findIndex((slide) =>
        slide.classList.contains("is-active"),
      );

      slides.forEach((slide) => slide.classList.remove("is-prev"));

      if (previous >= 0 && previous !== index) {
        slides[previous].classList.add("is-prev");

        if (previousTimer) window.clearTimeout(previousTimer);

        // Freeze the outgoing frame through the fade, then reset it unseen.
        const outgoingZoom = zoomAnims.get(previous);
        previousTimer = window.setTimeout(() => {
          slides.forEach((slide) => slide.classList.remove("is-prev"));
          if (outgoingZoom) {
            outgoingZoom.cancel();
            zoomAnims.delete(previous);
          }
          previousTimer = 0;
        }, 1150);
      }

      slides.forEach((slide, i) => {
        const active = i === index;
        slide.classList.toggle("is-active", active);
        if (active) {
          slide.removeAttribute("aria-hidden");
        } else {
          slide.setAttribute("aria-hidden", "true");
        }
      });

      animateZoom(index);
    }

    function clearTimer(): void {
      if (timer) {
        window.clearTimeout(timer);
        timer = 0;
      }
    }

    function schedule(): void {
      clearTimer();
      if (!autoplay || paused || reducedMotion) return;
      startStamp = Date.now();
      timer = window.setTimeout(() => {
        goTo(index + 1);
      }, remaining);
    }

    function pause(): void {
      if (paused) return;
      paused = true;
      if (timer) {
        remaining = Math.max(0, remaining - (Date.now() - startStamp));
        clearTimer();
      }
    }

    function resume(): void {
      if (!paused) return;
      paused = false;
      schedule();
    }

    function goTo(nextIndex: number): void {
      const total = slides.length;
      index = ((nextIndex % total) + total) % total;
      remaining = DURATION;
      render();
      schedule();
    }

    function startAutoplay(): void {
      if (reducedMotion || autoplay) return;
      autoplay = true;
      remaining = DURATION;
      schedule();
    }

    function restartActiveZoom(): void {
      animateZoom(index);
    }

    sliderFigure.addEventListener("mouseenter", pause);
    sliderFigure.addEventListener("mouseleave", resume);
    sliderFigure.addEventListener("focusin", pause);
    sliderFigure.addEventListener("focusout", (event) => {
      const next = event.relatedTarget;
      if (!(next instanceof Node) || !sliderFigure.contains(next)) resume();
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        pause();
      } else {
        resume();
      }
    });

    let pointerStartX: number | null = null;
    sliderFigure.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse") return;
      if ((event.target as HTMLElement).closest("button")) return;
      pointerStartX = event.clientX;
      pause();
    });
    sliderFigure.addEventListener("pointerup", (event) => {
      if (pointerStartX === null) return;
      const delta = event.clientX - pointerStartX;
      pointerStartX = null;
      if (Math.abs(delta) > 48) {
        goTo(index + (delta < 0 ? 1 : -1));
      }
      resume();
    });
    sliderFigure.addEventListener("pointercancel", () => {
      pointerStartX = null;
      resume();
    });

    document.addEventListener("ms:intro-start", () => {
      autoplay = false;
      clearTimer();
      goTo(0);
    });
    document.addEventListener("ms:intro-reveal", () => {
      restartActiveZoom();
      startAutoplay();
    });
    document.addEventListener("ms:intro-complete", startAutoplay);

    render();

    const introState = document.documentElement.dataset.intro;
    if (introState !== "pending" && introState !== "playing") {
      startAutoplay();
    }

    // Covers the hero fallback path, which reveals without an intro event.
    window.setTimeout(startAutoplay, 7000);
  })();
