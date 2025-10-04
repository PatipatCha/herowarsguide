import { getAdmins } from "@/lib/actions";
import { AdminManager } from "./admin-manager";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

export default async function SuperAdminPage() {
    const result = await getAdmins();

    if (!result.success) {
        return (
            <div className="flex h-screen w-full items-center justify-center p-4">
                <Card className="max-w-lg bg-destructive/10 border-destructive">
                    <CardHeader className="flex-row items-center gap-4">
                        <AlertTriangle className="h-8 w-8 text-destructive" />
                        <CardTitle>Error</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <CardDescription className="text-destructive-foreground">
                            Failed to load admin data. Please try again later.
                            <p className="mt-2 text-xs">{result.error}</p>
                        </CardDescription>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return <AdminManager initialAdmins={result.data || []} />;
}
