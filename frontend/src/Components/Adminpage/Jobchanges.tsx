import { Link, useSearchParams, useNavigate } from "react-router-dom";
import type { Job } from "../../Config";
import useFetch from "../../hooks/Usefetchpost";
import Problem from "../Problem";
import Workspace, { Drawer } from "../Workspace";

import Postjobs from "./Postjobs";
export default function Jobchanges() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const id = params.get("id");
  return (
    <Workspace
      admin
      title="Edit job"
      subtitle="Review your changes before publishing."
    >
      <Drawer title="Edit job" close={() => navigate("/aboutadmin")}>
        {id ? (
          <EditJob key={id} id={id} />
        ) : (
          <Link to="/aboutadmin">Choose a job first</Link>
        )}
      </Drawer>
    </Workspace>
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
