"use client";

import { useEffect, useState, useMemo } from "react";
import { type Hero } from "@/lib/db";
import * as XLSX from "xlsx";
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
import { BookCopy, Search, ArrowUp, ArrowDown, Download, UploadCloud } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { collection, orderBy, query, OrderByDirection, doc, setDoc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import heroData from "@/lib/heroes-data.json";
import { useToast } from "@/hooks/use-toast";


type SortConfig = {
  key: keyof Hero;
  direction: OrderByDirection;
} | null;

export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'index', direction: 'asc' });
  const [seeding, setSeeding] = useState(false);
  const { toast } = useToast();

  const { firestore } = useFirebase();
  const heroesCollectionRef = useMemoFirebase(() => collection(firestore, "heroes"), [firestore]);
  
  const heroesQuery = useMemoFirebase(
    () => sortConfig ? query(heroesCollectionRef, orderBy(sortConfig.key, sortConfig.direction)) : query(heroesCollectionRef),
    [heroesCollectionRef, sortConfig]
  );
  
  const { data: heroes, isLoading } = useCollection<Hero>(heroesQuery);

  const getTierBadgeVariant = (tier: string) => {
    if (tier.includes('S')) return 'default';
    if (tier.includes('A')) return 'secondary';
    if (tier.includes('B')) return 'outline';
    return 'destructive';
  }

  const filteredHeroes = useMemo(() => {
    if (!heroes) return [];
    return heroes.filter(hero =>
      hero.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [heroes, searchTerm]);

  const requestSort = (key: keyof Hero) => {
    let direction: OrderByDirection = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIndicator = (key: keyof Hero) => {
    if (!sortConfig || sortConfig.key !== key) {
      return null;
    }
    return sortConfig.direction === 'asc' ? <ArrowUp className="ml-2 h-4 w-4" /> : <ArrowDown className="ml-2 h-4 w-4" />;
  };

  const SortableHeader = ({ sortKey, children }: { sortKey: keyof Hero; children: React.ReactNode }) => (
    <TableHead onClick={() => requestSort(sortKey)} className="cursor-pointer">
      <div className="flex items-center">
        {children} {getSortIndicator(sortKey)}
      </div>
    </TableHead>
  );

  const handleExport = (format: 'csv' | 'xlsx') => {
    const dataToExport = filteredHeroes.map(hero => ({
      '#': hero.index,
      Name: hero.name,
      Role: Array.isArray(hero.Role) ? hero.Role.join(", ") : hero.Role,
      Faction: hero.Faction,
      Position: hero.Position,
      Tier: hero.Tier,
      Health: hero.HealthMax,
      'Phys. Attack': hero.PhysicalAttackMax,
      'Magic Attack': hero.MagicAttackMax,
      Armor: hero.ArmorMax,
      'Magic Resist': hero.MagicDefenseMax,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Heroes");
    
    const fileName = `hero-wars-guide.${format}`;
    XLSX.writeFile(workbook, fileName);
  };
  
  const handleSeedData = async () => {
    setSeeding(true);
    try {
      if (!heroesCollectionRef) {
        throw new Error("Firestore collection is not available.");
      }
      const promises = heroData.map(hero => {
        const docRef = doc(heroesCollectionRef, hero.name.toLowerCase().replace(/\s/g, '-'));
        return setDoc(docRef, hero);
      });
      await Promise.all(promises);
      toast({
        title: "Success!",
        description: "Hero data has been seeded to Firestore.",
      });
    } catch (error) {
      console.error("Error seeding data:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem seeding the data. Check the console for details.",
      });
    } finally {
      setSeeding(false);
    }
  };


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
                  <CardDescription>Browse the list of heroes and their stats from Firestore.</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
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
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Download className="mr-2 h-4 w-4" />
                      Export
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => handleExport('csv')}>
                      Export as CSV
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => handleExport('xlsx')}>
                      Export as XLSX
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button onClick={handleSeedData} disabled={seeding || (heroes && heroes.length > 0)} variant="outline" size="sm">
                  <UploadCloud className="mr-2 h-4 w-4" />
                  {seeding ? 'Seeding...' : 'Seed Data to Firestore'}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <SortableHeader sortKey="index">#</SortableHeader>
                  <SortableHeader sortKey="name">Name</SortableHeader>
                  <SortableHeader sortKey="Role">Role</SortableHeader>
                  <SortableHeader sortKey="Faction">Faction</SortableHeader>
                  <SortableHeader sortKey="Position">Position</SortableHeader>
                  <SortableHeader sortKey="Tier">Tier</SortableHeader>
                  <SortableHeader sortKey="HealthMax">Health</SortableHeader>
                  <SortableHeader sortKey="PhysicalAttackMax">Phys. Attack</SortableHeader>
                  <SortableHeader sortKey="MagicAttackMax">Magic Attack</SortableHeader>
                  <SortableHeader sortKey="ArmorMax">Armor</SortableHeader>
                  <SortableHeader sortKey="MagicDefenseMax">Magic Resist</SortableHeader>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                    Array.from({ length: 10 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell colSpan={11}>
                                <Skeleton className="h-8 w-full" />
                            </TableCell>
                        </TableRow>
                    ))
                )}
                {!isLoading && filteredHeroes.map((hero) => (
                  <TableRow key={hero.id}>
                    <TableCell className="font-medium text-muted-foreground">{hero.index}</TableCell>
                    <TableCell className="font-bold">{hero.name}</TableCell>
                    <TableCell>{Array.isArray(hero.Role) ? hero.Role.join(", ") : hero.Role}</TableCell>
                    <TableCell>{hero.Faction}</TableCell>
                    <TableCell>{hero.Position}</TableCell>
                    <TableCell className="text-center">
                        <Badge variant={getTierBadgeVariant(hero.Tier)} className="w-8 justify-center">{hero.Tier}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">{hero.HealthMax?.toLocaleString() ?? 'N/A'}</TableCell>
                    <TableCell className="text-right font-mono">{hero.PhysicalAttackMax?.toLocaleString() ?? 'N/A'}</TableCell>
                    <TableCell className="text-right font-mono">{hero.MagicAttackMax?.toLocaleString() ?? 'N/A'}</TableCell>
                    <TableCell className="text-right font-mono">{hero.ArmorMax?.toLocaleString() ?? 'N/A'}</TableCell>
                    <TableCell className="text-right font-mono">{hero.MagicDefenseMax?.toLocaleString() ?? 'NA'}</TableCell>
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
