import { Link, useSearchParams } from "react-router-dom";
import Header from "../Candidatepages/Header";
import useFetch from "../../hooks/Usefetchpost";
import Problem from "../Problem";
import Adminposts from "./Adminposts";
import Mostappliedjobs from "./Mostappliedjobs";
import Postjobs from "./Postjobs";
export default function Aboutpage() {
  const result = useFetch<{
    data: { id: string; email: string; name: string };
  }>("/adminoperations/aboutadmin");
  const admin = result.data?.data;
  const [params] = useSearchParams();
  const view = params.get("view");
  return (
    <>
      <Header role="admin" />
      <main className="page">
        <Problem {...result} />
        {admin && (
          <>
            <h1>{admin.name}</h1>
            <p>{admin.email}</p>
            <small>Employer ID · {admin.id}</small>
            <nav className="tabs">
              <Link className={!view ? "active" : ""} to="/aboutadmin">
                My jobs
              </Link>
              <Link
                className={view === "stats" ? "active" : ""}
                to="?view=stats"
              >
                Most applied
              </Link>
              <Link className={view === "post" ? "active" : ""} to="?view=post">
                Post a job
              </Link>
            </nav>
            {view === "post" ? (
              <Postjobs />
            ) : view === "stats" ? (
              <Mostappliedjobs />
            ) : (
              <Adminposts id={admin.id} />
            )}
          </>
        )}
      </main>
    </>
  );
}
