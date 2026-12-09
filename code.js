(function (root) {
  var FIRST_PORT = 8090;
  var SLOTS = 10;

  function toAddress(code) {
    var digits = String(code || "").replace(/\D/g, "");
    if (!digits) return null;
    var value = Number(digits);
    var slot = value % SLOTS;
    var host = Math.floor(value / SLOTS);
    var ip;
    if (digits.length === 6 && host < 65536) {
      ip = "192.168." + Math.floor(host / 256) + "." + (host % 256);
    } else if (digits.length === 8 && host < 1048576) {
      ip = "172." + (16 + Math.floor(host / 65536)) + "." + (Math.floor(host / 256) % 256) + "." + (host % 256);
    } else if (digits.length === 9 && host < 16777216) {
      ip = "10." + Math.floor(host / 65536) + "." + (Math.floor(host / 256) % 256) + "." + (host % 256);
    } else {
      return null;
    }
    return "http://" + ip + ":" + (FIRST_PORT + slot);
  }

  function spaced(code) {
    return String(code).replace(/\D/g, "").replace(/(\d{3})(?=\d)/g, "$1 ");
  }

  root.LaunchCode = { toAddress: toAddress, spaced: spaced };
  if (typeof module !== "undefined") module.exports = root.LaunchCode;
})(typeof window !== "undefined" ? window : globalThis);
