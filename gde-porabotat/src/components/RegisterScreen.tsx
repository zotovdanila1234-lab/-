import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { resendSignUpCode, signUp, verifySignUpCode } from '../auth';
import type { AuthUser } from '../auth';
import { loadPendingSignupEmail, savePendingSignupEmail } from '../storage';

interface RegisterScreenProps {
  onBack: () => void;
  onAuthenticated: (user: AuthUser) => void;
}

type Stage = 'form' | 'code';

const RESEND_COOLDOWN_SECONDS = 60;

export default function RegisterScreen({ onBack, onAuthenticated }: RegisterScreenProps) {
  const [stage, setStage] = useState<Stage>(() => (loadPendingSignupEmail() !== '' ? 'code' : 'form'));
  const [email, setEmail] = useState(() => loadPendingSignupEmail());
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const handleRegister = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    void signUp(email, password)
      .then((result) => {
        if (result.user !== null) {
          savePendingSignupEmail('');
          onAuthenticated(result.user);
          return;
        }
        savePendingSignupEmail(email.trim());
        setStage('code');
        setInfo(`Код отправлен на ${email.trim()}. Проверьте почту, включая папку «Спам».`);
        setCooldown(RESEND_COOLDOWN_SECONDS);
      })
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : 'Не удалось зарегистрироваться');
      })
      .finally(() => setBusy(false));
  };

  const handleVerify = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    void verifySignUpCode(email, code)
      .then((user) => {
        savePendingSignupEmail('');
        onAuthenticated(user);
      })
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : 'Не удалось подтвердить почту');
      })
      .finally(() => setBusy(false));
  };

  const handleResend = () => {
    if (busy || cooldown > 0) return;
    setBusy(true);
    setError(null);
    void resendSignUpCode(email)
      .then(() => {
        setInfo('Код отправлен повторно. Проверьте почту, включая папку «Спам».');
        setCooldown(RESEND_COOLDOWN_SECONDS);
      })
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : 'Не удалось отправить код');
      })
      .finally(() => setBusy(false));
  };

  return (
    <main className="login">
      <div className="login__inner">
        <h1 className="login__wordmark">Где поработать</h1>
        <p className="login__subtitle">
          {stage === 'form' ? 'Регистрация' : 'Подтверждение почты'}
        </p>

        {stage === 'form' ? (
          <>
            <p className="login__hint">
              Создайте аккаунт: на указанную почту придёт код подтверждения. Пароль — не короче
              6 символов.
            </p>

            <form className="form login__form" onSubmit={handleRegister} noValidate>
              <label className="field">
                <span>Электронная почта *</span>
                <input
                  type="email"
                  value={email}
                  autoFocus
                  autoComplete="email"
                  maxLength={120}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>

              <label className="field">
                <span>Пароль *</span>
                <input
                  type="password"
                  value={password}
                  autoComplete="new-password"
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
                  {busy ? 'Отправляем код…' : 'Зарегистрироваться'}
                </button>
              </div>
            </form>

            <p className="login__switch-row">
              Уже есть аккаунт?{' '}
              <button type="button" className="login__switch" onClick={onBack}>
                Войти
              </button>
            </p>
          </>
        ) : (
          <>
            <p className="login__hint">
              Введите 6-значный код из письма для <span className="login__credentials">{email.trim()}</span>.
            </p>

            <form className="form login__form" onSubmit={handleVerify} noValidate>
              <label className="field">
                <span>Код из письма *</span>
                <input
                  type="text"
                  className="code-input"
                  value={code}
                  autoFocus
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
                />
              </label>

              {error !== null && (
                <p className="field__error" role="alert">
                  {error}
                </p>
              )}

              {info !== null && error === null && (
                <p className="login__status" role="status">
                  {info}
                </p>
              )}

              <div className="actions">
                <button type="submit" className="btn btn--primary" disabled={busy}>
                  {busy ? 'Проверяем…' : 'Подтвердить'}
                </button>
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={handleResend}
                  disabled={busy || cooldown > 0}
                >
                  {cooldown > 0 ? `Ещё раз через ${cooldown} с` : 'Отправить код ещё раз'}
                </button>
              </div>
            </form>

            <p className="login__switch-row">
              <button type="button" className="login__switch" onClick={onBack}>
                Вернуться ко входу
              </button>
              {' · '}
              <button
                type="button"
                className="login__switch"
                onClick={() => {
                  savePendingSignupEmail('');
                  setStage('form');
                  setError(null);
                  setInfo(null);
                }}
              >
                Изменить почту
              </button>
            </p>
          </>
        )}
      </div>
    </main>
  );
}
