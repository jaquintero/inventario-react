"use server"

import { createActionClient, createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { randomUUID } from "crypto"

export async function signIn(prevState: any, formData: FormData) {
  console.log("🔐 [LOGIN] Iniciando proceso de login")

  if (!formData) {
    console.log("❌ [LOGIN] Error: Datos del formulario faltan")
    return { error: "Los datos del formulario faltan" }
  }

  const email = formData.get("email")
  const password = formData.get("password")
  console.log("📧 [LOGIN] Email:", email)

  if (!email || !password) {
    console.log("❌ [LOGIN] Error: Email y contraseña son requeridos")
    return { error: "Email y contraseña son requeridos" }
  }

  const supabase = await createActionClient()
  console.log("🔗 [LOGIN] Cliente Supabase creado")

  try {
    console.log("🔄 [LOGIN] Intentando autenticación con Supabase...")
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.toString(),
      password: password.toString(),
    })

    if (error) {
      console.log("❌ [LOGIN] Error de autenticación:", error.message)
      return { error: error.message }
    }

    console.log("✅ [LOGIN] Autenticación exitosa")
    console.log("👤 [LOGIN] Usuario:", data.user?.email)
    console.log("🎫 [LOGIN] Sesión:", data.session ? "Creada" : "No creada")

    // Espera breve para asegurar persistencia de sesión
    await new Promise((resolve) => setTimeout(resolve, 1000))

    revalidatePath("/dashboard")
    revalidatePath("/auth/login")
    console.log("🔄 [LOGIN] Cache revalidado para rutas")
    console.log("➡️ [LOGIN] Redirigiendo a /dashboard (server redirect)")
    
    redirect("/dashboard")
  } catch (error: any) {
    console.error("💥 [LOGIN] Error inesperado:", error)
    return { error: "Ocurrió un error inesperado. Por favor intenta de nuevo." }
  }
}

