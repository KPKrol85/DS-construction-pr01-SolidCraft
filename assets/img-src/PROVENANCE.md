# Image provenance

Repository record for the graphical assets in the SolidCraft portfolio site.
The production build copies the public variants from `assets/img/`. Source
masters and this record stay in `assets/img-src/`. Distributed fonts and
Font Awesome icons retain the licenses in the
[third-party notices](../../THIRD-PARTY-NOTICES.md).

## Owner-confirmed artwork

On 2026-12-17, the project owner confirmed that the project-specific graphical
artwork was generated in ChatGPT (OpenAI) as part of the design improvement
work for the SolidCraft portfolio demonstration. This confirmation covers the
illustrations, Open Graph artwork, SolidCraft and sample partner logos, favicons,
and PWA shortcut artwork.

| Source group | Files | Use |
| --- | ---: | --- |
| `assets/img-src/hero/` | 1 | Home page hero |
| `assets/img-src/services/` | 6 | Home page service cards |
| `assets/img-src/gallery/` | 36 | Six service galleries |
| `assets/img-src/og/` | 2 | Open Graph artwork |
| `assets/img/logo/` | 2 | SolidCraft logo, light and dark variants |
| `assets/img/partners-logos/` | 12 | Six sample logos, each with a light and dark variant |
| `assets/img/favicon/` | 9 | Site and application icons |
| `assets/img/shortcuts/` | 3 | PWA shortcut icons |

Commit `4dcae70` records the earlier confirmation for demonstrational imagery,
and `33b5bb1` records the Open Graph refresh. Git already records the manually
maintained graphics in `66400ac` (2026-08-18), before the November design review.
These commits establish repository history. Exact generation dates, model
versions, prompts, and post-processing details remain unrecorded.

## Application screenshots

The owner separately confirmed that `assets/img-src/screenshots/` contains
actual captures of the SolidCraft home page. Commit `3fc8f16` records the
current desktop and mobile captures and regeneration of the PWA manifest
assets. The rights and attributions for artwork, icons, and fonts visible in
the captures apply to the underlying assets.

## Canva export metadata

The 1024 × 1024 application icon and the three shortcut PNGs contain a Canva
`CreatorTool` entry. This describes the export step recorded in the files. The
owner's confirmation identifies ChatGPT as the source of the artwork. Commit
`aa59c8b` removed export identifiers and preserved the title, author, and
creator-tool fields. The metadata does not identify any Canva template or
stock asset.

## Usage rights

Reviewed on 2026-12-17. The [OpenAI Europe Terms of Use](https://openai.com/policies/eu-terms-of-use/)
and [OpenAI Services Agreement, section 4.1](https://openai.com/policies/services-agreement/#4-customer-content)
provide the same basis for use of output under individual and business terms.
As between OpenAI and the user or customer, OpenAI assigns any rights it has
in the output to the user or customer, to the extent permitted by law. The
[previous European terms](https://openai.com/policies/eu-terms-of-use/revisions/2025-04-29/)
contain the same provision.

For the owner-confirmed artwork, these terms support use in the SolidCraft
portfolio demonstration. Any third-party inputs, outputs, or trademarks remain
subject to their own rights. The review establishes the basis for using the
output in the portfolio and makes no claim to exclusive copyright ownership.

The [P-02 improvement record](../../docs/archive/improvements/IMPROVEMENTS-DESIGN-2026-11-15.md)
records the closure of the provenance review.
