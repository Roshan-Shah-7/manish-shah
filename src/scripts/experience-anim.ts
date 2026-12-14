/* Animations for the Experience page.
   Everything slides up gently when it appears. Photos also drift slowly
   inside their frames while you scroll (parallax). People who prefer
   less movement get no animation at all. */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const root = document.querySelector<HTMLElement>(".page-experience");
if (root && !root.dataset.gsEntranceBound) {
  root.dataset.gsEntranceBound = "true";

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (!reducedMotion) {
    gsap.registerPlugin(ScrollTrigger);

    const EASE = "power4.out";
    const slideVars = { y: 28, opacity: 0, duration: 0.85, ease: EASE };

    const slideUp = (
      targets: gsap.TweenTarget,
      trigger: gsap.TweenTarget,
      delay = 0,
      vars: gsap.TweenVars = {}
    ) =>
      gsap.from(targets, {
        ...slideVars,
        ...vars,
        delay,
        scrollTrigger: {
          trigger,
          start: "top 88%",
          once: true,
        },
      });

    /* 1. Page top: title, intro and button slide up one after another. */
    gsap
      .timeline({ defaults: { ease: EASE } })
      .from(".page-head .eyebrow-mist", { y: 18, opacity: 0, duration: 0.7 })
      .from(
        ".page-head h1",
        { y: 32, opacity: 0, duration: 0.9 },
        "-=0.45"
      )
      .from(
        ".page-head .page-intro",
        { y: 24, opacity: 0, duration: 0.8 },
        "-=0.55"
      )
      .from(
        ".page-head .opener-meta",
        { y: 18, opacity: 0, duration: 0.7 },
        "-=0.55"
      )
      .from(
        ".page-head .btn-cv",
        { y: 18, opacity: 0, duration: 0.7 },
        "-=0.5"
      )
      .from(
        ".rail-link",
        { x: -14, opacity: 0, duration: 0.6, stagger: 0.08 },
        "-=0.5"
      );

    /* 2. Each section heading slides up once when it appears. */
    gsap.utils.toArray<HTMLElement>(".exp-section > h2").forEach((h2) => {
      slideUp(h2, h2);
    });

    /* 3. Featured entries. The photo unclips and settles while the words
       beside it rise, then the serif pull-line arrives last. Afterwards
       the photo keeps drifting very slowly inside its frame as you scroll
       (parallax) — the frame is scaled up a little so no edges show. */
    gsap.utils.toArray<HTMLElement>(".featured-entry").forEach((entry) => {
      const media = entry.querySelector(".featured-media");
      const img = entry.querySelector(".featured-media img");
      const copyParts = entry.querySelectorAll(
        ".featured-domain, .featured-title, .featured-meta, .featured-desc"
      );
      const pull = entry.querySelector(".featured-pull");

      if (img) gsap.set(img, { scale: 1.15 });

      gsap
        .timeline({
          scrollTrigger: { trigger: entry, start: "top 82%", once: true },
          defaults: { ease: EASE },
        })
        .from(media, {
          clipPath: "inset(0 0 100% 0)",
          y: 36,
          duration: 1,
          ease: "power3.inOut",
        })
        .from(img, { scale: 1.3, duration: 1.4 }, 0)
        .from(
          copyParts,
          { y: 28, opacity: 0, duration: 0.8, stagger: 0.09 },
          0.2
        )
        .from(pull, { y: 20, opacity: 0, duration: 0.8 }, "-=0.45");

      if (img) {
        gsap.fromTo(
          img,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: "none",
            scrollTrigger: {
              trigger: entry,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }
    });

    /* 4. Older jobs list: heading first, then each row rises in order. */
    slideUp(".ledger-heading", ".ledger-heading");

    const ledgerRows = gsap.utils.toArray<HTMLElement>(".ledger-row");
    if (ledgerRows.length) {
      gsap.set(ledgerRows, { y: 22, opacity: 0 });
      ScrollTrigger.batch(ledgerRows, {
        start: "top 92%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: EASE,
            stagger: 0.07,
            overwrite: true,
          }),
      });
    }

    slideUp(".credentials-note", ".credentials-note", 0.1, {
      duration: 0.9,
    });

    /* 5. Skills: the four groups rise one after another. */
    const skillGroups = gsap.utils.toArray<HTMLElement>(".skill-group");
    if (skillGroups.length) {
      gsap.set(skillGroups, { y: 26, opacity: 0 });
      ScrollTrigger.batch(skillGroups, {
        start: "top 90%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: EASE,
            stagger: 0.12,
            overwrite: true,
          }),
      });
    }

    /* 6. Community photos. The intro line rises, cards stagger up, and
       each photo then drifts gently inside its frame while you scroll. */
    const communityIntro = document.querySelector("#community > p");
    if (communityIntro) slideUp(communityIntro, communityIntro);

    const communityCards = gsap.utils.toArray<HTMLElement>(".community-card");
    if (communityCards.length) {
      gsap.set(communityCards, { y: 34, opacity: 0 });
      ScrollTrigger.batch(communityCards, {
        start: "top 90%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: EASE,
            stagger: 0.14,
            overwrite: true,
          }),
      });
      communityCards.forEach((card) => {
        const photo = card.querySelector(".community-photo");
        if (photo) {
          gsap.set(photo, { scale: 1.12 });
          gsap.from(photo, {
            scale: 1.22,
            duration: 1.3,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 90%", once: true },
          });
          gsap.fromTo(
            photo,
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }
      });
    }
  }
}
