import React from "react";
import { Composition } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import {
  DU02TimelineDelivery, DU02TimelineDeliverySchema,
  DU03BreadcrumbsPath, DU03BreadcrumbsPathSchema,
  DU06NavbarCommandHeader, DU06NavbarCommandHeaderSchema,
  DU20ListDeliverables, DU20ListDeliverablesSchema,
  DU31ChatConsultFlow, DU31ChatConsultFlowSchema,
} from "../components/daisyui/DU_Approved_Batch1";

export const DaisyuiApprovedItems: React.FC = () => (
  <>
    <SfxComposition id="A93-DUTimelineDelivery" component={DU02TimelineDelivery} schema={DU02TimelineDeliverySchema} defaultProps={DU02TimelineDeliverySchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A94-DUBreadcrumbsPath" component={DU03BreadcrumbsPath} schema={DU03BreadcrumbsPathSchema} defaultProps={DU03BreadcrumbsPathSchema.parse({})} durationInFrames={95} fps={30} width={1080} height={1920} />
    <SfxComposition id="A95-DUNavbarCommandHeader" component={DU06NavbarCommandHeader} schema={DU06NavbarCommandHeaderSchema} defaultProps={DU06NavbarCommandHeaderSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A98-DUListDeliverables" component={DU20ListDeliverables} schema={DU20ListDeliverablesSchema} defaultProps={DU20ListDeliverablesSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A99-DUChatConsultFlow" component={DU31ChatConsultFlow} schema={DU31ChatConsultFlowSchema} defaultProps={DU31ChatConsultFlowSchema.parse({})} durationInFrames={115} fps={30} width={1080} height={1920} />
  </>
);

export const DaisyuiFolder: React.FC = () => null;
