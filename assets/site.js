(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var track = document.querySelector(".rail__track");
  if (track) {
    var previous = document.querySelector('[data-rail="-1"]');
    var next = document.querySelector('[data-rail="1"]');
    var updateControls = function () {
      previous.disabled = track.scrollLeft < 1;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    };
    [previous, next].forEach(function (button) {
      button.addEventListener("click", function () {
        var step = track.children[1].offsetLeft - track.children[0].offsetLeft;
        var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        track.scrollBy({ left: Number(button.dataset.rail) * step, behavior: calm ? "auto" : "smooth" });
      });
    });
    track.addEventListener("scroll", updateControls, { passive: true });
    window.addEventListener("resize", updateControls);
    updateControls();
  }

  // Спокойное проявление разделов при прокрутке — один раз
  if ("IntersectionObserver" in window && !reduceMotion) {
    root.classList.add("js");
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        reveal.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    document.querySelectorAll("[data-reveal]").forEach(function (el) { reveal.observe(el); });
  }

  // Просмотр документов референс-листа во встроенном окне
  var viewer = document.getElementById("viewer");
  if (viewer && typeof viewer.showModal === "function") {
    var frame = viewer.querySelector(".viewer__frame");
    var title = viewer.querySelector(".viewer__title");
    var external = viewer.querySelector("[data-external]");
    var opener = null;

    document.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-doc]");
      if (!trigger) return;
      event.preventDefault();
      var id = trigger.getAttribute("data-doc");
      opener = trigger;
      title.textContent = trigger.getAttribute("data-title");
      external.href = "https://drive.google.com/file/d/" + id + "/view";
      frame.src = "https://drive.google.com/file/d/" + id + "/preview";
      viewer.showModal();
    });

    var cleanup = function () {
      if (frame.getAttribute("src") === "about:blank") return;
      frame.src = "about:blank"; // останавливает видео
      if (opener) opener.focus();
    };

    viewer.addEventListener("click", function (event) {
      if (event.target === viewer || event.target.closest("[data-close]")) {
        viewer.close();
        cleanup();
      }
    });

    // Escape закрывает окно штатно — убираем документ по событию
    viewer.addEventListener("close", cleanup);
  }

  // Копирование контактов
  document.querySelectorAll("[data-copy]").forEach(function (button) {
    var label = button.textContent;
    var timer;
    button.addEventListener("click", function () {
      var text = button.getAttribute("data-copy");
      var done = function (ok) {
        button.textContent = ok ? "Скопировано" : "Не удалось";
        button.setAttribute("data-state", ok ? "done" : "error");
        clearTimeout(timer);
        timer = setTimeout(function () {
          button.textContent = label;
          button.removeAttribute("data-state");
        }, 1800);
      };
      // Запасной путь для браузеров без Clipboard API или без разрешения на него
      var legacyCopy = function () {
        var area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.cssText = "position:fixed;top:0;left:0;opacity:0";
        document.body.appendChild(area);
        area.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        area.remove();
        button.focus();
        done(ok);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, legacyCopy);
      } else {
        legacyCopy();
      }
    });
  });
})();
