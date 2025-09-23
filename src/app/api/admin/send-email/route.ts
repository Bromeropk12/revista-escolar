import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { sendEmail } from '@/lib/email'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(request: NextRequest) {
  try {
    const { permisoId, tipo } = await request.json()

    if (!permisoId) {
      return NextResponse.json({ error: 'ID del permiso requerido' }, { status: 400 })
    }

    // Obtener información del permiso
    const { data: permiso, error: permisoError } = await supabaseAdmin
      .from('permisos_padres')
      .select(`
        id,
        articulo_id,
        estudiante_id,
        padre_id,
        estado,
        articulos (
          id,
          titulo,
          autor,
          fecha
        ),
        estudiantes (
          id,
          nombre
        ),
        padres (
          id,
          nombre,
          email
        )
      `)
      .eq('id', permisoId)
      .single()

    if (permisoError || !permiso) {
      console.error('Error fetching permiso:', permisoError)
      return NextResponse.json({ error: 'Permiso no encontrado' }, { status: 404 })
    }

    const articulo = Array.isArray(permiso.articulos) ? permiso.articulos[0] : permiso.articulos
    const estudiante = Array.isArray(permiso.estudiantes) ? permiso.estudiantes[0] : permiso.estudiantes
    const padre = Array.isArray(permiso.padres) ? permiso.padres[0] : permiso.padres

    if (!articulo || !estudiante || !padre) {
      return NextResponse.json({ error: 'Datos incompletos del permiso' }, { status: 400 })
    }

    let subject = ''
    let message = ''

    if (tipo === 'recordatorio') {
      subject = 'Recordatorio: Permiso requerido para publicación de artículo'
      message = `Estimado ${padre.nombre},

Le recordamos que se requiere su permiso para publicar el artículo "${articulo.titulo}" de su hijo(a) ${estudiante.nombre}.

Por favor, acceda al siguiente enlace para dar su aprobación:
${process.env.NEXT_PUBLIC_BASE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')}/padres/permisos

ID de permiso: ${permiso.id}

Atentamente,
Colegio San Francisco IED`
    } else {
      // Mensaje inicial de solicitud de permiso
      subject = 'Permiso requerido para publicación de artículo'
      message = `Estimado ${padre.nombre},

Se requiere su permiso para publicar el artículo "${articulo.titulo}" de su hijo(a) ${estudiante.nombre}.

Por favor, acceda al siguiente enlace para dar su aprobación:
${process.env.NEXT_PUBLIC_BASE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')}/padres/permisos

ID de permiso: ${permiso.id}

Atentamente,
Colegio San Francisco IED`
    }

    const resultados = {
      email_enviado: false
    }

    // Enviar email
    let emailExitoso = false
    let errorMensaje = null

    if (padre.email) {
      try {
        emailExitoso = await sendEmail(padre.email, subject, message)
        resultados.email_enviado = emailExitoso
      } catch (emailError) {
        console.error('Error sending email:', emailError)
        resultados.email_enviado = false
        errorMensaje = emailError instanceof Error ? emailError.message : 'Error desconocido'
      }
    }

    // Registrar el envío en la tabla de recordatorios
    try {
      const { error: recordatorioError } = await supabaseAdmin
        .from('recordatorios_enviados')
        .insert([{
          permiso_id: permiso.id,
          tipo: tipo || 'notificacion_inicial',
          exito: emailExitoso,
          error_mensaje: errorMensaje
        }])

      if (recordatorioError) {
        console.error('Error registrando recordatorio:', recordatorioError)
      }
    } catch (recordatorioError) {
      console.error('Error al registrar recordatorio:', recordatorioError)
    }

    return NextResponse.json({
      message: emailExitoso ? 'Mensaje enviado exitosamente' : 'Error al enviar mensaje',
      resultados,
      permiso_id: permiso.id,
      exito: emailExitoso
    })

  } catch (error) {
    console.error('Error enviando mensaje:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}