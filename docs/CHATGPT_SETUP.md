# Connect PC Bridge to ChatGPT

This is the current ChatGPT setup path used by PC Bridge v0.5.16.

## Video

[Watch the full setup and first-test walkthrough](media/PC-Bridge-Setup-and-First-Test.mp4).

## 1. Prepare PC Bridge

Open PC Bridge and go to the ChatGPT connection/setup area.

You need:

- an OpenAI tunnel ID; and
- a restricted runtime API key authorised to use that tunnel.

Save the connection in PC Bridge and wait until the tunnel reports ready.

Do not share the runtime key or commit it to Git.

## 2. Enable ChatGPT Developer mode

In ChatGPT:

1. Open your profile.
2. Open **Settings**.
3. Open **Security and login**.
4. Enable **Developer mode**.

The exact visual path is shown in the video.

## 3. Create the PC Bridge app/plugin

Open **Plugins** → **Create app** → **New Plugin**.

For this PC Bridge connection choose **Tunnel**, not **Server URL**.

Select the OpenAI tunnel you configured in PC Bridge.

Do not paste a Claude-style persistent MCP URL into the ChatGPT Tunnel flow; they are separate connection methods.

## 4. Use PC Bridge in a normal chat

Enable the PC Bridge plugin/app in a normal ChatGPT chat and start with:

```text
Use PC Bridge. Call bridge_status only. Report the actual provider, transport,
client maximum authority, global access mode, active workspace and whether
project-task execution is available. Do not run or modify anything.
```

A successful response should report the real local PC Bridge state.

## 5. Harmless first action

Start in **Read only** and read a harmless sample file from the shared test workspace. A successful status response by itself does not prove that a file is readable.

Remember: Full access runs commands as your Windows user.

## 6. Pause and disconnect

1. Select **Pause access** in PC Bridge, then repeat the sample-file read from the same chat. It should be denied. Pausing local work is distinct from deleting a cloud credential.
2. In the ChatGPT setup page in PC Bridge, choose **Disconnect** to stop the local connection. If you no longer want the connection in ChatGPT, remove that app connection separately.
3. Do not rely on dismissing a window as evidence that a connection or credential was revoked.
