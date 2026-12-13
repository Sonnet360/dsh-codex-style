# DSH Market submission / DSH 市场投稿

这个目录存放提交给 **awesome-dsh-plugin** 登记表的条目文件，它不属于插件运行时的一部分。

This folder holds the catalogue entry submitted to the **awesome-dsh-plugin** registry. Nothing here is part of the plugin runtime.

## 文件 / Files

- `Sonnet360__dsh-codex-style.yml` — 登记表条目，原样复制到登记表的 `data/plugins/` 目录。
- `Sonnet360__dsh-codex-style.yml` — the registry entry, copied verbatim into the registry's `data/plugins/` directory.

## 已完成的校验 / Validation performed

以下检查都在登记表仓库的浅克隆（`awesome-dsh-plugin/awesome-dsh-plugin`，`main`）里实际运行过：

All of the following ran against a shallow clone of the registry (`awesome-dsh-plugin/awesome-dsh-plugin`, `main`):

| 检查 / Check | 结果 / Result |
| --- | --- |
| `npm ci` | 通过，安装 11 个包 / passed, 11 packages |
| `readEntries()` + `validateEntries()` | 15,536 条条目，0 个问题（本条目无问题）/ 15,536 entries, 0 problems (ours included) |
| `node scripts/generate-readme.mjs` | 通过，生成 15,536 条 README 行 / passed, 15,536 README rows |
| `SKIP_PUBLISH_CHECKS=1 node scripts/build-site.mjs` | 退出码 0 / exit 0 |
| `npx awesome-lint README.md` | 退出码 0 / exit 0 |
| 图标可访问 / icon reachable | `assets/icon-180.png` → HTTP 200, `image/png`, 6,050 B |
| 截图可访问 / screenshots reachable | `screenshots.json` 的 8 个相对路径全部 HTTP 206（Range 探测）/ all 8 relative paths answer 206 |
| `dsh.bundle` 声明 / declared | `package.json` → `dsh.bundle.patch: ./cordis.patch.yml`（同时声明 `dsh.client`）/ plus `dsh.client` |
| 干净 profile 安装 / clean-profile install | `dsh plugin --profile web add "github:Sonnet360/dsh-codex-style"` → `+ dsh-codex-style 1.0.0` |

## 提交资格 / Eligibility

登记表要求仓库创建满 1 天（`MIN_AGE_DAYS = 1`，`scripts/check-submission.mjs`）。
本仓库创建于 **2026-12-13T17:29:27Z**，因此投稿 PR 在 **2026-12-14T17:29:27Z** 之后才满足条件。
在满足条件之前不提交 PR —— 这是投稿规则，也是本条目暂时只停留在本目录的原因。

The registry requires a repository at least one day old (`MIN_AGE_DAYS = 1`). This repository was created at **2026-12-13T17:29:27Z**, so a submission PR becomes eligible after **2026-12-14T17:29:27Z**. No PR is opened before then, which is why the entry stays staged in this folder.

## 提交步骤 / How to submit

1. Fork `awesome-dsh-plugin/awesome-dsh-plugin`。
2. 新建分支，只添加一个文件：`data/plugins/Sonnet360__dsh-codex-style.yml`（内容与本目录中的文件一致）。
3. 打开 PR，正文使用下面的清单 / Use the checklist below as the PR body.

```markdown
- [x] I added **one file** at `data/plugins/Sonnet360__dsh-codex-style.yml` — that single file is the whole submission.
- [x] My repo's `package.json` declares **`dsh.bundle`** (`dsh.bundle.patch: ./cordis.patch.yml`, plus `dsh.client` for the browser half).
- [x] My repo is at least **1 day old** — created 2026-12-13T17:29:27Z.
- [x] `category: theme` — it is a light/dark theme pair with a theme editor, so it belongs under Themes.
- [x] Description states what the plugin does, no superlatives.
- [x] My repo has the `dsh-plugin` topic.

DSH Codex Style is a Codex-inspired theme plugin for the DSH web interface. It ships two complete appearances
(Codex Light and Codex Dark) that repaint the whole GUI through the host theme-token layer, a theme editor that
creates, duplicates, renames and deletes custom palettes with five seed colours and survives a restart, and a
zh-CN/English interface that follows the host locale automatically (unsupported locales fall back to Simplified
Chinese), with an optional manual override.

Tested on DSH 0.2.2-rc.5: `dsh plugin --profile web add "github:Sonnet360/dsh-codex-style"` installs
`dsh-codex-style 1.0.0` from a clean profile, the settings section "Codex 风格" / "Codex Style" appears and renders,
and both themes and both languages were checked on a live host with no console errors. `node --test tests` is
139/139 green and `node scripts/verify.mjs` regenerates, typechecks, tests and checks locale parity.

Source: <https://github.com/Sonnet360/dsh-codex-style> · Release: <https://github.com/Sonnet360/dsh-codex-style/releases/tag/v1.0.0>
```

## 说明 / Note

本项目是社区开发的 Codex 风格主题插件，与 OpenAI 无隶属关系，也不是 OpenAI 官方产品。

This is a community-developed Codex-inspired theme and is not an official OpenAI product.
