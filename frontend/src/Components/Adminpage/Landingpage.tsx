import { useState } from "react";
import { Link } from "react-router-dom";
import Workspace, { Drawer, Empty } from "../Workspace";
import useJobs from "../../hooks/UseRecommend";
import JobCard from "../JobCard";
import RoleIcon from "../RoleIcon";
import Problem from "../Problem";
import { date, type Job } from "../../Config";

export default function Landingpage() {
  const result = useJobs("/adminjobhandler/alljobpost");
  const [query, setQuery] = useState("");
  const [current, setCurrent] = useState<Job>();
  const jobs = result.jobs.filter((job) =>
    [job.title, job.location, ...job.skillsrequired]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <Workspace admin title="All jobs" subtitle="Browse roles across HubHire.">
      <div className="controls">
        <input
          type="search"
          placeholder="Search title, location or skills"
          aria-label="Search all jobs"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Link to="/aboutadmin?view=post" className="primary">
          Post a job
        </Link>
      </div>
      <Problem {...result} />
      {!result.loading && !result.error && !jobs.length && (
        <Empty title="No jobs found" />
      )}
      <div className="tiles">
        {jobs.map((job) => (
          <button className="tile" key={job.id} onClick={() => setCurrent(job)}>
            <RoleIcon title={job.title} />
            <h2>{job.title}</h2>
            <p>{[job.location, job.jobtype].filter(Boolean).join(" · ")}</p>
            <div className="tile-end">
              <strong>{job.salary}</strong>
              <span>Deadline {date(job.deadline)}</span>
            </div>
          </button>
        ))}
      </div>
      {current && (
        <Drawer title="Job details" close={() => setCurrent(undefined)}>
          <JobCard job={current} />
        </Drawer>
      )}
    </Workspace>
  );
}
