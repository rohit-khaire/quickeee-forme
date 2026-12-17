import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { BagPage } from '../pages/BagPage.tsx'
import { CheckoutPage } from '../pages/CheckoutPage.tsx'
import { CouponsPage } from '../pages/CouponsPage.tsx'
import { ProductListingPage } from '../pages/ProductListingPage.tsx'
import { SuccessPage } from '../pages/SuccessPage.tsx'
import { APP_ROUTES } from './routes.ts'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  return null
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path={APP_ROUTES.LISTING} element={<ProductListingPage />} />
        <Route path={APP_ROUTES.BAG} element={<BagPage />} />
        <Route path={APP_ROUTES.COUPONS} element={<CouponsPage />} />
        <Route path={APP_ROUTES.CHECKOUT} element={<CheckoutPage />} />
        <Route path={APP_ROUTES.SUCCESS} element={<SuccessPage />} />
        <Route path="*" element={<ProductListingPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
