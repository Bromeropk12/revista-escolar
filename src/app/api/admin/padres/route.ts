import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

// GET - Obtener estudiantes y padres
export async function GET() {
  try {
    const [estudiantesRes, padresRes, permisosRes, recordatoriosRes] = await Promise.all([
      supabaseAdmin.from('estudiantes').select('*'),
      supabaseAdmin.from('padres').select('id, nombre, email, created_at, updated_at'),
      supabaseAdmin.from('permisos_padres').select('*'),
      supabaseAdmin.from('recordatorios_enviados').select('*').order('fecha_envio', { ascending: false })
    ])

    // Manejar errores individuales
    const errors = []
    if (estudiantesRes.error) errors.push({ table: 'estudiantes', error: estudiantesRes.error })
    if (padresRes.error) errors.push({ table: 'padres', error: padresRes.error })
    if (permisosRes.error) errors.push({ table: 'permisos_padres', error: permisosRes.error })
    // Recordatorios es opcional, no agregamos error si falla

    if (errors.length > 0) {
      console.error('Errores en consultas:', errors)
      return NextResponse.json({
        error: 'Error al obtener datos',
        details: errors
      }, { status: 500 })
    }

    // Procesar permisos con información de último recordatorio
    const permisosConRecordatorios = (permisosRes.data || []).map(permiso => {
      const recordatorios = (recordatoriosRes.data || []).filter(r => r.permiso_id === permiso.id)
      const ultimoRecordatorio = recordatorios.length > 0 ? recordatorios[0] : null

      return {
        ...permiso,
        ultimo_recordatorio: ultimoRecordatorio ? {
          fecha_envio: ultimoRecordatorio.fecha_envio,
          tipo: ultimoRecordatorio.tipo,
          exito: ultimoRecordatorio.exito
        } : null
      }
    })

    return NextResponse.json({
      estudiantes: estudiantesRes.data || [],
      padres: padresRes.data || [],
      permisos: permisosConRecordatorios
    })
  } catch (error: any) {
    console.error('Error interno:', error.message)
    return NextResponse.json({
      error: 'Error interno del servidor',
      details: error.message
    }, { status: 500 })
  }
}

// POST - Crear estudiante y padre
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      estudianteNombre,
      estudianteGrado,
      padreNombre,
      padreEmail
    } = body

    // Validaciones
    if (!estudianteNombre?.trim() || !estudianteGrado?.trim() || !padreNombre?.trim() ||
        !padreEmail?.trim()) {
      return NextResponse.json({ error: 'Todos los campos son obligatorios' }, { status: 400 })
    }

    // Validar email
    if (!padreEmail.includes('@')) {
      return NextResponse.json({ error: 'Email inválido' }, { status: 400 })
    }

    console.log('=== CREATING PADRE ===')
    console.log('Email:', padreEmail.toLowerCase())

    // Verificar si el padre ya existe por email
    let { data: existingPadre, error: padreCheckError } = await supabaseAdmin
      .from('padres')
      .select('*')
      .eq('email', padreEmail.toLowerCase())
      .single()

    console.log('Existing padre check:', { existingPadre, error: padreCheckError })

    let padreData;

    if (existingPadre) {
      // El padre ya existe, usar el registro existente
      console.log('Using existing padre:', existingPadre.id)
      padreData = existingPadre;
    } else {
      // Crear nuevo padre
      console.log('Creating new padre with data:', {
        nombre: padreNombre.trim(),
        email: padreEmail.trim().toLowerCase()
      })

      const { data: newPadreData, error: padreError } = await supabaseAdmin
        .from('padres')
        .insert([{
          nombre: padreNombre.trim(),
          email: padreEmail.trim().toLowerCase()
        }])
        .select()
        .single()

      console.log('Padre creation result:', { data: newPadreData, error: padreError })

      if (padreError) {
        console.error('Error creating padre:', padreError)
        return NextResponse.json({ error: 'Error al crear el padre: ' + padreError.message }, { status: 500 })
      }

      padreData = newPadreData;
    }

    // Parsear grado y curso del estudianteGrado (formato esperado: "10-02" o similar)
    const gradoCursoMatch = estudianteGrado.trim().match(/^(\d+)[°\s]*-?\s*(\d+)$/);
    if (!gradoCursoMatch) {
      return NextResponse.json({ error: 'Formato de grado y curso inválido. Use el formato: grado-curso (ej: 10-02)' }, { status: 400 })
    }

    const grado = parseInt(gradoCursoMatch[1]);
    const curso = parseInt(gradoCursoMatch[2]);

    if (grado < 1 || grado > 11 || curso < 1 || curso > 99) {
      return NextResponse.json({ error: 'Grado debe estar entre 1-11 y curso debe ser válido' }, { status: 400 })
    }

    // Crear estudiante
    const { data: estudianteData, error: estudianteError } = await supabaseAdmin
      .from('estudiantes')
      .insert([{
        nombre: estudianteNombre.trim(),
        grado: grado,
        curso: curso,
        padre_id: padreData.id
      }])
      .select()
      .single()

    if (estudianteError) {
      console.error('Error creating estudiante:', estudianteError)
      // Si falla, intentar eliminar el padre creado
      await supabaseAdmin.from('padres').delete().eq('id', padreData.id)
      return NextResponse.json({ error: 'Error al crear el estudiante' }, { status: 500 })
    }

    return NextResponse.json({
      estudiante: estudianteData,
      padre: padreData
    })
  } catch (error) {
   console.error('Unexpected error:', error)
   return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
 }
}

