# Image provenance

Repository record for the graphical assets in the SolidCraft portfolio site.
The build excludes `assets/img-src/` from publication and copies the public
variants from `assets/img/`. See the [third-party notices](../../THIRD-PARTY-NOTICES.md)
for distributed font and icon licenses.

This record continues **P-02 — Image provenance** from the
[archived design improvements](../../docs/archive/improvements/IMPROVEMENTS-DESIGN-2026-11-15.md).
Rights confirmation remains open.

## Owner-confirmed provenance

- **Origin:** AI-generated demonstrational imagery, as confirmed by the project owner.
- **Tool:** ChatGPT (OpenAI).
- **Intended use:** Illustrative imagery for the SolidCraft portfolio demonstration.

## AI-generated sources

| Group       | Source files                          | Count | Use                                      |
| ----------- | ------------------------------------- | ----: | ---------------------------------------- |
| `hero/`     | `hero.jpg`                            |     1 | Home page hero                           |
| `services/` | `<service>.jpg`                       |     6 | Home page service cards                  |
| `gallery/`  | `<category>/<prefix>-01…06.jpg` (×6)  |    36 | Service page galleries under `services/` |
| `og/`       | `og-1200x630.png`, `og-1200x1200.png` |     2 | Open Graph artwork                       |

The owner-confirmed origin was recorded in commit `4dcae70`. Commit `33b5bb1`
records the refresh of the current Open Graph masters with SolidCraft and
KP_Code Digital Studio branding. Model version, generation dates, prompts,
and post-processing were not recorded.

## Application screenshots

`screenshots/` contains two captures of the SolidCraft home page
(`desktop-1280x720.png` and `mobile-720x1280.png`) for the PWA manifest. The
owner confirmed the origin and commit `3fc8f16` records the latest capture and
regeneration. Rights in the assets visible in the captures still apply.

## Manually maintained graphics

These groups are maintained directly under `assets/img/`.

| Group | Verified evidence | Usage-rights evidence |
| --- | --- | --- |
| `logo/` | Two SolidCraft logo SVGs for light and dark themes. | The repository does not identify their authoring source or permissions for any incorporated elements. |
| `partners-logos/` | Twelve SVG variants for six sample logos. The home page labels the section as demonstrational. | The repository does not identify the creators, original files, or licenses. |
| `favicon/` | Nine favicon and application icon files. The 1024 × 1024 PNG records Canva as its creator tool. | Permissions for template or library elements, if used, are undocumented. |
| `shortcuts/` | Three 64 × 64 PNG icons referenced by the manifest. Each records Canva as its creator tool. | Permissions for template or library elements, if used, are undocumented. |

Commit `aa59c8b` removed export identifiers from the four Canva PNGs and
preserved the author, title, and creator-tool metadata.

## Owner confirmation pending

- Confirm the basis for using the AI artwork as published, including any
  third-party inputs or elements in the Open Graph compositions. The tool and
  intended use are recorded. The source inputs and applicable terms were not
  recorded.
- Confirm the origin and publication rights of the manually maintained graphics,
  including any Canva templates or library elements. Record supplier evidence
  and any required attribution for third-party elements.
