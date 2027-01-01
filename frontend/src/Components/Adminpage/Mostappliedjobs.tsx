import { Link } from "react-router-dom";
import type { Posting } from "./Aboutpage";
import { Empty } from "../Workspace";
export default function Mostappliedjobs({ jobs }: { jobs: Posting[] }) {
  const max = Math.max(1, ...jobs.map((job) => job._count.applications));
  return (
    <section className="panel">
      <h2>Applications by opening</h2>
      <p className="mt-2">Select a role to review its applicants.</p>
      {!jobs.length && (
        <Empty
          title="No listings to compare"
          link="/aboutadmin?view=post"
          label="Post a job"
        />
      )}
      {jobs.map((job) => (
        <Link
          key={job.id}
          className="chart-line"
          to={"/application?id=" + job.id}
        >
          <strong>{job.title}</strong>
          <span>
            <i style={{ width: (job._count.applications / max) * 100 + "%" }} />
          </span>
          <strong>{job._count.applications}</strong>
        </Link>
      ))}
    </section>
  );
}
