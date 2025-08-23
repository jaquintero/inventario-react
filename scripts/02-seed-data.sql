-- Insert default categories
INSERT INTO categories (name, description) VALUES
('Herramientas Manuales', 'Martillos, destornilladores, llaves, etc.'),
('Herramientas Eléctricas', 'Taladros, sierras eléctricas, lijadoras, etc.'),
('Equipos de Medición', 'Multímetros, calibradores, niveles, etc.'),
('Equipos de Seguridad', 'Cascos, guantes, gafas de seguridad, etc.'),
('Equipos de Cómputo', 'Laptops, tablets, monitores, etc.'),
('Mobiliario', 'Escritorios, sillas, archivadores, etc.'),
('Vehículos', 'Automóviles, motocicletas, bicicletas, etc.');

-- Insert default locations
INSERT INTO locations (name, description) VALUES
('Almacén Principal', 'Bodega central de herramientas y equipos'),
('Oficina Administrativa', 'Área de oficinas y administración'),
('Taller de Mantenimiento', 'Área de reparación y mantenimiento'),
('Área de Producción', 'Zona de manufactura y producción'),
('Laboratorio', 'Área de pruebas y análisis'),
('Estacionamiento', 'Área de vehículos');

-- Insert default suppliers
INSERT INTO suppliers (name, contact_person, email, phone, address) VALUES
('Ferretería Industrial SA', 'Juan Pérez', 'ventas@ferreteria.com', '+1234567890', 'Av. Industrial 123'),
('Equipos y Herramientas Ltda', 'María García', 'info@equipos.com', '+1234567891', 'Calle Principal 456'),
('Tecnología Empresarial', 'Carlos López', 'contacto@tecno.com', '+1234567892', 'Centro Comercial Tech Plaza');

-- Create admin user (this would typically be done through the auth system)
-- Note: This is just for reference, actual user creation happens through Supabase Auth
