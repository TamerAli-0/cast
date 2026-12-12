(function (root) {
  var FIRST_PORT = 8090;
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
    if (first >= "0" && first <= "6") return 7;
    if (first === "8") return 10;
    if (first === "9") return 11;
    return null;
  }

  function hostToIp(host) {
    var n;
    if (host[0] === "8") {
      n = Number(host.slice(1));
      if (n >= 1048576) return null;
      return "172." + (16 + Math.floor(n / 65536)) + "." + (Math.floor(n / 256) % 256) + "." + (n % 256);
    }
    if (host[0] === "9") {
      n = Number(host.slice(1));
      if (n >= 16777216) return null;
      return "10." + Math.floor(n / 65536) + "." + (Math.floor(n / 256) % 256) + "." + (n % 256);
    }
    n = Number(host);
    if (n >= 65536) return null;
    return "192.168." + Math.floor(n / 256) + "." + (n % 256);
  }

  function toAddress(code) {
    var digits = digitsOf(code);
    if (!digits || lengthFor(digits[0]) !== digits.length || check(digits) !== 0) return null;
    var payload = digits.slice(0, -1);
    var ip = hostToIp(payload.slice(0, -1));
    if (!ip) return null;
    return "http://" + ip + ":" + (FIRST_PORT + Number(payload[payload.length - 1]));
  }

  function fromAddress(address) {
    var m = /^https?:\/\/(\d+)\.(\d+)\.(\d+)\.(\d+):(\d+)/.exec(String(address || ""));
    if (!m) return null;
    var ip = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
    var port = Number(m[5]);
    if (ip.some(function (x) { return x > 255; }) || port < FIRST_PORT || port > FIRST_PORT + 9) return null;
    var host;
    if (ip[0] === 192 && ip[1] === 168) host = String(ip[2] * 256 + ip[3]).padStart(5, "0");
    else if (ip[0] === 172 && ip[1] >= 16 && ip[1] <= 31) host = "8" + String(((ip[1] - 16) * 256 + ip[2]) * 256 + ip[3]).padStart(7, "0");
    else if (ip[0] === 10) host = "9" + String((ip[1] * 256 + ip[2]) * 256 + ip[3]).padStart(8, "0");
    else return null;
    var payload = host + String(port - FIRST_PORT);
    return payload + check(payload);
  }

  function fromOldCode(code) {
    var digits = digitsOf(code);
    var need = digits && ({ "8": 9, "9": 10 }[digits[0]] || (digits[0] <= "6" ? 6 : 0));
    if (!need || digits.length !== need || check(digits) !== 0) return null;
    var ip = hostToIp(digits.slice(0, -1));
    return ip ? fromAddress("http://" + ip + ":" + FIRST_PORT) : null;
  }

  function spaced(code) {
    var digits = digitsOf(code);
    var need = digits ? lengthFor(digits[0]) : 7;
    var groups = need === 7 ? [3, 4] : need === 10 ? [3, 3, 4] : [3, 4, 4];
    var parts = [];
    var at = 0;
    for (var i = 0; i < groups.length && at < digits.length; i++) {
      parts.push(digits.slice(at, at + groups[i]));
      at += groups[i];
    }
    if (at < digits.length) parts.push(digits.slice(at));
    return parts.join(" ");
  }

  root.LaunchCode = {
    toAddress: toAddress,
    fromAddress: fromAddress,
    fromOldCode: fromOldCode,
    spaced: spaced,
    lengthFor: lengthFor,
    digitsOf: digitsOf
  };
  if (typeof module !== "undefined") module.exports = root.LaunchCode;
})(typeof window !== "undefined" ? window : globalThis);
