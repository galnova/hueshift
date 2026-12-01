// Shared theme-music player — edit here to update every page that loads it.
// Adds a "Theme music" toggle (bottom-left; back-to-top is bottom-right) and a looping track.
// Off until the visitor presses play. Independent of page animations, so it also works
// with reduced motion or if an animation library fails to load.
(() => {
  // Track: "The Best Shot" by Bare Bones Mtl (YouTube Audio Library).
  // Path is relative to this script, so pages in subfolders work too.
  const TRACK = new URL("../_audio/best-shot.mp3", document.currentScript.src).href;
  const VOLUME = 0.45;

  const audio = document.createElement("audio");
  audio.src = TRACK;
  audio.loop = true;
  audio.preload = "none";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "hs-music";
  btn.setAttribute("aria-pressed", "false");
  btn.innerHTML = `
    <span class="hs-music-icon" aria-hidden="true">
      <svg class="hs-music-play" viewBox="0 0 16 16" width="12" height="12"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>
      <svg class="hs-music-pause" viewBox="0 0 16 16" width="12" height="12"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor"/></svg>
    </span>
    <span class="hs-music-label">Theme music</span>
    <span class="hs-music-bars" aria-hidden="true"><i></i><i></i><i></i></span>`;

  document.body.append(audio, btn);
  document.body.classList.add("has-music"); // CSS leaves room under the footer for the fixed button

  let fade = null;
  const fadeTo = (target, done) => {
    clearInterval(fade);
    fade = setInterval(() => {
      const v = audio.volume + (target > audio.volume ? 0.05 : -0.05);
      if (Math.abs(target - audio.volume) <= 0.05) {
        audio.volume = target;
        clearInterval(fade);
        if (done) done();
      } else {
        audio.volume = Math.min(1, Math.max(0, v));
      }
    }, 40);
  };

  // aria-pressed drives the play/pause icon and the equaliser in CSS.
  // `on` is what the visitor asked for; audio.paused lags behind it during the fades,
  // so every press toggles `on` and the fades just follow it.
  let on = false;
  let ownPlay = false; // the next "play" event comes from this button, not the browser's media controls
  const setState = (v) => {
    on = v;
    btn.setAttribute("aria-pressed", String(v));
  };

  btn.addEventListener("click", () => {
    setState(!on);
    if (on) {
      if (audio.paused) { ownPlay = true; audio.volume = 0; } // fresh start fades in; pressed mid fade-out resumes from the current volume
      audio.play().then(() => { if (on) fadeTo(VOLUME); }).catch(() => { if (on) setState(false); });
    } else {
      fadeTo(0, () => { if (!on) audio.pause(); });
    }
  });

  // Keep the button in step if the browser or OS media keys pause or play the track
  audio.addEventListener("pause", () => { if (on) { clearInterval(fade); setState(false); } });
  audio.addEventListener("play", () => {
    if (ownPlay) { ownPlay = false; return; }
    if (!on) { setState(true); fadeTo(VOLUME); }
  });

  // If the file can't be loaded, hide the control rather than show a dead button
  audio.addEventListener("error", () => (btn.hidden = true));
})();
