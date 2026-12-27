#!/bin/bash
# proba.sh ЧАСТЬ ПАПКА_ИГРЫ: открыть страницы из zapusk-ЧАСТЬ.txt в Сафари Мака (m…) или айфона-симулятора (i…), мерить память и паузы
cd "$(dirname "$0")"; Z=zapusk-$1.txt; [ -s $Z ] || { echo "нет $Z"; exit 1; }; O=$PWD/out; rm -rf $O; mkdir -p $O; L=$O/zhurnal.txt; : > $L; G=$(cd ../${2:-game} && pwd)
T(){ perl -e 'alarm shift; exec @ARGV' "$@" < /dev/null; }
X=$(ls -d /Applications/Xcode_2[67]*.app 2>/dev/null | sort -V | tail -1); [ -n "$X" ] && sudo xcode-select -s "$X/Contents/Developer"
{ sw_vers; sysctl -n machdep.cpu.brand_string hw.memsize hw.ncpu; echo "xcode $X"; } > $O/mac.txt 2>&1
ID=$(xcrun simctl list devices available | grep -E "iPhone 1[678] Pro \(" | tail -1 | grep -oE "[0-9A-F-]{36}"); [ -z "$ID" ] && ID=$(xcrun simctl list devices available | grep iPhone | tail -1 | grep -oE "[0-9A-F-]{36}")
xcrun simctl list devices available | grep "$ID" >> $O/mac.txt; grep -qE '^i' $Z && { xcrun simctl boot $ID; T 240 xcrun simctl bootstatus $ID -b | tail -2; }
python3 srv.py "$G" "$L" < /dev/null & SRV=$!; sleep 2
enc(){ python3 -c 'import sys,urllib.parse as u;print(u.quote(sys.argv[1],safe="=&,"))' "$1"; }
# память всех процессов Сафари примерно раз в секунду: top никого не останавливает
# экран виртуального Мака не должен гаснуть: на погасшем Сафари рисует раз в секунду
# и спящих приложений нам не надо: на незаметном окне система замедляет часы страницы до одного раза в секунду
defaults write NSGlobalDomain NSAppSleepDisabled -bool YES
caffeinate -dimsu < /dev/null & CAF=$!; defaults -currentHost write com.apple.screensaver idleTime 0 2>/dev/null
echo - > /tmp/m; ( while :; do echo "== $(date +%s) $(cat /tmp/m)"; ps -axo pid=,command= | grep -E "WebKit\.(WebContent|GPU)|SimMetalHost|MTLSim|MobileSafari|backboardd" | grep -v "grep" | sed -E 's/^ *([0-9]+) .*(WebContent|WebKit\.GPU|SimMetalHost|MTLSim[A-Za-z]*|MobileSafari|backboardd).*/\1 \2/' | sort -u > /tmp/pids; T 15 top -l 1 -stats pid,mem,purg,cmprs,cpu | awk 'NR==FNR{n[$1]=$2;next} ($1 in n){print n[$1],$0}' /tmp/pids -; sleep .2; done ) > $O/top.txt 2>/dev/null < /dev/null & TP=$!
# из записи стеков берём только нужное: видеопоток и главный поток страницы
potok(){ awk '/^    [0-9]+ Thread/{k=($0 ~ /RemoteGraphicsContextGL|main-thread/)} /^Total number/{k=0} k' $1 | head -c 120000; }
# prof в адресе: на третьей секунде прогулки секунду смотрим, чем занят видеопоток
prof(){ ( sleep 3; for w in WebKit.GPU WebContent; do p=$(ps -axo pid=,rss=,command= | grep "$w" | grep -v grep | sort -k2 -n | tail -1 | awk '{print $1}'); [ -n "$p" ] && { T 25 sudo sample $p 1 2 -mayDie -file /tmp/prf-$w.txt >/dev/null 2>&1; potok /tmp/prf-$w.txt > $O/prof-$1-$w.txt; }; done ) < /dev/null & }
# СТОРОЖ: страница молчит дольше трёх секунд — записываем, чем заняты видеопроцесс и страница
( n=0; while :; do sleep 1; a=$(stat -f %m /tmp/tik 2>/dev/null || echo 0); d=$(( $(date +%s) - a )); if [ $a -gt 0 ] && [ $d -ge 3 ] && [ $d -lt 25 ] && [ $n -lt 5 ]; then n=$((n+1)); M=$(cat /tmp/m | tr ' ' '_'); echo "== $(date +%s) $M молчит $d с" >> $O/storozh.txt; for w in WebKit.GPU WebContent; do p=$(ps -axo pid=,rss=,command= | grep "$w" | grep -v grep | sort -k2 -n | tail -1 | awk '{print $1}'); [ -n "$p" ] && { T 25 sudo sample $p 1 2 -mayDie -file /tmp/smp.txt >/dev/null 2>&1; potok /tmp/smp.txt > $O/stek-$n-$M-$w.txt; }; done; rm -f /tmp/tik; fi; done ) < /dev/null & ST=$!
shot(){ ( if [ $2 = ios ]; then T 25 xcrun simctl io $ID screenshot --type=jpeg /tmp/$1.jpg; else T 12 screencapture -x -t jpg /tmp/$1.jpg; fi; [ -s /tmp/$1.jpg ] && T 10 sips -Z 900 -s formatOptions 55 /tmp/$1.jpg --out $O/$1.jpg ) >/dev/null 2>&1 & }
run(){ # метка, адрес, предел секунд, ios|mac
  rm -f /tmp/tik; local M=$1 S=$(date +%s) was=0 k; local U="http://localhost:8000/$([ $4 = mac ] && echo okno)?m=$1&fps&$(enc "$2")"; echo "$M" > /tmp/m
  if [ $4 = ios ]; then T 5 pkill -x Safari; T 20 xcrun simctl terminate $ID com.apple.mobilesafari 2>/dev/null; sleep 2; T 60 xcrun simctl openurl $ID "$U"; elif [ "${M#mk}" != "$M" ]; then T 5 pkill -x Safari; sleep 2; T 20 open -a Safari "http://localhost:8000/?m=$1&fps&$(enc "$2")"; else T 5 pkill -x Safari; sleep 2; T 20 open -a Safari "$U&coarse"; fi
  while [ $(( $(date +%s) - S )) -lt $3 ]; do k=$(grep -cE "$M .*(ВОШЛИ|СНИМОК)" $L); [ "$k" != "$was" ] && { was=$k; echo "$M вошли-$k" > /tmp/m; shot $M-$k $4; [ "${2#*prof}" != "$2" ] && [ $k = 1 ] && prof $M; }; grep -q "ГОТОВО $M" $L && break; sleep 1; done
  rm -f /tmp/tik; echo "$M конец" > /tmp/m; shot $M-konec $4; sleep 3
  # по полочкам: самый тяжёлый процесс страницы и видеопроцесс
  for p in $(grep -E "WebContent|WebKit.GPU" /tmp/pids | awk '{print $1}'); do n=$(grep "^$p " /tmp/pids | awk '{print $2}'); { echo "##### $M $n $p"; T 25 sudo footprint -p $p 2>&1 | head -60; } >> $O/podrobno.txt; done; }
