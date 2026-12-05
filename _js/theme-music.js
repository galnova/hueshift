// Shared theme-music player — edit here to update every page that loads it.
// A "Theme music" toggle (bottom-left; back-to-top is bottom-right) that plays the official
// YouTube video in a small player card. YouTube handles the music licensing.
//
// YouTube's terms don't allow a hidden player, so the card stays visible while the song plays.
// Pausing closes it. Nothing loads from YouTube until the visitor presses play.
(() => {
  // To change the song, swap the video ID and title (use the band's official upload).
  const VIDEO_ID = "du4kNAyjVCg";
  const VIDEO_TITLE = "CHVRCHES – Good Girls (Official Video)";
  const VOLUME = 45; // 0–100

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "hs-music";
  btn.setAttribute("aria-pressed", "false");
  btn.setAttribute("aria-controls", "hs-music-card");
  btn.innerHTML = `
    <span class="hs-music-icon" aria-hidden="true">
      <svg class="hs-music-play" viewBox="0 0 16 16" width="12" height="12"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>
      <svg class="hs-music-pause" viewBox="0 0 16 16" width="12" height="12"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor"/></svg>
    </span>
    <span class="hs-music-label">Theme music</span>
    <span class="hs-music-bars" aria-hidden="true"><i></i><i></i><i></i></span>`;

  const card = document.createElement("div");
  card.className = "hs-music-card";
  card.id = "hs-music-card";
  card.hidden = true;
  card.setAttribute("role", "region");
  card.setAttribute("aria-label", "Theme music player");
  card.innerHTML = `
    <div class="hs-music-card-head">
      <span class="hs-music-card-title">${VIDEO_TITLE}</span>
      <button type="button" class="hs-music-close" aria-label="Stop and close the music player">×</button>
    </div>
    <div class="hs-music-frame"><div id="hs-music-yt"></div></div>
    <p class="hs-music-fallback" hidden>
      This video can't play here.
      <a href="https://www.youtube.com/watch?v=${VIDEO_ID}" target="_blank" rel="noopener noreferrer">Watch on YouTube</a>
    </p>`;

  document.body.append(card, btn);
  document.body.classList.add("has-music"); // CSS leaves room under the footer for the fixed button

  let player = null; // YT.Player once the API has loaded
  let ready = false;
  let wantPlay = false; // what the visitor asked for; the player catches up once it's ready

  const setState = (on) => {
    wantPlay = on;
    btn.setAttribute("aria-pressed", String(on));
    card.hidden = !on;
  };

  const showFallback = () => {
    card.querySelector(".hs-music-frame").hidden = true;
    card.querySelector(".hs-music-fallback").hidden = false;
    btn.setAttribute("aria-pressed", "false"); // nothing is playing; the card stays open with the link
    card.hidden = false;
  };

  const loadPlayer = () => {
    if (player) return;
    const make = () => {
      player = new window.YT.Player("hs-music-yt", {
        host: "https://www.youtube-nocookie.com", // privacy-enhanced mode
        videoId: VIDEO_ID,
        width: "100%",
        height: "100%",
        playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onReady: (e) => {
            ready = true;
            e.target.getIframe().title = VIDEO_TITLE;
            e.target.setVolume(VOLUME);
            if (wantPlay) e.target.playVideo();
          },
          onStateChange: (e) => {
            const S = window.YT.PlayerState;
            if (e.data === S.ENDED) { e.target.seekTo(0); e.target.playVideo(); } // loop
            // keep the button in step with the player's own controls and media keys
            else if (e.data === S.PLAYING && !wantPlay) setState(true);
            else if (e.data === S.PAUSED && wantPlay) btn.setAttribute("aria-pressed", "false");
          },
          // e.g. 101/150 embedding blocked by the owner, 153 missing referrer. The code is kept on the card for debugging.
          onError: (e) => { card.dataset.ytError = e.data; showFallback(); },
        },
      });
    };
    if (window.YT && window.YT.Player) return make();
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { if (prev) prev(); make(); };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = showFallback;
    document.head.append(s);
  };

  const stop = () => {
    setState(false);
    if (ready) player.pauseVideo();
  };

  btn.addEventListener("click", () => {
    if (btn.getAttribute("aria-pressed") === "true") return stop();
    setState(true);
    if (ready) player.playVideo();
    else loadPlayer();
  });

  card.querySelector(".hs-music-close").addEventListener("click", () => {
    stop();
    btn.focus(); // the close button is about to disappear
  });
})();
