import RoleIcon from "../RoleIcon";
import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronRight,
  MapPin,
  Search,
  SearchX,
  Wallet,
  X,
  ArrowUpDown,
  ArrowUpRight,
} from "lucide-react";
import { api, date, message, type Job } from "../../Config";
import useJobs from "../../hooks/UseRecommend";
import Header from "./Header";
import SearchLandscape from "./SearchLandscape";
import "./FindJobs.css";

export default function FindJobs() {
  const [params, setParams] = useSearchParams();
  const title = params.get("title") || "";
  const location = params.get("location") || "";
  const searching = !!(title || location);
  const results = useJobs(
    searching
      ? "/candidatefeatures/filterjobs?" +
          new URLSearchParams({ title, location })
      : "/adminjobhandler/alljobpost",
  );
  const bookmarks = useJobs("/candidatefeatures/getallsavedjobs");
  const applications = useJobs("/candidatehandler/myallapplicatons");
  const [selected, setSelected] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState("Newest first");
  const [pending, setPending] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const jobs = results.jobs.filter((job) => !type || job.jobtype === type);
  jobs.sort((a, b) =>
    sort === "Newest first"
      ? Date.parse(b.postedAt) - Date.parse(a.postedAt)
      : Date.parse(a.deadline) - Date.parse(b.deadline),
  );
  const current = jobs.find((job) => job.id === selected) ?? jobs[0];
  const types = [
    ...new Set(
      [type, ...results.jobs.map((job) => job.jobtype)].filter(Boolean),
    ),
  ];
  const application = applications.data?.alljobs?.find(
    (a) => a.job.id === current?.id,
  );

  function clear() {
    document.querySelector<HTMLFormElement>(".find-bar")?.reset();
    setParams({});
    setType("");
    setSelected("");
    setNotice("");
    setError("");
  }
  function open(job: Job) {
    setSelected(job.id);
    setNotice("");
    setError("");
    if (window.matchMedia("(max-width: 800px)").matches)
      dialog.current?.showModal();
    else document.querySelector(".job-reader")?.scrollTo(0, 0);
  }
  function saved(job: Job) {
    return bookmarks.jobs.some((item) => item.id === job.id);
  }
  async function act(job: Job, action: "save" | "apply") {
    if (pending) return;
    setPending(action);
    setError("");
    setNotice("");
    try {
      if (action === "apply") {
        await api.post("/candidatehandler/job/apply/" + job.id, {});
        applications.retry();
        setNotice("Application submitted for " + job.title + ".");
      } else {
        if (saved(job))
          await api.delete("/candidatefeatures/deletesavejobs/" + job.id);
        else await api.post("/candidatefeatures/savejobs", { jobid: job.id });
        bookmarks.retry();
        setNotice(
          saved(job) ? "Removed from saved jobs." : job.title + " saved.",
        );
      }
    } catch (err) {
      setError(message(err));
    } finally {
      setPending("");
    }
  }
  function bookmark(job: Job) {
    const label = (saved(job) ? "Unsave " : "Save ") + job.title;
    return (
      <button
        className="mark"
        title={label}
        aria-label={label}
        aria-pressed={saved(job)}
        disabled={!!pending || bookmarks.loading || !!bookmarks.error}
        onClick={() => act(job, "save")}
      >
        <Bookmark size={20} fill={saved(job) ? "currentColor" : "none"} />
      </button>
    );
  }
  const feedback = (
    <>
      {notice && (
        <p role="status" className="feedback">
          {notice}
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {bookmarks.error && (
        <p role="alert">
          Saved jobs unavailable.{" "}
          <button className="link" onClick={bookmarks.retry}>
            Retry
          </button>
        </p>
      )}
      {applications.error && (
        <p role="alert">
          Application status unavailable.{" "}
          <button className="link" onClick={applications.retry}>
            Retry
          </button>
        </p>
      )}
    </>
  );
  function details(job: Job) {
    const closed = Date.parse(job.deadline) < Date.now();
    const scheduled = Date.parse(job.postedAt) > Date.now();
    return (
      <>
        <div className="reader-top">
          <RoleIcon title={job.title} />
          <div>
            <span
              className={
                "availability " + (scheduled || closed ? "inactive" : "")
              }
            >
              {closed ? "Closed" : scheduled ? "Scheduled" : "Actively hiring"}
            </span>
            <h2>{job.title}</h2>
          </div>
        </div>
        <div className="job-meta">
          {job.location && (
            <span>
              <MapPin />
              {job.location}
            </span>
          )}
          {job.jobtype && (
            <span>
              <BriefcaseBusiness />
              {job.jobtype}
            </span>
          )}
          {job.salary && (
            <span>
              <Wallet />
              {job.salary}
            </span>
          )}
        </div>
        <div className="job-buttons">
          <button
            className="primary"
            disabled={
              !!pending ||
              applications.loading ||
              !!applications.error ||
              !!application ||
              closed ||
              scheduled
            }
            onClick={() => act(job, "apply")}
          >
            {application ? (
              <>
                <Check />
                Applied
              </>
            ) : closed ? (
              "Applications closed"
            ) : scheduled ? (
              "Opens " + date(job.postedAt)
            ) : pending === "apply" ? (
              "Applying…"
            ) : (
              <>
                Apply now <ArrowUpRight />
              </>
            )}
          </button>
          <button
            className="outlineBtn"
            disabled={!!pending || bookmarks.loading || !!bookmarks.error}
            onClick={() => act(job, "save")}
          >
            <Bookmark fill={saved(job) ? "currentColor" : "none"} />
            {saved(job) ? "Saved" : "Save job"}
          </button>
        </div>
        {application && (
          <Link to="/allapplications" className="link block mt-4">
            Applied {date(application.appliedAt)} · {application.status}
          </Link>
        )}
        <div className="job-dates">
          <CalendarDays size={17} />
          Posted {date(job.postedAt)} <span>·</span> Deadline{" "}
          {date(job.deadline)}
        </div>
        <h3>About the role</h3>
        <p className="whitespace-pre-line">{job.description}</p>
        {!!job.skillsrequired.length && (
          <>
            <h3>Required skills</h3>
            <div className="tags">
              {job.skillsrequired.map((skill, i) => (
                <span key={i}>{skill}</span>
              ))}
            </div>
          </>
        )}
        <Link
          className="link inline-flex gap-1 items-center mt-6"
          to={"/similarjobs?id=" + job.id}
        >
          Explore similar jobs <ChevronRight size={16} />
        </Link>
      </>
    );
  }
  return (
    <div className="discover">
      <Header role="candidate" />
      <main>
        <div className="find-hero">
          <SearchLandscape />
          <div className="wrap">
            <h1>Find your next role</h1>
            <form
              className="find-bar"
              key={params.toString()}
              onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                setParams({
                  title: String(data.get("title")).trim(),
                  location: String(data.get("location")).trim(),
                });
                setSelected("");
                setNotice("");
                setError("");
              }}
            >
              <label>
                <Search />
                <input
                  name="title"
                  aria-label="Job title"
                  defaultValue={title}
                  placeholder="Search by job title"
                />
              </label>
              <label>
                <MapPin />
                <input
                  name="location"
                  aria-label="Location"
                  defaultValue={location}
                  placeholder="City or location"
                />
              </label>
              <label>
                <BriefcaseBusiness />
                <select
                  aria-label="Job type"
                  value={type}
                  onChange={(e) => {
                    setType(e.target.value);
                    setSelected("");
                  }}
                >
                  <option value="">All job types</option>
                  {types.map((t) => t && <option key={t}>{t}</option>)}
                </select>
              </label>
              <button className="primary">Search jobs</button>
            </form>
          </div>
        </div>
        <div className="wrap results">
          <div className="result-top">
            <h2>
              {searching || type ? "Search results" : "Latest jobs"}{" "}
              <small>{!results.loading && !results.error && jobs.length}</small>
            </h2>
            {(searching || type) && (
              <button onClick={clear} className="link">
                Clear filters
              </button>
            )}
            <label>
              <ArrowUpDown size={16} />
              <select
                aria-label="Sort jobs"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option>Newest first</option>
                <option>Deadline first</option>
              </select>
            </label>
          </div>
          {feedback}
          {results.loading ? (
            <div className="panel" role="status">
              Loading jobs…
            </div>
          ) : results.error ? (
            <div className="panel" role="alert">
              {results.error}{" "}
              <button className="link" onClick={results.retry}>
                Try again
              </button>
            </div>
          ) : !current ? (
            <div className="panel text-center">
              <SearchX className="mx-auto mb-4" />
              <h2>No jobs found</h2>
              {searching || type ? (
                <button className="link mt-4" onClick={clear}>
                  Show all jobs
                </button>
              ) : (
                <p>Check back for new openings.</p>
              )}
            </div>
          ) : (
            <div className="job-grid">
              <div className="job-list">
                {jobs.map((job) => (
                  <article
                    key={job.id}
                    className={current.id === job.id ? "chosen" : ""}
                  >
                    <button
                      className="choose-job"
                      aria-pressed={current.id === job.id}
                      onClick={() => open(job)}
                    >
                      <RoleIcon title={job.title} />
                      <strong>{job.title}</strong>
                      <span className="place">
                        {[job.location, job.jobtype]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                      <span className="pay">{job.salary}</span>
                      <small>
                        {Date.parse(job.deadline) < Date.now()
                          ? "Closed"
                          : date(job.postedAt)}
                      </small>
                    </button>
                    {bookmark(job)}
                  </article>
                ))}
              </div>
              <section className="job-reader" key={current.id}>
                {details(current)}
              </section>
              <dialog
                ref={dialog}
                aria-label="Job details"
                onClose={() => setNotice("")}
              >
                <button
                  className="close-detail"
                  aria-label="Close job details"
                  onClick={() => dialog.current?.close()}
                >
                  <X />
                </button>
                {feedback}
                {details(current)}
              </dialog>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
