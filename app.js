(function () {
  var form = document.getElementById("go");
  var input = document.getElementById("code");
  var problem = document.getElementById("problem");
  var again = document.getElementById("again");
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

  function open(code) {
    var digits = String(code).replace(/\D/g, "");
    var address = LaunchCode.toAddress(digits);
    if (!address) {
      show(digits.length < 6
        ? "The code has 6 digits. Check it on your phone."
        : "That code doesn't look right. Check it on your phone.");
      input.focus();
      return;
    }
    show("");
    remember(digits);
    document.body.classList.add("leaving");
    location.href = address + "/tv";
  }

  input.addEventListener("input", function () {
    var caret = input.selectionStart === input.value.length;
    input.value = LaunchCode.spaced(input.value).slice(0, 11);
    if (caret) input.setSelectionRange(input.value.length, input.value.length);
    show("");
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
