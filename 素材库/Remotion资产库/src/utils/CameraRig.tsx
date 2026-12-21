import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * 2.5D 镜头包装（v2：放开 3D 约束）
 * - 旧 2D 预设与 keyframes（scale/x/y）行为完全不变，旧配置零改动。
 * - 新增 rotateX / rotateY / rotateZ / z（translateZ）与 perspective，可做「平铺 → 倾斜透视 → 推近焦点」等 2.5D 运镜。
 * - keyframe 可用 `cue` 绑定 props.cueFrames[cue]（+ offset），与口播词级节点同步。
 * 可读性守则：读数阶段回正或推近；倾斜角建议 |rotateX| ≤ 25°、|rotateY| ≤ 18°。
 */

export type CameraMotionPreset =
  | "none"
  | "slow_push"
  | "flat_focus_left"
  | "flat_focus_right"
  | "pan_sweep"
  // ---- 2.5D 预设 ----
  | "tilt_reveal" // 平铺停稳 → 倾斜透视 → 推近焦点（股价/折线三段式），用 cueFrames[0..1] 或时长比例触发
  | "tilt_settle" // 由倾斜透视落回平铺（先给空间感，再回正读数）
  | "tilt_hold" // 缓慢倾入固定透视角并保持（桌面纸张/地图/看板陈列）
  | "orbit_left" // 绕 Y 轴缓慢向左环绕
  | "orbit_right" // 绕 Y 轴缓慢向右环绕
  | "pull_back" // 从局部拉远看全貌（比较/全局揭示）
  | "dolly_in"; // 带轻微俯角的纵深推近

export type CameraEasing = "linear" | "easeInOutCubic" | "expoOut" | "easeOutQuint";

export interface CameraKeyframe {
  /** 绝对帧（组件内局部帧）；若给了 cue 则以 cueFrames[cue] + offset 为准 */
  frame?: number;
  cue?: number;
  offset?: number;
  scale?: number;
  x?: number;
  y?: number;
  /** 2.5D：单位 deg */
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  /** 2.5D：translateZ，单位 px（正值靠近镜头） */
  z?: number;
  easing?: CameraEasing;
}

export interface CameraConfig {
  motion?: CameraMotionPreset;
  keyframes?: CameraKeyframe[];
  /** 透视距离 px，默认 1600（越小透视越强） */
  perspective?: number;
  /** 变换原点，默认 "50% 45%" */
  origin?: string;
  /** 预设专用：推近焦点（相对画面中心的像素偏移，正 x 向右、正 y 向下） */
  focus?: { x?: number; y?: number; scale?: number };
  /** 预设专用：倾斜强度 0–1.5，默认 1 */
  intensity?: number;
}

interface Pose {
  scale: number;
  x: number;
  y: number;
  rx: number;
  ry: number;
  rz: number;
  z: number;
}

const IDENTITY: Pose = { scale: 1, x: 0, y: 0, rx: 0, ry: 0, rz: 0, z: 0 };

