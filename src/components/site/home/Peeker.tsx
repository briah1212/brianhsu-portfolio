import { PeekerArt } from "./art/PeekerArt";

/** The little guy behind the laptop. This goes under its picture. */
export function Peeker() {
  return (
    <span data-home="peeker" hidden aria-hidden="true" className="home-peeker">
      <span>
        <PeekerArt />
      </span>
    </span>
  );
}

/** His hands on its edge. These go over the picture. */
export function PeekerHands() {
  return (
    <span data-home="peeker-hands" aria-hidden="true" className="home-hands">
      <i />
      <i />
    </span>
  );
}
