import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Bookmark, ChevronRight, MapPin, CalendarDays } from "lucide-react";
import { api, date, message, type Job } from "../../Config";
import useJobs from "../../hooks/UseRecommend";
import useFetch from "../../hooks/Usefetchpost";
import Workspace, { Drawer, Empty } from "../Workspace";
import JobCard from "../JobCard";
import RoleIcon from "../RoleIcon";
import Problem from "../Problem";
import FindJobs from "./FindJobs";
export default function Mainpage() {
  return <FindJobs />;
}

const views = {
  saved: {
    title: "Saved jobs",
    subtitle: "Your shortlist, ordered by application deadline.",
    url: "/candidatefeatures/getallsavedjobs",
  },
  recommended: {
    title: "Recommended jobs",
    subtitle: "Openings based on your skills or location.",
    url: "/candidatefeatures/recomendedjobs",
  },
  similar: {
    title: "Similar jobs",
    subtitle: "Explore related roles, skills and job types.",
    url: "/candidatefeatures/similarjobs/",
  },
  applications: {
    title: "My applications",
    subtitle: "Check the latest decision for each role.",
    url: "/candidatehandler/myallapplicatons",
  },
};
export function Jobs({
  view,
  source = "",
}: {
  view: keyof typeof views;
  source?: string;
}) {
  const [params, setParams] = useSearchParams();
  const id = params.get(view === "similar" ? "detail" : "id");
  const { title, subtitle, url } = views[view];
  const result = useJobs(url + encodeURIComponent(source));
  const isSaved = view === "saved";
  const tracking = view === "applications";
  const original = useFetch<{ job?: Job[] }>(
    source ? "/adminjobhandler/job/" + encodeURIComponent(source) : "",
  );
  const candidate = useFetch<{
    parsedProfile: { skills: string[]; location: string | null };
  }>(view === "recommended" ? "/candidatehandler/myprofile" : "");
  const saved = useJobs(isSaved || tracking ? "" : views.saved.url);
  const history = useJobs(tracking ? "" : views.applications.url);
  const applications = (tracking ? result : history).data?.alljobs ?? [];
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const jobs = result.jobs.filter((job) => job.id !== source);
  const current = jobs.find((job) => job.id === id);
  const application = applications.find((a) => a.job.id === id);
  const bookmarked = isSaved || saved.jobs.some((job) => job.id === id);
  function matches(job: Job) {
    const profile = candidate.data?.parsedProfile;
    const reference = original.data?.job?.[0];
    const skills = profile?.skills ?? reference?.skillsrequired ?? [];
    const shared = job.skillsrequired.filter((skill) => skills.includes(skill));
    if (
      profile?.location &&
      profile.location.toLowerCase() === job.location?.toLowerCase()
    )
      shared.push(profile.location);
    if (reference?.jobtype && job.jobtype === reference.jobtype)
      shared.push(reference.jobtype);
    if (reference?.title === job.title) shared.push("Job title");
    return shared;
  }
  const visible = jobs.filter(
    (job) =>
      [job.title, job.location, ...job.skillsrequired]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (!status ||
        applications.some((a) => a.job.id === job.id && a.status === status)),
  );
  if (isSaved)
    visible.sort((a, b) => Date.parse(a.deadline) - Date.parse(b.deadline));
  function select(job?: Job) {
    setError("");
    setNotice("");
    const next = new URLSearchParams();
    if (source) next.set("id", source);
    if (job) next.set(source ? "detail" : "id", job.id);
    setParams(next, { replace: !job });
  }
  async function act(job: Job, action: "apply" | "bookmark" | "withdraw") {
    if (
      action === "withdraw" &&
      !confirm("Withdraw your application for " + job.title + "?")
    )
      return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (action === "withdraw") {
        await api.delete("/candidatehandler/job/delete/" + job.id);
        select();
        result.retry();
        setNotice("Application withdrawn.");
      } else if (action === "apply") {
        await api.post("/candidatehandler/job/apply/" + job.id, {});
        history.retry();
        setNotice("Application submitted.");
      } else {
        if (bookmarked)
          await api.delete("/candidatefeatures/deletesavejobs/" + job.id);
        else await api.post("/candidatefeatures/savejobs", { jobid: job.id });
        if (isSaved) {
          select();
          result.retry();
        } else saved.retry();
        setNotice(bookmarked ? "Removed from saved jobs." : "Job saved.");
      }
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  const feedback = (
    <>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
  return (
    <Workspace title={title} subtitle={subtitle}>
      {source && (
        <div className="panel row">
          <div>
            <small>Related to</small>
            <h2>{original.data?.job?.[0]?.title || "Original opening"}</h2>
            <Problem {...original} />
          </div>
          <Link to="/mainpage" className="link">
            Find jobs
          </Link>
        </div>
      )}
      <div className="controls">
        <input
          type="search"
          aria-label="Filter jobs"
          placeholder="Filter by title, location or skill"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {tracking && (
          <select
            aria-label="Application status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All decisions</option>
            <option value="PENDING">Pending</option>
            <option value="ACCEPTED">Accepted</option>
            <option value="REJECTED">Rejected</option>
          </select>
        )}
        <strong>
          {visible.length} {visible.length === 1 ? "role" : "roles"}
        </strong>
      </div>
      {!current && feedback}
      <Problem {...result} />
      {result.error && view === "recommended" && (
        <Link className="link" to="/update/profile">
          Review your profile
        </Link>
      )}
      {!result.loading && !result.error && !visible.length && (
        <Empty
          title={
            query || status
              ? "No matches for this filter"
              : tracking
                ? "No applications yet"
                : isSaved
                  ? "Your shortlist is empty"
                  : "No matching jobs yet"
          }
          link="/mainpage"
          label="Find jobs"
        />
      )}
      {tracking ? (
        <div className="panel timeline">
          {visible.map((job) => {
            const entry = applications.find((a) => a.job.id === job.id)!;
            return (
              <button
                className="record"
                key={job.id}
                onClick={() => select(job)}
              >
                <RoleIcon title={job.title} />
                <div>
                  <strong>{job.title}</strong>
                  <p>
                    Applied {date(entry.appliedAt)} · {job.location}
                  </p>
                </div>
                <span className={"pill " + entry.status}>
                  {entry.status.toLowerCase()}
                </span>
                <ChevronRight size={16} />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="tiles">
          {visible.map((job) => (
            <button className="tile" key={job.id} onClick={() => select(job)}>
              <div className="row">
                <RoleIcon title={job.title} />
                {isSaved ? (
                  <Bookmark
                    fill="currentColor"
                    size={19}
                    className="text-blue-700"
                  />
                ) : (
                  <ChevronRight size={18} />
                )}
              </div>
              <h2>{job.title}</h2>
              <p className="inline-flex gap-1 items-center">
                <MapPin size={15} />
                {[job.location, job.jobtype].filter(Boolean).join(" · ")}
              </p>
              {matches(job).length > 0 && (
                <small className="match">
                  Matches · {matches(job).slice(0, 3).join(", ")}
                </small>
              )}
              <div className="tags">
                {job.skillsrequired.slice(0, 3).map((skill, i) => (
                  <span key={i}>{skill}</span>
                ))}
              </div>
              <div className="tile-end">
                <strong>{job.salary}</strong>
                <span>
                  <CalendarDays size={15} />
                  {Date.parse(job.deadline) < Date.now()
                    ? "Closed"
                    : "Due " + date(job.deadline)}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
      {current && (
        <Drawer title="Job details" close={() => select()}>
          <JobCard job={current}>
            {matches(current).length > 0 && (
              <p className="match">Matches · {matches(current).join(", ")}</p>
            )}
            <Problem {...history} />
            <Problem {...saved} />
            {application && (
              <div className="record">
                <span>Applied {date(application.appliedAt)}</span>
                <span className={"pill " + application.status}>
                  {application.status.toLowerCase()}
                </span>
              </div>
            )}
            {feedback}
            <div className="actions">
              {tracking ? (
                <button
                  className="danger"
                  disabled={busy}
                  onClick={() => act(current, "withdraw")}
                >
                  Withdraw application
                </button>
              ) : (
                <>
                  <button
                    className="primary"
                    disabled={
                      busy ||
                      !!application ||
                      history.loading ||
                      !!history.error ||
                      Date.parse(current.deadline) < Date.now() ||
                      Date.parse(current.postedAt) > Date.now()
                    }
                    onClick={() => act(current, "apply")}
                  >
                    {application
                      ? "Applied"
                      : Date.parse(current.deadline) < Date.now()
                        ? "Closed"
                        : Date.parse(current.postedAt) > Date.now()
                          ? "Scheduled"
                          : "Apply now"}
                  </button>
                  <button
                    className="outlineBtn"
                    disabled={busy || saved.loading || !!saved.error}
                    onClick={() => act(current, "bookmark")}
                  >
                    {bookmarked ? "Remove from saved" : "Save job"}
                  </button>
                </>
              )}
              <Link className="link" to={"/similarjobs?id=" + current.id}>
                Similar jobs
              </Link>
            </div>
          </JobCard>
        </Drawer>
      )}
    </Workspace>
  );
}
