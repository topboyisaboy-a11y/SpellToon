// YouTube's own player, loaded only when a child opens a video.
interface Player { destroy(): void }
interface PlayerApi {
  Player: new (box: HTMLElement, options: {
    host: string; videoId: string; width: string; height: string;
    playerVars: Record<string, string | number>;
    events: { onStateChange(event: { data: number }): void; onError(): void };
  }) => Player;
}
declare global { interface Window { YT?: PlayerApi; onYouTubeIframeAPIReady?: () => void } }

let api: Promise<PlayerApi> | null = null;
function load(): Promise<PlayerApi> {
  api ??= new Promise<PlayerApi>((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => { api = null; script.remove(); reject(new Error('no player')); };
    document.head.append(script);
  });
  return api;
}

/** Plays one video in the box. Returns a function that stops it. */
export function play(box: HTMLElement, id: string, on: { end(): void; fail(): void }): () => void {
  let player: Player | null = null;
  let stopped = false;
  const slow = window.setTimeout(() => { if (!player && !stopped) on.fail(); }, 15000);
  load().then(({ Player }) => {
    if (stopped) return;
    const spot = document.createElement('div');
    box.replaceChildren(spot);
    player = new Player(spot, {
      host: 'https://www.youtube-nocookie.com', // keeps no history of the child
      videoId: id, width: '100%', height: '100%',
      // starts because the child tapped it; afterwards only shows videos from the same makers
      playerVars: { autoplay: 1, playsinline: 1, rel: 0, origin: location.origin },
      events: { onStateChange: ({ data }) => { if (data === 0 && !stopped) on.end(); }, onError: () => { if (!stopped) on.fail(); } },
    });
  }).catch(() => { if (!stopped) on.fail(); });
  return () => {
    stopped = true;
    window.clearTimeout(slow);
    player?.destroy();
    box.replaceChildren();
  };
}
