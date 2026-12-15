import type { ComponentType } from "react";
import { Wiggle } from "./Wiggle";

export type Experiment = {
  id: string;
  title: string;
  blurb: string;
  component: ComponentType;
};

// Every experiment lives in its own file in this folder.
// To add a new one: create the component, then add an entry here.
export const experiments: Experiment[] = [
  {
    id: "wiggle",
    title: "Wiggle",
    blurb: "Cards that react to hover, tap and drag.",
    component: Wiggle,
  },
];
