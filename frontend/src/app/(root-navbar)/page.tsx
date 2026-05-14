import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MABButton } from "@/components/ab-test/mab-button";

export default async function Home() {
  const supabase = await createClient();
  
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-white fixed inset-0 z-50">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 p-6 z-10">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-lg font-medium text-gray-900">ClubHub</h2>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex items-center justify-center min-h-screen px-4">
        <div className="text-center max-w-2xl">
          {/* Hero Text */}
          <h1 className="text-6xl md:text-7xl font-bold text-gray-900 mb-4 tracking-tight">
            Welcome to ClubHub
          </h1>
          
          {/* Subtitle */}
          <p className="text-xl text-gray-600 mb-12">
            Club organization made easy
          </p>

          {/* CTA Buttons - Multi-Armed Bandit A/B Test */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <MABButton
              href="/auth/sign-up"
              defaultText="Create Account"
              testName="signup"
            />
            <MABButton
              href="/auth/login"
              defaultText="Login"
              testName="login"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
