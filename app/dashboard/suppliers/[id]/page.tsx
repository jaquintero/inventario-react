'use client';
import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function EditSupplierPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    // Cargar datos del proveedor completo
    async function fetchSupplier() {
      const res = await fetch(`/api/suppliers/${id}`);
      if (res.ok) {
        const data = await res.json();
        setName(data.name);
        setContactPerson(data.contact_person || '');
        setContactEmail(data.email || '');
        setPhone(data.phone || '');
        setAddress(data.address || '');
      }
    }
    fetchSupplier();
  }, [id]);

  const handleSave = async () => {
    const res = await fetch(`/api/suppliers/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        contact_person: contactPerson,
        email: contactEmail,
        phone,
        address,
      }),
    });
    if (res.ok) router.push('/dashboard/suppliers');
    else alert('Error al actualizar proveedor');
  };

  const handleDelete = async () => {
    if (!confirm('¿Eliminar proveedor?')) return;
    const res = await fetch(`/api/suppliers/${id}`, { method: 'DELETE' });
    if (res.ok) router.push('/dashboard/suppliers');
    else alert('Error al eliminar proveedor');
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Editar Proveedor</h1>
      <div className="space-y-2">
        <div>
          <label>Nombre</label>
          <Input value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div>
          <label>Persona de Contacto</label>
          <Input value={contactPerson} onChange={e => setContactPerson(e.target.value)} />
        </div>
        <div>
          <label>Email de Contacto</label>
          <Input value={contactEmail} onChange={e => setContactEmail(e.target.value)} />
        </div>
        <div>
          <label>Teléfono</label>
          <Input value={phone} onChange={e => setPhone(e.target.value)} />
        </div>
        <div>
          <label>Dirección</label>
          <Input value={address} onChange={e => setAddress(e.target.value)} />
        </div>
      </div>
      <div className="space-x-2">
        <Button onClick={handleSave}>Guardar</Button>
        <Button variant="destructive" onClick={handleDelete}>Eliminar</Button>
      </div>
    </div>
  );
}
