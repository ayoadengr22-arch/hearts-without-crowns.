#!/usr/bin/env python3
"""Generate spoken dialogue for Hearts Without Crowns with edge-tts.

For every line in script/script.json this writes an MP3 to public/audio/epN/,
measures it with mutagen, extracts a per-frame loudness envelope (used to
drive the characters' mouths), and writes src/data/epN.json for Remotion.

Usage: python3 script/generate_audio.py [episode ...]   (default: all)
"""
import asyncio
import json
import os
import subprocess
import sys
from array import array
from pathlib import Path

import edge_tts
from mutagen.mp3 import MP3

ROOT = Path(__file__).resolve().parent.parent
FPS = 30
SAMPLE_RATE = 16000
PROXY = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")


async def synth(text, voice, rate, pitch, out_path):
    """Synthesize one line; return sentence boundaries in seconds."""
    comm = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, proxy=PROXY)
    sentences = []
    with open(out_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] in ("SentenceBoundary", "WordBoundary"):
                start = chunk["offset"] / 1e7
                sentences.append(
                    {"start": start, "end": start + chunk["duration"] / 1e7, "text": chunk["text"]}
                )
    return sentences


def mouth_envelope(mp3_path, n_frames):
    """RMS loudness per video frame, normalised to 0..1."""
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(mp3_path), "-ac", "1", "-ar", str(SAMPLE_RATE),
         "-f", "s16le", "-"],
        check=True, capture_output=True,
    ).stdout
    samples = array("h")
    samples.frombytes(raw)
    per = SAMPLE_RATE // FPS
    env = []
    for i in range(n_frames):
        chunk = samples[i * per:(i + 1) * per]
        if not chunk:
            env.append(0.0)
            continue
        env.append((sum(s * s for s in chunk) / len(chunk)) ** 0.5)
    peak = sorted(env)[int(len(env) * 0.95)] or 1.0
    return [round(min(1.0, v / peak), 2) for v in env]


async def build_episode(script, episode):
    ep_id = episode["id"]
    audio_dir = ROOT / "public" / "audio" / f"ep{ep_id}"
    audio_dir.mkdir(parents=True, exist_ok=True)
    scenes_out = []
    for si, scene in enumerate(episode["scenes"]):
        lines_out = []
        for li, (speaker, text) in enumerate(scene["lines"]):
            ch = script["characters"][speaker]
            name = f"s{si + 1:02d}_l{li + 1:02d}.mp3"
            path = audio_dir / name
            for attempt in range(3):
                try:
                    sentences = await synth(text, ch["voice"], ch["rate"], ch["pitch"], path)
                    break
                except Exception as exc:  # network hiccups
                    if attempt == 2:
                        raise
                    print(f"  retry {name}: {exc}")
                    await asyncio.sleep(2)
            seconds = MP3(path).info.length
            frames = int(round(seconds * FPS))
            lines_out.append({
                "speaker": speaker,
                "text": text,
                "audio": f"audio/ep{ep_id}/{name}",
                "seconds": round(seconds, 3),
                "frames": frames,
                "sentences": sentences or [{"start": 0, "end": seconds, "text": text}],
                "mouth": mouth_envelope(path, frames),
            })
            print(f"ep{ep_id} {name} {speaker:9s} {seconds:5.1f}s")
        scenes_out.append({**{k: v for k, v in scene.items() if k != "lines"}, "lines": lines_out})
    data = {"id": ep_id, "title": episode["title"], "fps": FPS, "scenes": scenes_out}
    out = ROOT / "src" / "data" / f"ep{ep_id}.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False))
    total = sum(l["seconds"] for s in scenes_out for l in s["lines"])
    print(f"Episode {ep_id}: {total / 60:.1f} min of dialogue -> {out.relative_to(ROOT)}")


async def main():
    script = json.loads((ROOT / "script" / "script.json").read_text())
    wanted = {int(a) for a in sys.argv[1:]}
    for ep in script["episodes"]:
        if not wanted or ep["id"] in wanted:
            await build_episode(script, ep)


if __name__ == "__main__":
    asyncio.run(main())
