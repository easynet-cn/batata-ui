# User manual sources

This directory holds the **source of truth** for the Batata user manuals. The
single-file manuals at `docs/USER_MANUAL_EN.md` / `docs/USER_MANUAL_ZH.md` and
their PDF editions are **generated** from these chapters — never edit those
generated files by hand.

## Layout

```
docs/manual/
  en-US/                  English chapters
    index.md              cover, version and table of contents
    core/                 Batata / Nacos features (chapters 1–11, 14–20)
    consul/               Consul compatibility (chapter 12)
    apollo/               Apollo compatibility (chapter 13)
  zh-CN/                  Simplified Chinese chapters (same structure)
```

Each chapter is one file named `NN-slug.md`, where `NN` is the chapter number
from the original manual (kept stable so cross-references such as "Section 3.6"
remain valid). Provider groups are directories, so `12-consul-compatibility.md`
and `13-apollo-compatibility.md` can be maintained independently from the core
Batata chapters.

The three providers are first-class top-level parts:

| Part                  | Directory | Chapters    |
| --------------------- | --------- | ----------- |
| Batata / Nacos (core) | `core/`   | 1–11, 14–20 |
| Consul compatibility  | `consul/` | 12          |
| Apollo compatibility  | `apollo/` | 13          |

Both languages must keep identical chapter filenames and numbering. Each
chapter file carries its own H2 heading (`## N. Title`) and H3 subsections,
so a chapter also renders correctly on its own.

## Images

Chapter files reference screenshots as `../../../assets/foo.png` (relative to
`docs/manual/<lang>/<group>/`), so images resolve when a chapter is viewed on
its own. During the merge these are rewritten to `assets/foo.png`, relative to
the generated single-file manual in `docs/`. Every screenshot has an English
(`foo.png`) and a Chinese (`foo-zh.png`) variant; see `docs/assets/README.md`.

## Regeneration

Run from the repository root:

```bash
node scripts/capture-all.mjs                        # (re)capture screenshots
python3 scripts/insert-manual-images.py             # insert them into chapters
node scripts/merge-manual.mjs                       # chapters -> single-file md
python3 scripts/build_manual_pdf.py                 # single-file md -> PDFs
```

`capture-all.mjs` records every entry's result in
`docs/assets/capture-manifest.json` and supports `--provider`, `--lang` and
`--name` filters. `insert-manual-images.py` is idempotent: images already
referenced by a chapter are skipped, so it is safe to re-run after a refresh.

The PDF step needs the Python dependencies in `scripts/requirements-docs.txt`
(install them yourself first). The merge script rewrites cross-chapter links in
`index.md` into same-file anchors and normalizes image paths; the PDF builder
uses a Unicode-aware slugifier so the table of contents resolves in both
languages, and a filesystem `base_url` so relative images are embedded.

After regeneration, check that:

- both manuals list 20 chapters with identical numbering;
- every TOC anchor resolves (0 broken links);
- every image exists (0 missing) and both PDFs contain the expected number of
  embedded images;
- the Chinese PDF renders correctly in macOS Preview / PDFKit (not just Chrome).
