import { BriefcaseBusiness, CalendarDays, MapPin, Wallet } from "lucide-react";
import { date, type Job } from "../Config";
export default function JobCard({
  job,
  children,
}: {
  job: Job;
  children?: React.ReactNode;
}) {
  const today = Date.now();
  const state =
    today > Date.parse(job.deadline)
      ? "Closed"
      : today < Date.parse(job.postedAt)
        ? "Scheduled"
        : "Active";
  return (
    <article className="panel">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2>{job.title}</h2>
        <small>
          <strong
            className={
              state === "Active" ? "text-emerald-700" : "text-slate-600"
            }
          >
            {state}
          </strong>{" "}
          · Posted {date(job.postedAt)}
        </small>
      </div>
      <div className="meta">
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
        <span>
          <CalendarDays />
          Deadline {date(job.deadline)}
        </span>
      </div>
      <p className="whitespace-pre-line">{job.description}</p>
      <div className="tags">
        {job.skillsrequired.map((s, i) => (
          <span key={i}>{s}</span>
        ))}
      </div>
      {children}
    </article>
  );
}
