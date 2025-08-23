-- Agregar campos de nombre y correo del solicitante en requisitions
ALTER TABLE requisitions
  ADD COLUMN requester_email TEXT,
  ADD COLUMN requester_name TEXT;

-- Actualizar valores existentes (opcional):
-- UPDATE requisitions r
-- SET requester_email = p.email, requester_name = p.full_name
-- FROM profiles p
-- WHERE r.requester_id = p.id;
