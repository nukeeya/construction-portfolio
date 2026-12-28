(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile navigation ------------------------------------------------------ */
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.getElementById("site-nav");

  function setNav(open) {
    if (!header || !navToggle) return;
    header.classList.toggle("nav-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  function closeNav() {
    setNav(false);
  }

  if (navToggle) {
    navToggle.addEventListener("click", () => {
      setNav(!header.classList.contains("nav-open"));
    });
  }

  if (siteNav) {
    siteNav.addEventListener("click", (event) => {
      if (event.target.closest("a, button")) closeNav();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNav();
  });

  document.addEventListener("click", (event) => {
    if (!header || !header.classList.contains("nav-open")) return;
    if (!header.contains(event.target)) closeNav();
  });

  /* Projects slider -------------------------------------------------------- */
  const projectScroller = document.getElementById("project-scroller");
  const projectNext = document.querySelector(".projects__next");

  function projectStep() {
    if (!projectScroller) return 0;
    const card = projectScroller.querySelector(".project-card");
    if (!card) return 0;
    const styles = window.getComputedStyle(projectScroller);
    const gap = parseFloat(styles.columnGap || styles.gap || "0") || 0;
    return card.getBoundingClientRect().width + gap;
  }

  function syncProjectButton() {
    if (!projectScroller || !projectNext) return;
    const hasOverflow = projectScroller.scrollWidth > projectScroller.clientWidth + 4;
    projectNext.hidden = !hasOverflow;
  }

  if (projectScroller && projectNext) {
    projectNext.addEventListener("click", () => {
      const maxScroll = projectScroller.scrollWidth - projectScroller.clientWidth;
      const behavior = reduceMotion ? "auto" : "smooth";

      if (projectScroller.scrollLeft >= maxScroll - 8) {
        projectScroller.scrollTo({ left: 0, behavior });
      } else {
        projectScroller.scrollBy({ left: projectStep(), behavior });
      }
    });

    window.addEventListener("resize", syncProjectButton);
    syncProjectButton();

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(syncProjectButton);
      resizeObserver.observe(projectScroller);
    }
  }

  /* Promise slider --------------------------------------------------------- */
  const promiseData = [
    {
      text: "Practical, reliable construction, delivered with professionalism, safety and care.",
      role: "Quality \u2022 Safety \u2022 Commitment"
    },
    {
      text: "We build long-term value through integrity, transparency and dependable service.",
      role: "Integrity \u2022 Transparency \u2022 Trust"
    },
    {
      text: "Careful planning, safe work methods and practical workmanship guide every stage of our projects.",
      role: "Planning \u2022 Safe Delivery \u2022 Value"
    }
  ];

  const promiseQuote = document.querySelector(".promise__quote");
  const promiseText = document.getElementById("promise-text");
  const promiseRole = document.getElementById("promise-role");
  const promiseCurrent = document.getElementById("promise-current");
  const promisePrev = document.querySelector("[data-promise-prev]");
  const promiseNext = document.querySelector("[data-promise-next]");
  let promiseIndex = 0;
  let promiseTimer = null;

  function showPromise(nextIndex) {
    if (!promiseQuote || !promiseText || !promiseRole || !promiseCurrent) return;
    promiseIndex = (nextIndex + promiseData.length) % promiseData.length;
    const next = promiseData[promiseIndex];

    const apply = () => {
      promiseText.textContent = next.text;
      promiseRole.textContent = next.role;
      promiseCurrent.textContent = String(promiseIndex + 1).padStart(2, "0");
      promiseQuote.classList.remove("is-changing");
    };

    window.clearTimeout(promiseTimer);

    if (reduceMotion) {
      apply();
      return;
    }

    promiseQuote.classList.add("is-changing");
    promiseTimer = window.setTimeout(apply, 180);
  }

  if (promisePrev) {
    promisePrev.addEventListener("click", () => showPromise(promiseIndex - 1));
  }

  if (promiseNext) {
    promiseNext.addEventListener("click", () => showPromise(promiseIndex + 1));
  }

  /* Statistics count-up ---------------------------------------------------- */
  const statValues = Array.from(document.querySelectorAll(".stat__value[data-count]"));
  const statsSection = document.querySelector(".stats");

  if (statValues.length && !reduceMotion) {
    const formatStat = (element, value) => `${value}${element.dataset.suffix || ""}`;

    statValues.forEach((element) => {
      element.textContent = formatStat(element, 0);
    });

    const animateStat = (element) => {
      const target = Number(element.dataset.count);
      if (!Number.isFinite(target)) return;

      const duration = Math.min(1600, 850 + target * 8);
      const startTime = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = formatStat(element, Math.round(target * eased));

        if (progress < 1) {
          window.requestAnimationFrame(tick);
        } else {
          element.textContent = formatStat(element, target);
        }
      };

      window.requestAnimationFrame(tick);
    };

    if (statsSection && "IntersectionObserver" in window) {
      let hasPlayed = false;
      const statsObserver = new IntersectionObserver(
        (entries) => {
          if (hasPlayed) return;
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            hasPlayed = true;
            statValues.forEach(animateStat);
            statsObserver.disconnect();
          });
        },
        { threshold: 0.35 }
      );

      statsObserver.observe(statsSection);
    } else {
      statValues.forEach(animateStat);
    }
  }

  /* Active navigation link ------------------------------------------------- */
  const trackedSections = ["home", "projects", "services", "about", "why", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = Array.from(document.querySelectorAll(".site-nav a.nav-link"));

  function setActiveNav(id) {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && trackedSections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveNav(visible.target.id);
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: [0, 0.1, 0.25, 0.5]
      }
    );

    trackedSections.forEach((section) => sectionObserver.observe(section));
  }
})();
