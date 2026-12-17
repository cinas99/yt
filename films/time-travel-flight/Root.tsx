import { Composition } from "remotion"; import { Scene } from "./Composition";
export const Root: React.FC = () => <Composition id="TimeTravelFlight" component={Scene} durationInFrames={990} fps={30} width={1080} height={1920} />;
