import Link from "next/link";
import { AuthButton } from "@/components/auth/auth-button";
import { ThemeSwitcher } from "@/components/theme-switcher";

export default function Navbar() {
  return (
    <nav className="w-full fixed top-0 flex justify-center border-b border-b-foreground/10 h-16">
      <div className="w-full max-w-5xl flex justify-between items-center p-3 px-5 text-sm">
        <div className="flex gap-5 items-center font-semibold">
          <Link href={"/"}>ClubHub</Link>
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
          </div>
        </div>
        <AuthButton />
      </div>
    </nav>
  );
}
