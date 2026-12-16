/* May Zhang — SNF Paideia portfolio
   Scroll-spy for the left nav, a fade-in for sections, and the image lightbox.
   No dependencies. Safe to open as a file (index.html). */

(function () {
  document.documentElement.classList.add("js");

  const navLinks = Array.from(document.querySelectorAll(".nav a"));
  const sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Highlight the nav item for the section nearest the top third of the viewport. */
  function setActiveNav() {
    if (!sections.length) return;

    const marker = window.innerHeight * 0.32;
    let currentId = sections[0].id;

    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= marker) {
        currentId = section.id;
      }
    });

    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) currentId = sections[sections.length - 1].id;

    navLinks.forEach(function (link) {
      const active = link.getAttribute("href") === "#" + currentId;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      setActiveNav();
      ticking = false;
    });
  }

  setActiveNav();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* Move focus to the section for keyboard and screen-reader users. */
  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      const section = document.querySelector(link.getAttribute("href"));
      if (!section) return;
      section.tabIndex = -1;
      window.setTimeout(
        function () {
          section.focus({ preventScroll: true });
        },
        reducedMotion ? 0 : 350
      );
    });
  });

  /* Fade sections in as they enter. Skipped when the user prefers less motion. */
  if (!reducedMotion && "IntersectionObserver" in window) {
    const reveals = document.querySelectorAll(".reveal");
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* Lightbox — full, uncropped image. Escape and the close button dismiss it. */
  const dialog = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const closeButton = dialog.querySelector(".lightbox-close");
  let lastTrigger = null;

  function openLightbox(trigger) {
    const full = trigger.getAttribute("data-full");
    const alt = trigger.getAttribute("data-alt") || "";
    lightboxImg.src = full;
    lightboxImg.alt = alt;
    lightboxCaption.textContent = alt;
    lastTrigger = trigger;
    dialog.showModal();
  }

  document.querySelectorAll(".figure").forEach(function (button) {
    var alt = button.getAttribute("data-alt") || "";
    button.setAttribute("aria-label", "Enlarge image: " + alt);
    button.addEventListener("click", function () {
      openLightbox(button);
    });
  });

  closeButton.addEventListener("click", function () {
    dialog.close();
  });

  /* Click the backdrop (the dialog itself, not the figure) to close. */
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", function () {
    lightboxImg.removeAttribute("src");
    lightboxImg.alt = "";
    lightboxCaption.textContent = "";
    if (lastTrigger) lastTrigger.focus();
  });
})();
