import bcrypt from 'bcrypt';
const hashPassword = async (plainPassword: string) => {
  const hashedPassword = await bcrypt.hash(plainPassword, 10);
  return hashedPassword;
}

const compareHash = async (plainPassword: string, hashedPassword: string) => {
  return await bcrypt.compare(plainPassword, hashedPassword);
}

export const passwordHelpers = {
  hashPassword,
  compareHash
};