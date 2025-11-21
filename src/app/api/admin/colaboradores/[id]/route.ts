import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    const { id } = await params

    // Verificar que el colaborador existe y es admin
    const { data: colaborador, error: colaboradorError } = await supabaseAdmin
      .from('usuarios')
      .select('id, nombre, email, foto_perfil, telefono, fecha_nacimiento, bio, ultimo_acceso, created_at, updated_at')
      .eq('id', id)
      .eq('role', 'admin')
      .single()

    if (colaboradorError || !colaborador) {
      return NextResponse.json(
        { error: 'Colaborador no encontrado' },
        { status: 404 }
      )
    }

    // Obtener los últimos 5 procesos (admin_action logs) - opcional si no existe tabla
    let logs: any[] = []
    try {
      const { data: logsData, error: logsError } = await supabaseAdmin
        .from('security_logs')
        .select('event_type, metadata, created_at')
        .eq('user_id', id)
        .eq('event_type', 'admin_action')
        .order('created_at', { ascending: false })
        .limit(5)

      if (logsError) {
        // Si la tabla no existe, continuar sin logs
        if (logsError.code !== '42P01') { // No es error de tabla inexistente
          console.error('Error fetching logs:', logsError)
        }
      } else {
        logs = logsData || []
      }
    } catch (error) {
      // Silently continue if security_logs table doesn't exist
      console.warn('Security logs not available:', error)
    }

    return NextResponse.json({
      success: true,
      colaborador,
      ultimos_procesos: logs || []
    })

  } catch (error) {
    console.error('Colaborador profile fetch error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}