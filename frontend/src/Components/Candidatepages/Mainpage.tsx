import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { api, date, message, type Job } from "../../Config";
import useJobs, { type Application } from "../../hooks/UseRecommend";
import Header from "./Header";
import JobCard from "../JobCard";
import Problem from "../Problem";

export default function Mainpage() {
  const [params, setParams] = useSearchParams();
  const title = params.get("title") || "";
  const location = params.get("location") || "";
  const searching = !!(title || location);
  return (
    <>
      <Header role="candidate" />
      <main className="page">
        <h1>Find jobs</h1>
        <form
          key={`search-form-${params.toString()}`}
          className="panel search"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            setParams({
              title: String(data.get("title")).trim(),
              location: String(data.get("location")).trim(),
            });
          }}
        >
          <input
            aria-label="Job title"
            name="title"
            placeholder="Job title"
            defaultValue={title}
          />
          <input
            aria-label="Location"
            name="location"
            placeholder="Location"
            defaultValue={location}
          />
          <button className="primary">
            <Search size={18} />
            Search
          </button>
          {searching && (
            <Link to="/mainpage" className="link">
              Clear
            </Link>
          )}
        </form>
        <Jobs
          key={`job-results-${params.toString()}`}
          url={
            searching
              ? "/candidatefeatures/filterjobs?" +
                new URLSearchParams({ title, location })
              : "/adminjobhandler/alljobpost"
          }
        />
      </main>
    </>
  );
}

export function Jobs({ url, exclude }: { url: string; exclude?: string }) {
  const result = useJobs(url);
  const jobs = result.jobs.filter((job) => job.id !== exclude);
  const saved = url.endsWith("/getallsavedjobs");
  const applications = url.endsWith("/myallapplicatons");
  const bookmarks = useJobs(
    saved || applications ? "" : "/candidatefeatures/getallsavedjobs",
  );
  const history = useJobs(
    applications ? "" : "/candidatehandler/myallapplicatons",
  );
  if (result.loading || result.error) return <Problem {...result} />;
  if (!jobs.length)
    return (
      <p className="panel">
        {saved
          ? "No saved jobs yet."
          : applications
            ? "No applications yet."
            : "No matching jobs found."}
      </p>
    );
  return (
    <div className="stack">
      {jobs.map((job) => (
        <JobCard key={job.id} job={job}>
          <JobActions
            job={job}
            saved={saved}
            alreadySaved={bookmarks.jobs.some((item) => item.id === job.id)}
            alreadyApplied={history.jobs.some((item) => item.id === job.id)}
            checking={history.loading || bookmarks.loading}
            application={result.data?.alljobs?.find(
              (item) => item.job.id === job.id,
            )}
            refresh={result.retry}
          />
        </JobCard>
      ))}
    </div>
  );
}

function JobActions({
  job,
  saved,
  alreadySaved,
  alreadyApplied,
  checking,
  application,
  refresh,
}: {
  job: Job;
  saved: boolean;
  alreadySaved: boolean;
  alreadyApplied: boolean;
  checking: boolean;
  application?: Application;
  refresh: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [changed, setBookmarked] = useState<boolean>();
  const bookmarked = changed ?? (saved || alreadySaved);
  const [submitted, setApplied] = useState(false);
  const applied = submitted || alreadyApplied;
  async function act(action: "save" | "apply" | "withdraw") {
    if (
      action === "withdraw" &&
      !window.confirm("Withdraw your application for " + job.title + "?")
    )
      return;
    setBusy(true);
    setError("");
    try {
      if (action === "save") {
        if (bookmarked)
          await api.delete("/candidatefeatures/deletesavejobs/" + job.id);
        else await api.post("/candidatefeatures/savejobs", { jobid: job.id });
        setBookmarked(!bookmarked);
        if (saved) refresh();
      } else if (action === "apply") {
        await api.post("/candidatehandler/job/apply/" + job.id, {});
        setApplied(true);
      } else {
        await api.delete("/candidatehandler/job/delete/" + job.id);
        refresh();
      }
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {application && (
        <p className="mt-4">
          Applied {date(application.appliedAt)} ·{" "}
          <strong>{application.status}</strong>
        </p>
      )}
      <div className="actions">
        {application ? (
          <button
            className="danger"
            disabled={busy}
            onClick={() => act("withdraw")}
          >
            Withdraw application
          </button>
        ) : (
          <>
            <button
              className="primary"
              disabled={busy || checking || applied}
              onClick={() => act("apply")}
            >
              {applied ? "Applied" : "Apply now"}
            </button>
            <button
              className="outlineBtn"
              disabled={busy || checking}
              onClick={() => act("save")}
            >
              {bookmarked ? "Remove from saved" : "Save job"}
            </button>
          </>
        )}
        <Link className="link" to={"/similarjobs?id=" + job.id}>
          Similar jobs
        </Link>
      </div>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
