#!/bin/bash
set -e

export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

export CAPACITOR_ANDROID_STUDIO_PATH="/snap/android-studio/209/bin/studio.sh"

echo "🚀 Node"
nvm use 22
node -v

echo "☕ Java"
java -version

ionic build
npx cap sync android
ionic cap open android
#ionic cap run android -l --external

echo "✅ Done"
