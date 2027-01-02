(() => {
  const get = id => document.getElementById(id);
  const video = get('video'), player = get('player'), controls = get('controls');
  const play = get('play'), seek = get('seek'), volume = get('volume');
  const mute = get('mute'), fullscreen = get('fullscreen'), status = get('status');
  const format = seconds => {
    if (!Number.isFinite(seconds)) return '0:00';
    const n = Math.floor(seconds);
    return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
  };
  const update = () => {
    play.textContent = video.paused ? '播放' : '暫停';
    play.setAttribute('aria-label', play.textContent);
    mute.textContent = video.muted || video.volume === 0 ? '取消靜音' : '靜音';
    mute.setAttribute('aria-label', mute.textContent);
    volume.value = video.muted ? 0 : video.volume;
    if (Number.isFinite(video.duration) && video.duration > 0) {
      seek.value = Math.round(video.currentTime / video.duration * 1000);
      seek.setAttribute('aria-valuetext', format(video.currentTime) + ' / ' + format(video.duration));
    }
    get('time').textContent = format(video.currentTime) + ' / ' + format(video.duration);
  };
  play.addEventListener('click', () => {
    if (video.paused) video.play().catch(() => { status.textContent = '無法播放影片，請檢查瀏覽器支援或網路連線。'; });
    else video.pause();
  });
  seek.addEventListener('input', () => {
    if (Number.isFinite(video.duration)) video.currentTime = Number(seek.value) / 1000 * video.duration;
    update();
  });
  volume.addEventListener('input', () => { video.volume = Number(volume.value); video.muted = false; update(); });
  let previousVolume = 0.8;
  mute.addEventListener('click', () => {
    if (video.muted || video.volume === 0) {
      video.muted = false;
      if (video.volume === 0) video.volume = previousVolume;
    } else { previousVolume = video.volume; video.muted = true; }
    update();
  });
  if (!document.fullscreenEnabled || !player.requestFullscreen) fullscreen.hidden = true;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await player.requestFullscreen();
    } catch { status.textContent = '瀏覽器未允許全螢幕。'; }
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreen.textContent = document.fullscreenElement ? '離開全螢幕' : '全螢幕';
  });
  for (const event of ['loadedmetadata','timeupdate','volumechange','play','pause','ended']) video.addEventListener(event, update);
  video.addEventListener('playing', () => { status.textContent = '播放中'; });
  video.addEventListener('pause', () => { status.textContent = video.ended ? '播放完畢' : '已暫停'; });
  video.addEventListener('waiting', () => { status.textContent = '緩衝中…'; });
  video.addEventListener('error', () => { status.textContent = '影片載入失敗。'; });
  video.volume = 0.8;
  video.controls = false;
  controls.hidden = false;
  update();
})();
