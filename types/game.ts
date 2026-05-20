export type GameState = "loading" | "start" | "playing" | "over";

export interface Bird {
  x: number;
  y: number;
  vy: number;
  r: number;
}

export interface Pipe {
  x: number;
  gapY: number;
  passed?: boolean;
}