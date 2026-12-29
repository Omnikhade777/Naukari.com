import Header from "./Header";
import { Jobs } from "./Mainpage";
export default function Myapplications() {
  return (
    <>
      <Header role="candidate" />
      <main className="page">
        <h1>My applications</h1>
        <Jobs url="/candidatehandler/myallapplicatons" />
      </main>
    </>
  );
}
