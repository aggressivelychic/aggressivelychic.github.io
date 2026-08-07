const revealItems = document.querySelectorAll(".section-reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const lightboxItems = Array.from(document.querySelectorAll(".js-lightbox-item"));

if (lightboxItems.length) {
  let activeIndex = 0;
  let overlay;
  let lightboxImage;
  let lightboxCaption;

  const updateLightbox = () => {
    const item = lightboxItems[activeIndex];
    lightboxImage.src = item.dataset.lightboxSrc;
    lightboxImage.alt = item.querySelector("img")?.alt || "";
    lightboxCaption.textContent = item.dataset.lightboxCaption || "";
  };

  const closeLightbox = () => {
    if (!overlay) return;
    overlay.remove();
    overlay = undefined;
    document.body.style.overflow = "";
    document.removeEventListener("keydown", handleLightboxKeydown);
  };

  const showPrevious = () => {
    activeIndex = (activeIndex - 1 + lightboxItems.length) % lightboxItems.length;
    updateLightbox();
  };

  const showNext = () => {
    activeIndex = (activeIndex + 1) % lightboxItems.length;
    updateLightbox();
  };

  function handleLightboxKeydown(event) {
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") showPrevious();
    if (event.key === "ArrowRight") showNext();
  }

  const openLightbox = (index) => {
    activeIndex = index;
    overlay = document.createElement("div");
    overlay.className = "lightbox-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Image preview");

    const closeButton = document.createElement("button");
    closeButton.className = "lightbox-close";
    closeButton.type = "button";
    closeButton.textContent = "Close";
    closeButton.addEventListener("click", closeLightbox);

    const previousButton = document.createElement("button");
    previousButton.className = "lightbox-prev";
    previousButton.type = "button";
    previousButton.textContent = "Prev";
    previousButton.addEventListener("click", showPrevious);

    const nextButton = document.createElement("button");
    nextButton.className = "lightbox-next";
    nextButton.type = "button";
    nextButton.textContent = "Next";
    nextButton.addEventListener("click", showNext);

    lightboxImage = document.createElement("img");
    lightboxImage.className = "lightbox-image";

    lightboxCaption = document.createElement("p");
    lightboxCaption.className = "lightbox-caption";

    overlay.append(closeButton, previousButton, lightboxImage, nextButton, lightboxCaption);
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) closeLightbox();
    });

    document.body.append(overlay);
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleLightboxKeydown);
    updateLightbox();
    closeButton.focus();
  };

  lightboxItems.forEach((item, index) => {
    item.addEventListener("click", () => openLightbox(index));
  });
}

const pointsSlideshow = document.querySelector("[data-points-slideshow]");

if (pointsSlideshow) {
  const slides = Array.from(pointsSlideshow.querySelectorAll(".points-slide"));
  const dots = Array.from(pointsSlideshow.querySelectorAll("[data-slide-to]"));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeSlide = 0;
  let slideshowTimer;
  let slideshowIsVisible = !("IntersectionObserver" in window);

  const showSlide = (index) => {
    activeSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeSlide;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
      slide.tabIndex = isActive ? 0 : -1;
    });

    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === activeSlide;
      dot.classList.toggle("is-active", isActive);
      if (isActive) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  };

  const stopSlideshow = () => {
    window.clearInterval(slideshowTimer);
    slideshowTimer = undefined;
  };

  const startSlideshow = () => {
    stopSlideshow();
    if (prefersReducedMotion.matches || document.hidden || !slideshowIsVisible) return;
    slideshowTimer = window.setInterval(() => showSlide(activeSlide + 1), 2000);
  };

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      showSlide(Number(dot.dataset.slideTo));
      startSlideshow();
    });
  });

  pointsSlideshow.addEventListener("mouseenter", stopSlideshow);
  pointsSlideshow.addEventListener("mouseleave", startSlideshow);
  pointsSlideshow.addEventListener("focusin", stopSlideshow);
  pointsSlideshow.addEventListener("focusout", (event) => {
    if (!pointsSlideshow.contains(event.relatedTarget)) startSlideshow();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopSlideshow();
    else startSlideshow();
  });
  prefersReducedMotion.addEventListener?.("change", startSlideshow);

  if ("IntersectionObserver" in window) {
    const slideshowObserver = new IntersectionObserver((entries) => {
      slideshowIsVisible = entries[0].isIntersecting;
      if (slideshowIsVisible) startSlideshow();
      else stopSlideshow();
    }, { threshold: 0.16 });
    slideshowObserver.observe(pointsSlideshow);
  }

  showSlide(0);
  startSlideshow();
}
