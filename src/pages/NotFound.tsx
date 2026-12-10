import { Link } from "react-router";

export default function NotFound() {
  return (
    <main className="page">
      <div className="state-box" style={{ marginTop: 36 }}>
        <h2>That page is not on the desk</h2>
        <p>The route does not exist. Head back to the radar and pick an asset.</p>
        <Link className="btn btn-outline" to="/">
          Back to Radar
        </Link>
      </div>
    </main>
  );
}
