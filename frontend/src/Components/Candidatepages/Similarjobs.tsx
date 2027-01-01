import { Navigate, useSearchParams } from "react-router-dom";
import { Jobs } from "./Mainpage";
export default function Similarjobs() {
  const [params] = useSearchParams();
  const id = params.get("id");
  return id ? (
    <Jobs key={id} view="similar" source={id} />
  ) : (
    <Navigate to="/mainpage" replace />
  );
}
