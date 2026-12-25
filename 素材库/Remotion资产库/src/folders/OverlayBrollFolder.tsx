import React from "react";
import { Folder } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import {
  VG04ImageLoupeZoom,
  VG04ImageLoupeZoomSchema,
  VG05ImageCropZoomIn,
  VG05ImageCropZoomInSchema,
  VG13ImageStatBadge,
  VG13ImageStatBadgeSchema,
} from "../components/visual_charts/VG_Approved_Batch1";
import {
  VGBrollRoundedCard,
  VGBrollRoundedCardSchema,
} from "../components/visual_charts/VG_Broll_Batch2";

/**
 * 普通 B-roll 与外部真图内容组件（共 4 款，在形态 3 网格底中按需选用）。
 */
export const OverlayBrollFolder: React.FC = () => (
  <Folder name="02-Broll-And-Image">
    <SfxComposition id="A112-VGBrollRoundedCard" component={VGBrollRoundedCard} schema={VGBrollRoundedCardSchema} defaultProps={VGBrollRoundedCardSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A104-VGImageLoupeZoom" component={VG04ImageLoupeZoom} schema={VG04ImageLoupeZoomSchema} defaultProps={VG04ImageLoupeZoomSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A105-VGImageCropZoomIn" component={VG05ImageCropZoomIn} schema={VG05ImageCropZoomInSchema} defaultProps={VG05ImageCropZoomInSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A106-VGImageStatBadge" component={VG13ImageStatBadge} schema={VG13ImageStatBadgeSchema} defaultProps={VG13ImageStatBadgeSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
  </Folder>
);
