import { Link, useSearchParams } from "react-router-dom";
import Header from "./Header";
import { Jobs } from "./Mainpage";
export default function Similarjobs() {
  const [params] = useSearchParams();
  const id = params.get("id");
  return (
    <>
      <Header role="candidate" />
      <main className="page">
        <h1>Similar jobs</h1>
        {id ? (
          <Jobs
            key={id}
            exclude={id}
            url={"/candidatefeatures/similarjobs/" + encodeURIComponent(id)}
          />
        ) : (
          <Link to="/mainpage">Choose a job first</Link>
        )}
      </main>
    </>
  );
}
