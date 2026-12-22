import { redirect } from "next/navigation";

// Mirrors the legacy Default.aspx.cs, whose entire Page_Load was
// Response.Redirect(...) to the registration form -- the
// registration form was always the site's real home page.
export default function Home() {
  redirect("/register");
}
