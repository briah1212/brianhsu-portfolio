import { eyesOf } from "./drawing";
import { find, type Life } from "./life";

const WAITS_FOR = 14_000;

/** Leave the page alone for a while, and he wonders where you went. */
export function startIdler(life: Life) {
  const element = find("idler");
  const eyes = eyesOf(element);
  let cancel = () => {};

  /** Another one of him is on screen. */
  const isElsewhere = () => {
    const typer = find("typer").getBoundingClientRect();
    return (
      life.hero.getBoundingClientRect().bottom > 150 ||
      (typer.top < innerHeight - 120 && typer.bottom > 0)
    );
  };

  const comeUp = () => {
    if (isElsewhere()) return;
    element.dataset.shown = "";
    if (!life.isCalm) eyes.lookAt(life.pointer.x, life.pointer.y, 4);
    life.say(element, "Still there?", element.offsetWidth * 0.4, -8, 5000);
  };
  const wake = () => {
    delete element.dataset.shown;
    cancel();
    cancel = life.after(WAITS_FOR, comeUp);
  };
  for (const type of ["pointermove", "pointerdown", "scroll", "keydown"]) {
    life.on(window, type, wake, { passive: true });
  }
  wake();
}
