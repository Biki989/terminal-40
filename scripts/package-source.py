"""Package the project source for delivery.

Includes everything needed to run the site (source, public media, lockfile,
README). Excludes credentials, build output, dependencies, tooling folders and
the raw generated assets.

Usage: python3 scripts/package-source.py
"""
import os
import time
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "download" / "terminal-40-source.zip"

EXCLUDE_DIRS = {"node_modules", ".next", ".git", "skills", "upload", "download", "terminal-40-assets", ".cache"}
EXCLUDE_FILES = {".env", "tsconfig.tsbuildinfo"}
MEDIA_EXT = {".avif", ".webp", ".jpg", ".jpeg", ".png", ".mp4", ".webm", ".woff2"}


def main() -> None:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    count = 0
    total = 0
    with zipfile.ZipFile(OUT, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=1) as archive:
        for dirpath, dirnames, filenames in os.walk(ROOT):
            dirnames[:] = sorted(d for d in dirnames if d not in EXCLUDE_DIRS)
            for name in sorted(filenames):
                path = Path(dirpath) / name
                if name in EXCLUDE_FILES or (name.startswith(".env") and name != ".env.example"):
                    continue
                arcname = path.relative_to(ROOT).as_posix()
                compressed = zipfile.ZIP_STORED if path.suffix.lower() in MEDIA_EXT else zipfile.ZIP_DEFLATED
                archive.write(path, arcname, compress_type=compressed)
                count += 1
                total += path.stat().st_size
    print(f"{OUT} — {count} files, {total / 1e6:.1f} MB raw, {OUT.stat().st_size / 1e6:.1f} MB zipped")


if __name__ == "__main__":
    main()
