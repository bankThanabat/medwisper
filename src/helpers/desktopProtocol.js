const PRODUCTION_PROTOCOL = "medwisper";

// Register the same scheme that the callback page uses to reopen the app.
function getDesktopProtocol(env = process.env) {
  const override = (env.VITE_OPENWHISPR_PROTOCOL || env.OPENWHISPR_PROTOCOL || "")
    .trim()
    .toLowerCase();
  if (/^[a-z][a-z0-9+.-]*$/.test(override)) return override;

  switch (env.OPENWHISPR_CHANNEL) {
    case "development":
      return "medwisper-dev";
    case "staging":
      return "medwisper-staging";
    default:
      return PRODUCTION_PROTOCOL;
  }
}

module.exports = { getDesktopProtocol, PRODUCTION_PROTOCOL };
