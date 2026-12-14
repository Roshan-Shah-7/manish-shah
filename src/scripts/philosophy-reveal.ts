/* Philosophy section entrance.
   Runs once, when the section scrolls into view: heading rises, the orange
   line draws down, the serif quote appears word by word, then the three
   values follow. People who prefer less movement see it straight away. */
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
