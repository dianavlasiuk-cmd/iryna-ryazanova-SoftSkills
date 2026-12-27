(() => {
  const menuButton = document.querySelector(".menu-button");
  const nav = document.querySelector("#nav");
  menuButton?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
  });
  nav?.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      menuButton?.setAttribute("aria-expanded", "false");
    }),
  );
  document.querySelector("#year").textContent = new Date().getFullYear();

  const honorTrack = document.querySelector(".honor-slides");
  const honorSlides = [...document.querySelectorAll(".honor-slide")];
  const honorDots = [...document.querySelectorAll(".honor-dots button")];
  const honorCount = document.querySelector(".honor-count");
  let honorIndex = 0;
  function showHonor(index) {
    if (!honorTrack || !honorSlides.length) return;
    honorIndex = (index + honorSlides.length) % honorSlides.length;
    honorTrack.style.transform = `translateX(-${honorIndex * 100}%)`;
    honorSlides.forEach((slide, i) =>
      slide.setAttribute("aria-hidden", String(i !== honorIndex)),
    );
    honorDots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === honorIndex);
      dot.setAttribute("aria-current", i === honorIndex ? "true" : "false");
    });
    if (honorCount)
      honorCount.textContent = `${String(honorIndex + 1).padStart(2, "0")} / ${String(honorSlides.length).padStart(2, "0")}`;
  }
  document
    .querySelector(".honor-prev")
    ?.addEventListener("click", () => showHonor(honorIndex - 1));
  document
    .querySelector(".honor-next")
    ?.addEventListener("click", () => showHonor(honorIndex + 1));
  honorDots.forEach((dot, i) =>
    dot.addEventListener("click", () => showHonor(i)),
  );
  showHonor(0);

  const honorWindow = document.querySelector(".honor-slide-window");
  if (honorWindow) {
    let touchStartX = 0;
    honorWindow.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true },
    );
    honorWindow.addEventListener(
      "touchend",
      (e) => {
        const delta = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(delta) > 45) showHonor(honorIndex + (delta < 0 ? 1 : -1));
      },
      { passive: true },
    );
  }

  function openModal(modal) {
    if (!modal) return;
    modal.removeAttribute("hidden");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    modal.setAttribute("hidden", "");
    document.body.style.overflow = "";
  }
  document
    .querySelectorAll("[data-certificate]")
    .forEach((button) =>
      button.addEventListener("click", () =>
        openModal(document.querySelector("#certificate-modal")),
      ),
    );
  document.querySelectorAll("[data-session]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      openModal(document.querySelector("#session-form-modal"));
    });
  });
  document.querySelectorAll("[data-wheel-register]").forEach((button) => {
    button.addEventListener("click", () => {
      openModal(document.querySelector("#wheel-registration-modal"));
    });
  });
  document.querySelectorAll("[data-lightbox]").forEach((b) =>
    b.addEventListener("click", () => {
      document.querySelector("#lightbox-image").src = b.dataset.lightbox;
      const modal = document.querySelector("#lightbox-modal");
      modal.querySelectorAll("video").forEach((video) => {
        video.pause();
        video.currentTime = 0;
      });
      openModal(modal);
    }),
  );
  document.querySelectorAll("[data-close]").forEach((b) =>
    b.addEventListener("click", () => {
      const modal = b.closest(".modal");
      modal.querySelectorAll("video").forEach((video) => video.pause());
      closeModal(modal);
    }),
  );
  document.querySelectorAll(".modal").forEach((m) =>
    m.addEventListener("click", (e) => {
      if (e.target === m) {
        m.querySelectorAll("video").forEach((video) => video.pause());
        closeModal(m);
      }
    }),
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape")
      document.querySelectorAll(".modal.open").forEach((modal) => {
        modal.querySelectorAll("video").forEach((video) => video.pause());
        closeModal(modal);
      });
  });
})();

