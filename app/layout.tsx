import "./style.css";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Account } from "@/client";
export const metadata = {
  title: "Study Hall | CUI",
  description: "Find and book study rooms on campus.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <nav>
            <Link className="brand" href="/">
              <BookOpen /> Study Hall
            </Link>
            <Link href="/resources">Rooms</Link>
            <Link href="/dashboard">Dashboard</Link>
            <Account />
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <span>COMSATS University Islamabad</span>
          <small>Photos are illustrative.</small>
          <span>Habib Ur Rehman — FA23-BCS-116</span>
        </footer>
      </body>
    </html>
  );
}
