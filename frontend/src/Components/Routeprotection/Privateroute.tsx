import { Navigate } from "react-router-dom";

const Privateroute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/" />;
};
export default Privateroute;

export const Privaterouteforadmin = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const token = localStorage.getItem("admintoken");
  return token ? children : <Navigate to="/" />;
};
