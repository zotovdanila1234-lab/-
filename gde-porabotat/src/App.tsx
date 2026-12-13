import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FilterState, Place, PlaceInput, SortKey } from './types';
import { EMPTY_FILTERS } from './types';
import { deletePlace, insertPlace, loadPlacesForUser, updatePlace } from './places';
import { restoreSession, signIn, signOut } from './auth';
import type { AuthState, AuthUser } from './auth';
import Filters from './components/Filters';
import PlaceCard from './components/PlaceCard';
import PlaceModal from './components/PlaceModal';
import PlaceForm from './components/PlaceForm';
import LoginScreen from './components/LoginScreen';
import RegisterScreen from './components/RegisterScreen';
import Modal from './components/Modal';

function comparePlaces(a: Place, b: Place, key: SortKey): number {
  switch (key) {
    case 'quiet':
      return a.noise - b.noise || a.name.localeCompare(b.name, 'ru');
    case 'crowded':
      return a.crowded - b.crowded || a.name.localeCompare(b.name, 'ru');
    case 'price':
      return (a.price ?? 0) - (b.price ?? 0) || a.name.localeCompare(b.name, 'ru');
    default:
      return a.name.localeCompare(b.name, 'ru');
  }
}

function placesWord(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return 'место';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'места';
  return 'мест';
}

