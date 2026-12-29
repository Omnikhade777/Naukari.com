import Header from "./Header";
import { Jobs } from "./Mainpage";
export default function Savedjobs() {
  return (
    <>
      <Header role="candidate" />
      <main className="page">
        <h1>Saved jobs</h1>
        <Jobs url="/candidatefeatures/getallsavedjobs" />
      </main>
    </>
  );
}
