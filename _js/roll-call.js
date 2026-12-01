// Roll Call page animations — GSAP + ScrollTrigger + Lenis.
// Without motion (or if a CDN fails) the page shows its finished static layout.

(() => {
  // Nav bar height, so the intro can fill exactly the rest of the first screen.
  // Set before the library check, so the static layout is right even if a CDN fails.
  const header = document.querySelector(".rc-header");
  const setHdr = () => header && document.documentElement.style.setProperty("--rc-hdr", header.offsetHeight + "px");
  setHdr();
  window.addEventListener("resize", setHdr);

  const { gsap, ScrollTrigger, Lenis } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // ------------------------------------------------------------
  // Motion setting: respect the device's reduced-motion setting,
  // but let the visitor switch animations on (remembered per browser).
  // ------------------------------------------------------------
  const KEY = "hs-motion";
  let pref = null;
  try { pref = localStorage.getItem(KEY); } catch (e) {}
  const sysReduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animate = pref === "on" || (!sysReduce && pref !== "off");

  const note = document.querySelector(".rc-motion");
  if (note && (sysReduce || pref === "off")) {
    note.hidden = false;
    const btn = note.querySelector(".rc-motion-btn");
    const txt = note.querySelector(".rc-motion-text");
    if (animate) {
      txt.textContent = "Animations are on, even though your device asks for reduced motion.";
      btn.textContent = "Turn animations off";
    } else if (!sysReduce) {
      txt.textContent = "Animations are turned off for this page.";
    }
    btn.addEventListener("click", () => {
      try { localStorage.setItem(KEY, animate ? "off" : "on"); } catch (e) {}
      location.reload();
    });
  }
  if (!animate) return;

  document.documentElement.classList.add("rc-anim");

  // ------------------------------------------------------------
  // Smooth scroll
  // ------------------------------------------------------------
  let lenis = null;
  if (Lenis) {
    lenis = new Lenis({ lerp: 0.085 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href="#top"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        lenis.scrollTo(0, { duration: 1.6 });
      })
    );
  }

  // Rainbow page-progress bar
  const bar = document.createElement("div");
  bar.className = "rc-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  const shadow = "drop-shadow(0px 30px 50px rgba(0,0,0,0.7))";

  // ============================================================
  // ACT 1 · INTRO — shutters, logo slam, silhouettes flash to colour
  // ============================================================
  const intro = document.querySelector(".rc-intro");
  if (intro) {
    const shutters = intro.querySelectorAll(".rc-shutters span");
    const lineup = gsap.utils.toArray(".rc-lineup-img");
    const lineupWrap = intro.querySelector(".rc-lineup");
    const words = intro.querySelectorAll(".rc-word");

    gsap.set(".rc-shutters", { visibility: "visible" });
    gsap.set(lineup, { yPercent: 105, filter: `brightness(0) ${shadow}` });
    gsap.set(words, { yPercent: 115 });
    gsap.set(".rc-logo", { scale: 0.2, rotate: -14, opacity: 0 });
    gsap.set(".rc-intro .rc-kicker, .rc-cue", { opacity: 0 });

    gsap
      .timeline({ delay: 0.2 })
      .to(shutters, {
        scaleY: 0,
        transformOrigin: (i) => (i % 2 ? "50% 0%" : "50% 100%"),
        duration: 1,
        ease: "expo.inOut",
        stagger: { each: 0.07, from: "center" },
      })
      // heroes rise as soon as the shutters start opening, alongside the logo and title
      .to(lineup, { yPercent: 0, duration: 1, ease: "power3.out", stagger: { each: 0.08, from: "center" } }, 0.45)
      .to(".rc-logo", { scale: 1, rotate: 0, opacity: 1, duration: 1.1, ease: "elastic.out(1, 0.55)" }, 0.6)
      .to(".rc-intro .rc-kicker", { opacity: 1, duration: 0.4 }, 0.8)
      .to(words, { yPercent: 0, duration: 0.9, ease: "power4.out", stagger: 0.12 }, 0.85)
      // flash: silhouettes ignite into full colour
      .to(".rc-flash", { opacity: 0.95, duration: 0.07, ease: "none" }, 1.5)
      .set(lineup, { filter: `brightness(1.6) ${shadow}` })
      .to(lineup, { filter: `brightness(1) ${shadow}`, duration: 0.7, ease: "power2.out" })
      .to(".rc-flash", { opacity: 0, duration: 0.7, ease: "power2.out" }, "<")
      .to(".rc-cue", { opacity: 1, duration: 0.5 }, "-=0.2");

    // Mouse parallax on the lineup (depth by distance from centre)
    const movers = lineup.map((img, i) => ({
      d: 1 - Math.abs(i - 2) * 0.3,
      x: gsap.quickTo(img, "x", { duration: 1, ease: "power3" }),
    }));
    intro.addEventListener("pointermove", (e) => {
      const n = (e.clientX / innerWidth - 0.5) * 2;
      movers.forEach((m) => m.x(n * -18 * m.d));
    });

    // Scroll: title lifts away, the row rises with depth and pushes toward the camera, then fades
    gsap
      .timeline({ scrollTrigger: { trigger: intro, start: "top top", end: "+=90%", pin: true, scrub: 0.8 } })
      .to(".rc-intro-copy", { yPercent: -60, opacity: 0, ease: "power1.in", duration: 0.5 }, 0)
      // explicit start values: the load-in animation may still be running when this records them
      .fromTo(".rc-cue", { opacity: 1 }, { opacity: 0, duration: 0.1, immediateRender: false }, 0)
      // rise + zoom on the row wrapper only (the load-in animates the images), feet stay level
      .fromTo(lineupWrap, { yPercent: 0, scale: 1 }, { yPercent: -5, scale: 1.35, transformOrigin: "50% 75%", ease: "power1.in", duration: 1, immediateRender: false }, 0)
      .to(".rc-intro-glow", { opacity: 0.9, scale: 1.5, ease: "none", duration: 1 }, 0)
      // heroes stay on screen for most of the scroll, fading only at the very end
      .to(lineupWrap, { opacity: 0, ease: "power1.in", duration: 0.15 }, 0.85);
  }

  // ============================================================
  // ACT 2 · ROLL CALL — one pinned, scrubbed scene per hero
  // ============================================================
  gsap.utils.toArray(".rc-hero").forEach((hero) => {
    const flip = hero.classList.contains("rc-hero--flip");
    const dir = flip ? 1 : -1; // side the art enters from
    const at = flip ? "70% 60%" : "30% 60%";
    const art = hero.querySelector(".rc-hero-art");
    // horizontal nudge (in % of the art's width) for art whose figure sits off-centre, e.g. Sadie
    const shift = parseFloat(getComputedStyle(art).getPropertyValue("--art-shift")) || 0;
    const wash = hero.querySelector(".rc-hero-wash");
    const dots = hero.querySelector(".rc-hero-dots");
    const name = hero.querySelector(".rc-hero-name span");
    const card = hero.querySelector(".rc-hero-card");

    // Entrance plays while the scene scrolls into view, so it arrives already in colour
    const enter = gsap
      .timeline({ scrollTrigger: { trigger: hero, start: "top 85%", end: "top top", scrub: 0.8 } })
      .fromTo(wash, { clipPath: `circle(0% at ${at})` }, { clipPath: `circle(150% at ${at})`, duration: 1, ease: "power2.out" }, 0)
      .fromTo(dots, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.4)
      .fromTo(name, { xPercent: flip ? -45 : 0 }, { xPercent: flip ? -30 : -15, duration: 1, ease: "none" }, 0)
      .fromTo(
        art,
        { xPercent: dir * 70 + shift, scale: 0.7, rotate: dir * 10, filter: `brightness(0) ${shadow}` },
        { xPercent: shift, scale: 1, rotate: 0, filter: `brightness(1) ${shadow}`, duration: 1, ease: "power3.out" },
        0.1
      );

    // Pinned: dossier card lands, name keeps drifting, slight push-in
    const pinned = gsap
      .timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "+=90%", pin: true, scrub: 0.8 } })
      .from(card, { x: () => -dir * Math.min(innerWidth * 0.3, 260), opacity: 0, duration: 0.6, ease: "power3.out" }, 0)
      .from(card.children, { y: 34, opacity: 0, stagger: 0.07, duration: 0.45, ease: "power2.out" }, 0.1)
      .fromTo(name, { xPercent: flip ? -30 : -15 }, { xPercent: flip ? 0 : -45, duration: 1.4, ease: "none", immediateRender: false }, 0)
      .to(art, { scale: 1.06, yPercent: -2, duration: 1.4, ease: "none" }, 0);

    // Keyboard: tabbing to the dossier link can land before the card has faded in.
    // Jump to the point where the card is fully shown so the focused link is visible.
    card.addEventListener("focusin", (e) => {
      if (!e.target.matches(":focus-visible")) return;
      // next frame: the browser's own scroll-into-view runs after the focus event
      requestAnimationFrame(() => {
        const st = pinned.scrollTrigger;
        const y = st.start + (st.end - st.start) * 0.7;
        if (window.scrollY < y) {
          if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
          else window.scrollTo(0, y);
        }
        ScrollTrigger.update();
        [enter, pinned].forEach((tl) => {
          const tw = tl.scrollTrigger.getTween();
          if (tw) tw.progress(1);
        });
      });
    });
  });

  // ============================================================
  // ACT 3 · HANGAR — mechs fly out of a warp starfield
  // ============================================================
  const hangar = document.querySelector(".rc-hangar");
  if (hangar) {
    const mechs = gsap.utils.toArray(".rc-mech");
    const n = mechs.length;
    const warp = { speed: 0.004, drift: 0.004, boost: 0, target: 0, moved: 0 };
    gsap.set(mechs, { xPercent: -50, yPercent: -50 }); // centre each mech on the stage

    const htl = gsap.timeline({
      scrollTrigger: {
        trigger: hangar,
        start: "top top",
        end: () => "+=" + n * 55 + "%",
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          warp.moved = performance.now();
          warp.target = Math.min(0.09, Math.abs(self.getVelocity()) / 26000);
        },
      },
    });

    // Big name title for each mech, animated in and out with it
    const hud = document.createElement("div");
    hud.className = "rc-mech-hud";
    hud.setAttribute("aria-hidden", "true");
    hangar.appendChild(hud);
    const huds = mechs.map((m) => {
      const cap = m.querySelector("figcaption");
      const cls = cap.querySelector("span") ? cap.querySelector("span").textContent : "";
      const name = cap.textContent.replace(cls, "").trim();
      const item = document.createElement("div");
      item.className = "rc-hud-item";
      item.style.setProperty("--c", m.style.getPropertyValue("--c") || "#fff");
      const c = document.createElement("span");
      c.className = "rc-hud-class";
      c.textContent = cls;
      const nm = document.createElement("span");
      nm.className = "rc-hud-name";
      [...name].forEach((ch) => {
        const s = document.createElement("span");
        s.textContent = ch;
        nm.appendChild(s);
      });
      item.append(c, nm);
      hud.appendChild(item);
      return { cls: c, chars: [...nm.children] };
    });

    // each mech: arrive (0.8) → name (from 0.15) → hold → fly past camera (from 1.1); next arrives as it leaves
    const SLOT = 1.3;
    mechs.forEach((m, i) => {
      const side = i % 2 ? 1 : -1;
      const t = i * SLOT;
      htl
        .fromTo(
          m,
          { z: -2600, x: () => side * innerWidth * 0.18, rotateY: side * -25, opacity: 0 },
          { z: 0, x: 0, rotateY: 0, opacity: 1, duration: 0.8, ease: "power2.out" },
          t
        )
        .fromTo(huds[i].chars, { yPercent: 115, rotate: side * 12, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, stagger: 0.025, duration: 0.35, ease: "back.out(2)" }, t + 0.15)
        .fromTo(huds[i].cls, { opacity: 0, y: 14, letterSpacing: "1.2em" }, { opacity: 1, y: 0, letterSpacing: "0.4em", duration: 0.4, ease: "power2.out" }, t + 0.2);
      if (i < n - 1) {
        htl
          .to(m, { z: 850, x: () => side * -innerWidth * 0.35, rotateY: side * 20, duration: 0.8, ease: "power2.in" }, t + 1.1)
          .to(m, { opacity: 0, duration: 0.45, ease: "power1.in" }, t + 1.25)
          .to(huds[i].chars, { yPercent: -115, opacity: 0, stagger: 0.02, duration: 0.3, ease: "power2.in" }, t + 1.05)
          .to(huds[i].cls, { opacity: 0, y: -10, duration: 0.2 }, t + 1.05);
      }
    });
    htl.to({}, { duration: 0.4 }); // short hold on the last mech before unpinning
    htl.to(".rc-hangar-head", { opacity: 0.6, duration: 1 }, 0.5); // 0.6 keeps the heading and kicker above contrast minimums

    // Starfield
    const canvas = hangar.querySelector(".rc-stars");
    const ctx = canvas.getContext("2d");
    const stars = Array.from({ length: 460 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() }));
    let W = 0, H = 0, active = false;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    new ResizeObserver(resize).observe(canvas);
    resize();

    ScrollTrigger.create({
      trigger: hangar,
      start: "top bottom",
      end: () => "+=" + (innerHeight + hangar.offsetHeight + (n * 55 * innerHeight) / 100),
      onToggle: (self) => {
        active = self.isActive;
        warp.moved = performance.now();
      },
    });

    gsap.ticker.add(() => {
      if (!active || !W) return;
      warp.boost += (warp.target - warp.boost) * 0.08;
      warp.target *= 0.92;
      // idle drift settles to a stop 5s after the last scroll (WCAG 2.2.2); scrolling restarts it
      const idle = performance.now() - warp.moved > 5000;
      warp.drift += ((idle ? 0 : warp.speed) - warp.drift) * 0.05;
      const v = warp.drift + warp.boost;
      if (v < 0.0002) return; // stars hold still
      const current = gsap.utils.clamp(0, n - 1, Math.floor((htl.time() + 0.25) / SLOT));
      const colour = getComputedStyle(mechs[current]).getPropertyValue("--c").trim() || "#ffffff";
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = "round";
      const cx = W / 2, cy = H / 2, f = Math.max(W, H) * 0.5;
      for (const s of stars) {
        const z0 = s.z;
        s.z -= v;
        if (s.z <= 0.01) {
          s.x = Math.random() * 2 - 1;
          s.y = Math.random() * 2 - 1;
          s.z = 1;
          continue;
        }
        const zt = Math.min(1, z0 + v * 7); // tail point, longer when fast
        const x1 = cx + (s.x / s.z) * f, y1 = cy + (s.y / s.z) * f;
        const x0 = cx + (s.x / zt) * f, y0 = cy + (s.y / zt) * f;
        const a = Math.min(1, (1 - s.z) * 1.4);
        ctx.globalAlpha = a;
        ctx.strokeStyle = s.z < 0.35 ? colour : "#ffffff";
        ctx.lineWidth = (1 - s.z) * 2.6 + 0.3;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
  }

  // ============================================================
  // ACT 4 · EXTENDED CAST — endless marquees that react to scroll speed
  // ============================================================
  const crew = document.querySelector(".rc-crew");
  if (crew) {
    const tracks = [];
    const loops = [];
    gsap.utils.toArray(".rc-marquee").forEach((row) => {
      const track = row.querySelector(".rc-marquee-track");
      const original = [...track.children];
      const oneWidth = track.scrollWidth || 1200;
      const copies = Math.max(2, 2 * Math.ceil((innerWidth * 1.2) / oneWidth));
      for (let c = 1; c < copies; c++) {
        original.forEach((el) => {
          const clone = el.cloneNode(true);
          clone.setAttribute("aria-hidden", "true");
          track.appendChild(clone);
        });
      }
      const dir = Number(row.dataset.dir) || 1;
      const duration = 14 * copies;
      const loop =
        dir > 0
          ? gsap.to(track, { xPercent: -50, duration, ease: "none", repeat: -1 })
          : gsap.fromTo(track, { xPercent: -50 }, { xPercent: 0, duration, ease: "none", repeat: -1 });
      tracks.push(track);
      loops.push(loop);
    });

    // Pause control (WCAG 2.2.2) + pause while hovered or focused
    let paused = false, hovering = false;
    const sync = () => loops.forEach((l) => (paused || hovering ? l.pause() : l.resume()));
    const pauseBtn = crew.querySelector(".rc-pause");
    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        paused = !paused;
        pauseBtn.setAttribute("aria-checked", String(!paused)); // switch on = rows moving
        sync();
      });
    }
    gsap.utils.toArray(".rc-marquee").forEach((row) => {
      row.addEventListener("pointerenter", () => { hovering = true; sync(); });
      row.addEventListener("pointerleave", () => { hovering = false; sync(); });
    });

    ScrollTrigger.create({
      trigger: crew,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        if (paused || hovering) return;
        const v = self.getVelocity();
        const boost = 1 + Math.min(5, Math.abs(v) / 350);
        loops.forEach((l) =>
          gsap.to(l, { timeScale: boost, duration: 0.2, overwrite: true, onComplete: () => gsap.to(l, { timeScale: 1, duration: 1.2 }) })
        );
        gsap.to(tracks, {
          skewX: gsap.utils.clamp(-14, 14, v / -180),
          duration: 0.25,
          overwrite: "auto",
          onComplete: () => gsap.to(tracks, { skewX: 0, duration: 0.9, ease: "power3.out", overwrite: "auto" }),
        });
      },
    });

    gsap.from(".rc-crew .rc-kicker, .rc-crew .rc-h2", {
      y: 60, opacity: 0, stagger: 0.12, duration: 0.9, ease: "power3.out",
      scrollTrigger: { trigger: crew, start: "top 75%" },
    });
    gsap.from(".rc-marquee", {
      xPercent: (i) => (i % 2 ? -30 : 30), opacity: 0, stagger: 0.15, duration: 1.2, ease: "power3.out",
      scrollTrigger: { trigger: crew, start: "top 65%" },
    });
  }

  // ============================================================
  // ACT 5 · FINALE — Blac leaps across, spectrum title, signature
  // ============================================================
  const finale = document.querySelector(".rc-finale");
  if (finale) {
    gsap
      // Blac leaps in from above the top-right and lands beside the title, then stays
      .timeline({ scrollTrigger: { trigger: finale, start: "top bottom", end: "top 20%", scrub: 1 } })
      .fromTo(".rc-leap",
        { x: () => innerWidth * 0.35, y: -700, rotate: 24, scale: 0.9, opacity: 0 },
        { x: 0, y: 0, rotate: 0, scale: 1, opacity: 0.9, ease: "power2.out", duration: 1 });

    // Split the title into colour-shifting letters
    const title = finale.querySelector(".rc-finale-title");
    const text = title.textContent.trim();
    title.textContent = "";
    // screen readers get the words as text; the coloured letters are hidden from them
    const srText = document.createElement("span");
    srText.className = "visually-hidden";
    srText.textContent = text;
    title.appendChild(srText);
    const titleWords = text.split(" ");
    let idx = 0;
    titleWords.forEach((word, w) => {
      const wEl = document.createElement("span");
      wEl.style.display = "inline-block";
      wEl.style.whiteSpace = "nowrap";
      wEl.setAttribute("aria-hidden", "true");
      [...word].forEach((ch) => {
        const c = document.createElement("span");
        c.className = "rc-char";
        c.textContent = ch;
        c.style.color = `hsl(${(idx++ * 17) % 360} 95% 64%)`;
        wEl.appendChild(c);
      });
      title.appendChild(wEl);
      if (w < titleWords.length - 1) title.appendChild(document.createTextNode(" "));
    });
    const chars = title.querySelectorAll(".rc-char");

    const finaleTl = gsap
      .timeline({ scrollTrigger: { trigger: title, start: "top 80%", toggleActions: "play none none reverse" } })
      .from(chars, { yPercent: 120, rotateX: -90, opacity: 0, stagger: 0.025, duration: 0.7, ease: "back.out(2)" })
      .to(chars, { color: "#ffffff", stagger: 0.025, duration: 0.5 }, "+=0.6")
      .from(".rc-finale-sub, .rc-finale .btn, .rc-finale [data-promo-banner]", { y: 30, opacity: 0, stagger: 0.1, duration: 0.6 }, 0.6);

    // Keyboard: never leave a focused button or link faded out
    finale.addEventListener("focusin", () => finaleTl.progress(1));
  }

  // Images can shift layout as they load — recalculate trigger positions
  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
