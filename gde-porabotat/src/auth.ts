import { requireSupabase, supabase } from './lib/supabase';

// Старый ключ mock-входа: удаляем его после перехода на Supabase.
const LEGACY_SESSION_KEY = 'workplaces.auth.v1';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type AuthStatus = 'guest' | 'checking' | 'authenticated' | 'error' | 'signingOut';

export interface AuthUser {
  email: string;
}

export interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  error: string | null;
}

export interface SignUpResult {
  user: AuthUser | null;
  needsConfirmation: boolean;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function mapAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) return 'Неверная почта или пароль';
  if (lower.includes('email not confirmed')) {
    return 'Почта не подтверждена — введите код из письма';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Эта почта уже зарегистрирована — войдите';
  }
  if (lower.includes('password should be at least') || lower.includes('password')) {
    return 'Пароль слишком короткий — минимум 6 символов';
  }
  if (lower.includes('rate limit') || lower.includes('too many')) {
    return 'Слишком много попыток — подождите и попробуйте снова';
  }
  if (
    lower.includes('token has expired') ||
    lower.includes('invalid token') ||
    lower.includes('otp')
  ) {
    return 'Код неверный или истёк — запросите новый';
  }
  if (lower.includes('invalid email') || lower.includes('unable to validate email')) {
    return 'Введите корректный адрес почты';
  }
  if (lower.includes('signups not allowed') || lower.includes('signup is disabled')) {
    return 'Регистрация отключена в настройках Supabase';
  }
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Нет связи с сервером — проверьте интернет';
  }
  return message;
}

function toAuthUser(email: string | undefined): AuthUser | null {
  if (email === undefined || email.trim() === '') return null;
  return { email };
}

export async function restoreSession(): Promise<AuthUser | null> {
  if (supabase === null) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error !== null || data.session === null) return null;
  return toAuthUser(data.session.user.email);
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  const client = requireSupabase();
  const normalized = normalizeEmail(email);
  if (!EMAIL_PATTERN.test(normalized)) {
    throw new Error('Введите корректный адрес почты');
  }
  if (password === '') {
    throw new Error('Введите пароль');
  }
  const { data, error } = await client.auth.signInWithPassword({ email: normalized, password });
  if (error !== null) {
    throw new Error(mapAuthError(error.message));
  }
  const user = toAuthUser(data.user?.email);
  if (user === null) {
    throw new Error('Не удалось войти: сервер не вернул пользователя');
  }
  return user;
}

export async function signUp(email: string, password: string): Promise<SignUpResult> {
  const client = requireSupabase();
  const normalized = normalizeEmail(email);
  if (!EMAIL_PATTERN.test(normalized)) {
    throw new Error('Введите корректный адрес почты');
  }
  if (password.length < 6) {
    throw new Error('Пароль слишком короткий — минимум 6 символов');
  }

  const { data, error } = await client.auth.signUp({ email: normalized, password });
  if (error !== null) {
    throw new Error(mapAuthError(error.message));
  }

  // Supabase скрывает существование аккаунта: у уже зарегистрированной почты
  // identities пустой, а сессии нет.
  if (
    data.user !== null &&
    data.user.identities !== undefined &&
    data.user.identities.length === 0
  ) {
    throw new Error('Эта почта уже зарегистрирована — войдите');
  }

  if (data.session !== null) {
    return { user: toAuthUser(data.user?.email), needsConfirmation: false };
  }

  return { user: null, needsConfirmation: true };
}

export async function verifySignUpCode(email: string, code: string): Promise<AuthUser> {
  const client = requireSupabase();
  const normalized = normalizeEmail(email);
  const token = code.trim();
  if (!/^\d{6}$/.test(token)) {
    throw new Error('Введите 6-значный код из письма');
  }

  const { data, error } = await client.auth.verifyOtp({
    email: normalized,
    token,
    type: 'signup',
  });
  if (error !== null) {
    throw new Error(mapAuthError(error.message));
  }
  const user = toAuthUser(data.user?.email);
  if (user === null) {
    throw new Error('Не удалось подтвердить почту');
  }
  return user;
}

export async function resendSignUpCode(email: string): Promise<void> {
  const client = requireSupabase();
  const normalized = normalizeEmail(email);
  if (!EMAIL_PATTERN.test(normalized)) {
    throw new Error('Введите корректный адрес почты');
  }

  const { error } = await client.auth.resend({ type: 'signup', email: normalized });
  if (error !== null) {
    throw new Error(mapAuthError(error.message));
  }
}

export async function signOut(): Promise<void> {
  if (supabase !== null) {
    const { error } = await supabase.auth.signOut();
    if (error !== null) {
      throw new Error(mapAuthError(error.message));
    }
  }
  try {
    window.localStorage.removeItem(LEGACY_SESSION_KEY);
  } catch {
    // Хранилище может быть недоступно — сессия Supabase всё равно очищена.
  }
}
