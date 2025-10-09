import { heroes, type Hero } from "@/lib/db";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookCopy } from "lucide-react";

async function getHeroes(): Promise<Hero[]> {
  // In a real app, you might fetch this from an API route that interacts with LokiDB.
  // For this server component, we can directly access the collection.
  return heroes.find();
}

export default async function Home() {
  const heroData = await getHeroes();

  const getTierBadgeVariant = (tier: string) => {
    if (tier.includes('S')) return 'default';
    if (tier.includes('A')) return 'secondary';
    if (tier.includes('B')) return 'outline';
    return 'destructive';
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground p-4 md:p-8">
      <div className="w-full max-w-7xl">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <BookCopy className="h-8 w-8 text-primary"/>
              <div>
                <CardTitle className="text-3xl font-headline">Hero Database</CardTitle>
                <CardDescription>Browse the list of heroes and their stats.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">#</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Faction</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead className="text-center">Tier</TableHead>
                  <TableHead className="text-right">Health</TableHead>
                  <TableHead className="text-right">Phys. Attack</TableHead>
                  <TableHead className="text-right">Magic Attack</TableHead>
                  <TableHead className="text-right">Armor</TableHead>
                  <TableHead className="text-right">Magic Resist</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {heroData.map((hero) => (
                  <TableRow key={hero.index}>
                    <TableCell className="font-medium text-muted-foreground">{hero.index}</TableCell>
                    <TableCell className="font-bold">{hero.name}</TableCell>
                    <TableCell>{hero.Role.join(", ")}</TableCell>
                    <TableCell>{hero.Faction}</TableCell>
                    <TableCell>{hero.Position}</TableCell>
                    <TableCell className="text-center">
                        <Badge variant={getTierBadgeVariant(hero.Tier)} className="w-8 justify-center">{hero.Tier}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">{hero.HealthMax?.toLocaleString() ?? 'N/A'}</TableCell>
                    <TableCell className="text-right font-mono">{hero.PhysicalAttackMax?.toLocaleString() ?? 'N/A'}</TableCell>
                    <TableCell className="text-right font-mono">{hero.MagicAttackMax?.toLocaleString() ?? 'N/A'}</TableCell>
                    <TableCell className="text-right font-mono">{hero.ArmorMax?.toLocaleString() ?? 'N/A'}</TableCell>
                    <TableCell className="text-right font-mono">{hero.MagicDefenseMax?.toLocaleString() ?? 'N/A'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
