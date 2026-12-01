(() => {
  // ----------------------------
  // Footer year
  // ----------------------------
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ----------------------------
  // Back to top
  // ----------------------------
  const backTop = document.querySelector(".hs-backTop");

  const onScroll = () => {
    if (!backTop) return;
    if (window.scrollY > 300) backTop.classList.add("show");
    else backTop.classList.remove("show");
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
