import React from "react";
import { Folder } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import {
  BaseTransitionSchema,
  TR03PillarSweep,
} from "../components/full_transitions/FullPageTransitions";
import {
  CT01BroadcastLouvers,
  CT02SwissGridMosaic,
  CT03DiagonalRibbonWall,
  CT07CornerCheckeredMatte,
} from "../components/full_transitions/ComplexTransitions";

export const FullTransitionsFolder: React.FC = () => (
  <>
    <Folder name="Complex-Transitions">
      <SfxComposition
        id="TR03-PillarSweep"
        component={TR03PillarSweep}
        schema={BaseTransitionSchema}
        defaultProps={BaseTransitionSchema.parse({})}
        durationInFrames={20}
        fps={30}
        width={1080}
        height={1920}
      />
      <SfxComposition
        id="CT01-BroadcastLouvers"
        component={CT01BroadcastLouvers}
        schema={BaseTransitionSchema}
        defaultProps={BaseTransitionSchema.parse({})}
        durationInFrames={22}
        fps={30}
        width={1080}
        height={1920}
      />
      <SfxComposition
        id="CT02-SwissGridMosaic"
        component={CT02SwissGridMosaic}
        schema={BaseTransitionSchema}
        defaultProps={BaseTransitionSchema.parse({})}
        durationInFrames={24}
        fps={30}
        width={1080}
        height={1920}
      />
      <SfxComposition
        id="CT03-DiagonalRibbonWall"
        component={CT03DiagonalRibbonWall}
        schema={BaseTransitionSchema}
        defaultProps={BaseTransitionSchema.parse({})}
        durationInFrames={24}
        fps={30}
        width={1080}
        height={1920}
      />
      <SfxComposition
        id="CT07-CornerCheckeredMatte"
        component={CT07CornerCheckeredMatte}
        schema={BaseTransitionSchema}
        defaultProps={BaseTransitionSchema.parse({})}
        durationInFrames={26}
        fps={30}
        width={1080}
        height={1920}
      />
    </Folder>
  </>
);
