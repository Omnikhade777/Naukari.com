import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api, date, message } from "../../Config";
import Header from "../Candidatepages/Header";
import useFetch from "../../hooks/Usefetchpost";
import Problem from "../Problem";
type Applicant = {
  id: string;
  candidateId: string;
  jobId: string;
  appliedAt: string;
  candidate: { name: string; email: string };
};
export default function Applications() {
  const [params] = useSearchParams();
  const id = params.get("id");
  return (
    <>
      <Header role="admin" />
      <main className="page">
        <Link className="link" to="/aboutadmin">
          ← My jobs
        </Link>
        <h1 className="mt-5">Applications</h1>
        {id ? <List key={id} id={id} /> : <p>Choose a job first.</p>}
      </main>
    </>
  );
}
function List({ id }: { id: string }) {
  const result = useFetch<{
    getalljobapplications: { applications: Applicant[] };
  }>("/adminoperations/job-applications/" + encodeURIComponent(id));
  const applications = result.data?.getalljobapplications.applications;
  return (
    <div className="stack">
      <Problem {...result} />
      {applications?.length === 0 && (
        <p className="panel">No applications yet.</p>
      )}
      {applications?.map((item) => (
        <ApplicantCard key={item.id} item={item} />
      ))}
    </div>
  );
}
function ApplicantCard({ item }: { item: Applicant }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [decision, setDecision] = useState("");
  async function decide(status: "ACCEPTED" | "REJECTED") {
    setBusy(true);
    setError("");
    try {
      await api.post(
        "/adminoperations/handleapplicationstatus/" +
          item.jobId +
          "/" +
          item.candidateId,
        { status },
      );
      setDecision(status);
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className="panel">
      <h2>{item.candidate.name}</h2>
      <p>{item.candidate.email}</p>
      <small>Applied {date(item.appliedAt)}</small>
      <div className="actions">
        <button
          className="primary"
          disabled={busy}
          onClick={() => decide("ACCEPTED")}
        >
          Accept
        </button>
        <button
          className="danger"
          disabled={busy}
          onClick={() => decide("REJECTED")}
        >
          Reject
        </button>
        <strong role="status">{decision}</strong>
      </div>
      {error && <p role="alert">{error}</p>}
    </article>
  );
}
