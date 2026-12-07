#!/usr/bin/env zsh
# Is agent-desktop ready here? Compares the installed CLI with the version the stack tested
# (TOOL, beside this folder) and, on macOS, checks the Accessibility grant of the app this runs in.
#
#   zsh ensure.zsh             one line: <state> <installed> <tested> · <what to do>, then exit 0 when
#                              the crew can use it (ok, newer) and 1 when not (missing, behind, no-permission)
#   zsh ensure.zsh --install   first installs the tested version when it is missing or older (npm i -g)
#
# A newer CLI than the tested one is only noted: the stack's maintainer moves the pin, and members
# get it with aistack update.
emulate -R zsh
setopt pipe_fail extended_glob typeset_silent

here=${0:A:h:h}
tool=$here/TOOL
[[ -f $tool ]] || { print -r -- "error - - · no TOOL file beside $here/scripts"; exit 2 }
get() { awk -v k="$1:" '$1 == k { sub(/^[^:]*:[ \t]*/, ""); print; exit }' "$tool" }
pkg=$(get npm) pin=$(get version)
check=$(get check)
fix="npm i -g $pkg@$pin"

have() {
  (( $+commands[${check%% *}] )) || return 1
  ${=check} </dev/null 2>/dev/null | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | tail -1
}

autoload -Uz is-at-least
state() {
  v=$(have)
  if [[ -z $v ]]; then st=missing
  elif [[ $v == $pin ]]; then st=ok
  elif is-at-least "$pin" "$v"; then st=newer
  else st=behind
  fi
}

state
if [[ ${1:-} == --install && $st == (missing|behind) ]]; then
  (( $+commands[npm] )) || { print -r -- "$st ${v:--} $pin · npm isn't installed; install Node, then: $fix"; exit 1 }
  out=$(npm install -g --no-fund --no-audit "$pkg@$pin" </dev/null 2>&1) \
    || { print -r -- "$st ${v:--} $pin · npm failed (${${(f)out}[-1]}); run: $fix"; exit 1 }
  state
fi

case $st in
  missing) print -r -- "missing - $pin · install it: $fix"; exit 1 ;;
  behind)  print -r -- "behind $v $pin · update it: $fix"; exit 1 ;;
esac
# the macOS grant belongs to the app the CLI runs in (Orca, a terminal), so it is read from here
perm=$(agent-desktop status </dev/null 2>/dev/null | grep -oE '"accessibility":\{"state":"[a-z_]+"' | sed 's/.*"state":"//; s/"$//')
if [[ -n $perm && $perm != granted ]]; then
  print -r -- "no-permission $v $pin · Accessibility is $perm for this app: agent-desktop permissions --guide"
  exit 1
fi
if [[ $st == newer ]]; then print -r -- "newer $v $pin · tried on $pin; carry on"
else print -r -- "ok $v $pin · ready"
fi
