import React, { useMemo } from "react";
import { Audio, Composition, Sequence, getRemotionEnvironment, staticFile } from "remotion";
import { CameraRig } from "./CameraRig";
import sfxMapRaw from "./sfx_map.json";

export interface SfxEvent {
  frame: number;
  sfx: string;
  volume?: number;
  cueIndex?: number;
  cueOffset?: number;
}

interface SfxEntry {
  sfx?: string;
  events?: SfxEvent[];
}

const SFX_MAP: Record<string, SfxEntry> = sfxMapRaw as Record<string, SfxEntry>;

export function resolveSfxEvents(compId: string, override?: string): SfxEvent[] {
  if (override) {
    return [{ frame: 0, sfx: override, volume: 0.78 }];
  }
  const hit = SFX_MAP[compId];
  if (hit?.events && hit.events.length > 0) {
    return hit.events;
  }
  if (hit?.sfx) {
    return [{ frame: 0, sfx: hit.sfx, volume: 0.78 }];
  }
  return [];
}

export interface SfxCompositionProps {
  id: string;
  component: React.ComponentType<any>;
  schema?: any;
  defaultProps?: any;
  durationInFrames: number;
  fps: number;
  width: number;
  height: number;
  previewSfx?: string;
}

/**
 * 仅在 Remotion Studio (localhost:3300) 预览时按多卡点时间轴播放自研 .wav 音效；
 * 命令行渲染透明 .mov 时自动静音，由 build_video.py 按同一份 sfx_map.json 统一混音，绝不重音。
 */
export const SfxComposition: React.FC<SfxCompositionProps> = ({
  component: Comp,
  id,
  previewSfx,
  durationInFrames,
  ...rest
}) => {
  const events = resolveSfxEvents(id, previewSfx);
  const Wrapped = useMemo(() => {
    const Inner: React.FC<any> = (props) => {
      const env = getRemotionEnvironment();
      const fontUrl = staticFile("fonts/NotoSerifSC.ttf");
      return (
        <>
          <style>{`@font-face { font-family: 'Noto Serif SC'; src: url('${fontUrl}') format('truetype'); font-weight: 100 900; font-style: normal; font-display: block; }`}</style>
          <CameraRig camera={props?.camera} cueFrames={props?.cueFrames}>
            <Comp {...props} />
          </CameraRig>
          {env.isStudio &&
            events
              .map((ev) => {
                const resolvedFrame =
                  Array.isArray(props?.cueFrames) &&
                  typeof ev.cueIndex === "number" &&
                  props.cueFrames[ev.cueIndex] != null
                    ? Number(props.cueFrames[ev.cueIndex]) + (ev.cueOffset ?? 0)
                    : ev.frame;
                return { ...ev, resolvedFrame };
              })
              .filter((ev) => ev.resolvedFrame >= 0)
              .map((ev, idx) => (
                <Sequence key={`${ev.resolvedFrame}-${idx}`} from={Math.round(ev.resolvedFrame)} layout="none">
                  <Audio
                    src={staticFile(`sfx/${ev.sfx}`)}
                    volume={ev.volume ?? 0.75}
                  />
                </Sequence>
              ))}
        </>
      );
    };
    return Inner;
  }, [Comp, events, durationInFrames]);

  return (
    <Composition
      id={id}
      component={Wrapped}
      durationInFrames={durationInFrames}
      calculateMetadata={({ props }: { props: Record<string, any> }) => {
        const cues = Array.isArray(props?.cueFrames) ? props.cueFrames : [];
        const maxCue = cues.length > 0 ? Math.max(...cues.map((n: any) => Number(n) || 0)) : 0;
        const reqDur = Number(props?.durationInFrames) || 0;
        const finalDur = Math.max(durationInFrames, reqDur, maxCue > 0 ? maxCue + 45 : 0);
        return { durationInFrames: finalDur };
      }}
      {...(rest as any)}
    />
  );
};
