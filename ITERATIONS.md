# Iterations

How the parent app prototype has changed. The log has three layers:

1. **Design iterations**: versions made between testing rounds.
2. **Test builds**: the exact versions put in front of participants.
3. **Sessions**: one page per interview, including edits made live on the call.

Every row has a git tag. To open any version, run `git checkout <tag>` and then `npm run dev`. To return to the latest version, run `git checkout main`.

## Commands

| When | Command |
|---|---|
| You finish a design iteration | `npm run iteration -- "short name"` |
| You launch a build for testing | `npm run test-build -- "round name"` |
| An interview starts | `npm run session -- "participant name"` |
| You change something live on the call | `npm run snap -- "what changed"` |
| The interview ends | `npm run session:end` |

Each command commits whatever is on screen at that moment, so you don't need to stop and write a commit message mid-call. Fill in the "why" afterwards from your notes or the recording. Tags stay on your machine until you run `git push origin --tags`.

## Design iterations

| Date | Iteration | Tag | Notes |
|---|---|---|---|
| 2026-02-22 | v0.1 Starter: nav template, home, event profile; gradients removed for solid tokens | `iteration/v0.1-starter` (`3f57333`) | First commit `8b186b0` was the Vercel template |
| 2026-02-23 | v0.2 Small updates (index.html) | `iteration/v0.2` (`ad16a99`) | |
| 2026-02-24 | v0.3 Home: athletes section reworked, home tweaks | `iteration/v0.3-home` (`3f04fbc`) | Includes `703b588` |
| 2026-02-25 | v0.4 Athlete, team & org profile pages | `iteration/v0.4-profiles` (`018336f`) | |
| 2026-03-19 | v0.5 Kelly and Arthur Taylor scenario: real St. Croix ECNL B12 schedule and highlights, live event card, highlight player | `iteration/v0.5-taylor` (`d1bb42f`) | Looks personalized for an interview. Confirm, then add it to Test builds |
<!-- design-iterations -->

## Test builds

| Date | Round | Tag | Participants | Shared link |
|---|---|---|---|---|
<!-- test-builds -->

## Sessions

| Date | Participant | Started from | Notes |
|---|---|---|---|
<!-- sessions -->