# контрольный снимок: та же камера, но страница без игры
grep -qE '^mk' $Z && { T 20 open -a Safari http://localhost:8000/kontrol; sleep 8; shot kontrol mac; sleep 6; T 5 pkill -x Safari; sleep 2; }
while IFS='|' read -r M U <&3; do M=$(echo $M); U=$(echo $U); case "$M" in ''|\#*) continue;; esac; N=$(echo "$U" | grep -oE 'lim=[0-9]+' | cut -d= -f2); case "$M" in m*) run $M "$U" ${N:-150} mac;; i*) run $M "$U" ${N:-240} ios;; *) echo "$(date +%s) $M ОШИБКА: метка не на m и не на i, страница не открывалась" >> $L;; esac; done 3< $Z
grep -q kart $Z && T 150 log show --last 40m --style compact --predicate '(process == "com.apple.WebKit.GPU" OR process == "com.apple.WebKit.WebContent" OR process == "Safari") AND (category == "RemoteLayerBuffers" OR category == "IPC" OR eventMessage CONTAINS[c] "unresponsive" OR eventMessage CONTAINS[c] "timed out" OR eventMessage CONTAINS[c] "timeout" OR eventMessage CONTAINS[c] "GPU process" OR eventMessage CONTAINS[c] "GPUProcess" OR eventMessage CONTAINS[c] "waitFor" OR (process == "com.apple.WebKit.GPU" AND messageType >= error) OR (process == "com.apple.WebKit.GPU" AND eventMessage CONTAINS[c] "lock"))' 2>/dev/null | grep -v BackgroundTask | cut -c1-300 > /tmp/wk.txt; [ -s /tmp/wk.txt ] && { echo "потерянных команд рисования по секундам:"; grep FailedToAcquireBufferSpan /tmp/wk.txt | cut -c1-19 | uniq -c; echo "видеопроцесс закрыт:"; grep -c 'reason=Unresponsive' /tmp/wk.txt; grep -v FailedToAcquireBufferSpan /tmp/wk.txt | head -3000; } > $O/webkit.txt
grep -qE '^i' $Z && T 60 xcrun simctl spawn $ID log show --last 20m --style compact --predicate '(process CONTAINS "WebKit" OR process CONTAINS "Safari") AND (category == "PerformanceLogging" OR category == "MemoryPressure" OR eventMessage CONTAINS[c] "crash" OR eventMessage CONTAINS[c] "exceed" OR eventMessage CONTAINS[c] "context lost" OR eventMessage CONTAINS[c] "unresponsive")' 2>/dev/null | grep -v BackgroundTask | tail -300 | cut -c1-260 > $O/sistema.txt
kill $TP $SRV $ST $CAF; for f in $O/*.bmp; do [ -s "$f" ] && T 20 sips -Z 900 -s format jpeg -s formatOptions 70 "$f" --out "${f%.bmp}.jpg" >/dev/null 2>&1; rm -f "$f"; done; true
