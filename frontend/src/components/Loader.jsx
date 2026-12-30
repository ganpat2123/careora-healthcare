export default function Loader({ label = "Loading Bundelkhand Hospital…" }) {
  return (
    <div className="bundelkhand-loader" role="status">
      <span className="spinner-border spinner-border-sm" aria-hidden="true" />{" "}
      {label}
    </div>
  );
}
