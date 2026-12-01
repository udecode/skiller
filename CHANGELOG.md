# skiller

## 0.11.1

### Patch Changes

- [#27](https://github.com/udecode/skiller/pull/27) [`c73b5ef`](https://github.com/udecode/skiller/commit/c73b5ef2f0d1ef2c7f4d9b65711ab40344911a5b) Thanks [@zbeyens](https://github.com/zbeyens)! - Emit native remote MCP `url` and `http_headers` entries for Codex CLI instead of transforming remote servers to `mcp-remote@latest` stdio commands.

## 0.11.0

### Minor Changes

- [#25](https://github.com/udecode/skiller/pull/25) [`462b361`](https://github.com/udecode/skiller/commit/462b3613c963470764aa35ffe45012978f54bec4) Thanks [@zbeyens](https://github.com/zbeyens)! - Add Antigravity (`antigravity`) agent support using root `AGENTS.md`, `.agents/skills`, and `.agents/mcp_config.json` (transforming remote server `url` entries to `serverUrl` and omitting `type`).

## 0.10.1

### Patch Changes

- [#23](https://github.com/udecode/skiller/pull/23) [`8b85b7b`](https://github.com/udecode/skiller/commit/8b85b7ba851db68395c636bccb0b30c70b67b13e) Thanks [@zbeyens](https://github.com/zbeyens)! - Keep Claude plugins that a project enables natively. `skiller apply` no longer refuses when `.claude/settings.json` lists `enabledPlugins`; it refuses only when skiller's own manifest still carries legacy plugin entries.

## 0.10.0

### Minor Changes

- [#22](https://github.com/udecode/skiller/pull/22) [`6f34849`](https://github.com/udecode/skiller/commit/6f3484900d51afb8d97dbc1d03e83f6e00b564e1) Thanks [@zbeyens](https://github.com/zbeyens)! - Use an authored root `AGENTS.md` as the shared instruction source. Stop generating `AGENTS.md` and `CLAUDE.md`, and keep Skiller configuration in `.agents/skiller.toml`.

- [`751c83f`](https://github.com/udecode/skiller/commit/751c83ff6bc242b61f5181dcc05137a11b987f0c) Thanks [@zbeyens](https://github.com/zbeyens)! - Multi-agent skills propagation

### Patch Changes

- [`b06bc99`](https://github.com/udecode/skiller/commit/b06bc994ebd46ab7b8b2eeecb92d0213f2d49f10) - - Compile wrapper `SKILL.md` files when propagating skills to non-Claude agents.
  - Do not copy `.mdc` skill source files to agent skill directories.

## 0.9.2

### Patch Changes

**CLI migrate subcommands now route correctly:**

- Fixes `skiller migrate claude-plugins` being misparsed as `migrate rules-to-skills`
- Nests migrate commands under a real `migrate` parent command so `claude-plugins` and `rules-to-skills` resolve unambiguously
- Adds an integration regression test for `migrate claude-plugins --help`

## 0.9.1

### Patch Changes

**Local manifest cleanup now follows reality:**

- Prunes stale `.agents/.skiller.json` `localSkills` entries when the corresponding `.agents/rules/*.mdc` source was deleted
- Stops `apply` from preserving fake local ownership after a rule was removed and the skill is now upstream-installed
- Fixes a manifest deletion bug where `.agents/.skiller.json` could be removed even when `localSkills` still existed but `targets` was empty

## 0.9.0

### Major Changes

**`.agents` is now the only shared project state:**

- Hard-cuts shared config and authored instructions to `.agents/`
- Uses `.agents/AGENTS.md` as the authored source and keeps root `AGENTS.md` as generated output
- Uses `.agents/skills/` as the canonical project skill tree
- Uses `.agents/skiller.toml` as the canonical config path
- Uses `.agents/.skiller.json` as the skiller-owned local manifest
- Migrates legacy `.claude` project state into `.agents` during `apply`

**Canonical skills are now plain runtime output:**

- Treats `.agents/skills/` as agent-consumable runtime state, not `.mdc` authoring state
- Compiles local `.agents/rules/*.mdc` into plain `.agents/skills/<name>/SKILL.md`
- Removes canonical sidecar `.mdc` files from `.agents/skills`
- Removes canonical `@file` indirection so Codex and other agents can consume `SKILL.md` directly
- Keeps upstream `skills` installs plain and untouched inside `.agents/skills`

**`skiller` is now `skills`-centric:**

- Keeps `skiller add/remove/list/find/check/update` as thin wrappers around the local `skills` CLI
- Treats `skills-lock.json` as the source of truth for upstream-installed skills
- Drops Claude plugin sync as a steady-state install/update path
- Fails fast on legacy Claude plugin-backed state instead of acting like a second package manager
- Adds `skiller migrate claude-plugins` to resolve legacy Claude plugins to installable `skills` sources before cleanup

**Ownership and propagation were tightened:**

- Splits canonical skills into explicit ownership buckets instead of guessing from file contents
- Treats upstream `skills-lock.json` entries as read-only for skiller
- Treats `.agents/rules/*.mdc` and explicit local manifest entries as local-only authoring sources
- Warns and leaves orphan canonical skills alone instead of auto-adopting them
- Prefers direct canonical skill reuse and symlink-first propagation where safe, with copy fallback only when needed

**Migration and duplicate handling got less stupid:**

- Migrates legacy `.claude/rules/*.mdc` and legacy skill-sidecar shapes into the new `.agents` layout
- Stops extracting plugin-managed or command-managed canonical skills into local `.agents/rules/*.mdc`
- Prevents stale alias families like `claude-foo`, `claude-foo-2`, and managed numeric suffix collisions from reappearing
- Cleans up command-mirror duplication when canonical skills already own the public name
- Fixes frontmatter parsing and canonical round-tripping so malformed command metadata does not produce double frontmatter blocks

## 0.8.1

### Major Changes

**Canonical agent catalog hard cut:**

- Vendors a generated snapshot of the sibling `skills` catalog from `skills@1.4.6`
- Adds `pnpm refresh:skills-catalog` to regenerate that snapshot intentionally instead of doing anything networked during `skiller apply`
- Uses the vendored catalog as the source of truth for public agent ids, names, and native skills paths
- Hard-cuts the public surface to canonical ids only: `claude-code`, `github-copilot`, `augment`, `kilo`, `kiro-cli`, `qwen-code`, etc.
- Removes alias/fuzzy matching in config and CLI agent selection; old ids like `claude`, `copilot`, `augmentcode`, `kilocode`, `kiro`, and `qwen` now fail
- Drops non-canonical agents from the supported public surface and CLI help (`aider`, `amazonqcli`, `firebase`, `jules`, `zed`, and any other agent not present in the vendored `skills` catalog)
- Updates init templates and docs to advertise canonical ids only

**Skills path alignment:**

- Moves Codex project skill installs from `.codex/skills` to `.agents/skills`
- Migrates existing legacy `.codex/skills` content into `.agents/skills` during `apply`
- Aligns agent-specific native skills paths with the sibling `skills` project instead of maintaining a separate drifting matrix

## 0.7.20

### Minor Changes

**Claude Code Plugins → Skills:**

- Reads `.claude/settings.json` `enabledPlugins`
- Reads plugin content from `~/.claude/plugins/marketplaces` (never from `cache/`)
- Syncs enabled plugin `skills/` into agent skills directories on `skiller apply` (recursive, flattened names)
- Syncs enabled plugin `commands/**/*.md` as skills (`SKILL.md`) into agent skills directories (recursive, flattened names)
- Syncs enabled plugin `agents/**/*.md` as skills (`SKILL.md`) into agent skills directories
- Uses the skill/command/agent name by default
- If a name conflicts, local skills win and the plugin item is namespaced as `<pluginName>-<name>` (numeric suffix if multiple enabled plugins share the same name)
- Tracks plugin-managed items via `.claude/.skiller.json` (per project, grouped by agent skills dir)
- Removes stale plugin skills when plugins are disabled

**Claude Commands/Agents → Skills:**

- Syncs `.claude/commands/**/*.md` as skills (`SKILL.md`) into agent skills directories
- Flattens nested commands into dash-separated names (e.g., `workflows/brainstorm.md` → `workflows-brainstorm`)
- Syncs `.claude/agents/**/*.md` as skills (`SKILL.md`) into agent skills directories
- Uses the command/agent name by default
- If a name conflicts, existing local/manual skills win and the project item is namespaced as `claude-<name>`
- Project items win over plugin skills/commands/agents on name conflicts
- Tracks project-managed items via `.claude/.skiller.json` (per project, grouped by agent skills dir)

## 0.7.11

### Minor Changes

**Multi-Agent Skills Propagation:**

- `.claude/skills/` is the source of truth — skills are automatically copied to agent-specific directories on `skiller apply`
- Supported agent paths: `.codex/skills`, `.cursor/skills`, `.opencode/skill`, `.roo/skills`, `.gemini/skills`, `.agents/skills`
- Shared paths are deduplicated (Claude/Copilot/Kilo share `.claude/skills`, Goose/Amp share `.agents/skills`)
- Agent skills directories are auto-added to `.gitignore` (excluding `.claude/skills`)
- Validates skill structure — warns on missing `SKILL.md`
- Supports `--skills` / `--no-skills` CLI flags

**Bug Fixes:**

- Fix reference resolution to prefer original rules path before falling back to migrated skills path
- Dynamic import for `yargs` CLI dependency

## 0.7.10

### Patch Changes

- Add `gitignore` option to agent configs (e.g., `[agents.claude]`) to control whether output files are added to .gitignore (defaults to `true`)

## 0.7.7

### Minor Changes

**Skills as Source of Truth:**

- `.claude/skills/` is now the **committed source of truth** for skills (no longer gitignored)
- **Bidirectional sync** between `.mdc` and `SKILL.md`:
  - Create `.claude/skills/foo.mdc` → auto-generates `.claude/skills/foo/SKILL.md`
  - Create `.claude/skills/foo/SKILL.md` → auto-generates `.claude/skills/foo.mdc`
- Detect sync direction via `@reference` body pattern (replaces `synced: true` frontmatter)
- Edit either file, the other stays in sync on next `skiller apply`

**Simplifications:**

- Remove skillz MCP integration (skillz directory, MCP tool registration)
- Remove `generate_from_rules` and `prune` config options (deprecated warnings added)
- Remove `generateSkillsFromRules()` and orphan detection
- Stop gitignoring `.claude/skills/` - it's now the committed source

**Security:**

- Add path traversal prevention in SkillsUtils.ts
- Use explicit safe YAML schema in FrontmatterParser.ts
- Add depth limits to recursive functions

**Bug Fixes:**

- Include `.mdc` files with `alwaysApply: true` from both `rules/` and `skills/` directories in AGENTS.md (cursor mode)
- Preserve ALL custom frontmatter fields (e.g., `user-invocable`) when syncing SKILL.md → .mdc
- Auto-delete empty skill folders (directories with neither SKILL.md nor .mdc files)

## 0.6.3

### Patch Changes

- [`7bb47db`](https://github.com/udecode/skiller/commit/7bb47db73aa76dee45a42c450422a598ab09ec7c) - Fix orphaned skill detection for folder skills copied from `.claude/rules`

## 0.6.2

### Patch Changes

- [#14](https://github.com/udecode/skiller/pull/14) [`9625330`](https://github.com/udecode/skiller/commit/96253305e6106e25069518a9287724c646be5a61) Thanks [@zbeyens](https://github.com/zbeyens)! - Copy skill folders from `.claude/rules` to `.claude/skills` during apply

## 0.6.1

### Patch Changes

- [`56e32a5`](https://github.com/udecode/skiller/commit/56e32a55772db0f19cf21e9c8cb907b6d7c9228a) Thanks [@zbeyens](https://github.com/zbeyens)! - Add `${VAR}` environment variable expansion in MCP server env config

  You can now reference environment variables in your `skiller.toml` env values:

  ```toml
  [mcp_servers.linear]
  command = "npx"
  args = ["-y", "github:obra/streamlinear"]
  env = { LINEAR_API_KEY = "${LINEAR_API_KEY}" }
  ```

  The `${VAR}` syntax is expanded from `process.env` at config load time. Undefined variables are replaced with empty strings.

## 0.6.0

### Minor Changes

- [#9](https://github.com/udecode/skiller/pull/9) [`2bd6738`](https://github.com/udecode/skiller/commit/2bd67383827b1e4b3e5d227acb324ffd9b974477) Thanks [@zbeyens](https://github.com/zbeyens)! - Add `prune` option to `[skills]` config for handling orphaned skills
  - `prune = true`: Auto-delete orphaned skills (skills in `.claude/skills/` not generated from any `.mdc` rule)
  - `prune = false`: Keep orphaned skills without prompting
  - `prune` undefined: Interactive prompt asking to delete, with recommendation to set config

## 0.4.3

### Patch Changes

- Fix: Actually remove skillz from Claude and Cursor MCP configs
  - Add missing code to explicitly remove skillz server from filtered MCP config
  - Previous version (0.4.2) didn't include this critical fix
  - Claude .mcp.json and Cursor .cursor/mcp.json now correctly exclude skillz
  - Codex .codex/config.toml still correctly includes skillz

## 0.4.2

### Patch Changes

- Fix skillz MCP server removal from agents with native skills support
  - Explicitly remove skillz from filtered MCP config for Claude Code and Cursor
  - Fixes issue where skillz was still appearing in .mcp.json and .cursor/mcp.json even though agents have native skills support
  - Skillz is added to shared skillerMcpJson for agents like Codex, but now properly filtered out for agents with native skills

## 0.4.1

### Patch Changes

- 658d48a: Fix skillz MCP and Codex config issues
  - Exclude Claude Code and Cursor from skillz MCP (they use native skills support)
  - Fix Codex creating duplicate config files (.codex/config.json and .codex/config.toml)
  - Add CursorAgent.supportsNativeSkills() for cleaner architecture

## 0.4.0

### Minor Changes

- c77a019: ## 1. CLAUDE.md @filename References
  - Uses `@filename` syntax instead of merging content
  - Claude Code auto-includes referenced files
  - Reduces CLAUDE.md size and keeps sources separate
  - Other agents still get merged content

  ## 2. MDC File Support
  - Supports both `.md` and `.mdc` files (Nuxt Content, Vue)
  - All patterns auto-expand: `"components"` → `"components/**/*.{md,mdc}"`

  ## 3. Rules Filtering
  - `include`/`exclude` glob patterns in `[rules]`
  - Directory names auto-expand to `directory/**/*.{md,mdc}`
  - Organize by team/feature, exclude drafts/internal docs

  ## 4. Claude Root Folder
  - `skiller init --claude` creates `.claude/` instead of `.claude/`
  - Skills already in `.claude/skills` (no copying)
  - Single directory for all Claude Code config

  ## 5. Cursor-style Rules
  - `merge_strategy = "cursor"` parses `.mdc` frontmatter
  - Only includes rules with `alwaysApply: true`
  - Strips frontmatter, keeps body only

  ## 6. Backup Control
  - `[backup].enabled = false` disables `.bak` files

  ## 7. Auto-Generate Skills from Rules
  - `[skills].generate_from_rules = true` creates skills from .mdc files
  - Only generates from files with `alwaysApply: false` (or undefined)
  - Files with `alwaysApply: true` are merged into AGENTS.md instead
  - Automatically removes skills when `alwaysApply` changes to `true`
  - Skills use @filename references to original .mdc (for Claude Code)
  - MCP agents (excluding Cursor) get full content in .skillz (frontmatter stripped)
  - Cursor uses .cursor/rules directly (no skillz MCP needed)
  - Globs appended to description: "Applies to files matching: ..."
  - **Folder support**: `rules/docx/docx.mdc` + `rules/docx/script.sh` → `skills/docx/SKILL.md` + `skills/docx/script.sh`
