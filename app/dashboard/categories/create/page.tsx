'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function CreateCategoryPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSave = async () => {
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description }),
    });
    if (res.ok) router.push('/dashboard/categories');
    else alert('Error al crear categoría');
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Crear Categoría</h1>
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
      <Button onClick={handleSave}>Guardar</Button>
    </div>
  );
}
