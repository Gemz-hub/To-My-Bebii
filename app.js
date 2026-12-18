(() => {
  const cfg = window.LETTER_CONFIG || {};

  // DOM References
  const bloomIntroStage = document.getElementById("bloom-intro-stage");
  const bloomSpread = document.getElementById("bloom-spread");
  const envelopeStage = document.getElementById("envelope-stage");
  const tableStage = document.getElementById("table-stage");
  const envelopeCard = document.getElementById("envelope-card");
  const waxSealBtn = document.getElementById("wax-seal");

  const clusterLeft = document.getElementById("polaroid-cluster-left");
  const clusterRight = document.getElementById("polaroid-cluster-right");

  const lightbox = document.getElementById("polaroid-lightbox");
  const lightboxClose = document.getElementById("lightbox-close");
  const flipCard = document.getElementById("polaroid-flip-card");
  const flipBtn = document.getElementById("flip-polaroid-btn");
  const lightboxPhotoFrame = document.getElementById("lightbox-photo-frame");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxDate = document.getElementById("lightbox-date");
  const lightboxBackNote = document.getElementById("lightbox-back-note");
  const lightboxBackDate = document.getElementById("lightbox-back-date");
  const singlePhotoInput = document.getElementById("single-photo-input");

  const peonyBlossom = document.getElementById("peony-blossom");
  const petalCounter = document.getElementById("petal-counter");
  const petalNoteTag = document.getElementById("petal-note-tag");
  const petalNoteTitle = document.getElementById("petal-note-title");
  const petalNoteBody = document.getElementById("petal-note-body");

  const musicToggle = document.getElementById("music-toggle");
  const musicVolume = document.getElementById("music-volume");
  const vinylDisc = document.getElementById("vinyl-disc");
  const customAudio = document.getElementById("custom-audio");

  // Runtime state
  let polaroidsData = (cfg.polaroids || []).map((p) => ({ ...p }));
  const openedPetals = new Set();
  let activePolaroidIndex = 0;
  let isIntroParted = false;
  let isOpened = false;
  let snowEnabled = true;
  let writingTimer = null;
  let isWriting = false;

  // ---------------------------------------------------------
  // 1. HYDRATE CONTENT FROM CONFIG
  // ---------------------------------------------------------
  function hydrateContent() {
    setText("occasion-label", cfg.occasionLabel);
    setText("envelope-to", cfg.envelopeTo);
    setText("envelope-sub", cfg.envelopeSub);
    setText("wax-seal-text", cfg.waxSealText);

    if (cfg.letter) {
      setText("letter-date", cfg.letter.date);
      setText("letter-salutation", cfg.letter.salutation);
      setText("letter-closing", cfg.letter.closing);
      setText("letter-signature", cfg.letter.signature);

      const bodyEl = document.getElementById("letter-body");
      if (bodyEl && Array.isArray(cfg.letter.paragraphs)) {
        bodyEl.innerHTML = "";
        cfg.letter.paragraphs.forEach((text) => {
          const p = document.createElement("p");
          p.textContent = text;
          bodyEl.appendChild(p);
        });
      }
    }

    if (cfg.music) {
      setText("music-title", cfg.music.title);
      setText("music-artist", cfg.music.artist);
      const initialVol = typeof cfg.music.volume === "number" ? cfg.music.volume : 0.25;
      customAudio.volume = initialVol;
      if (musicVolume) musicVolume.value = String(initialVol);
      if (cfg.music.audioSrc) {
        customAudio.src = cfg.music.audioSrc;
      }
    }
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && value) el.textContent = value;
  }

  // ---------------------------------------------------------
  // 2. FLOWER-SPREAD INTRO & ENVELOPE CHOREOGRAPHY
  // ---------------------------------------------------------
  function partFlowersIntro() {
    if (isIntroParted) return;
    isIntroParted = true;
    bloomSpread.classList.add("is-parting");

    // Start gentle music on user gesture
    if (!musicPlayer.isPlaying) {
      musicPlayer.start();
    }

    setTimeout(() => {
      bloomIntroStage.hidden = true;
      document.body.className = "state-sealed";
      window.scrollTo({ top: 0, behavior: "instant" });
      envelopeStage.hidden = false;
      envelopeStage.classList.add("is-entering");
      requestAnimationFrame(() => {
        envelopeStage.classList.remove("is-entering");
      });
    }, 780);
  }

  if (bloomSpread) {
    bloomSpread.addEventListener("click", partFlowersIntro);
    bloomSpread.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        partFlowersIntro();
      }
    });
  }

  function openEnvelope() {
    if (isOpened) return;
    isOpened = true;
    envelopeCard.classList.add("is-opening");

    // Start gentle music on user gesture if not playing
    if (!musicPlayer.isPlaying) {
      musicPlayer.start();
    }

    setTimeout(() => {
      envelopeStage.classList.add("is-leaving");
    }, 680);

    setTimeout(() => {
      envelopeStage.hidden = true;
      document.body.className = "state-opened";
      tableStage.hidden = false;
      requestAnimationFrame(() => {
        tableStage.classList.add("is-visible");
        startWritingAnimation();
      });
    }, 1150);
  }

  waxSealBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    openEnvelope();
  });

  envelopeCard.addEventListener("click", openEnvelope);
  envelopeCard.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openEnvelope();
    }
  });

  // ---------------------------------------------------------
  // 2B. LETTER INK-WRITING ANIMATION
  // ---------------------------------------------------------
  function stopWritingAnimation() {
    if (writingTimer) {
      clearTimeout(writingTimer);
      writingTimer = null;
    }
    isWriting = false;
    document.querySelectorAll(".ink-caret").forEach((el) => el.remove());
  }

  function showFullLetterImmediately() {
    stopWritingAnimation();
    const salutationEl = document.getElementById("letter-salutation");
    const bodyEl = document.getElementById("letter-body");
    const footerEl = document.querySelector(".letter-footer");

    if (salutationEl && cfg.letter) {
      salutationEl.textContent = cfg.letter.salutation || "";
    }
    if (bodyEl && cfg.letter && Array.isArray(cfg.letter.paragraphs)) {
      bodyEl.innerHTML = "";
      cfg.letter.paragraphs.forEach((text) => {
        const p = document.createElement("p");
        p.textContent = text;
        bodyEl.appendChild(p);
      });
    }
    if (footerEl) footerEl.classList.add("is-revealed");
  }

  function startWritingAnimation() {
    stopWritingAnimation();
    const salutationEl = document.getElementById("letter-salutation");
    const bodyEl = document.getElementById("letter-body");
    const footerEl = document.querySelector(".letter-footer");
    if (!salutationEl || !bodyEl || !cfg.letter) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      showFullLetterImmediately();
      return;
    }

    isWriting = true;
    if (footerEl) footerEl.classList.remove("is-revealed");

    const queue = [{ el: salutationEl, text: cfg.letter.salutation || "" }];
    salutationEl.textContent = "";
    bodyEl.innerHTML = "";

    (cfg.letter.paragraphs || []).forEach((text) => {
      const p = document.createElement("p");
      bodyEl.appendChild(p);
      queue.push({ el: p, text });
    });

    const caret = document.createElement("span");
    caret.className = "ink-caret";
    caret.setAttribute("aria-hidden", "true");

    let itemIdx = 0;
    let charIdx = 0;

    function typeNext() {
      if (!isWriting) return;
      if (itemIdx >= queue.length) {
        caret.remove();
        isWriting = false;
        if (footerEl) footerEl.classList.add("is-revealed");
        return;
      }

      const current = queue[itemIdx];
      if (charIdx <= current.text.length) {
        current.el.textContent = current.text.slice(0, charIdx);
        current.el.appendChild(caret);
        const ch = current.text.charAt(charIdx - 1);
        charIdx += 1;

        let delay = itemIdx === 0 ? 45 : 18;
        if (ch === "," || ch === "—") delay = 110;
        else if (ch === "." || ch === "!" || ch === "?") delay = 210;

        writingTimer = setTimeout(typeNext, delay);
      } else {
        current.el.textContent = current.text;
        itemIdx += 1;
        charIdx = 0;
        writingTimer = setTimeout(typeNext, 240);
      }
    }

    writingTimer = setTimeout(typeNext, 350);
  }

  const letterPaperEl = document.querySelector(".letter-paper");
  if (letterPaperEl) {
    letterPaperEl.addEventListener("click", () => {
      if (isWriting) showFullLetterImmediately();
    });
  }

  // ---------------------------------------------------------
  // 3. POLAROID PRINTS & 3D FLIP LIGHTBOX
  // ---------------------------------------------------------
  function renderPolaroids() {
    clusterLeft.innerHTML = "";
    clusterRight.innerHTML = "";

    polaroidsData.forEach((item, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "polaroid-card";
      card.setAttribute("aria-label", `Open Polaroid: ${item.caption}`);

      const imgBox = document.createElement("div");
      imgBox.className = "polaroid-image-box";

      if (item.src) {
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.caption;
        img.onerror = () => {
          if (!img.dataset.fb && item.src.includes("/")) {
            img.dataset.fb = "1";
            img.src = item.src.split("/").pop();
          }
        };
        imgBox.appendChild(img);
      } else {
        imgBox.innerHTML = `
          <div class="polaroid-placeholder">
            <span class="polaroid-placeholder-icon" aria-hidden="true">✿</span>
            <span class="polaroid-placeholder-label">${item.placeholderLabel || `Photo 0${index + 1}`}</span>
            <span class="polaroid-placeholder-hint">Ready for your picture</span>
          </div>
        `;
      }

      const cap = document.createElement("p");
      cap.className = "polaroid-caption";
      cap.textContent = item.caption;

      const dateEl = document.createElement("span");
      dateEl.className = "polaroid-date";
      dateEl.textContent = item.date;

      card.appendChild(imgBox);
      card.appendChild(cap);
      card.appendChild(dateEl);

      card.addEventListener("click", () => openLightbox(index));

      if (index < 3) {
        clusterLeft.appendChild(card);
      } else {
        clusterRight.appendChild(card);
      }
    });
  }

  function openLightbox(index) {
    activePolaroidIndex = index;
    const item = polaroidsData[index];
    if (!item) return;

    flipCard.classList.remove("is-flipped");
    flipBtn.textContent = "Flip Polaroid for Note";

    lightboxPhotoFrame.innerHTML = "";
    if (item.src) {
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.caption;
      img.onerror = () => {
        if (!img.dataset.fb && item.src.includes("/")) {
          img.dataset.fb = "1";
          img.src = item.src.split("/").pop();
        }
      };
      lightboxPhotoFrame.appendChild(img);
    } else {
      lightboxPhotoFrame.innerHTML = `
        <div class="polaroid-placeholder">
          <span class="polaroid-placeholder-icon" aria-hidden="true">✿</span>
          <span class="polaroid-placeholder-label">${item.placeholderLabel || "Photo Slot"}</span>
          <span class="polaroid-placeholder-hint">Use "+ Add Photos" below to preview</span>
        </div>
      `;
    }

    lightboxCaption.textContent = item.caption;
    lightboxDate.textContent = item.date;
    lightboxBackNote.textContent = item.backNote || "";
    lightboxBackDate.textContent = item.date;

    lightbox.hidden = false;
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightbox.setAttribute("aria-hidden", "true");
  }

  flipBtn.addEventListener("click", () => {
    const flipped = flipCard.classList.toggle("is-flipped");
    flipBtn.textContent = flipped ? "Show Photo Front" : "Flip Polaroid for Note";
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
  });

  // Per-slot photo upload inside Lightbox
  if (singlePhotoInput) {
    singlePhotoInput.addEventListener("change", (e) => {
      const file = (e.target.files || [])[0];
      if (!file || !polaroidsData[activePolaroidIndex]) return;

      polaroidsData[activePolaroidIndex].src = URL.createObjectURL(file);
      renderPolaroids();
      openLightbox(activePolaroidIndex);
      e.target.value = "";
    });
  }

  // ---------------------------------------------------------
  // 4. PINK PEONY KEEPSAKE: "THREE YEARS, PETAL BY PETAL"
  // ---------------------------------------------------------
  function renderPeonyPetals() {
    const petals = cfg.peonyPetals || [];
    const total = petals.length;
    petalCounter.textContent = `0 of ${total} petals opened`;

    petals.forEach((petal, idx) => {
      const angle = (360 / total) * idx;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "peony-petal-btn";
      btn.style.transform = `rotate(${angle}deg) translateY(-10px)`;
      btn.setAttribute("aria-label", `Reveal petal ${idx + 1}: ${petal.label}`);

      const span = document.createElement("span");
      span.textContent = petal.label;
      span.style.transform = `rotate(${-angle}deg)`;
      btn.appendChild(span);

      btn.addEventListener("click", () => {
        document.querySelectorAll(".peony-petal-btn").forEach((el) => {
          el.classList.remove("is-active");
        });
        btn.classList.add("is-active", "is-opened");
        openedPetals.add(idx);

        const noteCard = document.getElementById("petal-note-card");
        if (noteCard) noteCard.classList.add("is-updating");
        setTimeout(() => {
          petalNoteTag.textContent = petal.label;
          petalNoteTitle.textContent = petal.title;
          petalNoteBody.textContent = petal.message;
          petalCounter.textContent = `${openedPetals.size} of ${total} petals opened`;
          if (noteCard) noteCard.classList.remove("is-updating");
        }, 140);
      });

      peonyBlossom.insertBefore(btn, peonyBlossom.firstChild);
    });
  }

  // ---------------------------------------------------------
  // 5. COZY VINYL MUSIC PLAYER (YOUTUBE, MP3, OR MUSIC BOX)
  // ---------------------------------------------------------
  let ytPlayer = null;
  let ytReady = false;

  const musicPlayer = {
    isPlaying: false,
    ctx: null,
    timer: null,
    step: 0,
    melody: [
      523.25, 659.25, 783.99, 659.25, 880.0, 783.99,
      698.46, 659.25, 587.33, 523.25, 587.33, 659.25,
      523.25, 659.25, 783.99, 1046.5, 987.77, 783.99,
      698.46, 659.25, 587.33, 523.25, 392.0, 523.25
    ],

    getVolume() {
      return musicVolume ? parseFloat(musicVolume.value) : 0.25;
    },

    setPlayingUI(playing) {
      this.isPlaying = playing;
      vinylDisc.classList.toggle("is-spinning", playing);
      musicToggle.setAttribute("aria-pressed", String(playing));
    },

    start() {
      if (this.isPlaying) return;

      if (cfg.music && cfg.music.youtubeId && ytPlayer && ytReady) {
        ytPlayer.setVolume(Math.round(this.getVolume() * 100));
        ytPlayer.playVideo();
        this.setPlayingUI(true);
        return;
      }

      this.setPlayingUI(true);

      if (cfg.music && (cfg.music.audioSrc || customAudio.src)) {
        customAudio.volume = this.getVolume();
        customAudio.play().catch(() => {});
        return;
      }

      // If YouTube is configured and still initializing, wait for onReady instead of playing fallback chimes
      if (cfg.music && cfg.music.youtubeId && window.YT) {
        return;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") this.ctx.resume();

      this.playNextNote();
      this.timer = setInterval(() => this.playNextNote(), 680);
    },

    stop() {
      this.setPlayingUI(false);

      if (cfg.music && cfg.music.youtubeId && ytPlayer && ytReady) {
        ytPlayer.pauseVideo();
        return;
      }

      if (cfg.music && (cfg.music.audioSrc || customAudio.src)) {
        customAudio.pause();
        return;
      }
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    },

    toggle() {
      if (this.isPlaying) this.stop();
      else this.start();
    },

    playNextNote() {
      if (!this.ctx || !this.isPlaying) return;
      const now = this.ctx.currentTime;
      const freq = this.melody[this.step % this.melody.length];
      this.step += 1;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      const peakGain = Math.max(0.001, this.getVolume() * 0.085);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.2);
    }
  };

  function initYouTubePlayer() {
    if (!cfg.music || !cfg.music.youtubeId || !window.YT || !window.YT.Player) return;
    const videoId = cfg.music.youtubeId;
    ytPlayer = new window.YT.Player("yt-player", {
      height: "1",
      width: "1",
      videoId,
      playerVars: {
        autoplay: 1,
        loop: 1,
        playlist: videoId,
        controls: 0,
        disablekb: 1,
        playsinline: 1
      },
      events: {
        onReady: (event) => {
          ytReady = true;
          event.target.setVolume(Math.round(musicPlayer.getVolume() * 100));
          event.target.playVideo();
        },
        onStateChange: (event) => {
          if (event.data === window.YT.PlayerState.PLAYING) {
            musicPlayer.setPlayingUI(true);
          } else if (event.data === window.YT.PlayerState.PAUSED) {
            musicPlayer.setPlayingUI(false);
          } else if (event.data === window.YT.PlayerState.ENDED) {
            event.target.playVideo();
          }
        }
      }
    });
  }

  window.onYouTubeIframeAPIReady = initYouTubePlayer;
  if (window.YT && window.YT.Player) {
    initYouTubePlayer();
  }

  if (musicVolume) {
    musicVolume.addEventListener("input", (e) => {
      const vol = parseFloat(e.target.value);
      customAudio.volume = vol;
      if (ytPlayer && ytReady) {
        ytPlayer.setVolume(Math.round(vol * 100));
      }
    });
  }

  musicToggle.addEventListener("click", () => musicPlayer.toggle());

  // Attempt autoplay when opening the site; if browser blocks autoplay,
  // start seamlessly on the very first tap/keypress anywhere.
  function tryAutoplayOnOpen() {
    const unlock = () => {
      if (!musicPlayer.isPlaying) musicPlayer.start();
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("keydown", unlock);
    };
    document.addEventListener("pointerdown", unlock, { once: true });
    document.addEventListener("keydown", unlock, { once: true });

    if (cfg.music && cfg.music.youtubeId) {
      return;
    }

    if (cfg.music && (cfg.music.audioSrc || customAudio.src)) {
      customAudio.volume = musicPlayer.getVolume();
      customAudio.play().then(() => {
        musicPlayer.setPlayingUI(true);
      }).catch(() => {});
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    musicPlayer.ctx = new AudioCtx();
    if (musicPlayer.ctx.state === "running") {
      musicPlayer.start();
    } else {
      musicPlayer.ctx.resume().then(() => {
        musicPlayer.start();
      }).catch(() => {});
    }
  }

  // ---------------------------------------------------------
  // 6. AMBIENT SNOWFALL, PEONY PETALS & GOLDEN DUST
  // ---------------------------------------------------------
  const canvas = document.getElementById("ambient-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticles() {
    const count = Math.min(72, Math.floor(window.innerWidth / 20));
    particles = Array.from({ length: count }, (_, idx) => {
      const isPetal = idx % 5 === 0;
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: isPetal ? Math.random() * 3.5 + 4 : Math.random() * 2.1 + 0.8,
        speedY: isPetal ? Math.random() * 0.45 + 0.3 : Math.random() * 0.5 + 0.22,
        drift: (Math.random() - 0.5) * 0.38,
        swayOffset: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.018,
        isPetal,
        isGold: !isPetal && Math.random() > 0.72,
        alpha: isPetal ? Math.random() * 0.35 + 0.32 : Math.random() * 0.45 + 0.25
      };
    });
  }

  function tickParticles(time = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (snowEnabled) {
      particles.forEach((p) => {
        p.y += p.speedY;
        p.x += p.drift + Math.sin(time * 0.0012 + p.swayOffset) * 0.22;
        p.rot += p.rotSpeed;

        if (p.y > canvas.height + 12) {
          p.y = -12;
          p.x = Math.random() * canvas.width;
        }
        if (p.x > canvas.width + 12) p.x = -12;
        if (p.x < -12) p.x = canvas.width + 12;

        if (p.isPetal) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r, p.r * 0.62, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(244, 174, 192, ${p.alpha})`;
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.isGold
            ? `rgba(244, 206, 132, ${p.alpha})`
            : `rgba(255, 245, 247, ${p.alpha})`;
          ctx.fill();
        }
      });
    }
    requestAnimationFrame(tickParticles);
  }

  window.addEventListener("resize", () => {
    resizeCanvas();
    createParticles();
  });

  // Initialize
  hydrateContent();
  renderPolaroids();
  renderPeonyPetals();
  resizeCanvas();
  createParticles();
  tickParticles();
  tryAutoplayOnOpen();
})();
