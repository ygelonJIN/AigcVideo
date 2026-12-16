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
}

export interface CameraConfig {
  motion?: CameraMotionPreset;
  keyframes?: CameraKeyframe[];
}

/**
 * 纯平面 2D 镜头推拉/平移聚焦包装（仅 scale + translateX/Y，严禁 3D 旋转与立体厚边）。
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
    const frames = kfs.map((k) => k.frame);
    const scales = kfs.map((k) => k.scale ?? 1);
    const xs = kfs.map((k) => k.x ?? 0);
    const ys = kfs.map((k) => k.y ?? 0);
    scale = interpolate(frame, frames, scales, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    tx = interpolate(frame, frames, xs, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    ty = interpolate(frame, frames, ys, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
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
