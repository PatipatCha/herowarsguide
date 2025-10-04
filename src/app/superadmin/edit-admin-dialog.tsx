"use client";

import { useState, useActionState, startTransition } from "react";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { updateAdmin, deleteAdmin } from "@/lib/actions";
import type { Admin } from "@/lib/db";
import { Edit, Trash2 } from "lucide-react";

const initialState = {
  success: false,
  message: "",
};

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? "Saving..." : "Save Changes"}
        </Button>
    );
}

export function EditAdminDialog({ admin, children }: { admin: Admin, children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const { toast } = useToast();

  const editAdminAction = async (prevState: any, formData: FormData) => {
    const adminName = formData.get("adminName") as string;
    const pin = formData.get("pin") as string;
    const result = await updateAdmin(admin.id, adminName, pin);

    if(result.success) {
        toast({ title: "Success", description: result.message });
        setOpen(false);
    } else {
        toast({ variant: "destructive", title: "Error", description: result.message });
    }
    return result;
  }

  const [state, formAction] = useActionState(editAdminAction, initialState);

  const handleDelete = async (superAdminPin: string) => {
    const res = await deleteAdmin(admin.id, superAdminPin);
    if (res.success) {
        toast({ title: "Success", description: res.message });
        setShowDeleteConfirm(false);
        setOpen(false);
    } else {
        toast({ variant: "destructive", title: "Error", description: res.message });
    }
  };


  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Edit /> Edit Admin</DialogTitle>
          <DialogDescription>
            Update the details for {admin.adminName}.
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
                defaultValue={admin.adminName}
                className="col-span-3"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="pin" className="text-right">
                New PIN
              </Label>
              <Input
                id="pin"
                name="pin"
                type="password"
                placeholder="Optional new 6-digit PIN"
                maxLength={6}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter className="sm:justify-between">
            <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
                <AlertDialogTrigger asChild>
                    <Button type="button" variant="destructive">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <form action={(formData) => startTransition(() => handleDelete(formData.get('superAdminPin') as string))}>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. To permanently delete {admin.adminName}, please enter the Super Admin PIN.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <div className="py-4">
                            <Label htmlFor="superAdminPin">Super Admin PIN</Label>
                            <Input
                                id="superAdminPin"
                                name="superAdminPin"
                                type="password"
                                placeholder="Super Admin PIN"
                                maxLength={6}
                                required
                            />
                        </div>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction type="submit" variant="destructive">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                    </form>
                </AlertDialogContent>
            </AlertDialog>
            <div className="flex gap-2">
                <DialogClose asChild>
                    <Button type="button" variant="secondary">Cancel</Button>
                </DialogClose>
                <SubmitButton />
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
