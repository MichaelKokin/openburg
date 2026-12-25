#!/bin/bash
# запустить айфон, открыть игру, мерить память; потом то же в Сафари самого Мака
cd "$(dirname "$0")"; O=$PWD/out; rm -rf $O; mkdir -p $O; L=$O/zhurnal.txt; : > $L; G=$(cd ../${2:-game} && pwd)
T(){ perl -e 'alarm shift; exec @ARGV' "$@" < /dev/null; }
X=$(ls -d /Applications/Xcode_2[67]*.app 2>/dev/null | sort -V | tail -1); [ -n "$X" ] && sudo xcode-select -s "$X/Contents/Developer"
{ sw_vers; sysctl -n machdep.cpu.brand_string hw.memsize hw.ncpu; echo "xcode $X"; } > $O/mac.txt 2>&1
ID=$(xcrun simctl list devices available | grep -E "iPhone 1[678] Pro \(" | tail -1 | grep -oE "[0-9A-F-]{36}"); [ -z "$ID" ] && ID=$(xcrun simctl list devices available | grep iPhone | tail -1 | grep -oE "[0-9A-F-]{36}")
xcrun simctl list devices available | grep "$ID" >> $O/mac.txt; grep -qE '^i' zapusk.txt && { xcrun simctl boot $ID; T 240 xcrun simctl bootstatus $ID -b | tail -2; }
python3 srv.py "$G" "$L" < /dev/null & SRV=$!; sleep 2
enc(){ python3 -c 'import sys,urllib.parse as u;print(u.quote(sys.argv[1],safe="=&,"))' "$1"; }
# память всех процессов Сафари примерно раз в секунду: top никого не останавливает
echo - > /tmp/m; ( while :; do echo "== $(date +%s) $(cat /tmp/m)"; ps -axo pid=,command= | grep -E "WebKit\.(WebContent|GPU)|SimMetalHost|MTLSim|MobileSafari|backboardd" | grep -v "grep" | sed -E 's/^ *([0-9]+) .*(WebContent|WebKit\.GPU|SimMetalHost|MTLSim[A-Za-z]*|MobileSafari|backboardd).*/\1 \2/' | sort -u > /tmp/pids; T 15 top -l 1 -stats pid,mem,purg,cmprs,cpu | awk 'NR==FNR{n[$1]=$2;next} ($1 in n){print n[$1],$0}' /tmp/pids -; sleep .2; done ) > $O/top.txt 2>/dev/null < /dev/null & TP=$!
shot(){ ( if [ $2 = ios ]; then T 25 xcrun simctl io $ID screenshot --type=jpeg /tmp/$1.jpg; else T 12 screencapture -x -t jpg /tmp/$1.jpg; fi; [ -s /tmp/$1.jpg ] && T 10 sips -Z 900 -s formatOptions 55 /tmp/$1.jpg --out $O/$1.jpg ) >/dev/null 2>&1 & }
run(){ # метка, адрес, предел секунд, ios|mac
  local M=$1 S=$(date +%s) was=0 k; local U="http://localhost:8000/$([ $4 = mac ] && echo okno)?m=$1&fps&$(enc "$2")"; echo "$M" > /tmp/m
  if [ $4 = ios ]; then T 20 xcrun simctl terminate $ID com.apple.mobilesafari 2>/dev/null; sleep 2; T 60 xcrun simctl openurl $ID "$U"; else T 5 pkill -x Safari; sleep 2; T 20 open -a Safari "$U&coarse"; fi
  while [ $(( $(date +%s) - S )) -lt $3 ]; do k=$(grep -c "$M .*ВОШЛИ" $L); [ "$k" != "$was" ] && { was=$k; echo "$M вошли-$k" > /tmp/m; shot $M-$k $4; }; grep -q "ГОТОВО $M" $L && break; sleep 1; done
  echo "$M конец" > /tmp/m; shot $M-konec $4; sleep 3
  # по полочкам: самый тяжёлый процесс страницы и видеопроцесс
  for p in $(grep -E "WebContent|WebKit.GPU" /tmp/pids | awk '{print $1}'); do n=$(grep "^$p " /tmp/pids | awk '{print $2}'); { echo "##### $M $n $p"; T 25 sudo footprint -p $p 2>&1 | head -60; } >> $O/podrobno.txt; done; }
while IFS='|' read -r M U <&3; do M=$(echo $M); U=$(echo $U); case "$M" in ''|\#*) continue;; esac; case "$M" in m*) run $M "$U" 150 mac;; *) run $M "$U" 200 ios;; esac; done 3< zapusk.txt
grep -qE '^i' zapusk.txt && T 60 xcrun simctl spawn $ID log show --last 20m --style compact --predicate '(process CONTAINS "WebKit" OR process CONTAINS "Safari") AND (category == "PerformanceLogging" OR category == "MemoryPressure" OR eventMessage CONTAINS[c] "crash" OR eventMessage CONTAINS[c] "exceed" OR eventMessage CONTAINS[c] "context lost" OR eventMessage CONTAINS[c] "unresponsive")' 2>/dev/null | grep -v BackgroundTask | tail -300 | cut -c1-260 > $O/sistema.txt
kill $TP $SRV; true
