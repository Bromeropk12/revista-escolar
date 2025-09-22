import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { sendEmail } from '@/lib/email'
import { sendWhatsAppMessage } from '@/lib/whatsapp'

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
          email,
          whatsapp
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
${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/padres/permisos

ID de permiso: ${permiso.id}

Atentamente,
Colegio San Francisco IED`
    } else {
      // Mensaje inicial de solicitud de permiso
      subject = 'Permiso requerido para publicación de artículo'
      message = `Estimado ${padre.nombre},

Se requiere su permiso para publicar el artículo "${articulo.titulo}" de su hijo(a) ${estudiante.nombre}.

Por favor, acceda al siguiente enlace para dar su aprobación:
${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/padres/permisos

ID de permiso: ${permiso.id}

Atentamente,
Colegio San Francisco IED`
    }

    const resultados = {
      email_enviado: false,
      whatsapp_enviado: false
    }

    // Enviar email
    if (padre.email) {
      try {
        resultados.email_enviado = await sendEmail(padre.email, subject, message)
      } catch (emailError) {
        console.error('Error sending email:', emailError)
      }
    }

    // Enviar WhatsApp
    if (padre.whatsapp) {
      try {
        const mensajeWhatsApp = tipo === 'recordatorio'
          ? `Recordatorio: Se requiere su permiso para publicar el artículo "${articulo.titulo}" de ${estudiante.nombre}. Acceda: ${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/padres/permisos (ID: ${permiso.id})`
          : `Permiso requerido para publicar el artículo "${articulo.titulo}" de ${estudiante.nombre}. Acceda: ${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/padres/permisos (ID: ${permiso.id})`

        resultados.whatsapp_enviado = await sendWhatsAppMessage(padre.whatsapp, mensajeWhatsApp)
      } catch (whatsappError) {
        console.error('Error sending WhatsApp:', whatsappError)
      }
    }

    return NextResponse.json({
      message: 'Mensaje enviado',
      resultados,
      permiso_id: permiso.id
    })

  } catch (error) {
    console.error('Error enviando mensaje:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}