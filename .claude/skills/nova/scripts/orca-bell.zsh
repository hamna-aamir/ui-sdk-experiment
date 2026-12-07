#!/usr/bin/env zsh
# A Claude Code hook that rings the terminal bell of the session that ran it, so Orca's
# "Terminal Bell" notification (and its sound) fires. With Orca's "Agent task complete"
# notification off, this is what tells you a Claude tab finished or needs you, and the tabs
# where Nova's crew does its jobs stay quiet, so only Nova reaches you.
# Setup is in the nova skill's README, "Only Nova Notifies".
#
# A crew job is a tab Orca lists as a working job of the project's crew run (tabs.zsh keeps the
# run ids in project-management/nova/log/). Member tabs from before 0.27.0 set NOVA_CREW=1.
# Hooks run without a terminal, so it rings the tty of the nearest ancestor that has one.
emulate -R zsh
setopt extended_glob

cat >/dev/null
[[ -n ${NOVA_CREW:-} ]] && exit 0

if [[ -n ${ORCA_TERMINAL_HANDLE:-} ]] && (( $+commands[orca] )); then
  root=$(git rev-parse --show-toplevel 2>/dev/null) || root=$PWD
  for f in $root/project-management/nova/log/{run-id,check-run}(N); do
    run=$(<"$f")
    [[ $run == run_[A-Za-z0-9]## ]] || continue
    orca orchestration worker-list --run "$run" --terminal-state active --json 2>/dev/null \
      | grep -q "\"$ORCA_TERMINAL_HANDLE\"" && exit 0
  done
fi

p=$PPID tty_name=''
repeat 4; do
  tty_name=$(ps -o tty= -p $p 2>/dev/null)
  tty_name=${tty_name// /}
  [[ -n $tty_name && $tty_name != '??' ]] && break
  p=$(ps -o ppid= -p $p 2>/dev/null)
  p=${p// /}
  [[ -n $p ]] || break
done
[[ -n $tty_name && $tty_name != '??' ]] && print -n '\a' > /dev/$tty_name 2>/dev/null
exit 0
