import React from "react";
import { FullBleedStudioFolder } from "./folders/FullBleedStudioFolder";
import { LayoutBaseFolder } from "./folders/LayoutBaseFolder";
import { OverlayBrollFolder } from "./folders/OverlayBrollFolder";
import { FullTransitionsFolder } from "./folders/FullTransitionsFolder";
import { NvidiaReviewFolder } from "./folders/NvidiaReviewFolder";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <FullBleedStudioFolder />
      <LayoutBaseFolder />
      <OverlayBrollFolder />
      <FullTransitionsFolder />
      <NvidiaReviewFolder />
    </>
  );
};