export async function signUp(prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const email = formData.get("email")
  const password = formData.get("password")
  const fullName = formData.get("fullName")
  const department = formData.get("department")

  if (!email || !password || !fullName) {
    return { error: "Email, password and full name are required" }
  }

  const supabase = await createActionClient()

  try {
    const { error } = await supabase.auth.signUp({
      email: email.toString(),
      password: password.toString(),
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ||
          `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/dashboard`,
        data: {
          full_name: fullName.toString(),
          department: department?.toString() || "",
        },
      },
    })

    if (error) {
      return { error: error.message }
    }

    return { success: "Check your email to confirm your account." }
  } catch (error) {
    console.error("Sign up error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

export async function signOut() {
  const supabase = await createActionClient()
  await supabase.auth.signOut()
  redirect("/auth/login")
}

export async function updateProfile(prevState: any, formData: FormData) {
  const supabase = await createActionClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { error: "Not authenticated" }
  }

  const fullName = formData.get("fullName")
  const department = formData.get("department")
  const phone = formData.get("phone")

  try {
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName?.toString(),
        department: department?.toString(),
        phone: phone?.toString(),
      })
      .eq("id", user.id)

    if (error) {
      return { error: error.message }
    }

    revalidatePath("/profile")
    return { success: "Profile updated successfully" }
  } catch (error) {
    console.error("Profile update error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

export async function addInventoryItem(prevState: any, formData: FormData) {
  const supabase = await createActionClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  // Check if user is admin
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  if (profile?.role !== "admin") {
    return { error: "Not authorized" }
  }
  const code = formData.get("code")
  const name = formData.get("name")
  const description = formData.get("description")
  const serial_number = formData.get("serial_number")
  const barcode = formData.get("barcode")
  const category_id = formData.get("category_id")
  const supplier_id = formData.get("supplier_id")
  const location_id = formData.get("location_id")
  const quantity = formData.get("quantity")
  const min_quantity = formData.get("min_quantity")
  const purchase_price = formData.get("purchase_price")
  const current_value = formData.get("current_value")
  const purchase_date = formData.get("purchase_date")
  const notes = formData.get("notes")

  if (!name || !category_id || !location_id || !quantity) {
    return { error: "Name, category, location and quantity are required" }
  }

  try {
    const itemData: any = {
      code: code?.toString() || randomUUID().slice(0, 8),
      name: name.toString(),
      description: description?.toString() || null,
      serial_number: serial_number?.toString() || null,
      barcode: barcode?.toString() || null,
      category_id: category_id.toString(),
      supplier_id: supplier_id?.toString() || null,
      location_id: location_id.toString(),
      quantity: Number.parseInt(quantity.toString()),
      min_quantity: Number.parseInt(min_quantity?.toString() || "0"),
      purchase_price: purchase_price ? Number.parseFloat(purchase_price.toString()) : null,
      current_value: current_value ? Number.parseFloat(current_value.toString()) : null,
      purchase_date: purchase_date?.toString() || null,
      notes: notes?.toString() || null,
      created_by: user.id,
    }

    const { data: item, error } = await supabase.from("inventory_items").insert(itemData).select().single()

    if (error) {
      return { error: error.message }
    }

    // Create initial inventory movement
    await supabase.from("inventory_movements").insert({
      item_id: item.id,
      movement_type: "entrada",
      quantity: Number.parseInt(quantity.toString()),
      previous_quantity: 0,
      new_quantity: Number.parseInt(quantity.toString()),
      notes: "Item agregado al inventario",
      created_by: user.id,
    })

    revalidatePath("/dashboard/inventory")
    redirect(`/dashboard/inventory/${item.id}`)
  } catch (error) {
    console.error("Add item error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

export async function requestLoan(prevState: any, formData: FormData) {
  const supabase = await createActionClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  const item_id = formData.get("item_id")
  const expected_return_date = formData.get("expected_return_date")
  const purpose = formData.get("purpose")
  const notes = formData.get("notes")

  if (!item_id || !expected_return_date || !purpose) {
    return { error: "Item, return date and purpose are required" }
  }

  try {
    // Check if item is available
    const { data: item } = await supabase
      .from("inventory_items")
      .select("id, name, status, quantity")
      .eq("id", item_id.toString())
      .single()

    if (!item || item.status !== "disponible" || item.quantity <= 0) {
      return { error: "Item is not available for loan" }
    }

    // Create loan request
    const { data: loan, error } = await supabase
      .from("loans")
      .insert({
        item_id: item_id.toString(),
        borrower_id: user.id,
        expected_return_date: expected_return_date.toString(),
        purpose: purpose.toString(),
        notes: notes?.toString() || null,
      })
      .select()
      .single()

    if (error) {
      return { error: error.message }
    }

    // Update item status to prestado and reduce quantity
    await supabase
      .from("inventory_items")
      .update({
        status: "prestado",
        quantity: item.quantity - 1,
      })
      .eq("id", item_id.toString())

    // Create inventory movement
    await supabase.from("inventory_movements").insert({
      item_id: item_id.toString(),
      movement_type: "prestamo",
      quantity: -1,
      previous_quantity: item.quantity,
      new_quantity: item.quantity - 1,
      reference_id: loan.id,
      notes: `Préstamo solicitado por ${user.email}`,
      created_by: user.id,
    })

    revalidatePath("/dashboard/loans")
    redirect(`/dashboard/loans/${loan.id}`)
  } catch (error) {
    console.error("Request loan error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

export async function approveLoan(loanId: string) {
  const supabase = await createActionClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  // Check if user is admin
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  if (profile?.role !== "admin") {
    return { error: "Not authorized" }
  }

  try {
    const { error } = await supabase
      .from("loans")
      .update({
        approved_by: user.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", loanId)

    if (error) {
      return { error: error.message }
    }

    revalidatePath("/dashboard/loans")
    return { success: "Loan approved successfully" }
  } catch (error) {
    console.error("Approve loan error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

export async function returnLoan(loanId: string) {
  const supabase = await createActionClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  try {
    // Get loan details
    const { data: loan } = await supabase.from("loans").select("*, inventory_items(quantity)").eq("id", loanId).single()

    if (!loan) {
      return { error: "Loan not found" }
    }

    // Check authorization
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

    if (profile?.role !== "admin" && loan.borrower_id !== user.id) {
      return { error: "Not authorized" }
    }

    // Update loan status
    const { error: loanError } = await supabase
      .from("loans")
      .update({
        status: "devuelto",
        actual_return_date: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", loanId)

    if (loanError) {
      return { error: loanError.message }
    }

    // Update item status and quantity
    const newQuantity = (loan.inventory_items?.quantity || 0) + 1
    await supabase
      .from("inventory_items")
      .update({
        status: "disponible",
        quantity: newQuantity,
      })
      .eq("id", loan.item_id)

    // Create inventory movement
    await supabase.from("inventory_movements").insert({
      item_id: loan.item_id,
      movement_type: "devolucion",
      quantity: 1,
      previous_quantity: loan.inventory_items?.quantity || 0,
      new_quantity: newQuantity,
      reference_id: loanId,
      notes: `Item devuelto del préstamo`,
      created_by: user.id,
    })

    revalidatePath("/dashboard/loans")
    return { success: "Item returned successfully" }
  } catch (error) {
    console.error("Return loan error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

export async function addCategory(prevState: any, formData: FormData) {
  const supabase = await createActionClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  // Check if user is admin
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  if (profile?.role !== "admin") {
    return { error: "Not authorized" }
  }

  const name = formData.get("name")
  const description = formData.get("description")

  if (!name) {
    return { error: "Category name is required" }
  }

  try {
    const { error } = await supabase.from("categories").insert({
      name: name.toString(),
      description: description?.toString() || null,
    })

    if (error) {
      return { error: error.message }
    }

    revalidatePath("/dashboard/categories")
    return { success: "Category added successfully" }
  } catch (error) {
    console.error("Add category error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

export async function deleteCategory(categoryId: string) {
  const supabase = await createActionClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  // Check if user is admin
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  if (profile?.role !== "admin") {
    return { error: "Not authorized" }
  }

  try {
    // Check if category has items
    const { count } = await supabase
      .from("inventory_items")
      .select("*", { count: "exact", head: true })
      .eq("category_id", categoryId)

    if (count && count > 0) {
      return { error: "Cannot delete category with existing items" }
    }

    const { error } = await supabase.from("categories").delete().eq("id", categoryId)

    if (error) {
      return { error: error.message }
    }

    revalidatePath("/dashboard/categories")
    return { success: "Category deleted successfully" }
  } catch (error) {
    console.error("Delete category error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

export async function updateUserRole(userId: string, newRole: "admin" | "solicitante") {
  const supabase = await createActionClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  // Check if user is admin
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  if (profile?.role !== "admin") {
    return { error: "Not authorized" }
  }

  // Don't allow changing own role
  if (userId === user.id) {
    return { error: "Cannot change your own role" }
  }

  try {
    const { error } = await supabase.from("profiles").update({ role: newRole }).eq("id", userId)

    if (error) {
      return { error: error.message }
    }

    revalidatePath("/dashboard/users")
    return { success: "User role updated successfully" }
  } catch (error) {
    console.error("Update user role error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

export async function adminRegisterUser(prevState: any, formData: FormData) {
  const supabase = await createActionClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  // Check if user is admin
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  if (profile?.role !== "admin") {
    return { error: "Not authorized - only administrators can register users" }
  }

  const email = formData.get("email")
  const password = formData.get("password")
  const fullName = formData.get("fullName")
  const department = formData.get("department")
  const role = formData.get("role")

  if (!email || !password || !fullName || !role) {
    return { error: "Email, password, full name and role are required" }
  }

  try {
    // Create user using service role client
    const adminSupabase = await createActionClient()

    // First create the auth user
    const { data: newUser, error: signUpError } = await adminSupabase.auth.signUp({
      email: email.toString(),
      password: password.toString(),
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ||
          `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/dashboard`,
        data: {
          full_name: fullName.toString(),
          department: department?.toString() || "",
          role: role.toString(),
        },
      },
    })

    if (signUpError) {
      return { error: signUpError.message }
    }

    // The profile will be created automatically by the database trigger
    // but we need to update it with the role since triggers can't access user metadata reliably
    if (newUser.user) {
      // Wait a moment for the trigger to create the profile
      await new Promise((resolve) => setTimeout(resolve, 1000))

      await supabase
        .from("profiles")
        .update({
          role: role.toString(),
          full_name: fullName.toString(),
          department: department?.toString() || "",
        })
        .eq("id", newUser.user.id)
    }

    revalidatePath("/dashboard/users")
    return { success: `Usuario ${email} registrado exitosamente. Se ha enviado un email de confirmación.` }
  } catch (error) {
    console.error("Admin register user error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}
