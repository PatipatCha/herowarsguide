"use client";

import { useEffect, useState } from "react";
import { getAllHeroes, type Hero } from "@/lib/db";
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
import { BookCopy, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function Home() {
  const [heroes, setHeroes] = useState<Hero[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    // Fetch heroes from the local db file. This is a synchronous operation.
    const heroData = getAllHeroes();
    setHeroes(heroData);
  }, []);

  const getTierBadgeVariant = (tier: string) => {
    if (tier.includes('S')) return 'default';
    if (tier.includes('A')) return 'secondary';
    if (tier.includes('B')) return 'outline';
    return 'destructive';
  }

  const filteredHeroes = heroes.filter(hero =>
    hero.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground p-4 md:p-8">
      <div className="w-full max-w-7xl">
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <BookCopy className="h-8 w-8 text-primary"/>
                <div>
                  <CardTitle className="text-3xl font-headline">Hero Wars Guide</CardTitle>
                  <CardDescription>Browse the list of heroes and their stats.</CardDescription>
                </div>
              </div>
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search by name..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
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
                {filteredHeroes.map((hero) => (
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
