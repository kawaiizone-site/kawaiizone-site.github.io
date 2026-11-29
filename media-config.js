/* Single place to configure playable media.
   Swap `hls` / `subtitles` / `audioLabels` for licensed content later.
   Current source: "Tears of Steel" (c) Blender Foundation, CC BY 3.0, via Unified Streaming's public demo.
   Subtitles in ./media are timed from the film's English captions; the Arabic file is a sample translation. */
window.KZ_MEDIA={
  title:'Tears of Steel',
  note:'Open-licensed sample film (CC BY 3.0, Blender Foundation). Used only to test the player.',
  hls:'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel-multi-lang.ism/.m3u8',
  poster:'',
  subtitles:[
    {lang:'ar',label:'العربية',src:'media/ar.vtt',default:true},
    {lang:'en',label:'English',src:'media/en.vtt'}
  ],
  // names shown in the Audio menu, keyed by the language code in the HLS manifest
  audioLabels:{en:'English (original)',it:'Italiano (dub test)'}
};
