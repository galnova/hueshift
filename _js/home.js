// Homepage: featured-character rotation, then hero + reveals (GSAP + ScrollTrigger).
// Without motion (or if a CDN fails) the page shows its finished static layout.
(() => {
  // ----------------------------
  // Featured rotation (daily, local midnight)
  // ----------------------------
  const featuredWrap = document.querySelector('[data-feature="wrap"]');
  if (!featuredWrap) return;

  const featuredImg = featuredWrap.querySelector('[data-feature="img"]');
  const featuredName = featuredWrap.querySelector('[data-feature="name"]');
  const featuredText = featuredWrap.querySelector('[data-feature="text"]');
  const featuredCta = featuredWrap.querySelector('[data-feature="cta"]');

  const FEATURED_ITEMS = [
    {
      href: "_dossiers/llew.html",
      img: "_img/wide-hs-llew.jpg",
      name: "LLEWELLYN",
      text:
        "The leader of the Ne'er-do-wells and main pilot of Cidermayer. This final mission may test the limits of their friendships and their fate.",
    },
    {
      href: "_dossiers/sad.html",
      img: "_img/wide-hs-sad.jpg",
      name: "SADIE",
      text:
        "The rookie of the Ne'er-do-wells and guidance coordinator of Cidermayer. This final mission may test the limits of their friendships and their fate.",
    },
    {
      href: "_dossiers/blac.html",
      img: "_img/wide-hs-blac.jpg",
      name: "BLAC",
      text:
        'The brute of the Ne\'er-do-wells and "dirty tricks" programmer of Cidermayer. This final mission may test the limits of their friendships and their fate.',
    },
    {
      href: "_dossiers/star.html",
      img: "_img/wide-hs-star.jpg",
      name: "STARLOT",
      text:
        "The gunner of the Ne'er-do-wells and arsenal engineer of Cidermayer. This final mission may test the limits of their friendships and their fate.",
    },
    {
      href: "_dossiers/rufus.html",
      img: "_img/wide-hs-rufus.jpg",
      name: "RUFUS",
      text:
        "The blonde blade of the Ne'er-do-wells and blade smith of Cidermayer. This final mission may test the limits of their friendships and their fate.",
    },
  ];

  const pad2 = (n) => String(n).padStart(2, "0");

  // Local YYYY-MM-DD (stable per local day)
  const localDayKey = (() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = pad2(d.getMonth() + 1);
    const day = pad2(d.getDate());
    return `${y}-${m}-${day}`;
  })();

  // Deterministic daily index (no randomness needed)
  const dayNumberLocalMidnight = (() => {
    const d = new Date();
    const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.floor(midnight.getTime() / 86400000);
  })();

  const storageKeyDate = "hs_featured_date";
  const storageKeyIndex = "hs_featured_index";

  let chosenIndex = dayNumberLocalMidnight % FEATURED_ITEMS.length;

  try {
    const storedDate = localStorage.getItem(storageKeyDate);
    const storedIndexRaw = localStorage.getItem(storageKeyIndex);

    if (storedDate === localDayKey && storedIndexRaw != null) {
      const storedIndex = Number(storedIndexRaw);
      if (Number.isInteger(storedIndex) && storedIndex >= 0 && storedIndex < FEATURED_ITEMS.length) {
        chosenIndex = storedIndex;
      }
    } else {
      // Store today's deterministic choice (helps consistency across refreshes)
      localStorage.setItem(storageKeyDate, localDayKey);
      localStorage.setItem(storageKeyIndex, String(chosenIndex));
    }
  } catch (_) {
    // If storage is blocked, just fall back to deterministic index above
  }

  const item = FEATURED_ITEMS[chosenIndex];

  // Apply to DOM
  if (featuredImg) {
    featuredImg.src = item.img;
    featuredImg.alt = ""; // decorative: the name is right beside it, and labels the region
  }

  if (featuredName) featuredName.textContent = item.name;
  if (featuredText) featuredText.textContent = item.text;
  if (featuredCta) {
    featuredCta.href = item.href;
    // visible text stays "Open dossier →" (arrow hidden from screen readers); the name says whose dossier
    featuredCta.setAttribute("aria-label", "Open dossier: " + item.name[0] + item.name.slice(1).toLowerCase());
  }
})();

