(function () {
  var form = document.getElementById("go");
  var input = document.getElementById("code");
  var problem = document.getElementById("problem");
  var again = document.getElementById("again");
  var button = document.getElementById("open");
  var KEY = "aircast.lastCode";

  function remembered() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function remember(code) {
    try { localStorage.setItem(KEY, code); } catch (e) {}
  }

  function show(message) {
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

  function open(code) {
    var digits = LaunchCode.digitsOf(code);
    var address = LaunchCode.toAddress(digits);
    if (!address) {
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
    remember(digits);
    button.textContent = "Connecting…";
    document.body.classList.add("leaving");
    location.href = address + "/tv";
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

  var last = remembered();
  if (last && LaunchCode.toAddress(last)) {
    again.hidden = false;
    again.textContent = "Open " + LaunchCode.spaced(last) + " again";
    again.addEventListener("click", function () { open(last); });
  }

  var given = new URLSearchParams(location.search).get("c") || location.hash.replace(/^#/, "");
  if (given) {
    input.value = LaunchCode.spaced(given);
    if (LaunchCode.toAddress(given)) open(given);
  }
})();
