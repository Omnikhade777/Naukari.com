import type { Job } from "../Config";
import useFetch from "./Usefetchpost";

export type Application = { job: Job; appliedAt: string; status: string };
type Response = {
  posts?: Job[];
  searchjobs?: Job[];
  recomendjobs?: Job[];
  findsimilarjobs?: Job[];
  getsavedjobs?: { job: Job }[];
  alljobs?: Application[];
};

export default function useJobs(url: string) {
  const result = useFetch<Response>(url);
  const data = result.data;
  const jobs =
    data?.posts ??
    data?.searchjobs ??
    data?.recomendjobs ??
    data?.findsimilarjobs ??
    data?.getsavedjobs?.map((item) => item.job) ??
    data?.alljobs?.map((item) => item.job) ??
    [];
  return { ...result, jobs };
}
