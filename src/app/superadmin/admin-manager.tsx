"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Admin } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Edit, KeyRound, LogOut, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { CreateAdminDialog } from "./create-admin-dialog";
import { EditAdminDialog } from "./edit-admin-dialog";
import { ChangePinDialog } from "./change-pin-dialog";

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
            <ChangePinDialog onPinChanged={handleLogout}>
              <Button variant="outline"><KeyRound className="mr-2 h-4 w-4"/> Change PIN</Button>
            </ChangePinDialog>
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
            <CreateAdminDialog>
              <Button>
                <UserPlus className="mr-2 h-4 w-4" /> Create Admin
              </Button>
            </CreateAdminDialog>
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
                       <EditAdminDialog admin={admin}>
                          <Button variant="ghost" size="icon">
                              <Edit className="h-4 w-4" />
                              <span className="sr-only">Edit Admin</span>
                          </Button>
                       </EditAdminDialog>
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
