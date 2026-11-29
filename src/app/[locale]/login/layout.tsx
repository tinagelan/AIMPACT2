import { pageTitle } from "@/lib/pageTitle";

// The login page is a client component, so its title is set here.
export const generateMetadata = pageTitle("login", "title");

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