(() => {
  // Nav bar height, so the hero's heroes stand exactly at the fold
  const header = document.querySelector(".hm-header");
  const setHdr = () => header && document.documentElement.style.setProperty("--hm-hdr", header.offsetHeight + "px");
  setHdr();
  window.addEventListener("resize", setHdr);

  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // Same motion setting as Roll Call: device reduced-motion, unless the visitor opted in there
  let pref = null;
  try { pref = localStorage.getItem("hs-motion"); } catch (e) {}
  const sysReduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = document.querySelector(".hm-hero");
  if (pref === "off") document.documentElement.classList.add("hs-still"); // CSS loops stop too (rays, book-card laser)
  if (!(pref === "on" || (!sysReduce && pref !== "off"))) return;

  if (hero) {
    const shutters = hero.querySelectorAll(".hm-shutters span");
    const lineup = gsap.utils.toArray(".hm-hero-img", hero);
    const lineupWrap = hero.querySelector(".hm-lineup");
    const logo = hero.querySelector(".hm-logo");
    const flash = hero.querySelector(".hm-flash");
    const copyBits = hero.querySelectorAll(".hm-blurb, .hm-ctas > *");
    const shadow = "drop-shadow(0px 30px 50px rgba(0,0,0,0.7))";

    gsap.set(hero.querySelector(".hm-shutters"), { visibility: "visible" });
    gsap.set(lineup, { yPercent: 105, filter: `brightness(0) ${shadow}` });
    gsap.set(logo, { scale: 0.2, rotate: -14, opacity: 0 });
    gsap.set(copyBits, { y: 24, opacity: 0 });

    const intro = gsap
      .timeline({ delay: 0.15 })
      .to(shutters, {
        scaleY: 0,
        transformOrigin: (i) => (i % 2 ? "50% 0%" : "50% 100%"),
        duration: 1,
        ease: "expo.inOut",
        stagger: { each: 0.07, from: "center" },
      })
      // heroes rise as the shutters open, alongside the logo
      .to(lineup, { yPercent: 0, duration: 1, ease: "power3.out", stagger: { each: 0.08, from: "center" } }, 0.45)
      .to(logo, { scale: 1, rotate: 0, opacity: 1, duration: 1.1, ease: "elastic.out(1, 0.55)" }, 0.6)
      .to(copyBits, { y: 0, opacity: 1, duration: 0.6, ease: "power2.out", stagger: 0.06 }, 0.9)
      // silhouettes ignite into full colour
      .to(flash, { opacity: 0.95, duration: 0.07, ease: "none" }, 1.5)
      .set(lineup, { filter: `brightness(1.6) ${shadow}` })
      .to(lineup, { filter: `brightness(1) ${shadow}`, duration: 0.7, ease: "power2.out" })
      .to(flash, { opacity: 0, duration: 0.7, ease: "power2.out" }, "<")
      .fromTo(hero.querySelectorAll(".hm-rays"), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.2, ease: "power3.out" }, "<")

    // Keyboard users tabbing in mid-intro: finish it so the focused button isn't faded out or under the shutters
    hero.addEventListener("focusin", () => intro.progress(1), { once: true });

    // Gentle mouse drift (centre hero moves most)
    const movers = lineup.map((img, i) => ({
      d: 1 - Math.abs(i - 2) * 0.3,
      x: gsap.quickTo(img, "x", { duration: 1, ease: "power3" }),
    }));
    hero.addEventListener("pointermove", (e) => {
      const n = (e.clientX / innerWidth - 0.5) * 2;
      movers.forEach((m) => m.x(n * -16 * m.d));
    });

    // Scroll away (no pinning): the row drifts up slower than the page, pushes in and fades.
    // Explicit start values + immediateRender:false — the intro may still be running when this is set up.
    gsap
      .timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 } })
      .fromTo(lineupWrap, { yPercent: 0, scale: 1, opacity: 1 }, { yPercent: 22, scale: 1.12, opacity: 0.15, transformOrigin: "50% 100%", ease: "none", immediateRender: false }, 0)
      .fromTo(hero.querySelector(".hm-copy"), { yPercent: 0 }, { yPercent: 40, ease: "none", immediateRender: false }, 0)
      .to(hero.querySelector(".hm-glow"), { opacity: 0.8, scale: 1.4, ease: "none" }, 0)
      .fromTo(hero.querySelectorAll(".hm-rays"), { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.25, ease: "none", immediateRender: false }, 0)

    // Pause the spinning rays while the hero is out of view (saves battery / main-thread work)
    new IntersectionObserver(([e]) => hero.classList.toggle("is-offscreen", !e.isIntersecting)).observe(hero);
  }

  // Sections fade up as they enter the screen.
  // If a link inside gets keyboard focus first, show it at once so focus never lands on something invisible.
  const showOnFocus = (el, tween) => el.addEventListener("focusin", () => tween.progress(1), { once: true });
  gsap.utils.toArray("[data-reveal]").forEach((el) =>
    showOnFocus(el, gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } }))
  );
  gsap.utils.toArray("[data-reveal-stagger]").forEach((row) =>
    showOnFocus(row, gsap.from(row.children, {
      y: 60, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.08,
      scrollTrigger: { trigger: row, start: "top 85%", once: true },
    }))
  );

  // Book cards: the faded character in each corner rises and slides in as the card scrolls past
  gsap.utils.toArray(".hm-book-char").forEach((img) =>
    gsap.fromTo(img, { xPercent: 10, yPercent: 14 }, {
      xPercent: -4, yPercent: -6, ease: "none", immediateRender: false,
      scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 },
    })
  );

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
