/* Image loading fade-in.
   Photos start invisible (their frames show a shimmering placeholder),
   then fade in as soon as each one has actually arrived. This only
   matters on slow connections — on fast ones everything is already
   loaded and nothing changes. If a photo fails to load, it is revealed
   anyway so nothing stays hidden forever. */
(() => {
  const images = document.querySelectorAll<HTMLImageElement>(
    "main img:not([data-lightbox-photo])"
  );

  images.forEach((img) => {
    if (img.complete && img.naturalWidth > 0) {
      img.classList.add("img-fade", "is-loaded");
      return;
    }
    img.classList.add("img-fade");
    const reveal = () => img.classList.add("is-loaded");
    img.addEventListener("load", reveal, { once: true });
    img.addEventListener("error", reveal, { once: true });
  });
})();
