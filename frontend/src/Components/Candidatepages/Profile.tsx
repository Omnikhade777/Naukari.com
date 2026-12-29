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
        ) : (
          <AddProfile profile={profile} />
        )}
      </main>
    </>
  );
}
