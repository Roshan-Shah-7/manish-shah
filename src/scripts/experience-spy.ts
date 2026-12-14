/* Contents list highlighting for desktop.
   As each section scrolls into view, its link on the left gets marked.
   This is the only script the Experience page needs besides the
   animations in experience-anim.ts. */
  (() => {
    const pageRoot = document.querySelector(".page-experience");
    if (!pageRoot || pageRoot.dataset.bound === "true") return;
    pageRoot.dataset.bound = "true";


    // Highlight the contents link for the section currently on screen.
    const sections = Array.from(
      pageRoot.querySelectorAll("[data-spy-section]")
    );
    const railLinks = Array.from(pageRoot.querySelectorAll("[data-rail-target]"));

    if (!sections.length || !railLinks.length) return;

    const setActive = (id) => {
      railLinks.forEach((link) => {
        const isMatch = link.getAttribute("data-rail-target") === id;
        link.classList.toggle("is-active", isMatch);
      });
    };

    if ("IntersectionObserver" in window) {
      const spyObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible.length) {
            setActive(visible[0].target.id);
          }
        },
        { rootMargin: "-20% 0px -60% 0px", threshold: 0.05 }
      );

      sections.forEach((sec) => spyObserver.observe(sec));
    } else {
      setActive(sections[0].id);
    }
  })();
