// Script para probar el registro de administradores
const bcrypt = require('bcryptjs');

async function testRegister() {
  const password = 'admin123';
  const hashedPassword = await bcrypt.hash(password, 10);

  console.log('Contraseña original:', password);
  console.log('Contraseña hasheada:', hashedPassword);

  // Verificar que funciona
  const isValid = await bcrypt.compare(password, hashedPassword);
  console.log('Verificación de contraseña:', isValid);
}

testRegister();