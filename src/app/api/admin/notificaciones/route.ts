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
        fecha_solicitud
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

    // Obtener información del artículo
    const { data: articulo, error: articuloError } = await supabaseAdmin
      .from('articulos')
      .select('id, titulo, contenido, autor, fecha')
      .eq('id', articulo_id)
      .single()

    if (articuloError || !articulo) {
      console.error('Error fetching articulo:', articuloError)
      return NextResponse.json({ error: 'Error al obtener artículo' }, { status: 500 })
    }

    console.log('📄 Artículo encontrado:', articulo.titulo)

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
      console.log('🔍 Procesando permiso:', permiso.id)

      // Obtener datos del estudiante
      const { data: estudiante, error: estudianteError } = await supabaseAdmin
        .from('estudiantes')
        .select('id, nombre, grado, curso')
        .eq('id', permiso.estudiante_id)
        .single()

      if (estudianteError || !estudiante) {
        console.error('❌ Error obteniendo estudiante:', estudianteError)
        continue
      }

      // Obtener datos del padre
      const { data: padre, error: padreError } = await supabaseAdmin
        .from('padres')
        .select('id, nombre, email, whatsapp')
        .eq('id', permiso.padre_id)
        .single()

      if (padreError || !padre) {
        console.error('❌ Error obteniendo padre:', padreError)
        continue
      }

      console.log('✅ Datos válidos para notificación:', {
        padre: padre.nombre,
        email: padre.email,
        whatsapp: padre.whatsapp,
        estudiante: estudiante.nombre
      })

      // Crear mensaje HTML profesional para email
      const mensajeHTML = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Permiso de Publicación - Colegio San Francisco IED</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            background-color: #f4f4f4;
        }
        .container {
            background-color: white;
            margin: 20px;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            border-bottom: 3px solid #2c5aa0;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .logo {
            font-size: 24px;
            font-weight: bold;
            color: #2c5aa0;
            margin-bottom: 10px;
        }
        .subtitle {
            color: #666;
            font-size: 14px;
        }
        .content {
            margin: 20px 0;
        }
        .student-info {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            border-left: 4px solid #2c5aa0;
        }
        .article-info {
            background-color: #e3f2fd;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .button {
            display: inline-block;
            background-color: #2c5aa0;
            color: white;
            padding: 15px 30px;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            text-align: center;
            margin: 20px 0;
        }
        .button:hover {
            background-color: #1e3f73;
        }
        .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            text-align: center;
            color: #666;
            font-size: 12px;
        }
        .permission-id {
            background-color: #fff3cd;
            padding: 10px;
            border-radius: 4px;
            font-family: monospace;
            margin: 10px 0;
        }
        .important-note {
            background-color: #f8d7da;
            color: #721c24;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
            border: 1px solid #f5c6cb;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🏫 Colegio San Francisco IED</div>
            <div class="subtitle">Sistema de Revista Escolar</div>
        </div>

        <div class="content">
            <h2>Estimado(a) ${padre.nombre}</h2>

            <p>Nos complace informarle que su hijo(a) ha sido destacado(a) en nuestra revista escolar. Para mantener la privacidad y el consentimiento familiar, necesitamos su autorización para publicar el artículo correspondiente.</p>

            <div class="student-info">
                <h3>📚 Información del Estudiante</h3>
                <p><strong>Nombre:</strong> ${estudiante.nombre}</p>
                <p><strong>Grado:</strong> ${estudiante.grado}°</p>
                <p><strong>Curso:</strong> ${estudiante.curso}</p>
            </div>

            <div class="article-info">
                <h3>📝 Detalles del Artículo</h3>
                <p><strong>Título:</strong> ${articulo.titulo}</p>
                <p><strong>Autor:</strong> ${articulo.autor}</p>
                <p><strong>Fecha de publicación:</strong> ${new Date(articulo.fecha).toLocaleDateString('es-ES', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                })}</p>
            </div>

            <div class="important-note">
                <strong>⚠️ Acción requerida:</strong> Para revisar el contenido completo del artículo y otorgar su permiso de publicación, por favor haga clic en el botón siguiente:
            </div>

            <div style="text-align: center;">
                <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/padres/permisos" class="button">
                    🔓 Revisar y Autorizar Publicación
                </a>
            </div>

            <div class="permission-id">
                <strong>ID de permiso:</strong> ${permiso.id}
            </div>

            <p>Una vez que acceda al sistema, podrá:</p>
            <ul>
                <li>Leer el artículo completo</li>
                <li>Dar su consentimiento informado</li>
                <li>Rechazar la publicación si lo considera necesario</li>
            </ul>

            <p>Esta autorización es fundamental para mantener los estándares éticos de nuestra institución educativa.</p>

            <p>Si tiene alguna pregunta o necesita asistencia, no dude en contactarnos.</p>

            <p>Atentamente,</p>
            <p><strong>Dirección del Colegio San Francisco IED</strong></p>
            <p>📧 colsanfied@gmail.com</p>
            <p>📞 (1) 123-4567</p>
        </div>

        <div class="footer">
            <p>Este es un mensaje automático del sistema de revista escolar.</p>
            <p>Por favor, no responda directamente a este correo.</p>
        </div>
    </div>
</body>
</html>`

      // Enviar email
      let emailEnviado = false
      if (padre.email) {
        try {
          console.log('📧 Enviando email a:', padre.email)
          emailEnviado = await sendEmail(padre.email, `Permiso requerido: ${articulo.titulo}`, mensajeHTML)
          console.log('📧 Email enviado:', emailEnviado ? '✅' : '❌')
        } catch (error) {
          console.error('❌ Error enviando email:', error)
          emailEnviado = false
        }
      } else {
        console.log('📧 No hay email configurado para:', padre.nombre)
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