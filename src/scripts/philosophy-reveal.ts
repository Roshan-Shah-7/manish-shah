/* Philosophy staggered reveal — fires once when the section enters the
   viewport. Quiet editorial entrance: header rises, orange rule draws down,
   serif quote words mask-reveal in reading order, pillars follow in sequence.
   All motion uses the site's shared easing/duration family in home.css.
   Under prefers-reduced-motion the final state is shown immediately. */
(() => {
  const section = document.querySelector<HTMLElement>(".dark-band");
  if (!section || section.classList.contains("is-inview")) return;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    section.classList.add("is-inview");
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        section.classList.add("is-inview");
        observer.unobserve(section);
      });
    },
    { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
  );

  observer.observe(section);
})();
