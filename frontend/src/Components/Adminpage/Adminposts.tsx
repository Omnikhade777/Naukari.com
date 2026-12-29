import { useState } from "react";
import { Link } from "react-router-dom";
import { api, message } from "../../Config";
import useJobs from "../../hooks/UseRecommend";
import JobCard from "../JobCard";
import Problem from "../Problem";
export default function Adminposts({ id }: { id: string }) {
  const result = useJobs("/adminjobhandler/adminpostedjobs/" + id);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  async function remove(jobId: string) {
    if (!confirm("Delete this post and its applications?")) return;
    setBusy(jobId);
    setError("");
    try {
      await api.delete("/adminjobhandler/deletepostbyid/" + jobId);
      result.retry();
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy("");
    }
  }
  if (result.loading || result.error) return <Problem {...result} />;
  return (
    <div className="stack">
      {error && <p role="alert">{error}</p>}
      {!result.jobs.length && (
        <p className="panel">You haven’t posted any jobs yet.</p>
      )}
      {result.jobs.map((job) => (
        <JobCard job={job} key={job.id}>
          <div className="actions">
            <Link className="primary" to={"/application?id=" + job.id}>
              View applications
            </Link>
            <Link className="outlineBtn" to={"/joboperation?id=" + job.id}>
              Edit job
            </Link>
            <button
              disabled={!!busy}
              className="danger"
              onClick={() => remove(job.id)}
            >
              Delete
            </button>
          </div>
        </JobCard>
      ))}
    </div>
  );
}
