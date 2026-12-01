import { EmailPreferences } from "@/components/email-preferences";
export const metadata = {
  title: "Email preferences",
  robots: { index: false, follow: false },
};
export default async function Preferences({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; action?: string }>;
}) {
  const { token, action } = await searchParams;
  return (
    <EmailPreferences
      token={token ?? ""}
      action={action === "confirm" ? "confirm" : "unsubscribe"}
    />
  );
}
