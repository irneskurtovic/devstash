// DevStash homepage prototype: chaos icons, navbar, scroll reveal, pricing toggle, footer year.
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  initNavbar();
  initReveal();
  initChaos();
  initPricingToggle();
  setYear();

  // Navbar gets more opaque once the page scrolls.
  function initNavbar() {
    const nav = document.getElementById("nav");
    if (!nav) return;
    const update = () => nav.classList.toggle("scrolled", window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  // Elements with .reveal fade in as they enter the viewport.
  function initReveal() {
    const elements = document.querySelectorAll(".reveal");
    const tags = document.querySelector(".ai-tags");

    if (reducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");
          if (tags && entry.target.contains(tags)) playTags(tags);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );
    elements.forEach((el) => observer.observe(el));
  }

  // The AI tags pop in one by one, as if just generated.
  function playTags(container) {
    container.querySelectorAll(".tag").forEach((tag, index) => {
      tag.style.animationDelay = `${0.4 + index * 0.18}s`;
    });
    container.classList.add("animate");
  }

  // Floating icons that drift, bounce off the walls and move away from the cursor.
  function initChaos() {
    const box = document.getElementById("chaos");
    if (!box) return;

    const icons = Array.from(box.querySelectorAll(".chaos-icon"));
    const size = 52;
    const baseSpeed = 0.6;
    const maxSpeed = 5;
    const repelRadius = 110;
    const repelForce = 0.9;

    let width = box.clientWidth;
    let height = box.clientHeight;
    const pointer = { x: 0, y: 0, active: false };

    const bodies = icons.map((el, index) => {
      const angle = Math.random() * Math.PI * 2;
      const cols = 4;
      return {
        el,
        // Start spread over a loose grid so icons don't overlap at first.
        x: ((index % cols) + 0.5) * (width / cols) - size / 2 + (Math.random() - 0.5) * 20,
        y: (Math.floor(index / cols) + 0.5) * (height / 2) - size / 2 + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * baseSpeed,
        vy: Math.sin(angle) * baseSpeed,
        phase: Math.random() * Math.PI * 2,
      };
    });

    const render = (body, time) => {
      const rotation = Math.sin(time / 1400 + body.phase) * 12;
      const scale = 1 + Math.sin(time / 900 + body.phase) * 0.06;
      body.el.style.transform = `translate(${body.x}px, ${body.y}px) rotate(${rotation}deg) scale(${scale})`;
    };

    if (reducedMotion) {
      bodies.forEach((body) => render(body, 0));
      return;
    }

    box.addEventListener("pointermove", (event) => {
      const rect = box.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    });
    box.addEventListener("pointerleave", () => {
      pointer.active = false;
    });

    new ResizeObserver(() => {
      width = box.clientWidth;
      height = box.clientHeight;
    }).observe(box);

    // Only animate while the box is on screen.
    let visible = true;
    let frame = 0;
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(step);
    }).observe(box);

    function step(time) {
      frame = 0;
      if (!visible) return;

      for (const body of bodies) {
        if (pointer.active) {
          const dx = body.x + size / 2 - pointer.x;
          const dy = body.y + size / 2 - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          if (distance < repelRadius) {
            const push = ((repelRadius - distance) / repelRadius) * repelForce;
            body.vx += (dx / distance) * push;
            body.vy += (dy / distance) * push;
          }
        }

        // Ease back toward a calm drift after being pushed.
        const speed = Math.hypot(body.vx, body.vy) || 1;
        const target = speed > baseSpeed ? Math.max(baseSpeed, speed * 0.97) : baseSpeed;
        const limited = Math.min(target, maxSpeed);
        body.vx = (body.vx / speed) * limited;
        body.vy = (body.vy / speed) * limited;

        body.x += body.vx;
        body.y += body.vy;

        if (body.x <= 0) {
          body.x = 0;
          body.vx = Math.abs(body.vx);
        } else if (body.x >= width - size) {
          body.x = width - size;
          body.vx = -Math.abs(body.vx);
        }
        if (body.y <= 0) {
          body.y = 0;
          body.vy = Math.abs(body.vy);
        } else if (body.y >= height - size) {
          body.y = height - size;
          body.vy = -Math.abs(body.vy);
        }

        render(body, time);
      }

      frame = requestAnimationFrame(step);
    }

    frame = requestAnimationFrame(step);
  }

  // Monthly / yearly switch for the Pro plan.
  function initPricingToggle() {
    const options = document.querySelectorAll(".toggle-option");
    const amount = document.getElementById("pro-amount");
    const period = document.getElementById("pro-period");
    const note = document.getElementById("pro-note");
    if (!amount || !period || !note) return;

    const plans = {
      monthly: { amount: "$8", period: "/month", note: "Billed monthly. Cancel anytime." },
      yearly: { amount: "$72", period: "/year", note: "Billed yearly. That's $6/month, 25% off." },
    };

    options.forEach((option) => {
      option.addEventListener("click", () => {
        const plan = plans[option.dataset.period];
        if (!plan) return;
        options.forEach((other) => {
          const active = other === option;
          other.classList.toggle("active", active);
          other.setAttribute("aria-pressed", String(active));
        });
        amount.textContent = plan.amount;
        period.textContent = plan.period;
        note.textContent = plan.note;
      });
    });
  }

  function setYear() {
    const year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());
  }
})();
