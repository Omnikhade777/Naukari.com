import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, message, skills, type Job } from "../../Config";

function localTime(value: string) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
export default function Postjobs({
  job,
  onSaved,
}: {
  job?: Job;
  onSaved?: () => void;
}) {
  const [preview, setPreview] = useState<FormData>();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const postedAt = new Date(String(fields.postedAt));
    const deadline = new Date(String(fields.deadline));
    if (deadline <= postedAt) {
      setError("Deadline must be after the posting time.");
      return;
    }
    if (!preview) {
      setError("");
      setPreview(new FormData(event.currentTarget));
      event.currentTarget.closest("dialog")?.scrollTo(0, 0);
      return;
    }
    const body = {
      ...fields,
      postedAt,
      deadline,
      skillsrequired: skills(String(fields.skillsrequired)),
    };
    setError("");
    setBusy(true);
    try {
      if (job) await api.put("/adminjobhandler/updatejob/" + job.id, body);
      else await api.post("/adminjobhandler/jobpost", body);
      onSaved?.();
      navigate("/aboutadmin", {
        replace: true,
        state: { notice: job ? "Changes saved." : "Job posted." },
      });
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="panel stack" onSubmit={submit}>
      <div className="steps">
        <strong className={!preview ? "active" : ""}>1 · Job details</strong>
        <strong className={preview ? "active" : ""}>2 · Review</strong>
      </div>
      <div hidden={!!preview}>
        <div className="stack">
          <label>
            Job title
            <input name="title" required defaultValue={job?.title} />
          </label>
          <label>
            Description
            <textarea
              name="description"
              required
              defaultValue={job?.description}
            />
          </label>
          <label>
            Required skills, separated by commas
            <input
              name="skillsrequired"
              required
              defaultValue={job?.skillsrequired.join(", ")}
            />
          </label>
          <div className="fields">
            <label>
              Location
              <input
                name="location"
                required
                defaultValue={job?.location ?? ""}
              />
            </label>
            <label>
              Salary
              <input
                name="salary"
                required
                placeholder="e.g. ₹8 LPA"
                defaultValue={job?.salary ?? ""}
              />
            </label>
            <label>
              Job type
              <input
                name="jobtype"
                list="types"
                required
                defaultValue={job?.jobtype ?? ""}
              />
            </label>
            <datalist id="types">
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Internship</option>
              <option>Contract</option>
            </datalist>
          </div>
          <div className="fields">
            <label>
              Posting time
              <input
                type="datetime-local"
                name="postedAt"
                required
                defaultValue={localTime(
                  job?.postedAt ?? new Date().toISOString(),
                )}
              />
            </label>
            <label>
              Deadline
              <input
                type="datetime-local"
                name="deadline"
                required
                defaultValue={job ? localTime(job.deadline) : ""}
              />
            </label>
          </div>
        </div>
      </div>
      {preview && (
        <article className="inset stack">
          <small>Preview</small>
          <h2>{String(preview.get("title"))}</h2>
          <p>
            {["location", "jobtype", "salary"]
              .map((key) => String(preview.get(key)))
              .join(" · ")}
          </p>
          <p className="whitespace-pre-line">
            {String(preview.get("description"))}
          </p>
          <div className="tags">
            {skills(String(preview.get("skillsrequired"))).map((skill, i) => (
              <span key={i}>{skill}</span>
            ))}
          </div>
          <small>
            {new Date(String(preview.get("postedAt"))).toLocaleString()} –{" "}
            {new Date(String(preview.get("deadline"))).toLocaleString()}
          </small>
          <button
            type="button"
            className="link"
            onClick={() => setPreview(undefined)}
          >
            Back to details
          </button>
        </article>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button className="primary" disabled={busy}>
          {busy
            ? "Saving…"
            : !preview
              ? "Review job"
              : job
                ? "Save changes"
                : "Post job"}
        </button>
        <Link to="/aboutadmin">Cancel</Link>
      </div>
    </form>
  );
}
