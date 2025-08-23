"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import React from "react";

interface ClientApproveButtonProps {
  id: string;
}

export function ClientApproveButton({ id }: ClientApproveButtonProps) {
  const router = useRouter();

  const handleApprove = async () => {
    const res = await fetch(`/api/requisitions/${id}/approve`, { method: 'POST' });
    if (res.ok) {
      router.push('/dashboard/requisitions');
    } else {
      alert('Error al aprobar requisición');
    }
  };

  return (
    <Button onClick={handleApprove} className="mt-4">
      Aprobar y procesar
    </Button>
  );
}
