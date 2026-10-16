// Nav pulsar indicator. Decorative, server component (no state, pure CSS).
// Styles and keyframes (`pulsar-emit`, `pulsar-flash`) live in globals.css.
export function Pulsar() {
  return (
    <span className="pulsar" aria-hidden="true">
      <span className="pulsar__ring" />
      <span className="pulsar__ring" />
      <span className="pulsar__core" />
    </span>
  );
}
