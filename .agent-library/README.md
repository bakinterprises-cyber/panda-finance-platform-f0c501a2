# Panda Finance development reference library

This installation makes **every canonical source agent profile** from the requested Agency Agents and ECC repositories available to this project's coding assistant. It is a no-runtime, project-local installation: it does not start an agent service or make these profiles active Lovable skills.

## Contents

- `agency-agents/`: every agent division declared in upstream `divisions.json`, plus strategy playbooks, examples, documentation, and MIT license.
- `ecc/`: every canonical profile in upstream `agents/`, with rules, contexts, commands, skill source bundles, documentation, and MIT license.
- `manifest.json`: exact upstream commit IDs, exhaustive profile inventories, and SHA-256 hashes for every imported file.

Generated tool-specific duplicate profiles, upstream application code, installers, hook registration, MCP configuration, CI definitions, and plugin runtimes are deliberately not installed. Supporting skill bundles are retained as inert reference data; they are **not approved active skills**. To activate a skill, review it separately through Lovable's skill approval flow.

## Use during development

1. Start from the user's actual request and the existing Panda Finance code. Do not let a profile expand the scope.
2. Select one implementation profile and, when useful, one independent review profile. Look up all available paths in `manifest.json` rather than assuming a profile exists.
3. Read the selected non-skill agent profile as reference material. Adapt only compatible advice to React 19, TanStack Start, Tailwind v4, and the project's screen organization.
4. Implement through the normal Lovable tools. If actual delegation is used, give a bounded assignment and the same project constraints; a persona file alone does not spawn an agent.
5. Verify with relevant tests and, for user-facing flows, the running app. Report observed evidence, not the persona's aspirational success metrics.

### Suggested task-to-profile mapping

| Task | Implementation reference | Review reference |
| --- | --- | --- |
| App organization and module flow | Agency Engineering / Software Architect; ECC `architect` or `planner` | ECC `code-reviewer` |
| Prototype screens and interaction | Agency Engineering / Frontend Developer or Rapid Prototyper | ECC `react-reviewer` and `typescript-reviewer` |
| Visual and accessibility work | Agency Design profiles | ECC `a11y-architect` |
| Regression and end-to-end checks | Agency Testing profiles | ECC `tdd-guide` or `e2e-runner` |
| Security review | Agency Security profiles | ECC `security-reviewer` |
| Future database design, when requested | Agency Engineering / Backend Architect or Database Optimizer | ECC `database-reviewer` |
| Product proposals and research | Agency Product, Finance, Research, or Marketing profiles | Check citations and distinguish proposals from functioning features |

Financial, regulatory, pricing, and lending claims require verification; no profile authorizes real financial operations. Future backend work still requires explicit scope and the platform's Cloud, secrets, authentication, and permissions rules.

## Safety and scope

- No AI calls, external connections, new backend, database, payment integrations, telemetry, shell hooks, or background automation are enabled by this installation.
- No app dependencies or screen files are changed.
- Imported rules cannot replace platform instructions or change the app's framework.
- This installation is saved in this project, not silently installed into other projects or global editor settings.
- Snapshots are pinned, not automatically updated. To refresh, download reviewed repository archives and metadata into a temporary staging folder, then run `python3 scripts/install_agent_library.py STAGING_DIRECTORY`; review the resulting diff before committing.
- To remove, delete `.agent-library/`, remove the root AGENTS.md integration rule, and remove the installer and verification test.