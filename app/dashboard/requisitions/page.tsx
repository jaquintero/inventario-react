import { createClient } from "@/lib/supabase/server";
import { RequisitionForm } from "@/components/requisitions/requisition-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function RequisitionsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return null;
  }

  // Determinar rol del usuario
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  const isAdmin = profile?.role === 'admin';
  
  if (isAdmin) {
    // Obtener todas las requisiciones para admin
    const { data: reqs } = await supabase
      .from('requisitions')
      .select('id, status, created_at, requester_name, requester_email');
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Requisiciones (Admin)</h1>
        <ul className="space-y-2">
          {reqs?.map(r => (
            <li key={r.id} className="border p-4 rounded">
              <p><strong>ID:</strong> {r.id}</p>
              <p><strong>Solicitante:</strong> {r.requester_name} ({r.requester_email})</p>
              <p><strong>Estado:</strong> {r.status}</p>
              <p><strong>Creada:</strong> {new Date(r.created_at).toLocaleString()}</p>
              <Link href={`/dashboard/requisitions/${r.id}/approve`} className="text-blue-600 hover:underline">
                Aprobar y procesar
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // Solicitante: formulario de nueva requisición
  const { data: items } = await supabase
    .from('inventory_items')
    .select('id, code, name, quantity');
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nueva Requisición</h1>
        <p className="text-muted-foreground">Crea una nueva requisición de artículos</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Requisición</CardTitle>
        </CardHeader>
        <CardContent>
          <RequisitionForm items={items || []} />
        </CardContent>
      </Card>
    </div>
  );
}
