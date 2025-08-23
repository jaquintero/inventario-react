import React from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';

export default async function SuppliersPage() {
  const supabase = await createClient();
  const { data: suppliers, error } = await supabase.from('suppliers').select('*').order('name');
  if (error) return <div>Error al cargar proveedores</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Proveedores</h1>
      <Link href="/dashboard/suppliers/create">
        <Button>Crear Proveedor</Button>
      </Link>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Contacto</TableHead>
            <TableHead>Telefono</TableHead>
            <TableHead>Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {suppliers.map(sup => (
            <TableRow key={sup.id}>
              <TableCell>{sup.name}</TableCell>
              <TableCell>{sup.email}</TableCell>
              <TableCell>{sup.phone}</TableCell>
              <TableCell>
                <Link href={`/dashboard/suppliers/${sup.id}`}>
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
