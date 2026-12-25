#!/bin/bash
# запустить айфон, открыть игру, снимать экран и память; потом то же в Сафари самого Мака
cd "$(dirname "$0")"; O=$PWD/out; rm -rf $O; mkdir -p $O; L=$O/zhurnal.txt; : > $L; G=$(cd ../game && pwd)
{ sw_vers; sysctl -n machdep.cpu.brand_string hw.memsize hw.ncpu; ls -d /Applications/Xcode*.app; xcrun simctl list runtimes; xcrun simctl list devices available | grep -E "iOS|iPhone"; system_profiler SPDisplaysDataType | head -30; } > $O/mac.txt 2>&1
# самый новый Xcode и самый новый айфон
X=$(ls -d /Applications/Xcode_2[67]*.app 2>/dev/null | sort -V | tail -1); [ -n "$X" ] && sudo xcode-select -s "$X/Contents/Developer"; echo "xcode $X" >> $O/mac.txt
ID=$(xcrun simctl list devices available | grep -E "iPhone 1[678] Pro \(" | tail -1 | grep -oE "[0-9A-F-]{36}"); [ -z "$ID" ] && ID=$(xcrun simctl list devices available | grep iPhone | tail -1 | grep -oE "[0-9A-F-]{36}")
xcrun simctl list devices available | grep "$ID" >> $O/mac.txt; xcrun simctl boot $ID; xcrun simctl bootstatus $ID -b | tail -2
python3 srv.py "$G" "$L" & SRV=$!; sleep 2
enc(){ python3 -c 'import sys,urllib.parse as u;print(u.quote(sys.argv[1],safe="=&,"))' "$1"; }
pam(){ # память всех процессов Сафари: сейчас и пик
  for p in $(pgrep -f "WebKit.WebContent|WebKit.GPU|MTLSimDriver|SimMetalHost"); do m=$(sudo footprint -p $p 2>/dev/null); n=$(ps -o command= -p $p | grep -oE "WebKit\.[A-Za-z]+|MTLSimDriver[A-Za-z]*|SimMetalHost" | head -1); [ -z "$m" ] && continue
   a=$(echo "$m" | grep -m1 "phys_footprint:" | sed 's/.*: *//'); b=$(echo "$m" | grep -m1 "phys_footprint_peak:" | sed 's/.*: *//'); echo "$(date +%s) $1 $n $p сейчас $a пик $b cpu $(ps -o %cpu= -p $p)"; [ -n "$2" ] && { echo "##### $(date +%s) $1 $2 $n $p"; echo "$m"; } >> $O/podrobno.txt; done >> $O/pamyat.txt; }
cp -r ~/Library/Logs/DiagnosticReports /tmp/dr0 2>/dev/null
run(){ # метка, адрес, предел секунд, ios|mac
  local M=$1 U="http://localhost:8000/?m=$1&fps&$(enc "$2")" S=$(date +%s) n=0 was=0
  if [ $4 = ios ]; then xcrun simctl terminate $ID com.apple.mobilesafari 2>/dev/null; sleep 2; xcrun simctl openurl $ID "$U"; else pkill -x Safari; sleep 2; open -a Safari "$U&coarse"; fi
  while [ $(( $(date +%s) - S )) -lt $3 ]; do n=$((n+1)); local t=$(( $(date +%s) - S )) d=""; local k=$(grep -c "$M .*ВОШЛИ" $L); [ "$k" != "$was" ] && { was=$k; d="вошли-$k"; }; [ $((n%6)) = 0 ] && d="${d:-ход}"
   pam $M "$d"; if [ $((n%3)) = 1 ] || [ -n "$d" ]; then if [ $4 = ios ]; then xcrun simctl io $ID screenshot --type=jpeg /tmp/s.jpg >/dev/null 2>&1; else screencapture -x -t jpg /tmp/s.jpg; fi; sips -Z 900 -s formatOptions 55 /tmp/s.jpg --out $O/$M-$(printf %03d $t).jpg >/dev/null 2>&1; fi
   grep -q "ГОТОВО $M" $L && break; sleep 1; done; pam $M конец; }
while IFS='|' read -r M U; do M=$(echo $M); U=$(echo $U); case "$M" in ''|\#*) continue;; esac; run $M "$U" 170 ios; done < zapusk.txt
xcrun simctl spawn $ID log show --last 14m --style compact --predicate '(process CONTAINS "WebKit" OR process CONTAINS "Safari") AND (eventMessage CONTAINS[c] "memory" OR eventMessage CONTAINS[c] "crash" OR eventMessage CONTAINS[c] "terminat" OR eventMessage CONTAINS[c] "exceed" OR eventMessage CONTAINS[c] "context lost" OR eventMessage CONTAINS[c] "unresponsive")' 2>/dev/null | tail -160 | cut -c1-330 > $O/sistema.txt
# Сафари самого Мака в телефонном режиме: у него настоящий учёт видеопамяти
run mt "ids=Троицкий&walk=10&reset" 120 mac; run mz "ids=Зингер&walk=10" 120 mac
mkdir -p $O/avarii; for f in ~/Library/Logs/DiagnosticReports/*; do [ -e "/tmp/dr0/$(basename "$f")" ] || head -c 60000 "$f" > "$O/avarii/$(basename "$f")"; done 2>/dev/null; ls -la $O/avarii; kill $SRV; true
