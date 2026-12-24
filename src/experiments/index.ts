import type { ComponentType } from "react";
import { Wiggle } from "./Wiggle";

export type Experiment = {
  id: string;
  title: string;
  blurb: string;
  techniques: string; // finishes the sentence "Built with ..."
  component: ComponentType;
};

// Every experiment lives in its own file in this folder.
// To add a new one: create the component, then add an entry here.
export const experiments: Experiment[] = [
  {
    id: "wiggle",
    title: "Wiggle",
    blurb: "Throw a card and watch it stretch in flight, squash against the walls and settle.",
    techniques: "Motion values, springs and drag gestures",
    component: Wiggle,
  },
];
