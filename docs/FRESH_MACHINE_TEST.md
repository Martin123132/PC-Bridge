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

## December 2026 acceptance result

- The public Siri Preview 1 installer and portable ZIP downloaded without
  signing in and matched the published SHA-256 values.
- The ordinary installer completed in an isolated Windows 11 VM as a
  standard user with no prior PC Bridge install. In the installed app, access
  started paused; selecting Read only and enabling it worked, and Pause
  persisted. The network was disconnected during this test.
- **Project Tasks is not accepted on a fresh Windows install.** The installed
  package's smoke test could not run its locally pinned sample task because
  the separately registered Chaff containment runtime was absent. Do not
  bypass the guard or treat an existing developer workstation as a clean
  install. A supported runtime installation and a second clean-machine pass
  are required before marking this workflow ready.
- Source tests covered a synthetic Siri pairing and verified that pausing and
  rotating a pairing block the old access. This was a loopback test, not a
  physical iPhone acceptance check.
- A live ChatGPT connection, physical iPhone pairing, and actual browser
  download/SmartScreen handling were not part of the offline VM test.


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

## PC Bridge-owned runner (source candidate)

The newer candidate keeps the standard tool interface and uses a Windows job
supervisor packaged with PC Bridge. Ordinary tests, project tasks, commands and
managed processes do not consult private runtime registration. The supervisor
limits task lifetime, not what authorized Windows commands can access. Existing
access modes, client ceilings and local approval rules still apply. The optional
protected-work feature is separate.

The packaged desktop smoke passes with an empty Local AppData location and a
disposable profile. A normal clean installer run and live ChatGPT connection are
separate checks, not implied by that smoke.
