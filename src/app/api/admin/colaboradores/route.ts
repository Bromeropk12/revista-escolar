import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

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
      .select('id, nombre, email, foto_perfil, telefono, fecha_nacimiento, bio, ultimo_acceso, created_at')
      .eq('role', 'admin')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching colaboradores:', error)
      return NextResponse.json(
        { error: 'Error al obtener colaboradores' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      colaboradores: data
    })

  } catch (error) {
    console.error('Colaboradores fetch error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}