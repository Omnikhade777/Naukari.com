import Shimmer from "./Shimmer";
export default function Problem({
  error,
  loading,
  retry,
}: {
  error: string;
  loading: boolean;
  retry: () => void;
}) {
  if (loading) return <Shimmer />;
  if (!error) return null;
  return (
    <div className="panel text-center" role="alert">
      <p>{error}</p>
      <button className="link mt-3" onClick={retry}>
        Try again
      </button>
    </div>
  );
}
