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

function generateCoverTeasers(articulos: Articulo[]): string {
  // Estadísticas de la revista
  const totalArticulos = articulos.length
  const totalAutores = new Set(articulos.map(a => a.autor)).size
  const seccionesCount = new Set(articulos.map(a => a.seccion)).size

  // Tomar máximo 4 artículos para teasers
  const teaserArticles = articulos.slice(0, 4)

  const teasers = teaserArticles.map((articulo, index) => {
    // Extraer las primeras palabras del contenido como teaser
    const contentPreview = articulo.contenido
      .replace(/\n/g, ' ')
      .split(' ')
      .slice(0, 15)
      .join(' ') + '...'

    return `
      <div class="cover-teaser">
        <div class="teaser-number">${index + 1}</div>
        <div class="teaser-content">
          <h3 class="teaser-title">${articulo.titulo}</h3>
          <p class="teaser-preview">${contentPreview}</p>
          <div class="teaser-meta">
            <span class="teaser-author">Por ${articulo.autor}</span>
            <span class="teaser-section">${articulo.seccion}</span>
          </div>
        </div>
      </div>
    `
  }).join('')

  // Cita destacada del primer artículo
  const featuredQuote = articulos.length > 0 ?
    articulos[0].contenido.split('.')[0] + '.' : ''

  return `
    <div class="cover-content">
      <div class="cover-stats">
        <div class="stat-item">
          <div class="stat-number">${totalArticulos}</div>
          <div class="stat-label">Artículos</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">${totalAutores}</div>
          <div class="stat-label">Autores</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">${seccionesCount}</div>
          <div class="stat-label">Secciones</div>
        </div>
      </div>

      ${featuredQuote ? `
        <div class="cover-quote">
          <blockquote class="featured-quote">
            "${featuredQuote}"
          </blockquote>
          <cite class="quote-author">— ${articulos[0].autor}</cite>
        </div>
      ` : ''}

      <div class="cover-teasers">
        <h2 class="teasers-title">En esta edición</h2>
        ${teasers}
      </div>

      <div class="cover-decorations">
        <div class="decoration-line"></div>
        <div class="decoration-circle"></div>
        <div class="decoration-square"></div>
      </div>
    </div>
  `
}

