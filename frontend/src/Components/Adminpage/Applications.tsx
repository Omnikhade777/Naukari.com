import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Mail, CalendarDays, Check, X } from "lucide-react";
import { api, date, message, type Job } from "../../Config";
import useFetch from "../../hooks/Usefetchpost";
import Workspace, { Empty } from "../Workspace";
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
  if (!id)
    return (
      <Workspace admin title="Applications" subtitle="Select an opening.">
        <Empty title="Choose a job first" link="/aboutadmin" label="My jobs" />
      </Workspace>
    );
  return <Review id={id} key={id} />;
}
function Review({ id }: { id: string }) {
  const result = useFetch<{
    getalljobapplications: { applications: Applicant[] };
  }>("/adminoperations/job-applications/" + encodeURIComponent(id));
  const role = useFetch<{ job?: Job[] }>(
    "/adminjobhandler/job/" + encodeURIComponent(id),
  );
  const job = role.data?.job?.[0];
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [decisions, setDecisions] = useState<Record<string, string>>({});
  const people = (result.data?.getalljobapplications.applications ?? []).filter(
    (item) =>
      (item.candidate.name + " " + item.candidate.email)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const current = people.find((item) => item.id === selected) ?? people[0];
  async function decide(item: Applicant, status: "ACCEPTED" | "REJECTED") {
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
      setDecisions((previous) => ({ ...previous, [item.id]: status }));
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Workspace
      admin
      title="Review applicants"
      subtitle={job?.title || "Job applications"}
    >
      <Link className="link" to="/aboutadmin">
        ← My jobs
      </Link>
      <Problem {...role} />
      <Problem {...result} />
      {!result.loading && !result.error && (
        <div className="columns review">
          <section className="panel">
            <h2>Applicants ({people.length})</h2>
            <input
              type="search"
              aria-label="Search applicants"
              className="my-4"
              placeholder="Search name or email"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setError("");
              }}
            />
            {people.map((person) => (
              <button
                key={person.id}
                aria-pressed={current === person}
                className="record"
                onClick={() => {
                  setSelected(person.id);
                  setError("");
                }}
              >
                <span className="initial">
                  {person.candidate.name.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <strong>{person.candidate.name}</strong>
                  <p>{date(person.appliedAt)}</p>
                </div>
                {decisions[person.id] && (
                  <span className={"pill " + decisions[person.id]}>
                    {decisions[person.id].toLowerCase()}
                  </span>
                )}
              </button>
            ))}
            {!people.length && (
              <Empty title={query ? "No matches" : "No applications yet"} />
            )}
          </section>
          {current && (
            <article className="panel">
              <div className="initial large">
                {current.candidate.name.slice(0, 1).toUpperCase()}
              </div>
              <h2 className="mt-4">{current.candidate.name}</h2>
              <div className="meta">
                <span>
                  <Mail />
                  {current.candidate.email}
                </span>
                <span>
                  <CalendarDays />
                  Applied {date(current.appliedAt)}
                </span>
              </div>
              {job && (
                <div className="inset">
                  <strong>{job.title}</strong>
                  <p>
                    {job.location} · {job.jobtype}
                  </p>
                  <div className="tags">
                    {job.skillsrequired.map((skill, i) => (
                      <span key={i}>{skill}</span>
                    ))}
                  </div>
                </div>
              )}
              <div className="actions">
                <button
                  className="primary"
                  disabled={busy || decisions[current.id] === "ACCEPTED"}
                  onClick={() => decide(current, "ACCEPTED")}
                >
                  <Check size={17} />
                  Accept
                </button>
                <button
                  className="danger"
                  disabled={busy || decisions[current.id] === "REJECTED"}
                  onClick={() => decide(current, "REJECTED")}
                >
                  <X size={17} />
                  Reject
                </button>
              </div>
              {error && <p role="alert">{error}</p>}
              {decisions[current.id] ? (
                <p className="success" role="status">
                  Decision saved · {decisions[current.id].toLowerCase()}
                </p>
              ) : (
                <small className="block mt-4">
                  Earlier decisions aren’t available in this view.
                </small>
              )}
            </article>
          )}
        </div>
      )}
    </Workspace>
  );
}
