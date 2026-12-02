#!/usr/bin/env python3
"""Scan assets/photos/, assets/groom/, and assets/bride/ into photos-manifest.js."""

from __future__ import annotations

import json
import re
from pathlib import Path

SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}


def natural_key(path: Path) -> list[object]:
    parts = re.split(r"(\d+)", path.name.lower())
    return [int(p) if p.isdigit() else p for p in parts]


def collect_folder(folder: Path, rel_prefix: str, title_prefix: str, default_caption: str) -> list[dict[str, str]]:
    folder.mkdir(parents=True, exist_ok=True)
    files = sorted(
        (
            p
            for p in folder.iterdir()
            if p.is_file()
            and not p.name.startswith(".")
            and p.suffix.lower() in SUPPORTED_EXTENSIONS
        ),
        key=natural_key,
    )
    entries = []
    for idx, file_path in enumerate(files, start=1):
        entries.append(
            {
                "src": f"{rel_prefix}/{file_path.name}",
                "title": f"{title_prefix} #{idx}",
                "caption": default_caption,
            }
        )
    return entries


def main() -> None:
    root = Path(__file__).resolve().parent
    manifest_path = root / "photos-manifest.js"

    collage_entries = collect_folder(
        root / "assets" / "photos",
        "./assets/photos",
        "यादगार पल",
        "रवि जी और सुमन जी के 35 वर्षों के सफ़र की एक अनमोल झलक।",
    )
    groom_entries = collect_folder(
        root / "assets" / "groom",
        "./assets/groom",
        "रवि भूषण जी",
        "मुख्य द्वार • बायाँ स्लाइडशो",
    )
    bride_entries = collect_folder(
        root / "assets" / "bride",
        "./assets/bride",
        "सुमन जी",
        "मुख्य द्वार • दायाँ स्लाइडशो",
    )

    banner = (
        "/* ==========================================================================\n"
        "   शाही दास्तान — स्वतः तैयार फोटो सूची (Auto-generated Photo Manifest)\n"
        f"   कोलाज: {len(collage_entries)} | दूल्हा (बाएँ): {len(groom_entries)} | दुल्हन (दाएँ): {len(bride_entries)}\n"
        "   तस्वीरें ./assets/photos/, ./assets/groom/, ./assets/bride/ में डालकर\n"
        "   sync-photos.command चलाएँ।\n"
        "   ========================================================================== */\n\n"
    )
    payload = (
        f"{banner}"
        f"window.SHAHI_PHOTOS = {json.dumps(collage_entries, ensure_ascii=False, indent=2)};\n"
        f"window.SHAHI_GROOM_PHOTOS = {json.dumps(groom_entries, ensure_ascii=False, indent=2)};\n"
        f"window.SHAHI_BRIDE_PHOTOS = {json.dumps(bride_entries, ensure_ascii=False, indent=2)};\n"
    )
    manifest_path.write_text(payload, encoding="utf-8")
    print(
        f"Synced collage={len(collage_entries)}, groom={len(groom_entries)}, bride={len(bride_entries)} into {manifest_path.name}"
    )


if __name__ == "__main__":
    main()
