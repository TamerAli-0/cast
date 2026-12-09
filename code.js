(function (root) {
  var PORT = 8090;
  var DAMM = [
    [0, 3, 1, 7, 5, 9, 8, 6, 4, 2],
    [7, 0, 9, 2, 1, 5, 4, 8, 6, 3],
    [4, 2, 0, 6, 8, 7, 1, 3, 5, 9],
    [1, 7, 5, 0, 9, 8, 3, 4, 2, 6],
    [6, 1, 2, 3, 0, 4, 5, 9, 7, 8],
    [3, 6, 7, 4, 2, 0, 9, 5, 8, 1],
    [5, 8, 6, 9, 7, 2, 0, 1, 3, 4],
    [8, 9, 4, 5, 3, 6, 2, 0, 1, 7],
    [9, 4, 3, 8, 6, 1, 7, 2, 0, 5],
    [2, 5, 8, 1, 4, 3, 6, 7, 9, 0]
  ];

  function digitsOf(code) {
    return String(code || "").replace(/\D/g, "");
  }

  function check(digits) {
    var interim = 0;
    for (var i = 0; i < digits.length; i++) interim = DAMM[interim][Number(digits[i])];
    return interim;
  }

  function lengthFor(first) {
    if (first >= "0" && first <= "6") return 6;
    if (first === "8") return 9;
    if (first === "9") return 10;
    return null;
  }

  function toAddress(code) {
    var digits = digitsOf(code);
    if (!digits || lengthFor(digits[0]) !== digits.length || check(digits) !== 0) return null;
    var payload = digits.slice(0, -1);
    var host, ip;
    if (payload[0] === "8") {
      host = Number(payload.slice(1));
      if (host >= 1048576) return null;
      ip = "172." + (16 + Math.floor(host / 65536)) + "." + (Math.floor(host / 256) % 256) + "." + (host % 256);
    } else if (payload[0] === "9") {
      host = Number(payload.slice(1));
      if (host >= 16777216) return null;
      ip = "10." + Math.floor(host / 65536) + "." + (Math.floor(host / 256) % 256) + "." + (host % 256);
    } else {
      host = Number(payload);
      if (host >= 65536) return null;
      ip = "192.168." + Math.floor(host / 256) + "." + (host % 256);
    }
    return "http://" + ip + ":" + PORT;
  }

  function spaced(code) {
    var digits = digitsOf(code);
    var groups = digits.length === 10 ? [3, 3, 4] : [3, 3, 3];
    var parts = [];
    var at = 0;
    for (var i = 0; i < groups.length && at < digits.length; i++) {
      parts.push(digits.slice(at, at + groups[i]));
      at += groups[i];
    }
    return parts.join(" ");
  }

  root.LaunchCode = { toAddress: toAddress, spaced: spaced, lengthFor: lengthFor, digitsOf: digitsOf };
  if (typeof module !== "undefined") module.exports = root.LaunchCode;
})(typeof window !== "undefined" ? window : globalThis);
