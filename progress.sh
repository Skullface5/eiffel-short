#!/usr/bin/env bash
# eiffel-progress — one-line render status, meant to be run (or looped) every minute.
#   ./progress.sh            one snapshot
#   ./progress.sh --watch    refresh every 60 s until the run finishes
set -euo pipefail
REPO=Skullface5/eiffel-short

snap() {
  local run
  run=$(gh run list -R "$REPO" -w render.yml -L1 --json databaseId,status,conclusion,createdAt,url,displayTitle 2>/dev/null) || { echo "no runs yet"; return; }
  local id stat concl url
  id=$(echo "$run"   | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d[0]["databaseId"] if d else "")')
  [ -z "$id" ] && { echo "$(date +%H:%M:%S)  no runs yet"; return; }
  stat=$(echo "$run"  | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d[0]["status"])')
  concl=$(echo "$run" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d[0]["conclusion"] or "-")')
  url=$(echo "$run"   | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d[0]["url"])')
  # count finished chunk jobs
  local jobs done total
  jobs=$(gh run view "$id" -R "$REPO" --json jobs 2>/dev/null || echo '{"jobs":[]}')
  total=$(echo "$jobs" | python3 -c 'import sys,json;print(sum(1 for j in json.load(sys.stdin)["jobs"] if j["name"].startswith("chunks")))')
  done=$(echo "$jobs"  | python3 -c 'import sys,json;print(sum(1 for j in json.load(sys.stdin)["jobs"] if j["name"].startswith("chunks") and j["status"]=="completed"))')
  printf '%s  %s/%s  %s%s  %s\n' "$(date +%H:%M:%S)" "$done" "$total" "$stat" "$([ "$concl" != "-" ] && echo " ($concl)" || echo "")" "$url"
}

if [ "${1:-}" = "--watch" ]; then
  while :; do
    line=$(snap); echo "$line"
    case "$line" in *" (success)"|*" (failure)"|*" (cancelled)") break;; esac
    sleep 60
  done
else
  snap
fi
