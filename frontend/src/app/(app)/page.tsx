import { redirect } from "next/navigation";

/** La page d'accueil de l'application est la liste des centres de données. */
export default function HomePage() {
  redirect("/datacenters");
}
