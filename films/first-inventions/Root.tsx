import { Composition } from "remotion"; import { Scene } from "./Composition"; import { DUR } from "./captions";
export const Root: React.FC = () => <Composition id="FirstInventions" component={Scene} durationInFrames={Math.round(DUR * 30)} fps={30} width={1920} height={1080} />;
