#!/usr/bin/env zsh
# Get Orca ready for the Nova crew, or stand it down. There are no member tabs: every job Nova
# hands out opens in a fresh tab Orca launches itself (`orchestration worker-start --agent
# claude`), and that tab closes when the job is released. This script checks that such a tab can
# start and finish a job in this project, binds the crew's run, and can turn the tab it runs in
# into Nova. /nova up and /nova down run it.
#
#   zsh tabs.zsh open [--here | --check] [ACCOUNT]
#                                          check the crew can work here, then (--here) become Nova
#   zsh tabs.zsh close                     stop the crew's jobs, close Nova's tab, forget the run
#   zsh tabs.zsh name <dispatch> <title>   name a job's tab after who works on what (Pixel · T-012)
#   zsh tabs.zsh release <dispatch> [--keep-desktop]
#                                          release a finished job and close its tab; its agent-desktop
#                                          session is ended and deleted (--keep-desktop: kept 7 days)
#   zsh tabs.zsh tidy                      close finished jobs' tabs Orca kept open, delete week-old
#                                          agent-desktop sessions
#
#   --here   start Nova: from a Claude chat, in a new Orca tab named Nova (the chat stays as it
#            is); from a plain shell in an Orca tab, that shell turns into Nova.
#   --check  Nova is already running; only check (--members-only, the old name, means the same).
#   ACCOUNT  the command you start another Claude account with (claude-aamir, a function in your
#            ~/.zshrc). Kept in log/account until close, and given again it replaces it. Nova starts
#            with it, and the armaze claude wrapper runs it for every claude in the project's Orca
#            tabs, so each job's tab Orca opens with plain claude runs on that account too.
#
# Run ids go to project-management/nova/log/run-id (the crew's) and log/check-run (the start-up
# check's), Nova's tab handle to log/tabs.json (the log folder is gitignored).
emulate -R zsh
setopt pipe_fail extended_glob typeset_silent

die() { print -r -- "$*" >&2; exit 1 }

self=${0:A}   # this script (inside a function $0 is the function's name)
engine=${self:h:h}/engine

root=$(git rev-parse --show-toplevel 2>/dev/null) || root=$PWD
crew=$root/project-management/nova
tabs=$crew/log/tabs.json
log=$crew/log/activity.log
acct_file=$crew/log/account
desk_home=$crew/log/desktop   # AGENT_DESKTOP_HOME for the crew: sessions stay in the gitignored log
usage="usage: zsh tabs.zsh open [--here | --check] [ACCOUNT] | close | name <dispatch> <title> | release <dispatch> [--keep-desktop] | tidy"

# The Orca release the crew's jobs were last tried on. Orca decides which tabs may take a job by
# rules it doesn't document, so another release gets a note and the start-up check proves it.
tested_orca=1.4.250

# The model for a member under the profile's preset (quality, balanced or economy).
model_of() {  # <member> <preset>
  local -a m   # quality balanced economy
  case $1 in
    nova)              m=(opus opus sonnet) ;;
    pixel|check|build) m=(opus sonnet sonnet) ;;
    scout)             m=(sonnet sonnet haiku) ;;
    *)                 m=(sonnet haiku haiku) ;;   # note
  esac
  case $2 in
    balanced) print -r -- ${m[2]} ;;
    economy)  print -r -- ${m[3]} ;;
    *)        print -r -- ${m[1]} ;;
  esac
}

# "handle" for a name in tabs.json, or nothing.
saved_handle() {  # <name>
  [[ -f $tabs ]] || return 0
  sed -n "s/^ *\"$1\": *\"\\([^\"]*\\)\".*/\\1/p" "$tabs" | head -1
}

# Every name tabs.json lists (Nova, and the member tabs Nova kept before 0.27.0).
saved_names() {
  [[ -f $tabs ]] || return 0
  sed -n 's/^ *"\([a-z]*\)": *"[^"]*".*/\1/p' "$tabs"
}

stamp() { date -u +%Y-%m-%dT%H:%M:%SZ }

# The first "key": "value" of <key> in Orca's JSON output.
json_val() {  # <key> <json>
  print -r -- "$2" | grep -o "\"$1\": *\"[^\"]*\"" | head -1 | sed 's/.*"\([^"]*\)"$/\1/'
}

