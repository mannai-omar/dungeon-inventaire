import { redirect } from "next/navigation";

/** La section Équipements s'ouvre sur la liste des serveurs. */
export default function EquipmentsPage() {
  redirect("/equipments/servers");
}
