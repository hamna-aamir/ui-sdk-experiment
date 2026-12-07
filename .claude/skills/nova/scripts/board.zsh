#!/usr/bin/env zsh
# The Nova board as a web page. /nova board runs `open`; /nova init runs `deploy` when the team
# wants it online.
#
#   zsh board.zsh open     build board.json and serve the local board (view only); prints its address
#   zsh board.zsh stop     stop this project's local board
#   zsh board.zsh deploy   put the board on Vercel (first run: project, Neon database, secret); prints the team link
#
# The app lives once in the stack (tools/nova-board in $ARMAZE_STACK_DIR, else ~/armaze-ai-stack). It is built
# once per version of the app and served with `next start`, so several projects can each run their own.
emulate -R zsh
setopt pipe_fail extended_glob typeset_silent

die() { print -r -- "$*" >&2; exit 1 }

here=${0:A:h}
root=$(git rev-parse --show-toplevel 2>/dev/null) || root=$PWD
crew=$root/project-management/nova
engine=$here/../engine/board.mjs
app=${ARMAZE_STACK_DIR:-$HOME/armaze-ai-stack}/tools/nova-board
state=$crew/log/board-server

[[ -f $crew/profile.md ]] || die "This project has no Nova setup yet. Run /nova init first."
command -v node >/dev/null || die "The board needs Node (18 or later)."

# The app's version: the last commit that touched it, else its package-lock (a copy that isn't a checkout).
app_stamp() {
  git -C "$app" log -1 --format=%H -- . 2>/dev/null || shasum "$app/package-lock.json" 2>/dev/null | cut -d' ' -f1
}

ensure_built() {
  [[ -f $app/package.json ]] || die "The board app isn't in the stack ($app). Update the stack: aistack update."
  command -v npm >/dev/null || die "The board needs npm."
  if [[ ! -d $app/node_modules ]]; then
    print -r -- "  Installing the board's packages (once, about a minute)…"
    npm --prefix "$app" ci --no-audit --no-fund >/dev/null 2>&1 || die "npm ci failed in $app."
  fi
  local stamp
  stamp=$(app_stamp)
  if [[ ! -f $app/.next/BUILD_ID || $(cat "$app/.next/nova-stamp" 2>/dev/null) != $stamp ]]; then
    print -r -- "  Building the board (once per version)…"
    npm --prefix "$app" run build >"$crew/log/board-build.log" 2>&1 \
      || die "The board didn't build; see project-management/nova/log/board-build.log."
    print -r -- "$stamp" > "$app/.next/nova-stamp"
  fi
}

free_port() {
  node -e 'const s=require("net").createServer();s.listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close()})'
}

alive() {  # <pid> <port>
  kill -0 "$1" 2>/dev/null && curl -fsS -o /dev/null --max-time 2 "http://127.0.0.1:$2/" 2>/dev/null
}

cmd_open() {
  mkdir -p -- "$crew/log"
  node "$engine" build --root "$root" || exit 1
  local pid port
  if [[ -f $state ]]; then
    read -r pid port < "$state"
    if [[ -n $pid && -n $port ]] && alive "$pid" "$port"; then
      print -r -- "Board: http://localhost:$port"
      return 0
    fi
  fi
  ensure_built
  port=$(free_port) || die "Couldn't find a free port."
  NOVA_BOARD_FILE=$crew/board.json NOVA_PROJECT_DIR=$root PORT=$port \
    nohup "$app/node_modules/.bin/next" start "$app" --port "$port" --hostname 127.0.0.1 \
    >>"$crew/log/board-server.log" 2>&1 &!
  pid=$!
  print -r -- "$pid $port" > "$state"
  local i
  for i in {1..60}; do
    alive "$pid" "$port" && { print -r -- "Board: http://localhost:$port"; return 0 }
    kill -0 "$pid" 2>/dev/null || break
    sleep 0.5
  done
  die "The board didn't start; see project-management/nova/log/board-server.log."
}

cmd_stop() {
  local pid port
  [[ -f $state ]] && read -r pid port < "$state"
  if [[ -n $pid ]] && kill "$pid" 2>/dev/null; then print -r -- "Stopped the board."; else print -r -- "The board wasn't running."; fi
  rm -f -- "$state"
}

