import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { Articulo } from '@/types/articulos'
import fs from 'fs'
import path from 'path'

function generateArticleHTML(articulo: Articulo): string {
  const imagenes = articulo.multimedia && Array.isArray(articulo.multimedia)
    ? articulo.multimedia
        .filter((url): url is string => Boolean(url?.trim()))
        .map(url => `
          <figure class="multimedia-item">
            <img src="${url}" alt="Imagen del artículo" loading="lazy" />
          </figure>
        `).join('')
    : ''

  const videos = articulo.multimedia && Array.isArray(articulo.multimedia)
    ? articulo.multimedia
        .filter((url): url is string => Boolean(url?.trim()) && !!url.match(/\.(mp4|webm|ogg)$/i))
        .map(url => `
          <figure class="multimedia-item video-container">
            <video controls preload="metadata">
              <source src="${url}" type="video/mp4">
              <source src="${url}" type="video/webm">
              <source src="${url}" type="video/ogg">
              Tu navegador no soporta el elemento de video.
            </video>
          </figure>
        `).join('')
    : ''

  return `
    <article class="article">
      <header class="article-header">
        <h2 class="article-title">${articulo.titulo}</h2>
        <div class="article-meta">
          <div class="meta-item">
            <span class="meta-label">Por</span>
            <span class="meta-value">${articulo.autor}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Fecha:</span>
            <span class="meta-value">${new Date(articulo.fecha).toLocaleDateString('es-ES', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}</span>
          </div>
        </div>
      </header>

      <div class="article-content">
        <div class="content-text">
          <p>${articulo.contenido.replace(/\n/g, '</p><p>')}</p>
        </div>

        ${imagenes || videos ? `
          <div class="multimedia-section">
            ${imagenes}
            ${videos}
          </div>
        ` : ''}
      </div>
    </article>
  `
}

function generateSectionHeader(seccion: string): string {
  const sectionTitles: Record<string, { title: string; subtitle: string }> = {
    'portafolios': {
      title: 'Portafolios',
      subtitle: 'Trabajos destacados de nuestros estudiantes'
    },
    'experiencias': {
      title: 'Experiencias',
      subtitle: 'Historias y vivencias académicas'
    },
    'reflexiones': {
      title: 'Reflexiones',
      subtitle: 'Pensamientos y aprendizajes profundos'
    },
    'creditos': {
      title: 'Créditos',
      subtitle: 'Reconocimientos y agradecimientos'
    }
  }

  const sectionInfo = sectionTitles[seccion] || { title: seccion, subtitle: '' }

  return `
    <div class="section-break">
      <div class="section-header">
        <h2 class="section-title">${sectionInfo.title}</h2>
        <p class="section-subtitle">${sectionInfo.subtitle}</p>
      </div>
    </div>
  `
}

function getLogoBase64(): string {
  try {
    const logoPath = path.join(process.cwd(), 'public', 'logo.jpeg')
    const logoBuffer = fs.readFileSync(logoPath)
    const base64 = logoBuffer.toString('base64')
    return `data:image/jpeg;base64,${base64}`
  } catch (error) {
    console.error('Error loading logo:', error)
    return ''
  }
}

