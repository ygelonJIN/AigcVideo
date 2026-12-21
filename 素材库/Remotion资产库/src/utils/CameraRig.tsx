import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type CameraMotionPreset =
  | "none"
  | "slow_push"
  | "flat_focus_left"
  | "flat_focus_right"
  | "pan_sweep";

export interface CameraKeyframe {
  frame: number;
  scale?: number;
  x?: number;
  y?: number;
  easing?: "linear" | "easeInOutCubic" | "expoOut";
}

export interface CameraConfig {
  motion?: CameraMotionPreset;
  keyframes?: CameraKeyframe[];
}

function applyEase(t: number, mode?: CameraKeyframe["easing"]): number {
  if (mode === "expoOut") return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  if (mode === "easeInOutCubic") {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  return t;
}

/**
 * 纯平面 2D 镜头推拉/平移聚焦包装（仅 scale + translateX/Y，严禁 3D 旋转与立体厚边）。
 * 支持 AE 式分段缓动插值（默认 easeInOutCubic）。
 */
export const CameraRig: React.FC<{
  camera?: CameraConfig;
  children: React.ReactNode;
}> = ({ camera, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  if (!camera || (!camera.motion && (!camera.keyframes || camera.keyframes.length === 0))) {
    return <>{children}</>;
  }

  let scale = 1;
  let tx = 0;
  let ty = 0;
  const endF = Math.max(2, durationInFrames - 1);

  if (camera.keyframes && camera.keyframes.length >= 2) {
    const kfs = [...camera.keyframes].sort((a, b) => a.frame - b.frame);
    if (frame <= kfs[0].frame) {
      scale = kfs[0].scale ?? 1;
      tx = kfs[0].x ?? 0;
      ty = kfs[0].y ?? 0;
    } else if (frame >= kfs[kfs.length - 1].frame) {
      const last = kfs[kfs.length - 1];
      scale = last.scale ?? 1;
      tx = last.x ?? 0;
      ty = last.y ?? 0;
    } else {
      for (let i = 0; i < kfs.length - 1; i++) {
        const a = kfs[i];
        const b = kfs[i + 1];
        if (frame >= a.frame && frame <= b.frame) {
          const span = Math.max(1, b.frame - a.frame);
          const raw = Math.min(1, Math.max(0, (frame - a.frame) / span));
          const p = applyEase(raw, b.easing ?? "easeInOutCubic");
          scale = (a.scale ?? 1) + ((b.scale ?? 1) - (a.scale ?? 1)) * p;
          tx = (a.x ?? 0) + ((b.x ?? 0) - (a.x ?? 0)) * p;
          ty = (a.y ?? 0) + ((b.y ?? 0) - (a.y ?? 0)) * p;
          break;
        }
      }
    }
  } else {
    const motion = camera.motion ?? "none";
    const easeOut = Easing.out(Easing.cubic);
    if (motion === "slow_push") {
      scale = interpolate(frame, [0, endF], [1.0, 1.07], { extrapolateRight: "clamp", easing: easeOut });
    } else if (motion === "flat_focus_left") {
      scale = interpolate(frame, [0, Math.min(36, endF)], [1.0, 1.09], { extrapolateRight: "clamp", easing: easeOut });
      tx = interpolate(frame, [0, Math.min(36, endF)], [0, 48], { extrapolateRight: "clamp", easing: easeOut });
    } else if (motion === "flat_focus_right") {
      scale = interpolate(frame, [0, Math.min(36, endF)], [1.0, 1.09], { extrapolateRight: "clamp", easing: easeOut });
      tx = interpolate(frame, [0, Math.min(36, endF)], [0, -48], { extrapolateRight: "clamp", easing: easeOut });
    } else if (motion === "pan_sweep") {
      scale = 1.05;
      tx = interpolate(frame, [0, endF], [32, -32], { extrapolateRight: "clamp" });
    }
  }

  if (scale === 1 && tx === 0 && ty === 0) {
    return <>{children}</>;
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
          transformOrigin: "50% 45%",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
