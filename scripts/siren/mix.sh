#!/bin/bash
# mix.sh in.f32 in.mp4 out.mp4 (run from scripts/siren/out) : level the parts, limit, fade the end, put sound to picture
ffmpeg -y -loglevel error -f f32le -ar 48000 -ac 2 -i "$1" -af "volume='if(lt(t,22.8),1.45,if(lt(t,25.36),2.2,if(lt(t,43.64),1.0,if(lt(t,49.36),1.5,if(lt(t,52.9),1.15,1.25)))))':eval=frame,volume=1.2dB,alimiter=limit=0.83:attack=3:release=70:level=disabled,atrim=0:57.8,afade=t=out:st=56.6:d=1.2" -c:a pcm_s16le film/mix.wav
ffmpeg -y -loglevel error -i "$2" -i film/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart -shortest "$3"
