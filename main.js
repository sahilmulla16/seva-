(function () {
  "use strict";

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Reload Preloader (logo animation -> signals seva-chat.js) ---------- */
  var preloader = document.getElementById("preloader");
  if (preloader) {
    var finishPreloader = function () {
      if (window.__preloaderDone) return;
      window.__preloaderDone = true;
      preloader.classList.add("is-done");
      document.dispatchEvent(new CustomEvent("preloader:done"));
      setTimeout(function () {
        if (preloader.parentNode) preloader.parentNode.removeChild(preloader);
      }, 650);
    };

    if (reduceMotion) {
      finishPreloader();
    } else {
      var minDelay = new Promise(function (resolve) {
        setTimeout(resolve, 1050);
      });
      var pageReady =
        document.readyState === "complete"
          ? Promise.resolve()
          : new Promise(function (resolve) {
              window.addEventListener("load", resolve, { once: true });
              setTimeout(resolve, 2400);
            });
      Promise.all([minDelay, pageReady]).then(finishPreloader);
    }
  }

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

  /* ---------- Experience the Innovation Fest: 6-Panel Expanding Accordion ---------- */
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

    /* Auto-expand each panel smoothly on mobile as the user scrolls */
    if (!reduceMotion && "IntersectionObserver" in window) {
      var expScrollTimer = null;
      var expScrollObserver = new IntersectionObserver(
        function (entries) {
          if (window.innerWidth >= 900) return;
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var idx = panels.indexOf(entry.target);
              if (idx !== -1) {
                clearTimeout(expScrollTimer);
                expScrollTimer = setTimeout(function () {
                  activatePanel(idx);
                }, 140);
              }
            }
          });
        },
        { rootMargin: "-28% 0px -28% 0px", threshold: 0.05 }
      );
      panels.forEach(function (panel) {
        expScrollObserver.observe(panel);
      });
    }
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

  /* ---------- Awards Prize Highlight Count-Up Animation ---------- */
  var prizeWrap = document.querySelector("[data-prize-counters]");
  if (prizeWrap && !reduceMotion && "IntersectionObserver" in window) {
    var prizeRaf = null;
    var prizeNumWrap = prizeWrap.querySelector(".awards-figure-num");

    function runPrizeCount() {
      if (prizeRaf) cancelAnimationFrame(prizeRaf);
      var targets = prizeWrap.querySelectorAll("[data-count-to]");
      targets.forEach(function (el) {
        var end = parseFloat(el.getAttribute("data-count-to")) || 0;
        var decimals = parseInt(el.getAttribute("data-decimals"), 10) || 0;
        var duration = 1350;
        var startTime = performance.now();
        el.textContent = (0).toFixed(decimals);
        if (prizeNumWrap) prizeNumWrap.classList.add("is-counting");

        function step(now) {
          var t = Math.min(1, (now - startTime) / duration);
          var eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
          el.textContent = (end * eased).toFixed(decimals);
          if (t < 1) {
            prizeRaf = requestAnimationFrame(step);
          } else {
            el.textContent = end.toFixed(decimals);
            if (prizeNumWrap) prizeNumWrap.classList.remove("is-counting");
            prizeRaf = null;
          }
        }
        prizeRaf = requestAnimationFrame(step);
      });
    }

    var wasInView = false;
    var prizeObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !wasInView) {
            wasInView = true;
            if (document.getElementById("preloader") && !window.__preloaderDone) {
              document.addEventListener("preloader:done", runPrizeCount, { once: true });
            } else {
              runPrizeCount();
            }
          } else if (!entry.isIntersecting) {
            wasInView = false;
          }
        });
      },
      { threshold: 0.12 }
    );
    prizeObserver.observe(prizeWrap);
  }

  /* ---------- Awards Interactive Podium & Meter Explorer ---------- */
  var awardsExplorer = document.querySelector("[data-awards-explorer]");
  if (awardsExplorer) {
    var awardTriggers = Array.prototype.slice.call(
      awardsExplorer.querySelectorAll("[data-award-tab]")
    );
    var awardPanels = Array.prototype.slice.call(
      awardsExplorer.querySelectorAll("[data-award-panel]")
    );

    function selectAwardTab(key) {
      awardTriggers.forEach(function (btn) {
        var active = btn.getAttribute("data-award-tab") === key;
        btn.classList.toggle("is-active", active);
        if (btn.getAttribute("role") === "tab") {
          btn.setAttribute("aria-selected", active ? "true" : "false");
        }
      });

      awardPanels.forEach(function (panel) {
        var match = panel.getAttribute("data-award-panel") === key;
        panel.classList.toggle("is-active", match);
        if (match) {
          panel.removeAttribute("hidden");
        } else {
          panel.setAttribute("hidden", "");
        }
      });
    }

    awardTriggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectAwardTab(btn.getAttribute("data-award-tab"));
      });
    });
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

  /* ---------- English <-> Marathi Language Toggle (Google Translate) ---------- */
  var langBtn = document.getElementById("lang-btn");
  if (langBtn) {
    var LANG_KEY = "sfic_lang";
    var curLang = "en";
    try {
      curLang = localStorage.getItem(LANG_KEY) || "en";
    } catch (_) {}

    function setLangLabel(lang) {
      langBtn.textContent = lang === "mr" ? "English" : "मराठी";
      langBtn.setAttribute(
        "aria-label",
        lang === "mr" ? "Switch language to English" : "Switch language to Marathi"
      );
    }

    setLangLabel(curLang);

    var gtHost = document.createElement("div");
    gtHost.id = "google_translate_element";
    gtHost.style.display = "none";
    document.body.appendChild(gtHost);

    window.googleTranslateElementInit = function () {
      if (window.google && window.google.translate) {
        new window.google.translate.TranslateElement(
          { pageLanguage: "en", includedLanguages: "en,mr", autoDisplay: false },
          "google_translate_element"
        );
      }
    };

    var gtScript = document.createElement("script");
    gtScript.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    gtScript.async = true;
    document.head.appendChild(gtScript);

    function applyMarathi() {
      var tries = 0;
      var poll = setInterval(function () {
        var combo = document.querySelector(".goog-te-combo");
        if (combo) {
          combo.value = "mr";
          combo.dispatchEvent(new Event("change"));
          clearInterval(poll);
        }
        if (++tries > 60) clearInterval(poll);
      }, 100);
    }

    if (curLang === "mr") {
      applyMarathi();
    }

    langBtn.addEventListener("click", function () {
      curLang = curLang === "en" ? "mr" : "en";
      try {
        localStorage.setItem(LANG_KEY, curLang);
      } catch (_) {}
      setLangLabel(curLang);

      if (curLang === "mr") {
        applyMarathi();
      } else {
        document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie =
          "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=" + location.hostname;
        window.location.reload();
      }
    });
  }
})();
