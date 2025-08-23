'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function CreateSupplierPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const handleSave = async () => {
    const res = await fetch('/api/suppliers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        contact_person: contactPerson,
        email: contactEmail,
        phone,
        address,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      router.push('/dashboard/suppliers');
    } else {
      alert(json.error || 'Error al crear proveedor');
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Crear Proveedor</h1>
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
      <Button onClick={handleSave}>Guardar</Button>
    </div>
  );
}
