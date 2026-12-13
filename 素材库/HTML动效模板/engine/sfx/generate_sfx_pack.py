#!/usr/bin/env python3
"""
生成 16 个 48kHz 立体声自研强效 .wav 音效（音效08–音效23），
响度对齐现有 音效01–07.wav（峰值 -1.5dBFS 左右），确保在口播与 BGM 中清晰抓耳。
"""
import math
import struct
import wave
from pathlib import Path

SR = 48000
OUT_DIR = Path(__file__).resolve().parent


def write_wav(name: str, samples: list[float], gain: float = 0.85) -> None:
    peak = max((abs(x) for x in samples), default=1.0) or 1.0
    scale = (32767.0 * gain) / peak
    buf = bytearray()
    for s in samples:
        v = max(-32767, min(32767, int(round(s * scale))))
        buf += struct.pack("<hh", v, v)
    path = OUT_DIR / name
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(buf)
    print(f"OK: {name} ({len(samples)/SR:.2f}s)")


def noise(i: int) -> float:
    x = math.sin(i * 12.9898 + 78.233) * 43758.5453
    return (x - math.floor(x)) * 2.0 - 1.0


def gen_stamp():
    n = int(SR * 0.42)
    out = []
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 14.0)
        sub = math.sin(2 * math.pi * (150 * math.exp(-t * 18) + 42) * t) * env
        thud = noise(i) * math.exp(-t * 48.0) * 0.65
        out.append(sub + thud)
    return out


def gen_gear_tick():
    n = int(SR * 0.48)
    out = [0.0] * n
    for hit in (0.0, 0.11, 0.22, 0.33):
        start = int(hit * SR)
        for j in range(int(SR * 0.06)):
            if start + j >= n:
                break
            t = j / SR
            v = (math.sin(2 * math.pi * 1680 * t) + 0.5 * math.sin(2 * math.pi * 3120 * t) + 0.3 * noise(j)) * math.exp(-t * 65.0)
            out[start + j] += v
    return out


def gen_shutter():
    n = int(SR * 0.26)
    out = [0.0] * n
    for hit, freq in ((0.0, 2200), (0.065, 1650)):
        s = int(hit * SR)
        for j in range(int(SR * 0.055)):
            if s + j >= n:
                break
            t = j / SR
            v = (noise(j + s) * 0.7 + math.sin(2 * math.pi * freq * t) * 0.5) * math.exp(-t * 75.0)
            out[s + j] += v
    return out


def gen_rise():
    n = int(SR * 0.65)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        u = t / 0.65
        freq = 280.0 * (4.2 ** u)
        phase += 2 * math.pi * freq / SR
        env = math.sin(math.pi * min(1.0, u * 1.15)) * (1.0 - 0.35 * u)
        out.append((math.sin(phase) + 0.35 * math.sin(phase * 2.0)) * env)
    return out


def gen_alert():
    n = int(SR * 0.48)
    out = [0.0] * n
    for hit, f in ((0.0, 880), (0.16, 1046)):
        s = int(hit * SR)
        for j in range(int(SR * 0.13)):
            if s + j >= n:
                break
            t = j / SR
            env = min(1.0, t / 0.008) * math.exp(-t * 18.0)
            v = (math.sin(2 * math.pi * f * t) + 0.4 * math.sin(2 * math.pi * f * 1.5 * t)) * env
            out[s + j] += v
    return out


def gen_unlock():
    n = int(SR * 0.55)
    out = [0.0] * n
    for hit, f in ((0.0, 660), (0.09, 990), (0.18, 1320)):
        s = int(hit * SR)
        for j in range(int(SR * 0.32)):
            if s + j >= n:
                break
            t = j / SR
            out[s + j] += math.sin(2 * math.pi * f * t) * math.exp(-t * 11.0)
    return out


def gen_type():
    n = int(SR * 0.52)
    out = [0.0] * n
    for k in range(6):
        s = int(k * 0.078 * SR)
        f = 1900 + (k % 3) * 320
        for j in range(int(SR * 0.04)):
            if s + j >= n:
                break
            t = j / SR
            out[s + j] += (noise(j + k * 99) * 0.65 + math.sin(2 * math.pi * f * t) * 0.5) * math.exp(-t * 95.0)
    return out


def gen_liquid():
    n = int(SR * 0.58)
    out = [0.0] * n
    for k, (hit, f0) in enumerate([(0.0, 320), (0.14, 460), (0.28, 620)]):
        s = int(hit * SR)
        phase = 0.0
        for j in range(int(SR * 0.16)):
            if s + j >= n:
                break
            t = j / SR
            f = f0 * (1.0 + 1.8 * (t / 0.16))
            phase += 2 * math.pi * f / SR
            out[s + j] += math.sin(phase) * math.sin(math.pi * (t / 0.16)) * math.exp(-t * 6.0)
    return out


