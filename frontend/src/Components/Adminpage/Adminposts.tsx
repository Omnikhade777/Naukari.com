import { useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import { api, date, message } from "../../Config";
import useJobs from "../../hooks/UseRecommend";
import { Empty } from "../Workspace";
import RoleIcon from "../RoleIcon";
import Problem from "../Problem";
import type { Posting } from "./Aboutpage";

export default function Adminposts({
  id,
  jobs,
  filter,
  refresh,
}: {
  id: string;
  jobs: Posting[];
  filter: string | null;
  refresh: () => void;
}) {
  const result = useJobs("/adminjobhandler/adminpostedjobs/" + id);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function remove(jobId: string) {
    if (!confirm("Delete this post and its applications?")) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api.delete("/adminjobhandler/deletepostbyid/" + jobId);
      refresh();
      result.retry();
      setNotice("Job deleted.");
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  const visible = result.jobs
    .filter((job) => {
      const remaining = Date.parse(job.deadline) - Date.now();
      const active = remaining >= 0 && Date.parse(job.postedAt) <= Date.now();
      if (filter === "active" && !active) return false;
      if (filter === "closing" && (!active || remaining >= 7 * 86400000))
        return false;
      return [job.title, job.location]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase());
    })
    .sort((a, b) => Date.parse(a.deadline) - Date.parse(b.deadline));
  return (
    <section className="panel">
      <div className="row">
        <h2>
          {filter === "closing"
            ? "Closing within 7 days"
            : filter === "active"
              ? "Active jobs"
              : "Your openings"}
        </h2>
        <input
          className="quick-filter"
          type="search"
          aria-label="Search your jobs"
          placeholder="Search title or location"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {(filter === "closing" || filter === "active") && (
        <Link className="link" to="/aboutadmin">
          Show all jobs
        </Link>
      )}
      <Problem {...result} />
      {error && <p role="alert">{error}</p>}
      {notice && (
        <p role="status" className="success">
          {notice}
        </p>
      )}
      {!result.loading && !result.error && !visible.length && (
        <Empty
          title="No openings here yet"
          link="/aboutadmin?view=post"
          label="Post a job"
        />
      )}
      {visible.map((job) => {
        const count = jobs.find((item) => item.id === job.id)?._count
          .applications;
        const closed = Date.parse(job.deadline) < Date.now();
        const scheduled = Date.parse(job.postedAt) > Date.now();
        return (
          <article className="posting" key={job.id}>
            <RoleIcon title={job.title} />
            <details>
              <summary>{job.title}</summary>
              <p className="whitespace-pre-line">{job.description}</p>
              <p>
                {job.salary} · {job.skillsrequired.join(", ")}
              </p>
              <small>Posted {date(job.postedAt)}</small>
            </details>
            <p>
              {[job.location, job.jobtype].filter(Boolean).join(" · ")} ·{" "}
              {closed ? "Closed" : "Deadline"} {date(job.deadline)}
            </p>
            <div className="manage">
              <span
                className={"pill " + (closed || scheduled ? "" : "ACCEPTED")}
              >
                {closed ? "Closed" : scheduled ? "Scheduled" : "Active"}
              </span>
              <Link className="link" to={"/application?id=" + job.id}>
                {count ?? ""} Applicants
              </Link>
              <Link
                className="tool"
                aria-label={"Edit " + job.title}
                to={"/joboperation?id=" + job.id}
              >
                <Pencil size={17} />
              </Link>
              <button
                className="tool"
                aria-label={"Delete " + job.title}
                disabled={busy}
                onClick={() => remove(job.id)}
              >
                <Trash2 size={17} />
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
}
