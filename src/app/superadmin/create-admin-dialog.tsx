"use client";

import { useState, useActionState } from "react";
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
import { createAdmin } from "@/lib/actions";
import { UserPlus } from "lucide-react";

const initialState = {
  success: false,
  message: "",
};

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? "Creating..." : "Create Admin"}
        </Button>
    );
}

export function CreateAdminDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  
  const createAdminAction = async (prevState: any, formData: FormData) => {
    const adminName = formData.get("adminName") as string;
    const pin = formData.get("pin") as string;
    const result = await createAdmin(adminName, pin);

    if(result.success) {
        toast({ title: "Success", description: result.message });
        setOpen(false);
    } else {
        toast({ variant: "destructive", title: "Error", description: result.message });
    }
    return result;
  }

  const [state, formAction] = useActionState(createAdminAction, initialState);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus /> Create New Admin
          </DialogTitle>
          <DialogDescription>
            Enter the details for the new administrator account.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="adminName" className="text-right">
                Admin Name
              </Label>
              <Input
                id="adminName"
                name="adminName"
                placeholder="e.g. Jane Doe"
                className="col-span-3"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="pin" className="text-right">
                PIN
              </Label>
              <Input
                id="pin"
                name="pin"
                type="password"
                placeholder="6-digit PIN"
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
