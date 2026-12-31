(function () {
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const drawer = document.querySelector(".drawer");
  const scrim = document.querySelector(".scrim");
  const modal = document.querySelector(".modal");
  const modalDialog = modal ? modal.querySelector(".modal-dialog") : null;
  const openers = document.querySelectorAll("[data-open-modal]");
  const closers = document.querySelectorAll("[data-close-modal]");
  let lastFocus = null;

  function setExpanded(el, open) {
    if (el) el.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function openNav() {
    document.body.classList.add("nav-open");
    drawer.classList.add("is-open");
    scrim.classList.add("is-open");
    setExpanded(menuToggle, true);
    drawer.querySelector("a, button")?.focus();
  }

  function closeNav() {
    document.body.classList.remove("nav-open");
    drawer.classList.remove("is-open");
    if (!modal || !modal.classList.contains("is-open")) {
      scrim.classList.remove("is-open");
    }
    setExpanded(menuToggle, false);
  }

  function getFocusable(root) {
    return Array.from(
      root.querySelectorAll(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.hasAttribute("hidden") && el.offsetParent !== null);
  }

  function openModal() {
    if (!modal) return;
    lastFocus = document.activeElement;
    closeNav();
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    scrim.classList.add("is-open");
    const first = modal.querySelector("select, input, textarea, button");
    if (first) first.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (!drawer.classList.contains("is-open")) {
      scrim.classList.remove("is-open");
    }
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", function () {
      if (drawer.classList.contains("is-open")) closeNav();
      else openNav();
    });
  }

  scrim.addEventListener("click", function () {
    closeNav();
    closeModal();
  });

  document.querySelectorAll("[data-close-nav]").forEach(function (btn) {
    btn.addEventListener("click", closeNav);
  });

  openers.forEach(function (btn) {
    btn.addEventListener("click", function (event) {
      event.preventDefault();
      openModal();
    });
  });

  closers.forEach(function (btn) {
    btn.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (modal && modal.classList.contains("is-open")) closeModal();
      else if (drawer.classList.contains("is-open")) closeNav();
    }
    if (event.key === "Tab" && modal && modal.classList.contains("is-open") && modalDialog) {
      const nodes = getFocusable(modalDialog);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  document.querySelectorAll(".faq-item button").forEach(function (button) {
    button.addEventListener("click", function () {
      const expanded = button.getAttribute("aria-expanded") === "true";
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      button.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (panel) panel.hidden = expanded;
    });
  });

  function bindForm(form) {
    if (!form) return;
    const confirm = form.parentElement.querySelector(".confirm");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const honey = form.querySelector('[name="_honey"]');
      if (honey && honey.value) return;
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      form.hidden = true;
      if (confirm) {
        confirm.classList.add("is-visible");
        confirm.setAttribute("tabindex", "-1");
        confirm.focus();
      }
    });
  }

  document.querySelectorAll("form[data-preview-form]").forEach(bindForm);

  const reveals = document.querySelectorAll(".reveal");
  function showAllReveals() {
    reveals.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  function revealIfVisible(el) {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      el.classList.add("is-visible");
      return true;
    }
    return false;
  }

  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    showAllReveals();
  } else {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach(function (el) {
      if (!revealIfVisible(el)) observer.observe(el);
    });
    window.setTimeout(showAllReveals, 1800);
  }

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const video = document.querySelector(".hero-video");
  if (video) {
    const play = video.play();
    if (play && typeof play.catch === "function") play.catch(function () {});
  }
})();
