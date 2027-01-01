import { Link } from "react-router-dom";
import SearchLandscape from "../Candidatepages/SearchLandscape";
export default function NotFoundroute() {
  return (
    <main className="page panel text-center">
      <div className="lost">
        <SearchLandscape />
      </div>
      <div className="eyebrow justify-center">404</div>
      <h1>Page not found</h1>
      <Link className="primary" to="/">
        Back to HubHire
      </Link>
    </main>
  );
}
