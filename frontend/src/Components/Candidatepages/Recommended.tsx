import Header from "./Header";
import { Jobs } from "./Mainpage";
export default function Recommended() {
  return (
    <>
      <Header role="candidate" />
      <main className="page">
        <h1>Recommended jobs</h1>
        <Jobs url="/candidatefeatures/recomendedjobs" />
      </main>
    </>
  );
}
