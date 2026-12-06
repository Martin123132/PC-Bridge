# PC Bridge

**Connect AI conversations to Windows workspaces you control.**

PC Bridge is a Windows desktop bridge that lets supported AI clients use locally authorised tools on your own PC. The AI stays in the chat you already use; PC Bridge provides the controlled connection to files, project tasks, commands and local state.

> Early public preview — v0.5.16 Siri Preview 1

## Standalone Files Preview (source)

The latest source builds **PC Bridge Files Preview**, a separate Windows app
and profile. It starts paused in Read only. When locally enabled, ChatGPT can
list and read shared files, or make protected text edits in Files only mode.
It cannot start commands, tests, Project Tasks or managed processes. Siri
and external provider endpoints are deferred in this edition. No separate
containment runtime is needed for these file features.

The older Siri Preview download below is a different binary. A standalone
installer is not yet published.


## Download for Windows x64

Open the [public Siri Preview 1 release](https://github.com/Martin123132/PC-Bridge/releases/tag/v0.5.16-siri-preview.1).

- [Windows installer](https://github.com/Martin123132/PC-Bridge/releases/download/v0.5.16-siri-preview.1/PC-Bridge-Setup-0.5.16-Siri-Preview-Windows-x64.exe)
- [Portable ZIP](https://github.com/Martin123132/PC-Bridge/releases/download/v0.5.16-siri-preview.1/PC-Bridge-0.5.16-Siri-Preview-Windows-x64.zip)
- [SHA256SUMS.txt](https://github.com/Martin123132/PC-Bridge/releases/download/v0.5.16-siri-preview.1/SHA256SUMS.txt)

The separate general v0.5.16 release is still a draft and is not a public download.
The public preview is **unsigned**. Windows may show a publisher or SmartScreen
warning; verify the SHA-256 and respect your Windows security policy. Do not
disable Windows protections to install it.

See [fresh-machine verification](docs/FRESH_MACHINE_TEST.md) for what was
checked and what still needs a real account or phone.


## See it working

[Watch the full ChatGPT setup and first-test video](docs/media/PC-Bridge-Setup-and-First-Test.mp4)

The video walks from opening PC Bridge, through the real ChatGPT setup, to a harmless action on the PC.

## Siri Virtual Phone

PC Bridge now includes a **Connect Siri** page with a burgundy, phone-shaped workspace. It is part of the **same Windows application**, not a separate desktop app or an iOS emulator.

- A Siri-triggered iPhone Shortcut can send a command to the owner's PC on the private LAN, then speak PC Bridge's actual response.
- The desktop phone interface offers Google search in Microsoft Edge, Apple Music, Files, Notepad, Calculator, Windows status, Codex task records, and recent Bridge activity.
- The integrated iPhone-to-PC connection has been demonstrated, including launching Windows Apple Music. Individual Windows applications must already be installed and functioning.
- The Siri connection starts locally and is controlled by the existing PC Bridge access settings. The same Calendar/Activity history remains available to other connected assistants.

The public Siri Preview 1 build includes Connect Siri. It is an opt-in, trusted-private-network preview, not a general Siri or internet endpoint.

See [Siri and Apple Shortcuts setup](docs/SIRI_SHORTCUTS_SETUP.md). This repository does not contain personal pairing keys, owner-specific LAN addresses, or iPhone Shortcut exports.
## What it currently supports

- ChatGPT through the official OpenAI tunnel client.
- Claude through a persistent remote MCP endpoint.
- Per-client authority ceilings.
- Global access modes: Read only, Files only, Project Tasks, Read + approve changes, and Full access.
- Protected file reads/writes.
- Locally approved project tasks and tests.
- Short commands and managed long-running processes.
- Git status/diff helpers.
- Local Vault activity history and source snapshots.
- A persistent ChatGPT web view inside the desktop app.
- An opt-in Siri/Apple Shortcuts connection and virtual phone interface.
- A shared Calendar/Activity record for work performed through supported clients.

PC Bridge runs tools as the signed-in Windows user. **It is not an operating-system sandbox.**

## Quick start

### ChatGPT

Follow [docs/CHATGPT_SETUP.md](docs/CHATGPT_SETUP.md), or use the video above.

At a high level:

1. Open PC Bridge and configure the OpenAI tunnel ID + restricted runtime key.
2. Enable Developer mode in ChatGPT.
3. Create the ChatGPT app/plugin using **Tunnel** rather than **Server URL**.
4. Select your tunnel.
5. Add PC Bridge to a normal chat and call `bridge_status`.

### Claude

Follow [docs/CLAUDE_SETUP.md](docs/CLAUDE_SETUP.md).

PC Bridge creates a persistent HTTPS MCP endpoint for the local installation. Treat the full connector URL like a password: its final path contains a capability secret.

## Run from source

Requirements:

- Windows 10/11
- Node.js
- Git

```powershell
git clone https://github.com/Martin123132/PC-Bridge.git
cd PC-Bridge
npm ci
npm start
```

The repository includes the official OpenAI Windows tunnel client under `vendor/`, with its original licence and notice files.

## Test

```powershell
npm test
npm run verify:release
```

The release verifier checks the expected tunnel-client hash and rejects common credential/state patterns before publication.

## Security model

PC Bridge has two permission layers:

1. a global local access mode; and
2. a per-client maximum authority.

The stricter setting wins.

Use the lowest authority that fits the job. Full access has the permissions of your Windows account. Use **Pause access** to block Bridge work locally. To tear down a provider connection, use its explicit disconnect or revoke control; closing the window is not the same as revoking access.

See [SECURITY.md](SECURITY.md).

## Privacy

PC Bridge keeps its local policy and activity state on the PC. Do not commit local state files, runtime keys, tunnel IDs or persistent connector URLs.

The Claude connection currently uses the `@maxoperf/tunnel` guest tunnel service to provide a persistent public HTTPS route to the locally authorised MCP endpoint.

## Licence

PC Bridge original code is **source-available under a dual licence**:

- PolyForm Noncommercial 1.0.0; **or**
- PolyForm Small Business 1.0.0,

at the user's option.

That means individuals, noncommercial users and qualifying small businesses can use, modify and redistribute PC Bridge within the applicable licence terms. Uses outside both grants require a separate commercial licence from Two Hands Network Ltd.

This is intentionally **not** presented as OSI-approved open-source software.

See [LICENSE](LICENSE), [COMMERCIAL_LICENSE.md](COMMERCIAL_LICENSE.md) and [TRADEMARKS.md](TRADEMARKS.md).

Third-party software retains its own licences. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and `vendor/`.

## Company

PC Bridge is developed by **Two Hands Network Ltd**.
