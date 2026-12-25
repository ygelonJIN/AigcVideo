import React from "react";
import { Folder } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import {
  VGBrollFullscreenDim,
  VGBrollFullscreenDimSchema,
} from "../components/visual_charts/VG_Broll_Batch2";

/**
 * 布局直用底座分类（与普通内容/媒体组件隔离）：
 * 存放由画面形态直接调用的专用底座（如形态 2 全屏压暗 B-roll）。
 */
export const LayoutBaseFolder: React.FC = () => (
  <Folder name="01-Layout-Base">
    <SfxComposition id="A111-VGBrollFullscreenDim" component={VGBrollFullscreenDim} schema={VGBrollFullscreenDimSchema} defaultProps={VGBrollFullscreenDimSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
  </Folder>
);
