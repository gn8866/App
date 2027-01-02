# Lumen Currents

An original procedural animation of three luminous, evolving rings and twinkling stars, with original stereo atmospheric sound design.

Open `index.html` through a static web server or GitHub Pages. The player provides play/pause, seeking, volume, mute and fullscreen controls. Native video controls remain available if JavaScript is disabled.

The included MP4 is 65,042,580 bytes, approximately 26 seconds, 1280 × 720 at 24 fps, with H.264 video and AAC stereo audio. It is optimized for progressive playback with the MP4 metadata at the beginning.

## Rendering

The source is `render.cjs`. To regenerate the MP4, run `node render.cjs` with Node.js and FFmpeg with libx264 and AAC support installed. If FFmpeg is not on PATH, set the `FFMPEG_PATH` environment variable to its executable path. Rendering replaces the local MP4 in this directory.
