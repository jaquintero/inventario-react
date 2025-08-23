import { createClient } from '@supabase/supabase-js'
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  console.log('POST /api/admin/register body:', req.body)

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' })
  }
try {
  // Support both camelCase and snake_case for fullName
  const {
    email,
    password,
    role,
    department,
  } = req.body
  let fullName: string | undefined = req.body.fullName || req.body.full_name

  if (!email || !password || !fullName || !role) {
    return res.status(400).json({ error: 'Email, password, full name and role are required' })
  }

  // Usa la llave de servicio (Service Role Key) para operaciones de administrador
  const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

  
    // Registrar usuario con signUp (flujo de usuario)
    const { data: signUpData, error: signupError } = await supabase.auth.signUp({
      email: email.toString(),
      password: password.toString(),
    })
    
    if (signupError) {
      console.error('Error al registrar usuario:', signupError)
      return res.status(500).json({ error: signupError.message })
    }
    
    const user = signUpData?.user
    if (!user) {
      return res.status(500).json({ error: 'No se pudo obtener el usuario tras el registro' })
    }
    
    // Crear registro de perfil en la tabla 'profiles'
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        email: user.email as string,  // necesario para la columna NOT NULL
        full_name: fullName.toString(),
        department: department?.toString(),
        role: role.toString(),
      })
    if (profileError) {
      console.error('Error al crear perfil:', profileError)
      return res.status(500).json({ error: profileError.message })
    }
    
    return res.status(200).json({ success: 'Usuario registrado exitosamente', user })
  } catch (err: any) {
    console.error('Error inesperado en API admin/register:', err)
    return res.status(500).json({ error: 'Error inesperado en el servidor' })
  }
}
