'use client';

import React, { useCallback, useMemo } from 'react';
import NextLink from 'next/link';
import {
  useParams as useNextParams,
  usePathname,
  useRouter,
  useSearchParams as useNextSearchParams,
} from 'next/navigation';

export interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string | { pathname?: string; search?: string };
  replace?: boolean;
  prefetch?: boolean;
  children?: React.ReactNode;
}

function resolveHref(to: LinkProps['to']): string {
  if (typeof to === 'string') return to;
  return `${to.pathname || ''}${to.search || ''}`;
}

export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ to, replace, prefetch, ...rest }, ref) => (
    <NextLink ref={ref} href={resolveHref(to)} replace={replace} prefetch={prefetch} {...rest} />
  )
);
Link.displayName = 'Link';

export interface NavLinkProps extends Omit<LinkProps, 'className'> {
  className?: string | ((props: { isActive: boolean }) => string);
  end?: boolean;
}

export const NavLink = React.forwardRef<HTMLAnchorElement, NavLinkProps>(
  ({ to, className, end, ...rest }, ref) => {
    const pathname = usePathname() || '/';
    const href = resolveHref(to).split('?')[0].split('#')[0];
    const isActive = end ? pathname === href : pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
    const cls = typeof className === 'function' ? className({ isActive }) : className;
    return <Link ref={ref} to={to} className={cls} aria-current={isActive ? 'page' : undefined} {...rest} />;
  }
);
NavLink.displayName = 'NavLink';

export function useNavigate() {
  const router = useRouter();
  return useCallback(
    (to: string | number, opts?: { replace?: boolean }) => {
      if (typeof to === 'number') {
        if (to < 0) router.back();
        else router.forward();
        return;
      }
      if (opts?.replace) router.replace(to);
      else router.push(to);
    },
    [router]
  );
}

export function useLocation() {
  const pathname = usePathname() || '/';
  const searchParams = useNextSearchParams();
  const search = useMemo(() => {
    const s = searchParams?.toString() || '';
    return s ? `?${s}` : '';
  }, [searchParams]);
  return { pathname, search, hash: '', state: null, key: pathname };
}

export function useParams<T extends Record<string, string | undefined> = Record<string, string | undefined>>(): T {
  const params = useNextParams();
  return (params || {}) as T;
}

export function useSearchParams(): [URLSearchParams, (next: URLSearchParams | Record<string, string>, opts?: { replace?: boolean }) => void] {
  const nextParams = useNextSearchParams();
  const router = useRouter();
  const pathname = usePathname() || '/';
  const current = useMemo(() => new URLSearchParams(nextParams?.toString() || ''), [nextParams]);

  const setParams = useCallback(
    (next: URLSearchParams | Record<string, string>, opts?: { replace?: boolean }) => {
      const sp = next instanceof URLSearchParams ? next : new URLSearchParams(next);
      const qs = sp.toString();
      const url = qs ? `${pathname}?${qs}` : pathname;
      if (opts?.replace) router.replace(url, { scroll: false });
      else router.push(url, { scroll: false });
    },
    [pathname, router]
  );

  return [current, setParams];
}
