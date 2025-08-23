import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CategoriesTable } from "@/components/admin/categories-table"
import { AddCategoryForm } from "@/components/admin/add-category-form"

export default async function CategoriesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Check if user is admin
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  if (profile?.role !== "admin") {
    redirect("/dashboard")
  }

  // Get categories with item counts
  const { data: categories } = await supabase
    .from("categories")
    .select(`
      *,
      inventory_items(count)
    `)
    .order("name")

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Categorías</h1>
          <p className="text-muted-foreground">Gestiona las categorías de inventario</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Add Category Form */}
        <Card>
          <CardHeader>
            <CardTitle>Agregar Categoría</CardTitle>
            <CardDescription>Crea una nueva categoría para organizar el inventario</CardDescription>
          </CardHeader>
          <CardContent>
            <AddCategoryForm />
          </CardContent>
        </Card>

        {/* Categories List */}
        <Card>
          <CardHeader>
            <CardTitle>Categorías Existentes</CardTitle>
            <CardDescription>Lista de todas las categorías ({categories?.length || 0})</CardDescription>
          </CardHeader>
          <CardContent>
            <CategoriesTable categories={categories || []} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
