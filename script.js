// What moves below the top of the page. The top itself is started by the few
// lines in the page's <head>. Nothing here runs for anyone who has asked their
// device to reduce motion, and without this file the page simply shows at rest.
(function () {
  "use strict";

  var root = document.documentElement;
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The list of things Tweak can take out: tapping one brings it back, as its
  // switch does in the app. This works with or without movement.
  var choose = document.querySelector(".choose");
  if (choose) {
    var cuts = choose.querySelectorAll(".cut");
    for (var c = 0; c < cuts.length; c++) {
      cuts[c].addEventListener("click", function () {
        // After the first tap the lines stop waiting their turn.
        choose.classList.add("struck", "settled");
        this.setAttribute("aria-pressed", this.getAttribute("aria-pressed") === "true" ? "false" : "true");
      });
    }
  }

  // The list of sections down the left side: a mark and a name for each, pink for
  // the one you are in, with the logo above and the beta button below. Every section
  // but the last gets its own copy, pinned to the screen and cut off at the section's
  // edges (see style.css), so the column changes colour exactly where the page does.
  // On a phone the column is a narrow strip, and tapping it opens the names in a panel.
  // The sections name themselves in the page (data-stop). This works with or without
  // movement.
  var main = document.querySelector("main");
  var stops = document.querySelectorAll("main section[data-stop]");
  if (main && stops.length > 1) {
    var make = function (tag, className, text) {
      var node = document.createElement(tag);
      if (className) node.className = className;
      if (text) node.textContent = text;
      return node;
    };
    var topButton = document.querySelector(".hero .button");
    var linkSets = [], pipSets = [], heres = [];

    // The logo, the list and the button, for a column or for the phone's panel.
    var fill = function (parent) {
      var logo = parent.appendChild(make("a", "rail-logo"));
      logo.href = "#";
      var img = logo.appendChild(make("img"));
      img.src = "img/logo.png";
      img.alt = "tweak: back to the top";
      img.width = 480;
      img.height = 120;
      var mid = parent.appendChild(make("div", "rail-mid"));
      var list = mid.appendChild(make("ol", "stops")), links = [];
      for (var s = 0; s < stops.length; s++) {
        var link = make("a");
        link.href = "#" + stops[s].id;
        link.appendChild(make("i"));
        link.appendChild(make("span", "", stops[s].getAttribute("data-stop")));
        list.appendChild(make("li")).appendChild(link);
        links.push(link);
      }
      linkSets.push(links);
      if (topButton) {
        var join = parent.appendChild(make("a", "button rail-join"));
        join.href = topButton.href;
        join.appendChild(make("span", "", topButton.textContent));
        parent.appendChild(make("p", "rail-note", "Free in beta. For iPhone with iOS 18 or later."));
      }
    };

    // What a section looks like: its background, its text colour, and whether that
    // makes it dark, pink or light.
    var lookOf = function (section) {
      var look = window.getComputedStyle(section);
      var bg = look.backgroundColor, rgb = bg.match(/[\d.]+/g);
      if (!rgb || (rgb.length > 3 && +rgb[3] === 0)) { bg = "#fff"; rgb = [255, 255, 255]; }
      var light = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
      var pinkish = +rgb[0] > 200 && +rgb[1] < 120 && +rgb[2] > 200;
      return { bg: bg, ink: look.color, tone: pinkish ? "pink" : light < 0.4 ? "dark" : "light" };
    };

    var panel = make("div", "rail-panel toned");
    panel.id = "rail-panel";
    fill(panel);
    var open = function (yes) {
      panel.classList.toggle("open", yes);
      for (var i = 0; i < rails.length; i++) rails[i].opener.setAttribute("aria-expanded", yes ? "true" : "false");
    };

    var parts = main.querySelectorAll("main > section:not(.get)");
    var rails = [];
    for (var p = 0; p < parts.length; p++) {
      var look = lookOf(parts[p]);
      var clip = make("div", "rail-clip toned");
      clip.setAttribute("data-tone", look.tone);
      clip.style.setProperty("--rail-ink", look.ink);
      clip.style.setProperty("--rail-bg", look.bg);
      var rail = clip.appendChild(make("nav", "rail"));
      rail.setAttribute("aria-label", "Sections of this page");
      var opener = rail.appendChild(make("button", "rail-open"));
      opener.type = "button";
      opener.setAttribute("aria-expanded", "false");
      opener.setAttribute("aria-controls", "rail-panel");
      opener.setAttribute("aria-label", "Show the sections of this page");
      var pipRow = opener.appendChild(make("span", "pips")), pips = [];
      for (var q = 0; q < stops.length; q++) pips.push(pipRow.appendChild(make("i")));
      pipSets.push(pips);
      heres.push(opener.appendChild(make("span", "here")));
      opener.addEventListener("click", function (e) {
        e.stopPropagation();
        open(!panel.classList.contains("open"));
      });
      fill(rail.appendChild(make("div", "rail-box")));
      parts[p].insertBefore(clip, parts[p].firstChild);
      rails.push({ section: parts[p], rail: rail, opener: opener, look: look });
    }
    document.body.appendChild(panel);
    main.classList.add("railed");

    panel.addEventListener("click", function (e) { if (e.target.closest("a")) open(false); });
    document.addEventListener("click", function (e) { if (!panel.contains(e.target)) open(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") open(false); });

    var at = -1, live = -2;
    var place = function () {
      // Which section of the list you are in.
      var line = window.innerHeight * 0.3, now = 0;
      for (var i = 0; i < stops.length; i++) {
        if (stops[i].getBoundingClientRect().top <= line) now = i;
      }
      if (now !== at) {
        at = now;
        var name = stops[now].getAttribute("data-stop");
        for (var h = 0; h < heres.length; h++) heres[h].textContent = name;
        for (var m = 0; m < stops.length; m++) {
          var state = m < now ? "past" : m === now ? "cur" : "";
          for (var a = 0; a < linkSets.length; a++) {
            linkSets[a][m].className = state;
            if (m === now) linkSets[a][m].setAttribute("aria-current", "true");
            else linkSets[a][m].removeAttribute("aria-current");
          }
          for (var b = 0; b < pipSets.length; b++) pipSets[b][m].className = state;
        }
      }
      // Only the copy beside the middle of the screen can be reached by keyboard or
      // read out, so the list is met once, not once for every section. The phone's
      // panel wears that section's colours.
      var mid = window.innerHeight / 2, beside = -1;
      for (var r = 0; r < rails.length; r++) {
        var edge = rails[r].section.getBoundingClientRect();
        if (edge.top <= mid && edge.bottom > mid) beside = r;
      }
      if (beside !== live) {
        live = beside;
        for (var k = 0; k < rails.length; k++) rails[k].rail.inert = k !== beside;
        if (beside < 0) open(false);
        else {
          panel.style.setProperty("--rail-bg", rails[beside].look.bg);
          panel.style.setProperty("--rail-ink", rails[beside].look.ink);
          panel.setAttribute("data-tone", rails[beside].look.tone);
        }
      }
    };
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    window.addEventListener("load", place);
    place();
  }

  if (still || !("IntersectionObserver" in window)) return;

  // Splits a headline into words, each in its own little window (see style.css).
  // The headline keeps its full text as its name, so screen readers read it whole.
  function split(el, className, wrap) {
    var words = el.textContent.trim().split(/\s+/);
    var holder = document.createElement("span");
    holder.setAttribute("aria-hidden", "true");
    for (var i = 0; i < words.length; i++) {
      var word = document.createElement("span");
      word.className = className;
      word.style.setProperty("--i", i);
      if (wrap) {
        var inner = document.createElement("span");
        inner.textContent = words[i];
        word.appendChild(inner);
      } else {
        word.textContent = words[i];
      }
      holder.appendChild(word);
      if (i < words.length - 1) holder.appendChild(document.createTextNode(" "));
    }
    el.setAttribute("aria-label", words.join(" "));
    el.textContent = "";
    el.appendChild(holder);
    return holder.children;
  }

  // Headlines already written out word by word in the page are left as they are.
  var rises = document.querySelectorAll("[data-rise]");
  for (var r = 0; r < rises.length; r++) {
    if (!rises[r].querySelector(".w")) split(rises[r], "w", true);
  }

  var statement = document.querySelector("[data-reveal]");
  var lit = statement ? split(statement, "rw", false) : [];

  root.classList.add("anim");

  // Marks each thing "in" the first time it is properly on screen.
  var arrive = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      if (!entries[i].isIntersecting) continue;
      entries[i].target.classList.add("in");
      arrive.unobserve(entries[i].target);
    }
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.15 });
  var arriving = document.querySelectorAll("[data-rise], [data-in]");
  for (var a = 0; a < arriving.length; a++) arrive.observe(arriving[a]);

  // The pink lines draw once most of the list is on screen.
  var list = choose && choose.querySelector(".out .words");
  if (list) {
    var strike = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      choose.classList.add("struck");
      strike.disconnect();
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.6 });
    strike.observe(list);
  }

  // The ticker runs only while it is on screen, and holds still under a pointer
  // or after a tap. Scrolling hurries it along (see below).
  var ticker = document.querySelector(".ticker");
  var track = ticker && ticker.querySelector(".track");
  var running = null;
  if (ticker) {
    new IntersectionObserver(function (entries) {
      ticker.classList.toggle("run", entries[0].isIntersecting);
      running = null;
    }).observe(ticker);
    ticker.addEventListener("click", function () { ticker.classList.toggle("held"); });
    ticker.addEventListener("mouseenter", function () { ticker.classList.add("held"); });
    ticker.addEventListener("mouseleave", function () { ticker.classList.remove("held"); });
  }

  // The top of the page is pinned while the rest slides over it, but only when
  // all of it fits on screen: pinned any taller, its button could never be reached.
  var hero = document.querySelector(".hero");
  function fit() {
    if (hero) root.classList.toggle("pin", hero.scrollHeight <= window.innerHeight + 2);
  }
  fit();
  window.addEventListener("resize", fit);

  // One pass per frame while the page is scrolling.
  var best = 0, lastY = window.scrollY, speed = 1, waiting = false;

  function frame() {
    waiting = false;
    var y = window.scrollY, h = window.innerHeight;

    // How far the top has been covered, for it to sink back and fade.
    if (hero && y < hero.offsetHeight * 1.2) {
      hero.style.setProperty("--cover", Math.min(1, Math.max(0, y / (hero.offsetHeight * 0.85))).toFixed(3));
    }

    // The statement lights up word by word as it climbs the screen. It only ever
    // gets brighter, so scrolling back up never dims what has been read.
    if (lit.length && best < 1) {
      var box = statement.getBoundingClientRect();
      var from = h * 0.9, to = h * 0.34;
      var p = box.bottom < 0 ? 1 : (from - box.top) / (from - to);
      if (p > best) {
        best = Math.min(p, 1);
        var reach = best * (lit.length + 2);
        for (var i = 0; i < lit.length; i++) {
          var o = Math.max(0, Math.min(1, (reach - i) / 2));
          lit[i].style.opacity = (0.2 + 0.8 * o).toFixed(3);
        }
      }
    }

    // The ticker speeds up with the scroll, then eases back to its own pace.
    if (track && track.getAnimations && ticker.classList.contains("run")) {
      if (!running) running = track.getAnimations()[0] || null;
      var push = Math.min(7, Math.abs(y - lastY) * 0.09);
      speed = Math.max(speed + (1 - speed) * 0.12, 1 + push);
      if (running) running.playbackRate = speed;
      if (speed > 1.02) ask();
    }
    lastY = y;
  }
  function ask() {
    if (waiting) return;
    waiting = true;
    window.requestAnimationFrame(frame);
  }
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  frame();

  // On a computer, the ink edge of the pink words leans away from the pointer,
  // as if the pointer were a lamp.
  var pink = document.querySelectorAll("h1 em, .get h2 em");
  if (pink.length && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.addEventListener("pointermove", function (event) {
      for (var i = 0; i < pink.length; i++) {
        var box = pink[i].getBoundingClientRect();
        if (box.bottom < 0 || box.top > window.innerHeight) continue;
        var dx = (box.left + box.width / 2 - event.clientX) / window.innerWidth;
        var dy = (box.top + box.height / 2 - event.clientY) / window.innerHeight;
        var x = Math.max(-1, Math.min(1, dx * 2.2)), y = Math.max(-1, Math.min(1, dy * 2.2));
        // Never quite flat, so the edge is always there.
        if (Math.abs(x) < 0.25 && Math.abs(y) < 0.25) { x = 0.25; y = 0.25; }
        pink[i].style.setProperty("--sx", (x * 0.05).toFixed(4) + "em");
        pink[i].style.setProperty("--sy", (y * 0.05).toFixed(4) + "em");
      }
    }, { passive: true });
  }
})();
