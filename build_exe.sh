#!/bin/sh
# Builds the Windows launcher GalaxyUART.exe (needs Python 3 and Go 1.22+)
set -e
python3 build.py
python3 launcher/ressources.py
cp index.html launcher/GalaxyUART.html
cd launcher && GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags="-s -w -H windowsgui" -o ../GalaxyUART.exe . && rm GalaxyUART.html
echo "GalaxyUART.exe ready"
