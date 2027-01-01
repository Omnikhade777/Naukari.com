import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
export default function Header({
  role = "public",
}: {
  role?: "public" | "candidate" | "admin";
}) {
  const navigate = useNavigate();
  const admin = role === "admin";
  const links = admin
    ? [
        ["/aboutadmin", "Hiring dashboard"],
        ["/landingpage", "All jobs"],
      ]
    : [
        ["/dashboard", "Overview"],
        ["/mainpage", "Find jobs"],
        ["/recommendjobs", "Recommended"],
        ["/savedjobs", "Saved jobs"],
        ["/allapplications", "Applications"],
        ["/update/profile", "Profile"],
      ];
  function logout() {
    localStorage.removeItem(admin ? "admintoken" : "token");
    navigate(admin ? "/signin" : "/user-signin", { replace: true });
  }
  return (
    <header>
      <div className="wrap bar">
        <Link
          to={admin ? "/aboutadmin" : role === "candidate" ? "/dashboard" : "/"}
          className="brand"
        >
          <svg
            width="35"
            height="35"
            viewBox="0 0 36 36"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M2 12 11 3v12l10-10h12v12l-8 8V14L11 28v5H2z" />
            <path d="M18 29 33 14v12l-7 7h-8z" opacity=".6" />
          </svg>
          HubHire
        </Link>
        {role === "public" ? (
          <nav>
            <Link to="/signin" className="employer">
              For employers
            </Link>
            <Link to="/user-signin" className="outlineBtn">
              Sign in
            </Link>
            <Link className="primary" to="/user-signup">
              Register
            </Link>
          </nav>
        ) : (
          <>
            <nav>
              {links.map(([path, title]) => (
                <NavLink key={path} to={path}>
                  {title}
                </NavLink>
              ))}
            </nav>
            <button className="inline-flex items-center gap-2" onClick={logout}>
              <LogOut size={17} />
              Sign out
            </button>
          </>
        )}
      </div>
    </header>
  );
}
