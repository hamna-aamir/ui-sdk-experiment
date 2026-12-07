# Nova's part of the armaze plugin's claude wrapper. It ships with Nova (and with Nova's version),
# so a change here is a Nova release, not an aistack one.
#
# The wrapper (oh-my-zsh/armaze/armaze.plugin.zsh in the stack) sources this file from the
# project's .claude/skills/nova/scripts/ (or your own ~/.claude/skills/nova/scripts/), twice, inside
# its own function, so it reads and sets the wrapper's locals:
#   wrap_phase   early (before the project login is worked out) or late (just before claude starts)
#   wrap_root    the project folder this file was found in ('' when it came from your own skills)
#   own          CLAUDE_CONFIG_DIR as you set it ('' when unset, or when it is Orca's profile)
#   cfg          the project login's config folder, if the project has one (late only)
#   argv, vars   claude's arguments and the VAR=value pairs it runs with
#   note         what the wrapper prints about the run (", lean start")
#   wrap_done    set it (and wrap_status) to end the wrapper here: the call has been made
# Sourced, not run: no emulate here (the wrapper has emulate -L zsh), and only local names.

case $wrap_phase in
  early)
    # While Nova's crew is up on another account (/nova up claude-<name>, kept in its log), claude
    # in the project's Orca tabs, the tabs Orca opens for the crew's jobs among them, runs as it.
    if [[ -n ${ORCA_TERMINAL_HANDLE:-} && -n $wrap_root && -z $own && -z ${ARMAZE_CLAUDE_GLOBAL:-} && -z ${_armaze_account:-} ]]; then
      local nova_acct=''
      [[ -r $wrap_root/project-management/nova/log/account ]] && nova_acct=$(<$wrap_root/project-management/nova/log/account)
      if [[ $nova_acct == [A-Za-z0-9_.]* && $nova_acct != *[^A-Za-z0-9_.-]* ]] && (( $+functions[$nova_acct] || $+commands[$nova_acct] )); then
        [[ -t 2 ]] && print -ru2 -- $'\e[2m'"claude: as $nova_acct, the Nova crew's account"$'\e[0m'
        # the account's own call to claude comes back to the wrapper and must go through plainly
        local _armaze_account=$nova_acct
        "$nova_acct" "${argv[@]}"
        wrap_status=$? wrap_done=1
      fi
    fi
    # Nova, the crew's lead, sends its whole context with every call. Claude Code's compaction at
    # 25% is its one reset, in Orca and elsewhere. Never while idle, and the cache lasts an hour on
    # any login.
    if [[ -z $wrap_done && ( " ${argv[*]} " == *" --agent nova "* || " ${argv[*]} " == *" --agent=nova "* ) ]]; then
      [[ -n ${CLAUDE_AUTOCOMPACT_PCT_OVERRIDE:-} ]] || vars+=(CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=25)
      [[ -n ${CLAUDE_CODE_IDLE_COMPACT_MIN_TOKENS:-} ]] || vars+=(CLAUDE_CODE_IDLE_COMPACT_MIN_TOKENS=100000000)
      [[ -n ${ENABLE_PROMPT_CACHING_1H:-} ]] || vars+=(ENABLE_PROMPT_CACHING_1H=1)
    fi
    ;;
  late)
    # Lean start: Nova itself, or in an Orca tab the crew job Nova primed just before starting it
    # (engine/lean.mjs prints nothing otherwise). Not for -p runs, nor with NOVA_LEAN=0.
    local nova_is='' nova_extra='' nova_l=''
    [[ " ${argv[*]} " == *" --agent nova "* || " ${argv[*]} " == *" --agent=nova "* ]] && nova_is=1
    if [[ -n $wrap_root && ${NOVA_LEAN:-} != 0 && " ${argv[*]} " != *" -p "* && " ${argv[*]} " != *" --print "* ]] \
        && [[ -n $nova_is || ( -n ${ORCA_TERMINAL_HANDLE:-} && -e $wrap_root/project-management/nova/log/lean/next ) ]] \
        && (( $+commands[node] )) \
        && [[ -d $wrap_root/project-management/nova && -r $wrap_root/.claude/skills/nova/engine/lean.mjs ]]; then
      # only the last --settings counts, so the caller's own is folded into the lean one
      local -a nova_pass=() nova_lean=() nova_q=()
      local -i nova_i
      for (( nova_i = 1; nova_i <= $#argv; nova_i++ )); do
        if [[ $argv[nova_i] == --settings ]]; then nova_extra=$argv[nova_i+1]; (( nova_i++ ))
        elif [[ $argv[nova_i] == --settings=* ]]; then nova_extra=${argv[nova_i]#--settings=}
        else nova_pass+=("$argv[nova_i]"); fi
      done
      nova_q=(--root "$wrap_root" --config "${cfg:-${CLAUDE_CONFIG_DIR:-$HOME/.claude}}")
      [[ -n $nova_is ]] && nova_q+=(--role nova)
      [[ -n $nova_extra ]] && nova_q+=(--settings "$nova_extra")
      for nova_l in ${(f)"$(command node "$wrap_root/.claude/skills/nova/engine/lean.mjs" launch "${nova_q[@]}" 2>/dev/null)"}; do
        case $nova_l in
          env$'\t'*) vars+=("${nova_l#env$'\t'}") ;;
          arg$'\t'*) nova_lean+=("${nova_l#arg$'\t'}") ;;
        esac
      done
      if (( $#nova_lean )); then
        argv=("${nova_lean[@]}" "${nova_pass[@]}")
        note="$note, lean start"
      fi
    fi
    ;;
esac
