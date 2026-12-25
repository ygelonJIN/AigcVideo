import React from "react";
import { AbsoluteFill } from "remotion";
import { z } from "zod";
import { THEMES } from "../../themes/tokens";
import {
  FullBleedBaseSchema,
  FullBleedCamera,
  FullBleedRigPreset,
  FullBleedStage,
} from "./FullBleedKit";

/**
 * 批量全屏演播室适配器（供 00-FullBleed-Batch2-Review 审核）。
 * - 统一铺满 1080×1920 无边框演播室网格底 + 右下角 sourceText + 可选 safeGuides
 * - 统一走 FullBleedCamera 10 套差异化 3D 机位（防左右裁边）
 * - 自动向下透传 transparentBg: true，消除双重底框与双重网格
 */
export function makeFullBleedComponent<TSchema extends z.ZodObject<any>>(
  Inner: React.FC<any>,
  innerSchema: TSchema,
  defaultRig: FullBleedRigPreset,
  options?: {
    defaultSource?: string;
    contentScale?: number;
    contentOffsetY?: number;
    defaultTilt?: number;
  }
) {
  const Schema = innerSchema.extend({
    ...FullBleedBaseSchema,
    sourceText: z.string().default(options?.defaultSource ?? "来源：演示数据 / 业务模型示意"),
    tiltIntensity: z.number().min(0).max(1.4).default(options?.defaultTilt ?? 1),
    rig: FullBleedBaseSchema.rig.default(defaultRig),
  });

  const Comp: React.FC<z.infer<typeof Schema>> = (props) => {
    const {
      theme = "laochen",
      transparentBg = false,
      sourceText,
      showSafeGuides = false,
      tiltIntensity = options?.defaultTilt ?? 1,
      rig = defaultRig,
      ...rest
    } = props as any;
    const t = THEMES[(theme as "laochen" | "jack") ?? "laochen"];
    const scale = options?.contentScale ?? 1;
    const offsetY = options?.contentOffsetY ?? 0;

    return (
      <FullBleedStage
        t={t}
        transparentBg={transparentBg}
        sourceText={sourceText}
        showSafeGuides={showSafeGuides}
      >
        <FullBleedCamera rig={rig} tiltIntensity={tiltIntensity}>
          <AbsoluteFill
            style={{
              transform:
                scale !== 1 || offsetY !== 0
                  ? `translate3d(0, ${offsetY}px, 0) scale(${scale})`
                  : undefined,
              transformOrigin: "50% 48%",
            }}
          >
            <Inner {...rest} theme={theme} transparentBg={true} />
          </AbsoluteFill>
        </FullBleedCamera>
      </FullBleedStage>
    );
  };

  return { Comp, Schema };
}
