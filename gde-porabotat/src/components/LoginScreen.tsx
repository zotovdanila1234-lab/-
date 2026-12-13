import { useState } from 'react';
import type { FormEvent } from 'react';
import type { AuthStatus } from '../auth';

interface LoginScreenProps {
  status: AuthStatus;
  error: string | null;
  onSubmit: (email: string, password: string) => void;
  onRegister: () => void;
}

export default function LoginScreen({ status, error, onSubmit, onRegister }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const busy = status === 'checking' || status === 'signingOut';

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    onSubmit(email, password);
  };

  return (
    <main className="login">
      <div className="login__inner">
        <h1 className="login__wordmark">Где поработать</h1>
        <p className="login__subtitle">Личный список мест для работы</p>

        <p className="login__hint">
          Войдите, чтобы открыть свой список мест. Аккаунт создаётся по почте и паролю.
        </p>

        <form className="form login__form" onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span>Электронная почта *</span>
            <input
              type="email"
              value={email}
              autoFocus
              autoComplete="username"
              maxLength={120}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <label className="field">
            <span>Пароль *</span>
            <input
              type="password"
              value={password}
              autoComplete="current-password"
              maxLength={120}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {error !== null && (
            <p className="field__error" role="alert">
              {error}
            </p>
          )}

          <div className="actions">
            <button type="submit" className="btn btn--primary" disabled={busy}>
              {status === 'signingOut' ? 'Выходим…' : busy ? 'Проверяем…' : status === 'error' ? 'Повторить' : 'Войти'}
            </button>
            {error !== null && error.includes('не подтверждена') && (
              <button type="button" className="btn btn--ghost" onClick={onRegister}>
                Ввести код из письма
              </button>
            )}
          </div>

          {busy && (
            <p className="login__status" role="status">
              {status === 'signingOut' ? 'Выходим…' : 'Проверяем сохранённый вход…'}
            </p>
          )}
        </form>

        <p className="login__switch-row">
          Нет аккаунта?{' '}
          <button type="button" className="login__switch" onClick={onRegister}>
            Зарегистрироваться
          </button>
        </p>

        <p className="login__note">
          Список мест хранится в этом браузере, а вход — в Supabase.
        </p>
      </div>
    </main>
  );
}