# A job's tab handle. Orca 1.4.247 calls it "terminal"; earlier releases "agentTerminalHandle".
term_of() {  # <json>
  local h
  h=$(json_val agentTerminalHandle "$1")
  [[ -n $h ]] || h=$(json_val terminal "$1")
  print -r -- "$h"
}

# The crew used to live in project-management/design-unicorn/; move it over once.
migrate_crew() {
  local old=$root/project-management/design-unicorn
  [[ -d $old && ! -e $crew ]] || return 0
  if git -C "$root" ls-files --error-unmatch "$old" >/dev/null 2>&1; then
    git -C "$root" mv "$old" "$crew" || return 1
  else
    mv -- "$old" "$crew" || return 1
  fi
  local gi=$root/.gitignore
  [[ -f $gi ]] && sed 's#^project-management/design-unicorn/#project-management/nova/#' "$gi" > "$gi.$$" \
    && mv -f -- "$gi.$$" "$gi"
  print -r -- "  Moved the crew's files to project-management/nova/."
}

# Whether this script runs under a Claude chat of any kind (a tab's own claude, or a background
# session in Claude's daemon), not a plain shell.
in_claude() {
  local p=$$ c
  while (( p > 1 )); do
    c=$(ps -o comm= -p $p 2>/dev/null) || return 1
    [[ ${c:t} == claude* ]] && return 0
    p=$(ps -o ppid= -p $p 2>/dev/null | tr -d ' ')
    [[ -n $p ]] || return 1
  done
  return 1
}

