# Johansson Animation Studios ident

`johansson-ident.mp3` is an original 2.2-second musical ident: a soft reed/whistle
phrase, plucked bass and a quiet bell, with a little stereo room. Its six-note
melody is D–F♯–E–B–A–D. No sample, recording or existing tune is used.

The owner requested a new jingle that is public domain and free. The generator,
melody, arrangement, master and encoded audio are dedicated to the public domain
under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/).
Anyone may copy, modify, distribute and use them, including commercially,
without permission, payment or attribution. CC0 applies to these musical files
and their generator; it does not change the rights in the studio logo or other
game assets.

Rebuild with `python3 tools/render-studio-jingle.py`. Python's standard library
makes the 48 kHz stereo PCM master in `output/studio-jingle/`; ffmpeg encodes the
128 kb/s MP3 here and writes `johansson-ident.json` with its hash and cue sheet.
The master peaks at −9 dBFS for a moderate level with room for MP3 reconstruction, has soft
attacks/releases and fades to silence before its endpoint.

Suggested picture cues: paper/medallion at 0.06 s; sailor arriving at 0.34 s and
settling at 0.56 s; lettering at 0.84 and 1.06 s; complete logo on the final D
and bell at 1.34 s. Let the room tail finish; it is silent by 2.16 s.
