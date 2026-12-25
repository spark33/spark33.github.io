mkdir -p out/f v; N=https://storage.googleapis.com/pr-newsroom-wp/1
(which ffmpeg || timeout 100 sudo apt-get install -y ffmpeg) >out/apt.txt 2>&1
one(){ n=$1; u=$2; shift 2; curl -sf -m 60 -o v/$n.mp4 "$N/$u"; for t in $*; do ffmpeg -v error -ss $t -i v/$n.mp4 -frames:v 1 out/f/$n-$t.png; done; }
one blend 2021/08/Blend_GTM_HERO-SHORT_16x9.mp4 19.5 20.5 22 23.5 25.5 &
one act 2026/01/00_listeningActivityOn_16-912346813648736.mp4 11.4 12.4 13.4 14.2 &
one actjam 2026/01/00_listeningActivitesJam_16-9346287364826483.mp4 4.5 9.5 11.4 12.4 12.9 &
one collab 2020/09/Collab_16x9_Final_1-1.mp4 5.5 7.5 8.5 &
one liked 2021/02/Spotify_Liked_Songs_Filters_Hero-Video_16x9-1.mp4 4.4 18.5 19.5 20.5 &
one lib 2021/04/Spotify_New-Your-Library_Hero_16x9_EN_Compression_01.mp4 2.5 7.5 20.5 &
wait; ls -la out/f > out/summary.txt
