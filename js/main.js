(() => {
  const MOBILE_MENU_BP = 548;
  const NAV_ACTIVE_DISABLE_BP = 768;

  function initSimpleCarousel({
    trackSelector,
    prevSelector,
    nextSelector,
    cardSelector,
    desktop = 4,
    tablet = 2,
    mobile = 1
  }) {
    const track = document.querySelector(trackSelector);
    const prevBtn = document.querySelector(prevSelector);
    const nextBtn = document.querySelector(nextSelector);

    if (!track || !prevBtn || !nextBtn) return;

    const getCards = () => Array.from(track.querySelectorAll(cardSelector));
    let index = 0;

    const getVisibleCount = () => {
      const w = window.innerWidth;
      if (w <= 720) return mobile;
      if (w <= 1200) return tablet;
      return desktop;
    };

    const getGap = () => {
      const gap = parseFloat(getComputedStyle(track).gap || "0");
      return Number.isFinite(gap) ? gap : 0;
    };

    const update = () => {
      const cards = getCards();
      if (!cards.length) return;

      if (window.innerWidth <= MOBILE_MENU_BP) {
        index = 0;
        track.style.transform = "none";
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        return;
      }

      const visible = getVisibleCount();
      const maxIndex = Math.max(0, cards.length - visible);
      index = Math.max(0, Math.min(index, maxIndex));

      const cardWidth = cards[0].getBoundingClientRect().width;
      const step = cardWidth + getGap();

      track.style.transform = `translateX(${-index * step}px)`;

      prevBtn.disabled = index === 0;
      nextBtn.disabled = index === maxIndex;
    };

    prevBtn.addEventListener("click", () => {
      index -= 1;
      update();
    });

    nextBtn.addEventListener("click", () => {
      index += 1;
      update();
    });

    window.addEventListener("resize", update);
    window.addEventListener("load", update);

    update();
  }

  function initHeader() {
    const header = document.querySelector(".header");
    if (!header) return;

    const setHeaderOffset = () => {
      const h = header.getBoundingClientRect().height;
      document.documentElement.style.setProperty("--header-h", `${Math.ceil(h)}px`);
    };

    setHeaderOffset();
    window.addEventListener("load", setHeaderOffset);
    window.addEventListener("resize", setHeaderOffset);
  }

  function initActiveNav() {
    const navLinks = Array.from(document.querySelectorAll(".nav__link[href^='#']"));
    if (!navLinks.length) return;

    const navItems = navLinks
      .map((link) => {
        const href = link.getAttribute("href");
        const section = document.querySelector(href);
        return section ? { link, section } : null;
      })
      .filter(Boolean);

    if (!navItems.length) return;

    function clearActive() {
      navLinks.forEach((link) => {
        link.classList.remove("is-active");
        link.classList.remove("is-active-768");
      });
    }

    function updateDesktopActive() {
      if (window.innerWidth <= NAV_ACTIVE_DISABLE_BP) {
        clearActive();
        return;
      }

      const header = document.querySelector(".header");
      const headerHeight = header ? header.offsetHeight : 0;
      const scrollPoint = window.scrollY + headerHeight + 40;

      let current = navItems[0];

      for (const item of navItems) {
        if (item.section.offsetTop <= scrollPoint) {
          current = item;
        }
      }

      clearActive();

      if (current && current.link) {
        current.link.classList.add("is-active");
      }
    }

    let ticking = false;

    function onScroll() {
      if (window.innerWidth <= NAV_ACTIVE_DISABLE_BP) {
        clearActive();
        return;
      }

      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateDesktopActive();
          ticking = false;
        });
        ticking = true;
      }
    }

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (window.innerWidth <= NAV_ACTIVE_DISABLE_BP) {
          clearActive();

          if (window.innerWidth <= MOBILE_MENU_BP) {
            const nav = document.querySelector(".nav");
            const burger = document.querySelector(".burger");
            if (nav) nav.classList.remove("is-open");
            if (burger) burger.setAttribute("aria-expanded", "false");
          }

          return;
        }

        setTimeout(updateDesktopActive, 120);
      });
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateDesktopActive);
    window.addEventListener("load", updateDesktopActive);
    window.addEventListener("hashchange", updateDesktopActive);

    updateDesktopActive();
  }

  function initBrandScroll() {
    const brandLink = document.querySelector(".brand");
    if (!brandLink) return;

    brandLink.addEventListener("click", (e) => {
      e.preventDefault();

      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "smooth"
      });

      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;

      const topTarget = document.querySelector("#top");
      if (topTarget) {
        topTarget.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    });
  }

  

  function initReviewExpand() {
    document.querySelectorAll("[data-collapsible]").forEach((card) => {
      const btn = card.querySelector("[data-more]");
      const text = card.querySelector(".ya-review__text");
      if (!btn || !text) return;

      const isOverflowing = text.scrollHeight > text.clientHeight + 2;

      if (!isOverflowing) {
        btn.style.display = "none";
        return;
      }

      btn.addEventListener("click", () => {
        const clamped = text.classList.toggle("clamp");
        btn.textContent = clamped ? "читать полностью" : "свернуть";
      });
    });
  }

  function initBurgerMenu() {
    const burger = document.querySelector(".burger");
    const nav = document.querySelector(".nav");

    if (!burger || !nav) return;

    const closeMenu = () => {
      nav.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    };

    const openMenu = () => {
      nav.classList.add("is-open");
      burger.setAttribute("aria-expanded", "true");
    };

    burger.addEventListener("click", () => {
      const isOpen = nav.classList.contains("is-open");
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    document.addEventListener("click", (e) => {
      if (window.innerWidth > MOBILE_MENU_BP) return;
      if (!nav.contains(e.target) && !burger.contains(e.target)) {
        closeMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > MOBILE_MENU_BP) {
        nav.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  initSimpleCarousel({
    trackSelector: "#carouselTrack",
    prevSelector: "#prevBtn",
    nextSelector: "#nextBtn",
    cardSelector: ".card",
    desktop: 4,
    tablet: 2,
    mobile: 1
  });

  initSimpleCarousel({
    trackSelector: "#benefitsTrack",
    prevSelector: "#benefitsPrev",
    nextSelector: "#benefitsNext",
    cardSelector: ".benefits-card",
    desktop: 4,
    tablet: 2,
    mobile: 1
  });

  initHeader();
  initActiveNav();
  initReviewExpand();
  initBrandScroll();
  initBurgerMenu();
})();
