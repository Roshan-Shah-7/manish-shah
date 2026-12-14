/* Home page opening animation.
   After the intro finishes, the name, tagline and photos slide in.
   Pressing the replay button runs the same animation again. */
  import type { gsap as gsapValue } from "gsap";

  type GsapInstance = typeof gsapValue;
  type GsapTimeline = ReturnType<GsapInstance["timeline"]>;

  (() => {
    const root = document.documentElement;
    const hero = document.querySelector<HTMLElement>("[data-hero]");
    if (!hero) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      root.classList.remove("hero-anim");
      return;
    }

    const tagline = hero.querySelector<HTMLElement>(".hero-tagline");
    const name = hero.querySelector<HTMLElement>(".hero-name");
    const divider = hero.querySelector<HTMLElement>(".hero-divider");
    const mastheadIntro = hero.querySelector<HTMLElement>(
      ".hero-masthead-intro",
    );
    const media = hero.querySelector<HTMLElement>(".hero-figure");
    const mediaImages = hero.querySelectorAll<HTMLElement>(".hero-figure-img");

    let gsapPromise: Promise<GsapInstance | null> | null = null;
    let timeline: GsapTimeline | null = null;
    let heroFallback = 0;
    let cycle = 0;
    let playedCycle = -1;

    function loadGsap(): Promise<GsapInstance | null> {
      if (!gsapPromise) {
        gsapPromise = import("gsap")
          .then((module) => module.gsap || module.default || null)
          .catch(() => {
            gsapPromise = null;
            return null;
          });
      }

      return gsapPromise;
    }

    async function reveal(): Promise<void> {
      if (heroFallback) {
        window.clearTimeout(heroFallback);
        heroFallback = 0;
      }

      const gsap = await loadGsap();

      if (!gsap) {
        root.classList.remove("hero-anim");
        return;
      }

      if (timeline) timeline.kill();

      const nextTimeline = gsap.timeline({
        paused: true,
        defaults: { ease: "power4.out" },
      });
      timeline = nextTimeline;

      if (media) {
        gsap.set(media, {
          visibility: "visible",
          clipPath: "inset(0 0 100% 0)",
        });
        nextTimeline.to(
          media,
          {
            clipPath: "inset(0 0 0% 0)",
            duration: 1,
            ease: "power3.inOut",
          },
          0,
        );
        // Remove the temporary reveal mask once the photos are in.
        nextTimeline.set(media, { clearProps: "clipPath" }, 1);
      }

      // Name, tagline and divider entrance.
      if (tagline) {
        gsap.set(tagline, { visibility: "visible" });
        nextTimeline.fromTo(
          tagline,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: "power4.out" },
          0.05,
        );
      }

      if (name) {
        gsap.set(name, { visibility: "visible" });
        nextTimeline.fromTo(
          name,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, ease: "power4.out" },
          0.1,
        );
      }

      if (divider) {
        gsap.set(divider, { visibility: "visible" });
        nextTimeline.fromTo(
          divider,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.7, ease: "power3.inOut" },
          0.2,
        );
      }

      if (mastheadIntro) {
        gsap.set(mastheadIntro, { visibility: "visible" });
        nextTimeline.fromTo(
          mastheadIntro,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, ease: "power4.out" },
          0.25,
        );
      }

      root.classList.remove("hero-anim");
      nextTimeline.play(0);
    }

    function handleReveal(): void {
      if (playedCycle === cycle) return;
      playedCycle = cycle;
      void reveal();
    }

    function resetHero(): void {
      const animated = [
        tagline,
        name,
        divider,
        mastheadIntro,
        media,
        ...mediaImages,
      ].filter((element): element is HTMLElement => element !== null);

      animated.forEach((element) => {
        element.style.removeProperty("visibility");
        element.style.removeProperty("opacity");
        element.style.removeProperty("transform");
        element.style.removeProperty("clip-path");
      });
    }

    document.addEventListener("ms:intro-start", () => {
      cycle += 1;

      if (timeline) {
        timeline.kill();
        timeline = null;
      }

      // Reset everything so a replay starts from the same beginning.
      resetHero();
      root.classList.add("hero-anim");

      if (heroFallback) window.clearTimeout(heroFallback);
      heroFallback = window.setTimeout(() => {
        heroFallback = 0;
        root.classList.remove("hero-anim");
      }, 7000);
    });
    document.addEventListener("ms:intro-reveal", handleReveal);
    document.addEventListener("ms:intro-complete", handleReveal);

    const introState = root.dataset.intro;
    if (introState !== "pending" && introState !== "playing") {
      playedCycle = cycle;
      void reveal();
    }
  })();
