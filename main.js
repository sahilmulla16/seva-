(function () {
  "use strict";

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Sticky Header & Scroll Progress ---------- */
  var header = document.getElementById("site-header");
  var progress = document.getElementById("scroll-progress");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle("is-scrolled", y > 24);
    }
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;
      progress.style.width = pct.toFixed(2) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile Navigation Drawer ---------- */
  var burger = document.getElementById("burger-btn");
  var nav = document.getElementById("site-nav");

  if (burger && nav) {
    function closeNav() {
      nav.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    }

    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav();
        burger.focus();
      }
    });
  }

  /* ---------- Hero Banner Carousel ---------- */
  document.querySelectorAll("[data-slider]").forEach(function (slider) {
    var track = slider.querySelector(".hs-track");
    var slides = Array.prototype.slice.call(slider.querySelectorAll(".hs-slide"));
    var prevBtn = slider.querySelector(".hs-prev");
    var nextBtn = slider.querySelector(".hs-next");
    var dotsWrap = slider.querySelector(".hs-dots");

    if (!track || slides.length < 2) return;

    var index = 0;
    var timer = null;
    var userInteracted = false;

    var dots = slides.map(function (_, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hs-dot" + (i === 0 ? " is-active" : "");
      btn.setAttribute("aria-label", "Go to slide " + (i + 1));
      btn.addEventListener("click", function () {
        stopAuto();
        goTo(i);
      });
      if (dotsWrap) dotsWrap.appendChild(btn);
      return btn;
    });

    function goTo(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      dots.forEach(function (d, i) {
        d.classList.toggle("is-active", i === index);
      });
    }

    function stopAuto() {
      userInteracted = true;
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        stopAuto();
        goTo(index - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        stopAuto();
        goTo(index + 1);
      });
    }

    if (!reduceMotion) {
      timer = setInterval(function () {
        if (!userInteracted) goTo(index + 1);
      }, 4200);
    }
  });

  /* ---------- Experience the Innovation Fest: 6-Panel Expanding Accordion (animations.mp4) ---------- */
  var accordion = document.getElementById("exp-accordion");
  if (accordion) {
    var panels = Array.prototype.slice.call(
      accordion.querySelectorAll(".exp-panel")
    );
    var activeIndex = 0;

    function activatePanel(idx) {
      if (idx < 0 || idx >= panels.length) return;
      activeIndex = idx;
      panels.forEach(function (panel, i) {
        panel.classList.toggle("is-active", i === idx);
      });
    }

    panels.forEach(function (panel, idx) {
      panel.addEventListener("mouseenter", function () {
        if (window.innerWidth >= 900) {
          activatePanel(idx);
        }
      });

      panel.addEventListener("focus", function () {
        activatePanel(idx);
      });

      panel.addEventListener("click", function (e) {
        if (e.target.closest("a")) return;
        activatePanel(idx);
      });

      panel.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          var next = (idx + 1) % panels.length;
          activatePanel(next);
          panels[next].focus();
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          var prev = (idx - 1 + panels.length) % panels.length;
          activatePanel(prev);
          panels[prev].focus();
        } else if (e.key === "Enter" || e.key === " ") {
          if (!e.target.closest("a")) {
            e.preventDefault();
            activatePanel(idx);
          }
        }
      });
    });
  }

  /* ---------- 1-Week Live Countdown Banner ---------- */
  var countdownEl = document.querySelector("[data-countdown]");
  if (countdownEl) {
    var CD_KEY = "seva_fest_countdown_target_v1";
    var ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;
    var targetTs = Number(localStorage.getItem(CD_KEY));

    if (!targetTs || isNaN(targetTs) || targetTs <= Date.now()) {
      targetTs = Date.now() + ONE_WEEK_MS;
      try {
        localStorage.setItem(CD_KEY, String(targetTs));
      } catch (_) {}
    }

    var cdDays = countdownEl.querySelector('[data-cd="days"]');
    var cdHours = countdownEl.querySelector('[data-cd="hours"]');
    var cdMins = countdownEl.querySelector('[data-cd="minutes"]');
    var cdSecs = countdownEl.querySelector('[data-cd="seconds"]');

    function pad2(n) {
      return n < 10 ? "0" + n : String(n);
    }

    function setDigits(groupEl, val) {
      if (!groupEl) return;
      var str = pad2(val);
      var slots = groupEl.querySelectorAll(".cd-digit");
      for (var i = 0; i < 2; i++) {
        var slot = slots[i];
        if (!slot) continue;
        var curr = slot.querySelector(".cd-curr");
        if (!curr) continue;
        var nextChar = str.charAt(i);
        if (curr.textContent === nextChar) continue;

        if (reduceMotion) {
          curr.textContent = nextChar;
          continue;
        }

        var oldPrev = slot.querySelector(".cd-prev");
        if (oldPrev) oldPrev.remove();

        var prev = document.createElement("span");
        prev.className = "cd-prev";
        prev.textContent = curr.textContent;
        slot.insertBefore(prev, curr);

        curr.textContent = nextChar;
        slot.classList.remove("is-rolling");
        void slot.offsetWidth;
        slot.classList.add("is-rolling");
      }
    }

    function renderCountdown() {
      var diff = targetTs - Date.now();
      if (diff <= 0) {
        targetTs = Date.now() + ONE_WEEK_MS;
        try {
          localStorage.setItem(CD_KEY, String(targetTs));
        } catch (_) {}
        diff = ONE_WEEK_MS;
      }

      var totalSec = Math.floor(diff / 1000);
      var d = Math.floor(totalSec / 86400);
      var h = Math.floor((totalSec % 86400) / 3600);
      var m = Math.floor((totalSec % 3600) / 60);
      var s = totalSec % 60;

      setDigits(cdDays, d);
      setDigits(cdHours, h);
      setDigits(cdMins, m);
      setDigits(cdSecs, s);
    }

    renderCountdown();
    setInterval(renderCountdown, 1000);
  }

  /* ---------- Organising Committee Carousel (auto-slide + arrows + arch + tap/hover) ---------- */
  var committeeCarousel = document.querySelector("[data-committee-slider]");
  if (committeeCarousel) {
    var cTrack = committeeCarousel.querySelector(".committee-track");
    var cCards = Array.prototype.slice.call(committeeCarousel.querySelectorAll(".leader-card"));
    var cPrev = committeeCarousel.querySelector(".committee-prev");
    var cNext = committeeCarousel.querySelector(".committee-next");

    if (cTrack && cCards.length) {
      var cIndex = 0;
      var cTimer = null;
      var cPaused = false;

      function visibleCount() {
        var w = window.innerWidth;
        if (w <= 480) return 1;
        if (w <= 720) return 2;
        if (w <= 1120) return 3;
        return 5;
      }

      function maxIndex() {
        return Math.max(0, cCards.length - visibleCount());
      }

      function updateCarousel() {
        var max = maxIndex();
        if (cIndex > max) cIndex = 0;
        if (cIndex < 0) cIndex = max;
        var cardWidth = cCards[0].getBoundingClientRect().width;
        var gap = parseFloat(getComputedStyle(cTrack).columnGap || getComputedStyle(cTrack).gap) || 32;
        cTrack.style.transform = "translateX(-" + cIndex * (cardWidth + gap) + "px)";
      }

      function stepCarousel(delta) {
        var max = maxIndex();
        if (max === 0) return;
        cIndex += delta;
        if (cIndex > max) cIndex = 0;
        if (cIndex < 0) cIndex = max;
        updateCarousel();
      }

      if (cPrev) {
        cPrev.addEventListener("click", function () {
          stepCarousel(-1);
        });
      }
      if (cNext) {
        cNext.addEventListener("click", function () {
          stepCarousel(1);
        });
      }

      cCards.forEach(function (card) {
        card.addEventListener("click", function () {
          var next = !card.classList.contains("is-active");
          cCards.forEach(function (other) {
            if (other !== card) other.classList.remove("is-active");
          });
          card.classList.toggle("is-active", next);
        });

        card.addEventListener("mouseleave", function () {
          if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
            card.classList.remove("is-active");
          }
        });
      });

      committeeCarousel.addEventListener("mouseenter", function () {
        cPaused = true;
      });
      committeeCarousel.addEventListener("mouseleave", function () {
        cPaused = false;
      });

      window.addEventListener("resize", updateCarousel);
      updateCarousel();

      if (!reduceMotion) {
        cTimer = setInterval(function () {
          if (!cPaused) stepCarousel(1);
        }, 3200);
      }
    }
  }

  /* ---------- Awards Prize Highlight Count-Up Animation ---------- */
  var prizeWrap = document.querySelector("[data-prize-counters]");
  if (prizeWrap && !reduceMotion && "IntersectionObserver" in window) {
    var prizePlayed = false;
    var prizeObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !prizePlayed) {
            prizePlayed = true;
            var targets = prizeWrap.querySelectorAll("[data-count-to]");
            targets.forEach(function (el) {
              var end = parseFloat(el.getAttribute("data-count-to")) || 0;
              var decimals = parseInt(el.getAttribute("data-decimals"), 10) || 0;
              var duration = 1100;
              var startTime = performance.now();

              function step(now) {
                var t = Math.min(1, (now - startTime) / duration);
                var eased = 1 - Math.pow(1 - t, 3);
                var val = end * eased;
                el.textContent = val.toFixed(decimals);
                if (t < 1) {
                  requestAnimationFrame(step);
                } else {
                  el.textContent = end.toFixed(decimals);
                }
              }
              requestAnimationFrame(step);
            });
            prizeObserver.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );
    prizeObserver.observe(prizeWrap);
  }

  /* ---------- Subtle Scroll Reveal (already-visible default) ---------- */
  if (!reduceMotion && "IntersectionObserver" in window && "animate" in Element.prototype) {
    var revealEls = document.querySelectorAll("[data-reveal]");
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.animate(
              [
                { transform: "translateY(12px)" },
                { transform: "translateY(0)" }
              ],
              { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
            );
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    revealEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.95) {
        observer.observe(el);
      }
    });
  }
})();
