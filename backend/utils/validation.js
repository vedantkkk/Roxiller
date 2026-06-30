const validateEmail = (email) => {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  if (!password) return false;
  if (password.length < 8 || password.length > 16) return false;
  const hasUppercase = /[A-Z]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password); // Any non-alphanumeric character is considered special
  return hasUppercase && hasSpecial;
};

const validateName = (name) => {
  if (!name) return false;
  const trimmed = name.trim();
  return trimmed.length >= 20 && trimmed.length <= 60;
};

const validateAddress = (address) => {
  if (!address) return false;
  const trimmed = address.trim();
  return trimmed.length > 0 && trimmed.length <= 400;
};

const validateFields = (fields) => {
  const errors = {};

  if ('name' in fields && !validateName(fields.name)) {
    errors.name = 'Name must be between 20 and 60 characters.';
  }
  if ('email' in fields && !validateEmail(fields.email)) {
    errors.email = 'Please provide a valid email address.';
  }
  if ('password' in fields && !validatePassword(fields.password)) {
    errors.password = 'Password must be 8-16 characters and contain at least one uppercase letter and one special character.';
  }
  if ('address' in fields && !validateAddress(fields.address)) {
    errors.address = 'Address is required and must not exceed 400 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

module.exports = {
  validateEmail,
  validatePassword,
  validateName,
  validateAddress,
  validateFields
};
