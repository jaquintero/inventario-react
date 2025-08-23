-- Function to get inventory statistics
CREATE OR REPLACE FUNCTION get_inventory_stats()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_items', (SELECT COUNT(*) FROM inventory_items),
    'total_value', (SELECT COALESCE(SUM(current_value), 0) FROM inventory_items WHERE current_value IS NOT NULL),
    'available_items', (SELECT COUNT(*) FROM inventory_items WHERE status = 'disponible'),
    'low_stock_items', (SELECT COUNT(*) FROM inventory_items WHERE quantity <= min_quantity)
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to get loan statistics
CREATE OR REPLACE FUNCTION get_loan_stats()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_loans', (SELECT COUNT(*) FROM loans),
    'active_loans', (SELECT COUNT(*) FROM loans WHERE status = 'activo'),
    'overdue_loans', (SELECT COUNT(*) FROM loans WHERE status = 'activo' AND expected_return_date < CURRENT_DATE),
    'active_borrowers', (SELECT COUNT(DISTINCT borrower_id) FROM loans WHERE status = 'activo')
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to get monthly loans data
CREATE OR REPLACE FUNCTION get_monthly_loans()
RETURNS TABLE(month TEXT, loans BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    TO_CHAR(DATE_TRUNC('month', loan_date), 'Mon YYYY') as month,
    COUNT(*) as loans
  FROM loans 
  WHERE loan_date >= CURRENT_DATE - INTERVAL '12 months'
  GROUP BY DATE_TRUNC('month', loan_date)
  ORDER BY DATE_TRUNC('month', loan_date);
END;
$$ LANGUAGE plpgsql;

-- Function to get top borrowers
CREATE OR REPLACE FUNCTION get_top_borrowers()
RETURNS TABLE(name TEXT, loans BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.full_name as name,
    COUNT(*) as loans
  FROM loans l
  JOIN profiles p ON l.borrower_id = p.id
  GROUP BY p.id, p.full_name
  ORDER BY COUNT(*) DESC
  LIMIT 10;
END;
$$ LANGUAGE plpgsql;

-- Function to get most loaned items
CREATE OR REPLACE FUNCTION get_most_loaned_items()
RETURNS TABLE(name TEXT, loans BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    i.name,
    COUNT(*) as loans
  FROM loans l
  JOIN inventory_items i ON l.item_id = i.id
  GROUP BY i.id, i.name
  ORDER BY COUNT(*) DESC
  LIMIT 10;
END;
$$ LANGUAGE plpgsql;

-- Function to check and update overdue loans
CREATE OR REPLACE FUNCTION update_overdue_loans()
RETURNS INTEGER AS $$
DECLARE
  updated_count INTEGER;
BEGIN
  UPDATE loans 
  SET status = 'vencido'
  WHERE status = 'activo' 
    AND expected_return_date < CURRENT_DATE;
  
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count;
END;
$$ LANGUAGE plpgsql;

-- Create a scheduled job to update overdue loans (this would typically be done with pg_cron or similar)
-- For now, we'll just have the function available to call manually or from the application
