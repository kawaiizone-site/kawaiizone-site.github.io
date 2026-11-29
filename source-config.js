/* KawaiiZone "Connect your source": the ONE file the site owner edits (committed to the repo, so every visitor gets it).
   - url: address of a JSON file in the format documented in SOURCES.md (or leave '' to use the open-licensed demo in media/sample-source.json).
   - key: optional. Sent as a request header. NOTE: this file is public, so any key here is visible to visitors.
   - keyHeader: header name for the key (default Authorization: Bearer <key>).
   KawaiiZone ships with NO streaming sources. You are responsible for having the rights to everything you connect. */
window.KZ_SOURCE={url:'',key:'',keyHeader:'Authorization',keyPrefix:'Bearer '};
