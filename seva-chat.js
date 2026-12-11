/* Seva First chat widget (from newmascotchatbot.html) with the Innovation Fest FAQ, homepage only */
(function () {
  "use strict";

  /* ---------- settings (override with window.SEVA_CHAT_CONFIG before this script) ---------- */
  var CONFIG = Object.assign(
    {
      enterFrom: "left", // 'left' | 'right' — side of the screen the characters walk in from
      startDelay: 500, // ms after the preloader / popup before the walk-in starts
      oncePerSession: false, // play the walk-in on every page load (true = once per browser session)
      greeting: { big: "नमस्कार!", small: "Hi there", lang: "mr" },
      teaser: {
        big: "Need a hand?",
        small: "Ask us about the Innovation Fest.",
      },
      teaserHideAfter: 10000, // ms; 0 keeps the teaser up until dismissed
      title: "Seva First",
      subtitle: "Ask about the Innovation Fest",
      welcome:
        "Hi! Ask us anything about the Seva First Innovation Fest, or pick a question below.",
      topics: null, // filled from the FAQ below
      // Connect your bot here: async function (text, history) { return 'reply text'; }
      onMessage: null,
    },
    window.SEVA_CHAT_CONFIG || {},
  );

  var ASSETS = {
    boyBody: "assets/chat/boy-body.webp",
    boyArm: "assets/chat/boy-arm.webp",
    girlBody: "assets/chat/girl-body.webp",
    girlArm: "assets/chat/girl-arm.webp",
    duo: "assets/chat/duo.webp",
  };

  /* Rig data measured from the artwork: canvas size, elbow pivot and fingertip (in % of the canvas). */
  var RIG = {
    boy: {
      w: 278,
      h: 432,
      pivot: [66.77, 38.68],
      tip: [75.98, 20.31],
      swing: [16, -4],
    },
    girl: {
      w: 235,
      h: 428,
      pivot: [78.0, 48.82],
      tip: [87.66, 28.39],
      swing: [-12, 9],
    },
  };
  var SRC_SCALE = 0.42; // export scale of the artwork (used to size the sparks)

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var STORE_KEY = "sfc-intro-played";

  /* ---------- tiny helpers ---------- */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs)
      for (var k in attrs) {
        if (k === "text") n.textContent = attrs[k];
        else if (k === "html") n.innerHTML = attrs[k];
        else n.setAttribute(k, attrs[k]);
      }
    (kids || []).forEach(function (c) {
      n.appendChild(c);
    });
    return n;
  }
  function sleep(ms) {
    return new Promise(function (r) {
      setTimeout(r, ms);
    });
  }
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function store(get, val) {
    try {
      if (get) return sessionStorage.getItem(STORE_KEY);
      sessionStorage.setItem(STORE_KEY, val);
    } catch (e) {
      return null;
    }
  }

  /* ---------- Seva First Innovation Fest: predefined questions and answers ---------- */
  var FAQ = [
    {
      q: "What is the Seva First Innovation Fest?",
      k: ["what is the seva first innovation fest", "what is the innovation fest", "what is the fest", "what is the festival", "what is seva first", "about the fest", "about the festival", "about seva first"],
      a: "It is India’s biggest festival, that brings together innovators from across the Maharashtra Zone to showcase their ideas, projects and solutions to real-world challenges. It celebrates creativity, innovation and the potential of technology to create meaningful community impact.",
    },
    {
      q: "What is the Seva First Innovation Fest being organised under?",
      k: ["organised under", "organized under", "seva sankalp abhiyan", "seva sankalp", "abhiyan", "campaign", "prime minister", "narendra modi", "modi", "birthday", "25 years", "public life", "organised", "organized", "organising", "organizing", "organiser", "organizer"],
      a: "The Fest is being organised as part of the Seva Sankalp Abhiyan, a nationwide public outreach campaign organised to mark the birthday of Hon'ble Prime Minister Shri Narendra Modi and his 25 years in public life.",
    },
    {
      q: "Which regions are covered under the Maharashtra Zone?",
      k: ["maharashtra zone", "regions", "region", "states", "state", "zone", "chhattisgarh", "goa", "daman", "diu", "dadra", "nagar haveli", "covered", "areas covered"],
      a: "The Maharashtra Zone comprises Maharashtra, Chhattisgarh, Dadra and Nagar Haveli and Daman and Diu, and Goa.",
    },
    {
      q: "Who can attend the Seva First Innovation Fest?",
      k: ["who can attend", "can i attend", "attend", "attending", "who can come", "can i come", "who can visit", "can i visit", "open to", "general public", "public", "entry", "who can join", "allowed"],
      a: "The Fest is open to visitors interested in innovation, creativity and entrepreneurship. Students, aspiring innovators, startups, entrepreneurs, industry professionals, educators, institutions and members of the general public can attend.",
    },
    {
      q: "Who all participated in the Seva First Innovation Challenge?",
      k: ["who all participated", "participated", "participants", "participant", "participate", "participation", "took part", "take part", "innovation challenge", "challenge", "innovators", "companies", "startups", "institutions"],
      a: "The Challenge brought together a diverse community of participants, including:\n• Individual Innovators\n• Students from schools, colleges and universities\n• Startups\n• Companies\n• Other eligible institutions, including research and social organisations",
    },
    {
      q: "How many sectors will be represented at the Fest?",
      k: ["how many sectors", "sectors", "sector", "categories", "domains", "fields", "areas of innovation"],
      a: "The Fest will feature 11 sectors, bringing together diverse ideas and solutions addressing real-world challenges.",
    },
    {
      q: "What is the award and work order structure for selected innovators?",
      k: ["award and work order", "work order structure", "work order", "award", "awards", "winner", "winners", "winning", "women category", "below 18", "below-18", "general category", "10 lakh", "selected innovators", "selected", "reward", "recognition"],
      a: "Each sector will have five winners:\n• One winner from the Women Category.\n• One winner from the Below-18 Category.\n• Three winners from the General Category.\nEach selected winner will be eligible for a work order worth up to ₹10 lakh, subject to technical and financial evaluation, successful due diligence and applicable programme approvals.",
    },
    {
      q: "What is the total potential work order allocation?",
      k: ["total potential work order allocation", "total allocation", "allocation", "total prize", "prize money", "total", "crore", "5.5 crore", "50 lakh", "budget", "how much money", "prize", "prizes", "amount"],
      a: "Each sector has a potential allocation of ₹50 lakh across five winners. Across 11 sectors, the total potential work order allocation is ₹5.5 crore.",
    },
    {
      q: "What can visitors expect to experience at the Fest?",
      k: ["what can visitors expect", "expect", "experience", "experiences", "activities", "activity", "what can i do", "what will happen", "what happens", "events", "attractions", "highlights", "what is there"],
      a: "Visitors can explore a range of activities and experiences, including:\n• Innovation Expo\n• Student Arena\n• Live Concert\n• Mentoring and Counselling Workshops\n• Expert Sessions and Roundtable Conferences\n• Food Fiesta",
    },
    {
      q: "What is the Innovation Expo?",
      k: ["innovation expo", "expo", "exhibition", "exhibit", "showcase"],
      a: "The Innovation Expo will showcase groundbreaking ideas, innovative solutions and exciting creations from across Maharashtra, giving visitors an opportunity to explore innovation in action.",
    },
    {
      q: "What is the Student Arena?",
      k: ["student arena", "arena", "young minds"],
      a: "The Student Arena will provide a platform for young minds to showcase their creativity, talent and innovative thinking through their projects and ideas.",
    },
    {
      q: "Will there be entertainment activities at the Fest?",
      k: ["entertainment", "live concert", "concert", "music", "musical", "performance", "performances", "fun", "show"],
      a: "Yes. Visitors can enjoy live musical performances and entertainment as part of the Live Concert, along with other engaging festival experiences.",
    },
    {
      q: "Will visitors get an opportunity to interact with experts?",
      k: ["interact with experts", "experts", "expert", "mentoring", "mentor", "mentors", "counselling", "counseling", "workshop", "workshops", "roundtable", "conference", "conferences", "industry leaders", "thought leaders", "speakers", "interact"],
      a: "Yes. Visitors can participate in mentoring and counselling workshops, expert sessions and roundtable conferences, offering opportunities to interact with industry leaders, experts and thought leaders.",
    },
    {
      q: "Will food and refreshments be available at the Fest?",
      k: ["food and refreshments", "food fiesta", "food", "refreshments", "refreshment", "eat", "eating", "snacks", "drinks", "lunch", "fiesta"],
      a: "Yes. The Food Fiesta will offer visitors a variety of food and refreshments to enjoy during the festival.",
    },
    {
      q: "What is the vision behind the Seva First Innovation Fest?",
      k: ["vision"],
      a: "The vision is to create a vibrant platform where innovation can be experienced, ideas can spark conversations, and people from diverse backgrounds can come together to exchange knowledge, explore possibilities and inspire collaborative progress.",
    },
    {
      q: "What is the mission of the Seva First Innovation Fest?",
      k: ["mission", "objective", "objectives", "purpose", "goal", "aim"],
      a: "The mission is to bring together innovators and diverse stakeholders on a common platform to showcase, experience and celebrate innovative solutions across agriculture, healthcare, education, energy, emerging technologies, defence and other areas of community development.",
    },
    {
      q: "When and where is the Seva First Innovation Fest taking place in Mumbai?",
      k: ["when and where", "taking place", "when", "where", "date", "dates", "venue", "timing", "timings", "time", "mumbai", "location", "january", "held", "happening", "address"],
      a: "The Mumbai edition of the Seva First Innovation Fest is scheduled for January 2026. The exact date, venue and timings will be announced through the official communication channels.",
    },
    {
      q: "How can I stay updated about the Fest?",
      k: ["stay updated", "updated", "updates", "update", "news", "announcements", "announcement", "social media", "follow", "latest", "informed", "notified", "contact"],
      a: "Follow the official Seva First Innovation Fest communication channels and social media pages for the latest announcements, event updates and visitor information.",
    },
  ];
  var FAQ_START = [0, 3, 16]; // questions offered when the chat opens
  var asked = {};

  function norm(s) {
    return (
      " " +
      String(s || "")
        .toLowerCase()
        .replace(/[’']/g, "")
        .replace(/organized/g, "organised")
        .replace(/[^a-z0-9₹.\- ]+/g, " ")
        .replace(/\s+/g, " ")
        .trim() +
      " "
    );
  }
  function findFaq(text) {
    var t = norm(text);
    var best = -1,
      bestScore = 0;
    FAQ.forEach(function (f, i) {
      if (norm(f.q) === t) {
        best = i;
        bestScore = 1e6;
        return;
      }
      var score = 0;
      f.k.forEach(function (k) {
        if (t.indexOf(norm(k)) > -1) score += k.length;
      });
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    });
    return best;
  }
  function suggestions(skip) {
    var out = [];
    for (var i = 0; i < FAQ.length && out.length < 3; i++) {
      var j = (skip + 1 + i) % FAQ.length;
      if (j !== skip && !asked[j]) out.push(FAQ[j].q);
    }
    return out;
  }
  function faqReply(text) {
    return sleep(650).then(function () {
      var t = norm(text);
      if (/^ (hi|hii|hello|hey|namaste|namaskar|good (morning|afternoon|evening))( there)? $/.test(t))
        return { text: "Hello! What would you like to know about the Seva First Innovation Fest?", suggest: FAQ_START.map(function (i) { return FAQ[i].q; }) };
      if (/^ (thanks|thank you|thank you so much|thanks a lot|ok thanks|great thanks|ok|okay) $/.test(t))
        return { text: "You’re welcome! Ask me anything else about the Fest." };
      var i = findFaq(text);
      if (i < 0)
        return {
          text: "Sorry, I can only answer questions about the Seva First Innovation Fest. Try one of these:",
          suggest: FAQ_START.map(function (n) { return FAQ[n].q; }),
        };
      asked[i] = true;
      return { text: FAQ[i].a, suggest: suggestions(i) };
    });
  }
  if (!CONFIG.onMessage) CONFIG.onMessage = faqReply;

  if (!CONFIG.topics) CONFIG.topics = FAQ_START.map(function (i) { return FAQ[i].q; });

  var ICON_X =
    '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  var ICON_SEND =
    '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 14.5V3.5M4.2 8.2L9 3.4l4.8 4.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- build ---------- */
  var root = el("div", { class: "sfc", "data-state": "pre" });

  function buildKid(name) {
    var r = RIG[name];
    var kid = el("div", {
      class: "sfc-kid sfc-" + name,
      style: "aspect-ratio:" + r.w + "/" + r.h,
    });
    var shadow = el("span", { class: "sfc-shadow" });
    var bob = el("div", { class: "sfc-bob" });
    var body = el("img", {
      src: ASSETS[name + "Body"],
      alt: "",
      draggable: "false",
    });
    var arm = el("div", {
      class: "sfc-arm",
      style: "transform-origin:" + r.pivot[0] + "% " + r.pivot[1] + "%",
    });
    var armImg = el("img", {
      src: ASSETS[name + "Arm"],
      alt: "",
      draggable: "false",
    });
    // gold "idea" sparks that pop from the fingertip
    var sw = (((84 * SRC_SCALE) / r.w) * 100).toFixed(2);
    var spark = el("span", {
      class: "sfc-spark",
      style:
        "left:" + r.tip[0] + "%;top:" + r.tip[1] + "%;width:" + sw + "%",
      html:
        '<svg viewBox="0 -72 84 100" width="100%" style="display:block;overflow:visible" aria-hidden="true">' +
        '<g fill="none" stroke="#F7B500" stroke-width="11" stroke-linecap="round">' +
        '<path d="M15 -24 L19 -62"/><path d="M29 -12 L60 -36"/><path d="M33 17 L72 17"/></g></svg>',
    });
    arm.appendChild(armImg);
    arm.appendChild(spark);
    // the boy's forearm tucks under his sleeve cuff; the girl's sits in front
    if (name === "boy") {
      bob.appendChild(arm);
      bob.appendChild(body);
    } else {
      bob.appendChild(body);
      bob.appendChild(arm);
    }
    kid.appendChild(shadow);
    kid.appendChild(bob);
    return {
      name: name,
      kid: kid,
      bob: bob,
      arm: arm,
      spark: spark,
      shadow: shadow,
      rig: r,
      imgs: [body, armImg],
    };
  }

  var boy = buildKid("boy");
  var girl = buildKid("girl");
  var KIDS = [boy, girl];
  var kidsWrap = el("div", { class: "sfc-kids", "aria-hidden": "true" }, [
    boy.kid,
    girl.kid,
  ]);

  var tabLabel = el("span", {
    class: "sfc-tab-label",
    text: "Chat with us",
  });
  var tab = el(
    "button",
    {
      class: "sfc-tab",
      type: "button",
      "aria-expanded": "false",
      "aria-controls": "sfc-panel",
    },
    [
      el("span", { class: "sfc-tab-dot", "aria-hidden": "true" }),
      tabLabel,
    ],
  );
  var dock = el("div", { class: "sfc-dock" }, [kidsWrap, tab]);

  var bubbleBig = el("p", { class: "sfc-bubble-big" });
  var bubbleSmall = el("p", { class: "sfc-bubble-small" });
  var bubbleX = el("button", {
    class: "sfc-bubble-x",
    type: "button",
    "aria-label": "Dismiss message",
    html: ICON_X,
  });
  var bubble = el(
    "div",
    { class: "sfc-bubble", role: "status", "aria-live": "polite" },
    [bubbleBig, bubbleSmall, bubbleX],
  );

  var log = el("div", {
    class: "sfc-log",
    role: "log",
    "aria-live": "polite",
  });
  var input = el("input", {
    class: "sfc-input",
    type: "text",
    placeholder: "Type a question",
    "aria-label": "Your question",
    autocomplete: "off",
  });
  var send = el("button", {
    class: "sfc-send",
    type: "submit",
    "aria-label": "Send",
    disabled: "",
    html: ICON_SEND,
  });
  var form = el("form", { class: "sfc-form" }, [input, send]);
  var closeBtn = el("button", {
    class: "sfc-close",
    type: "button",
    "aria-label": "Close chat",
    html: ICON_X,
  });
  var head = el("header", { class: "sfc-head" }, [
    el("h2", { id: "sfc-title", text: CONFIG.title }),
    el("p", { text: CONFIG.subtitle }),
    el("img", { class: "sfc-head-duo", src: ASSETS.duo, alt: "" }),
    closeBtn,
  ]);
  var panel = el(
    "section",
    {
      class: "sfc-panel",
      id: "sfc-panel",
      role: "dialog",
      "aria-labelledby": "sfc-title",
    },
    [head, log, form],
  );
  panel.inert = true;

  root.appendChild(bubble);
  root.appendChild(panel);
  root.appendChild(dock);

  /* ---------- state ---------- */
  var running = []; // live animations, cancelled on replay
  var timers = [];
  var idleTimer = null,
    teaserTimer = null;
  var hovering = false,
    playing = false,
    runId = 0;
  var history = [];
  var greeted = false;

  function track(a) {
    running.push(a);
    return a;
  }
  function setState(s) {
    root.dataset.state = s;
    tab.inert = s === "pre" || s === "intro";
  }

  /* ---------- speech bubble ---------- */
  function showBubble(mode, msg) {
    bubble.dataset.mode = mode;
    bubbleBig.textContent = msg.big;
    bubbleBig.setAttribute("lang", msg.lang || "en");
    bubbleSmall.textContent = msg.small || "";
    bubbleSmall.hidden = !msg.small;
    bubble.setAttribute("data-show", "");
  }
  function hideBubble() {
    bubble.removeAttribute("data-show");
    clearTimeout(teaserTimer);
  }

  /* ---------- character motion ---------- */
  function waddle(k, step, phase) {
    var lift = "translateY(-4%)";
    var up = "cubic-bezier(.3,.7,.4,1)",
      down = "cubic-bezier(.6,0,.7,.3)";
    var opts = {
      duration: step * 2,
      iterations: Infinity,
      iterationStart: phase,
    };
    var a = k.bob.animate(
      [
        { transform: "translateY(0) rotate(-3deg)", easing: up },
        { transform: lift + " rotate(0deg)", easing: down, offset: 0.25 },
        {
          transform: "translateY(0) rotate(3deg)",
          easing: up,
          offset: 0.5,
        },
        { transform: lift + " rotate(0deg)", easing: down, offset: 0.75 },
        { transform: "translateY(0) rotate(-3deg)" },
      ],
      opts,
    );
    var s = k.shadow.animate(
      [
        { transform: "scaleX(1)", opacity: 1 },
        { transform: "scaleX(.78)", opacity: 0.55, offset: 0.25 },
        { transform: "scaleX(1)", opacity: 1, offset: 0.5 },
        { transform: "scaleX(.78)", opacity: 0.55, offset: 0.75 },
        { transform: "scaleX(1)", opacity: 1 },
      ],
      opts,
    );
    track(a);
    track(s);
    return [a, s];
  }

  function puff(x, y) {
    var p = el("span", { class: "sfc-puff" });
    p.style.left = x + "px";
    p.style.top = y + "px";
    document.body.appendChild(p);
    var drift = CONFIG.enterFrom === "right" ? 14 : -14;
    p.animate(
      [
        { transform: "translate(0,0) scale(.4)", opacity: 0 },
        {
          transform: "translate(" + drift * 0.4 + "px,-3px) scale(1)",
          opacity: 1,
          offset: 0.25,
        },
        {
          transform: "translate(" + drift + "px,-10px) scale(1.7)",
          opacity: 0,
        },
      ],
      { duration: 650, easing: "ease-out" },
    ).finished.then(
      function () {
        p.remove();
      },
      function () {
        p.remove();
      },
    );
  }

  function walkIn(id) {
    var step = 340;
    // one shared offset so the pair keeps its spacing; whoever is at the back trails by a beat
    var box = kidsWrap.getBoundingClientRect();
    var fromRight = CONFIG.enterFrom === "right";
    var from = fromRight
      ? window.innerWidth - box.left + 40
      : -(box.right + 40);
    var dur = clamp((Math.abs(from) / 440) * 1000, 1300, 3200);
    return Promise.all(
      KIDS.map(function (k, i) {
        var trailing = fromRight ? k === girl : k === boy;
        var walk = track(
          k.kid.animate(
            [
              { transform: "translateX(" + from + "px)" },
              { transform: "translateX(0)" },
            ],
            {
              duration: dur,
              delay: trailing ? 140 : 0,
              easing: "cubic-bezier(.32,.3,.3,1)",
              fill: "backwards",
            },
          ),
        );
        var bobs = waddle(k, step, i ? 0.5 : 0);
        var foot = 0;
        var dust = setInterval(function () {
          var b = k.kid.getBoundingClientRect();
          if (b.right < 0 || b.left > window.innerWidth) return;
          foot = 1 - foot;
          puff(
            b.left + b.width * (foot ? 0.38 : 0.62),
            b.bottom - b.height * 0.03,
          );
        }, step);
        timers.push(dust);
        return walk.finished.then(
          function () {
            clearInterval(dust);
            if (id !== runId) return;
            // ease out of whatever pose the waddle was in, then a little squash on landing
            var cur = getComputedStyle(k.bob).transform;
            bobs.forEach(function (a) {
              a.cancel();
            });
            return track(
              k.bob.animate(
                [
                  { transform: cur === "none" ? "none" : cur },
                  { transform: "scale(1.05,.94)", offset: 0.35 },
                  { transform: "scale(.98,1.03)", offset: 0.7 },
                  { transform: "none" },
                ],
                { duration: 460, easing: "ease-out" },
              ),
            ).finished.catch(function () {});
          },
          function () {
            clearInterval(dust);
          },
        ); // cancelled by a replay
      }),
    );
  }

  function wave(k, cycles) {
    var s = k.rig.swing,
      frames = [{ transform: "rotate(0deg)" }];
    for (var c = 0; c < cycles; c++) {
      frames.push({ transform: "rotate(" + s[0] + "deg)" });
      frames.push({ transform: "rotate(" + s[1] + "deg)" });
    }
    frames.push({ transform: "rotate(0deg)" });
    frames.forEach(function (f) {
      f.easing = "cubic-bezier(.45,0,.55,1)";
    });
    var dur = 300 * (frames.length - 1);
    var lean = s[0] > 0 ? 1.6 : -1.6;
    track(
      k.bob.animate(
        [
          { transform: "none" },
          { transform: "rotate(" + lean + "deg)", offset: 0.3 },
          { transform: "rotate(" + -lean * 0.5 + "deg)", offset: 0.7 },
          { transform: "none" },
        ],
        { duration: dur, easing: "ease-in-out" },
      ),
    );
    return track(k.arm.animate(frames, { duration: dur })).finished.catch(
      function () {},
    );
  }

  function sparkPop(k) {
    var t = "translate(0,-72%) ";
    track(
      k.spark.animate(
        [
          { opacity: 0, transform: t + "scale(.3)" },
          { opacity: 1, transform: t + "scale(1.15)", offset: 0.22 },
          { opacity: 1, transform: t + "scale(1)", offset: 0.4 },
          { opacity: 1, transform: t + "scale(1)", offset: 0.8 },
          { opacity: 0, transform: t + "scale(1.05)" },
        ],
        { duration: 1500, easing: "ease-out" },
      ),
    );
  }

  /* FLIP the characters from their walk-in spot to peeking over the tab (or back). */
  function flipTo(state, hop) {
    var first = KIDS.map(function (k) {
      return k.kid.getBoundingClientRect();
    });
    setState(state);
    KIDS.forEach(function (k, i) {
      var l = k.kid.getBoundingClientRect(),
        f = first[i];
      var sx = f.width / l.width,
        dx = f.left - l.left,
        dy = f.top - l.top;
      var frames = [
        {
          transform:
            "translate(" + dx + "px," + dy + "px) scale(" + sx + ")",
        },
      ];
      if (hop)
        frames.push({
          transform:
            "translate(" +
            dx * 0.45 +
            "px," +
            (dy * 0.45 - hop) +
            "px) scale(" +
            (1 + (sx - 1) * 0.45) +
            ")",
          offset: 0.42,
        });
      frames.push({ transform: "none" });
      track(
        k.kid.animate(frames, {
          duration: 760,
          delay: i * 70,
          easing: "cubic-bezier(.3,.9,.3,1.02)",
          fill: "backwards",
        }),
      );
    });
  }

  /* ---------- the intro ---------- */
  function decodeAll() {
    var all = [];
    KIDS.forEach(function (k) {
      k.imgs.forEach(function (im) {
        all.push(
          im.decode
            ? im.decode().catch(function () {})
            : Promise.resolve(),
        );
      });
    });
    return Promise.all(all);
  }

  function dockQuietly() {
    setState("docked");
    startIdle();
    if (!greeted) showTeaser(800);
  }

  function showTeaser(delay) {
    timers.push(
      setTimeout(function () {
        if (root.dataset.state !== "docked") return;
        showBubble("teaser", CONFIG.teaser);
        if (CONFIG.teaserHideAfter)
          teaserTimer = setTimeout(hideBubble, CONFIG.teaserHideAfter);
      }, delay),
    );
  }

  function playIntro() {
    return runIntro().catch(function () {
      /* interrupted by replay */
    });
  }
  async function runIntro() {
    var id = ++runId;
    playing = true;
    await decodeAll();
    if (id !== runId) return;
    hideBubble();
    setState("intro");
    await walkIn(id);
    if (id !== runId) return;

    showBubble("intro", CONFIG.greeting);
    sparkPop(boy);
    timers.push(
      setTimeout(function () {
        sparkPop(girl);
      }, 180),
    );
    await Promise.all([
      wave(boy, 2),
      sleep(180).then(function () {
        return wave(girl, 2);
      }),
    ]);
    if (id !== runId) return;
    await sleep(450);
    if (id !== runId) return;

    hideBubble();
    await sleep(180);
    if (id !== runId) return;
    flipTo("docked", 70);
    await sleep(900);
    if (id !== runId) return;
    playing = false;
    store(false, "1");
    startIdle();
    showTeaser(150);
  }

  /* ---------- idle + hover life ---------- */
  function startIdle() {
    clearInterval(idleTimer);
    var turn = 0;
    idleTimer = setInterval(function () {
      if (
        root.dataset.state !== "docked" ||
        hovering ||
        playing ||
        document.hidden
      )
        return;
      var k = KIDS[turn++ % 2];
      wave(k, 1);
      if (turn % 3 === 0) sparkPop(k);
    }, 9000);
  }

  var lastHoverWave = 0;
  tab.addEventListener("pointerenter", function () {
    hovering = true;
    if (root.dataset.state !== "docked") return;
    kidsWrap.classList.add("is-lift");
    var now = Date.now();
    if (!reduceMotion && now - lastHoverWave > 1400) {
      lastHoverWave = now;
      wave(boy, 1);
      sleep(120).then(function () {
        wave(girl, 1);
      });
    }
  });
  tab.addEventListener("pointerleave", function () {
    hovering = false;
    kidsWrap.classList.remove("is-lift");
  });

  /* ---------- open / close ---------- */
  function open() {
    if (root.dataset.state === "open") return;
    hideBubble();
    greeted = true;
    kidsWrap.classList.remove("is-lift");
    setState("open");
    panel.inert = false;
    tab.setAttribute("aria-expanded", "true");
    tabLabel.textContent = "Close chat";
    if (!log.childElementCount) startConversation();
    setTimeout(function () {
      input.focus({ preventScroll: true });
    }, 220);
  }
  function close(returnFocus) {
    if (root.dataset.state !== "open") return;
    setState("docked");
    panel.inert = true;
    tab.setAttribute("aria-expanded", "false");
    tabLabel.textContent = "Chat with us";
    if (!reduceMotion)
      KIDS.forEach(function (k, i) {
        k.kid.animate(
          [
            { transform: "translateY(0)" },
            { transform: "translateY(-14%)", offset: 0.45 },
            { transform: "none" },
          ],
          {
            duration: 520,
            delay: 160 + i * 80,
            easing: "cubic-bezier(.3,.8,.4,1)",
          },
        );
      });
    if (returnFocus) tab.focus({ preventScroll: true });
  }

  tab.addEventListener("click", function () {
    root.dataset.state === "open" ? close(true) : open();
  });
  closeBtn.addEventListener("click", function () {
    close(true);
  });
  bubble.addEventListener("click", function (e) {
    if (bubble.dataset.mode !== "teaser") return;
    if (bubbleX.contains(e.target)) {
      hideBubble();
      greeted = true;
      return;
    }
    open();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && root.dataset.state === "open") close(true);
  });

  /* ---------- conversation ---------- */
  function addMsg(who, text) {
    var m = el("div", {
      class: "sfc-msg " + (who === "me" ? "is-me" : "is-bot"),
      text: text,
    });
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    history.push({ from: who, text: text });
    return m;
  }

  function renderTopics(list, all) {
    var old = log.querySelector(".sfc-topics");
    if (old) old.remove();
    var wrap = el("div", { class: all ? "sfc-topics is-all" : "sfc-topics" });
    list.forEach(function (t) {
      var b = el("button", {
        class: "sfc-topic",
        type: "button",
        text: t,
      });
      b.addEventListener("click", function () {
        wrap.remove();
        ask(t);
      });
      wrap.appendChild(b);
    });
    // a few questions show first; this opens the full list
    if (!all && list.length < FAQ.length) {
      var more = el("button", {
        class: "sfc-topic sfc-all",
        type: "button",
        text: "View all questions (" + FAQ.length + ")",
      });
      more.addEventListener("click", function () {
        renderTopics(FAQ.map(function (f) { return f.q; }), true);
        var box = log.querySelector(".sfc-topics");
        if (box) log.scrollTop = box.offsetTop - 12;
      });
      wrap.appendChild(more);
    }
    log.appendChild(wrap);
    if (!all) log.scrollTop = log.scrollHeight;
  }

  function startConversation() {
    addMsg("bot", CONFIG.welcome);
    if (CONFIG.topics && CONFIG.topics.length) renderTopics(CONFIG.topics);
  }

  // Placeholder replies until a real bot is connected through CONFIG.onMessage.
  function demoReply() {
    return sleep(900).then(function () {
      return "Thanks for asking. Once this chat is connected, the answer will appear right here.";
    });
  }

  async function ask(text) {
    text = String(text || "").trim();
    if (!text) return;
    var topics = log.querySelector(".sfc-topics");
    if (topics) topics.remove();
    addMsg("me", text);
    var typing = el(
      "div",
      { class: "sfc-msg is-bot sfc-typing", "aria-label": "Typing" },
      [el("i"), el("i"), el("i")],
    );
    log.appendChild(typing);
    log.scrollTop = log.scrollHeight;
    var reply;
    try {
      reply = await (CONFIG.onMessage || demoReply)(
        text,
        history.slice(),
      );
    } catch (e) {
      reply =
        "That message didn’t go through. Check your connection and send it again.";
    }
    typing.remove();
    if (reply && typeof reply === "object") {
      addMsg("bot", reply.text);
      if (reply.suggest && reply.suggest.length) renderTopics(reply.suggest);
    } else if (reply) addMsg("bot", reply);
  }

  input.addEventListener("input", function () {
    send.disabled = !input.value.trim();
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var t = input.value;
    input.value = "";
    send.disabled = true;
    ask(t);
  });

  /* ---------- start ---------- */
  function reset() {
    runId++;
    running.forEach(function (a) {
      try {
        a.cancel();
      } catch (e) {}
    });
    running = [];
    timers.forEach(function (t) {
      clearTimeout(t);
      clearInterval(t);
    });
    timers = [];
    clearInterval(idleTimer);
    hideBubble();
    document.querySelectorAll(".sfc-puff").forEach(function (p) {
      p.remove();
    });
    playing = false;
  }

  function start(force) {
    reset();
    if (root.dataset.state === "open") close(false);
    if (
      reduceMotion ||
      (!force && CONFIG.oncePerSession && store(true))
    ) {
      dockQuietly();
      return;
    }
    setState("pre");
    var go = function () {
      if (force) return timers.push(setTimeout(playIntro, 150));
      afterPopup(function () {
        timers.push(setTimeout(playIntro, CONFIG.startDelay));
      });
    };
    if (document.hidden) {
      document.addEventListener("visibilitychange", function onVis() {
        if (!document.hidden) {
          document.removeEventListener("visibilitychange", onVis);
          go();
        }
      });
    } else go();
  }

  /* The homepage opens a welcome popup about 1 s after load; the walk-in waits until it is closed. */
  // The walk-in waits its turn: the homepage preloader first, then the welcome popup
  // (it plays once the popup has been closed). With no popup it plays after the preloader.
  function afterPopup(cb) {
    if (document.getElementById("preloader") && !window.__preloaderDone) {
      document.addEventListener("preloader:done", function () { afterPopup(cb); }, { once: true });
      return;
    }
    var pop = document.getElementById("welcomePopup");
    if (!pop) return cb();
    var seen = pop.classList.contains("open");
    var fired = false;
    function go(delay) {
      if (fired) return;
      fired = true;
      mo.disconnect();
      clearTimeout(never);
      setTimeout(cb, delay);
    }
    var mo = new MutationObserver(function () {
      if (pop.classList.contains("open")) seen = true;
      else if (seen) go(0); // closed: the walk-in follows (CONFIG.startDelay)
    });
    mo.observe(pop, { attributes: true, attributeFilter: ["class"] });
    // the popup opens about a second after the preloader; if it never shows, carry on
    var never = setTimeout(function () { if (!seen) go(0); }, 3000);
  }

  function mount() {
    document.body.appendChild(root);
    start(false);
  }

  window.SevaChat = {
    open: open,
    close: function () {
      close(false);
    },
    replay: function () {
      greeted = false;
      start(true);
    },
    ask: function (t) {
      open();
      ask(t);
    },
  };

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
