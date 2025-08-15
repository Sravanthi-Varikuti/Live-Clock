(function () {
  const timeEl = document.getElementById("time");
  const dateEl = document.getElementById("date");
  const tzEl = document.getElementById("tz");
  const toggle = document.getElementById("formatToggle");
  const syncBtn = document.getElementById("syncBtn");

  // Persist 12/24-hour preference
  const PREF_KEY = "live-clock-24h";
  const savedPref = localStorage.getItem(PREF_KEY);
  if (savedPref !== null) toggle.checked = savedPref === "true";

  // Show the user’s IANA timezone (e.g., "Asia/Kolkata")
  try {
    tzEl.textContent = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    tzEl.textContent = "Local Time";
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function render(now = new Date()) {
    const use24 = toggle.checked;

    let hours = now.getHours();
    let suffix = "";
    if (!use24) {
      suffix = hours >= 12 ? " PM" : " AM";
      hours = hours % 12 || 12; // 0 -> 12
    }

    const minutes = pad2(now.getMinutes());
    const seconds = pad2(now.getSeconds());

    timeEl.textContent = `${pad2(hours)}:${minutes}:${seconds}${suffix}`;

    // Readable date, localized
    const dateFmt = new Intl.DateTimeFormat(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
    dateEl.textContent = dateFmt.format(now);
  }

  // Accurate ticking: align to the next whole second to avoid drift
  function tick() {
    const now = new Date();
    render(now);
    const delay = 1000 - now.getMilliseconds();
    timeout = setTimeout(tick, delay);
  }

  let timeout = null;
  tick(); // start immediately

  // Events
  toggle.addEventListener("change", () => {
    localStorage.setItem(PREF_KEY, String(toggle.checked));
    render(); // update format instantly
  });

  syncBtn.addEventListener("click", () => {
    if (timeout) clearTimeout(timeout);
    tick(); // re-align with system clock
  });

  // Optional: update if the system time/zone changes
  window.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      if (timeout) clearTimeout(timeout);
      tick();
    }
  });
})();
