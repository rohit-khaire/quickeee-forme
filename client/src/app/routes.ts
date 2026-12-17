export const APP_ROUTES = {
  LISTING: '/',
  BAG: '/bag',
  COUPONS: '/coupons',
  CHECKOUT: '/checkout',
  SUCCESS: '/success',
} as const

export type AppRoute = (typeof APP_ROUTES)[keyof typeof APP_ROUTES]
