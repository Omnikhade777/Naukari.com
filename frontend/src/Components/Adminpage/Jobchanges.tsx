import { Link, useSearchParams } from "react-router-dom";
import type { Job } from "../../Config";
import useFetch from "../../hooks/Usefetchpost";
import Problem from "../Problem";
import Header from "../Candidatepages/Header";
import Postjobs from "./Postjobs";
export default function Jobchanges() {
  const [params] = useSearchParams();
  const id = params.get("id");
  return (
    <>
      <Header role="admin" />
      <main className="page">
        {id ? (
          <EditJob key={id} id={id} />
        ) : (
          <Link to="/aboutadmin">Choose a job first</Link>
        )}
      </main>
    </>
  );
}
function EditJob({ id }: { id: string }) {
  const result = useFetch<{ job?: Job[] }>(
    "/adminjobhandler/job/" + encodeURIComponent(id),
  );
  const account = useFetch<{ data: { id: string } }>(
    "/adminoperations/aboutadmin",
  );
  const job = result.data?.job?.[0];
  if (result.loading || result.error) return <Problem {...result} />;
  if (account.loading || account.error) return <Problem {...account} />;
  if (!job || job.adminId !== account.data?.data.id)
    return <p>Job unavailable.</p>;
  return <Postjobs job={job} />;
}
