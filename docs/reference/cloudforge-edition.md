# CloudForge edition

CloudForge shows Orca's web interface as the Agents tab of its AI Studio and runs `orcad` behind it. This fork keeps
the difference small so that new Orca versions can be merged.

- `ORCA_EDITION=cloudforge` when building the web client turns the edition on. Without it every build is plain Orca.
- `src/renderer/src/lib/edition/`: name, agent label, defaults, and the bridge to the panel around the frame (colour
  mode comes in, web links go out). `src/renderer/src/assets/cloudforge-edition.css`: the violet colours.
- `ORCAD_END_TERMINALS_ON_STOP=1` ends every agent with the server. CloudForge sets it.

## Build

Node 24 and pnpm. `pnpm install`, then:

```sh
pnpm run build:cloudforge-agents
```

It builds the web client with the edition and the server for the system it runs on, and puts both with Node, the
licences and a manifest in `out/cloudforge-agents/<target>-<commit>`. Build on the system it is for, because the terminal
add-on is native. CloudForge's packaging script takes that folder as `-AgentStudioDir`; a development build takes it as
the setting `cloudforge.aiStudio.agentsPath`.

Orca is MIT licensed, Copyright (c) Lovecast Inc. See [LICENSE](../../LICENSE).
