"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Admin } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreVertical, UserPlus, Edit, Trash2, KeyRound, LogOut, ShieldCheck } from "lucide-react";
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { createAdmin, updateAdmin, deleteAdmin, changeSuperAdminPin } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";

const MySwal = withReactContent(Swal);

export function AdminManager({ initialAdmins }: { initialAdmins: Admin[] }) {
  const [admins, setAdmins] = useState(initialAdmins);
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    const isLoggedIn = localStorage.getItem("j-apidocs-superadmin") === "true";
    if (!isLoggedIn) {
      router.replace("/superadmin/login");
    }
  }, [router]);

  useEffect(() => {
    setAdmins(initialAdmins);
  }, [initialAdmins]);

  const handleLogout = () => {
    localStorage.removeItem("j-apidocs-superadmin");
    toast({ title: "Logged Out", description: "You have been successfully logged out." });
    router.replace("/superadmin/login");
  };

  const handleCreate = () => {
    MySwal.fire({
      title: 'Create New Admin',
      html: `
        <input id="adminName" class="swal2-input" placeholder="Admin Name">
        <input id="pin" type="password" class="swal2-input" placeholder="6-Digit PIN" maxlength="6">
      `,
      confirmButtonText: 'Create',
      showCancelButton: true,
      preConfirm: () => {
        const adminName = (document.getElementById('adminName') as HTMLInputElement).value;
        const pin = (document.getElementById('pin') as HTMLInputElement).value;
        if (!adminName || !pin || pin.length !== 6) {
          Swal.showValidationMessage(`Please fill all fields and ensure PIN is 6 digits.`);
          return false;
        }
        return { adminName, pin };
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        const { adminName, pin } = result.value;
        const res = await createAdmin(adminName, pin);
        if (res.success) {
          toast({ title: "Success", description: res.message });
        } else {
          toast({ variant: "destructive", title: "Error", description: res.message });
        }
      }
    });
  };

  const handleEdit = (admin: Admin) => {
    MySwal.fire({
      title: `Edit Admin: ${admin.adminName}`,
      html: `
        <input id="adminName" class="swal2-input" placeholder="Admin Name" value="${admin.adminName}">
        <input id="pin" type="password" class="swal2-input" placeholder="New 6-Digit PIN (optional)" maxlength="6">
      `,
      confirmButtonText: 'Save Changes',
      showCancelButton: true,
      showDenyButton: true,
      denyButtonText: `<div style="display: flex; align-items: center; gap: 8px;"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 5.91A4.91 4.91 0 0 0 18.09 4H5.91A4.91 4.91 0 0 0 4 5.91V18.09A4.91 4.91 0 0 0 5.91 20h12.18A4.91 4.91 0 0 0 20 18.09Z" /><path d="m9.09 9 5.82 5.82" /><path d="m14.91 9-5.82 5.82" /></svg> Delete</div>`,
      denyButtonColor: '#dc3545',
      preConfirm: () => {
        const adminName = (document.getElementById('adminName') as HTMLInputElement).value;
        const pin = (document.getElementById('pin') as HTMLInputElement).value;
        if (!adminName) {
            Swal.showValidationMessage(`Admin name cannot be empty.`);
            return false;
        }
        if (pin && pin.length !== 6) {
            Swal.showValidationMessage(`New PIN must be 6 digits if provided.`);
            return false;
        }
        return { adminName, pin };
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        const { adminName, pin } = result.value;
        const res = await updateAdmin(admin.id, adminName, pin);
        if (res.success) {
          toast({ title: "Success", description: res.message });
        } else {
          toast({ variant: "destructive", title: "Error", description: res.message });
        }
      } else if (result.isDenied) {
        handleDelete(admin);
      }
    });
  };
  
  const handleDelete = (admin: Admin) => {
    MySwal.fire({
        title: `Delete ${admin.adminName}?`,
        text: 'To confirm, please enter the Super Admin PIN.',
        icon: 'warning',
        input: 'password',
        inputPlaceholder: 'Super Admin PIN',
        inputAttributes: {
          maxlength: '6',
          autocapitalize: 'off',
          autocorrect: 'off'
        },
        showCancelButton: true,
        confirmButtonText: 'Delete',
        confirmButtonColor: '#dc3545',
    }).then(async (result) => {
        if(result.isConfirmed) {
            const superAdminPin = result.value;
            const res = await deleteAdmin(admin.id, superAdminPin);
            if (res.success) {
                toast({ title: "Success", description: res.message });
            } else {
                toast({ variant: "destructive", title: "Error", description: res.message });
            }
        }
    });
  };
  
  const handleChangePin = () => {
    MySwal.fire({
        title: 'Change Super Admin PIN',
        html: `<input id="newPin" type="password" class="swal2-input" placeholder="New 6-Digit PIN" maxlength="6">`,
        confirmButtonText: 'Change PIN',
        showCancelButton: true,
        preConfirm: () => {
            const newPin = (document.getElementById('newPin') as HTMLInputElement).value;
            if (!newPin || newPin.length !== 6) {
                Swal.showValidationMessage(`New PIN must be 6 digits.`);
                return false;
            }
            return newPin;
        }
    }).then(async (result) => {
        if (result.isConfirmed) {
            const newPin = result.value;
            const res = await changeSuperAdminPin(newPin);
            if(res.success) {
                MySwal.fire('Success!', res.message, 'success').then(() => {
                    handleLogout();
                });
            } else {
                toast({ variant: "destructive", title: "Error", description: res.message });
            }
        }
    });
  };

  if (!isClient) {
    return null; // or a loading skeleton
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-black/20 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-8 w-8 text-primary"/>
              <div>
                <h1 className="text-3xl font-bold font-headline">Super Admin Dashboard</h1>
                <p className="text-muted-foreground">Manage admin accounts and system settings.</p>
              </div>
            </div>
          <div className="flex gap-2">
            <Button onClick={handleChangePin} variant="outline"><KeyRound className="mr-2 h-4 w-4"/> Change PIN</Button>
            <Button onClick={handleLogout} variant="secondary"><LogOut className="mr-2 h-4 w-4"/> Logout</Button>
          </div>
        </header>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Admin Accounts</CardTitle>
              <CardDescription>
                List of all administrator accounts in the system.
              </CardDescription>
            </div>
            <Button onClick={handleCreate}>
              <UserPlus className="mr-2 h-4 w-4" /> Create Admin
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Admin Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {admins.length > 0 ? admins.map((admin) => (
                  <TableRow key={admin.id}>
                    <TableCell className="font-mono text-xs">{admin.id.substring(0, 8)}...</TableCell>
                    <TableCell className="font-medium">{admin.adminName}</TableCell>
                    <TableCell><Badge variant="secondary">Active</Badge></TableCell>
                    <TableCell className="text-right">
                       <Button variant="ghost" size="icon" onClick={() => handleEdit(admin)}>
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Edit Admin</span>
                       </Button>
                    </TableCell>
                  </TableRow>
                )) : (
                    <TableRow>
                        <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                            No admin accounts found.
                        </TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
