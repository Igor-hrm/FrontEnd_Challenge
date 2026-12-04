export const authBackgroundStorageKey = 'kurio:auth-background:v1';

export function readAuthBackgroundPath() {
  if (typeof window === 'undefined') return '/';

  try {
    const savedPath = window.sessionStorage.getItem(authBackgroundStorageKey) ?? '/';
    const background = new URL(savedPath, window.location.origin);
    if (background.origin !== window.location.origin) return '/';
    background.searchParams.delete('__auth_background');
    if (background.pathname === '/entrar' || background.pathname === '/cadastro') return '/';
    return `${background.pathname}${background.search}${background.hash}`;
  } catch {
    return '/';
  }
}

export function readAuthBackgroundUrl() {
  if (typeof window === 'undefined') return '/?__auth_background=1';

  const background = new URL(readAuthBackgroundPath(), window.location.origin);
  background.searchParams.set('__auth_background', '1');
  return `${background.pathname}${background.search}${background.hash}`;
}
