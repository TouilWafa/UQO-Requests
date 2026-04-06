import "./Spinner.css";

export default function Spinner({ text = "Chargement…" }) {
  return (
    <div className="spinner-wrap">
      <span className="spinner" />
      {text && <span className="spinner-text">{text}</span>}
    </div>
  );
}