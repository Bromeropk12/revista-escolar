import { NextResponse } from 'next/server'
import puppeteer from 'puppeteer-core'
import { supabase } from '@/lib/supabase'
import chromium from '@sparticuz/chromium-min'
import { Articulo } from '@/types/articulos'

// Función de respaldo para generar HTML simple sin Puppeteer
function generateSimpleHTML(articulos: Articulo[]): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Revista Académica Digital</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; max-width: 800px; margin: 0 auto; padding: 20px; }
        h1 { color: #2563eb; text-align: center; margin-bottom: 10px; }
        .header { text-align: center; margin-bottom: 40px; }
        .article { margin-bottom: 30px; border-bottom: 1px solid #ccc; padding-bottom: 20px; page-break-inside: avoid; }
        .title { font-size: 18px; font-weight: bold; margin-bottom: 10px; }
        .meta { font-size: 12px; color: #666; margin-bottom: 15px; }
        .content { line-height: 1.6; }
        @media print { body { margin: 0; } }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Revista Académica Digital</h1>
        <p>Programa Talentos - Colegio San Francisco IED</p>
        <p>Año ${new Date().getFullYear()}</p>
      </div>

      ${articulos?.map(articulo => `
        <div class="article">
          <div class="title">${articulo.titulo}</div>
          <div class="meta">Autor: ${articulo.autor} | Fecha: ${new Date(articulo.fecha).toLocaleDateString('es-ES')}</div>
          <div class="content">${articulo.contenido.replace(/\n/g, '<br>')}</div>
        </div>
      `).join('') || '<p>No hay artículos disponibles.</p>'}
    </body>
    </html>
  `
}

export async function GET() {
  try {
    console.log('=== GENERATE PDF API STARTED ===')

    // Obtener todos los artículos publicados ordenados por campo orden
    console.log('Fetching articles...')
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

    console.log(`Found ${articulos?.length || 0} articles`)

    // Generar HTML para el PDF
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Revista Académica Digital - Colegio San Francisco IED</title>
        <style>
          body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .header h1 {
            color: #2563eb;
            font-size: 28px;
            margin-bottom: 10px;
          }
          .article {
            margin-bottom: 40px;
            page-break-inside: avoid;
          }
          .article-header {
            border-bottom: 1px solid #e5e7eb;
            padding-bottom: 10px;
            margin-bottom: 15px;
          }
          .article-title {
            font-size: 20px;
            font-weight: bold;
            color: #1f2937;
            margin-bottom: 5px;
          }
          .article-meta {
            font-size: 12px;
            color: #6b7280;
          }
          .article-content {
            text-align: justify;
          }
          .multimedia {
            margin: 15px 0;
            text-align: center;
          }
          .multimedia img, .multimedia video {
            max-width: 100%;
            height: auto;
            border-radius: 8px;
          }
          .section-title {
            font-size: 24px;
            color: #2563eb;
            margin: 30px 0 20px 0;
            border-bottom: 1px solid #e5e7eb;
            padding-bottom: 10px;
          }
          @media print {
            body { margin: 0; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Revista Académica Digital</h1>
          <p>Programa Talentos - Colegio San Francisco IED</p>
          <p>Año ${new Date().getFullYear()}</p>
        </div>

        ${articulos?.reduce((html, articulo) => {
          const sectionTitles = {
            portafolios: 'Portafolios Estudiantiles',
            experiencias: 'Experiencias Pedagógicas',
            reflexiones: 'Reflexiones Críticas',
            creditos: 'Créditos y Agradecimientos'
          }

          const sectionTitle = sectionTitles[articulo.seccion as keyof typeof sectionTitles] || articulo.seccion

          return html + `
            <div class="section-title">${sectionTitle}</div>
            <div class="article">
              <div class="article-header">
                <h2 class="article-title">${articulo.titulo}</h2>
                <div class="article-meta">
                  Autor: ${articulo.autor} | Fecha: ${new Date(articulo.fecha).toLocaleDateString('es-ES')}
                </div>
              </div>
              ${articulo.multimedia.length > 0 ? `
                <div class="multimedia">
                  ${articulo.multimedia.map((media: string) => {
                    const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(media) || media.includes('image')
                    const isVideo = /\.(mp4|webm|ogg)$/i.test(media) || media.includes('video')

                    if (isImage) {
                      return `<img src="${media}" alt="Multimedia" style="max-width: 100%; height: auto;" />`
                    } else if (isVideo) {
                      return `<video controls style="max-width: 100%; height: auto;"><source src="${media}" type="video/mp4"></video>`
                    }
                    return ''
                  }).join('')}
                </div>
              ` : ''}
              <div class="article-content">
                ${articulo.contenido.split('\n').map((paragraph: string) =>
                  paragraph.trim() ? `<p>${paragraph}</p>` : ''
                ).join('')}
              </div>
            </div>
          `
        }, '') || '<p>No hay artículos disponibles.</p>'}
      </body>
      </html>
    `

    // Intentar generar PDF con Puppeteer primero
    try {
      console.log('Attempting to generate PDF with Puppeteer...')

      // Generar PDF con Puppeteer - Configurado para Vercel
      console.log('Initializing Puppeteer browser...')
      const browser = await puppeteer.launch({
        args: [
          ...chromium.args,
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--disable-gpu',
          '--disable-web-security',
          '--disable-features=VizDisplayCompositor'
        ],
        executablePath: await chromium.executablePath(),
        headless: true,
        timeout: 60000
      })

      console.log('Browser initialized successfully')

      const page = await browser.newPage()
      console.log('New page created')

      // Configurar viewport y esperar a que se carguen las imágenes
      await page.setViewport({ width: 1200, height: 800 })
      console.log('Viewport set')

      // Configurar timeout más largo para las imágenes
      await page.setDefaultTimeout(30000)
      await page.setDefaultNavigationTimeout(30000)

      console.log('Setting page content...')
      await page.setContent(htmlContent, {
        waitUntil: 'networkidle2',
        timeout: 30000
      })
      console.log('Page content set successfully')

      // Esperar un poco más para que las imágenes se carguen completamente
      console.log('Waiting for images to load...')
      await new Promise(resolve => setTimeout(resolve, 3000))

      console.log('Generating PDF...')
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20px',
          right: '20px',
          bottom: '20px',
          left: '20px'
        },
        timeout: 30000
      })

      console.log('PDF generated successfully, size:', pdfBuffer.length, 'bytes')

      await page.close()
      await browser.close()

      console.log('Browser closed successfully')

      // Retornar PDF
      return new NextResponse(Buffer.from(pdfBuffer), {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="revista-academica-${new Date().getFullYear()}.pdf"`
        }
      })

    } catch (puppeteerError: unknown) {
      console.error('Puppeteer generation failed:', puppeteerError)

      // Intentar una segunda vez con configuración más simple
      try {
        console.log('Attempting PDF generation with simplified config...')

        const browser2 = await puppeteer.launch({
          args: [
            ...chromium.args,
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-web-security',
            '--disable-features=VizDisplayCompositor'
          ],
          executablePath: await chromium.executablePath(),
          headless: true,
          timeout: 45000
        })

        const page2 = await browser2.newPage()
        await page2.setViewport({ width: 1200, height: 800 })
        await page2.setDefaultTimeout(20000)

        await page2.setContent(htmlContent, {
          waitUntil: 'domcontentloaded',
          timeout: 20000
        })

        await new Promise(resolve => setTimeout(resolve, 2000))

        const pdfBuffer2 = await page2.pdf({
          format: 'A4',
          printBackground: false,
          margin: {
            top: '20px',
            right: '20px',
            bottom: '20px',
            left: '20px'
          },
          timeout: 25000
        })

        await page2.close()
        await browser2.close()

        console.log('PDF generated successfully on second attempt, size:', pdfBuffer2.length, 'bytes')

        return new NextResponse(Buffer.from(pdfBuffer2), {
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="revista-academica-${new Date().getFullYear()}.pdf"`
          }
        })

      } catch (secondAttemptError: unknown) {
        console.error('Second PDF attempt also failed:', secondAttemptError)

        // Solo usar HTML como último recurso
        console.log('Using HTML fallback as last resort')
        const simpleHtml = generateSimpleHTML(articulos || [])

        return new NextResponse(simpleHtml, {
          headers: {
            'Content-Type': 'text/html',
            'Content-Disposition': `attachment; filename="revista-academica-${new Date().getFullYear()}.html"`
          }
        })
      }
    }

  } catch (error: unknown) {
    console.error('Error generating PDF:', error)
    return NextResponse.json({
      error: 'Error generating PDF',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}