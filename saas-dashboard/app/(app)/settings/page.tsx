import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return (
    <ComingSoon title="Settings" stage={5}>
      Workspace, team and account settings, with real sign-in.
    </ComingSoon>
  );
}
