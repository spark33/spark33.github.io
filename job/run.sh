mkdir -p out
(echo '{"T":{"joltR":0},"kinds":{"boulder":{"v":0.62}}}'; TUNE='{"T":{"joltR":0},"kinds":{"boulder":{"v":0.62}}}' timeout 420 node bots.js mid 200 2>&1) > out/1.txt &
(echo '{}'; TUNE='{}' timeout 420 node bots.js mid 200 2>&1) > out/2.txt &
(echo '{"T":{"joltHit":0.2}}'; TUNE='{"T":{"joltHit":0.2}}' timeout 420 node bots.js mid 200 2>&1) > out/3.txt &
wait
