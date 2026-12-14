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

1. Start a local batata server with a scratch config/data/log dir, the current
   `console-ui/` build, and the Consul/Apollo plugins enabled. The capture
   script drives all three providers, so both plugin gates must be open.
2. Initialize the admin user with `scripts/init-admin.sh` from the batata repo.
3. From the batata-ui repo root, run `node scripts/capture-manual.mjs`. The
   script logs in to each provider (Batata admin token, Consul anonymous,
   Apollo `apollo/apollo` Portal login), seeds a demo config, two namespaces
   and an Apollo app for real list/detail rows, injects the provider and
   `batata_lang=en|zh` state into `localStorage`, then screenshots every page
   in the catalogue at 1280x720. Narrow a run with `--provider <name>`,
   `--lang <en|zh>` or `--name <substring>`. Override `BATATA_BASE_URL`,
   `BATATA_ADMIN_USER`, `BATATA_ADMIN_PASS`, `APOLLO_USER`, `APOLLO_PASS`,
   `CAPTURE_OUT_DIR` or `E2E_CHROME_PATH` through environment variables when
   needed.
4. Check both language variants for visible `404` / error text before
   replacing the files, and update both manuals if a filename changes. Pages
   that cannot render are reported as `SKIP` and leave any existing image
   untouched.
5. After adding screenshots, insert them into the relevant chapter under
   `docs/manual/`, then regenerate the single-file manuals and PDFs as
   described in `docs/manual/README.md`.

The capture script is committed as `scripts/capture-manual.mjs`; scratch
server data, logs and browser profiles are not.
