"use client";
import supabase_client from "@/app/lib/supabase/client";
const Authentication = () => {
  const redirect = async () => {
    const { data, error } = await supabase_client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (data) return (window.location.href = "/");
    alert(`${error}`);
  };

  return (
    <main className="flex justify-center items-center w-full min-h-screen">
      <button className="p-4 bg-white text-black uppercase" onClick={redirect}>
        Log in
      </button>
    </main>
  );
};

export { Authentication };
