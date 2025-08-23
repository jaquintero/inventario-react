"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function EditLocationPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    async function fetchLocation() {
      const res = await fetch(`/api/locations/${id}`);
      if (res.ok) {
        const data = await res.json();
        setName(data.name);
        setDescription(data.description || '');
      }
    }
    fetchLocation();
  }, [id]);

  const handleSave = async () => {
    const res = await fetch(`/api/locations/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description }),
    });
    if (res.ok) router.push('/dashboard/locations');
    else alert('Error al actualizar locación');
  };

  const handleDelete = async () => {
    if (!confirm('¿Eliminar locación?')) return;
    const res = await fetch(`/api/locations/${id}`, { method: 'DELETE' });
    if (res.ok) router.push('/dashboard/locations');
    else alert('Error al eliminar locación');
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Editar Locación</h1>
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
