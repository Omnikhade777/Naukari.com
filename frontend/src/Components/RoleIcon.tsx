import { ChartColumn, CodeXml, Database, Palette, Layers } from "lucide-react";
export default function RoleIcon({ title }: { title: string }) {
  let Icon = CodeXml,
    color = "blue";
  if (/design|creative/i.test(title)) {
    Icon = Palette;
    color = "violet";
  } else if (/backend|database|sql/i.test(title)) {
    Icon = Database;
    color = "mint";
  } else if (/analyst|marketing|sales/i.test(title)) {
    Icon = ChartColumn;
    color = "orange";
  } else if (/product|manager/i.test(title)) {
    Icon = Layers;
    color = "pink";
  }
  return (
    <span className={"role-icon " + color}>
      <Icon aria-hidden="true" />
    </span>
  );
}
