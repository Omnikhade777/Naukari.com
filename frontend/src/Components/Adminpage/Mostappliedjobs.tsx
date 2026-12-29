import { Link } from "react-router-dom";
import type { Job } from "../../Config";
import useFetch from "../../hooks/Usefetchpost";
import Problem from "../Problem";
import JobCard from "../JobCard";
export default function Mostappliedjobs() {
  const result = useFetch<{
    mostapplied: (Job & { _count: { applications: number } })[];
  }>("/adminoperations/stats");
  return (
    <div className="stack">
      <Problem {...result} />
      {result.data?.mostapplied.length === 0 && (
        <p className="panel">No posts yet.</p>
      )}
      {result.data?.mostapplied.map((job) => (
        <JobCard key={job.id} job={job}>
          <Link
            className="link inline-block mt-5"
            to={"/application?id=" + job.id}
          >
            Applications ({job._count.applications}) →
          </Link>
        </JobCard>
      ))}
    </div>
  );
}