# The hosted board: one Vercel project per repo, deployed from a copy under log/ so each project
# keeps its own .vercel link. The secret only ever lives in log/hosting.json and Vercel.
cmd_deploy() {
  command -v vercel >/dev/null || die "Install the Vercel CLI first: npm i -g vercel, then vercel login."
  vercel whoami >/dev/null 2>&1 || die "Log in to Vercel first: vercel login."
  [[ -f $app/package.json ]] || die "The board app isn't in the stack ($app). Update the stack: aistack update."
  command -v rsync >/dev/null || die "Deploying needs rsync."

  local slug name copy hosting secret url
  slug=${${(L)root:t}//[^a-z0-9]##/-}
  name=nova-board-${slug:0:40}
  copy=$crew/log/board-deploy
  hosting=$crew/log/hosting.json
  mkdir -p -- "$copy"
  rsync -a --delete --exclude node_modules --exclude .next --exclude .vercel --exclude next-env.d.ts "$app/" "$copy/" \
    || die "Couldn't copy the board app."

  if [[ ! -f $copy/.vercel/project.json ]]; then
    print -r -- "  Linking Vercel project $name…"
    vercel project create "$name" --non-interactive >/dev/null 2>&1   # fine when it exists already
    vercel link --yes --project "$name" --cwd "$copy" --non-interactive >/dev/null 2>&1 \
      || die "Couldn't link the Vercel project $name. Run: vercel link --project $name --cwd ${copy/#$HOME/~}"
  fi

  if [[ -f $hosting ]]; then
    secret=$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).secret||"")' "$hosting")
  fi
  if [[ -z $secret ]]; then
    secret=$(node -e 'console.log(require("crypto").randomBytes(32).toString("base64url"))')
    print -r -- "  Setting the board's secret…"
    vercel env add NOVA_SECRET production --value "$secret" --sensitive --force --yes --cwd "$copy" --non-interactive >/dev/null 2>&1 \
      || die "Couldn't set NOVA_SECRET on $name."
  fi

  if ! vercel env ls production --cwd "$copy" 2>/dev/null | grep -q DATABASE_URL; then
    print -r -- "  Adding a Neon Postgres database…"
    vercel integration add neon --cwd "$copy" --environment production --no-env-pull --non-interactive >/dev/null 2>&1 \
      || die "Couldn't add the Neon database. Run it yourself (it may ask you to accept Neon's terms): vercel integration add neon --cwd ${copy/#$HOME/~}  Then run this again."
  fi

  print -r -- "  Deploying…"
  local out
  out=$(vercel deploy --prod --yes --cwd "$copy" --non-interactive 2>&1) || die "The deploy failed: ${${(f)out}[-1]}"
  url=$(vercel project inspect "$name" --cwd "$copy" 2>/dev/null | grep -oE 'https://[a-z0-9.-]+\.vercel\.app' | head -1)
  [[ -n $url ]] || url=https://$name.vercel.app

  node -e 'require("fs").writeFileSync(process.argv[1], JSON.stringify({url: process.argv[2], secret: process.argv[3], project: process.argv[4]}, null, 2) + "\n", {mode: 0o600})' \
    "$hosting" "$url" "$secret" "$name"
  node "$engine" build --root "$root" >/dev/null && node "$engine" push --root "$root" || die "Deployed, but the first push failed."
  print -r -- "Online: $url"
  # The team link is a standing link: a new one stops the old. Make one only on the first deploy;
  # a redeploy keeps the saved one (log/links.json), so the links people have keep working.
  local saved
  saved=$(node -e 'try{const j=require(process.argv[1]);if(j.team)console.log(j.team)}catch{}' "$crew/log/links.json" 2>/dev/null)
  if [[ -n $saved ]]; then
    print -r -- "Team link (unchanged): $saved"
  else
    node "$engine" link --team --root "$root"
  fi
}

case ${1:-} in
  open)   cmd_open ;;
  stop)   cmd_stop ;;
  deploy) cmd_deploy ;;
  *)      die "usage: zsh board.zsh open | stop | deploy" ;;
esac
