import { Link } from "react-router-dom";
import useJobs from "../../hooks/UseRecommend";
import Header from "../Candidatepages/Header";
import JobCard from "../JobCard";
import Problem from "../Problem";
export default function Landingpage() {
  const result = useJobs("/adminjobhandler/alljobpost");
  return (
    <>
      <Header role="admin" />
      <main className="page">
        <div className="flex justify-between items-center mb-6">
          <h1 className="!mb-0">All jobs</h1>
          <Link to="/aboutadmin?view=post" className="primary">
            Post a job
          </Link>
        </div>
        <Problem {...result} />
        <div className="stack">
          {result.jobs.map((job) => (
            <JobCard job={job} key={job.id} />
          ))}
        </div>
        {!result.loading && !result.error && !result.jobs.length && (
          <p className="panel">No jobs posted yet.</p>
        )}
      </main>
    </>
  );
}