function generateCoverTeasers(articulos: any[]): string {
  const totalArticulos = articulos.length
  const totalAutores = new Set(articulos.map(a => a.autor)).size

  // Análisis inteligente de contenido
  const articulosPorSeccion = articulos.reduce((acc: any, articulo: any) => {
    if (!acc[articulo.seccion]) acc[articulo.seccion] = []
    acc[articulo.seccion].push(articulo)
    return acc
  }, {})

  // Encontrar artículo más reciente por sección
  const destacadosPorSeccion = Object.entries(articulosPorSeccion).map(([seccion, arts]: any) => {
    const masReciente = arts.sort((a: any, b: any) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())[0]
    return { seccion, articulo: masReciente }
  })

  // Extraer temas principales de los títulos (palabras clave)
  const palabrasClave = articulos
    .flatMap((a: any) => a.titulo.toLowerCase().split(/\s+/))
    .filter((palabra: string) => palabra.length > 4) // Solo palabras significativas
    .reduce((acc: any, palabra: string) => {
      acc[palabra] = (acc[palabra] || 0) + 1
      return acc
    }, {})

  const temasPrincipales = Object.entries(palabrasClave)
    .sort(([,a]: any, [,b]: any) => b - a)
    .slice(0, 3)
    .map(([tema]: any) => tema.charAt(0).toUpperCase() + tema.slice(1))

  // Contar multimedia disponible
  const totalMultimedia = articulos.reduce((acc: number, a: any) => acc + (a.multimedia?.length || 0), 0)

  // Estadísticas por sección
  const statsPorSeccion = Object.entries(articulosPorSeccion).map(([seccion, arts]: any) => ({
    seccion: seccion.charAt(0).toUpperCase() + seccion.slice(1),
    cantidad: arts.length,
    porcentaje: Math.round((arts.length / totalArticulos) * 100)
  }))

  // Grados representados
  const gradosUnicos = new Set<number>()
  articulos.forEach(articulo => {
    if (articulo.articulos_estudiantes) {
      articulo.articulos_estudiantes.forEach((ae: any) => {
        if (ae.estudiantes?.grado) {
          gradosUnicos.add(ae.estudiantes.grado)
        }
      })
    }
  })
  const gradosRepresentados = Array.from(gradosUnicos).sort((a, b) => a - b)

  return `
    <div class="cover-layout">
      <div class="cover-content">
        <!-- Columna 1 -->
        <div class="cover-column">
          <!-- Estadísticas principales -->
          <div class="cover-stats">
            <div class="stat-item">
              <span class="stat-number">${totalArticulos}</span>
              <span class="stat-label">Artículos</span>
            </div>
            <div class="stat-item">
              <span class="stat-number">${totalAutores}</span>
              <span class="stat-label">Autores</span>
            </div>
            <div class="stat-item">
              <span class="stat-number">${totalMultimedia}</span>
              <span class="stat-label">Multimedia</span>
            </div>
          </div>

          <!-- Temas destacados -->
          <div class="cover-themes">
            <h3 class="themes-title">Temas Destacados</h3>
            <div class="themes-list">
              ${temasPrincipales.map((tema: string) => `<span class="theme-tag">${tema}</span>`).join('')}
            </div>
          </div>

          <!-- Estadísticas por sección -->
          <div class="cover-section-stats">
            <h3 class="stats-title">Distribución por Secciones</h3>
            <div class="section-stats-grid">
              ${statsPorSeccion.map((stat: any) => `
                <div class="section-stat-item">
                  <div class="section-name">${stat.seccion}</div>
                  <div class="section-count">${stat.cantidad} artículos</div>
                  <div class="section-percentage">${stat.porcentaje}%</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Columna 2 -->
        <div class="cover-column">
          <!-- Artículos destacados por sección -->
          <div class="cover-highlights">
            <h3 class="highlights-title">Lo Más Reciente</h3>
            <div class="highlights-grid">
              ${destacadosPorSeccion.slice(0, 3).map(({ seccion, articulo }: any) => `
                <div class="highlight-item">
                  <div class="highlight-section">${seccion.charAt(0).toUpperCase() + seccion.slice(1)}</div>
                  <div class="highlight-title">${articulo.titulo.substring(0, 60)}${articulo.titulo.length > 60 ? '...' : ''}</div>
                  <div class="highlight-author">Por ${articulo.autor}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Grados representados -->
          ${gradosRepresentados.length > 0 ? `
            <div class="cover-grades">
              <h3 class="grades-title">Grados Participantes</h3>
              <div class="grades-list">
                ${gradosRepresentados.map((grado: number) => `<span class="grade-badge">${grado}°</span>`).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Información de edición -->
          <div class="edition-info">
            <div class="edition-badge">Edición ${new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</div>
            <div class="edition-subtitle">Revista Académica Digital</div>
          </div>
        </div>
      </div>
    </div>
  `
}

export async function GET() {
  try {
    console.log('=== GENERATE HTML API STARTED ===')

    const { data: articulos, error } = await supabase
      .from('articulos')
      .select(`
        *,
        articulos_estudiantes (
          estudiante_id,
          estudiantes (
            grado,
            curso
          )
        )
      `)
      .eq('permiso_padre', false)
      .order('orden', { ascending: true, nullsFirst: false })
      .order('fecha', { ascending: true })

    if (error) {
      console.error('Error fetching articles:', error)
      return NextResponse.json({
        error: 'Error fetching articles',
        details: error.message
      }, { status: 500 })
    }

    if (!articulos?.length) {
      return NextResponse.json({
        error: 'No articles found'
      }, { status: 404 })
    }

    console.log(`Found ${articulos.length} articles`)

    // Agrupar artículos por sección
    const articulosPorSeccion = articulos.reduce((acc, articulo) => {
      if (!acc[articulo.seccion]) {
        acc[articulo.seccion] = []
      }
      acc[articulo.seccion].push(articulo)
      return acc
    }, {} as Record<string, Articulo[]>)

    // Orden de secciones
    const ordenSecciones = ['portafolios', 'experiencias', 'reflexiones', 'creditos']

    // Calcular layout dinámico basado en cantidad de artículos
    const totalArticulos = articulos.length
    let columnas = 3 // default para PC

    if (totalArticulos <= 2) {
      columnas = 1
    } else if (totalArticulos <= 6) {
      columnas = 2
    } else if (totalArticulos <= 12) {
      columnas = 3
    } else {
      columnas = 4
    }

    // Ajustar espaciado basado en columnas para mejor legibilidad
    const columnGap = columnas === 1 ? '20px' : columnas === 2 ? '25px' : columnas === 3 ? '30px' : '25px'

    // Obtener logo como base64
    const logoBase64 = getLogoBase64()

    const styles = `
      @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Crimson+Text:wght@400;600&family=Libre+Baskerville:wght@400;700&display=swap');

      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      body {
        font-family: 'Crimson Text', 'Times New Roman', serif;
        line-height: 1.6;
        color: #000000;
        background: #ffffff;
        font-size: 16px;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        column-gap: 30px;
      }

      .magazine-container {
        max-width: 210mm;
        margin: 20px auto;
        background: #ffffff;
        box-shadow: 0 0 20px rgba(0,0,0,0.1);
        min-height: 297mm;
        position: relative;
        border: 1px solid #cccccc;
      }

      @media screen {
        .magazine-container {
          max-width: 210mm;
        }
      }

      /* Header - Portada de Periódico */
      .magazine-header {
        background: #ffffff;
        color: #000000;
        padding: 10px;
        border-bottom: 2px solid #dc2626;
        margin-bottom: 5px;
        break-after: avoid;
        page-break-after: avoid;
      }

      .cover-layout {
        max-width: 1200px;
        margin: 0 auto;
      }

      .cover-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
        flex-wrap: wrap;
        gap: 10px;
      }

      .cover-logo-section {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .cover-logo {
        width: 60px;
        height: 60px;
        object-fit: contain;
      }

      .cover-edition {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
      }

      .edition-label {
        font-family: 'Crimson Text', serif;
        font-size: 12px;
        color: #666666;
        text-transform: uppercase;
        letter-spacing: 1px;
      }

      .edition-date {
        font-family: 'Libre Baskerville', serif;
        font-size: 14px;
        font-weight: 700;
        color: #000000;
        margin-top: 1px;
      }

      .cover-title-section {
        text-align: center;
        flex: 1;
        max-width: 600px;
      }

      .magazine-title {
        font-family: 'Libre Baskerville', 'Times New Roman', serif;
        font-size: 24px;
        font-weight: 700;
        margin-bottom: 5px;
        color: #000000;
        letter-spacing: -0.5px;
        line-height: 0.9;
        border-bottom: 2px solid #dc2626;
        display: inline-block;
        padding-bottom: 2px;
      }

      .magazine-subtitle {
        font-family: 'Crimson Text', serif;
        font-size: 14px;
        color: #666666;
        margin-bottom: 4px;
        font-weight: 400;
        font-style: italic;
      }

      .magazine-institution {
        font-family: 'Crimson Text', serif;
        font-size: 12px;
        color: #000000;
        font-weight: 600;
      }

      .cover-layout {
        max-width: 100%;
        margin: 0 auto;
      }

      .cover-content {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
        align-items: start;
        margin-top: 15px;
      }

      .cover-column {
        display: flex;
        flex-direction: column;
        gap: 15px;
      }

      .cover-stats {
        display: flex;
        flex-direction: column;
        gap: 15px;
      }

      .stat-item {
        text-align: center;
        padding: 15px;
        background: rgba(255,255,255,0.9);
        border-radius: 8px;
        border: 1px solid #e5e7eb;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      }

      .stat-number {
        display: block;
        font-family: 'Libre Baskerville', serif;
        font-size: 32px;
        font-weight: 700;
        color: #dc2626;
        line-height: 1;
        margin-bottom: 5px;
      }

      .stat-label {
        font-family: 'Crimson Text', serif;
        font-size: 14px;
        color: #666;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      .cover-themes {
        background: rgba(255,255,255,0.95);
        padding: 20px;
        border-radius: 8px;
        border: 1px solid #e5e7eb;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      }

      .themes-title {
        font-family: 'Libre Baskerville', serif;
        font-size: 18px;
        font-weight: 700;
        color: #000;
        margin-bottom: 15px;
        text-align: center;
        border-bottom: 2px solid #dc2626;
        padding-bottom: 8px;
      }

      .themes-list {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        justify-content: center;
      }

      .theme-tag {
        background: #dc2626;
        color: white;
        padding: 6px 12px;
        border-radius: 20px;
        font-family: 'Crimson Text', serif;
        font-size: 12px;
        font-weight: 500;
        text-transform: capitalize;
      }

      .cover-highlights {
        background: rgba(255,255,255,0.95);
        padding: 20px;
        border-radius: 8px;
        border: 1px solid #e5e7eb;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      }

      .highlights-title {
        font-family: 'Libre Baskerville', serif;
        font-size: 18px;
        font-weight: 700;
        color: #000;
        margin-bottom: 15px;
        text-align: center;
        border-bottom: 2px solid #dc2626;
        padding-bottom: 8px;
      }

      .highlights-grid {
        display: grid;
        gap: 12px;
      }

      .highlight-item {
        padding: 12px;
        background: #f9f9f9;
        border-radius: 6px;
        border-left: 3px solid #dc2626;
      }

      .highlight-section {
        font-family: 'Crimson Text', serif;
        font-size: 11px;
        color: #dc2626;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-bottom: 4px;
      }

      .highlight-title {
        font-family: 'Libre Baskerville', serif;
        font-size: 14px;
        font-weight: 600;
        color: #000;
        line-height: 1.3;
        margin-bottom: 4px;
      }

      .highlight-author {
        font-family: 'Crimson Text', serif;
        font-size: 11px;
        color: #666;
        font-style: italic;
      }

      .cover-section-stats {
        background: rgba(255,255,255,0.95);
        padding: 20px;
        border-radius: 8px;
        border: 1px solid #e5e7eb;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      }

      .stats-title {
        font-family: 'Libre Baskerville', serif;
        font-size: 16px;
        font-weight: 700;
        color: #000;
        margin-bottom: 15px;
        text-align: center;
        border-bottom: 2px solid #dc2626;
        padding-bottom: 8px;
      }

      .section-stats-grid {
        display: grid;
        gap: 10px;
      }

      .section-stat-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 8px 12px;
        background: #f9f9f9;
        border-radius: 6px;
        border-left: 3px solid #dc2626;
      }

      .section-name {
        font-family: 'Crimson Text', serif;
        font-size: 14px;
        font-weight: 600;
        color: #000;
      }

      .section-count {
        font-family: 'Crimson Text', serif;
        font-size: 12px;
        color: #666;
      }

      .section-percentage {
        font-family: 'Libre Baskerville', serif;
        font-size: 14px;
        font-weight: 700;
        color: #dc2626;
      }

      .cover-grades {
        background: rgba(255,255,255,0.95);
        padding: 20px;
        border-radius: 8px;
        border: 1px solid #e5e7eb;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      }

      .grades-title {
        font-family: 'Libre Baskerville', serif;
        font-size: 16px;
        font-weight: 700;
        color: #000;
        margin-bottom: 15px;
        text-align: center;
        border-bottom: 2px solid #dc2626;
        padding-bottom: 8px;
      }

      .grades-list {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        justify-content: center;
      }

      .grade-badge {
        background: #dc2626;
        color: white;
        padding: 6px 10px;
        border-radius: 15px;
        font-family: 'Crimson Text', serif;
        font-size: 12px;
        font-weight: 600;
        text-align: center;
        min-width: 35px;
      }

      .edition-info {
        text-align: center;
        background: rgba(255,255,255,0.95);
        padding: 20px;
        border-radius: 8px;
        border: 1px solid #e5e7eb;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      }

      .edition-badge {
        font-family: 'Libre Baskerville', serif;
        font-size: 16px;
        font-weight: 700;
        color: #dc2626;
        margin-bottom: 8px;
        display: block;
      }

      .edition-subtitle {
        font-family: 'Crimson Text', serif;
        font-size: 14px;
        color: #666;
        font-weight: 500;
      }


      /* Articles - Layout de Periódico */
      .articles-container {
        padding: 50px 40px;
        max-width: 1200px;
        margin: 0 auto;
        display: grid;
        grid-template-columns: repeat(${columnas}, 1fr);
        gap: ${columnGap};
        border-left: 1px solid #e5e7eb;
        border-right: 1px solid #e5e7eb;
      }

      .article {
        margin-bottom: 30px;
        page-break-inside: avoid;
        break-inside: avoid;
        display: inline-block;
        width: 100%;
        padding: 20px;
        background: #ffffff;
        border-radius: 4px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        border: 1px solid #cccccc;
        position: relative;
      }

      .article::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: #dc2626;
        border-radius: 4px 4px 0 0;
      }

      .article:last-child {
        border-bottom: none;
        margin-bottom: 0;
      }

      /* Secciones */
      .section-break {
        grid-column: 1 / -1;
        margin: 40px 0 20px 0;
        border-top: 3px solid #dc2626;
        padding-top: 20px;
        break-before: avoid;
      }

      .section-header {
        grid-column: 1 / -1;
        text-align: center;
        margin-bottom: 25px;
        padding: 15px 0;
        background: #f9f9f9;
        border: 1px solid #cccccc;
        border-radius: 6px;
      }

      .section-title {
        font-family: 'Libre Baskerville', serif;
        font-size: 28px;
        font-weight: 700;
        color: #000000;
        margin-bottom: 8px;
        text-transform: uppercase;
        letter-spacing: 1px;
        border-bottom: 2px solid #dc2626;
        display: inline-block;
        padding-bottom: 3px;
      }

      .section-subtitle {
        font-family: 'Crimson Text', serif;
        font-size: 16px;
        color: #666666;
        font-style: italic;
      }

      .article-header {
        margin-bottom: 25px;
      }

      .article-title {
        font-family: 'Libre Baskerville', serif;
        font-size: 28px;
        font-weight: 700;
        color: #000000;
        margin-bottom: 15px;
        line-height: 1.1;
        position: relative;
      }

      .article-title::after {
        content: '';
        position: absolute;
        bottom: -5px;
        left: 0;
        width: 60px;
        height: 3px;
        background: #dc2626;
      }

      .article-meta {
        display: flex;
        gap: 25px;
        flex-wrap: wrap;
        margin-bottom: 20px;
        font-family: 'Crimson Text', serif;
        font-size: 14px;
        color: #666;
      }

      .meta-item {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .meta-label {
        font-weight: 600;
        color: #666;
        text-transform: uppercase;
        font-size: 12px;
        letter-spacing: 0.5px;
      }

      .meta-value {
        color: #333;
        font-weight: 400;
      }

      .article-content {
        color: #333;
        font-family: 'Crimson Text', serif;
      }

      .content-text {
        margin-bottom: 25px;
      }

      .content-text p {
        margin-bottom: 18px;
        text-align: justify;
        hyphens: auto;
        word-wrap: break-word;
        line-height: 1.6;
        font-size: 16px;
      }

      .content-text p:first-child {
        font-size: 18px;
        line-height: 1.5;
        font-weight: 400;
        color: #1a1a1a;
        text-indent: 20px;
        font-style: normal;
      }

      /* Multimedia */
      .multimedia-section {
        display: grid;
        gap: 15px;
        margin-top: 25px;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      }

      .multimedia-item {
        border-radius: 6px;
        overflow: hidden;
        box-shadow:
          0 4px 12px rgba(0,0,0,0.12),
          0 2px 6px rgba(0,0,0,0.08),
          inset 0 0 0 1px rgba(255,255,255,0.2);
        border: 1px solid rgba(0,0,0,0.08);
        background: #f8f9fa;
        position: relative;
      }

      .multimedia-item::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 50%);
        pointer-events: none;
      }

      .multimedia-item img {
        width: 100%;
        height: auto;
        display: block;
        filter: contrast(1.05) brightness(1.02);
        transition: all 0.3s ease;
      }

      .multimedia-item:hover img {
        transform: scale(1.03);
        filter: contrast(1.08) brightness(1.05);
      }

      .video-container {
        position: relative;
        background: #000;
      }

      .video-container video {
        width: 100%;
        height: auto;
        display: block;
      }

      /* Footer */
      .magazine-footer {
        background: #f9f9f9;
        padding: 30px;
        text-align: center;
        border-top: 3px solid #dc2626;
        margin-top: 40px;
      }

      .footer-content {
        max-width: 600px;
        margin: 0 auto;
      }

      .footer-title {
        font-family: 'Libre Baskerville', serif;
        font-size: 24px;
        color: #000000;
        margin-bottom: 15px;
        border-bottom: 2px solid #dc2626;
        display: inline-block;
        padding-bottom: 3px;
      }

      .footer-text {
        color: #333333;
        font-size: 14px;
        line-height: 1.6;
      }

      /* Print styles */
      @media print {
        @page {
          size: A4;
          margin: 15mm 20mm;
        }

        body {
          background: white !important;
          -webkit-print-color-adjust: exact;
          color-adjust: exact;
          font-size: 12px;
          line-height: 1.4;
        }

        .magazine-container {
          box-shadow: none;
          margin: 0;
          max-width: none;
          background: white !important;
        }

        .magazine-header {
          padding: 10px 10px;
          margin-bottom: 10px;
          -webkit-print-color-adjust: exact;
          color-adjust: exact;
        }

        .cover-top {
          margin-bottom: 8px;
        }

        .cover-logo {
          width: 50px;
          height: 50px;
        }

        .edition-date {
          font-size: 12px;
        }

        .magazine-title {
          font-size: 20px;
          margin-bottom: 4px;
        }

        .magazine-subtitle {
          font-size: 14px;
          margin-bottom: 3px;
        }

        .magazine-institution {
          font-size: 11px;
        }

        .cover-summary {
          margin-top: 5px;
        }

        .cover-stats-compact {
          font-size: 10px;
          gap: 8px;
        }

        .articles-container {
          padding: 0;
          grid-template-columns: repeat(${Math.min(columnas, 3)}, 1fr);
          gap: 20px;
          border: none;
        }

        .article {
          break-inside: avoid;
          page-break-inside: avoid;
          margin-bottom: 25px;
          padding: 15px;
          background: white !important;
          box-shadow: none !important;
          border: none !important;
          border-bottom: 1px solid #eee !important;
        }

        .article:last-child {
          border-bottom: none !important;
          margin-bottom: 0;
        }

        .article-title {
          font-size: 20px;
          margin-bottom: 10px;
        }

        .article-meta {
          margin-bottom: 15px;
          font-size: 11px;
        }

        .content-text p {
          margin-bottom: 12px;
          font-size: 12px;
          line-height: 1.4;
        }

        .section-break {
          break-before: page;
          margin: 30px 0 15px 0;
        }

        .section-header {
          margin-bottom: 20px;
          padding: 10px 0;
        }

        .section-title {
          font-size: 24px;
          margin-bottom: 5px;
        }

        .multimedia-section {
          margin-top: 15px;
          gap: 10px;
        }

        .multimedia-item {
          break-inside: avoid;
          page-break-inside: avoid;
          box-shadow: none !important;
          border: 1px solid #ddd !important;
        }

        .multimedia-item img {
          max-height: 200px;
          object-fit: contain;
        }

        .video-container {
          display: none;
        }

        .magazine-footer {
          margin-top: 30px;
          padding: 20px;
          border-top: 2px solid #333;
        }
      }

      /* Responsive */
      @media (max-width: 1024px) {
        .articles-container {
          grid-template-columns: repeat(${Math.min(columnas, 2)}, 1fr);
          gap: 30px;
        }

        .cover-content {
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .edition-info {
          grid-column: 1 / -1;
        }
      }

      @media (max-width: 768px) {
        .magazine-header {
          padding: 15px 10px;
        }

        .cover-top {
          flex-direction: column;
          text-align: center;
          gap: 8px;
        }

        .cover-logo-section {
          justify-content: center;
        }

        .cover-edition {
          align-items: center;
        }

        .cover-title-section {
          max-width: none;
        }

        .magazine-title {
          font-size: 20px;
        }

        .magazine-subtitle {
          font-size: 14px;
        }

        .magazine-institution {
          font-size: 12px;
        }

        .cover-content {
          grid-template-columns: 1fr;
          gap: 15px;
        }

        .cover-stats {
          flex-direction: row;
          justify-content: space-around;
        }

        .stat-item {
          flex: 1;
          padding: 10px;
        }

        .stat-number {
          font-size: 24px;
        }

        .stat-label {
          font-size: 12px;
        }

        .cover-themes,
        .cover-highlights,
        .edition-info {
          padding: 15px;
        }

        .themes-title,
        .highlights-title {
          font-size: 16px;
        }

        .edition-badge {
          font-size: 14px;
        }

        .edition-subtitle {
          font-size: 12px;
        }

        .articles-container {
          padding: 20px 15px;
          grid-template-columns: 1fr;
          gap: 20px;
          border: none;
        }

        .article-title {
          font-size: 20px;
        }

        .article-meta {
          flex-direction: column;
          gap: 6px;
        }

        .section-title {
          font-size: 22px;
        }
      }

      /* Page breaks */
      @page {
        size: A4;
        margin: 20mm;
      }

      .page-break {
        page-break-before: always;
      }

      .no-break {
        page-break-inside: avoid;
      }
    `

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Revista Académica Digital - Colegio San Francisco IED</title>
        <style>${styles}</style>
      </head>
      <body>
        <div class="magazine-container">
          <header class="magazine-header">
            <div class="cover-layout">
              <div class="cover-top">
                <div class="cover-logo-section">
                  <img src="${logoBase64}" alt="Logo Colegio San Francisco IED" class="cover-logo" />
                  <div class="cover-edition">
                    <span class="edition-label">Edición</span>
                    <span class="edition-date">${new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</span>
                  </div>
                </div>
                <div class="cover-title-section">
                  <h1 class="magazine-title">Revista Académica Digital</h1>
                  <p class="magazine-subtitle">Programa Talentos</p>
                  <p class="magazine-institution">Colegio San Francisco IED</p>
                </div>
              </div>
              ${generateCoverTeasers(articulos)}
            </div>
          </header>

          <main class="articles-container">
            ${ordenSecciones.map(seccion => {
              const articulosSeccion = articulosPorSeccion[seccion] || []
              if (articulosSeccion.length === 0) return ''

              return `
                ${generateSectionHeader(seccion)}
                ${articulosSeccion.map((articulo: Articulo) => generateArticleHTML(articulo)).join('')}
              `
            }).join('')}
          </main>

          <footer class="magazine-footer">
            <div class="footer-content">
              <h3 class="footer-title">Colegio San Francisco IED</h3>
              <p class="footer-text">
                Fomentando el talento y la creatividad de nuestros estudiantes a través de la expresión escrita y artística.
                <br>
                <strong>Publicado:</strong> ${new Date().toLocaleDateString('es-ES', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          </footer>
        </div>
      </body>
      </html>
    `

    console.log('HTML generated successfully')

    return new Response(htmlContent, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': `attachment; filename="revista-academica-${new Date().toISOString().split('T')[0]}.html"`,
        'Cache-Control': 'no-store'
      }
    })
  } catch (error) {
    console.error('Error in GET handler:', error)
    return NextResponse.json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}