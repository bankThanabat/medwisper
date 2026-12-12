const path = require("path");

// The build scripts and desktop app must use the same cache. Accept the home
// directory from the caller because Electron can supply a redirected profile.
function homeCachePath(home, ...parts) {
  return path.join(home, ".cache", "medwisper", ...parts);
}

module.exports = { homeCachePath };
