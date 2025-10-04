"use client";

import { useState, useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { changeSuperAdminPin } from "@/lib/actions";
import { KeyRound } from "lucide-react";

const initialState = {
  success: false,
  message: "",
};

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? "Changing..." : "Change PIN"}
        </Button>
    );
}

export function ChangePinDialog({ children, onPinChanged }: { children: React.ReactNode, onPinChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  
  const changePinAction = async (prevState: any, formData: FormData) => {
    const newPin = formData.get("newPin") as string;
    return await changeSuperAdminPin(newPin);
  }

  const [state, formAction] = useActionState(changePinAction, initialState);
  
  useEffect(() => {
    if (state.success) {
        toast({ title: "Success!", description: state.message });
        setOpen(false);
        onPinChanged();
    } else if (state.message) {
        toast({ variant: "destructive", title: "Error", description: state.message });
    }
  }, [state, toast, onPinChanged]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound /> Change Super Admin PIN
          </DialogTitle>
          <DialogDescription>
            Enter a new 6-digit PIN. You will be logged out after changing it.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="newPin" className="text-right">
                New PIN
              </Label>
              <Input
                id="newPin"
                name="newPin"
                type="password"
                placeholder="New 6-digit PIN"
                maxLength={6}
                className="col-span-3"
                required
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
                <Button type="button" variant="secondary">Cancel</Button>
            </DialogClose>
            <SubmitButton />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
