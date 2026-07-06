import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

export function ProtectedAdminRoute({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<"loading" | "unauth" | "forbidden" | "ok">("loading");

  useEffect(() => {
    let cancelled = false;

    const check = async (userId: string | undefined) => {
      if (!userId) {
        if (!cancelled) setStatus("unauth");
        return;
      }
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();
      if (cancelled) return;
      if (error || !data) setStatus("forbidden");
      else setStatus("ok");
    };

    supabase.auth.getSession().then(({ data }) => {
      check(data.session?.user.id);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setStatus("loading");
      check(session?.user.id);
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (status === "unauth") return <Navigate to="/auth" replace />;
  if (status === "forbidden") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4 text-center">
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="text-muted-foreground">Your account does not have admin privileges.</p>
        <button
          className="text-sm underline"
          onClick={async () => {
            await supabase.auth.signOut();
          }}
        >
          Sign out
        </button>
      </div>
    );
  }
  return <>{children}</>;
}