function applyEase(t: number, mode?: CameraEasing): number {
  if (mode === "linear") return t;
  if (mode === "expoOut") return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  if (mode === "easeOutQuint") return 1 - Math.pow(1 - t, 5);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function kfPose(k: CameraKeyframe): Pose {
  return {
    scale: k.scale ?? 1,
    x: k.x ?? 0,
    y: k.y ?? 0,
    rx: k.rotateX ?? 0,
    ry: k.rotateY ?? 0,
    rz: k.rotateZ ?? 0,
    z: k.z ?? 0,
  };
}

function lerpPose(a: Pose, b: Pose, p: number): Pose {
  const l = (u: number, v: number) => u + (v - u) * p;
  return { scale: l(a.scale, b.scale), x: l(a.x, b.x), y: l(a.y, b.y), rx: l(a.rx, b.rx), ry: l(a.ry, b.ry), rz: l(a.rz, b.rz), z: l(a.z, b.z) };
}

function resolveFrame(k: CameraKeyframe, cues: number[]): number {
  if (typeof k.cue === "number" && cues[k.cue] != null && Number.isFinite(Number(cues[k.cue]))) {
    return Number(cues[k.cue]) + (k.offset ?? 0);
  }
  return (k.frame ?? 0) + (typeof k.cue === "number" ? k.offset ?? 0 : 0);
}

/** 把 2.5D 预设展开成 keyframes（以 cueFrames 为锚，缺省按时长比例） */
function presetKeyframes(cam: CameraConfig, endF: number, cues: number[]): CameraKeyframe[] | null {
  const k = Math.max(0, Math.min(1.5, cam.intensity ?? 1));
  const fx = cam.focus?.x ?? 0;
  const fy = cam.focus?.y ?? 0;
  const fs = cam.focus?.scale ?? 1.45;
  const at = (i: number, ratio: number) =>
    cues[i] != null && Number.isFinite(Number(cues[i])) ? Number(cues[i]) : Math.round(endF * ratio);
  switch (cam.motion) {
    case "tilt_reveal": {
      const t1 = at(0, 0.35);
      const kfs: CameraKeyframe[] = [
        { frame: 0 },
        { frame: t1 },
        // 直接从平铺一步推近并带轻微倾斜纵深（去掉中间单独倾斜停顿）
        { frame: t1 + 26, rotateX: 8 * k, rotateY: -5 * k, scale: fs, z: 150 * k, x: -fx * fs, y: -fy * fs, easing: "easeOutQuint" },
      ];
      return kfs;
    }
    case "tilt_settle": {
      const t1 = Math.min(endF, at(0, 0.0) + 30);
      return [
        { frame: Math.max(0, t1 - 30), rotateX: 24 * k, rotateY: -14 * k, scale: 0.88 },
        { frame: t1, easing: "easeOutQuint" },
      ];
    }
    case "tilt_hold": {
      const settle = Math.min(endF, 20);
      return [
        { frame: 0 },
        { frame: settle, rotateX: 12 * k, rotateY: -6 * k, scale: 1.02, easing: "easeOutQuint" },
        { frame: endF, rotateX: 12 * k, rotateY: -6 * k, scale: 1.03, easing: "linear" },
      ];
    }
    case "orbit_left":
    case "orbit_right": {
      const s = cam.motion === "orbit_left" ? 1 : -1;
      const settle = Math.min(endF, 24);
      return [
        { frame: 0, rotateX: 6 * k, rotateY: -6 * s * k, scale: 1.0 },
        { frame: settle, rotateX: 4 * k, rotateY: 4 * s * k, scale: 1.03, easing: "easeOutQuint" },
        { frame: endF, rotateX: 4 * k, rotateY: 6 * s * k, scale: 1.04, easing: "linear" },
      ];
    }
    case "pull_back": {
      const t0 = at(0, 0.0);
      return [
        { frame: t0, scale: fs, x: -fx * fs, y: -fy * fs },
        { frame: Math.min(endF, t0 + 22), rotateX: 4 * k, scale: 1.0, easing: "easeOutQuint" },
      ];
    }
    case "dolly_in": {
      // 利落 0.5s 推入落定 + 后段稳健缓推（1.06 -> 1.10，不拖沓也不像死图）
      const settle = Math.min(endF, 15);
      return [
        { frame: 0, rotateX: 12 * k, scale: 0.94, z: -50 },
        { frame: settle, rotateX: 0, scale: 1.06, z: 0, easing: "easeOutQuint" },
        { frame: endF, rotateX: 0, scale: 1.1, z: 0, easing: "linear" },
      ];
    }
    default:
      return null;
  }
}

export const CameraRig: React.FC<{
  camera?: CameraConfig;
  cueFrames?: number[];
  children: React.ReactNode;
}> = ({ camera, cueFrames, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  if (!camera || (!camera.motion && (!camera.keyframes || camera.keyframes.length === 0))) {
    return <>{children}</>;
  }

  const cues = Array.isArray(cueFrames) ? cueFrames.map((n) => Number(n)) : [];
  const endF = Math.max(2, durationInFrames - 1);
  let pose: Pose = { ...IDENTITY };

  const kfsRaw =
    camera.keyframes && camera.keyframes.length >= 2 ? camera.keyframes : presetKeyframes(camera, endF, cues);

  if (kfsRaw && kfsRaw.length >= 1) {
    const kfs = kfsRaw
      .map((k, i) => ({ k, f: resolveFrame(k, cues), i }))
      .sort((a, b) => a.f - b.f || a.i - b.i);
    if (frame <= kfs[0].f) {
      pose = kfPose(kfs[0].k);
    } else if (frame >= kfs[kfs.length - 1].f) {
      pose = kfPose(kfs[kfs.length - 1].k);
    } else {
      for (let i = 0; i < kfs.length - 1; i++) {
        const a = kfs[i];
        const b = kfs[i + 1];
        if (frame >= a.f && frame <= b.f) {
          const span = Math.max(1, b.f - a.f);
          const raw = Math.min(1, Math.max(0, (frame - a.f) / span));
          pose = lerpPose(kfPose(a.k), kfPose(b.k), applyEase(raw, b.k.easing ?? "easeInOutCubic"));
          break;
        }
      }
    }
  } else {
    const motion = camera.motion ?? "none";
    const easeOut = Easing.out(Easing.cubic);
    if (motion === "slow_push") {
      pose.scale = interpolate(frame, [0, endF], [1.0, 1.07], { extrapolateRight: "clamp", easing: easeOut });
    } else if (motion === "flat_focus_left") {
      pose.scale = interpolate(frame, [0, Math.min(36, endF)], [1.0, 1.09], { extrapolateRight: "clamp", easing: easeOut });
      pose.x = interpolate(frame, [0, Math.min(36, endF)], [0, 48], { extrapolateRight: "clamp", easing: easeOut });
    } else if (motion === "flat_focus_right") {
      pose.scale = interpolate(frame, [0, Math.min(36, endF)], [1.0, 1.09], { extrapolateRight: "clamp", easing: easeOut });
      pose.x = interpolate(frame, [0, Math.min(36, endF)], [0, -48], { extrapolateRight: "clamp", easing: easeOut });
    } else if (motion === "pan_sweep") {
      pose.scale = 1.05;
      pose.x = interpolate(frame, [0, endF], [32, -32], { extrapolateRight: "clamp" });
    }
  }

  const { scale, x, y, rx, ry, rz, z } = pose;
  const has3d = rx !== 0 || ry !== 0 || rz !== 0 || z !== 0;
  if (scale === 1 && x === 0 && y === 0 && !has3d) {
    return <>{children}</>;
  }

  const transform = has3d
    ? `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) rotateZ(${rz.toFixed(3)}deg) scale(${scale.toFixed(4)})`
    : `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

  return (
    <AbsoluteFill style={{ overflow: "hidden", perspective: has3d ? camera.perspective ?? 1100 : undefined }}>
      <AbsoluteFill
        style={{
          transform,
          transformOrigin: camera.origin ?? "50% 45%",
          transformStyle: has3d ? "preserve-3d" : undefined,
          backfaceVisibility: "hidden",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
