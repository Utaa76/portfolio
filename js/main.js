(() => {
  const doc = document.documentElement;
  doc.classList.add("js");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Nav: background on scroll + mobile menu
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 12);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const toggle = nav.querySelector(".nav__toggle");
  const links = document.getElementById("nav-links");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    links.classList.toggle("is-open", open);
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("is-in");
      if (e.target.querySelector(".gitgraph")) e.target.querySelector(".gitgraph").classList.add("is-drawn");
      io.unobserve(e.target);
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // Active section in nav
  const navLinks = [...links.querySelectorAll('a[href^="#"]')];
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => spy.observe(s));

  // Illustrative attention map (synthetic: two soft hotspots, not real data)
  const grid = document.querySelector("[data-attn]");
  if (grid) {
    const cols = 10, rows = 12;
    const spots = [[3, 4, 2.2], [7, 8, 1.8]];
    const cells = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = document.createElement("i");
      let v = 0;
      for (const [sx, sy, r] of spots) v += Math.exp(-((x - sx) ** 2 + (y - sy) ** 2) / (2 * r * r));
      i.dataset.a = (0.06 + Math.min(v, 1) * 0.88).toFixed(2);
      grid.appendChild(i);
      cells.push(i);
    }
    const paint = () => cells.forEach((c, k) => setTimeout(() => c.style.setProperty("--a", c.dataset.a), reduced ? 0 : k * 6));
    if (reduced) paint();
    else new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { paint(); o.disconnect(); } }, { threshold: 0.3 }).observe(grid);
    addEventListener("beforeprint", () => cells.forEach((c) => c.style.setProperty("--a", c.dataset.a)));
  }

  // Print / PDF
  document.querySelectorAll("[data-print]").forEach((b) => b.addEventListener("click", () => print()));

  const y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
})();
