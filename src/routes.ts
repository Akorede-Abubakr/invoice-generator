// Shared with vite.config.ts, which serves the app only for these paths. Any other
// address returns a plain 404, so the browser shows its own "not found" screen.
export const PAGE_TITLES = {
  '/': 'Invoice & Receipt Generator',
  '/features': 'Features',
  '/business': "Who it's for",
  '/guide': 'Invoice or receipt?',
  '/faq': 'Questions and answers',
  '/verify': 'Check a receipt',
  '/register': 'Create your account',
  '/sign-in': 'Sign in',
  '/dashboard': 'Dashboard',
  '/dashboard/profile': 'Your profile',
  '/dashboard/invoice': 'New invoice',
  '/dashboard/receipt': 'New receipt',
  '/dashboard/receipts': 'All receipts',
  '/dashboard/settings': 'Settings',
} as const

export type PagePath = keyof typeof PAGE_TITLES

export function fullTitle(path: PagePath): string {
  return path === '/' ? PAGE_TITLES['/'] : `${PAGE_TITLES[path]} | ${PAGE_TITLES['/']}`
}
