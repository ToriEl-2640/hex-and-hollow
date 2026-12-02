#!/usr/bin/env bash
# Creates YOUR Android release signing key and (optionally) stores it as GitHub secrets.
# Run this on your own machine (needs JDK's keytool; the GitHub CLI `gh` is optional).
#   ./scripts/make-keystore.sh
# The key is written to ./signing/ (git-ignored). BACK IT UP: if you lose it you cannot
# publish updates signed with the same key. Never commit it or share the passwords.
set -euo pipefail

REPO="${REPO:-ToriEl-2640/hex-and-hollow}"
ALIAS="hexhollow"
DIR="signing"
mkdir -p "$DIR"
if [ -e "$DIR/hex-and-hollow-release.jks" ]; then
  echo "A key already exists at $DIR/hex-and-hollow-release.jks. Move it away first if you really want a new one." >&2
  exit 1
fi

PASS="$(LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 28)"
keytool -genkeypair -keystore "$DIR/hex-and-hollow-release.jks" -storetype PKCS12 -alias "$ALIAS" \
  -keyalg RSA -keysize 2048 -validity 10000 -storepass "$PASS" -keypass "$PASS" \
  -dname "CN=Hex and Hollow, O=Hex and Hollow"
umask 077
printf 'keystore: hex-and-hollow-release.jks\nalias: %s\nstore/key password: %s\n' "$ALIAS" "$PASS" > "$DIR/KEYSTORE-INFO.txt"
echo "Key created in $DIR/. Back up the whole folder somewhere safe."

if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
  base64 < "$DIR/hex-and-hollow-release.jks" | tr -d '\n' | gh secret set ANDROID_KEYSTORE_BASE64 --repo "$REPO"
  printf '%s' "$PASS" | gh secret set ANDROID_KEYSTORE_PASSWORD --repo "$REPO"
  printf '%s' "$PASS" | gh secret set ANDROID_KEY_PASSWORD --repo "$REPO"
  printf '%s' "$ALIAS" | gh secret set ANDROID_KEY_ALIAS --repo "$REPO"
  echo "Secrets set on $REPO. Now run: Actions > Build Android APK > Run workflow."
else
  echo
  echo "gh CLI not available. Add these four repository secrets by hand"
  echo "(GitHub repo > Settings > Secrets and variables > Actions > New repository secret):"
  echo "  ANDROID_KEYSTORE_BASE64   = $(base64 < "$DIR/hex-and-hollow-release.jks" | tr -d '\n' | head -c 40)... (full output of: base64 < $DIR/hex-and-hollow-release.jks)"
  echo "  ANDROID_KEYSTORE_PASSWORD = the password in $DIR/KEYSTORE-INFO.txt"
  echo "  ANDROID_KEY_PASSWORD      = the same password"
  echo "  ANDROID_KEY_ALIAS         = $ALIAS"
fi
