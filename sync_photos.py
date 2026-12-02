#!/usr/bin/env python3
"""Scan assets/photos/, assets/groom/, and assets/bride/ into photos-manifest.js."""

from __future__ import annotations

import json
import re
import urllib.parse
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
        encoded_name = urllib.parse.quote(file_path.name)
        entries.append(
            {
                "src": f"{rel_prefix}/{encoded_name}",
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
    wedding_2025_entries = collect_folder(
        root / "assets" / "wedding-2025",
        "./assets/wedding-2025",
        "रजत व स्वाति • 17 मई 2025",
        "17 मई 2025 — रजत और स्वाति के शुभ विवाह की एक प्यारी याद।",
    )
    wedding_card_entries = collect_folder(
        root / "assets" / "wedding-card",
        "./assets/wedding-card",
        "मूल निमंत्रण पत्र (1991)",
        "2 दिसम्बर 1991 — रवि भूषण जी एवं सुमन जी का मूल विवाह निमंत्रण पत्र।",
    )

    banner = (
        "/* ==========================================================================\n"
        "   शाही दास्तान — स्वतः तैयार फोटो सूची (Auto-generated Photo Manifest)\n"
        f"   कोलाज: {len(collage_entries)} | दूल्हा: {len(groom_entries)} | दुल्हन: {len(bride_entries)} | 17 मई 2025: {len(wedding_2025_entries)} | निमंत्रण कार्ड: {len(wedding_card_entries)}\n"
        "   तस्वीरें ./assets/ के फोल्डरों में डालकर sync-photos.command चलाएँ।\n"
        "   ========================================================================== */\n\n"
    )
    payload = (
        f"{banner}"
        f"window.SHAHI_PHOTOS = {json.dumps(collage_entries, ensure_ascii=False, indent=2)};\n"
        f"window.SHAHI_GROOM_PHOTOS = {json.dumps(groom_entries, ensure_ascii=False, indent=2)};\n"
        f"window.SHAHI_BRIDE_PHOTOS = {json.dumps(bride_entries, ensure_ascii=False, indent=2)};\n"
        f"window.SHAHI_WEDDING_2025_PHOTOS = {json.dumps(wedding_2025_entries, ensure_ascii=False, indent=2)};\n"
        f"window.SHAHI_WEDDING_CARD_PHOTOS = {json.dumps(wedding_card_entries, ensure_ascii=False, indent=2)};\n"
    )
    manifest_path.write_text(payload, encoding="utf-8")
    print(
        f"Synced collage={len(collage_entries)}, groom={len(groom_entries)}, bride={len(bride_entries)}, wedding2025={len(wedding_2025_entries)}, weddingCard={len(wedding_card_entries)} into {manifest_path.name}"
    )


if __name__ == "__main__":
    main()
