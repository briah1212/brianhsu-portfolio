import { BuilderArt } from "./art/BuilderArt";
import { ThinkerArt } from "./art/ThinkerArt";
import { TyperArt } from "./art/TyperArt";

/** A drawing of him that does something when clicked. Decoration only. */
function Toy({
  name,
  className,
  children,
}: {
  name: string;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      data-home={name}
      aria-hidden="true"
      tabIndex={-1}
      className={className}
    >
      {children}
    </button>
  );
}

/** Hammers beside a title. */
export function Builder() {
  return (
    <Toy name="builder" className="home-builder">
      <BuilderArt />
    </Toy>
  );
}

/** Types on his laptop, floating. */
export function Typer() {
  return (
    <div className="relative w-60 max-w-full animate-bob [animation-delay:-2s] [animation-duration:5.5s]">
      <Toy name="typer" className="home-typer">
        <TyperArt />
      </Toy>
    </div>
  );
}

/** Comes up in the corner when nobody has moved for a while. */
export function Idler() {
  return (
    <Toy name="idler" className="home-idler">
      <ThinkerArt />
    </Toy>
  );
}
