import React from "react";
import { SfxComposition } from "../utils/SfxComposition";
import {
  VG04ImageLoupeZoom, VG04ImageLoupeZoomSchema,
  VG05ImageCropZoomIn, VG05ImageCropZoomInSchema,
  VG13ImageStatBadge, VG13ImageStatBadgeSchema,
  VG22NivoFunnelConvert, VG22NivoFunnelConvertSchema,
  VG31NivoGroupedBar, VG31NivoGroupedBarSchema,
  VG33NivoDivergingBar, VG33NivoDivergingBarSchema,
  VG74PyramidLayers, VG74PyramidLayersSchema,
} from "../components/visual_charts/VG_Approved_Batch1";

export const VisualChartsApprovedItems: React.FC = () => (
  <>
    <SfxComposition id="A104-VGImageLoupeZoom" component={VG04ImageLoupeZoom} schema={VG04ImageLoupeZoomSchema} defaultProps={VG04ImageLoupeZoomSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A105-VGImageCropZoomIn" component={VG05ImageCropZoomIn} schema={VG05ImageCropZoomInSchema} defaultProps={VG05ImageCropZoomInSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A106-VGImageStatBadge" component={VG13ImageStatBadge} schema={VG13ImageStatBadgeSchema} defaultProps={VG13ImageStatBadgeSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A107-VGNivoFunnelConvert" component={VG22NivoFunnelConvert} schema={VG22NivoFunnelConvertSchema} defaultProps={VG22NivoFunnelConvertSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A108-VGNivoGroupedBar" component={VG31NivoGroupedBar} schema={VG31NivoGroupedBarSchema} defaultProps={VG31NivoGroupedBarSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A109-VGNivoDivergingBar" component={VG33NivoDivergingBar} schema={VG33NivoDivergingBarSchema} defaultProps={VG33NivoDivergingBarSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A110-VGPyramidLayers" component={VG74PyramidLayers} schema={VG74PyramidLayersSchema} defaultProps={VG74PyramidLayersSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
  </>
);

export const VisualChartsFolder: React.FC = () => null;
