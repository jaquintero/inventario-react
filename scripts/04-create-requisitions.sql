-- Create enum for requisition status
CREATE TYPE requisition_status AS ENUM ('pending', 'approved', 'ordered');

-- Create requisitions table
CREATE TABLE requisitions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  requester_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  status requisition_status DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create requisition_items table
CREATE TABLE requisition_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  requisition_id UUID REFERENCES requisitions(id) ON DELETE CASCADE,
  item_id UUID REFERENCES inventory_items(id),
  item_code TEXT,
  item_name TEXT,
  quantity INTEGER NOT NULL,
  out_of_stock BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
