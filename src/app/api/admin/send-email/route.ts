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
          fecha,
          multimedia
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

    // Analizar contenido multimedia
    const multimedia: string[] = articulo?.multimedia || []
    const hasCanvaEmbed = multimedia.some((item: string) => item.includes('<iframe') && item.includes('canva.com'))
    const imageCount = multimedia.filter((item: string) => item.match(/\.(jpg|jpeg|png|gif|webp)$/i)).length
    const videoCount = multimedia.filter((item: string) => item.match(/\.(mp4|webm|ogg|avi|mov)$/i)).length

    if (!articulo || !estudiante || !padre) {
      return NextResponse.json({ error: 'Datos incompletos del permiso' }, { status: 400 })
    }

    let subject = ''
    let message = ''

    if (tipo === 'recordatorio') {
      subject = 'Recordatorio: Permiso requerido para publicación de artículo'
    } else {
      subject = 'Permiso requerido para publicación de artículo'
    }

    // Usar template HTML para el email
    message = `<!DOCTYPE html>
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
               ${multimedia.length > 0 ? `
               <div style="margin-top: 15px; padding: 10px; background-color: #f8f9fa; border-radius: 5px;">
                   <p><strong>📎 Contenido multimedia incluido:</strong></p>
                   <ul style="margin: 5px 0; padding-left: 20px;">
                       ${hasCanvaEmbed ? '<li>🎨 <strong>Portafolio interactivo de Canva</strong> (requiere revisión especial)</li>' : ''}
                       ${imageCount > 0 ? `<li>🖼️ ${imageCount} imagen(es)</li>` : ''}
                       ${videoCount > 0 ? `<li>🎥 ${videoCount} video(s)</li>` : ''}
                   </ul>
                   ${hasCanvaEmbed ? '<p style="color: #856404; font-weight: bold; margin-top: 10px;">⚠️ Este artículo incluye contenido interactivo que debe ser revisado completamente.</p>' : ''}
               </div>
               ` : ''}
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
           <p>📧 contacto@colegiosanfrancisco.edu.co</p>
           <p>📞 (601) 7178689</p>
       </div>

       <div class="footer">
           <p>Este es un mensaje automático del sistema de revista escolar.</p>
           <p>Por favor, no responda directamente a este correo.</p>
       </div>
   </div>
</body>
</html>`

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