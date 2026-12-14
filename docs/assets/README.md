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

| Provider       | Coverage                                                                                                                                                                                                                                                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login          | provider switcher, Batata / Consul / Apollo login                                                                                                                                                                                                                                                                                           |
| Batata / Nacos | dashboard; config list + advanced search + import/clone + create/edit/detail/history/view/compare + listeners + sync; service list/detail/subscribers; namespace create; cluster; user/role/permission + create dialogs; skills/prompts/agents/agent specs/MCP + editors; datacenters; audit; tracing; plugins; settings; Copilot           |
| Consul         | dashboard; KV list/new/edit/detail; service + node catalog and detail tabs; health; ACL tokens/policies/roles/auth methods + create dialogs; intentions; config entries; peerings + token dialog; sessions; events; exported services; partitions; namespaces; operator; settings                                                           |
| Apollo         | apps + create; app detail tabs (overview/items/releases/gray/instances/commits/compare); item add + text mode; publish; clusters + create; access keys + create; app namespaces; import/export; global search; consumers; favorites; audit; system info; users + create; user tokens; server config (PortalDB/ConfigDB); system permissions |

Every screenshot is captured in both language variants; 196 catalog entries
(produced by `scripts/capture-all.mjs`) are recorded in `capture-manifest.json`.
The manuals reference 99 of them per language (the remainder are alternate
states kept for future chapters). All screenshots are 1440x900 PNG. Videos are
intentionally not included; the server repository keeps demo GIF/MP4 assets.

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
3. From the batata-ui repo root, run `node scripts/capture-all.mjs`. The
   script logs in to each provider (Batata admin token, Consul anonymous,
   Apollo `apollo/apollo` Portal login), seeds a demo config, namespace, service,
   users and an Apollo app/item for real list/detail rows, injects the provider
   and `batata_lang=en|zh` state into `localStorage`, then screenshots every
   entry in the catalogue at 1440x900. Narrow a run with `--provider <name>`,
   `--lang <en|zh>` or `--name <substring>`. Override `BATATA_BASE_URL`,
   `BATATA_ADMIN_USER`, `BATATA_ADMIN_PASS`, `APOLLO_USER`, `APOLLO_PASS`,
   `CAPTURE_OUT_DIR` or `E2E_CHROME_PATH` through environment variables when
   needed.
4. Check `docs/assets/capture-manifest.json` for failures and both language
   variants for visible `404` / error text before updating the manuals.
5. Insert the new images into the chapters with
   `python3 scripts/insert-manual-images.py` - already-referenced files are
   skipped - then regenerate the single-file manuals and PDFs as described in
   `docs/manual/README.md`.

Capture scripts are committed as `scripts/capture-manual.mjs` (basic) and `scripts/capture-all.mjs` (full); image insertion is `scripts/insert-manual-images.py`; scratch
server data, logs and browser profiles are not.
