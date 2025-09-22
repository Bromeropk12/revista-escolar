// Esta función solo debe usarse en el servidor (API routes)
import nodemailer from 'nodemailer'

export async function sendEmail(to: string, subject: string, message: string) {
  // Solo ejecutar en servidor
  if (typeof window !== 'undefined') {
    throw new Error('sendEmail can only be used on the server side')
  }

  // Si no hay configuración SMTP, simular envío en desarrollo
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('📧 [SIMULACIÓN] Email enviado a:', to)
    console.log('📧 [SIMULACIÓN] Asunto:', subject)
    console.log('📧 [SIMULACIÓN] Mensaje:', message.substring(0, 100) + '...')
    return true
  }

  try {
    // Configurar transporte SMTP
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false, // true para 465, false para otros puertos
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    })

    // Verificar conexión
    await transporter.verify()

    // Configurar email
    const mailOptions = {
      from: `"Colegio San Francisco IED" <${process.env.SMTP_USER}>`,
      to: to,
      subject: subject,
      html: message
    }

    // Enviar email
    const info = await transporter.sendMail(mailOptions)
    console.log('📧 Email enviado exitosamente via SMTP:', info.messageId)
    return true
  } catch (error) {
    console.error('❌ Error enviando email via SMTP:', error)
    return false
  }
}