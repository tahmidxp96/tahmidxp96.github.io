/* Tahmid Hassan Khan · Portfolio interactions
   Vanilla JS, no dependencies. */
(() => {
  "use strict";

  const root = document.documentElement;
  const body = document.body;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fineMQ = window.matchMedia("(hover: hover) and (pointer: fine)");
  let reduced = reduceMQ.matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));


  /* Always open at the top: on refresh, on revisit and when iOS restores the page from its cache */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const toTop = () => {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  };
  toTop();
  window.addEventListener("load", toTop);
  window.addEventListener("pageshow", (e) => { if (e.persisted) toTop(); });

  root.classList.remove("no-js");
  if (reduced) root.classList.add("reduced");
  else root.classList.add("smooth");

  /* ------------------------------------------------------------------
     Seeded random so the generated landscape is identical every visit
     ------------------------------------------------------------------ */
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const NS = "http://www.w3.org/2000/svg";

  function buildScene() {
    const stars = $("[data-stars]");
    if (stars) {
      let html = "";
      for (let i = 0; i < 90; i++) {
        const x = rand() * 1440, y = rand() * 420, r = rand() * 1.1 + .25, o = (rand() * .6 + .15) * (1 - y / 520);
        html += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" opacity="${o.toFixed(2)}"/>`;
      }
      stars.innerHTML = html;
    }
    const reeds = $("[data-reeds]");
    if (reeds) {
      let d = "";
      for (let row = 0; row < 3; row++) {
        const baseY = [714, 762, 814][row];
        const h = [10, 14, 18][row];
        for (let x = 6; x < 1440; x += 9 + rand() * 7) {
          const y = baseY + Math.sin(x / 240) * 4;
          const hh = h * (.6 + rand() * .6);
          d += `M${x.toFixed(1)} ${y.toFixed(1)} q${(rand() * 4 - 2).toFixed(1)} ${(-hh / 2).toFixed(1)} ${(rand() * 6 - 3).toFixed(1)} ${(-hh).toFixed(1)} `;
        }
      }
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      p.setAttribute("stroke", "#2E3B26");
      p.setAttribute("stroke-width", "1.3");
      p.setAttribute("fill", "none");
      p.setAttribute("stroke-linecap", "round");
      reeds.appendChild(p);
    }
    const grass = $("[data-grass]");
    if (grass) {
      let d = "";
      const gap = innerWidth < 860 ? 9 : 4;
      for (let x = -10; x < 1460; x += gap + rand() * 6) {
        const y = 852 + Math.sin(x / 300) * 6;
        const h = 22 + rand() * 46;
        const lean = (rand() - .5) * 26;
        const w = 1.5 + rand() * 2.5;
        d += `M${(x - w).toFixed(1)} ${y.toFixed(1)} Q${(x + lean * .4).toFixed(1)} ${(y - h * .6).toFixed(1)} ${(x + lean).toFixed(1)} ${(y - h).toFixed(1)} Q${(x + lean * .3 + w).toFixed(1)} ${(y - h * .5).toFixed(1)} ${(x + w).toFixed(1)} ${y.toFixed(1)}Z `;
      }
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      p.setAttribute("fill", "#0E1611");
      grass.appendChild(p);
    }
    const rice = $(".rig__rice");
    if (rice) {
      for (let x = 262; x < 532; x += 14) {
        const h = 26 + rand() * 18;
        const l = document.createElementNS(NS, "line");
        l.setAttribute("x1", x); l.setAttribute("y1", 352);
        l.setAttribute("x2", x + (rand() * 6 - 3)); l.setAttribute("y2", 352 - h);
        l.style.animationDelay = `${(-rand() * 4).toFixed(2)}s`;
        rice.appendChild(l);
      }
    }
  }

  /* ------------------------------------------------------------------
     Custom cursor (mouse / trackpad only)
     ------------------------------------------------------------------ */
  const pointer = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0 };
  function initCursor() {
    if (!fineMQ.matches) return;
    const cursor = $(".cursor");
    if (!cursor) return;
    root.classList.add("has-cursor");
    const dot = $(".cursor__dot", cursor);
    const ring = $(".cursor__ring", cursor);
    const label = $(".cursor__label", cursor);
    const pos = { x: pointer.x, y: pointer.y };
    let visible = false, raf = 0, idleT = 0;

    // The native pointer is hidden only while the custom one is on screen,
    // so leaving the window, alt-tabbing or a touch/pen input brings it back.
    const show = (x, y) => {
      if (!visible) { pos.x = x; pos.y = y; visible = true; cursor.classList.remove("is-hidden"); root.classList.add("cursor-live"); }
    };
    const hide = () => {
      visible = false; cursor.classList.add("is-hidden"); cursor.classList.remove("is-down"); root.classList.remove("cursor-live");
    };
    const loop = () => {
      const k = reduced ? 1 : .22;
      pos.x = lerp(pos.x, pointer.x, k);
      pos.y = lerp(pos.y, pointer.y, k);
      dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      ring.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
      raf = (Math.abs(pos.x - pointer.x) > .1 || Math.abs(pos.y - pointer.y) > .1) ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") { hide(); return; }
      pointer.x = e.clientX; pointer.y = e.clientY;
      show(e.clientX, e.clientY);
      kick();
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", hide);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", () => { if (document.hidden) hide(); });
    window.addEventListener("mouseout", (e) => { if (!e.relatedTarget) hide(); });
    window.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") cursor.classList.add("is-down"); });
    window.addEventListener("pointerup", () => cursor.classList.remove("is-down"));
    // after scrolling with the wheel the element under the pointer changes; refresh the hover state
    window.addEventListener("scroll", () => {
      clearTimeout(idleT);
      idleT = setTimeout(() => { if (visible) updateHover(document.elementFromPoint(pointer.x, pointer.y)); }, 80);
    }, { passive: true });

    const updateHover = (el) => {
      if (!el || !el.closest) { cursor.classList.remove("is-hover", "is-label"); return; }
      const lab = el.closest("[data-cursor]");
      const hov = el.closest("a, button, .chips li, [data-tilt]");
      if (lab) { label.textContent = lab.dataset.cursor; cursor.classList.add("is-label"); cursor.classList.remove("is-hover"); }
      else if (hov) { cursor.classList.add("is-hover"); cursor.classList.remove("is-label"); }
      else { cursor.classList.remove("is-hover", "is-label"); }
    };
    document.addEventListener("pointerover", (e) => updateHover(e.target));
    hide();
  }

  /* ------------------------------------------------------------------
     Magnetic elements + tilt card
     ------------------------------------------------------------------ */
  function initMagnetic() {
    if (!fineMQ.matches || reduced) return;
    $$("[data-magnetic]").forEach((el) => {
      const strength = el.classList.contains("contact__email") ? .22 : .35;
      el.style.transition = "transform .6s cubic-bezier(.22,1,.36,1)";
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.transition = "transform .25s cubic-bezier(.22,1,.36,1)";
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transition = "transform .8s cubic-bezier(.22,1,.36,1)";
        el.style.transform = "";
      });
    });
    $$("[data-tilt]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${(.5 - py) * 7}deg) rotateY(${(px - .5) * 9}deg)`;
        el.style.setProperty("--mx", `${px * 100}%`);
        el.style.setProperty("--my", `${py * 100}%`);
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ------------------------------------------------------------------
     Split headings into words for staggered reveals
     ------------------------------------------------------------------ */
  function splitWords() {
    $$("[data-split]").forEach((el) => {
      let i = 0;
      const walk = (node) => {
        Array.from(node.childNodes).forEach((child) => {
          if (child.nodeType === 3) {
            const parts = child.textContent.split(/(\s+)/);
            const frag = document.createDocumentFragment();
            parts.forEach((p) => {
              if (!p) return;
              if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
              const w = document.createElement("span"); w.className = "w";
              const inner = document.createElement("span"); inner.textContent = p;
              inner.style.setProperty("--i", i++);
              w.appendChild(inner); frag.appendChild(w);
            });
            child.replaceWith(frag);
          } else if (child.nodeType === 1) {
            walk(child);
          }
        });
      };
      walk(el);
      el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    });
  }

  /* ------------------------------------------------------------------
     Reveal on scroll + count-up numbers
     ------------------------------------------------------------------ */
  function initReveals() {
    const items = $$("[data-reveal], [data-split]");
    const counters = $$("[data-countup]");
    if (reduced || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      counters.forEach((el) => { el.textContent = el.dataset.countup; });
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: .12 });
    items.forEach((el) => { if (!el.closest(".hero")) io.observe(el); });

    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target, end = +el.dataset.countup, t0 = performance.now(), dur = 1400;
        const step = (t) => {
          const p = clamp((t - t0) / dur, 0, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4)));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        cio.unobserve(el);
      });
    }, { threshold: .6 });
    counters.forEach((el) => cio.observe(el));
  }

  /* ------------------------------------------------------------------
     Scroll engine: parallax, progress bar, nav state, drift elements
     ------------------------------------------------------------------ */
  function initScroll() {
    const hero = $("[data-hero]");
    const layers = $$(".hero__scene .layer").map((el) => ({ el, d: parseFloat(el.dataset.depth || 0) }));
    const drifts = $$("[data-drift]").map((el) => ({ el, s: parseFloat(el.dataset.drift), x: el.classList.contains("experience__bgword") }));
    const bar = $(".progress span");
    const nav = $("[data-nav]");
    const meta = $(".hero__meta");
    const scrollCue = $(".hero__scroll");
    const titleLayer = $(".layer--title");
    const evo = $("[data-evo]");
    const evoFill = evo ? $(".evo__fill", evo) : null;
    const evoStages = evo ? $$(".evo__stage", evo) : [];
    const mouse = { x: 0, y: 0 };
    const useMouse = fineMQ.matches;
    let heroH = hero ? hero.offsetHeight : innerHeight;
    let docH = 1, lastY = Math.max(0, scrollY), travel = 0, navHidden = false, frame = 0;

    const measure = () => {
      heroH = hero ? hero.offsetHeight : innerHeight;
      docH = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    };

    const setNavHidden = (v) => {
      if (!nav || v === navHidden) return;
      navHidden = v;
      nav.classList.toggle("is-hidden", v);
    };

    const update = () => {
      frame = 0;
      // clamp iOS rubber-band overscroll so it never reads as a change of direction
      const y = clamp(scrollY, 0, docH);
      if (bar) bar.style.transform = `scaleX(${(y / docH).toFixed(4)})`;

      if (nav) {
        nav.classList.toggle("is-scrolled", y > 40);
        const dy = y - lastY;
        // flip only after 24px of travel in one direction, so jitter and momentum never make it flicker
        if ((dy > 0 && travel < 0) || (dy < 0 && travel > 0)) travel = 0;
        travel += dy;
        if (root.classList.contains("menu-open") || y < heroH * .5) setNavHidden(false);
        else if (travel > 24) setNavHidden(true);
        else if (travel < -24) setNavHidden(false);
      }
      lastY = y;

      let easing = false;
      if (!reduced) {
        if (useMouse) {
          mouse.x = lerp(mouse.x, pointer.nx, .08);
          mouse.y = lerp(mouse.y, pointer.ny, .08);
          easing = Math.abs(mouse.x - pointer.nx) > .002 || Math.abs(mouse.y - pointer.ny) > .002;
        }
        if (y < heroH * 1.05) {
          for (const { el, d } of layers) {
            const sy = y * (1 - d) * .6;
            const mx = mouse.x * d * -16, my = mouse.y * d * -7;
            el.style.transform = `translate3d(${mx.toFixed(1)}px, ${(sy + my).toFixed(1)}px, 0)`;
          }
          if (titleLayer) titleLayer.style.opacity = String(1 - clamp((y - heroH * .15) / (heroH * .55), 0, 1));
          if (meta) {
            meta.style.opacity = String(1 - clamp(y / (heroH * .45), 0, 1));
            meta.style.transform = `translate3d(0, ${(y * .25).toFixed(1)}px, 0)`;
          }
          if (scrollCue) scrollCue.style.opacity = String(1 - clamp(y / (heroH * .2), 0, 1));
        } else {
          easing = false;
        }
        for (const dr of drifts) {
          const r = dr.el.parentElement.getBoundingClientRect();
          if (r.bottom < -100 || r.top > innerHeight + 100) continue;
          const prog = (innerHeight - r.top) / (innerHeight + r.height);
          dr.el.style.transform = dr.x
            ? `translate3d(${(prog * dr.s * 1400).toFixed(1)}px, 0, 0)`
            : `translate3d(0, ${((prog - .5) * dr.s * 600).toFixed(1)}px, 0)`;
        }
      }
      if (evoFill && !evo.closest(".sheet-src, .sheet")) {
        const r = evo.getBoundingClientRect();
        if (r.bottom > -100 && r.top < innerHeight + 100) {
          const p = clamp((innerHeight * .8 - r.top) / (r.height * .85), 0, 1);
          evo.style.setProperty("--p", p.toFixed(3));
          evoStages.forEach((st, i) => st.classList.toggle("is-lit", p >= i / evoStages.length + .02 || p > .97));
        }
      }
      if (easing) request();
    };

    // Draw only when something changed: a scroll, a resize, or the mouse easing toward the pointer.
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", () => { measure(); request(); }, { passive: true });
    window.addEventListener("load", () => { measure(); request(); });
    if (useMouse && !reduced) {
      window.addEventListener("pointermove", (e) => {
        pointer.nx = (e.clientX / innerWidth) * 2 - 1;
        pointer.ny = (e.clientY / innerHeight) * 2 - 1;
        if (scrollY < heroH) request();
      }, { passive: true });
    }
    measure();
    update();
  }

  /* ------------------------------------------------------------------
     Featured project: scroll-linked steps drive the system diagram
     ------------------------------------------------------------------ */
  function initRig() {
    const rig = $(".rig");
    if (!rig) return;
    const steps = $$(".step");
    const parts = $$(".rig__part", rig);
    const water = $(".rig__water", rig);
    const moistEl = $("[data-moisture]", rig);
    const valveEl = $("[data-valve]", rig);
    let moisture = 3.6, open = false, current = "", visible = false;

    let userAt = 0;
    const activate = (key, quiet) => {
      if (key === current) return;
      current = key;
      steps.forEach((s) => s.classList.toggle("is-active", s.dataset.step === key));
      parts.forEach((p) => p.classList.toggle("is-active", p.dataset.part === key));
    };
    activate(steps[0] ? steps[0].dataset.step : "", true);
    steps.forEach((s) => {
      s.tabIndex = 0;
      const pick = () => { userAt = Date.now(); activate(s.dataset.step); };
      s.addEventListener("mouseenter", pick);
      s.addEventListener("click", pick);
      s.addEventListener("focus", pick);
    });
    // walk through the six parts on its own while the diagram is on screen
    setInterval(() => {
      if (!visible || reduced || document.hidden || Date.now() - userAt < 6000 || !steps.length) return;
      const i = steps.findIndex((s) => s.dataset.step === current);
      activate(steps[(i + 1) % steps.length].dataset.step, true);
    }, 2400);

    // Simulated sensor loop: soil dries, valve opens, field floods, valve closes.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(rig);
    }
    // Thesis logic: average water height falls; pump on below 2 cm, off at 5 cm.
    const oledH = $("[data-oled-h]", rig), oledP = $("[data-oled-p]", rig), phoneH = $("[data-oled-h2]", rig);
    setInterval(() => {
      if (!visible) return;
      if (open) moisture = Math.min(5.6, moisture + .3 + Math.random() * .15);
      else moisture = Math.max(1.6, moisture - .07 - Math.random() * .06);
      if (!open && moisture < 2) open = true;
      if (open && moisture >= 5) open = false;
      const h = moisture.toFixed(1);
      rig.classList.toggle("is-open", open);
      if (moistEl) moistEl.textContent = h;
      if (valveEl) valveEl.textContent = open ? "On" : "Off";
      if (oledH) oledH.textContent = "AVG " + h + " cm";
      if (oledP) oledP.textContent = open ? "PUMP ON" : "PUMP OFF";
      if (phoneH) phoneH.textContent = h;
      if (water) water.setAttribute("y", (352 - moisture * 12).toFixed(1));
    }, reduced ? 2000 : 600);
  }

  /* ------------------------------------------------------------------
     Project visuals: AWD field scene and CropPred dashboard
     ------------------------------------------------------------------ */
  function initProjects() {
    const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
    const set = (el, k, v) => el && el.setAttribute(k, v);

    /* ---- AWD: a Boro season, one day per tick, run by the V2 rules ---- */
    const awd = $("[data-awd]");
    if (awd) {
      const SURF = 240, K = 5, Y = (cm) => SURF - cm * K;
      const nodes = $$("[data-node]", awd);
      const links = $$("[data-link]", awd);
      const rice = $$("[data-rice]", awd);
      const pump = $("[data-pump]", awd);
      const pond = $("[data-pond]", awd), ripple = $("[data-ripple]", awd), sat = $("[data-sat]", awd);
      const cloud = $("[data-cloud]", awd), sun = $("[data-sun]", awd);
      const trace = $("[data-trace]", awd), head = $("[data-head]", awd);
      const tx = { day: $("[data-day]", awd), stage: $("[data-stage]", awd), level: $("[data-level]", awd), cons: $("[data-cons]", awd), pump: $("[data-pumptxt]", awd) };
      const stages = [
        [0, "Establishment · shallow flood", 2, 5, "veg"],
        [15, "Vegetative · Safe AWD", -15, 5, "veg"],
        [62, "Flowering · kept flooded", 3, 5, "flower"],
        [96, "Ripening · Safe AWD", -15, 5, "ripe"],
        [142, "Drained before harvest", null, null, "ripe"]
      ];
      const stageOf = (d) => stages.reduce((a, s) => (d >= s[0] ? s : a), stages[0]);
      const cx = (d) => 20 + (d / 157) * 460, cy = (l) => 370 + ((8 - l) / 28) * 22;
      let day, level, shown, pumping, pts, fault, faultLeft, rain;
      const reset = () => { day = 0; level = 3.5; shown = 3.5; pumping = false; pts = []; fault = -1; faultLeft = 0; rain = 0; };
      reset();
      const sim = () => {
        const st = stageOf(day);
        const et = 0.5 + 0.3 * Math.sin((day / 157) * Math.PI);
        rain = Math.random() < 0.11 ? 1 + Math.random() * 3 : 0;
        level += rain - et - 0.15;
        if (st[2] !== null) {
          if (level <= st[2]) pumping = true;
          if (pumping) level += 2.6;
          if (level >= st[3]) pumping = false;
        } else pumping = false;
        level = clamp(level, -19.5, 7.5);
        if (faultLeft > 0) faultLeft--; else fault = -1;
        if (fault < 0 && Math.random() < 0.09) { fault = Math.floor(Math.random() * 4); faultLeft = 2; }
        pts.push(`${cx(day).toFixed(1)},${cy(level).toFixed(1)}`);
        // HUD + discrete state
        tx.day.textContent = String(day + 1).padStart(3, "0");
        tx.stage.textContent = st[1];
        awd.dataset.phase = st[4];
        pump.classList.toggle("is-on", pumping);
        tx.pump.textContent = pumping ? "PUMP ON" : "PUMP OFF";
        cloud.classList.toggle("is-on", rain > 0);
        sun.style.opacity = rain > 0 ? ".25" : "1";
        const g = Math.min(1, 0.45 + day / 110);
        rice.forEach((r) => r.setAttribute("transform", r.getAttribute("transform").replace(/scale\([^)]*\)/, `scale(${g.toFixed(3)})`)));
        nodes.forEach((n, i) => {
          const bad = i === fault;
          const val = bad ? level + (Math.random() < .5 ? -1 : 1) * (5 + Math.random() * 6) : level + (Math.random() - .5) * .5;
          n.classList.toggle("is-fault", bad);
          n._val = val;
          const r = $("[data-read]", n); r.textContent = (val >= 0 ? "+" : "−") + Math.abs(val).toFixed(1);
        });
        links.forEach((l, i) => l.classList.toggle("is-tx", (day + i) % 3 === 0));
        tx.cons.textContent = fault >= 0 ? `Consensus 3/4 · T${fault + 1} rejected` : "Consensus 4/4";
        set(trace, "points", pts.join(" "));
        set(head, "cx", cx(day).toFixed(1)); set(head, "cy", cy(level).toFixed(1));
        // sun arcs across the season
        const a = Math.PI * (day / 157);
        sun.setAttribute("transform", `translate(${(80 + 300 * day / 157).toFixed(1)} ${(120 - 52 * Math.sin(a)).toFixed(1)})`);
        cloud.setAttribute("transform", `translate(${(140 + 260 * day / 157).toFixed(1)} 84)`);
      };
      const draw = () => {
        shown += (level - shown) * 0.12;
        const y = Y(shown);
        tx.level.textContent = (shown >= 0 ? "+" : "−") + Math.abs(shown).toFixed(1);
        if (shown > 0) { set(pond, "y", y.toFixed(1)); set(pond, "height", (SURF - y).toFixed(1)); set(ripple, "y1", y.toFixed(1)); set(ripple, "y2", y.toFixed(1)); ripple.style.opacity = 1; }
        else { set(pond, "height", 0); ripple.style.opacity = 0; }
        const wt = Math.min(SURF, y);
        set(sat, "y", Math.max(SURF, y).toFixed(1));
        nodes.forEach((n) => {
          const tw = $("[data-tw]", n), beam = $("[data-beam]", n);
          const v = n.classList.contains("is-fault") ? n._val : shown;
          const ty = Y(clamp(v, -20, 8));
          set(tw, "y", Math.max(Y(8), Y(shown)).toFixed(1)); set(tw, "height", (Y(-20) - Math.max(Y(8), Y(shown))).toFixed(1));
          set(beam, "y2", ty.toFixed(1));
        });
        void wt;
      };
      if (reduced) { for (let i = 0; i < 46; i++) { sim(); day++; } day--; shown = level; draw(); }
      else {
        let last = 0, pause = 0;
        const loop = (t) => {
          requestAnimationFrame(loop);
          if (!onScreen(awd)) return;
          if (t - last > 230) {
            last = t;
            if (pause > 0) { pause--; if (!pause) reset(); }
            else { sim(); day++; if (day >= 157) pause = 10; }
          }
          draw();
        };
        requestAnimationFrame(loop);
      }
    }

    /* ---- CropPred: a district tile map, a trend-plus-forecast chart and the pipeline ---- */
    const cp = $("[data-cp]");
    if (cp) {
      const hexes = $$("[data-hex]", cp);
      const sel = $("[data-sel]", cp);
      const dots = $$("[data-dot]", cp);
      const fan = $("[data-fan]", cp), trend = $("[data-trend]", cp), fc = $("[data-fc]", cp);
      const steps = $$("[data-step]", cp), pulse = $("[data-pulse]", cp);
      const tx = { season: $("[data-season]", cp), dist: $("[data-dist]", cp), yld: $("[data-yield]", cp) };
      const seasons = [["BORO", 4.3, .5], ["AMAN", 2.6, .4], ["AUS", 2.2, .35]];
      // deterministic pseudo-random, so each district keeps its own shape
      const rnd = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
      const cx0 = 272, cx1 = 482, cy0 = 74, cy1 = 196;
      const X = (y) => cx0 + ((y - 2009) / 20) * (cx1 - cx0);
      let si = 0, di = 0, lo = 0, hi = 1;
      const yld = (d, y) => {
        const [, base, sp] = seasons[si];
        const lvl = base + (rnd(d, si) - .5) * sp * 2;
        const slope = .02 + rnd(d, 9 + si) * .05;
        return lvl + slope * (y - 2009);
      };
      const Yv = (v) => cy1 - ((v - lo) / (hi - lo)) * (cy1 - cy0);
      const paintMap = () => {
        const vals = hexes.map((_, d) => yld(d, 2029));
        const mn = Math.min(...vals), mx = Math.max(...vals);
        hexes.forEach((h, d) => h.style.setProperty("--v", ((vals[d] - mn) / (mx - mn)).toFixed(2)));
        tx.season.textContent = seasons[si][0];
      };
      const pick = () => {
        const h = hexes[di];
        set(sel, "points", h.getAttribute("points"));
        tx.dist.textContent = String(di + 1).padStart(2, "0");
        const obs = [];
        for (let y = 2009; y <= 2024; y++) obs.push(yld(di, y) + (rnd(di * 31 + y, si) - .5) * .5);
        const end = yld(di, 2029);
        lo = Math.min(...obs, end - .6) - .2; hi = Math.max(...obs, end + .6) + .2;
        dots.forEach((c, i) => set(c, "cy", Yv(obs[i]).toFixed(1)));
        set(trend, "d", `M${X(2009)} ${Yv(yld(di, 2009)).toFixed(1)} L${X(2024)} ${Yv(yld(di, 2024)).toFixed(1)}`);
        set(fc, "d", `M${X(2024)} ${Yv(yld(di, 2024)).toFixed(1)} L${X(2029)} ${Yv(end).toFixed(1)}`);
        const w = .25 + rnd(di, 77) * .35;
        set(fan, "d", `M${X(2024)} ${Yv(yld(di, 2024)).toFixed(1)} L${X(2029)} ${Yv(end + w).toFixed(1)} L${X(2029)} ${Yv(end - w).toFixed(1)}Z`);
        tx.yld.textContent = end.toFixed(2);
        $$("[data-fbar]", cp).forEach((b) => {
          const [j, k] = b.dataset.fbar.split("-").map(Number);
          b.style.transform = `scaleY(${(.15 + rnd(di * 7 + k, j + si * 5) * .85).toFixed(2)})`;
        });
      };
      paintMap(); pick();
      if (!reduced) {
        let n = 0, t0 = 0;
        const tick = () => {
          if (!onScreen(cp)) return;
          n++;
          di = (di + 7 + Math.floor(rnd(n, 3) * 9)) % 64;
          if (n % 8 === 0) { si = (si + 1) % 3; paintMap(); }
          pick();
        };
        setInterval(tick, 2200);
        const run = (t) => {
          requestAnimationFrame(run);
          if (!onScreen(cp)) return;
          if (!t0) t0 = t;
          const f = ((t - t0) % 5000) / 5000;
          set(pulse, "cx", (26 + f * 460).toFixed(1));
          const k = Math.min(4, Math.floor(f * 5));
          steps.forEach((s, i) => s.classList.toggle("is-on", i <= k));
        };
        requestAnimationFrame(run);
      } else steps.forEach((s) => s.classList.add("is-on"));
    }
  }


  /* ------------------------------------------------------------------
     Lightbox for images such as the award certificate
     ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------
     Sponsor rail: a CSS marquee; scrolling the page briefly speeds it up
     ------------------------------------------------------------------ */
  function initSponsors() {
    const rail = $("[data-sponsors]");
    if (!rail || reduced || !rail.getAnimations) return;
    let anims = [], lastY = window.scrollY, rate = 1, raf = 0, visible = false;
    const grab = () => { anims = $$(".sponsors__set", rail).flatMap((el) => el.getAnimations()); };
    const ease = () => {
      raf = 0;
      rate += (1 - rate) * 0.06;
      if (Math.abs(rate - 1) < 0.02) rate = 1;
      anims.forEach((an) => { an.playbackRate = rate; });
      if (rate !== 1) raf = requestAnimationFrame(ease);
    };
    window.addEventListener("scroll", () => {
      const y = window.scrollY, dy = Math.abs(y - lastY); lastY = y;
      if (!visible) return;
      if (!anims.length) grab();
      rate = Math.min(4, Math.max(rate, 1 + dy * 0.05));
      if (!raf) raf = requestAnimationFrame(ease);
    }, { passive: true });
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) grab(); }).observe(rail);
  }

  /* ------------------------------------------------------------------
     Shobdo Vandar: Bangla and English words scramble into each other
     ------------------------------------------------------------------ */
  function initGlyph() {
    const stage = $("[data-glyph]");
    if (!stage) return;
    const el = $(".glyph", stage);
    const out = $(".glyph-trans b", stage);
    const pairs = stage.dataset.pairs.split("|").map((p) => p.split(":"));
    const seq = pairs.flatMap(([bn, en]) => [[bn, "bn", en], [en, "en", en]]);
    if (reduced) return;
    const BN = "অআইউএকখগঘচছজঝটঠডঢতথদধনপফবভমযরলশষসহ";
    const EN = "abcdefghijklmnopqrstuvwxyz";
    let i = 0, timer = 0, raf = 0, visible = false;
    // split into user-perceived characters so Bangla conjuncts stay intact
    const seg = (typeof Intl !== "undefined" && Intl.Segmenter) ? new Intl.Segmenter("bn", { granularity: "grapheme" }) : null;
    const graphemes = (w) => seg ? Array.from(seg.segment(w), (x) => x.segment) : Array.from(w);
    const set = (txt, lang) => {
      el.textContent = txt; el.dataset.text = txt;
      el.lang = lang; el.classList.toggle("is-en", lang === "en");
    };
    const morph = () => {
      i = (i + 1) % seq.length;
      const [word, lang, en] = seq[i];
      const target = graphemes(word);
      const pool = lang === "bn" ? EN + BN : BN;
      const frames = 14;
      let f = 0;
      el.classList.remove("is-glitch"); void el.offsetWidth; el.classList.add("is-glitch");
      cancelAnimationFrame(raf);
      const step = () => {
        f++;
        const settled = Math.floor((f / frames) * target.length);
        let html = "";
        for (let k = 0; k < target.length; k++) {
          html += k < settled ? target[k] : '<span class="scr">' + pool[(Math.random() * pool.length) | 0] + "</span>";
        }
        el.innerHTML = html; el.dataset.text = el.textContent;
        if (f < frames) raf = requestAnimationFrame(() => setTimeout(step, 40));
        else { set(word, lang); if (out) out.textContent = en; }
      };
      step();
    };
    const loop = () => { clearTimeout(timer); if (!visible || document.hidden) return; morph(); timer = setTimeout(loop, 2600); };
    new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
      if (visible) { clearTimeout(timer); timer = setTimeout(loop, 900); } else clearTimeout(timer);
    }).observe(stage);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && visible) { clearTimeout(timer); timer = setTimeout(loop, 600); } });
  }

  /* ------------------------------------------------------------------
     Details sheet: long content lives off the page and slides in on demand
     ------------------------------------------------------------------ */
  function initSheets() {
    const triggers = $$("[data-sheet]");
    if (!triggers.length) return;
    const sheet = document.createElement("div");
    sheet.className = "sheet";
    sheet.setAttribute("aria-hidden", "true");
    sheet.innerHTML = '<div class="sheet__scrim" data-close></div>' +
      '<div class="sheet__panel" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">' +
      '<header class="sheet__head"><div><span class="sheet__kicker mono"></span><h2 class="sheet__title" id="sheet-title"></h2></div>' +
      '<button class="sheet__close" type="button" aria-label="Close details" data-close>\u00d7</button></header>' +
      '<div class="sheet__body"></div>' +
      '<nav class="sheet__seq" aria-label="More projects" hidden><button type="button" class="sheet__step" data-step-to="-1"><span aria-hidden="true">←</span> <b></b></button><button type="button" class="sheet__step sheet__step--next" data-step-to="1"><b></b> <span aria-hidden="true">→</span></button></nav></div>';
    body.appendChild(sheet);
    const panel = $(".sheet__panel", sheet);
    const content = $(".sheet__body", sheet);
    const kicker = $(".sheet__kicker", sheet);
    const title = $(".sheet__title", sheet);
    const seqNav = $(".sheet__seq", sheet);
    const seqBtns = $$("[data-step-to]", sheet);
    const sequence = (s) => $$(`.sheet-src[data-seq="${s.dataset.seq}"]`).map((n) => n.id);
    const seqOf = (s) => (s && s.dataset.seq ? sequence(s) : null);
    let seqIds = null;
    let src = null, opener = null, pushed = false, backT = 0;

    const putBack = () => { if (!src) return; while (content.firstChild) src.appendChild(content.firstChild); src = null; };
    const play = () => {
      const anim = $$("[data-reveal], [data-split], .viz", content);
      const evos = $$(".evo", content);
      const stages = $$(".evo__stage", content);
      anim.forEach((e) => e.classList.remove("is-in"));
      evos.forEach((e) => e.style.setProperty("--p", "0"));
      stages.forEach((e) => e.classList.remove("is-lit"));
      requestAnimationFrame(() => requestAnimationFrame(() => {
        anim.forEach((e) => e.classList.add("is-in"));
        evos.forEach((e) => e.style.setProperty("--p", "1"));
        stages.forEach((e, i) => setTimeout(() => e.classList.add("is-lit"), reduced ? 0 : 350 + i * 260));
      }));
    };
    const open = (id, from) => {
      const s = document.getElementById(id);
      if (!s) return;
      clearTimeout(backT);
      putBack();
      src = s; opener = from;
      sheet.classList.toggle("sheet--paper", s.dataset.theme === "paper");
      kicker.textContent = s.dataset.kicker || "";
      title.textContent = s.dataset.title || "";
      // the panel is rebuilt from the page each time, so collect the sequence before content moves
      seqIds = seqOf(s) || seqIds;
      if (s.dataset.seq && seqIds) {
        const i = seqIds.indexOf(id), n = seqIds.length;
        seqBtns.forEach((b) => {
          const to = seqIds[(i + Number(b.dataset.stepTo) + n) % n];
          b.dataset.target = to;
          $("b", b).textContent = (document.getElementById(to) || {}).dataset ? document.getElementById(to).dataset.kicker : "";
        });
        seqNav.hidden = false;
      } else seqNav.hidden = true;
      while (s.firstChild) content.appendChild(s.firstChild);
      content.scrollTop = 0;
      sheet.classList.add("is-open");
      sheet.setAttribute("aria-hidden", "false");
      root.classList.add("sheet-open");
      body.style.overflow = "hidden";
      play();
      panel.focus({ preventScroll: true });
      if (!pushed) { try { history.pushState({ sheet: id }, ""); pushed = true; } catch (e) { /* ignore */ } }
    };
    const close = (fromHistory) => {
      if (!sheet.classList.contains("is-open")) return;
      sheet.classList.remove("is-open");
      sheet.setAttribute("aria-hidden", "true");
      root.classList.remove("sheet-open");
      body.style.overflow = "";
      backT = setTimeout(putBack, 650);
      if (opener) opener.focus({ preventScroll: true });
      if (pushed) { pushed = false; if (!fromHistory) history.back(); }
    };

    triggers.forEach((t) => t.addEventListener("click", (e) => { e.preventDefault(); open(t.dataset.sheet, t); }));
    sheet.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) { close(); return; }
      const step = e.target.closest("[data-step-to]");
      if (step && step.dataset.target) { open(step.dataset.target, opener); return; }
      const a = e.target.closest('a[href^="#"]');
      if (a) {
        e.preventDefault();
        const target = document.querySelector(a.getAttribute("href"));
        close();
        if (target) setTimeout(() => target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }), 420);
      }
    });
    window.addEventListener("popstate", () => close(true));
    document.addEventListener("keydown", (e) => {
      if (!sheet.classList.contains("is-open")) return;
      if (e.key === "Escape") { close(); return; }
      if (e.key !== "Tab") return;
      const f = $$('a[href], button, [tabindex]:not([tabindex="-1"])', panel).filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  function initLightbox() {
    const triggers = $$("[data-lightbox]");
    if (!triggers.length) return;
    const box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Image preview");
    box.innerHTML = '<img alt=""><button class="lightbox__close" type="button" aria-label="Close preview">\u00d7</button>';
    body.appendChild(box);
    const img = box.querySelector("img");
    const closeBtn = box.querySelector(".lightbox__close");
    let opener = null;
    const close = () => {
      box.classList.remove("is-open");
      body.style.overflow = "";
      if (opener) opener.focus();
    };
    triggers.forEach((t) => t.addEventListener("click", () => {
      opener = t;
      img.src = t.dataset.lightbox;
      const inner = t.querySelector("img");
      img.alt = inner ? inner.alt : "";
      box.classList.add("is-open");
      body.style.overflow = "hidden";
      closeBtn.focus();
    }));
    box.addEventListener("click", (e) => { if (e.target !== img) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && box.classList.contains("is-open")) close(); });
  }

  /* ------------------------------------------------------------------
     Navigation: mobile menu, active link
     ------------------------------------------------------------------ */
  function initNav() {
    const toggle = $(".menu-toggle");
    const menu = $("#menu");
    if (toggle && menu) {
      const setOpen = (open) => {
        root.classList.toggle("menu-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        if (open) menu.hidden = false;
        body.style.overflow = open ? "hidden" : "";
      };
      toggle.addEventListener("click", () => setOpen(!root.classList.contains("menu-open")));
      $$("a", menu).forEach((a) => a.addEventListener("click", () => setOpen(false)));
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
      window.addEventListener("resize", () => { if (innerWidth > 860) setOpen(false); });
    }

    const links = $$(".nav__links a");
    const map = new Map();
    links.forEach((a) => (a.dataset.for || a.getAttribute("href").slice(1)).split(" ").forEach((id) => map.set(id, a)));
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          links.forEach((a) => a.classList.remove("is-active"));
          const a = map.get(en.target.id);
          if (a) a.classList.add("is-active");
        });
      }, { rootMargin: "-40% 0px -55% 0px" });
      $$("main section[id]").forEach((s) => io.observe(s));
    }
  }

  /* ------------------------------------------------------------------
     Clock (Asia/Dhaka) + year
     ------------------------------------------------------------------ */
  function initClock() {
    const els = $$("[data-clock]");
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });
    const tick = () => { const t = fmt.format(new Date()); els.forEach((e) => { e.textContent = t; }); };
    tick(); setInterval(tick, 15000);
    const y = $("[data-year]"); if (y) y.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------
     Loader
     ------------------------------------------------------------------ */
  function runLoader(done) {
    const loader = $(".loader");
    if (!loader || reduced) { if (loader) loader.remove(); done(); return; }
    body.classList.add("is-loading");
    const count = $("[data-count]", loader);
    const bar = $(".loader__bar span", loader);
    const t0 = performance.now(), dur = 1300;
    const step = (t) => {
      const p = clamp((t - t0) / dur, 0, 1);
      const e = 1 - Math.pow(1 - p, 3);
      count.textContent = Math.round(e * 100);
      bar.style.transform = `scaleX(${e})`;
      if (p < 1) requestAnimationFrame(step);
      else {
        loader.classList.add("is-done");
        body.classList.remove("is-loading");
        setTimeout(done, 250);
        setTimeout(() => loader.remove(), 1200);
      }
    };
    requestAnimationFrame(step);
  }


  /* ------------------------------------------------------------------
     Tenure: keep the "since" figures current without editing the page
     ------------------------------------------------------------------ */
  function initTenure() {
    const now = new Date();
    const months = (y, m) => (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m);
    const fmt = (n) => {
      const y = Math.floor(n / 12), mo = n % 12;
      return (y ? y + (y === 1 ? " yr" : " yrs") : "") + (mo ? (y ? " " : "") + mo + (mo === 1 ? " mo" : " mos") : "");
    };
    const bat = months(2024, 8), total = months(2021, 10);
    if (bat < 1 || total < 1) return;
    const b = $("[data-tenure-bat]"); if (b) b.textContent = fmt(bat);
    const t = $("[data-tenure-total]"); if (t) t.textContent = String(Math.floor(total / 12));
    const bar = $("[data-tenure-bat-bar]"); if (bar) bar.style.setProperty("--w", String(bat));
  }


  /* ------------------------------------------------------------------
     Back to where you were: after an in-page jump, a round arrow button
     returns to the spot the link was clicked from, then disappears
     ------------------------------------------------------------------ */
  function initBackTo() {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "backto";
    btn.setAttribute("aria-label", "Back to where you were");
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>';
    body.appendChild(btn);
    let from = null, armed = 0;
    const hide = () => { from = null; btn.classList.remove("is-on"); };
    const show = () => {
      if (from === null) return;
      if (Math.abs(scrollY - from) < 200) { hide(); return; }
      btn.classList.toggle("is-down", from > scrollY);
      btn.classList.add("is-on");
    };
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute("href").length < 2) return;
      if (a.closest(".nav, .menu, .skip") || a.classList.contains("hero__scroll")) return;
      from = scrollY;
      btn.classList.remove("is-on");
      clearTimeout(armed);
      armed = setTimeout(show, 1100);
    }, true);
    btn.addEventListener("click", () => {
      if (from === null) return;
      const y = from;
      hide();
      window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
    });
    // reaching the old spot by hand also retires the button
    addEventListener("scroll", () => { if (from !== null && btn.classList.contains("is-on") && Math.abs(scrollY - from) < 120) hide(); }, { passive: true });
  }

  /* ------------------------------------------------------------------ */
  buildScene();
  splitWords();
  initClock();
  initBackTo();
  initTenure();
  initNav();
  initCursor();
  initMagnetic();
  initScroll();
  initRig();
  initProjects();
  initLightbox();
  initSponsors();
  initGlyph();
  initSheets();

  const start = () => {
    root.classList.add("is-ready");
    $$(".hero [data-reveal]").forEach((el, i) => setTimeout(() => el.classList.add("is-in"), 500 + i * 120));
    initReveals();
  };
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]).then(() => runLoader(start));
  } else {
    runLoader(start);
  }

  reduceMQ.addEventListener && reduceMQ.addEventListener("change", (e) => { reduced = e.matches; });
})();
