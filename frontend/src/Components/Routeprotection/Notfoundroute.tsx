import { Link } from "react-router-dom";
export default function NotFoundroute() {
  return (
    <main className="page">
      <h1>Page not found</h1>
      <Link className="link" to="/">
        Back to HubHire
      </Link>
    </main>
  );
}
