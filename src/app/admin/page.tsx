import { redirect } from "next/navigation";

// The dashboard comes later (F20).
export default function AdminHome() {
  redirect("/admin/products");
}
