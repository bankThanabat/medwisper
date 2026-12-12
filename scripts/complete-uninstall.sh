#!/usr/bin/env bash

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "This script will stop Medwisper, remove the installed app, and delete caches, databases, and preferences."
read -r -p "Continue with the full uninstall? [y/N]: " confirm
if [[ ! "$confirm" =~ ^[Yy]$ ]]; then
  echo "Aborted."
  exit 0
fi

remove_target() {
  local target="$1"
  if [[ -e "$target" ]]; then
    echo "Removing $target"
    rm -rf "$target" 2>/dev/null || sudo rm -rf "$target"
  fi
}

echo "Stopping Medwisper..."
pkill -x "Medwisper" 2>/dev/null || true

echo "Removing /Applications/Medwisper.app..."
remove_target "/Applications/Medwisper.app"

echo "Removing Medwisper settings, caches, logs, and saved state..."
for profile in Medwisper Medwisper-development Medwisper-staging; do
  remove_target "$HOME/Library/Application Support/$profile"
  remove_target "$HOME/Library/Logs/$profile"
done
remove_target "$HOME/.medwisper/cli-bridge.json"
remove_target "$HOME/Library/Caches/medwisper"
remove_target "$HOME/Library/Caches/medwisper-updater"
bundle_id="com.medwisper.app"
remove_target "$HOME/Library/Caches/$bundle_id"
remove_target "$HOME/Library/Caches/$bundle_id.ShipIt"
remove_target "$HOME/Library/HTTPStorages/$bundle_id"
remove_target "$HOME/Library/Preferences/$bundle_id.plist"
remove_target "$HOME/Library/Saved Application State/$bundle_id.savedState"

shopt -s nullglob
for crash in "$HOME/Library/Application Support/CrashReporter"/Medwisper_*; do
  remove_target "$crash"
done
shopt -u nullglob

read -r -p "Remove Medwisper models and the local search index (~/.cache/medwisper)? [y/N]: " wipe_models
if [[ "$wipe_models" =~ ^[Yy]$ ]]; then
  remove_target "$HOME/.cache/medwisper"
fi

ENV_FILE="$PROJECT_ROOT/.env"
if [[ -f "$ENV_FILE" ]]; then
  read -r -p "Remove the local environment file at $ENV_FILE? [y/N]: " wipe_env
  if [[ "$wipe_env" =~ ^[Yy]$ ]]; then
    echo "Removing $ENV_FILE"
    rm -f "$ENV_FILE"
  fi
fi

cat <<'EOF'
macOS keeps microphone, screen recording, and accessibility approvals even after files are removed.
Reset them if you want a truly fresh start:
  tccutil reset Microphone com.medwisper.app
  tccutil reset Accessibility com.medwisper.app
  tccutil reset ScreenCapture com.medwisper.app

Full uninstall complete. Reboot if you removed permissions, then reinstall or run npm scripts on a clean tree.
EOF
