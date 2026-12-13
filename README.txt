DSH Verified Plugins — published plugin-market index repo
==========================================================

What this is: a git repo whose raw index.json is added as an "Index source"
in the DSH (DeepSeek Harness) Plugin Market UI. It lists security-audited,
English-first forks of community DSH plugins.

Live index URL (what you paste into DSH):
  https://raw.githubusercontent.com/potato77s/dsh-verified-plugins/main/index.json

Layout:
  index.json                  — format-1 market index (the file DSH fetches)
  dsh-project-memory/         — verified fork @dsh-verified/dsh-project-memory
                                (package dir referenced by index source.path)
  dsh-desktop-sidecar/        — empty scaffold, awaiting audit
  dsh-layers-hippocampus/     — empty scaffold, awaiting audit
  dsh-superagent/             — empty scaffold, awaiting audit

Index format-1 rules (verified against @deepseek-ai/dsh-plugin-market-index):
  - plugins[].versions is an ARRAY of {version, publishTimestamp (unix sec),
    source, engines} — NOT an object keyed by version
  - source git: {type:"git", url (canonical https, no .git needed),
    commit: lowercase 40-hex SHA, path: package dir in repo}
  - plugin title/description are LocalizedText ({en: ..., zh: ...} — en required)
  - category/labels/sortKeys live under plugins[].metadata and must reference
    ids declared in top-level metadata.{categories,labels,sortKeys}
  - icon: base64 data:image/{svg,png,jpeg,webp} URL

Ops workspace (audit tools, raw clones, profiles) is the SIBLING folder:
  Q:\DEVIN\dsh-plugin-ops\  — see its docs/README.txt

Status: index VALID + live. INSTALL + ENABLE CONFIRMED 12/13 in DSH desktop
app (Plugins → Discover → Index sources → paste index URL → install).
Current version: 0.7.4-verified.3 (commit 6c47a875).
Fixes applied getting here: engine/peer ranges widened to <0.4.0 for
DSH 0.3.0-rc.1; stale @yolk_vat-y package name refs fixed in
cordis.patch.yml + client bundle (fork had renamed package.json only).
STILL NOT DONE: CN strings not stripped (340 chars), locale/en.json is
102 TODO placeholders — "verified/English-first" labels are aspirational.

DSH desktop notes: the desktop app IS the signed-in client (owner access,
no login needed) — use it for Plugin Market, NOT the :12304 web UI
(which needs device pairing; "Remote connection" settings section is
deliberately omitted from the desktop window).
