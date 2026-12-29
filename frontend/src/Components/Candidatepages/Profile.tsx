import { useState } from "react";
import { BriefcaseBusiness, GraduationCap, MapPin, Pencil } from "lucide-react";
import ProfilePhoto from "./ProfilePhoto";
import { Navigate } from "react-router-dom";
import Header from "./Header";
import useFetch from "../../hooks/Usefetchpost";
import Problem from "../Problem";
import AddProfile from "./Adprofile";

export type CandidateProfile = {
  description: string;
  location: string;
  skills: string[];
  profielphoto: string;
  education: { degree: string; institute: string; year: string }[];
  exprerience: { company: string; role: string; years: string }[];
};
export default function Profile({
  onboarding = false,
}: {
  onboarding?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const result = useFetch<{ parsedProfile: CandidateProfile }>(
    "/candidatehandler/myprofile",
  );
  const profile = result.data?.parsedProfile;
  if (onboarding && profile) return <Navigate to="/mainpage" replace />;
  return (
    <>
      <Header role="candidate" />
      <main className="page">
        {result.loading || result.error ? (
          <Problem {...result} />
        ) : profile && !editing ? (
          <section className="stack">
            <div className="panel flex flex-wrap items-center gap-5">
              <ProfilePhoto src={profile.profielphoto} />
              <div className="flex-1 min-w-40">
                <h1 className="!mb-2">My profile</h1>
                {profile.location && (
                  <p className="flex gap-2 items-center">
                    <MapPin size={17} />
                    {profile.location}
                  </p>
                )}
              </div>
              <button className="primary" onClick={() => setEditing(true)}>
                <Pencil size={16} />
                Edit profile
              </button>
            </div>
            <section className="panel">
              <h2>About me</h2>
              <p className="mt-3 whitespace-pre-line">{profile.description}</p>
              <h2 className="mt-7">Skills</h2>
              {profile.skills.length ? (
                <div className="tags">
                  {profile.skills.map((skill, i) => (
                    <span key={i}>{skill}</span>
                  ))}
                </div>
              ) : (
                <p className="mt-3">No skills added yet.</p>
              )}
            </section>
            <div className="grid gap-5 sm:grid-cols-2">
              <section className="panel">
                <h2 className="flex items-center gap-3">
                  <BriefcaseBusiness className="text-blue-600" />
                  Experience
                </h2>
                {Array.isArray(profile.exprerience) &&
                profile.exprerience.length ? (
                  profile.exprerience.map((job, i) => (
                    <div key={i} className="mt-5">
                      <strong>{job.role}</strong>
                      <p>
                        {job.company} · {job.years}{" "}
                        {Number(job.years) === 1 ? "year" : "years"}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="mt-3">No experience added yet.</p>
                )}
              </section>
              <section className="panel">
                <h2 className="flex items-center gap-3">
                  <GraduationCap className="text-blue-600" />
                  Education
                </h2>
                {Array.isArray(profile.education) &&
                profile.education.length ? (
                  profile.education.map((item, i) => (
                    <div key={i} className="mt-5">
                      <strong>{item.degree}</strong>
                      <p>
                        {item.institute} · {item.year}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="mt-3">No education added yet.</p>
                )}
              </section>
            </div>
          </section>
        ) : (
          <AddProfile
            profile={profile}
            onCancel={() => setEditing(false)}
            onSaved={() => {
              setEditing(false);
              if (!onboarding) result.retry();
            }}
          />
        )}
      </main>
    </>
  );
}
