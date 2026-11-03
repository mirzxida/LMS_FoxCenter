import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const session = await getServerSession(authOptions);

  if (session?.user && (session.user as { role?: string }).role) {
    const role = (session.user as { role?: string }).role;
    redirect(`/${role}`);
  }

  redirect("/login");
}
