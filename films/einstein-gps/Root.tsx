import { Composition } from "remotion";
import { Scene } from "./Composition";
export const Root: React.FC = () => (
  <Composition id="EinsteinGps" component={Scene} durationInFrames={1062} fps={30} width={1080} height={1920} />
);
