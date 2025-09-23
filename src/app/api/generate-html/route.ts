import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { Articulo } from '@/types/articulos'

function generateArticleHTML(articulo: Articulo): string {
  const imagenes = articulo.multimedia && Array.isArray(articulo.multimedia)
    ? articulo.multimedia
        .filter((url): url is string => Boolean(url?.trim()))
        .map(url => `
          <div class="multimedia-item">
            <img src="${url}" alt="Imagen del artículo" loading="lazy" />
          </div>
        `).join('')
    : ''

  const videos = articulo.multimedia && Array.isArray(articulo.multimedia)
    ? articulo.multimedia
        .filter((url): url is string => Boolean(url?.trim()) && !!url.match(/\.(mp4|webm|ogg)$/i))
        .map(url => `
          <div class="multimedia-item video-container">
            <video controls preload="metadata">
              <source src="${url}" type="video/mp4">
              <source src="${url}" type="video/webm">
              <source src="${url}" type="video/ogg">
              Tu navegador no soporta el elemento de video.
            </video>
          </div>
        `).join('')
    : ''

  return `
    <article class="article">
      <header class="article-header">
        <h2 class="article-title">${articulo.titulo}</h2>
        <div class="article-meta">
          <div class="meta-item">
            <span class="meta-label">Autor:</span>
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
          ${articulo.contenido.replace(/\n/g, '</p><p>')}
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

    const styles = `
      @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Roboto:wght@300;400;500;700&display=swap');

      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      body {
        font-family: 'Roboto', sans-serif;
        line-height: 1.8;
        color: #2c3e50;
        background: #ffffff;
        font-size: 16px;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
      }

      .magazine-container {
        max-width: 210mm;
        margin: 0 auto;
        background: white;
        box-shadow: 0 0 20px rgba(0,0,0,0.1);
        min-height: 297mm;
      }

      /* Header */
      .magazine-header {
        background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
        color: white;
        padding: 40px 30px;
        text-align: center;
        position: relative;
        overflow: hidden;
      }

      .magazine-header::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.03"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.03"/><circle cx="50" cy="50" r="1" fill="white" opacity="0.02"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
      }

      .header-content {
        position: relative;
        z-index: 1;
      }

      .magazine-title {
        font-family: 'Playfair Display', serif;
        font-size: 42px;
        font-weight: 700;
        margin-bottom: 10px;
        text-shadow: 0 2px 4px rgba(0,0,0,0.1);
        letter-spacing: -1px;
      }

      .magazine-subtitle {
        font-size: 18px;
        opacity: 0.9;
        margin-bottom: 15px;
        font-weight: 300;
      }

      .magazine-edition {
        font-size: 16px;
        opacity: 0.8;
        font-weight: 500;
      }

      /* Articles */
      .articles-container {
        padding: 40px 30px;
      }

      .article {
        margin-bottom: 60px;
        page-break-inside: avoid;
        border-bottom: 1px solid #e5e7eb;
        padding-bottom: 40px;
      }

      .article:last-child {
        border-bottom: none;
        margin-bottom: 0;
      }

      .article-header {
        margin-bottom: 30px;
      }

      .article-title {
        font-family: 'Playfair Display', serif;
        font-size: 32px;
        font-weight: 700;
        color: #1e3a8a;
        margin-bottom: 20px;
        line-height: 1.2;
        position: relative;
      }

      .article-title::after {
        content: '';
        position: absolute;
        bottom: -8px;
        left: 0;
        width: 80px;
        height: 4px;
        background: linear-gradient(90deg, #3b82f6, #1e3a8a);
        border-radius: 2px;
      }

      .article-meta {
        display: flex;
        gap: 30px;
        flex-wrap: wrap;
        margin-top: 15px;
      }

      .meta-item {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .meta-label {
        font-weight: 500;
        color: #64748b;
        font-size: 14px;
      }

      .meta-value {
        color: #374151;
        font-weight: 400;
      }

      .article-content {
        color: #374151;
      }

      .content-text {
        margin-bottom: 30px;
      }

      .content-text p {
        margin-bottom: 20px;
        text-align: justify;
        hyphens: auto;
        word-wrap: break-word;
      }

      .content-text p:first-child {
        font-size: 18px;
        line-height: 1.6;
        font-weight: 300;
        color: #1e3a8a;
        text-indent: 0;
      }

      /* Multimedia */
      .multimedia-section {
        display: grid;
        gap: 20px;
        margin-top: 30px;
      }

      .multimedia-item {
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 8px 25px rgba(0,0,0,0.1);
        transition: transform 0.3s ease, box-shadow 0.3s ease;
      }

      .multimedia-item:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 35px rgba(0,0,0,0.15);
      }

      .multimedia-item img {
        width: 100%;
        height: auto;
        display: block;
        transition: transform 0.3s ease;
      }

      .multimedia-item:hover img {
        transform: scale(1.02);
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
        background: #f8fafc;
        padding: 30px;
        text-align: center;
        border-top: 2px solid #e5e7eb;
        margin-top: 40px;
      }

      .footer-content {
        max-width: 600px;
        margin: 0 auto;
      }

      .footer-title {
        font-family: 'Playfair Display', serif;
        font-size: 24px;
        color: #1e3a8a;
        margin-bottom: 15px;
      }

      .footer-text {
        color: #64748b;
        font-size: 14px;
        line-height: 1.6;
      }

      /* Print styles */
      @media print {
        body {
          background: white !important;
          -webkit-print-color-adjust: exact;
          color-adjust: exact;
        }

        .magazine-container {
          box-shadow: none;
          margin: 0;
          max-width: none;
        }

        .article {
          break-inside: avoid;
        }

        .multimedia-item {
          break-inside: avoid;
        }

        .multimedia-item img {
          max-height: 400px;
          object-fit: contain;
        }

        .video-container {
          display: none;
        }
      }

      /* Responsive */
      @media (max-width: 768px) {
        .magazine-header {
          padding: 30px 20px;
        }

        .magazine-title {
          font-size: 32px;
        }

        .articles-container {
          padding: 30px 20px;
        }

        .article-title {
          font-size: 28px;
        }

        .article-meta {
          flex-direction: column;
          gap: 10px;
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
            <div class="header-content">
              <h1 class="magazine-title">Revista Académica Digital</h1>
              <p class="magazine-subtitle">Programa Talentos - Colegio San Francisco IED</p>
              <p class="magazine-edition">Edición ${new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</p>
            </div>
          </header>

          <main class="articles-container">
            ${articulos.map(articulo => generateArticleHTML(articulo)).join('<div class="page-break"></div>')}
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