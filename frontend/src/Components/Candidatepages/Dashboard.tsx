import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Bookmark,
  Files,
  Compass,
  ChevronRight,
} from "lucide-react";
import useJobs from "../../hooks/UseRecommend";
import { date } from "../../Config";
import Workspace, { Empty } from "../Workspace";
import RoleIcon from "../RoleIcon";
import Problem from "../Problem";

export default function Dashboard() {
  const saved = useJobs("/candidatefeatures/getallsavedjobs");
  const applications = useJobs("/candidatehandler/myallapplicatons");
  const recommended = useJobs("/candidatefeatures/recomendedjobs");
  const upcoming = saved.jobs
    .filter(
      (job) =>
        Date.parse(job.deadline) >= Date.now() &&
        !applications.jobs.some((a) => a.id === job.id),
    )
    .sort((a, b) => Date.parse(a.deadline) - Date.parse(b.deadline));
  const recent = [...(applications.data?.alljobs ?? [])].sort(
    (a, b) => Date.parse(b.appliedAt) - Date.parse(a.appliedAt),
  );
  return (
    <Workspace
      title="Your job search"
      subtitle={new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        month: "long",
        day: "numeric",
      })}
    >
      <div className="metrics">
        {[
          {
            icon: Bookmark,
            text: "Saved jobs",
            path: "/savedjobs",
            value: saved,
            color: "blue",
          },
          {
            icon: Files,
            text: "Applications",
            path: "/allapplications",
            value: applications,
            color: "mint",
          },
          {
            icon: Compass,
            text: "Recommended",
            path: "/recommendjobs",
            value: recommended,
            color: "violet",
          },
        ].map(({ icon: Icon, text, path, value, color }) => (
          <Link key={path} className="metric" to={path}>
            <span className={"role-icon " + color}>
              <Icon />
            </span>
            <div>
              <span>{text}</span>
              <strong>
                {value.loading ? "…" : value.error ? "View" : value.jobs.length}
              </strong>
            </div>
            <ArrowUpRight size={19} />
          </Link>
        ))}
      </div>
      <div className="columns">
        <section className="panel">
          <div className="row">
            <h2>Upcoming deadlines</h2>
            <Link className="link" to="/savedjobs">
              All saved jobs
            </Link>
          </div>
          <Problem {...saved} />
          <Problem {...applications} />
          {!saved.error &&
            !applications.error &&
            !saved.loading &&
            !applications.loading &&
            (upcoming.length ? (
              upcoming.slice(0, 5).map((job) => (
                <Link
                  className="record"
                  to={"/savedjobs?id=" + job.id}
                  key={job.id}
                >
                  <RoleIcon title={job.title} />
                  <div>
                    <strong>{job.title}</strong>
                    <p>{job.location}</p>
                  </div>
                  <span className="pill amber">
                    {new Date(job.deadline).toDateString() ===
                    new Date().toDateString()
                      ? "Due today"
                      : date(job.deadline)}
                  </span>
                </Link>
              ))
            ) : (
              <Empty
                title="No upcoming deadlines"
                link="/mainpage"
                label="Find jobs"
              />
            ))}
        </section>
        <section className="panel">
          <div className="row">
            <h2>Recent applications</h2>
            <Link className="link" to="/allapplications">
              View all
            </Link>
          </div>
          <Problem {...applications} />
          {!applications.error &&
            !applications.loading &&
            (recent.length ? (
              recent.slice(0, 5).map((a) => (
                <Link
                  className="record"
                  to={"/allapplications?id=" + a.job.id}
                  key={a.job.id}
                >
                  <div>
                    <strong>{a.job.title}</strong>
                    <p>Applied {date(a.appliedAt)}</p>
                  </div>
                  <span className={"pill " + a.status}>
                    {a.status.toLowerCase()}
                  </span>
                </Link>
              ))
            ) : (
              <Empty
                title="No applications yet"
                link="/mainpage"
                label="Browse jobs"
              />
            ))}
        </section>
      </div>
      <section className="panel">
        <div className="row">
          <h2>Recommended for you</h2>
          <Link to="/recommendjobs" className="link">
            View all
          </Link>
        </div>
        <Problem {...recommended} />
        {recommended.error && (
          <Link className="link" to="/update/profile">
            Review profile
          </Link>
        )}
        {recommended.jobs.slice(0, 3).map((job) => (
          <Link
            key={job.id}
            className="record"
            to={"/recommendjobs?id=" + job.id}
          >
            <RoleIcon title={job.title} />
            <div>
              <strong>{job.title}</strong>
              <p>
                {[job.jobtype, job.location, job.salary]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <ChevronRight />
          </Link>
        ))}
        {!recommended.loading &&
          !recommended.error &&
          !recommended.jobs.length && (
            <Empty
              title="No matches yet"
              link="/update/profile"
              label="Review skills and location"
            />
          )}
      </section>
    </Workspace>
  );
}
