#!/bin/zsh
cd "$(dirname "$0")" || exit 1
python3 ./sync_photos.py
echo ""
echo "Done! Refresh your browser to see your photos."
read -k 1 "?Press any key to close..."
