import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, message, skills, type Job } from "../../Config";

function localTime(value: string) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
export default function Postjobs({ job }: { job?: Job }) {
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
      navigate("/aboutadmin");
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="panel stack" onSubmit={submit}>
      <h2>{job ? "Edit job" : "Post a job"}</h2>
      <label>
        Job title
        <input name="title" required defaultValue={job?.title} />
      </label>
      <label>
        Description
        <textarea name="description" required defaultValue={job?.description} />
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
          <input name="location" required defaultValue={job?.location ?? ""} />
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
            defaultValue={localTime(job?.postedAt ?? new Date().toISOString())}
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
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button className="primary" disabled={busy}>
          {busy ? "Saving…" : job ? "Save changes" : "Post job"}
        </button>
        <Link to="/aboutadmin">Cancel</Link>
      </div>
    </form>
  );
}
