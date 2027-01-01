import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  Plus,
  ChartColumn,
  BriefcaseBusiness,
  Users,
  Clock3,
} from "lucide-react";
import Workspace, { Drawer } from "../Workspace";
import useFetch from "../../hooks/Usefetchpost";
import Problem from "../Problem";
import type { Job } from "../../Config";
import Adminposts from "./Adminposts";
import Mostappliedjobs from "./Mostappliedjobs";
import Postjobs from "./Postjobs";
export type Posting = Job & { _count: { applications: number } };
export default function Aboutpage() {
  const account = useFetch<{
    data: { id: string; email: string; name: string };
  }>("/adminoperations/aboutadmin");
  const admin = account.data?.data;
  const [params, setParams] = useSearchParams();
  const view = params.get("view");
  const { state } = useLocation();
  const stats = useFetch<{ mostapplied: Posting[] }>("/adminoperations/stats");
  const posts = stats.data?.mostapplied ?? [];
  const active = posts.filter(
    (job) =>
      Date.parse(job.postedAt) <= Date.now() &&
      Date.parse(job.deadline) >= Date.now(),
  );
  const closing = active.filter(
    (job) => Date.parse(job.deadline) < Date.now() + 7 * 86400000,
  );
  return (
    <Workspace
      admin
      title="Hiring dashboard"
      subtitle={
        admin
          ? "Welcome back, " + admin.name
          : "Manage your openings and applicants."
      }
    >
      <Problem {...account} />
      {admin && (
        <>
          <Problem {...stats} />
          {stats.data && (
            <div className="metrics">
              <Link to="/aboutadmin?view=active" className="metric">
                <span className="role-icon blue">
                  <BriefcaseBusiness />
                </span>
                <div>
                  Active jobs<strong>{active.length}</strong>
                </div>
              </Link>
              <Link to="/aboutadmin?view=stats" className="metric">
                <span className="role-icon mint">
                  <Users />
                </span>
                <div>
                  Total applications
                  <strong>
                    {posts.reduce(
                      (sum, job) => sum + job._count.applications,
                      0,
                    )}
                  </strong>
                </div>
              </Link>
              <Link to="/aboutadmin?view=closing" className="metric">
                <span className="role-icon orange">
                  <Clock3 />
                </span>
                <div>
                  Closing within 7 days<strong>{closing.length}</strong>
                </div>
              </Link>
            </div>
          )}
          <div className="row">
            <nav className="switcher">
              <Link
                className={view !== "stats" ? "selected" : ""}
                to="/aboutadmin"
              >
                <BriefcaseBusiness size={17} />
                My jobs
              </Link>
              <Link
                className={view === "stats" ? "selected" : ""}
                to="?view=stats"
              >
                <ChartColumn size={17} />
                Statistics
              </Link>
            </nav>
            <button
              className="primary"
              onClick={() => setParams({ view: "post" })}
            >
              <Plus size={18} />
              Post a job
            </button>
          </div>
          {state?.notice && (
            <p className="success" role="status">
              {state.notice}
            </p>
          )}
          {view === "stats" ? (
            stats.data ? (
              <Mostappliedjobs jobs={posts} />
            ) : null
          ) : (
            <Adminposts
              key={view || "jobs"}
              id={admin.id}
              jobs={posts}
              filter={view}
              refresh={stats.retry}
            />
          )}
          <details className="panel">
            <summary>Employer account</summary>
            <p>
              {admin.name} · {admin.email}
            </p>
            <small>Employer ID · {admin.id}</small>
          </details>
          {view === "post" && (
            <Drawer title="Post a job" close={() => setParams({})}>
              <Postjobs onSaved={stats.retry} />
            </Drawer>
          )}
        </>
      )}
    </Workspace>
  );
}
