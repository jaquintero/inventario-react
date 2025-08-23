import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AddItemForm } from "@/components/inventory/add-item-form"

export default async function AddInventoryItemPage() {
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
    redirect("/dashboard/inventory")
  }

  // Get form options
  const [{ data: categories }, { data: suppliers }, { data: locations }] = await Promise.all([
    supabase.from("categories").select("id, name").order("name"),
    supabase.from("suppliers").select("id, name").order("name"),
    supabase.from("locations").select("id, name").order("name"),
  ])

  return (
    <div className="space-y-2">      

      <AddItemForm categories={categories || []} suppliers={suppliers || []} locations={locations || []} />
    </div>
  )
}
