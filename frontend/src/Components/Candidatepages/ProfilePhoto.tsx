import { useState } from "react";
import { UserRound } from "lucide-react";

export default function ProfilePhoto({ src }: { src: string }) {
  const [failed, setFailed] = useState("");
  if (!src || failed === src)
    return (
      <div className="flex items-center gap-3">
        <span className="grid place-items-center rounded-full bg-blue-50 text-blue-600 w-24 h-24">
          <UserRound size={40} />
        </span>
        {src && <small>Photo unavailable. Try another image.</small>}
      </div>
    );
  return (
    <img
      className="w-24 h-24 rounded-full object-cover ring-4 ring-blue-50"
      src={src}
      alt="Profile"
      referrerPolicy="no-referrer"
      onError={() => setFailed(src)}
    />
  );
}
