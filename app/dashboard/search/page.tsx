import { createClient } from "@/lib/supabase/server"
import { AdvancedSearch } from "@/components/search/advanced-search"

export default async function SearchPage() {
  const supabase = await createClient()

  // Get filter options
  const [{ data: categories }, { data: locations }] = await Promise.all([
    supabase.from("categories").select("id, name").order("name"),
    supabase.from("locations").select("id, name").order("name"),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Búsqueda Avanzada</h1>
        <p className="text-muted-foreground">Encuentra items específicos usando múltiples criterios de búsqueda</p>
      </div>

      <AdvancedSearch categories={categories || []} locations={locations || []} />
    </div>
  )
}
