import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookmarkCheck,
  Files,
  ScanSearch,
  ChartColumn,
  Users,
  BriefcaseBusiness,
} from "lucide-react";
import Header from "./Candidatepages/Header";
import Footerbar from "./Candidatepages/Footerbar";
import Journey from "./Journey";
import SearchLandscape from "./Candidatepages/SearchLandscape";

const candidate = [
  {
    icon: ScanSearch,
    title: "Find your match",
    text: "Explore openings by title or location and get recommendations based on your profile.",
  },
  {
    icon: BookmarkCheck,
    title: "Build a shortlist",
    text: "Save roles and see which application deadlines are coming up first.",
  },
  {
    icon: Files,
    title: "Follow your applications",
    text: "Check the latest decision on every role you’ve applied for.",
  },
];
const employer = [
  {
    icon: BriefcaseBusiness,
    title: "Post an opening",
    text: "Set the salary, skills and deadline. Review the listing before it goes live.",
  },
  {
    icon: Users,
    title: "Review applicants",
    text: "See who applied for each job and accept or reject applications.",
  },
  {
    icon: ChartColumn,
    title: "Compare openings",
    text: "See which jobs are attracting the most applicants.",
  },
];
export default function Home() {
  const [hiring, setHiring] = useState(false);
  return (
    <>
      <Header />
      <main className="welcome">
        <section className="hero">
          <div className="wrap split">
            <div>
              <div className="switcher">
                <button
                  aria-pressed={!hiring}
                  className={!hiring ? "selected" : ""}
                  onClick={() => setHiring(false)}
                >
                  Job seekers
                </button>
                <button
                  aria-pressed={hiring}
                  className={hiring ? "selected" : ""}
                  onClick={() => setHiring(true)}
                >
                  Employers
                </button>
              </div>
              <h1>
                {hiring ? "Find your next" : "Find work that"}
                <br />
                <em>{hiring ? "great hire." : "moves you."}</em>
              </h1>
              <p>
                {hiring
                  ? "Post jobs, review applications and see which roles attract the most interest."
                  : "Discover jobs that match your skills, save your favourites and track every application in one place."}
              </p>
              <div className="actions">
                <Link
                  className="primary"
                  to={hiring ? "/signup" : "/user-signup"}
                >
                  {hiring ? "Start hiring" : "Find a job"}
                  <ArrowRight size={19} />
                </Link>
                <Link
                  className="outlineBtn"
                  to={hiring ? "/signin" : "/user-signin"}
                >
                  Sign in
                </Link>
              </div>
            </div>
            <div className="art">
              <SearchLandscape />
              <Journey />
            </div>
          </div>
        </section>
        <section className="wrap benefits">
          {(hiring ? employer : candidate).map(
            ({ icon: Icon, title, text }) => (
              <article key={title}>
                <i>
                  <Icon />
                </i>
                <div>
                  <h2>{title}</h2>
                  <p>{text}</p>
                </div>
              </article>
            ),
          )}
        </section>
      </main>
      <Footerbar />
    </>
  );
}
