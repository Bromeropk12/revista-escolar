import { NextResponse } from 'next/server'
import puppeteer from 'puppeteer-core'
import { supabase } from '@/lib/supabase'
import chromium from '@sparticuz/chromium-min'

export async function GET() {
  try {
    // Obtener todos los artículos publicados
    const { data: articulos, error } = await supabase
      .from('articulos')
      .select('*')
      .eq('permiso_padre', false)
      .order('fecha', { ascending: true })

    if (error) {
      return NextResponse.json({ error: 'Error fetching articles' }, { status: 500 })
    }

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

    // Generar PDF con Puppeteer - Configurado para Vercel
    const browser = await puppeteer.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: true,
    })

    const page = await browser.newPage()

    // Configurar viewport y esperar a que se carguen las imágenes
    await page.setViewport({ width: 1200, height: 800 })
    await page.setContent(htmlContent, { waitUntil: 'networkidle2' })

    // Esperar un poco más para que las imágenes se carguen completamente
    await new Promise(resolve => setTimeout(resolve, 2000))

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20px',
        right: '20px',
        bottom: '20px',
        left: '20px'
      }
    })

    await browser.close()

    // Retornar PDF
    return new NextResponse(Buffer.from(pdfBuffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="revista-academica-${new Date().getFullYear()}.pdf"`
      }
    })

  } catch (error) {
    console.error('Error generating PDF:', error)
    return NextResponse.json({ error: 'Error generating PDF' }, { status: 500 })
  }
}