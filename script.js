// Remove loader overlay quickly so nothing blocks the page
window.setTimeout(() => {
  document.body.classList.remove("is-loading");
}, 300);

document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.remove("is-loading");

  // Close mobile menu after selecting a link
  const navToggle = document.getElementById("nav-toggle");
  document.querySelectorAll(".nav-links a").forEach((link) => {
    link.addEventListener("click", () => {
      if (navToggle) navToggle.checked = false;
    });
  });

  // Scroll reveal animation
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  // Project collection filter (IR001 Self-Development vs Other Subject Outputs)
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectGroups = document.querySelectorAll(".project-group-block");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      const selected = btn.dataset.filter;
      projectGroups.forEach((group) => {
        if (selected === "all" || group.dataset.group === selected) {
          group.classList.remove("is-hidden");
        } else {
          group.classList.add("is-hidden");
        }
      });
    });
  });

  // Organized Visual Gallery: Click-here button reveals grid & highlights a piece
  const gallerySection = document.querySelector(".gallery-section");
  const organizedGrid = document.querySelector(".organized-gallery-grid");
  const galleryTiles = Array.from(document.querySelectorAll(".gallery-tile"));

  // Keep artworks, storybooks, and visual studies in one unified grid
  if (organizedGrid && galleryTiles.length > 0) {
    galleryTiles.forEach((tile) => {
      tile.classList.remove("is-hidden");
      organizedGrid.appendChild(tile);
    });
  }

  if (gallerySection && organizedGrid && galleryTiles.length > 0) {
    const galleryBar = document.createElement("div");
    galleryBar.className = "gallery-surprise-bar";

    const galleryBtn = document.createElement("button");
    galleryBtn.type = "button";
    galleryBtn.id = "galleryRevealBtn";
    galleryBtn.className = "surprise-btn";
    galleryBtn.innerHTML =
      '<span>Click here</span> <span aria-hidden="true">✨</span>';

    const galleryStatus = document.createElement("span");
    galleryStatus.id = "galleryHighlightStatus";
    galleryStatus.className = "surprise-status";
    galleryStatus.textContent =
      "Artworks, storybooks, and visual studies are tucked inside the button.";

    galleryBar.appendChild(galleryBtn);
    galleryBar.appendChild(galleryStatus);

    const headingBlock = gallerySection.querySelector(".section-heading");
    if (headingBlock) {
      headingBlock.insertAdjacentElement("afterend", galleryBar);
    } else {
      gallerySection.prepend(galleryBar);
    }

    let lastHighlightIndex = -1;

    galleryBtn.addEventListener("click", () => {
      organizedGrid.classList.add("is-revealed");
      galleryBtn.classList.add("is-revealed");

      let randomIndex = Math.floor(Math.random() * galleryTiles.length);
      if (galleryTiles.length > 1 && randomIndex === lastHighlightIndex) {
        randomIndex = (randomIndex + 1) % galleryTiles.length;
      }
      lastHighlightIndex = randomIndex;

      galleryTiles.forEach((tile, idx) => {
        tile.classList.toggle("is-featured-surprise", idx === randomIndex);
      });

      const pickedTitle =
        galleryTiles[randomIndex]?.dataset.title ||
        galleryTiles[randomIndex]?.querySelector(".gallery-caption-title")?.textContent?.trim() ||
        "a piece";

      galleryBtn.innerHTML =
        '<span>Click here again</span> <span aria-hidden="true">✨</span>';
      galleryStatus.textContent = `highlight: "${pickedTitle}"`;
    });
  }

  // Lightbox preview for gallery tiles and .preview-trigger buttons
  const lightbox = document.getElementById("imageLightbox");
  const closeLightboxBtn = document.getElementById("closeLightboxBtn");
  const placeholder = document.getElementById("lightboxImagePlaceholder");
  const titleEl = document.getElementById("lightboxTitle");
  const tagEl = document.getElementById("lightboxTag");
  const noteEl = document.getElementById("lightboxNote");

  const getLightboxSource = (sourceEl) => {
    if (!sourceEl) return null;
    if (sourceEl.matches("[data-title], [data-tag], [data-note]")) {
      return sourceEl;
    }
    return sourceEl.closest(".gallery-tile, .project-card") || sourceEl;
  };

  const openLightbox = (triggerEl) => {
    if (!lightbox || !placeholder) return;
    const itemEl = getLightboxSource(triggerEl);

    const imgInItem =
      itemEl?.querySelector(".gallery-thumb img, .project-visual img, img") || null;
    const headingText =
      itemEl?.querySelector(".gallery-caption-title, h3")?.textContent?.trim() || "";
    const chipText =
      itemEl?.querySelector(".gallery-caption-sub, .subject-chip")?.textContent?.trim() || "";
    const reflectionText =
      itemEl?.querySelector(".project-reflection")?.textContent?.trim() ||
      itemEl?.querySelector("p")?.textContent?.trim() ||
      "";

    if (titleEl) {
      titleEl.textContent = itemEl?.dataset.title || triggerEl.dataset.title || headingText;
    }
    if (tagEl) {
      tagEl.textContent = itemEl?.dataset.tag || triggerEl.dataset.tag || chipText;
    }
    if (noteEl) {
      noteEl.textContent = itemEl?.dataset.note || triggerEl.dataset.note || reflectionText;
    }

    if (imgInItem) {
      placeholder.innerHTML = `<img src="${imgInItem.getAttribute("src")}" alt="${
        imgInItem.getAttribute("alt") || headingText || "Preview image"
      }">`;
    } else {
      const thumb = itemEl?.querySelector(".gallery-thumb");
      placeholder.innerHTML = thumb ? thumb.innerHTML : "";
    }

    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
  };

  galleryTiles.forEach((tile) => {
    tile.addEventListener("click", (e) => {
      e.preventDefault();
      openLightbox(tile);
    });
  });

  document.querySelectorAll(".preview-trigger").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openLightbox(btn);
    });
  });

  closeLightboxBtn?.addEventListener("click", closeLightbox);

  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox?.classList.contains("is-open")) {
      closeLightbox();
    }
  });
});