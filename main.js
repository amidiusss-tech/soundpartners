(function () {
  const base = window.TS_SITE_CONFIG;
  const L = (window.TS_LANG && window.TS_LANG.get && window.TS_LANG.get()) || "ru";
  if (!base || !base.locales) return;

  const loc = base.locales[L] || base.locales.ru;
  const cfg = Object.assign({}, base, loc, {
    download: Object.assign({}, base.download || {}, (loc && loc.download) || {}),
  });
  delete cfg.locales;

  if (L === "en") {
    document.documentElement.lang = "en";
  } else {
    document.documentElement.lang = "ru";
  }

  if (loc.pageTitle) {
    document.title = loc.pageTitle;
  } else if (cfg.productName) {
    document.title = cfg.productName + " — VST3";
  }

  const ui = (loc && loc.ui) || {};
  if (ui.metaSaturatorPage) {
    const m = document.querySelector('meta[name="description"]');
    if (m) m.setAttribute("content", ui.metaSaturatorPage);
    const ogd = document.querySelector('meta[property="og:description"]');
    if (ogd) ogd.setAttribute("content", ui.metaSaturatorPage);
  }
  const ogt = document.querySelector('meta[property="og:title"]');
  if (ogt && (loc.pageTitle || cfg.productName)) {
    ogt.setAttribute("content", loc.pageTitle || cfg.productName + " — VST3");
  }
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && text != null) el.textContent = text;
  };
  const setIf = (id, v) => {
    if (v != null) setText(id, v);
  };
  const trackGoal = (name, params) => {
    if (window.TS_ANALYTICS && window.TS_ANALYTICS.goal) window.TS_ANALYTICS.goal(name, params);
  };

  if (ui.skipToContent) setIf("i18n-skip", ui.skipToContent);
  if (ui.langSwitchAria) {
    const n = document.getElementById("lang-switch");
    if (n) n.setAttribute("aria-label", ui.langSwitchAria);
  }
  if (ui.navPageAria) {
    const n = document.getElementById("nav-inpage");
    if (n) n.setAttribute("aria-label", ui.navPageAria);
  }
  if (ui.navAbout) setIf("i18n-nav-about", ui.navAbout);
  if (ui.navAccount) setIf("i18n-nav-account", ui.navAccount);
  if (ui.aboutTitle) setIf("about-title", ui.aboutTitle);
  if (ui.aboutLead) setIf("about-lead", ui.aboutLead);

  if (ui.pluginShotAlt) {
    const el = document.getElementById("i18n-plugin-shot");
    if (el) el.setAttribute("alt", ui.pluginShotAlt);
  }
  if (cfg.siteLogoSrc) {
    const logo = document.getElementById("i18n-site-logo");
    if (logo) {
      logo.src = cfg.siteLogoSrc;
    }
  }
  if (cfg.pluginShotSrc) {
    const el = document.getElementById("i18n-plugin-shot");
    if (el) el.src = cfg.pluginShotSrc;
  }
  if (cfg.homePriceTagSrc) {
    const priceTag = document.getElementById("i18n-product-price");
    if (priceTag) priceTag.src = cfg.homePriceTagSrc;
  }
  if (cfg.headingHeroSrc) {
    const hero = document.getElementById("i18n-heading-hero");
    if (hero) hero.src = cfg.headingHeroSrc;
  }
  if (cfg.heroTaglineSrc) {
    const tagImg = document.getElementById("i18n-hero-tagline-img");
    if (tagImg) tagImg.src = cfg.heroTaglineSrc;
  }
  if (cfg.heroTaglineText != null) setText("hero-tagline-text", cfg.heroTaglineText);
  if (cfg.heroTagline2Src) {
    const img2 = document.getElementById("i18n-hero-tagline-2-img");
    if (img2) img2.src = cfg.heroTagline2Src;
  }
  if (cfg.heroTagline2Text != null) setText("hero-tagline-2-text", cfg.heroTagline2Text);
  if (cfg.heroPunchline1 != null) setText("hero-punchline-line-1", cfg.heroPunchline1);
  if (cfg.heroPunchline2 != null) setText("hero-punchline-line-2", cfg.heroPunchline2);
  if (cfg.heroPunchline3 != null) setText("hero-punchline-line-3", cfg.heroPunchline3);
  if (cfg.heroBottomSrc) {
    const hb = document.getElementById("i18n-hero-bottom");
    if (hb) hb.src = cfg.heroBottomSrc;
  }
  if (cfg.heroLeftSrc) {
    const hl = document.getElementById("i18n-hero-left");
    if (hl) hl.src = cfg.heroLeftSrc;
  }
  if (ui.headingHeroAlt) {
    const el = document.getElementById("i18n-heading-hero");
    if (el) el.setAttribute("alt", ui.headingHeroAlt);
  }
  if (ui.configHint) setText("config-hint", ui.configHint);
  if (ui.dlFooterLink) setIf("i18n-dl-footer-link", ui.dlFooterLink);
  if (ui.dlFooterRest) setIf("i18n-dl-footer-rest", " " + ui.dlFooterRest + " ");

  const $$ = (sel) => document.querySelectorAll(sel);

  if (window.TS_LANG && window.TS_LANG.hrefWithLang) {
    document.querySelectorAll("a.ts-lang-href").forEach((a) => {
      const h = a.getAttribute("href");
      if (h) a.setAttribute("href", window.TS_LANG.hrefWithLang(h));
    });
  }

  document.querySelectorAll(".lang-switch__link").forEach((a) => {
    if (a.getAttribute("data-lang") === L) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });

  if (cfg.productName) {
    $$("[data-product-name]").forEach((el) => {
      el.textContent = cfg.productName;
    });
  }

  setText("description", cfg.description);
  setText("h-features", cfg.featuresTitle);
  if (cfg.payWhatYouWant?.title != null) setText("stall-mini-title", cfg.payWhatYouWant.title);
  const stallLead = document.getElementById("stall-mini-lead");
  if (stallLead && cfg.payWhatYouWant) {
    if (cfg.payWhatYouWant.lead && String(cfg.payWhatYouWant.lead).trim()) {
      stallLead.textContent = cfg.payWhatYouWant.lead;
      stallLead.hidden = false;
    } else {
      stallLead.textContent = "";
      stallLead.hidden = true;
    }
  }
  setText("downloads-title", cfg.downloadsTitle);
  setText("downloads-lead", cfg.downloadsLead);
  setText("downloads-slug", cfg.downloadsSlug);
  setText("downloads-build", cfg.downloadsBuild);
  setText("win-label", cfg.windowsLabel);
  setText("win-meta", cfg.windowsMeta);
  setText("mac-label", cfg.macosLabel);
  setText("mac-meta", cfg.macosMeta);
  setText("lin-label", cfg.linuxLabel);
  setText("lin-meta", cfg.linuxMeta);
  setText("support-label", cfg.supportLabel);

  $$("[data-coming-soon]").forEach((el) => {
    if (cfg.comingSoon) el.textContent = cfg.comingSoon;
  });

  const list = document.getElementById("feature-list");
  if (list && Array.isArray(cfg.features)) {
    list.innerHTML = "";
    cfg.features.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      list.appendChild(li);
    });
  }

  const setupDemoPlayer = () => {
    const demo = cfg.demo || {};
    const tracks = Array.isArray(demo.tracks) ? demo.tracks : [];
    const section = document.getElementById("demo");
    const player = document.getElementById("demo-player");
    const trackControl = document.getElementById("demo-track-control");
    const trackButton = document.getElementById("demo-track-button");
    const trackCurrent = document.getElementById("demo-track-current");
    const trackMenu = document.getElementById("demo-track-menu");
    const play = document.getElementById("demo-play");
    const playIcon = document.getElementById("demo-play-icon");
    const progress = document.getElementById("demo-progress");
    const time = document.getElementById("demo-time");
    const toggle = document.getElementById("demo-toggle");
    const toggleText = document.getElementById("demo-toggle-text");
    const status = document.getElementById("demo-status");

    setText("demo-eyebrow", demo.eyebrow);
    setText("demo-title", demo.title);
    if (
      !section ||
      !player ||
      !trackControl ||
      !trackButton ||
      !trackCurrent ||
      !trackMenu ||
      !play ||
      !playIcon ||
      !progress ||
      !time ||
      !toggle ||
      !toggleText
    )
      return;
    if (!tracks.length) {
      section.hidden = true;
      return;
    }

    const audio = new Audio();
    audio.preload = "metadata";
    let activeTrack = tracks[0];
    let pluginOn = false;
    let seeking = false;

    const formatTime = (value) => {
      if (!Number.isFinite(value) || value < 0) return "0:00";
      const minutes = Math.floor(value / 60);
      const seconds = Math.floor(value % 60);
      return `${minutes}:${String(seconds).padStart(2, "0")}`;
    };

    const setStatus = (message, tone) => {
      if (!status) return;
      status.textContent = message || "";
      status.dataset.tone = tone || "";
    };

    const getSource = () => (pluginOn ? activeTrack.wet : activeTrack.dry);

    const getTrackOptions = () => Array.from(trackMenu.querySelectorAll(".demo-track__option"));

    const closeTrackMenu = () => {
      trackMenu.hidden = true;
      trackControl.dataset.open = "false";
      trackButton.setAttribute("aria-expanded", "false");
    };

    const openTrackMenu = () => {
      trackMenu.hidden = false;
      trackControl.dataset.open = "true";
      trackButton.setAttribute("aria-expanded", "true");
      const selected = getTrackOptions().find((option) => option.dataset.trackId === activeTrack.id);
      if (selected) selected.focus();
    };

    const updateTrackMenu = () => {
      trackCurrent.textContent = activeTrack.label || activeTrack.id || "";
      getTrackOptions().forEach((option) => {
        const isSelected = option.dataset.trackId === activeTrack.id;
        option.setAttribute("aria-selected", isSelected ? "true" : "false");
      });
    };

    const updateLabels = () => {
      const isPlaying = !audio.paused;
      playIcon.textContent = isPlaying ? "Ⅱ" : "▶";
      play.setAttribute("aria-label", isPlaying ? (demo.pause || "Pause") : (demo.play || "Play"));
      toggle.setAttribute("aria-pressed", pluginOn ? "true" : "false");
      toggleText.textContent = pluginOn ? (demo.pluginOn || "Plugin on") : (demo.pluginOff || "Plugin off");
      setStatus(pluginOn ? demo.wetStatus : demo.dryStatus, pluginOn ? "wet" : "dry");
      updateTrackMenu();
    };

    const updateProgress = () => {
      const duration = audio.duration || 0;
      const current = audio.currentTime || 0;
      if (!seeking) {
        progress.value = duration > 0 ? String(Math.round((current / duration) * 1000)) : "0";
      }
      time.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
    };

    const loadSource = (options = {}) => {
      const keepTime = options.keepTime === true;
      const keepPlaying = options.keepPlaying === true;
      const nextTime = keepTime ? (audio.currentTime || 0) : 0;
      const source = getSource();
      if (!source) {
        setStatus(demo.missingStatus || "", "error");
        return;
      }

      audio.src = source;
      audio.load();

      const syncAfterLoad = () => {
        if (keepTime && Number.isFinite(audio.duration) && audio.duration > 0) {
          audio.currentTime = Math.min(nextTime, Math.max(0, audio.duration - 0.05));
        }
        updateProgress();
        if (keepPlaying) {
          audio.play().catch(() => setStatus(demo.missingStatus || "", "error"));
        }
      };

      audio.addEventListener("loadedmetadata", syncAfterLoad, { once: true });
      updateLabels();
      updateProgress();
    };

    const selectTrack = (track) => {
      if (!track) return;
      const keepPlaying = !audio.paused;
      activeTrack = track;
      pluginOn = false;
      trackGoal("demo_track_select", { track: activeTrack.id || "", lang: L });
      closeTrackMenu();
      loadSource({ keepTime: false, keepPlaying });
      trackButton.focus();
    };

    const focusOption = (nextIndex) => {
      const options = getTrackOptions();
      if (!options.length) return;
      const boundedIndex = (nextIndex + options.length) % options.length;
      options[boundedIndex].focus();
    };

    trackMenu.innerHTML = "";
    trackMenu.setAttribute("aria-label", demo.trackLabel || "Source");
    tracks.forEach((track) => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "demo-track__option";
      option.dataset.trackId = track.id;
      option.setAttribute("role", "option");
      option.textContent = track.label;
      option.addEventListener("click", () => selectTrack(track));
      option.addEventListener("keydown", (e) => {
        const options = getTrackOptions();
        const index = options.indexOf(option);
        if (e.key === "ArrowDown") {
          e.preventDefault();
          focusOption(index + 1);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          focusOption(index - 1);
        } else if (e.key === "Home") {
          e.preventDefault();
          focusOption(0);
        } else if (e.key === "End") {
          e.preventDefault();
          focusOption(options.length - 1);
        } else if (e.key === "Escape") {
          e.preventDefault();
          closeTrackMenu();
          trackButton.focus();
        }
      });
      trackMenu.appendChild(option);
    });

    trackButton.addEventListener("click", () => {
      if (trackMenu.hidden) {
        openTrackMenu();
      } else {
        closeTrackMenu();
      }
    });

    trackButton.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openTrackMenu();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        openTrackMenu();
        focusOption(getTrackOptions().length - 1);
      } else if (e.key === "Escape") {
        closeTrackMenu();
      }
    });

    document.addEventListener("click", (e) => {
      if (!trackControl.contains(e.target)) closeTrackMenu();
    });

    play.addEventListener("click", () => {
      if (audio.paused) {
        trackGoal("demo_play", { track: activeTrack.id || "", mode: pluginOn ? "wet" : "dry", lang: L });
        audio.play().catch(() => setStatus(demo.missingStatus || "", "error"));
      } else {
        audio.pause();
      }
    });

    toggle.addEventListener("click", () => {
      pluginOn = !pluginOn;
      trackGoal(pluginOn ? "demo_plugin_on" : "demo_plugin_off", { track: activeTrack.id || "", lang: L });
      loadSource({ keepTime: true, keepPlaying: !audio.paused });
    });

    progress.addEventListener("input", () => {
      seeking = true;
      const duration = audio.duration || 0;
      if (duration > 0) {
        audio.currentTime = (Number(progress.value) / 1000) * duration;
      }
      updateProgress();
      seeking = false;
    });

    audio.addEventListener("play", updateLabels);
    audio.addEventListener("pause", updateLabels);
    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("durationchange", updateProgress);
    audio.addEventListener("ended", updateLabels);
    audio.addEventListener("error", () => {
      updateLabels();
      setStatus(demo.missingStatus || "", "error");
    });

    loadSource();
    section.hidden = false;
  };

  setupDemoPlayer();

  setText("faq-title", cfg.faqTitle);
  const faqSection = document.getElementById("faq");
  const faqList = document.getElementById("faq-list");
  if (faqSection && faqList) {
    faqList.innerHTML = "";
    if (Array.isArray(cfg.faq) && cfg.faq.length) {
      cfg.faq.forEach((item) => {
        const row = document.createElement("div");
        row.className = "faq-item";

        const question = document.createElement("dt");
        question.className = "faq-item__question";
        question.textContent = item.question || "";

        const answer = document.createElement("dd");
        answer.className = "faq-item__answer";
        answer.textContent = item.answer || "";

        row.appendChild(question);
        row.appendChild(answer);
        faqList.appendChild(row);
      });
      faqSection.hidden = false;
    } else {
      faqSection.hidden = true;
    }
  }

  const winCta = cfg.downloadCta || (cfg.download && cfg.download.label) || "—";
  const heroCta = document.getElementById("hero-download-cta");
  if (heroCta) {
    heroCta.textContent = winCta;
    heroCta.setAttribute("href", (window.TS_LANG && window.TS_LANG.hrefWithLang) ? window.TS_LANG.hrefWithLang("order.html") : "order.html");
    heroCta.addEventListener("click", () => trackGoal("click_get", { source: "hero", lang: L }));
  }

  const winDl = document.getElementById("win-download");
  if (winDl) {
    winDl.href = (window.TS_LANG && window.TS_LANG.hrefWithLang) ? window.TS_LANG.hrefWithLang("order.html") : "order.html";
    winDl.textContent = winCta;
    winDl.addEventListener("click", () => trackGoal("click_get", { source: "downloads", lang: L }));
  }

  const dlB = document.getElementById("footer-download");
  if (dlB) {
    dlB.href = (window.TS_LANG && window.TS_LANG.hrefWithLang) ? window.TS_LANG.hrefWithLang("order.html") : "order.html";
    dlB.addEventListener("click", () => trackGoal("click_get", { source: "footer", lang: L }));
  }

  const footA = document.getElementById("support-footer-link");
  if (footA && cfg.supportFooterHref) {
    footA.href = cfg.supportFooterHref;
    footA.textContent = cfg.supportFooterHref.replace(/^mailto:/, "").replace(/^https?:\/\//, "");
  }
})();
