const mongoose = require('mongoose');
const User = require('../models/users');

async function makeAdmin() {
  const email = process.argv[2];
  if (!email) {
    console.error('Uso: npm run admin -- <email>');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOneAndUpdate(
    { email: email.trim().toLowerCase() },
    { rol: 'admin' },
    { returnDocument: 'after' }
  );

  if (!user) {
    console.error(`No existe un usuario registrado con el email ${email}`);
    process.exitCode = 1;
  } else {
    console.log(`${user.email} ahora es admin`);
  }

  await mongoose.disconnect();
}

makeAdmin().catch((error) => {
  console.error('Falló la operación:', error.message);
  process.exit(1);
});
