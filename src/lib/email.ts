import emailjs from 'emailjs-com'

export async function sendEmail(to: string, subject: string, message: string) {
  const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!
  const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!
  const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY!

  const templateParams = {
    to_email: to,
    subject: subject,
    message: message
  }

  try {
    const result = await emailjs.send(serviceId, templateId, templateParams, publicKey)
    console.log('Email sent successfully:', result)
    return true
  } catch (error) {
    console.error('Error sending email:', error)
    return false
  }
}