# CloudForge edition

CloudForge shows Orca's web interface as the Agents tab of its AI Studio and runs `orcad` behind it. This fork keeps
the difference small so that new Orca versions can be merged.

- `ORCA_EDITION=cloudforge` when building the web client turns the edition on. Without it every build is plain Orca.
- `src/renderer/src/lib/edition/`: name, agent label, defaults, and the bridge to the panel around the frame (colour
  mode comes in, web links go out). `src/renderer/src/assets/cloudforge-edition.css`: the violet colours.
- `ORCAD_END_TERMINALS_ON_STOP=1` ends every agent with the server. CloudForge sets it.

## Build

Node 24 and pnpm. `pnpm install`, `pnpm run build:packages`, then:

```sh
ORCA_EDITION=cloudforge node config/scripts/web-build/execution/run-vite-web-build.mjs
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON config/scripts/orcad-distribution/prebuilds/build-orcad-node.mjs
```

CloudForge takes `out/orcad`, `out/runtimes` and `out/web` as its `cloudforge-agents` folder. Build on the system it is
for, because the terminal add-on is native.

Orca is MIT licensed, Copyright (c) Lovecast Inc. See `LICENSE`.
