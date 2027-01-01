import { useEffect, useRef, type ReactNode } from "react";
import { X, SearchX, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "./Candidatepages/Header";
import SearchLandscape from "./Candidatepages/SearchLandscape";
import "./Workspace.css";

export default function Workspace({
  title,
  subtitle,
  admin = false,
  children,
  action,
}: {
  title: string;
  subtitle: string;
  admin?: boolean;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="workspace">
      <Header role={admin ? "admin" : "candidate"} />
      <main>
        <div className="scenery">
          <SearchLandscape />
          <div className="wrap">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
        </div>
        <div className="wrap board">
          {action}
          {children}
        </div>
      </main>
    </div>
  );
}

export function Drawer({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className="drawer"
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="drawer-title">
        <h2>{title}</h2>
        <button aria-label="Close panel" onClick={close}>
          <X size={21} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export function Empty({
  title,
  link,
  label,
}: {
  title: string;
  link?: string;
  label?: string;
}) {
  return (
    <div className="panel text-center">
      <SearchX className="mx-auto text-blue-700 mb-4" />
      <h2>{title}</h2>
      {link && (
        <Link className="link inline-flex items-center gap-2 mt-4" to={link}>
          {label}
          <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
