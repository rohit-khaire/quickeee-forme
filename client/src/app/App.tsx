import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { BagPage } from '../pages/BagPage.tsx'
import { CheckoutPage } from '../pages/CheckoutPage.tsx'
import { CouponsPage } from '../pages/CouponsPage.tsx'
import { ProductListingPage } from '../pages/ProductListingPage.tsx'
import { SuccessPage } from '../pages/SuccessPage.tsx'
import { APP_ROUTES } from './routes.ts'

export function App() {
  return (
    <BrowserRouter>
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
