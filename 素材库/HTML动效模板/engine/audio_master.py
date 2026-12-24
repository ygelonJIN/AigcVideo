#!/usr/bin/env python3
"""公共音频母带常量（单一真相源）。

由 build_video.py / heygen_polish.py / audio_first_sync.py / jianying_draft_exporter.py 共同引用，
避免跨脚本复制滤镜链导致响度或 EQ 参数漂移。
"""

# 广播级超清谐波激励人声母带链（对齐参考标杆 -9.6 LUFS / LRA 1.8）
VOICE_CHAIN_AF = (
    "highpass=f=80,"
    "equalizer=f=140:t=q:w=1.1:g=2.4,"
    "equalizer=f=300:t=q:w=1.2:g=-3.5,"
    "equalizer=f=3200:t=q:w=1.3:g=2.8,"
    "treble=g=4.0:f=6500:w=0.6,"
    "aexciter=level_in=1:level_out=1:amount=2.2:drive=4.0:blend=0:freq=6000:ceil=15000,"
    "acompressor=threshold=-20dB:ratio=4.0:attack=4:release=55:makeup=2,"
    "acompressor=threshold=-13dB:ratio=2.2:attack=12:release=120,"
    "loudnorm=I=-9.6:TP=-1.0:LRA=1.8"
)

# BGM 归一化基线（启用 bgmEnabled 时使用）
BGM_LOUDNORM_AF = "loudnorm=I=-14:TP=-1.5:LRA=7"
BGM_FADE_OUT_DUR = 1.2
