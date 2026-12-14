/* Gallery viewer and wall movement.
   Clicking a photo makes that same photo grow out of its grid spot to
   fill the screen, while everything behind a blurred dark backdrop
   softens. Clicking away (or pressing Esc) shrinks it back home.
   Arrow keys and the side buttons move between photos.
   While scrolling the wall, each photo also drifts slowly inside its
   frame (parallax). People who prefer less movement get a simple fade. */
(() => {
  const lightbox = document.querySelector<HTMLElement>("[data-gallery-lightbox]");
  const photo = lightbox?.querySelector<HTMLImageElement>("[data-lightbox-photo]");
  const count = lightbox?.querySelector<HTMLElement>("[data-lightbox-count]");
  const closeBtn = lightbox?.querySelector<HTMLButtonElement>("[data-lightbox-close-btn]");
  if (!lightbox || !photo || !count || !closeBtn) return;

  const items = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-gallery-item]")
  );
  const thumbs = items
    .map((item) => item.querySelector<HTMLImageElement>("img"))
    .filter((img): img is HTMLImageElement => img !== null);
  if (!items.length || thumbs.length !== items.length) return;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
  const OPEN_MS = 750;
  const CLOSE_MS = 650;

  type Rect = { left: number; top: number; width: number; height: number };

  let current = -1;
  let busy = false;
  let lastFocus: HTMLElement | null = null;
  let previousOverflow = "";
  // Each thumbnail's parallax tween, so we can retire the crop-scale on
  // the photo being opened/closed (see uncropThumbnail).
  const parallaxTweens = new Map<HTMLElement, { kill: () => void }>();

  /* The wall parallax keeps photos scaled up inside their frames, which
     crops their edges. While a photo is being opened or landed back into
     its slot, smoothly return its thumbnail to scale 1 (whole image) so
     the moving photo and the slot always agree — no crop, no snap. */
  const uncropThumbnail = (index: number, duration: number) => {
    const img = thumbs[index];
    if (!img) return;
    parallaxTweens.get(img)?.kill();
    parallaxTweens.delete(img);
    const fromTransform = getComputedStyle(img).transform;
    if (fromTransform === "none") {
      img.style.transform = "none";
      return;
    }
    const anim = img.animate(
      [{ transform: fromTransform }, { transform: "none" }],
      { duration, easing: EASING, fill: "forwards" }
    );
    anim.onfinish = () => {
      img.style.transform = "none";
      anim.cancel();
    };
  };

  const lockScroll = () => {
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
  };
  const unlockScroll = () => {
    document.documentElement.style.overflow = previousOverflow;
  };

  const rectStyle = (r: Rect) => ({
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
  });

  // The button's box (not the parallax-scaled <img> inside it), so the
  // growing photo starts exactly where the thumbnail sits.
  const thumbRect = (index: number): Rect => {
    const r = items[index].getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  };

  // Biggest centred version of this photo that fits the screen.
  const targetRectFor = (from: Rect): Rect => {
    const maxW = Math.min(window.innerWidth * 0.94, 1240);
    const maxH = window.innerHeight * 0.9;
    const scale = Math.min(maxW / from.width, maxH / from.height);
    const width = from.width * scale;
    const height = from.height * scale;
    return {
      left: (window.innerWidth - width) / 2,
      top: (window.innerHeight - height) / 2,
      width,
      height,
    };
  };

  const loadIntoViewer = (index: number) => {
    const img = thumbs[index];
    photo.src = img.currentSrc || img.src;
    photo.alt = img.alt;
    count.textContent = `${index + 1} / ${items.length}`;
    // Warm up the neighbours so arrowing through feels instant.
    [index - 1, index + 1].forEach((neighbour) => {
      const target = thumbs[(neighbour + items.length) % items.length];
      if (target) new Image().src = target.currentSrc || target.src;
    });
  };

  function open(index: number): void {
    if (busy || current >= 0) return;
    current = index;
    lastFocus = items[index];
    lockScroll();
    loadIntoViewer(index);
    // The slot underneath returns to the whole image as this one grows.
    uncropThumbnail(index, reducedMotion ? 0 : OPEN_MS);
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add("is-open"));
    closeBtn.focus({ preventScroll: true });

    const from = thumbRect(index);
    const to = targetRectFor(from);
    photo.getAnimations().forEach((a) => a.cancel());
    Object.assign(photo.style, rectStyle(reducedMotion ? to : from));
    photo.style.opacity = "1";
    photo.style.display = "block";

    if (reducedMotion) return;

    busy = true;
    const anim = photo.animate([rectStyle(from), rectStyle(to)], {
      duration: OPEN_MS,
      easing: EASING,
      fill: "forwards",
    });
    anim.onfinish = () => {
      busy = false;
    };
  }

  function close(): void {
    if (busy || current < 0) return;

    // Land on a whole, uncropped thumbnail — in sync with the shrink.
    uncropThumbnail(current, reducedMotion ? 0 : CLOSE_MS);

    if (reducedMotion) {
      lightbox.classList.remove("is-open");
      photo.style.opacity = "0";
      window.setTimeout(() => {
        lightbox.hidden = true;
        photo.style.display = "none";
        current = -1;
        unlockScroll();
        lastFocus?.focus({ preventScroll: true });
      }, 50);
      return;
    }

    const from = photo.getBoundingClientRect();
    const back = thumbRect(current);
    lightbox.classList.remove("is-open");

    busy = true;
    const anim = photo.animate(
      [rectStyle(from), rectStyle(back)],
      { duration: CLOSE_MS, easing: EASING, fill: "forwards" }
    );
    anim.onfinish = () => {
      photo.getAnimations().forEach((a) => a.cancel());
      photo.style.display = "none";
      lightbox.hidden = true;
      current = -1;
      busy = false;
      unlockScroll();
      lastFocus?.focus({ preventScroll: true });
    };
  }

  function navigate(step: number): void {
    if (busy || current < 0) return;
    const next = (current + step + items.length) % items.length;
    current = next;

    if (reducedMotion) {
      loadIntoViewer(next);
      const to = targetRectFor(thumbRect(next));
      Object.assign(photo.style, rectStyle(to));
      return;
    }

    busy = true;
    const fadeOut = photo.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 180,
      easing: "ease-out",
      fill: "forwards",
    });
    fadeOut.onfinish = () => {
      loadIntoViewer(next);
      photo.getAnimations().forEach((a) => a.cancel());
      Object.assign(photo.style, rectStyle(targetRectFor(thumbRect(next))));
      photo.style.opacity = "0";
      const fadeIn = photo.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 280,
        easing: EASING,
        fill: "forwards",
      });
      fadeIn.onfinish = () => {
        fadeIn.cancel();
        photo.style.opacity = "1";
        busy = false;
      };
    };
  }

  items.forEach((item, index) => {
    item.addEventListener("click", () => open(index));
  });

  lightbox
    .querySelectorAll("[data-lightbox-close]")
    .forEach((el) => el.addEventListener("click", close));
  closeBtn.addEventListener("click", close);
  lightbox
    .querySelector("[data-lightbox-prev]")
    ?.addEventListener("click", () => navigate(-1));
  lightbox
    .querySelector("[data-lightbox-next]")
    ?.addEventListener("click", () => navigate(1));

  document.addEventListener("keydown", (event) => {
    if (current < 0 || lightbox.hidden) return;
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") navigate(-1);
    if (event.key === "ArrowRight") navigate(1);
  });

  /* Parallax: each photo drifts slowly inside its frame while scrolling,
     so the wall feels alive. The photo is scaled up a little first, so
     no edges ever show while it moves. */
  if (!reducedMotion) {
    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      gsap.registerPlugin(ScrollTrigger);
      document
        .querySelectorAll<HTMLElement>("[data-gallery-item]")
        .forEach((item) => {
          const img = item.querySelector("img");
          if (!img) return;
          gsap.set(img, { scale: 1.15 });
          const tween = gsap.fromTo(
            img,
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: "none",
              scrollTrigger: {
                trigger: item,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
          parallaxTweens.set(img, tween);
        });
    })();
  }
})();
