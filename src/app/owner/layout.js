import { redirect } from "next/navigation";
import mongoose from "mongoose";
import { getSessionUser } from "@/lib/auth";
import { tryConnectDatabase } from "@/lib/mongodb";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export default async function OwnerLayout({ children }) {
  const session = await getSessionUser();
  if (!session?.id) {
    redirect("/sign-in?next=%2Fowner");
  }

  const dbStatus = await tryConnectDatabase();
  if (!dbStatus.connected) {
    redirect("/sign-in?next=%2Fowner");
  }

  const dbUser = mongoose.Types.ObjectId.isValid(session.id)
    ? await User.findById(session.id).select("role")
    : null;

  if (!dbUser) {
    redirect("/sign-in?next=%2Fowner");
  }

  if (dbUser.role !== "admin") {
    redirect("/sign-in?next=%2Fowner&admin=required");
  }

  return children;
}
