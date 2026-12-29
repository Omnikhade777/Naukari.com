import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { CandidateProfile } from "./Profile";
import { api, message, skills } from "../../Config";
export default function AddProfile({
  profile,
}: {
  profile?: CandidateProfile;
}) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [education, setEducation] = useState(
    Array.isArray(profile?.education) ? profile.education : [],
  );
  const [experience, setExperience] = useState(
    Array.isArray(profile?.exprerience) ? profile.exprerience : [],
  );
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const body = {
      description: fields.get("description"),
      location: fields.get("location"),
      profielphoto: fields.get("photo"),
      skills: skills(String(fields.get("skills"))),
      education,
      exprerience: experience,
    };
    setBusy(true);
    setError("");
    try {
      const response = profile
        ? await api.put("/candidatehandler/update/profile", body)
        : await api.post("/candidatehandler/addinfotoprofile", body);
      if (response.status === 204) {
        setError("Profile not found. Reload and try again.");
        return;
      }
      navigate("/mainpage");
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <h1>{profile ? "Your profile" : "Create your profile"}</h1>
      <form className="panel stack" onSubmit={save}>
        {profile?.profielphoto && (
          <img
            className="w-16 h-16 rounded-full object-cover"
            src={profile.profielphoto}
            alt="Profile"
            referrerPolicy="no-referrer"
          />
        )}
        <label>
          Profile photo URL
          <input
            type="url"
            name="photo"
            defaultValue={profile?.profielphoto}
            placeholder="https://…"
          />
        </label>
        <label>
          About you
          <textarea
            required
            name="description"
            defaultValue={profile?.description}
          />
        </label>
        <label>
          Location
          <input
            required
            name="location"
            defaultValue={profile?.location ?? ""}
          />
        </label>
        <label>
          Skills, separated by commas
          <input
            name="skills"
            defaultValue={profile?.skills.join(", ")}
            placeholder="React, TypeScript, SQL"
          />
        </label>
        <h2>Education</h2>
        {education.map((row, i) => (
          <div className="fields" key={i}>
            {(["degree", "institute", "year"] as const).map((key) => (
              <label key={key}>
                {key}
                <input
                  required
                  value={row[key]}
                  onChange={(event) =>
                    setEducation(
                      education.map((item, index) =>
                        index === i
                          ? { ...item, [key]: event.target.value }
                          : item,
                      ),
                    )
                  }
                />
              </label>
            ))}
            <button
              type="button"
              className="danger"
              onClick={() =>
                setEducation(education.filter((_, index) => index !== i))
              }
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="link justify-self-start"
          onClick={() =>
            setEducation([
              ...education,
              { degree: "", institute: "", year: "" },
            ])
          }
        >
          + Add education
        </button>
        <h2>Experience</h2>
        {experience.map((row, i) => (
          <div className="fields" key={i}>
            {(["company", "role", "years"] as const).map((key) => (
              <label key={key}>
                {key}
                <input
                  required
                  value={row[key]}
                  onChange={(event) =>
                    setExperience(
                      experience.map((item, index) =>
                        index === i
                          ? { ...item, [key]: event.target.value }
                          : item,
                      ),
                    )
                  }
                />
              </label>
            ))}
            <button
              type="button"
              className="danger"
              onClick={() =>
                setExperience(experience.filter((_, index) => index !== i))
              }
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="link justify-self-start"
          onClick={() =>
            setExperience([...experience, { company: "", role: "", years: "" }])
          }
        >
          + Add experience
        </button>
        {error && <p role="alert">{error}</p>}
        <div className="actions">
          <button className="primary" disabled={busy}>
            {busy ? "Saving…" : "Save profile"}
          </button>
          <Link to="/mainpage">{profile ? "Cancel" : "Skip for now"}</Link>
        </div>
      </form>
    </>
  );
}