export async function GET() {
  try {
    console.log('=== GENERATE HTML API STARTED ===')

    const { data: articulos, error } = await supabase
      .from('articulos')
      .select('*')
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
    let columnas = 3 // default

    if (totalArticulos <= 3) {
      columnas = 1
    } else if (totalArticulos <= 8) {
      columnas = 2
    } else if (totalArticulos <= 15) {
      columnas = 3
    } else {
      columnas = 4
    }

    // Ajustar espaciado basado en columnas
    const columnGap = columnas === 1 ? '20px' : columnas === 2 ? '30px' : columnas === 3 ? '40px' : '35px'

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
        background: linear-gradient(135deg, #ffffff 0%, #f8f8f8 50%, #ffffff 100%);
        color: #000000;
        padding: 40px;
        position: relative;
        overflow: hidden;
        min-height: 400px;
        border-bottom: 8px solid #dc2626;
        page-break-after: always;
        box-shadow: 0 4px 20px rgba(0,0,0,0.1);
      }

      .magazine-header::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background:
          radial-gradient(circle at 20% 20%, rgba(255,255,255,0.1) 0%, transparent 50%),
          radial-gradient(circle at 80% 80%, rgba(255,255,255,0.05) 0%, transparent 50%),
          url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.03"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.03"/><circle cx="50" cy="50" r="1" fill="white" opacity="0.02"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
      }

      .cover-layout {
        position: relative;
        z-index: 1;
        max-width: 1200px;
        margin: 0 auto;
      }

      .cover-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 40px;
        flex-wrap: wrap;
        gap: 20px;
      }

      .cover-logo-section {
        display: flex;
        align-items: center;
        gap: 20px;
      }

      .cover-logo {
        width: 120px;
        height: 120px;
        object-fit: contain;
      }

      .cover-edition {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
      }

      .edition-label {
        font-family: 'Crimson Text', serif;
        font-size: 14px;
        color: #666666;
        text-transform: uppercase;
        letter-spacing: 1px;
      }

      .edition-date {
        font-family: 'Libre Baskerville', serif;
        font-size: 18px;
        font-weight: 700;
        color: #000000;
        margin-top: 2px;
      }

      .cover-title-section {
        text-align: center;
        flex: 1;
        max-width: 600px;
      }

      .magazine-title {
        font-family: 'Libre Baskerville', 'Times New Roman', serif;
        font-size: 48px;
        font-weight: 700;
        margin-bottom: 10px;
        color: #000000;
        text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
        letter-spacing: -1px;
        line-height: 0.9;
        border-bottom: 3px solid #dc2626;
        display: inline-block;
        padding-bottom: 5px;
      }

      .magazine-subtitle {
        font-family: 'Crimson Text', serif;
        font-size: 20px;
        color: #666666;
        margin-bottom: 8px;
        font-weight: 400;
        font-style: italic;
      }

      .magazine-institution {
        font-family: 'Crimson Text', serif;
        font-size: 16px;
        color: #000000;
        font-weight: 600;
      }

      /* Cover Teasers */
      .cover-teasers {
        background: #ffffff;
        border: 2px solid #000000;
        border-radius: 8px;
        padding: 30px;
        margin-top: 30px;
        box-shadow: 0 4px 16px rgba(0,0,0,0.1);
      }

      .teasers-title {
        font-family: 'Libre Baskerville', serif;
        font-size: 28px;
        color: #000000;
        text-align: center;
        margin-bottom: 25px;
        text-transform: uppercase;
        letter-spacing: 1px;
        border-bottom: 2px solid #dc2626;
        display: inline-block;
        padding-bottom: 5px;
      }

      .cover-teaser {
        display: flex;
        align-items: flex-start;
        gap: 15px;
        margin-bottom: 20px;
        padding: 15px;
        background: #f9f9f9;
        border-radius: 6px;
        border-left: 4px solid #dc2626;
        border: 1px solid #cccccc;
      }

      .cover-teaser:last-child {
        margin-bottom: 0;
      }

      .teaser-number {
        font-family: 'Libre Baskerville', serif;
        font-size: 24px;
        font-weight: 700;
        color: #dc2626;
        min-width: 30px;
        text-align: center;
        background: #000000;
        color: #ffffff;
        border-radius: 50%;
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .teaser-content {
        flex: 1;
      }

      .teaser-title {
        font-family: 'Crimson Text', serif;
        font-size: 16px;
        font-weight: 600;
        color: #000000;
        margin-bottom: 8px;
        line-height: 1.3;
      }

      .teaser-preview {
        font-family: 'Crimson Text', serif;
        font-size: 14px;
        color: #333333;
        line-height: 1.4;
        margin-bottom: 10px;
      }

      .teaser-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 12px;
      }

      .teaser-author {
        font-weight: 600;
        color: #000000;
      }

      .teaser-section {
        background: #dc2626;
        color: #ffffff;
        padding: 3px 8px;
        border-radius: 12px;
        text-transform: capitalize;
        font-weight: 500;
        font-size: 11px;
      }

      /* Cover Content */
      .cover-content {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 30px;
        margin-top: 30px;
      }

      /* Cover Stats */
      .cover-stats {
        display: flex;
        justify-content: space-around;
        background: #f9f9f9;
        border: 2px solid #000000;
        border-radius: 8px;
        padding: 20px;
        margin-bottom: 20px;
      }

      .stat-item {
        text-align: center;
      }

      .stat-number {
        font-family: 'Libre Baskerville', serif;
        font-size: 36px;
        font-weight: 700;
        color: #dc2626;
        line-height: 1;
      }

      .stat-label {
        font-family: 'Crimson Text', serif;
        font-size: 14px;
        color: #000000;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-top: 5px;
      }

      /* Cover Quote */
      .cover-quote {
        background: #ffffff;
        border: 2px solid #dc2626;
        border-radius: 8px;
        padding: 20px;
        margin-bottom: 20px;
        position: relative;
      }

      .featured-quote {
        font-family: 'Crimson Text', serif;
        font-size: 18px;
        font-style: italic;
        color: #000000;
        line-height: 1.4;
        margin: 0;
        position: relative;
        padding-left: 20px;
      }

      .featured-quote::before {
        content: '"';
        font-size: 48px;
        color: #dc2626;
        position: absolute;
        left: -10px;
        top: -10px;
        font-family: serif;
      }

      .quote-author {
        display: block;
        font-family: 'Crimson Text', serif;
        font-size: 14px;
        color: #666666;
        text-align: right;
        margin-top: 10px;
        font-weight: 600;
      }

      /* Cover Decorations */
      .cover-decorations {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        pointer-events: none;
        z-index: -1;
      }

      .decoration-line {
        position: absolute;
        top: 100px;
        right: 50px;
        width: 2px;
        height: 200px;
        background: #dc2626;
        opacity: 0.3;
      }

      .decoration-circle {
        position: absolute;
        bottom: 100px;
        left: 100px;
        width: 50px;
        height: 50px;
        border: 2px solid #dc2626;
        border-radius: 50%;
        opacity: 0.2;
      }

      .decoration-square {
        position: absolute;
        top: 200px;
        left: 200px;
        width: 30px;
        height: 30px;
        border: 2px solid #000000;
        opacity: 0.1;
        transform: rotate(45deg);
      }

      /* Articles - Layout de Periódico */
      .articles-container {
        padding: 50px 40px;
        max-width: 1200px;
        margin: 0 auto;
        column-count: ${columnas};
        column-gap: ${columnGap};
        column-rule: 1px solid #e5e7eb;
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
        column-span: all;
        margin: 40px 0 20px 0;
        border-top: 3px solid #dc2626;
        padding-top: 20px;
        break-before: avoid;
      }

      .section-header {
        column-span: all;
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
          padding: 30px 20px;
          margin-bottom: 20px;
          -webkit-print-color-adjust: exact;
          color-adjust: exact;
          min-height: auto;
        }

        .cover-top {
          margin-bottom: 20px;
        }

        .cover-logo {
          width: 100px;
          height: 100px;
        }

        .edition-date {
          font-size: 16px;
        }

        .magazine-title {
          font-size: 36px;
          margin-bottom: 8px;
        }

        .magazine-subtitle {
          font-size: 18px;
          margin-bottom: 5px;
        }

        .magazine-institution {
          font-size: 14px;
        }

        .cover-content {
          grid-template-columns: 1fr;
          gap: 15px;
        }

        .cover-stats {
          padding: 15px;
          margin-bottom: 15px;
        }

        .stat-number {
          font-size: 28px;
        }

        .cover-quote {
          padding: 15px;
          margin-bottom: 15px;
        }

        .featured-quote {
          font-size: 16px;
        }

        .cover-teasers {
          padding: 20px;
          margin-top: 20px;
        }

        .teasers-title {
          font-size: 24px;
          margin-bottom: 20px;
        }

        .cover-teaser {
          padding: 12px;
          margin-bottom: 15px;
        }

        .teaser-number {
          font-size: 20px;
          min-width: 25px;
        }

        .teaser-title {
          font-size: 14px;
          margin-bottom: 6px;
        }

        .teaser-preview {
          font-size: 12px;
          margin-bottom: 8px;
        }

        .cover-decorations {
          display: none;
        }

        .articles-container {
          padding: 0;
          column-count: ${Math.min(columnas, 3)};
          column-gap: 20px;
          column-rule: 1px solid #ccc;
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
          column-count: ${Math.min(columnas, 2)};
          column-gap: 30px;
        }
      }

      @media (max-width: 768px) {
        .magazine-header {
          padding: 30px 20px;
          min-height: auto;
        }

        .cover-top {
          flex-direction: column;
          text-align: center;
          gap: 15px;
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
          font-size: 32px;
        }

        .magazine-subtitle {
          font-size: 18px;
        }

        .magazine-institution {
          font-size: 14px;
        }

        .cover-content {
          grid-template-columns: 1fr;
          gap: 20px;
        }

        .cover-stats {
          flex-wrap: wrap;
          gap: 20px;
        }

        .stat-item {
          flex: 1;
          min-width: 80px;
        }

        .cover-teasers {
          padding: 20px;
        }

        .teasers-title {
          font-size: 24px;
        }

        .cover-teaser {
          flex-direction: column;
          text-align: center;
          gap: 10px;
        }

        .teaser-number {
          min-width: auto;
          margin-bottom: 5px;
        }

        .articles-container {
          padding: 30px 20px;
          column-count: 1;
        }

        .article-title {
          font-size: 24px;
        }

        .article-meta {
          flex-direction: column;
          gap: 8px;
        }

        .section-title {
          font-size: 28px;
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