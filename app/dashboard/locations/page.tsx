import React from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';

export default async function LocationsPage() {
  const supabase = await createClient();
  const { data: locations, error } = await supabase.from('locations').select('*').order('name');
  if (error) return <div>Error al cargar locaciones</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Locaciones</h1>
      <Link href="/dashboard/locations/create">
        <Button>Crear Locación</Button>
      </Link>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Descripción</TableHead>
            <TableHead>Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {locations.map(loc => (
            <TableRow key={loc.id}>
              <TableCell>{loc.name}</TableCell>
              <TableCell>{loc.description}</TableCell>
              <TableCell>
                <Link href={`/dashboard/locations/${loc.id}`}>
                  <Button variant="outline">Editar</Button>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
