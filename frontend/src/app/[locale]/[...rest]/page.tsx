import { notFound } from "next/navigation";
import { pageTitle } from "@/lib/metadata";

export const generateMetadata = pageTitle("notFound", "title");

/** Any address that matches no page renders the localized not-found page above. */
export default function CatchAll() {
  notFound();
}
