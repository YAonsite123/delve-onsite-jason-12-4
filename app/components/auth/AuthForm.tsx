"use client";
import { useState } from "react";
import supabase_client from "@/app/lib/supabase/client";
import { FcGoogle } from "react-icons/fc";
import { useRouter } from "next/navigation";

const AuthForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const router = useRouter();

  const handleGoogleLogin = async () => {
    setLoading(true);
    const { error } = await supabase_client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
        alert(error.message);
        setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      
      let error;
      
      if (isSignUp) {
          const res = await supabase_client.auth.signUp({ 
              email, 
              password,
              options: {
                  emailRedirectTo: `${window.location.origin}/auth/callback`
              }
          });
          error = res.error;
          if (!error) {
              alert("Check your email to confirm your account!");
          }
      } else {
          const res = await supabase_client.auth.signInWithPassword({ 
              email, 
              password 
          });
          error = res.error;
          if (!error) {
              router.push("/");
              router.refresh();
          }
      }

      if (error) alert(error.message);
      setLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="flex flex-col items-center space-y-8 w-full max-w-[400px]">
        
        {/* Header */}
        <div className="flex flex-col items-center space-y-4">
            <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center shadow-sm">
                <div className="w-5 h-5 border-2 border-white rounded-sm" />
            </div>
            <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">Welcome to onsite-demo</h1>
        </div>

        {/* Card */}
        <div className="w-full bg-white rounded-xl border border-gray-200 p-8 shadow-sm space-y-6">
            
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Email</label>
                    <input 
                        type="email" 
                        placeholder="Your email address"
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none transition-all text-gray-900 placeholder:text-gray-400"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Password</label>
                    <input 
                        type="password" 
                        placeholder="Your password"
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none transition-all text-gray-900 placeholder:text-gray-400"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                
                <button 
                    type="submit"
                    disabled={loading}
                    className="w-full bg-black text-white font-medium py-2.5 rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-70 flex justify-center"
                >
                    {loading ? "Loading..." : (isSignUp ? "Sign Up" : "Continue")}
                </button>
            </form>

            <div className="relative flex items-center justify-center">
                <div className="absolute border-t border-gray-200 w-full" />
                <span className="relative bg-white px-3 text-xs text-gray-500 uppercase font-medium">or</span>
            </div>

            <button 
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full flex items-center justify-center space-x-3 border border-gray-300 py-2.5 rounded-lg hover:bg-gray-50 transition-colors font-medium text-gray-700 disabled:opacity-70"
            >
                <FcGoogle className="w-5 h-5" />
                <span>Continue with Google</span>
            </button>

            <div className="text-center text-sm text-gray-500">
                {isSignUp ? "Already have an account? " : "Don't have an account? "}
                <button 
                    onClick={() => setIsSignUp(!isSignUp)} 
                    className="text-blue-600 hover:underline font-medium"
                >
                    {isSignUp ? "Log in" : "Sign up"}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export { AuthForm };
