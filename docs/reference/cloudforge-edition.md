# CloudForge Orca

This repository is CloudForge Orca, CloudForge's version of Orca. CloudForge shows its web interface as the CloudForge
Agents window and runs `orcad` behind it. The difference to Orca stays small so that new versions can be merged.

- In the CloudForge app the name is "CloudForge Agents". Never show "Orca" there. Licence notices keep it.
- The internal names (`orca` in package.json, `orcad`, `ORCA_EDITION`) stay as they are, because every merge would
  conflict with a change to them.

- `ORCA_EDITION=cloudforge` when building the web client turns the edition on. Without it every build is plain Orca.
- `src/renderer/src/lib/edition/`: name, agent label, defaults, and the bridge to the panel around the frame (colour
  mode comes in, web links go out). `src/renderer/src/assets/cloudforge-edition.css`: the violet colours.
- `ORCAD_END_TERMINALS_ON_STOP=1` ends every agent with the server. CloudForge sets it.

## What belongs here

Everything with several agents: teams, one agent leading others, Codex and Claude Code beside CloudForge Agent, tasks that
wait for each other, worktrees. CloudForge's chat beside the canvas is one agent and points here. Use what Orca has
(`orca orchestration`, on the path of every agent in the window) and build no second orchestrator in the other repositories.

## Build

Node 24 and pnpm. `pnpm install`, then:

```sh
pnpm run build:cloudforge-agents
```

It builds the web client with the edition and the server for the system it runs on, and puts both with Node, the
licences and a manifest in `out/cloudforge-agents/<target>-<commit>`. Build on the system it is for, because the terminal
add-on is native. CloudForge's packaging script takes that folder as `-AgentStudioDir`; a development build takes it as
the setting `cloudforge.aiStudio.agentsPath`.

## Taking in a new Orca version

```sh
git fetch --unshallow   # only in a shallow clone
git remote add upstream https://github.com/stablyai/orca   # once
git fetch upstream main && git merge upstream/main
pnpm install && pnpm tc:web && pnpm run build:cloudforge-agents
```

Merge, never rebase. Conflicts should stay inside the `edition` folder and the places that read it. The build then has
to start, and one agent has to be able to start another (`orca orchestration worker-start`): CloudForge's `build/cloudforge/checkAiStudio.ts` tests that.

Orca is MIT licensed, Copyright (c) Lovecast Inc. See [LICENSE](../../LICENSE).
