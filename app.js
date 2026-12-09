(function () {
  var form = document.getElementById("go");
  var input = document.getElementById("code");
  var problem = document.getElementById("problem");
  var title = document.getElementById("title");
  var lead = document.getElementById("lead");
  var list = document.getElementById("phones");
  var KEY = "aircast.phones";
  var OLD_KEY = "aircast.lastCode";
  var KEEP = 3;

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (!saved.length) {
        var old = localStorage.getItem(OLD_KEY);
        if (old) saved = [{ code: old, name: "" }];
      }
      return saved.filter(function (p) { return p && LaunchCode.toAddress(p.code); });
    } catch (e) { return []; }
  }

  function remember(code, name) {
    var saved = load();
    var known = saved.filter(function (p) { return p.code === code; })[0];
    var kept = name || (known && known.name) || "";
    saved = saved.filter(function (p) { return p.code !== code && !(kept && p.name === kept); });
    saved.unshift({ code: code, name: kept });
    try {
      localStorage.setItem(KEY, JSON.stringify(saved.slice(0, KEEP)));
      localStorage.removeItem(OLD_KEY);
    } catch (e) {}
  }

  function show(message) {
    problem.classList.remove("going");
    problem.textContent = message;
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function fit() {
    input.style.width = (Math.max(7, input.value.length) * 1.06 + 1) + "ch";
  }

  function wrong() {
    input.value = "";
    fit();
    show("That code isn't right. Type it again.");
    input.classList.remove("shake");
    void input.offsetWidth;
    input.classList.add("shake");
    input.focus();
  }

  function go(code, name) {
    remember(code, name);
    document.body.classList.add("leaving");
    location.href = LaunchCode.toAddress(code) + "/tv?join=1";
  }

  function open(code) {
    var digits = LaunchCode.digitsOf(code);
    if (!LaunchCode.toAddress(digits)) {
      var need = digits ? LaunchCode.lengthFor(digits[0]) : 6;
      if (need && digits.length < need) {
        show("The code has " + need + " digits. Check it on your phone.");
        input.focus();
      } else {
        wrong();
      }
      return;
    }
    show("");
    problem.textContent = "Connecting…";
    problem.classList.add("going");
    go(digits, "");
  }

  var ICON = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>';
  var ARROW = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function card(phone) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "phone";
    button.innerHTML = '<span class="phone-icon">' + ICON + '</span>' +
      '<span class="phone-text"><span class="phone-name"></span><span class="phone-note">Tap to connect</span></span>' +
      '<span class="phone-arrow">' + ARROW + '</span>';
    button.querySelector(".phone-name").textContent = phone.name || "Your phone";
    button.addEventListener("click", function () {
      button.classList.add("going");
      button.querySelector(".phone-note").textContent = "Connecting…";
      go(phone.code, phone.name);
    });
    return button;
  }

  function listPhones() {
    var saved = load();
    if (!saved.length) return;
    saved.forEach(function (phone) { list.appendChild(card(phone)); });
    list.hidden = false;
    lead.textContent = saved.length === 1 ? "Pick your phone to connect." : "Pick a phone to connect.";
    var or = document.createElement("p");
    or.className = "or";
    or.textContent = "Or type a new code from AirCast";
    list.insertAdjacentElement("afterend", or);
    input.removeAttribute("autofocus");
    list.querySelector(".phone").focus();
  }

  input.addEventListener("input", function () {
    var digits = LaunchCode.digitsOf(input.value);
    var need = digits ? LaunchCode.lengthFor(digits[0]) : null;
    show("");
    if (digits && need === null) { wrong(); return; }
    if (need && digits.length > need) digits = digits.slice(0, need);
    input.value = LaunchCode.spaced(digits);
    fit();
    input.setSelectionRange(input.value.length, input.value.length);
    if (need && digits.length === need) open(digits);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    open(input.value);
  });

  window.addEventListener("pageshow", function (event) {
    if (!event.persisted) return;
    document.body.classList.remove("leaving", "arriving");
    show("");
    Array.prototype.forEach.call(list.querySelectorAll(".phone.going"), function (card) {
      card.classList.remove("going");
      card.querySelector(".phone-note").textContent = "Tap to connect";
    });
    if (!list.hidden) return;
    list.innerHTML = "";
    listPhones();
  });

  var query = new URLSearchParams(location.search);
  var given = LaunchCode.digitsOf(query.get("c") || location.hash.replace(/^#/, ""));
  var name = (query.get("n") || "").trim().slice(0, 48);
  if (given && LaunchCode.toAddress(given)) {
    document.body.classList.add("arriving");
    title.textContent = "Connecting to " + (name || "your phone") + "…";
    lead.textContent = "This screen will show up in AirCast.";
    go(given, name);
  } else {
    if (given) wrong();
    listPhones();
  }
})();
