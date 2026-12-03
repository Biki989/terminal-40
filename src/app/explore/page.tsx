import type { Metadata } from "next";
import { TerminalExplorer } from "@/components/terminal/TerminalExplorer";

const title = "Explore the terminal";
const description =
  "Walk the Terminal 40 model in 3D or read the floor plan: 40 outlets on two levels, entrances, restrooms, step-free routes and the units still available to let.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/explore" },
  openGraph: { title: `${title} — Terminal 40`, description, url: "/explore" },
};

export default function ExplorePage() {
  return <TerminalExplorer />;
}
