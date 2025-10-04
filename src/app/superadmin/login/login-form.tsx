"use client";

import { useEffect, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { superAdminLogin } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { LogIn } from "lucide-react";

const initialState = {
  success: false,
  message: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "Verifying..." : <> <LogIn className="mr-2 h-4 w-4" /> Secure Login </>}
    </Button>
  );
}

export function LoginForm() {
  const [state, formAction] = useActionState(superAdminLogin, initialState);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (state.success) {
      toast({
        title: "Login Successful",
        description: "Redirecting to dashboard...",
      });
      // Set a flag in local storage to indicate login status
      localStorage.setItem("j-apidocs-superadmin", "true");
      router.push("/superadmin");
    } else if (state.message && !state.success) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: state.message,
      });
    }
  }, [state, router, toast]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="pin">PIN Code</Label>
        <Input
          id="pin"
          name="pin"
          type="password"
          required
          maxLength={6}
          placeholder="••••••"
          className="text-center text-lg tracking-[0.5em]"
          autoComplete="current-password"
        />
      </div>
      <SubmitButton />
    </form>
  );
}
