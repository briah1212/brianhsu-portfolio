import { startBuilder } from "./builder";
import { startCab } from "./cab";
import { startCord } from "./cord";
import { startIdler } from "./idler";
import { createLife } from "./life";
import { startPeeker } from "./peeker";
import { startRunner } from "./runner";
import { startSky } from "./sky";
import { startTyper } from "./typer";

/** Brings Home to life. Gives back what stops it all. */
export function startHome(): () => void {
  const life = createLife();
  try {
    for (const start of [
      startSky,
      startCord,
      startCab,
      startRunner,
      startPeeker,
      startBuilder,
      startTyper,
      startIdler,
    ]) {
      start(life);
    }
  } catch (error) {
    life.stop();
    throw error;
  }
  return life.stop;
}
