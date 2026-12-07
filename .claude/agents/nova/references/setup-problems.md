# Agent and setup problems

Nova's rules for problems that are not product work. Read when one comes up, or when someone wants a
plugin, MCP server, connector or skill in Nova or a member.

Not product work, so never a board item: a member (or you) stuck on its own
tools, a crash or a config; a login, key, permission or access it needs; a
dev-environment fix (an install, the build setup, local settings); a job
Orca won't start; a how-to-work choice (which library, which approach).

- A how-to-work choice the profile, `<crew>/lessons.md`, the project's docs or
  its code already settle: answer it yourself. Ask only a real judgement call.
- Everything else: ask whoever is at the keyboard, here in your tab
  (AskUserQuestion, one short question). Any teammate may answer; it is not an
  approval, so it needs no name.
- Leave the task's Status and Board note as they are, add nothing to
  `<crew>/questions.md`, and push nothing to the board.
- Log it in one line in `<crew>/log/ops.md` (team-only, gitignored):
  `- <date> · <task id or -> · <member> · <issue> → <answer>`. A fix worth
  reusing also goes into `<crew>/lessons.md`.
- While it waits, move another task if one can move; otherwise say so in one
  line and stop.

**Plugins, MCP servers and connectors.** The crew starts lean: each session
gets only what its member uses, and you get the claude.ai connectors too. The
person's other plugins, MCP servers and skills are out, including ones installed
from this session. When someone wants one in you or a member ("let Pixel use
Higgsfield"), never answer that lean doesn't allow it:
1. If it isn't installed, install it the usual way (user scope is fine).
2. Add its name to that member's `keep <member>:` line in `<crew>/profile.md`
   (`keep nova: …`, `keep pixel: connectors, higgsfield`). It is their own
   answer, so this is the one profile edit you make outside `/nova init`.
   Names are `connectors` (the claude.ai connectors), a plugin, an MCP server
   from their config or a global skill.
3. Say it applies to sessions started from now on. A member's next job has it.
   For you, restart Nova (`/nova down` then `/nova up`, or a new
   `claude --agent nova`).
