#!/bin/sh
# Builds the Windows launcher GalaxyUART.exe (needs Go 1.22+)
set -e
python3 build.py
cp index.html launcher/GalaxyUART.html
cd launcher && GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -ldflags="-s -w -H windowsgui" -o ../GalaxyUART.exe . && rm GalaxyUART.html
echo "GalaxyUART.exe ready"