def gen_card_deal():
    n = int(SR * 0.45)
    out = [0.0] * n
    for k in range(3):
        s = int(k * 0.11 * SR)
        for j in range(int(SR * 0.10)):
            if s + j >= n:
                break
            t = j / SR
            env = math.sin(math.pi * t / 0.10)
            v = noise(j + k * 77) * env * 0.7 + math.sin(2 * math.pi * (900 - 400 * t / 0.10) * t) * env * 0.35
            out[s + j] += v
    return out


def gen_scan():
    n = int(SR * 0.52)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        f = 1200 + 600 * math.sin(2 * math.pi * 6.0 * t)
        phase += 2 * math.pi * f / SR
        env = math.sin(math.pi * t / 0.52)
        out.append(math.sin(phase) * env)
    return out


def gen_ring():
    n = int(SR * 0.56)
    out = [0.0] * n
    for hit, f in ((0.0, 1046.5), (0.15, 1318.5)):
        s = int(hit * SR)
        for j in range(int(SR * 0.35)):
            if s + j >= n:
                break
            t = j / SR
            out[s + j] += (math.sin(2 * math.pi * f * t) + 0.3 * math.sin(2 * math.pi * f * 2 * t)) * math.exp(-t * 9.5)
    return out


def gen_click():
    n = int(SR * 0.18)
    out = []
    for i in range(n):
        t = i / SR
        v = (math.sin(2 * math.pi * 2400 * t) * 0.7 + noise(i) * 0.5) * math.exp(-t * 110.0)
        out.append(v)
    return out


def gen_brush():
    n = int(SR * 0.36)
    out = []
    prev = 0.0
    for i in range(n):
        t = i / SR
        env = math.sin(math.pi * t / 0.36)
        raw = noise(i)
        hp = raw - prev * 0.7
        prev = raw
        out.append(hp * env)
    return out


def gen_paper_flip():
    n = int(SR * 0.30)
    out = []
    prev = 0.0
    for i in range(n):
        t = i / SR
        env = (math.sin(math.pi * t / 0.30) ** 1.5)
        raw = noise(i + 500)
        bp = raw - prev * 0.85
        prev = raw
        out.append(bp * env)
    return out


def gen_spark():
    n = int(SR * 0.62)
    out = [0.0] * n
    for k, f in enumerate([1568, 2093, 2637, 3136, 3951]):
        s = int(k * 0.055 * SR)
        for j in range(int(SR * 0.32)):
            if s + j >= n:
                break
            t = j / SR
            out[s + j] += math.sin(2 * math.pi * f * t) * math.exp(-t * 12.0) * 0.5
    return out


def gen_chord():
    n = int(SR * 0.75)
    out = []
    freqs = (523.25, 659.25, 783.99, 1046.5)
    for i in range(n):
        t = i / SR
        env = min(1.0, t / 0.03) * math.exp(-t * 4.5)
        v = sum(math.sin(2 * math.pi * f * t) for f in freqs) / len(freqs)
        out.append(v * env)
    return out


JOBS = [
    ("音效08_印章重砸Stamp.wav", gen_stamp),
    ("音效09_机械齿轮Tick.wav", gen_gear_tick),
    ("音效10_快门定格Shutter.wav", gen_shutter),
    ("音效11_数据上升Rise.wav", gen_rise),
    ("音效12_报错警报Alert.wav", gen_alert),
    ("音效13_金属解锁Unlock.wav", gen_unlock),
    ("音效14_键盘打字Type.wav", gen_type),
    ("音效15_液体注满Liquid.wav", gen_liquid),
    ("音效16_卡牌甩出CardDeal.wav", gen_card_deal),
    ("音效17_激光扫描Scan.wav", gen_scan),
    ("音效18_来电提示Ring.wav", gen_ring),
    ("音效19_鼠标点击Click.wav", gen_click),
    ("音效20_手写刷笔Brush.wav", gen_brush),
    ("音效21_纸张翻页PaperFlip.wav", gen_paper_flip),
    ("音效22_星火爆发Spark.wav", gen_spark),
    ("音效23_科技和弦Chord.wav", gen_chord),
]

if __name__ == "__main__":
    for fname, fn in JOBS:
        write_wav(fname, fn())
    print(f"Generated {len(JOBS)} custom WAV SFX in {OUT_DIR}")