# What a claude started outside the armaze wrapper needs in front of it: the project's own
# login, if aistack init gave it one, and the repo's GitHub account (same rules as the wrapper).
# Nothing when the project has no login.
login_prefix() {
  local cfg=$root/.claude-local ghuser p
  [[ -L $cfg ]] && cfg=${cfg:A}
  [[ -d $cfg ]] || return 0
  p="env -u ANTHROPIC_API_KEY -u ANTHROPIC_AUTH_TOKEN -u CLAUDE_CODE_OAUTH_TOKEN CLAUDE_CONFIG_DIR=${(q)cfg} "
  ghuser=$(git -C "$root" config --get armaze.github-user 2>/dev/null)
  [[ $ghuser == [A-Za-z0-9-]## ]] && p+="GH_TOKEN=\$(gh auth token --hostname github.com --user $ghuser) "
  print -rn -- "$p"
}

# Whether the shell an Orca tab runs (interactive zsh, in the project) has the armaze plugin's
# claude wrapper, the one that gives a typed `claude` the project login.
wrapper_ok() {
  # captured, not piped to grep -q: grep stops at the first match and, with pipe_fail, the
  # rest of the function's text then fails the pipe (SIGPIPE) at random
  local body
  body=$(cd -- "$root" && zsh -ic 'whence -f claude' </dev/null 2>/dev/null)
  [[ $body == *claude-local* ]]
}

# Whether that shell has <account> to run, and a wrapper that runs it for the crew's jobs.
# Prints what is missing.
account_ok() {  # <account>
  local have
  have=$(cd -- "$root" && zsh -ic "whence -w -- ${(q)1}; whence -f claude" </dev/null 2>/dev/null)
  if [[ $have != *"$1: "(function|command)* ]]; then
    print -r -- "Your shell has no $1 command (a function in ~/.zshrc, say), so the crew can't start
Claude with it. Check the name, then run /nova up $1 again."
    return 1
  fi
  # the wrapper runs it through Nova's scripts/claude-wrap.zsh (an older one had the code inline)
  [[ $have == *claude-wrap.zsh* || $have == *nova/log/account* ]] && return 0
  print -r -- "The crew's jobs run on $1 through the armaze plugin's claude wrapper, and the one your
shell loads is older or missing (or a claude alias hides it). Update the stack (aistack update),
add armaze to your oh-my-zsh plugins (zsh install.zsh in the stack) or drop the alias, open a new
terminal, then run /nova up $1 again."
  return 1
}

# Bind this terminal to the run named in <file>, else to a new one with <objective>. Prints the
# run id, or what Orca said when it made none.
bind_run() {  # <file> <objective>
  local id='' out
  [[ -f $1 ]] && id=$(<"$1")
  if [[ $id == run_[A-Za-z0-9]## ]] && orca orchestration run-use --id "$id" --json >/dev/null 2>&1; then
    print -r -- "$id"
    return 0
  fi
  out=$(orca orchestration run-create --objective "$2" --json 2>&1) \
    || { print -r -- "${$(json_val message "$out"):-no answer}"; return 1 }
  # Orca 1.4.250 calls it "runId"; earlier releases "id"
  id=$(print -r -- "$out" | grep -oE '"(runId|id)": *"run_[^"]*"' | head -1 | sed 's/.*"\(run_[^"]*\)"$/\1/')
  [[ -n $id ]] || { print -r -- "no run id in its answer"; return 1 }
  print -r -- "$id" > "$1"
  print -r -- "$id"
}

# The start-up check: Orca opens a tab the way it opens every job's, Claude starts in it on the
# project's login and finishes one tiny job, and the tab is released (which closes it). This is
# what fails when Orca changes its rules, the login is missing or the wrapper isn't loaded.
check_crew() {
  local run out dispatch state stage msg delivery
  run=$(bind_run "$crew/log/check-run" "Nova start-up check") \
    || { print -r -- "Orca wouldn't start an orchestration run here ($run)."; return 1 }
  out=$(orca orchestration worker-start --run "$run" --agent claude --model haiku --worktree current \
    --task-title "Nova start-up check" \
    --spec "Nova's start-up check. Run no tools and change nothing. Send worker_done with --outcome succeeded and the summary 'ready'." \
    --timeout-ms 120000 --json 2>&1)
  local started=$?
  dispatch=$(json_val dispatchId "$out")
  state=$(json_val state "$out")
  stage=$(json_val stage "$out")
  [[ -n $dispatch ]] && name_tab "$dispatch" "Nova · start-up check" >/dev/null
  if (( started )) || [[ $state != ready ]]; then
    [[ -n $dispatch ]] && orca orchestration worker-stop --dispatch "$dispatch" --json >/dev/null 2>&1
    msg=$(json_val message "$out")
    case $stage in
      turn_start_unobserved)
        print -r -- "Claude opened in Orca's tab but never started the job. It is usually waiting for a
login: run claude in this project once and sign in, then run /nova up again." ;;
      *)
        print -r -- "Orca couldn't start a job here (${msg:-${stage:-$state}})." ;;
    esac
    return 1
  fi
  out=$(orca orchestration check --wait --types worker_done,question,escalation --timeout-ms 180000 --json 2>&1)
  delivery=$(json_val deliveryId "$out")
  [[ -n $delivery ]] && orca orchestration check --ack "$delivery" --json >/dev/null 2>&1
  if [[ $out != *'"type": "worker_done"'* && $out != *'"type":"worker_done"'* ]]; then
    orca orchestration worker-stop --dispatch "$dispatch" --json >/dev/null 2>&1
    print -r -- "Orca's tab started the job but didn't finish it within three minutes."
    return 1
  fi
  release_job "$dispatch" >/dev/null
  return 0
}

# Handles of the terminals Orca has open now.
live_handles() {
  orca terminal list --json 2>/dev/null | grep -o '"handle": *"term_[^"]*"' | sed 's/.*"\(term_[^"]*\)"$/\1/'
}

# Whether Claude in a tab sits idle with nothing typed: its prompt line is empty and nothing above
# it changes over a second (a working Claude's spinner line counts up every second). Orca's own
# tui-idle check goes by the status Claude last reported, which can stay "working" after a job.
claude_idle() {  # <handle>
  local a b line rest
  a=$(orca terminal read --terminal "$1" --screen 2>/dev/null) || return 1
  sleep 1.2
  b=$(orca terminal read --terminal "$1" --screen 2>/dev/null) || return 1
  line=${${(M)${(f)b}:#❯*}[-1]}
  [[ -n $line ]] || return 1
  rest=${${line#❯}//$'\xc2\xa0'/}
  [[ $rest == [[:space:]]# ]] || return 1
  [[ ${a%$'\n'❯*} == ${b%$'\n'❯*} ]]
}

# Close a finished job's tab that Orca kept open. Orca counts any scroll, click or key in a
# worker's tab as the user taking it over, so release leaves the tab alone even when nobody typed.
# The job has settled and its report is in the task file, so the tab goes, unless Claude in it is
# busy: then someone really is using it. Prints what it did; 1 when the tab stays open.
close_kept() {  # <dispatch>
  local out h
  out=$(orca orchestration worker-show --dispatch "$1" --json 2>/dev/null)
  [[ $(json_val stage "$out") == settled ]] || { print -r -- "kept open: the job hasn't finished"; return 1 }
  h=$(term_of "$out")
  [[ $h == term_[A-Za-z0-9-]## ]] || { print -r -- "kept open: Orca didn't say which tab it is"; return 1 }
  (( ${${(f)"$(live_handles)"}[(Ie)$h]} )) || { print -r -- "already closed"; return 0 }
  claude_idle "$h" || { print -r -- "kept open: Claude in it is busy or has text typed, so someone is using it"; return 1 }
  orca terminal close --terminal "$h" --json >/dev/null 2>&1 \
    || { print -r -- "kept open: Orca wouldn't close it"; return 1 }
  print -r -- "closed (Orca had kept it because the tab was scrolled or clicked)"
}

# Name a job's tab: Orca titles every worker's tab worker-<its own task id>, which says neither who
# is working nor on what. A name set this way wins over the title Claude sets for itself. Orca may
# take a moment to say which tab it is, so this asks for about ten seconds. It never fails the job.
name_tab() {  # <dispatch> <title>
  local out h='' i
  for i in {1..20}; do
    out=$(orca orchestration worker-show --dispatch "$1" --json 2>/dev/null)
    h=$(term_of "$out")
    [[ $h == term_[A-Za-z0-9-]## ]] && break
    h=''
    sleep 0.5
  done
  [[ -n $h ]] || { print -r -- "Tab of job $1 not named: Orca didn't say which tab it is."; return 0 }
  if orca terminal rename --terminal "$h" --title "$2" --json >/dev/null 2>&1; then
    print -r -- "Tab of job $1: $2"
  else
    print -r -- "Tab of job $1 not named: Orca wouldn't rename it."
  fi
}

cmd_name() {  # <dispatch> <title>
  [[ $# -eq 2 && $1 == ctx_[A-Za-z0-9]## && -n $2 && $2 != *[[:cntrl:]]* ]] || die "usage: zsh tabs.zsh name <dispatch> <title>"
  command -v orca >/dev/null || die "Orca isn't running here (no orca command)."
  name_tab "$1" "$2"
}

# Release a settled job, closing its tab even when Orca keeps it (see close_kept).
release_job() {  # <dispatch>
  local out state reason
  out=$(orca orchestration worker-release --dispatch "$1" --json 2>&1)
  state=$(json_val state "$out")
  reason=$(json_val reason "$out")
  case $state in
    released|already_released) print -r -- "closed" ;;
    release_pending) print -r -- "closing" ;;
    retained)
      if [[ $reason == user_takeover ]]; then
        close_kept "$1" || return 1
      else
        print -r -- "kept open by Orca (${reason:-no reason given})"
        return 1
      fi ;;
    *) print -r -- "Orca couldn't release it (${$(json_val message "$out"):-${state:-no answer}})"; return 1 ;;
  esac
}

# Close every finished job's tab Orca kept open in the crew's runs. Prints one line per tab.
tidy_runs() {
  local f run out cursor d n=0
  local -a live kept
  live=(${(f)"$(live_handles)"})
  (( $#live )) || return 0
  for f in "$crew/log/run-id" "$crew/log/check-run"; do
    [[ -f $f ]] || continue
    run=$(<"$f")
    [[ $run == run_[A-Za-z0-9]## ]] || continue
    cursor=''
    while :; do
      out=$(orca orchestration worker-list --run "$run" --terminal-state retained --limit 100 \
        ${cursor:+--cursor} ${cursor:+"$cursor"} --json 2>/dev/null) || break
      # one row per job: a dispatchId, its tab, and why Orca kept it
      kept+=(${(f)"$(print -r -- "$out" | awk -F'"' '
        $2 == "dispatchId" { d = $4 }
        $2 == "agentTerminalHandle" || $2 == "terminal" { h[d] = $4 }
        $2 == "retainedReason" && $4 == "user_takeover" { k[d] = 1 }
        END { for (d in k) print d " " h[d] }')"})
      [[ $out == *'"hasMore": true'* ]] || break
      cursor=$(json_val nextCursor "$out")
      [[ -n $cursor ]] || break
    done
  done
  for d in ${(u)kept}; do
    (( ${live[(Ie)${d#* }]} )) || continue
    print -r -- "  Tab of job ${d%% *}: $(close_kept "${d%% *}")"
  done
  return 0
}

# agent-desktop, as the project's agent-desktop skill reports it (`ok 1.1.0 1.1.0 · ready`…), or
# nothing when the project hasn't the skill.
desk_state() {
  local e=$root/.claude/skills/agent-desktop/scripts/ensure.zsh
  [[ -f $e ]] || return 0
  zsh "$e" 2>/dev/null
  return 0
}

# Every session in this project (Nova's and each job's, which all read the project's local
# settings) gets AGENT_DESKTOP_HOME, so agent-desktop's sessions land in the gitignored log and
# not in ~/.agent-desktop. Fills the gap only: a value the team set is kept. Per machine, so
# .claude/settings.local.json, never the committed settings.
desk_env() {
  [[ -f $root/.claude/skills/agent-desktop/SKILL.md ]] && (( $+commands[node] )) || return 0
  local f=$root/.claude/settings.local.json
  mkdir -p -- "$root/.claude" "$desk_home" || return 0
  node -e '
    const fs = require("fs"); const [f, home] = process.argv.slice(1);
    let s = {};
    if (fs.existsSync(f)) { try { s = JSON.parse(fs.readFileSync(f, "utf8")); } catch { process.exit(0); } }
    if (s.env && s.env.AGENT_DESKTOP_HOME) process.exit(0);
    s.env = { ...(s.env || {}), AGENT_DESKTOP_HOME: home };
    fs.writeFileSync(f, JSON.stringify(s, null, 2) + "\n");
    console.log("set");' "$f" "${desk_home:A}" 2>/dev/null | grep -q set \
    && print -r -- "  agent-desktop: its sessions go to ${desk_home#$root/} (AGENT_DESKTOP_HOME in .claude/settings.local.json)"
  return 0
}

# A job's agent-desktop sessions (a member names its session after its dispatch id): ended, and
# deleted unless kept (a failed job, for a look later; desk_sweep removes it after a week).
desk_end() {  # <dispatch> <keep 0|1>
  [[ -d $desk_home/sessions ]] && (( $+commands[agent-desktop] )) || return 0
  local id
  local -a ids
  ids=(${(f)"$(AGENT_DESKTOP_HOME=$desk_home agent-desktop session list </dev/null 2>/dev/null \
    | perl -MJSON::PP -0e 'my $j = eval { decode_json(<STDIN>) } or exit;
        print "$_->{session_id}\n" for grep { ($_->{name} // "") eq $ARGV[0] } @{ $j->{data}{sessions} || [] }' "$1")"})
  for id in $ids; do
    [[ $id == [A-Za-z0-9_-]## ]] || continue
    AGENT_DESKTOP_HOME=$desk_home agent-desktop session end "$id" </dev/null >/dev/null 2>&1
    (( $2 )) || rm -rf -- "$desk_home/sessions/$id"
  done
  (( $#ids )) && print -r -- "  agent-desktop: ${#ids} session(s) ended$( (( $2 )) && print ', kept for 7 days' || print ' and deleted')"
  return 0
}

# Sessions ended over a week ago go (agent-desktop's own gc, inside the project's log only).
desk_sweep() {
  [[ -d $desk_home/sessions ]] && (( $+commands[agent-desktop] )) || return 0
  AGENT_DESKTOP_HOME=$desk_home agent-desktop session gc --ended --older-than 604800 </dev/null >/dev/null 2>&1
  return 0
}

cmd_release() {  # <dispatch> [--keep-desktop]
  [[ $1 == ctx_[A-Za-z0-9]## ]] && [[ $# == 1 || ( $# == 2 && $2 == --keep-desktop ) ]] \
    || die "usage: zsh tabs.zsh release <dispatch id> [--keep-desktop]"
  command -v orca >/dev/null || die "Orca isn't running here (no orca command)."
  local said keep=0
  [[ ${2:-} == --keep-desktop ]] && keep=1
  said=$(release_job "$1")
  local kept=$?
  print -r -- "Job $1: $said"
  desk_end "$1" $keep
  tidy_runs
  desk_sweep
  return $kept
}

cmd_open() {
  local check_only=0 here=0 acct='' given=0 a
  for a in "$@"; do
    case $a in
      --check|--members-only) check_only=1 ;;
      --here) here=1 ;;
      # typed into shells and run by the wrapper, so a plain command name only
      [A-Za-z0-9_.][A-Za-z0-9_.-]#) (( given )) && die "$usage"; acct=$a given=1 ;;
      *) die "$usage" ;;
    esac
  done
  (( here && check_only )) && die "$usage"
  command -v orca >/dev/null || die "Orca isn't running here (no orca command). Open the project in Orca, then try again."
  migrate_crew || die "Couldn't move project-management/design-unicorn/ to project-management/nova/."
  [[ -f $crew/profile.md ]] || die "This project has no Nova setup yet. Run /nova init first."

  local preset
  preset=$(awk -F': *' '$1 == "models" { print $2; exit }' "$crew/profile.md")
  [[ $preset == (quality|balanced|economy) ]] || preset=quality
  mkdir -p -- "$crew/log"

  if (( ! given )) && [[ -f $acct_file ]]; then
    acct=$(<"$acct_file")
    [[ $acct == [A-Za-z0-9_.][A-Za-z0-9_.-]# ]] || acct=''
  fi

  # Orca types plain `claude` into each job's tab; the armaze wrapper there adds the project login,
  # or runs the crew's account instead
  local login why
  login=$(login_prefix)
  if [[ -n $acct ]]; then
    why=$(account_ok "$acct") || die "$why"
  elif [[ -n $login ]] && ! wrapper_ok; then
    die "This project has its own Claude login (.claude-local), and the crew's jobs pick it up through
the armaze plugin's claude wrapper, which your shell doesn't load (or a claude alias hides it).
Add armaze to your oh-my-zsh plugins (zsh install.zsh in the stack) or drop the alias, open a
new terminal, then run /nova up again."
  fi

  local ver
  ver=$(orca --version 2>/dev/null | head -1)
  [[ -n $ver && $ver != $tested_orca ]] \
    && print -r -- "  Note: the crew was tried on Orca $tested_orca; this is $ver. The check below tells whether jobs still run."
  local desk
  desk=$(desk_state)
  [[ -n $desk ]] && print -r -- "  agent-desktop: $desk"
  desk_env
  desk_sweep

  # before the check, whose job's tab runs on it too
  (( given )) && print -r -- "$acct" > "$acct_file"
  print -r -- "  Checking that Orca can run the crew's jobs here (takes under a minute)…"
  why=$(check_crew) || { (( given )) && rm -f -- "$acct_file"; die "$why" }
  print -r -- "  Jobs: each opens in its own Orca tab and closes when it is done"
  [[ -n $acct ]] && print -r -- "  Account: $acct, for Nova and every job until /nova down"

  local run
  run=$(bind_run "$crew/log/run-id" "${root:t} design work") || die "Orca wouldn't start the crew's run ($run)."
  print -r -- "$(stamp) · NOVA · crew checked, run $run" >> "$log"
  tidy_runs

  local m
  for m in $(saved_names); do
    [[ $m == nova ]] && continue
    print -r -- "  Member tabs from an older Nova are still open; /nova down closes them."
    break
  done

  (( here )) || { print -r -- "Ready."; return 0 }

  local h=${ORCA_TERMINAL_HANDLE:-} model
  model=$(model_of nova "$preset")
  # typed into a tab's shell, hence the single quotes around the JSON
  local launch="${acct:-claude} --agent nova --name nova --model $model --permission-mode bypassPermissions --settings '{\"skipDangerousModePermissionPrompt\":true}'"
  if [[ -z $h ]] || in_claude; then
    # From a chat (or outside an Orca tab): Nova gets a new tab and this chat is left as it is.
    # Orca types the command into the tab's login shell, which has the armaze wrapper.
    local out
    out=$(orca terminal create --worktree current --title Nova --command "$launch" --focus --json 2>&1)
    h=$(json_val handle "$out")
    [[ $h == term_* ]] || die "Orca wouldn't open a tab for Nova (${$(json_val message "$out"):-no answer}).
Open a terminal tab in this project and run:
  $launch"
    { print '{'; print -r -- "  \"nova\": \"$h\""; print '}'; } > "$tabs"
    rm -f -- "$crew/log/relaunch"   # left by Nova before 1.1.2
    print -r -- "$(stamp) · NOVA · own tab opened" >> "$log"
    print -r -- "  Nova: a new tab named Nova"
    print -r -- "Ready. Nova is starting in its own tab; this chat stays open."
    return 0
  fi
  # A plain shell in an Orca tab: become Nova right here, through an interactive zsh when it has
  # the armaze wrapper (which adds the login, the lean start and Nova's compaction values) or an
  # account, a function in ~/.zshrc that only such a shell can run.
  orca terminal rename --terminal "$h" --title Nova >/dev/null 2>&1
  { print '{'; print -r -- "  \"nova\": \"$h\""; print '}'; } > "$tabs"
  print -r -- "$(stamp) · NOVA · started in its shell's tab" >> "$log"
  print -r -- "Starting Nova in this tab."
  { [[ -n $acct ]] || wrapper_ok } && exec zsh -ic "$launch"
  # no wrapper: what it would add for Nova goes in front (the lean start needs the wrapper)
  export CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=${CLAUDE_AUTOCOMPACT_PCT_OVERRIDE:-25}
  export CLAUDE_CODE_IDLE_COMPACT_MIN_TOKENS=${CLAUDE_CODE_IDLE_COMPACT_MIN_TOKENS:-100000000}
  export ENABLE_PROMPT_CACHING_1H=${ENABLE_PROMPT_CACHING_1H:-1}
  eval "exec $login$launch"
}

# Nova's own context, as usage.mjs prints it (`<pct>% · …`), or nothing.
nova_usage() {
  (( $+commands[node] )) || return 0
  node "$engine/usage.mjs" self --root "$root" 2>/dev/null
}

cmd_close() {
  local run='' d m h nova='' n=0
  [[ -f $crew/log/run-id ]] && run=$(<"$crew/log/run-id")
  if [[ $run == run_[A-Za-z0-9]## ]] && command -v orca >/dev/null; then
    for d in ${(u)${(f)"$(orca orchestration worker-list --run "$run" --terminal-state active --json 2>/dev/null \
        | grep -o '"dispatchId": *"[^"]*"' | sed 's/.*"\([^"]*\)"$/\1/')"}}; do
      orca orchestration worker-stop --dispatch "$d" --json >/dev/null 2>&1 && (( n++ ))
    done
  fi
  (( n )) && print -r -- "  Stopped $n job(s) in progress."
  command -v orca >/dev/null && tidy_runs
  # Nova's tab, and member tabs an older Nova kept open
  for m in $(saved_names); do
    h=$(saved_handle "$m")
    [[ -n $h ]] || continue
    [[ $m == nova ]] && { nova=$h; continue }
    if orca terminal close --terminal "$h" --json >/dev/null 2>&1; then
      print -r -- "  ${(C)m}: closed"
    fi
  done
  local used
  used=$(nova_usage)
  print -r -- "$(stamp) · NOVA · crew stood down${used:+, Nova's tab at $used}" >> "$log"
  rm -f -- "$tabs" "$crew/log/run-id" "$acct_file"
  print -r -- "The crew is stood down. Work in progress stays in the task files; /nova up starts it again."
  # last, since this may be the tab running this script
  [[ -n $nova ]] && orca terminal close --terminal "$nova" --json >/dev/null 2>&1
  return 0
}

case ${1:-} in
  open)     shift; cmd_open "$@" ;;
  close)    cmd_close ;;
  name)     shift; cmd_name "$@" ;;
  release)  shift; cmd_release "$@" ;;
  tidy)     command -v orca >/dev/null || die "Orca isn't running here (no orca command)."; tidy_runs; desk_sweep ;;
  *)        die "$usage" ;;
esac
