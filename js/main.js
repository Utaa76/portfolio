// Portfolio — interactions légères : navigation, apparition au défilement,
// génération des petits schémas, impression.
(() => {
  const root = document.documentElement;
  root.classList.add("js");

  // Générateur pseudo-aléatoire déterministe : les schémas sont identiques à chaque visite.
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  // Intensité d'une zone abstraite (deux taches), entre 0 et 1.
  const blob = (x, y) => {
    const d1 = Math.hypot(x - 0.62, y - 0.38), d2 = Math.hypot(x - 0.3, y - 0.7);
    return Math.min(1, Math.max(0, 1.05 - d1 * 2.6) + Math.max(0, 0.7 - d2 * 2.8));
  };

  // Grilles de tuiles : masque de tissu ou carte d'attention.
  document.querySelectorAll("[data-tiles]").forEach((el) => {
    const [cols, rows] = el.dataset.tiles.split("x").map(Number);
    el.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    const frag = document.createDocumentFragment();
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = document.createElement("i");
        const cx = (x + 0.5) / cols, cy = (y + 0.5) / rows;
        const tissue = Math.hypot((cx - 0.5) * 1.1, cy - 0.5) < 0.42;
        if (el.dataset.mode === "mask") {
          if (tissue) i.className = "on";
        } else {
          const a = tissue ? Math.min(1, blob(cx, cy) * 0.9 + rand() * 0.12) : 0;
          i.style.setProperty("--a", a.toFixed(2));
        }
        frag.appendChild(i);
      }
    }
    el.appendChild(frag);
  });

  // Vecteurs d'embeddings.
  document.querySelectorAll("[data-vec]").forEach((el) => {
    for (let k = 0; k < Number(el.dataset.vec); k++) {
      const i = document.createElement("i");
      i.style.setProperty("--w", `${35 + rand() * 65}%`);
      el.appendChild(i);
    }
  });

  // Poids d'attention par tuile.
  document.querySelectorAll("[data-attn]").forEach((el) => {
    const weights = [0.92, 0.18, 0.64, 0.08, 0.41, 0.12].slice(0, Number(el.dataset.attn));
    weights.forEach((w, k) => {
      const row = document.createElement("div");
      row.innerHTML = `<span>t${k + 1}</span><b></b>`;
      const b = row.querySelector("b");
      b.style.setProperty("--w", `${Math.max(8, w * 100)}%`);
      b.style.setProperty("--o", (0.35 + w * 0.65).toFixed(2));
      b.style.transitionDelay = `${k * 80}ms`;
      el.appendChild(row);
    });
  });

  // Découpage walk-forward : pour chaque année de test Y, entraînement avant Y−1,
  // calibration sur Y−1, test sur Y.
  document.querySelectorAll("[data-walkforward]").forEach((el) => {
    const years = Array.from({ length: 10 }, (_, k) => 2015 + k);
    let html = "<span></span>" + years.map((y) => `<span class="h">${String(y).slice(2)}</span>`).join("");
    for (let test = 2018; test <= 2024; test++) {
      html += `<span>${test}</span>`;
      html += years.map((y) => {
        const c = y < test - 1 ? "train" : y === test - 1 ? "calib" : y === test ? "test" : "";
        return `<i class="${c}"></i>`;
      }).join("");
    }
    el.innerHTML = html;
  });

  // Barre de navigation : fond au défilement, section active.
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const links = new Map(
    [...document.querySelectorAll(".nav__links a")].map((a) => [a.getAttribute("href").slice(1), a])
  );
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.remove("is-active"));
      links.get(e.target.id)?.classList.add("is-active");
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  links.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

  // Apparition au défilement.
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); reveal.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  document.querySelectorAll("[data-reveal]").forEach((el) => reveal.observe(el));

  // Impression : tout afficher avant de lancer la boîte de dialogue.
  const showAll = () => document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
  window.addEventListener("beforeprint", showAll);
  document.querySelectorAll("[data-print]").forEach((b) => b.addEventListener("click", () => { showAll(); window.print(); }));

  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
