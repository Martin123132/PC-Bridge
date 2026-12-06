# Fresh-machine release test

Use this checklist on a Windows PC that has not been used to develop this copy of PC Bridge.

## Get the public preview

Use the [Siri Preview 1 release](https://github.com/Martin123132/PC-Bridge/releases/tag/v0.5.16-siri-preview.1).
Download the Siri Preview Windows x64 installer and compare its SHA-256 with
the release's SHA256SUMS.txt. The portable ZIP is available on the same page.
The separate general v0.5.16 draft is not a public download.

The public preview is unsigned; record any Windows publisher or SmartScreen
warning without disabling protection. A package copied into an offline VM
does not establish the signed-out browser-to-SmartScreen experience.


## First start

1. Start PC Bridge.
2. Confirm the window identifies itself as v0.5.16.
3. Do not copy any configuration files from Martin's PC.
4. Select **Read only** for the first connected test. Do not connect a production account to a QA machine.

## ChatGPT path

Follow the repository's ChatGPT setup video or `docs/CHATGPT_SETUP.md` from scratch.

When connected, ask ChatGPT:

`Use PC Bridge. Call bridge_status only. Report the actual provider, transport, client maximum authority, global access mode and active workspace. Do not run or modify anything.`

If that succeeds, perform one harmless real-PC action that is permitted by the selected access mode.

## What to report back

Record:

- installer or ZIP used;
- whether Windows showed a security/SmartScreen warning;
- whether PC Bridge opened normally;
- whether ChatGPT connected without undocumented help;
- the actual `bridge_status` result;
- whether the harmless PC action happened;
- any confusing setup step;
- screenshots of any error.

Do not send runtime keys, full Claude MCP URLs or other connector secrets in screenshots/messages.
