function generateAccessCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 9; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  // Insert hyphen at random position (index 1 to 8)
  const hyphenIndex = Math.floor(Math.random() * 8) + 1;
  return code.slice(0, hyphenIndex) + '-' + code.slice(hyphenIndex);
}

export { generateAccessCode }