import { pageTitle } from "@/lib/metadata";

export const generateMetadata = pageTitle("login", "title");

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