// PUT - Editar estudiante
export async function PUT(request: NextRequest) {
 try {
   const body = await request.json()
   const {
     estudianteId,
     estudianteNombre,
     estudianteGrado,
     estudianteCurso,
     padreNombre,
     padreEmail
   } = body

   // Validaciones
   if (!estudianteId?.trim()) {
     return NextResponse.json({ error: 'ID del estudiante es obligatorio' }, { status: 400 })
   }

   if (!estudianteNombre?.trim() || !estudianteGrado?.trim() || !estudianteCurso?.trim()) {
     return NextResponse.json({ error: 'Nombre, grado y curso del estudiante son obligatorios' }, { status: 400 })
   }

   if (!padreNombre?.trim() || !padreEmail?.trim()) {
     return NextResponse.json({ error: 'Nombre y email del padre son obligatorios' }, { status: 400 })
   }

   if (!padreEmail.includes('@')) {
     return NextResponse.json({ error: 'Email inválido' }, { status: 400 })
   }

   // Verificar que el estudiante existe
   const { data: estudianteExistente, error: estudianteCheckError } = await supabaseAdmin
     .from('estudiantes')
     .select('id, padre_id')
     .eq('id', estudianteId)
     .single()

   if (estudianteCheckError || !estudianteExistente) {
     return NextResponse.json({ error: 'Estudiante no encontrado' }, { status: 404 })
   }

   // Parsear grado y curso
   const gradoCursoMatch = estudianteGrado.trim().match(/^(\d+)[°\s]*-?\s*(\d+)$/)
   if (!gradoCursoMatch) {
     return NextResponse.json({ error: 'Formato de grado y curso inválido. Use el formato: grado-curso (ej: 10-02)' }, { status: 400 })
   }

   const grado = parseInt(gradoCursoMatch[1])
   const curso = parseInt(gradoCursoMatch[2])

   if (grado < 1 || grado > 11 || curso < 1 || curso > 99) {
     return NextResponse.json({ error: 'Grado debe estar entre 1-11 y curso debe ser válido' }, { status: 400 })
   }

   // Verificar si el email del padre cambió
   const { data: padreActual, error: padreCheckError } = await supabaseAdmin
     .from('padres')
     .select('id, email')
     .eq('id', estudianteExistente.padre_id)
     .single()

   let padreId = estudianteExistente.padre_id

   if (padreCheckError) {
     return NextResponse.json({ error: 'Error al verificar padre actual' }, { status: 500 })
   }

   // Si el email cambió, verificar si ya existe otro padre con ese email
   if (padreActual.email.toLowerCase() !== padreEmail.toLowerCase()) {
     const { data: existingPadre, error: emailCheckError } = await supabaseAdmin
       .from('padres')
       .select('id')
       .eq('email', padreEmail.toLowerCase())
       .neq('id', padreActual.id)
       .single()

     if (emailCheckError && emailCheckError.code !== 'PGRST116') { // PGRST116 = no rows returned
       return NextResponse.json({ error: 'Error al verificar email del padre' }, { status: 500 })
     }

     if (existingPadre) {
       return NextResponse.json({
         error: 'Ya existe otro padre con este email. No se puede cambiar el email a uno que ya está registrado.'
       }, { status: 400 })
     }

     // Actualizar el padre existente
     const { error: updatePadreError } = await supabaseAdmin
       .from('padres')
       .update({
         nombre: padreNombre.trim(),
         email: padreEmail.trim().toLowerCase(),
         updated_at: new Date().toISOString()
       })
       .eq('id', padreActual.id)

     if (updatePadreError) {
       return NextResponse.json({ error: 'Error al actualizar padre: ' + updatePadreError.message }, { status: 500 })
     }
   } else {
     // Solo actualizar nombre si el email no cambió
     const { error: updatePadreError } = await supabaseAdmin
       .from('padres')
       .update({
         nombre: padreNombre.trim(),
         updated_at: new Date().toISOString()
       })
       .eq('id', padreActual.id)

     if (updatePadreError) {
       return NextResponse.json({ error: 'Error al actualizar padre: ' + updatePadreError.message }, { status: 500 })
     }
   }

   // Actualizar estudiante
   const { data: estudianteActualizado, error: estudianteError } = await supabaseAdmin
     .from('estudiantes')
     .update({
       nombre: estudianteNombre.trim(),
       grado: grado,
       curso: curso,
       updated_at: new Date().toISOString()
     })
     .eq('id', estudianteId)
     .select(`
       id,
       nombre,
       grado,
       curso,
       padre_id,
       padres (
         id,
         nombre,
         email
       )
     `)
     .single()

   if (estudianteError) {
     return NextResponse.json({ error: 'Error al actualizar estudiante: ' + estudianteError.message }, { status: 500 })
   }

   return NextResponse.json({
     estudiante: estudianteActualizado,
     padre: estudianteActualizado.padres
   })
 } catch (error) {
   console.error('Unexpected error in PUT:', error)
   return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
 }
}