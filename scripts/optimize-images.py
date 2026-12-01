from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / "public" / "projects"
MAX_SIDE = 1600
JPEG_Q = 82
PNG_CONVERT_OVER = 250_000


def compress(path: Path) -> None:
    suffix = path.suffix.lower()
    if suffix not in {".png", ".jpg", ".jpeg", ".webp"}:
        return
    try:
        img = Image.open(path)
    except Exception as exc:
        print(f"skip {path.name}: {exc}")
        return
    img = img.convert("RGB") if img.mode in {"P", "RGBA", "LA"} and suffix != ".png" else img
    w, h = img.size
    if max(w, h) > MAX_SIDE:
        ratio = MAX_SIDE / max(w, h)
        img = img.resize((int(w * ratio), int(h * ratio)), Image.Resampling.LANCZOS)
    if suffix == ".png" and path.stat().st_size > PNG_CONVERT_OVER:
        out = path.with_suffix(".jpg")
        rgb = Image.new("RGB", img.size, (12, 12, 14))
        if img.mode in {"RGBA", "LA"}:
            rgb.paste(img, mask=img.split()[-1])
        else:
            rgb.paste(img.convert("RGB"))
        rgb.save(out, "JPEG", quality=JPEG_Q, optimize=True)
        path.unlink()
        print(f"converted {path.name} -> {out.name} ({out.stat().st_size})")
        return
    if suffix in {".jpg", ".jpeg"}:
        img.convert("RGB").save(path, "JPEG", quality=JPEG_Q, optimize=True)
        print(f"jpeg {path.name} ({path.stat().st_size})")
    elif suffix == ".png":
        img.save(path, "PNG", optimize=True)
        print(f"png {path.name} ({path.stat().st_size})")


def main() -> None:
    for path in ROOT.rglob("*"):
        if path.is_file():
            compress(path)


if __name__ == "__main__":
    main()
