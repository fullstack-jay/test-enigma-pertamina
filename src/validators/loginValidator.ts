export interface LoginErrors {
  username?: string;
  password?: string;
}

export const validateLogin = (username: string, password: string): LoginErrors => {
  const errors: LoginErrors = {};

  if (!username.trim()) {
    errors.username = 'Username wajib diisi';
  }

  if (!password.trim()) {
    errors.password = 'Password wajib diisi';
  }

  return errors;
};
