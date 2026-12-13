# Icon — DSH Codex Style

A flat, geometric mark for the *DSH Codex Style* theme plugin: a charcoal app tile holding two
white prompt chevrons (`>` — "advance the prompt") and a single blue cursor dot. No text, no
gradients, no shadows; three shapes total, so it stays crisp from 512 px down to 32 px.

## Design rationale

| Element | Role |
| --- | --- |
| Charcoal rounded tile, 448/512 (87.5%) of the canvas with 32 u of transparent margin | Reads as an app tile on both light and dark backgrounds; the margin keeps it from looking cropped in square avatar slots. |
| Two mitred white chevrons, 44 u perpendicular stroke, 100 u arms at 45° | A prompt caret repeated once: the coding-prompt cue of a terminal `>` without borrowing any vendor glyph. Mitred joins and vertical end caps keep the silhouette sharp. |
| Blue accent dot, r = 36 u, on the optical centre line | Plays the part of the blinking caret that follows a prompt, and supplies the only colour accent. |

Rhythm is one constant: a 32 u gap between the chevrons and a 32 u gap between the trailing
chevron and the dot. Ink box 88–424 × 156–356 leaves equal 56 u side margins and 124 u top/bottom
margins, so the mark sits optically centred rather than mathematically squeezed.

## Palette

| Token | Hex | Use |
| --- | --- | --- |
| Charcoal | `#1a1c1f` | App tile |
| White | `#ffffff` | Prompt chevrons |
| Accent blue | `#339cff` | Cursor dot |

Everything outside the tile is transparent (`alpha = 0`).

## Files

| File | Size | Purpose |
| --- | --- | --- |
| `icon.svg` | 512 × 512 viewBox, hand-authored | Vector source; self-contained, no fonts, no raster, no external references |
| `icon-512.png` | 512 × 512 RGBA | README / GitHub social card |
| `icon-180.png` | 180 × 180 RGBA | DSH Market plugin icon |
| `icon-32.png` | 32 × 32 RGBA | Small-size legibility proof |
| `build-icons.py` | — | Rasterizer; the single source of truth for the geometry above |

## Rasterizing

```bash
python assets/build-icons.py
```

It draws the tile, both chevron polygons and the dot with Pillow at 8× supersampling
(4096 × 4096), then downscales to each size with `LANCZOS`. Generated with the DSH bundled
Python 3 and Pillow 12.3.0:

```text
C:\Users\User\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe assets\build-icons.py
```

`icon.svg` carries the same coordinates as `build-icons.py` (`88,156 188,256 …`); if the mark is
ever retuned, update both so the vector and the rasters stay identical.

## Legibility

On the 32 × 32 raster the apex row still resolves into three separate ink runs — a ~4 px white
band, a 3 px charcoal gap, a ~4 px white band, a 2 px charcoal gap, then a ~4 px blue dot. No
element drops below ~3 px and there are no hairlines, counters or negative-space details to
lose, so the mark degrades cleanly rather than turning into a smudge.

## Licence

Original work by the DSH Codex Style project, MIT. The mark is an independent geometric
construction — it does not reproduce the OpenAI, Codex, Anthropic/Claude or any other
third-party logo, and contains no third-party artwork, fonts or trademarks.
