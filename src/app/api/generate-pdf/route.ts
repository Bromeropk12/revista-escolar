
import { NextResponse } from 'next/server'
import puppeteer from 'puppeteer'
import { supabase } from '@/lib/supabase'
import { Articulo } from '@/types/articulos'

async function generatePDF(html: string): Promise<Uint8Array> {
  let browser = null
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu',
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor',
        '--memory-pressure-off',
        '--max_old_space_size=512',
        '--disable-background-timer-throttling',
        '--disable-renderer-backgrounding',
        '--disable-backgrounding-occluded-windows'
      ]
    })

    const page = await browser.newPage()
    
    await page.setViewport({
      width: 794,
      height: 1123,
      deviceScaleFactor: 1
    })

    await page.setJavaScriptEnabled(true)
    await page.setContent(html, {
      waitUntil: 'networkidle0',
      timeout: 30000
    })

    await page.evaluate(() => {
      return Promise.all(
        Array.from(document.images)
          .filter(img => !img.complete)
          .map(img => new Promise(resolve => {
            img.onload = img.onerror = resolve
          }))
      )
    })

    const pdf = await page.pdf({
      format: 'A4',
      margin: {
        top: '20mm',
        right: '20mm',
        bottom: '20mm',
        left: '20mm'
      },
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: '<div></div>',
      footerTemplate: `
        <div style="font-size: 10px; text-align: center; width: 100%;">
          <span class="pageNumber"></span> / <span class="totalPages"></span>
        </div>
      `,
      timeout: 60000
    })

    return pdf
  } catch (error) {
    console.error('Error generating PDF:', error)
    throw error
  } finally {
    if (browser) {
      await browser.close()
    }
  }
}

function generateArticleHTML(articulo: Articulo): string {
  const imagenes = articulo.multimedia && Array.isArray(articulo.multimedia)
    ? articulo.multimedia
        .filter((url): url is string => Boolean(url?.trim()))
        .map(url => `
          <div class="multimedia">
            <img src="${url}" alt="Imagen del artículo" loading="lazy" />
          </div>
        `).join('')
    : ''

  return `
    <div class="article">
      <div class="article-header">
        <h2 class="article-title">${articulo.titulo}</h2>
        <div class="article-meta">
          <span>Por: ${articulo.autor}</span>
          <span>Fecha: ${new Date(articulo.fecha).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}</span>
        </div>
      </div>
      <div class="article-content">
        ${articulo.contenido.replace(/\n/g, '<br>')}
        ${imagenes}
      </div>
    </div>
  `
}

export async function GET() {
  try {
    console.log('=== GENERATE PDF API STARTED ===')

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

    console.log(`Found ${articulos.length} articles with multimedia`)

    const styles = `
      @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap');
      
      body {
        font-family: 'Roboto', sans-serif;
        line-height: 1.6;
        color: #333;
        max-width: 210mm;
        margin: 0 auto;
        padding: 0;
        background-color: white;
      }
      
      .header {
        text-align: center;
        padding: 40px 20px;
        background-color: #f8fafc;
        border-bottom: 4px solid #2563eb;
        margin-bottom: 40px;
      }
      
      .header h1 {
        color: #1e40af;
        font-size: 32px;
        margin: 0 0 10px 0;
        font-weight: 700;
      }
      
      .header p {
        color: #64748b;
        margin: 5px 0;
      }
      
      .article {
        margin: 0 20px 60px;
        padding: 20px;
        background-color: white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        border-radius: 8px;
        page-break-inside: avoid;
      }
      
      .article-header {
        border-bottom: 2px solid #e2e8f0;
        padding-bottom: 15px;
        margin-bottom: 20px;
      }
      
      .article-title {
        font-size: 24px;
        font-weight: 700;
        color: #1e3a8a;
        margin: 0 0 10px 0;
      }
      
      .article-meta {
        font-size: 14px;
        color: #64748b;
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
      }
      
      .article-content {
        text-align: justify;
        font-size: 16px;
        line-height: 1.8;
      }
      
      .multimedia {
        margin: 25px 0;
        text-align: center;
      }
      
      .multimedia img {
        max-width: 100%;
        height: auto;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      }
      
      @page {
        size: A4;
        margin: 20mm;
      }
      
      @media print {
        body { margin: 0; background: none; }
        .article { box-shadow: none; }
        .multimedia img { max-height: 500px; object-fit: contain; }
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
        <div class="header">
          <h1>Revista Académica Digital</h1>
          <p>Programa Talentos - Colegio San Francisco IED</p>
          <p>Edición ${new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</p>
        </div>
        ${articulos.map(articulo => generateArticleHTML(articulo)).join('')}
      </body>
      </html>
    `

    console.log('Generating PDF from HTML content...')
    try {
      const pdfBuffer = await generatePDF(htmlContent)
      console.log('PDF generated successfully')

      // Crear un nuevo Uint8Array y usarlo para crear el Blob
      const buffer = Buffer.from(pdfBuffer)
      const blob = new Blob([buffer], { type: 'application/pdf' })
      return new Response(blob, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="revista-academica-${new Date().toISOString().split('T')[0]}.pdf"`,
          'Cache-Control': 'no-store'
        }
      })
    } catch (error) {
      console.error('Failed to generate PDF:', error)
      return NextResponse.json({
        error: 'Error generating PDF',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, { 
        status: 500,
        headers: {
          'Content-Type': 'application/json'
        }
      })
    }
  } catch (error) {
    console.error('Error in GET handler:', error)
    return NextResponse.json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}