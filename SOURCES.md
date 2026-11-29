# Connect your source

KawaiiZone ships with no streaming sources. Whatever you connect, you are responsible for having the rights to it.

1. Host a JSON file (any static host with CORS enabled), or edit `media/sample-source.json`.
2. Put its address in `source-config.js` (`url`, and `key` if the host needs one). Commit. GitHub Pages redeploys.
   The config is a committed file, so every visitor gets the same working site with you offline. A key in this file is visible to visitors.

## JSON format
```
{ "title": "...", "note": "...",
  "episodes": [ {
    "id": "e1", "title": "Episode 1",
    "hls": "https://.../master.m3u8",      // HLS (quality + audio/dub tracks come from the manifest)
    "mp4": "https://.../ep1.mp4",           // or a plain MP4 (use instead of hls)
    "poster": "https://.../poster.jpg",
    "subtitles": [ {"lang":"ar","label":"العربية","src":"https://.../ar.vtt","default":true}, {"lang":"en","label":"English","src":"..."} ],
    "audio": {"ja":"Japanese (original)","ar":"Arabic dub"},   // labels for the manifest's audio languages
    "downloads": [ {"label":"720p MP4","url":"https://..."} ]
  } ] }
```
Subtitles are WebVTT. List Arabic first and set `default:true` to start with Arabic. Optional `anime` (AniList id) on a source is reserved for later.
