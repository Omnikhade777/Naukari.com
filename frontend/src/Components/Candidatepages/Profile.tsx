import { useState } from "react";
import { BriefcaseBusiness, GraduationCap, MapPin, Pencil } from "lucide-react";
import ProfilePhoto from "./ProfilePhoto";
import { Navigate } from "react-router-dom";
import Workspace, { Drawer, Empty } from "../Workspace";
import { useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false);
  const result = useFetch<{ parsedProfile: CandidateProfile }>(
    "/candidatehandler/myprofile",
  );
  const profile = result.data?.parsedProfile;
  if (onboarding && profile) return <Navigate to="/dashboard" replace />;
  return (
    <Workspace
      title="My profile"
      subtitle="Your skills, experience and education in one place."
    >
      {saved && (
        <p className="success" role="status">
          Profile saved.
        </p>
      )}
      {result.loading || result.error ? (
        <Problem {...result} />
      ) : profile ? (
        <section className="profile-layout">
          <div className="panel profile-id">
            <ProfilePhoto src={profile.profielphoto} />
            <div className="flex-1 min-w-40">
              <h2>Candidate profile</h2>
              {profile.location && (
                <p className="flex gap-2 items-center">
                  <MapPin size={17} />
                  {profile.location}
                </p>
              )}
            </div>
            <button
              className="primary"
              onClick={() => {
                setSaved(false);
                setEditing(true);
              }}
            >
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
          <div className="career">
            <section className="panel">
              <h2 className="flex items-center gap-3">
                <BriefcaseBusiness className="text-blue-600" />
                Experience
              </h2>
              {Array.isArray(profile.exprerience) &&
              profile.exprerience.length ? (
                profile.exprerience.map((job, i) => (
                  <div key={i} className="milestone">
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
              {Array.isArray(profile.education) && profile.education.length ? (
                profile.education.map((item, i) => (
                  <div key={i} className="milestone">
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
        <div className="text-center panel">
          <Empty title="Complete your profile" />
          <p>Add your location and skills to get job recommendations.</p>
          <button className="primary mt-5" onClick={() => setEditing(true)}>
            Create profile
          </button>
        </div>
      )}
      {!result.loading && !result.error && (editing || onboarding) && (
        <Drawer
          title={profile ? "Edit profile" : "Create your profile"}
          close={() =>
            onboarding ? navigate("/dashboard") : setEditing(false)
          }
        >
          <AddProfile
            profile={profile}
            onCancel={() => setEditing(false)}
            onSaved={() => {
              setEditing(false);
              setSaved(true);
              if (!onboarding) result.retry();
            }}
          />
        </Drawer>
      )}
    </Workspace>
  );
}
