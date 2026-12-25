#!/usr/bin/env python3
"""公共音频母带常量（单一真相源）。

由 build_video.py / heygen_polish.py / audio_first_sync.py / jianying_draft_exporter.py 共同引用，
避免跨脚本复制滤镜链导致响度或 EQ 参数漂移。
"""

# 演播室自然温暖人声母带链（对齐参考标杆小Lin说：-14.2 LUFS / LRA 4.5 / 零人工激励）
VOICE_CHAIN_AF = (
    "highpass=f=75,"
    "equalizer=f=160:t=q:w=1.0:g=1.2,"
    "equalizer=f=280:t=q:w=1.2:g=-1.8,"
    "equalizer=f=3200:t=q:w=1.4:g=-1.5,"
    "highshelf=f=6000:g=-2.8,"
    "acompressor=threshold=-20dB:ratio=2.2:attack=10:release=110:makeup=1,"
    "loudnorm=I=-14.2:TP=-1.0:LRA=4.5"
)

# BGM 归一化基线（启用 bgmEnabled 时使用）
BGM_LOUDNORM_AF = "loudnorm=I=-14:TP=-1.5:LRA=7"
BGM_FADE_OUT_DUR = 1.2
