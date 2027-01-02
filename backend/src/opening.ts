// Nunca usar aqui e-mail pessoal, de login ou obtido de outra configuração.
export function privacyContact() {
  const value = process.env.PRIVACY_CONTACT ?? '';
  if (
    process.env.PUBLIC_SIGNUP_APPROVED !== 'true' ||
    value.length > 191 ||
    value.includes('..')
  )
    return null;
  return /^[a-z0-9](?:[a-z0-9._+-]{0,62}[a-z0-9])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(
    value,
  )
    ? value
    : null;
}
export function registrationEnabled() {
  if (process.env.REGISTRATION_ENABLED !== 'true') return false;
  return (
    process.env.ACCOUNT_DELETION_ENABLED === 'true' && privacyContact() !== null
  );
}
