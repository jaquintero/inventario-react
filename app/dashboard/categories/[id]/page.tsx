'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function EditCategoryPage() {
  const router = useRouter();
  // Obtener parámetro id como string
  const { id } = useParams() as { id: string };
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    async function fetchCategory() {
      const res = await fetch(`/api/categories/${id}`);
      if (res.ok) {
        const data = await res.json();
        setName(data.name);
        setDescription(data.description || '');
      }
    }
    fetchCategory();
  }, [id]);

  const handleSave = async () => {
    const res = await fetch(`/api/categories/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description }),
    });
    if (res.ok) router.push('/dashboard/categories');
    else alert('Error al actualizar categoría');
  };

  const handleDelete = async () => {
    if (!confirm('¿Eliminar categoría?')) return;
    const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    if (res.ok) router.push('/dashboard/categories');
    else alert('Error al eliminar categoría');
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Editar Categoría</h1>
      <div className="space-y-2">
        <div>
          <label>Nombre</label>
          <Input value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div>
          <label>Descripción</label>
          <Input value={description} onChange={e => setDescription(e.target.value)} />
        </div>
      </div>
      <div className="space-x-2">
        <Button onClick={handleSave}>Guardar</Button>
        <Button variant="destructive" onClick={handleDelete}>Eliminar</Button>
      </div>
    </div>
  );
}
