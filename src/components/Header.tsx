import Masthead from "./Masthead";
import PrimaryNavigation from "./PrimaryNavigation";
import { getSectionTree } from "@/lib/data";

export default async function Header() {
  const sections = await getSectionTree().catch(() => []);

  return (
    <header className="bg-white" role="banner">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <Masthead />
      <PrimaryNavigation sections={sections} />
    </header>
  );
}
