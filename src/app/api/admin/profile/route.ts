import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    console.log('Session in PUT profile:', session)

    if (!session || !session.user || session.user.role !== 'admin') {
      console.log('Unauthorized: session or role issue')
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { nombre, email, telefono, fecha_nacimiento, bio, foto_perfil } = body

    // Validaciones básicas
    if (!nombre || !email) {
      return NextResponse.json(
        { error: 'Nombre y email son requeridos' },
        { status: 400 }
      )
    }

    // Verificar si el email ya existe (excluyendo el usuario actual)
    if (email !== session.user.email) {
      const { data: existingUser } = await supabaseAdmin
        .from('usuarios')
        .select('id')
        .eq('email', email.toLowerCase())
        .neq('id', session.user.id)
        .single()

      if (existingUser) {
        return NextResponse.json(
          { error: 'El email ya está en uso' },
          { status: 400 }
        )
      }
    }

    // Actualizar perfil
    const updateData: any = {
      nombre,
      email: email.toLowerCase(),
      telefono,
      fecha_nacimiento,
      bio,
      updated_at: new Date().toISOString()
    }

    if (foto_perfil !== undefined) {
      updateData.foto_perfil = foto_perfil
    }

    const { data, error } = await supabaseAdmin
      .from('usuarios')
      .update(updateData)
      .eq('id', session.user.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating profile:', error)
      return NextResponse.json(
        { error: 'Error al actualizar perfil' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Perfil actualizado correctamente',
      user: {
        id: data.id,
        nombre: data.nombre,
        email: data.email,
        foto_perfil: data.foto_perfil,
        telefono: data.telefono,
        fecha_nacimiento: data.fecha_nacimiento,
        bio: data.bio
      }
    })

  } catch (error) {
    console.error('Profile update error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    const { data, error } = await supabaseAdmin
      .from('usuarios')
      .select('id, nombre, email, foto_perfil, telefono, fecha_nacimiento, bio, created_at, updated_at, ultimo_acceso')
      .eq('id', session.user.id)
      .single()

    if (error) {
      console.error('Error fetching profile:', error)
      return NextResponse.json(
        { error: 'Error al obtener perfil' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      user: data
    })

  } catch (error) {
    console.error('Profile fetch error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}