#!/usr/bin/env python3
"""Render Johansson's original 2.2-second studio ident, dedicated to CC0 1.0.

No samples, external instruments or quoted tune. Python's standard library makes
the stereo PCM master; ffmpeg encodes the compact MP3 used by the loading screen.
Run from any directory: python3 tools/render-studio-jingle.py

The lightly swung melody is D5 F#5 E5 B4 A4 D5. Its nautical colour comes from a
soft reed/whistle, plucked bass and one bell, not a borrowed hornpipe melody.
The quiet final D and bell coincide with the complete logo at 1.34 seconds.
The final 40 ms are silent after the room tail fades, so it never cuts off.

Copyright waiver: this generator and its generated ident are dedicated to the
public domain under CC0 1.0 Universal: https://creativecommons.org/publicdomain/zero/1.0/
"""
import argparse
import array
import hashlib
import json
import math
from pathlib import Path
import shutil
import subprocess
import sys
import wave

ROOT = Path(__file__).resolve().parents[1]
SR = 48000
DURATION = 2.2
PEAK_DBFS = -9.0
MELODY = [
    # note, MIDI pitch, time, length: an original six-note phrase, gently swung.
    ('D5', 74, .06, .25), ('F#5', 78, .34, .19),
    ('E5', 76, .56, .25), ('B4', 71, .84, .19),
    ('A4', 69, 1.06, .25), ('D5', 74, 1.34, .70),
]
BEATS = [
    {'seconds': .06, 'picture': 'paper and medallion arrive', 'note': 'D5'},
    {'seconds': .34, 'picture': 'sailor arrives', 'note': 'F#5'},
    {'seconds': .56, 'picture': 'sailor settles', 'note': 'E5'},
    {'seconds': .84, 'picture': 'first lettering reveal', 'note': 'B4'},
    {'seconds': 1.06, 'picture': 'second lettering reveal', 'note': 'A4'},
    {'seconds': 1.34, 'picture': 'complete logo holds', 'note': 'D5 and celesta glint'},
    {'seconds': 2.16, 'picture': 'hold; room tail has faded to silence'},
]


def smooth(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


def frequency(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--wav', type=Path, default=ROOT / 'output/studio-jingle/johansson-ident.wav')
    parser.add_argument('--mp3', type=Path, default=ROOT / 'assets/audio/studio/johansson-ident.mp3')
    args = parser.parse_args()
    ffmpeg = shutil.which('ffmpeg')
    if not ffmpeg:
        raise SystemExit('ffmpeg is required to encode the MP3; install it, then rerun this generator.')
    frames = round(SR * DURATION)
    left, right = [0.0] * frames, [0.0] * frames

    def place(midi, at, duration, kind, level, pan=0.0):
        start, count = round(at * SR), round(duration * SR)
        f = frequency(midi)
        pl, pr = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
        for n in range(min(count, frames - start)):
            t = n / SR
            # Every voice has a soft attack and a release whose value and slope
            # reach zero. Nothing clicks when a note starts or lets go.
            attack = .018 if kind == 'reed' else .008
            release = .09 if kind == 'reed' else min(.18, duration * .4)
            env = smooth(t / attack) * smooth((duration - t) / release)
            phase = 2 * math.pi * f * t
            if kind == 'reed':
                # Mostly a warm fundamental; quiet odd harmonics suggest a reed,
                # with a little octave brightness. No oscillator noise or buzz.
                vibrato = .003 * smooth((t - .12) / .22) * math.sin(2 * math.pi * 4.5 * t)
                p = phase + vibrato
                sample = math.sin(p) + .12 * math.sin(2 * p) + .15 * math.sin(3 * p) + .025 * math.sin(5 * p)
                env *= .85 + .15 * math.exp(-t / .12)
            elif kind == 'bass':
                sample = math.sin(phase) + .14 * math.sin(2 * phase)
                env *= math.exp(-t / .19)
            else:
                # A soft bell with one inharmonic glint, fading well before the
                # end of its voice. It supports the last note, never overtakes it.
                sample = math.sin(phase) + .20 * math.sin(phase * 2.01) + .06 * math.sin(phase * 3.96)
                env *= math.exp(-t / .21)
            sample *= level * env
            left[start + n] += sample * pl
            right[start + n] += sample * pr

    for index, (_, midi, at, length) in enumerate(MELODY):
        place(midi, at, length, 'reed', .22 if index < 5 else .20, -.08)
    for midi, at, duration in [(50, .06, .35), (45, .84, .32), (50, 1.34, .56)]:
        place(midi, at, duration, 'bass', .17, -.15)
    place(86, 1.34, .65, 'bell', .045, .22)
    place(69, 1.34, .66, 'reed', .035, .15)

    # A small stereo room made of crossed taps. Read the dry copy so taps never
    # feed back, and the same generator always produces exactly the same master.
    dry_l, dry_r = left[:], right[:]
    for seconds, gain in [(.047, .10), (.083, .055), (.119, .025)]:
        delay = round(seconds * SR)
        for n in range(delay, frames):
            left[n] += dry_r[n - delay] * gain
            right[n] += dry_l[n - delay] * gain
    for n in range(frames):
        end = smooth((2.16 - n / SR) / .19)
        left[n] *= end
        right[n] *= end
    peak = max(max(map(abs, left)), max(map(abs, right)))
    gain = 10 ** (PEAK_DBFS / 20) / peak
    pcm = array.array('h')
    energy = 0.0
    for l, r in zip(left, right):
        for sample in (l * gain, r * gain):
            energy += sample * sample
            pcm.append(round(sample * 32767))
    if sys.byteorder != 'little':
        pcm.byteswap()
    args.wav.parent.mkdir(parents=True, exist_ok=True)
    args.mp3.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(args.wav), 'wb') as out:
        out.setnchannels(2)
        out.setsampwidth(2)
        out.setframerate(SR)
        out.writeframes(pcm.tobytes())
    subprocess.run([
        ffmpeg, '-hide_banner', '-loglevel', 'error', '-y', '-i', str(args.wav),
        '-map_metadata', '-1', '-codec:a', 'libmp3lame', '-b:a', '128k',
        '-metadata', 'title=Johansson Animation Studios ident',
        '-metadata', 'artist=Johansson Animation Studios',
        '-metadata', 'copyright=CC0 1.0 Universal', str(args.mp3),
    ], check=True)
    metadata = {
        'title': 'Johansson Animation Studios ident',
        'license': 'CC0-1.0',
        'licenseUrl': 'https://creativecommons.org/publicdomain/zero/1.0/',
        'source': 'tools/render-studio-jingle.py',
        'provenance': 'Original melody, arrangement and synthesis; no recording, sample or quoted melody used.',
        'seconds': DURATION, 'sampleRate': SR, 'channels': 2,
        'masterPeakDbfs': PEAK_DBFS,
        'masterRmsDbfs': round(20 * math.log10(math.sqrt(energy / (frames * 2))), 2),
        'melody': [{'note': note, 'seconds': at, 'duration': length} for note, _, at, length in MELODY],
        'pictureBeats': BEATS,
        'sha256': hashlib.sha256(args.mp3.read_bytes()).hexdigest(),
        'bytes': args.mp3.stat().st_size,
    }
    args.mp3.with_suffix('.json').write_text(json.dumps(metadata, indent=2) + '\n')
    print(json.dumps(metadata, indent=2))


if __name__ == '__main__':
    main()
