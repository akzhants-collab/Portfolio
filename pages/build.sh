#!/usr/bin/env bash
# Builds everything GitHub Pages serves into ./_site. Usage: pages/build.sh [repository name]
set -euo pipefail
cd "$(dirname "$0")/.."
repo="${1:-Portfolio}"

rm -rf _site
mkdir -p _site
cp pages/index.html _site/
cp -r pages/metrica _site/metrica

build() { # <project folder> <public path>
  (cd "$1" && npm ci --no-audit --no-fund && PAGES_BASE_PATH="/$repo/$2" npx next build)
  cp -r "$1/out" "_site/$2"
}
build car-rental velora
build travel-agency wayfare
