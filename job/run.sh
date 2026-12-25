mkdir -p out/f v; N=https://storage.googleapis.com/pr-newsroom-wp/1
(which ffmpeg || timeout 100 sudo apt-get install -y ffmpeg) >out/apt.txt 2>&1
one(){ curl -sf -m 60 -o v/$1.mp4 "$N/$2" && ffprobe -v error -show_entries stream=width,height,duration -of csv v/$1.mp4 > out/$1.txt; timeout 60 ffmpeg -v error -i v/$1.mp4 -vf "fps=1,scale=480:-1,tile=6x6" -frames:v 1 -q:v 4 out/f/$1.jpg; }
one blend 2021/08/Blend_GTM_HERO-SHORT_16x9.mp4 & one act 2026/01/00_listeningActivityOn_16-912346813648736.mp4 & one actjam 2026/01/00_listeningActivitesJam_16-9346287364826483.mp4 & one collab 2020/09/Collab_16x9_Final_1-1.mp4 & one liked 2021/02/Spotify_Liked_Songs_Filters_Hero-Video_16x9-1.mp4 & one plus 2023/02/Aligned-Curation-Hero-Video.mp4 & one desk 2023/06/Desktop-update-compressed.mp4 & one lib 2021/04/Spotify_New-Your-Library_Hero_16x9_EN_Compression_01.mp4 & one fold 2026/05/Full-video-compressed-file.mp4 &
wait; ls -la v > out/summary.txt
