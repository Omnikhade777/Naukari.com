import { Link } from "react-router-dom";
import { ArrowRight, BookmarkCheck, Files, ScanSearch } from "lucide-react";
import Header from "./Candidatepages/Header";
import Footerbar from "./Candidatepages/Footerbar";
import Journey from "./Journey";
export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <div className="wrap split">
            <div>
              <div className="eyebrow">
                <span /> JOB SEARCH & HIRING
              </div>
              <h1>
                Find work that
                <br />
                <em>moves you.</em>
              </h1>
              <p>
                Discover jobs that match your skills, save your favourites and
                track every application in one place.
              </p>
              <div className="actions">
                <Link className="primary" to="/user-signup">
                  Find a job <ArrowRight size={20} />
                </Link>
                <Link className="outlineBtn" to="/signup">
                  Hire talent
                </Link>
              </div>
            </div>
            <Journey />
          </div>
        </section>
        <section className="wrap benefits">
          <article>
            <i>
              <ScanSearch />
            </i>
            <div>
              <h2>Find your match</h2>
              <p>
                Search by role or location and get picks based on your profile.
              </p>
            </div>
          </article>
          <article>
            <i>
              <BookmarkCheck />
            </i>
            <div>
              <h2>Save jobs for later</h2>
              <p>
                Keep interesting opportunities together until you’re ready to
                apply.
              </p>
            </div>
          </article>
          <article>
            <i>
              <Files />
            </i>
            <div>
              <h2>Track applications</h2>
              <p>
                See where each application stands as employers review your
                details.
              </p>
            </div>
          </article>
        </section>
      </main>
      <Footerbar />
    </>
  );
}
