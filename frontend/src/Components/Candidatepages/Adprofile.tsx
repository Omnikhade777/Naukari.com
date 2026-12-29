import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { CandidateProfile } from "./Profile";
import { api, message, skills } from "../../Config";
import ProfilePhoto from "./ProfilePhoto";

// The API accepts a string in JSON, so keep the image small enough for the request.
async function resizePhoto(file: File) {
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const size = Math.min(image.width, image.height);
  canvas.width = canvas.height = Math.min(384, size);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(
    image,
    (image.width - size) / 2,
    (image.height - size) / 2,
    size,
    size,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  image.close();
  for (const quality of [0.86, 0.7, 0.5, 0.35]) {
    const photo = canvas.toDataURL("image/jpeg", quality);
    if (photo.length < 80000) return photo;
  }
  throw new Error("Image too large");
}

export default function AddProfile({
  profile,
  onCancel,
  onSaved,
}: {
  profile?: CandidateProfile;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const navigate = useNavigate();
  const [photo, setPhoto] = useState(profile?.profielphoto ?? "");
  const [processing, setProcessing] = useState(false);
  const [photoError, setPhotoError] = useState("");
  async function selectPhoto(file: File) {
    setProcessing(true);
    setPhotoError("");
    try {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
        throw new Error();
      setPhoto(await resizePhoto(file));
    } catch {
      setPhotoError(
        "Could not read this photo. Choose a JPG, PNG or WebP image.",
      );
    } finally {
      setProcessing(false);
    }
  }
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
      profielphoto: photo.trim(),
      skills: skills(String(fields.get("skills"))),
      education,
      exprerience: experience,
    };
    if (processing || busy) return;
    if (new Blob([JSON.stringify(body)]).size > 100 * 1024) {
      setError(
        "Your profile is too large. Shorten the text or choose a smaller image.",
      );
      return;
    }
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
      onSaved();
      navigate("/update/profile", { replace: true });
      window.scrollTo(0, 0);
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <h1>{profile ? "Edit profile" : "Create your profile"}</h1>
      <form className="panel stack" onSubmit={save}>
        <div className="stack">
          <ProfilePhoto key={photo} src={photo.trim()} />
          <label>
            Choose a profile photo
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={processing || busy}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) selectPhoto(file);
              }}
            />
          </label>
          {processing && <p role="status">Preparing photo…</p>}
          {photoError && <p role="alert">{photoError}</p>}
          <label>
            Or paste a direct photo URL
            <input
              type="url"
              disabled={processing || busy}
              value={photo.startsWith("data:") ? "" : photo}
              placeholder="https://…"
              onChange={(e) => {
                setPhoto(e.target.value);
                setPhotoError("");
              }}
            />
          </label>
          {photo && (
            <button
              type="button"
              className="link justify-self-start"
              disabled={processing || busy}
              onClick={() => {
                setPhoto("");
                setPhotoError("");
              }}
            >
              Remove photo
            </button>
          )}
        </div>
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
          <button className="primary" disabled={busy || processing}>
            {busy ? "Saving…" : "Save profile"}
          </button>
          {profile ? (
            <button type="button" disabled={busy} onClick={onCancel}>
              Cancel
            </button>
          ) : (
            <Link to="/mainpage">Skip for now</Link>
          )}
        </div>
      </form>
    </>
  );
}