export default function App() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [placesStatus, setPlacesStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [placesError, setPlacesError] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [sort, setSort] = useState<SortKey>('name');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Place | 'new' | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [auth, setAuth] = useState<AuthState>({ status: 'checking', user: null, error: null });
  const [authScreen, setAuthScreen] = useState<'login' | 'register'>('login');

  useEffect(() => {
    if (auth.status !== 'authenticated' || auth.user === null) {
      setPlaces([]);
      setPlacesStatus('loading');
      setPlacesError(null);
      return;
    }

    let alive = true;
    setPlacesStatus('loading');
    setPlacesError(null);
    loadPlacesForUser(auth.user.email).then(
      (list) => {
        if (!alive) return;
        setPlaces(list);
        setPlacesStatus('ready');
      },
      (reason: unknown) => {
        if (!alive) return;
        setPlacesError(
          reason instanceof Error ? reason.message : 'Не удалось загрузить места из базы',
        );
        setPlacesStatus('error');
      },
    );
    return () => {
      alive = false;
    };
  }, [auth.status, auth.user, refreshToken]);

  useEffect(() => {
    let alive = true;
    restoreSession().then((user) => {
      if (!alive) return;
      setAuth(
        user === null
          ? { status: 'guest', user: null, error: null }
          : { status: 'authenticated', user, error: null },
      );
    });
    return () => {
      alive = false;
    };
  }, []);

  const visible = useMemo(() => {
    const query = filters.query.trim().toLowerCase();
    const filtered = places.filter((place) => {
      if (filters.wifi && place.wifi === 0) return false;
      if (filters.outlets && place.outlets === 'none') return false;
      if (filters.quiet && place.noise > 2) return false;
      if (filters.free && place.price !== null) return false;
      if (filters.notCrowded && place.crowded > 2) return false;
      if (query !== '' && !`${place.name} ${place.address}`.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });
    return [...filtered].sort((a, b) => comparePlaces(a, b, sort));
  }, [places, filters, sort]);

  const selected = selectedId === null ? null : places.find((place) => place.id === selectedId) ?? null;
  const pendingDelete =
    pendingDeleteId === null ? null : places.find((place) => place.id === pendingDeleteId) ?? null;

  const closeDetails = useCallback(() => setSelectedId(null), []);
  const cancelEditing = useCallback(() => setEditing(null), []);

  const requestDelete = useCallback((id: string) => {
    setSelectedId(null);
    setDeleteError(null);
    setPendingDeleteId(id);
  }, []);

  const cancelDelete = useCallback(() => {
    setPendingDeleteId(null);
    setDeleteError(null);
  }, []);

  const handleLogin = useCallback((email: string, password: string) => {
    setAuth({ status: 'checking', user: null, error: null });
    void signIn(email, password).then(
      (user) => {
        setAuth({ status: 'authenticated', user, error: null });
      },
      (reason: unknown) => {
        setAuth({
          status: 'error',
          user: null,
          error: reason instanceof Error ? reason.message : 'Не удалось войти',
        });
      },
    );
  }, []);

  const handleLogout = useCallback(() => {
    setAuth((prev) => ({ ...prev, status: 'signingOut' }));
    void signOut()
      .then(() => {
        setAuth({ status: 'guest', user: null, error: null });
        setAuthScreen('login');
      })
      .catch((reason: unknown) => {
        setAuth({
          status: 'error',
          user: null,
          error: reason instanceof Error ? reason.message : 'Не удалось выйти',
        });
        setAuthScreen('login');
      });
  }, []);

  const handleAuthenticated = useCallback((user: AuthUser) => {
    setAuth({ status: 'authenticated', user, error: null });
    setAuthScreen('login');
  }, []);

  const confirmDelete = useCallback(async () => {
    if (pendingDeleteId === null || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deletePlace(pendingDeleteId);
      setPlaces((prev) => prev.filter((place) => place.id !== pendingDeleteId));
      setPendingDeleteId(null);
    } catch (reason: unknown) {
      setDeleteError(reason instanceof Error ? reason.message : 'Не удалось удалить место');
    } finally {
      setDeleting(false);
    }
  }, [pendingDeleteId, deleting]);

  const handleSave = useCallback(
    async (input: PlaceInput) => {
      if (editing === null) return;
      if (editing === 'new') {
        const created = await insertPlace(input);
        setPlaces((prev) => [...prev, created]);
      } else {
        const updated = await updatePlace(editing.id, input);
        setPlaces((prev) => prev.map((place) => (place.id === updated.id ? updated : place)));
      }
      setEditing(null);
    },
    [editing],
  );

  const countLabel =
    placesStatus !== 'ready'
      ? null
      : visible.length === places.length
        ? `${places.length} ${placesWord(places.length)}`
        : `${visible.length} из ${places.length} ${placesWord(places.length)}`;

  if (auth.status !== 'authenticated') {
    if (authScreen === 'register') {
      return <RegisterScreen onBack={() => setAuthScreen('login')} onAuthenticated={handleAuthenticated} />;
    }
    return (
      <LoginScreen
        status={auth.status}
        error={auth.error}
        onSubmit={handleLogin}
        onRegister={() => setAuthScreen('register')}
      />
    );
  }

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <h1>Где поработать</h1>
          <p className="app__subtitle">Личный список мест для работы</p>
        </div>
        <div className="app__header__actions">
          {countLabel !== null && (
            <p className="app__count" aria-live="polite">
              {countLabel}
            </p>
          )}
          {auth.user !== null && (
            <>
              <span className="auth-email" title={auth.user.email}>
                {auth.user.email}
              </span>
              <button type="button" className="btn btn--ghost" onClick={handleLogout}>
                Выйти
              </button>
            </>
          )}
          <button type="button" className="btn btn--primary" onClick={() => setEditing('new')}>
            + Добавить
          </button>
        </div>
      </header>

      {placesStatus === 'error' && (
        <div className="storage-warning" role="alert">
          <span>{placesError ?? 'Не удалось загрузить места из базы'}</span>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => setRefreshToken((token) => token + 1)}
          >
            Повторить
          </button>
        </div>
      )}

      <Filters
        value={filters}
        onChange={setFilters}
        sort={sort}
        onSortChange={setSort}
        onReset={() => setFilters(EMPTY_FILTERS)}
      />

      {placesStatus === 'loading' ? (
        <section className="empty">
          <h2>Загружаем места…</h2>
          <p>Список хранится в Supabase и обновляется после входа.</p>
        </section>
      ) : placesStatus === 'error' ? null : places.length === 0 ? (
        <section className="empty">
          <h2>Список пуст</h2>
          <p>Добавьте первое место, где вам нравится работать.</p>
          <button type="button" className="btn btn--primary" onClick={() => setEditing('new')}>
            Добавить место
          </button>
        </section>
      ) : visible.length === 0 ? (
        <section className="empty">
          <h2>Ничего не нашлось</h2>
          <p>Попробуйте снять часть фильтров.</p>
          <button type="button" className="btn btn--primary" onClick={() => setFilters(EMPTY_FILTERS)}>
            Сбросить фильтры
          </button>
        </section>
      ) : (
        <section className="grid" aria-label="Список мест">
          {visible.map((place) => (
            <PlaceCard key={place.id} place={place} onOpen={(item) => setSelectedId(item.id)} />
          ))}
        </section>
      )}

      {selected !== null && (
        <PlaceModal
          place={selected}
          onClose={closeDetails}
          onEdit={() => {
            setSelectedId(null);
            setEditing(selected);
          }}
          onDelete={() => requestDelete(selected.id)}
        />
      )}

      {editing !== null && (
        <PlaceForm
          initial={editing === 'new' ? null : editing}
          onSave={handleSave}
          onCancel={cancelEditing}
        />
      )}

      {pendingDelete !== null && (
        <Modal title="Удалить место?" onClose={cancelDelete}>
          <p className="modal__subtitle">Место {pendingDelete.name} будет удалено из списка.</p>
          {deleteError !== null && (
            <p className="field__error" role="alert">
              {deleteError}
            </p>
          )}
          <div className="actions">
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => void confirmDelete()}
              disabled={deleting}
            >
              {deleting ? 'Удаляем…' : 'Удалить'}
            </button>
            <button type="button" className="btn btn--ghost" onClick={cancelDelete} disabled={deleting}>
              Отмена
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