(() => {
  const track = document.querySelector(".gallery-track");
  if (!track) return;

  const cards = Array.from(track.children);
  const windowEl = document.querySelector(".gallery-window");
  const count = document.querySelector(".gallery-count");
  const progress = document.querySelector(".gallery-progress i");
  const prev = document.querySelector(".gallery-arrow.prev");
  const next = document.querySelector(".gallery-arrow.next");

  if (!cards.length || !windowEl) return;

  let index = 0;
  let resizeTimer;

  const isDesktop = () => window.matchMedia("(min-width: 761px)").matches;
  const visibleCount = () => (isDesktop() ? 3 : 1);
  const maxIndex = () => Math.max(0, cards.length - visibleCount());

  function update(nextIndex, animate = true) {
    const max = maxIndex();
    index = Math.max(0, Math.min(nextIndex, max));

    const firstCard = cards[0];
    const cardWidth = firstCard.getBoundingClientRect().width;
    const gap =
      parseFloat(
        getComputedStyle(track).columnGap || getComputedStyle(track).gap,
      ) || 0;
    const offset = index * (cardWidth + gap);

    track.style.transition = animate
      ? "transform .72s cubic-bezier(.22,.72,.22,1)"
      : "none";
    track.style.transform = `translate3d(${-offset}px, 0, 0)`;

    if (count) {
      if (isDesktop()) {
        const first = String(index + 1).padStart(2, "0");
        const last = String(Math.min(index + 3, cards.length)).padStart(2, "0");
        const total = String(cards.length).padStart(2, "0");
        count.textContent = `${first}–${last} / ${total}`;
      } else {
        count.textContent = `${String(index + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
      }
    }

    if (progress) {
      const shown = isDesktop() ? Math.min(index + 3, cards.length) : index + 1;
      progress.style.width = `${(shown / cards.length) * 100}%`;
    }

    if (prev) prev.disabled = index === 0;
    if (next) next.disabled = index === max;
  }

  prev?.addEventListener("click", () => update(index - 1));
  next?.addEventListener("click", () => update(index + 1));

  let touchStartX = 0;
  windowEl.addEventListener(
    "touchstart",
    (event) => {
      touchStartX = event.touches[0].clientX;
    },
    { passive: true },
  );

  windowEl.addEventListener(
    "touchend",
    (event) => {
      const delta = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 45) update(index + (delta < 0 ? 1 : -1));
    },
    { passive: true },
  );

  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => update(index, false), 100);
  });

  update(0, false);
  document.querySelectorAll("[data-topic]").forEach((a) =>
    a.addEventListener("click", () => {
      const sel = document.querySelector("#topic");
      if (sel) {
        const v = a.dataset.topic;
        [...sel.options].forEach((o) => {
          if (o.text === v) sel.value = o.value;
        });
      }
    }),
  );
  const form = document.querySelector("#contact-form");

  form?.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!form.reportValidity()) return;

    const HOOK = "https://hook.eu1.make.com/vfu5rvxc9ycj12xdd9s6gpvd30wdjfte";

    const nameInput = form.querySelector("#name");
    const contactInput = form.querySelector("#contact-method");
    const formatSelect = form.querySelector("#topic");
    const priorityInput = form.querySelector("#situation");
    const submitBtn = form.querySelector('button[type="submit"]');

    const q = new URLSearchParams(location.search);
    const utm = (key) => q.get(key) || "";

    const website = form.elements.namedItem("website");
    if (website && website.value) return;

    const data = new URLSearchParams({
      name: nameInput.value.trim(),
      contact: contactInput.value.trim(),
      format: formatSelect.value,
      priority: priorityInput.value.trim(),
      utm_source: utm("utm_source"),
      utm_medium: utm("utm_medium"),
      utm_campaign: utm("utm_campaign"),
      utm_content: utm("utm_content"),
      page: location.href,
    });

    submitBtn.disabled = true;
    submitBtn.textContent = "Надсилаємо…";

    fetch(HOOK, {
      method: "POST",
      mode: "no-cors",
      body: data,
    }).finally(() => {
      location.href = "thanks.html";
    });
  });
})();
const sessionForm = document.querySelector("#session-form");

if (sessionForm) {
  const SESSION_HOOK =
    "https://hook.eu1.make.com/vfu5rvxc9ycj12xdd9s6gpvd30wdjfte";

  const q = new URLSearchParams(location.search);
  const utm = (key) => q.get(key) || "";

  sessionForm.addEventListener("submit", function (e) {
    e.preventDefault();

    if (!sessionForm.reportValidity()) return;

    const website = sessionForm.elements.namedItem("website");
    if (website && website.value) return;

    const submitBtn = sessionForm.querySelector('[type="submit"]');

    const data = new URLSearchParams({
      type: "session",
      name: sessionForm.elements.namedItem("name").value.trim(),
      contact: sessionForm.elements.namedItem("contact").value.trim(),
      occupation: sessionForm.elements.namedItem("occupation").value.trim(),
      topic: sessionForm.elements.namedItem("request").value.trim(),
      coach_experience: sessionForm.elements
        .namedItem("experience")
        .value.trim(),
      utm_source: utm("utm_source"),
      utm_medium: utm("utm_medium"),
      utm_campaign: utm("utm_campaign"),
      utm_content: utm("utm_content"),
      page: location.href,
    });

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Надсилаємо…";
    }

    fetch(SESSION_HOOK, {
      method: "POST",
      mode: "no-cors",
      body: data,
    }).finally(() => {
      location.href = "thanks.html?type=session";
    });
  });
}

// Registration for the special online Wheel of Personal Effectiveness meeting.
(() => {
  const form = document.querySelector("#wheel-registration-form");
  if (!form) return;
  const HOOK = "https://hook.eu1.make.com/vfu5rvxc9ycj12xdd9s6gpvd30wdjfte";
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (form.elements.namedItem("website")?.value) return;
    const submit = form.querySelector('[type="submit"]');
    const status = form.querySelector(".wheel-registration-status");
    const q = new URLSearchParams(location.search);
    const data = new URLSearchParams({
      type: "wheel_registration",
      request_type: "Реєстрація на Zoom-зустріч",
      event_name: "Особлива онлайн-зустріч: Колесо особистої ефективності",
      event_date: "2027-01-03",
      event_time: "19:00",
      event_format: "Zoom",
      name: form.elements.namedItem("name").value.trim(),
      contact: form.elements.namedItem("contact").value.trim(),
      email: "",
      occupation: "Реєстрація на Zoom-зустріч",
      topic: "",
      coach_experience: "",
      intention: "",
      utm_source: q.get("utm_source") || "",
      utm_medium: q.get("utm_medium") || "",
      utm_campaign: q.get("utm_campaign") || "",
      utm_content: q.get("utm_content") || "",
      page: location.href,
    });
    submit.disabled = true;
    submit.textContent = "Надсилаємо…";
    fetch(HOOK, { method: "POST", mode: "no-cors", body: data }).finally(() => {
      form.reset();
      form
        .querySelectorAll("label, input[name='website'], button[type='submit']")
        .forEach((el) => {
          if (el.matches("label, input")) el.hidden = true;
        });
      status.textContent =
        "Дякуємо за реєстрацію! Ми звяжемось з вами найближчим часом, щоб узгодити деталі зустрічі.";
      status.classList.add("is-success");
      submit.hidden = true;
    });
  });
})();

// Progressive reveal animation; content remains visible if IntersectionObserver is unavailable.
(() => {
  const items = document.querySelectorAll(
    "main > section:not(.hero), .gallery-card, .project-card, .service-card, .help-bridge-inner",
  );
  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !("IntersectionObserver" in window)
  ) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
  );
  items.forEach((el) => {
    el.classList.add("reveal");
    observer.observe(el);
  });
})();

// Ensure quick actions are viewport-fixed, not positioned inside a page section.
document.addEventListener("DOMContentLoaded", () => {
  const actions = document.querySelector(".sticky-actions");
  if (actions && actions.parentElement !== document.body)
    document.body.appendChild(actions);
});

// Tracking clicks on Telegram links
const HOOK = "https://hook.eu1.make.com/vfu5rvxc9ycj12xdd9s6gpvd30wdjfte";

const q = new URLSearchParams(location.search);
const utm = (key) => q.get(key) || "";

document
  .querySelectorAll('a[href*="t.me/Iryna_ryazanova"], [data-telegram]')
  .forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      const data = new URLSearchParams({
        type: "click",
        button: button.dataset.place || button.textContent.trim(),
        utm_source: utm("utm_source"),
        utm_medium: utm("utm_medium"),
        utm_campaign: utm("utm_campaign"),
        utm_content: utm("utm_content"),
        page: location.href,
      });

      navigator.sendBeacon(HOOK, data);

      window.open(
        "https://t.me/Iryna_ryazanova",
        "_blank",
        "noopener,noreferrer",
      );
    });
  });
/* ==========================================
EXPERIENCE GALLERY — AUTO PHOTO CROSSFADE
========================================== */

(function initExperiencePhotoSlideshow() {
  function startSlideshow() {
    const galleries = document.querySelectorAll(
      ".experience-gallery .gallery-photos",
    );

    galleries.forEach((gallery) => {
      const media = Array.from(gallery.querySelectorAll("img, video"));
      if (media.length < 2 || gallery.dataset.slideshowReady === "true") return;
      gallery.dataset.slideshowReady = "true";

      let currentIndex = 0;
      let timer = null;

      function show(index) {
        media.forEach((item, i) => {
          const active = i === index;
          item.classList.toggle("is-visible", active);
          item.setAttribute("aria-hidden", active ? "false" : "true");
          if (item.tagName === "VIDEO") {
            if (active) {
              item.currentTime = 0;
              const playResult = item.play();
              if (playResult && typeof playResult.catch === "function") {
                playResult.catch(() => {});
              }
            } else {
              item.pause();
              item.currentTime = 0;
            }
          }
        });
        currentIndex = index;
      }

      function advance() {
        show((currentIndex + 1) % media.length);
        scheduleNext();
      }

      function scheduleNext() {
        window.clearTimeout(timer);
        const active = media[currentIndex];
        if (active.tagName === "VIDEO") {
          // Let the video play to its natural end before moving to the next photo.
          active.onended = advance;
          return;
        }
        timer = window.setTimeout(advance, 3800);
      }

      show(0);
      scheduleNext();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startSlideshow, {
      once: true,
    });
  } else {
    startSlideshow();
  }
})();

(() => {
  const openButton = document.querySelector("[data-open-colorbar-video]");
  const modal = document.querySelector("#colorbar-video-modal");
  const video = document.querySelector("#colorbar-full-video");
  if (!openButton || !modal || !video) return;

  openButton.addEventListener("click", async () => {
    modal.removeAttribute("hidden");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    video.currentTime = 0;
    try {
      await video.play();
    } catch (error) {
      // Native controls remain available if autoplay is blocked.
    }
  });

  const closeButton = modal.querySelector("[data-close]");
  closeButton?.addEventListener("click", () => {
    video.pause();
    video.currentTime = 0;
  });
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      video.pause();
      video.currentTime = 0;
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("open")) {
      video.pause();
      video.currentTime = 0;
    }
  });
})();

(() => {
  const openButton = document.querySelector("[data-open-school-video]");
  const modal = document.querySelector("#school-video-modal");
  const video = document.querySelector("#school-full-video");
  if (!openButton || !modal || !video) return;

  openButton.addEventListener("click", async () => {
    modal.removeAttribute("hidden");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    video.currentTime = 0;
    try {
      await video.play();
    } catch (error) {
      // Native controls remain available if autoplay is blocked.
    }
  });

  const stopVideo = () => {
    video.pause();
    video.currentTime = 0;
  };
  modal.querySelector("[data-close]")?.addEventListener("click", stopVideo);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) stopVideo();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("open")) stopVideo();
  });
})();

/* WINTER ROSE: autoplay silently in the gallery; open the full clip with sound on tap. */
(() => {
  const preview = document.querySelector("[data-open-brunch-video]");
  const modal = document.querySelector("#brunch-video-modal");
  const fullVideo = document.querySelector("#brunch-full-video");
  if (!preview || !modal || !fullVideo) return;

  preview.muted = true;
  preview.defaultMuted = true;
  preview.autoplay = true;
  preview.loop = true;
  preview.playsInline = true;

  const attemptPreview = () => {
    preview.play().catch(() => {});
  };
  attemptPreview();

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) attemptPreview();
          else preview.pause();
        });
      },
      { threshold: 0.18 },
    );
    observer.observe(preview);
  }

  const open = async () => {
    preview.pause();
    modal.removeAttribute("hidden");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    fullVideo.muted = false;
    fullVideo.volume = 1;
    fullVideo.currentTime = 0;
    try {
      await fullVideo.play();
    } catch (error) {
      // Controls remain visible if browser playback needs a second tap.
    }
  };
  const close = () => {
    fullVideo.pause();
    fullVideo.currentTime = 0;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    modal.setAttribute("hidden", "");
    document.body.style.overflow = "";
    attemptPreview();
  };

  preview.addEventListener("click", open);
  preview.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      open();
    }
  });
  modal.querySelector("[data-brunch-close]")?.addEventListener("click", close);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("open")) close();
  });
})();
/* =====================================
TESTIMONIALS — SLIDER + FULL VIEWER
===================================== */

(() => {
  function initTestimonials() {
    const track = document.querySelector(".testimonials-track");
    const prev = document.querySelector(".testimonial-arrow.prev");
    const next = document.querySelector(".testimonial-arrow.next");

    const modal = document.getElementById("testimonialLightbox");
    const modalContent = document.getElementById("testimonialLightboxContent");
    const closeButton = document.querySelector(".testimonial-close");

    if (!track || !prev || !next || !modal || !modalContent || !closeButton) {
      console.error("Testimonials: перевір HTML-елементи слайдера.");
      return;
    }

    if (track.dataset.initialized === "true") return;
    track.dataset.initialized = "true";

    // SLIDER
    function scrollSlider(direction) {
      const card = track.querySelector(".testimonial-card");
      if (!card) return;

      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap) || 0;
      const step = card.getBoundingClientRect().width + gap;

      track.scrollBy({
        left: direction * step,
        behavior: "smooth",
      });
    }

    prev.addEventListener("click", (event) => {
      event.preventDefault();
      scrollSlider(-1);
    });

    next.addEventListener("click", (event) => {
      event.preventDefault();
      scrollSlider(1);
    });

    // OPEN IMAGE OR VIDEO
    function openReview(card) {
      const src = card.dataset.src;
      const type = card.dataset.type;

      if (!src) return;

      modalContent.replaceChildren();

      if (type === "video") {
        const video = document.createElement("video");

        video.setAttribute("controls", "");
        video.setAttribute("playsinline", "");
        video.setAttribute("preload", "auto");
        video.src = src;

        modalContent.appendChild(video);
        modal.classList.add("active");
        modal.removeAttribute("hidden");
        document.body.style.overflow = "hidden";

        video.play().catch(() => {
          // Якщо браузер блокує автозапуск,
          // користувач може натиснути Play.
        });
      } else {
        const image = document.createElement("img");

        image.src = src;
        image.alt = "Відгук клієнта";

        image.addEventListener("error", () => {
          console.error("Не вдалося завантажити відгук:", src);
        });

        modalContent.appendChild(image);
        modal.classList.add("active");
        modal.removeAttribute("hidden");
        document.body.style.overflow = "hidden";
      }
    }

    track.addEventListener("click", (event) => {
      const card = event.target.closest(".testimonial-card");
      if (!card) return;

      openReview(card);
    });

    // CLOSE
    function closeReview() {
      const video = modalContent.querySelector("video");

      if (video) {
        video.pause();
        video.removeAttribute("src");
        video.load();
      }

      modalContent.replaceChildren();
      modal.classList.remove("active");
      modal.setAttribute("hidden", "");
      document.body.style.overflow = "";
    }

    closeButton.addEventListener("click", closeReview);

    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeReview();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.classList.contains("active")) {
        closeReview();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTestimonials);
  } else {
    initTestimonials();
  }
})();
