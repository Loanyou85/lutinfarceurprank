import type { Metadata } from "next";
import { getProfile, requireUser } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { FlowMain } from "@/components/FlowHeader";
import { AccountForm } from "@/components/AccountForm";

export const metadata: Metadata = { title: "Mon compte", robots: { index: false } };

export default async function ComptePage() {
  const user = await requireUser("/compte");
  const profile = await getProfile(user.id);
  return (
    <>
      <SiteHeader />
      <FlowMain>
        <h1 className="mb-5 text-[2rem] font-bold tracking-[-0.05em]">Mon compte</h1>
        <AccountForm email={user.email ?? ""} marketing={profile?.marketing_opt_in ?? false} />
      </FlowMain>
    </>
  );
}
