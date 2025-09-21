import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { sendEmail } from '@/lib/email'
import { sendWhatsAppMessage } from '@/lib/whatsapp'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

// POST - Enviar notificaciones a padres sobre permisos pendientes
export async function POST(request: NextRequest) {
  try {
    const { articulo_id } = await request.json()

    if (!articulo_id) {
      return NextResponse.json({ error: 'ID del artículo requerido' }, { status: 400 })
    }

    // Obtener información del artículo y permisos pendientes
    const { data: permisos, error: permisosError } = await supabaseAdmin
      .from('permisos_padres')
      .select(`
        id,
        articulo_id,
        estudiante_id,
        padre_id,
        estado,
        fecha_solicitud,
        articulos (
          id,
          titulo,
          contenido,
          autor,
          fecha
        ),
        estudiantes (
          id,
          nombre,
          grado,
          curso
        ),
        padres (
          id,
          nombre,
          email,
          whatsapp
        )
      `)
      .eq('articulo_id', articulo_id)
      .eq('estado', 'pendiente')

    if (permisosError) {
      console.error('Error fetching permisos:', permisosError)
      return NextResponse.json({ error: 'Error al obtener permisos' }, { status: 500 })
    }

    if (!permisos || permisos.length === 0) {
      return NextResponse.json({ message: 'No hay permisos pendientes para notificar' })
    }

    const resultados = []

    // Enviar notificaciones para cada permiso pendiente
    for (const permiso of permisos) {
      const articulo = Array.isArray(permiso.articulos) ? permiso.articulos[0] : permiso.articulos
      const estudiante = Array.isArray(permiso.estudiantes) ? permiso.estudiantes[0] : permiso.estudiantes
      const padre = Array.isArray(permiso.padres) ? permiso.padres[0] : permiso.padres

      if (!articulo || !estudiante || !padre) {
        console.error('Datos incompletos para permiso:', permiso.id)
        continue
      }

      // Crear mensaje para email y WhatsApp
      const mensaje = `Hola ${padre.nombre},

Su hijo(a) ${estudiante.nombre} (${estudiante.grado}°${estudiante.curso}) aparece en el siguiente artículo de la revista escolar:

📝 Título: ${articulo.titulo}
👤 Autor: ${articulo.autor}
📅 Fecha: ${new Date(articulo.fecha).toLocaleDateString('es-ES')}

Para revisar el artículo y dar su permiso de publicación, por favor visite:
${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/padres/permisos

ID de permiso: ${permiso.id}

Atentamente,
Colegio San Francisco IED`

      // Enviar email
      let emailEnviado = false
      if (padre.email) {
        emailEnviado = await sendEmail(
          padre.email,
          `Permiso requerido: ${articulo.titulo}`,
          mensaje
        )
      }

      // Enviar WhatsApp
      let whatsappEnviado = false
      if (padre.whatsapp) {
        // Versión más corta para WhatsApp
        const mensajeWhatsApp = `Hola ${padre.nombre}. Su hijo(a) ${estudiante.nombre} aparece en el artículo "${articulo.titulo}". Para dar permiso de publicación, visite: ${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/padres/permisos (ID: ${permiso.id})`

        whatsappEnviado = await sendWhatsAppMessage(padre.whatsapp, mensajeWhatsApp)
      }

      resultados.push({
        permiso_id: permiso.id,
        padre: padre.nombre,
        estudiante: estudiante.nombre,
        email_enviado: emailEnviado,
        whatsapp_enviado: whatsappEnviado
      })
    }

    return NextResponse.json({
      message: 'Notificaciones enviadas',
      resultados,
      total_enviados: resultados.length
    })

  } catch (error) {
    console.error('Error enviando notificaciones:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}