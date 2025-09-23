import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { sendEmail } from '@/lib/email'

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
      margin: 0;
      padding: 0;
      background-color: #f4f6f9;
    }
    .container {
      max-width: 650px;
      margin: 30px auto;
      background-color: #fff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 6px 20px rgba(0,0,0,0.12);
    }
    .header {
      background: linear-gradient(135deg, #2c5aa0, #1e3f73);
      color: white;
      text-align: center;
      padding: 30px 20px;
    }
    .header img {
      width: 70px;
      height: auto;
      border-radius: 50%;
      margin-bottom: 15px;
      background: white;
      padding: 5px;
    }
    .header h1 {
      margin: 0;
      font-size: 22px;
    }
    .header p {
      margin: 5px 0 0;
      font-size: 14px;
      opacity: 0.9;
    }
    .content {
      padding: 30px;
    }
    h2 {
      color: #2c5aa0;
      margin-top: 0;
    }
    .student-info, .article-info {
      padding: 20px;
      border-radius: 10px;
      margin: 20px 0;
    }
    .student-info {
      background-color: #f8f9fa;
      border-left: 5px solid #2c5aa0;
    }
    .article-info {
      background-color: #e3f2fd;
      border-left: 5px solid #1e88e5;
    }
    .important-note {
      background-color: #fff3cd;
      color: #856404;
      padding: 15px;
      border-radius: 8px;
      margin: 20px 0;
      border: 1px solid #ffeeba;
      font-weight: 500;
    }
    .button-container {
      text-align: center;
      margin: 30px 0;
    }
    .button {
      display: inline-block;
      background-color: #2c5aa0;
      color: white !important;
      padding: 15px 35px;
      text-decoration: none;
      border-radius: 50px;
      font-weight: bold;
      font-size: 15px;
      transition: background-color 0.3s ease;
    }
    .button:hover {
      background-color: #1e3f73;
    }
    .permission-id {
      background-color: #f1f1f1;
      padding: 12px;
      border-radius: 6px;
      font-family: monospace;
      margin: 20px 0;
      text-align: center;
    }
    ul {
      padding-left: 20px;
    }
    .footer {
      background-color: #f9f9f9;
      padding: 20px;
      text-align: center;
      font-size: 12px;
      color: #777;
      border-top: 1px solid #eee;
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header con logo -->
    <div class="header">
      <img src="https://revista-escolar.vercel.app/_next/image?url=%2Flogo.jpeg&w=64&q=75" alt="Logo Colegio San Francisco IED">
      <h1>Colegio San Francisco IED</h1>
      <p>📖 Sistema de Revista Escolar</p>
    </div>

    <!-- Contenido -->
    <div class="content">
      <h2>Estimado(a) ${padre.nombre},</h2>

      <p>Nos complace informarle que su hijo(a) ha sido <strong>seleccionado(a) para aparecer en nuestra revista escolar</strong>.  
      Para garantizar la privacidad y el consentimiento familiar, necesitamos su autorización antes de publicar el artículo.</p>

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
        ⚠️ <strong>Acción requerida:</strong> Por favor revise el contenido y otorgue o rechace el permiso de publicación desde el siguiente enlace:
      </div>

      <div class="button-container">
        <a href="${process.env.NEXT_PUBLIC_BASE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')}/padres/permisos/${articulo.id}?padre_id=${padre.id}" class="button">
          🔓 Revisar y Autorizar Publicación
        </a>
      </div>

      <div class="permission-id">
        <strong>ID de permiso:</strong> ${permiso.id}
      </div>

      <p>Al acceder al sistema podrá:</p>
      <ul>
        <li>Leer el artículo completo</li>
        <li>Dar su consentimiento informado</li>
        <li>Rechazar la publicación si lo considera necesario</li>
      </ul>

      <p>Su autorización es fundamental para mantener los estándares éticos y la transparencia en nuestra institución.</p>

      <p>📧 <strong>Correo de contacto:</strong> colsanfied@gmail.com <br>
         📞 <strong>Teléfono:</strong> (1) 123-4567</p>

      <p>Atentamente,<br><strong>Dirección del Colegio San Francisco IED</strong></p>
    </div>

    <!-- Footer -->
    <div class="footer">
      <p>Este es un mensaje automático del sistema de revista escolar.</p>
      <p>Por favor, no responda directamente a este correo.</p>
    </div>
  </div>
</body>
</html>
`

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

      resultados.push({
        permiso_id: permiso.id,
        padre: padre.nombre,
        estudiante: estudiante.nombre,
        email_enviado: emailEnviado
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