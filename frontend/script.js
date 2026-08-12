/* ============================================================
   KABU DIGITALS — SCRIPT
   Handles: sticky nav, mobile menu, scroll reveal,
   FAQ accordion, and the contact form (mailto / WhatsApp).
   ============================================================ */

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------------- WhatsApp number (edit this in one place) ---------------- */
  var WHATSAPP_NUMBER = "254708892450";
  var CONTACT_EMAIL = "perezkungu@gmail.com";

  /* ---------------- Sticky Nav ---------------- */
  var nav = document.getElementById("nav");

  function handleNavScroll() {
    if (!nav) return;
    if (window.scrollY > 24) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }
  }
  handleNavScroll();
  window.addEventListener("scroll", handleNavScroll, { passive: true });

  /* ---------------- Mobile Menu ---------------- */
  var hamburger = document.getElementById("hamburger");
  var mobileMenu = document.getElementById("mobileMenu");

  function closeMobileMenu() {
    if (!hamburger || !mobileMenu) return;
    hamburger.classList.remove("active");
    mobileMenu.classList.remove("active");
    hamburger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  function toggleMobileMenu() {
    if (!hamburger || !mobileMenu) return;
    var isOpen = mobileMenu.classList.toggle("active");
    hamburger.classList.toggle("active", isOpen);
    hamburger.setAttribute("aria-expanded", isOpen ? "true" : "false");
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener("click", toggleMobileMenu);

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMobileMenu();
    });
  }

  /* ---------------- Scroll Reveal ---------------- */
  var revealEls = document.querySelectorAll("[data-reveal]");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) {
      el.classList.add("in-view");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------------- FAQ Accordion ---------------- */
  var accordionItems = document.querySelectorAll(".accordion-item");

  accordionItems.forEach(function (item) {
    var trigger = item.querySelector(".accordion-trigger");
    var panel = item.querySelector(".accordion-panel");
    if (!trigger || !panel) return;

    // start collapsed
    panel.style.maxHeight = "0px";

    trigger.addEventListener("click", function () {
      var isOpen = item.classList.contains("active");

      // close all other items
      accordionItems.forEach(function (other) {
        if (other !== item) {
          other.classList.remove("active");
          var otherTrigger = other.querySelector(".accordion-trigger");
          var otherPanel = other.querySelector(".accordion-panel");
          if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
          if (otherPanel) otherPanel.style.maxHeight = "0px";
        }
      });

      if (isOpen) {
        item.classList.remove("active");
        trigger.setAttribute("aria-expanded", "false");
        panel.style.maxHeight = "0px";
      } else {
        item.classList.add("active");
        trigger.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  // Keep open panel sized correctly on resize
  window.addEventListener("resize", function () {
    document.querySelectorAll(".accordion-item.active").forEach(function (item) {
      var panel = item.querySelector(".accordion-panel");
      if (panel) panel.style.maxHeight = panel.scrollHeight + "px";
    });
  });

  /* ---------------- Service Card cursor-follow glow ---------------- */
  document.querySelectorAll(".service-card").forEach(function (card) {
    card.addEventListener("mousemove", function (e) {
      var rect = card.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width) * 100;
      var y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--mx", x + "%");
      card.style.setProperty("--my", y + "%");
    });
  });

  /* ---------------- Contact Form ---------------- */
  // Point this at your deployed backend, e.g. "https://api.kabudigitals.com/api/contact".
  // Leave as-is for local testing against `npm run dev` in the backend folder.
  var API_BASE_URL = "http://localhost:4000";

  var contactForm = document.getElementById("contactForm");
  var formStatus = document.getElementById("formStatus");
  var submitBtn = contactForm ? contactForm.querySelector('button[type="submit"]') : null;

  function buildMailtoMessage(data) {
    return (
      "New project request from KABU DIGITALS website\n\n" +
      "Name: " + data.name + "\n" +
      "Business: " + (data.business || "-") + "\n" +
      "Email: " + data.email + "\n" +
      "WhatsApp/Phone: " + (data.phone || "-") + "\n" +
      "Service: " + data.service + "\n" +
      "Budget: " + data.budget + "\n\n" +
      "Project Details:\n" + data.details
    );
  }

  function openMailtoFallback(data) {
    var message = buildMailtoMessage(data);
    var subject = encodeURIComponent(
      "New Project Request — " + data.name + (data.business ? " (" + data.business + ")" : "")
    );
    var mailtoUrl =
      "mailto:" + CONTACT_EMAIL + "?subject=" + subject + "&body=" + encodeURIComponent(message);
    window.location.href = mailtoUrl;
  }

  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();

      var data = {
        name: (document.getElementById("fname") || {}).value || "",
        business: (document.getElementById("fbusiness") || {}).value || "",
        email: (document.getElementById("femail") || {}).value || "",
        phone: (document.getElementById("fphone") || {}).value || "",
        service: (document.getElementById("fservice") || {}).value || "",
        budget: (document.getElementById("fbudget") || {}).value || "",
        details: (document.getElementById("fdetails") || {}).value || "",
        website: (document.getElementById("fwebsite") || {}).value || "", // honeypot
      };

      if (!data.name.trim() || !data.email.trim() || !data.details.trim()) {
        if (formStatus) {
          formStatus.textContent =
            "Please fill in your name, email and project details.";
        }
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (formStatus) formStatus.textContent = "Sending your request...";

      fetch(API_BASE_URL + "/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
        .then(function (res) {
          return res.json().then(function (body) {
            return { ok: res.ok, body: body };
          });
        })
        .then(function (result) {
          if (result.ok && result.body.ok) {
            if (formStatus) {
              formStatus.textContent =
                result.body.message || "Your project request has been sent. We'll be in touch soon.";
            }
            contactForm.reset();
          } else {
            var errors = (result.body && result.body.errors) || [];
            if (formStatus) {
              formStatus.textContent =
                errors.join(" ") || "Something went wrong. Please try again.";
            }
          }
        })
        .catch(function () {
          // Backend unreachable (offline, not deployed yet, etc.) — fall back
          // to opening the visitor's email app so the request isn't lost.
          if (formStatus) {
            formStatus.textContent =
              "Couldn't reach our server, so we opened your email app instead.";
          }
          openMailtoFallback(data);
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  }

  /* ---------------- Ensure floating / footer WhatsApp links use the number above ---------------- */
  var waMessage = encodeURIComponent(
    "Hi KABU DIGITALS, I'd like to discuss a project."
  );
  document
    .querySelectorAll('a[href*="wa.me/254"]')
    .forEach(function (link) {
      var hasText = link.getAttribute("href").indexOf("text=") !== -1;
      link.setAttribute(
        "href",
        "https://wa.me/" + WHATSAPP_NUMBER + (hasText ? "?text=" + waMessage : "")
      );
    });
})();