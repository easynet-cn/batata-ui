# User manual screenshots

This directory holds the screenshots referenced by `USER_MANUAL_EN.md` and
`USER_MANUAL_ZH.md`. Every image has two language variants captured from the
same UI with `batata_lang=en` or `batata_lang=zh`; the visible interface text
is really switched, not just the alt text or the caption.

## Naming

| Suffix     | Language              | Referenced by       |
| ---------- | --------------------- | ------------------- |
| `*.png`    | English UI            | `USER_MANUAL_EN.md` |
| `*-zh.png` | Simplified Chinese UI | `USER_MANUAL_ZH.md` |

The product logo assets (`public/logo*`) are unrelated to this directory.

## Coverage

| Page                                     | Assets                                                                                                     |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Login                                    | `console-login-en.png`, `console-login-zh.png`                                                             |
| Dashboard                                | `demo-batata-dashboard*.png`                                                                               |
| Configuration list                       | `demo-batata-configs*.png`                                                                                 |
| Service list                             | `demo-batata-services*.png`                                                                                |
| Namespace management                     | `demo-batata-namespaces*.png`                                                                              |
| Consul dashboard / KV / catalog / health | `demo-consul-dashboard*.png`, `demo-consul-kv*.png`, `demo-consul-catalog*.png`, `demo-consul-health*.png` |
| Audit log                                | `demo-batata-audit*.png`                                                                                   |
| Settings                                 | `demo-batata-settings*.png`                                                                                |

All screenshots are 1280x720 PNG. Videos are intentionally not included in the
user manual; the server repository keeps the demo GIF/MP4 assets for its README.

## Origin and refresh

The first eight page pairs (login through Consul health) are copied from the
`batata` server repository at `docs/assets/`. Those were captured with a local
batata server serving the `console-ui/` build, against UI source HEAD `257c5de`
(the provider-mark refactor).

The three batata-only page pairs (namespaces, audit log, settings) were
captured locally on 2026-12-14 with the same server and UI build. The capture
seeded two custom namespaces (`dev`, `prod`) and created/updated a demo
configuration so the list pages contain real rows.

To refresh after a UI change:

1. Start a local batata server with a scratch data/log dir and the current
   `console-ui/` build, e.g.
   `batata-server -d merged -m standalone --batata.sql.init.platform=embedded --batata.console.ui.dir=<repo>/console-ui --batata.persistence.embedded.data_dir=<scratch>/data --batata.logs.path=<scratch>/logs`.
2. Initialize the admin user and seed representative list data.
3. Log in through the API, inject `batata-token`, `batata-username`,
   `batata_user`, `batata_provider=batata`, `batata_lang=en|zh` into
   `localStorage` before page load, then screenshot each route at 1280x720.
4. Check both language variants for visible `404` / error text before
   replacing the files, and update both manuals if a filename changes.

Capture scripts and scratch server data are intentionally not committed.
