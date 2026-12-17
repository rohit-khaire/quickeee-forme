import { AlertCircle, ArrowLeft, Loader2, Lock, ShoppingBag } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { APP_ROUTES } from '../app/routes.ts'
import { CheckoutProgress } from '../components/checkout/CheckoutProgress.tsx'
import { CheckoutSummaryPanel } from '../components/checkout/CheckoutSummaryPanel.tsx'
import { DeliveryAddressSection } from '../components/checkout/DeliveryAddressSection.tsx'
import { PaymentMethodSection } from '../components/checkout/PaymentMethodSection.tsx'
import { StoreLayout } from '../components/layout/StoreLayout.tsx'
import {
  DEFAULT_DEMO_ADDRESS,
  SAVED_ADDRESS_PRESETS,
} from '../data/checkout.ts'
import { PRODUCTS } from '../data/products.ts'
import {
  type AddressFieldErrors,
  isCodEligible,
  type PaymentFieldErrors,
  processMockPayment,
  validateDeliveryAddress,
  validatePaymentMethod,
} from '../services/paymentService.ts'
import {
  calculateOrderSummary,
  resolveBagLines,
} from '../services/pricingService.ts'
import { useBagStore } from '../store/useBagStore.ts'
import type {
  CheckoutPaymentFormState,
  DeliveryAddress,
  PaymentMethod,
  UpiApp,
} from '../types/checkout.ts'
import { formatInrFromPaise } from '../utils/currency.ts'

interface CheckoutPageProps {
  paymentDelayMs?: number
  referenceDate?: Date
}

const EMPTY_ADDRESS: DeliveryAddress = {
  fullName: '',
  mobile: '',
  house: '',
  street: '',
  landmark: '',
  city: '',
  state: '',
  pinCode: '',
}

const INITIAL_PAYMENT_FORM: CheckoutPaymentFormState = {
  method: 'upi',
  upi: {
    app: 'gpay',
    upiId: '',
  },
  card: {
    cardholderName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  },
  netbanking: {
    bankCode: '',
  },
}

export function CheckoutPage({
  paymentDelayMs = 600,
  referenceDate,
}: CheckoutPageProps) {
  const navigate = useNavigate()
  const bagItems = useBagStore((state) => state.items)
  const activeCouponCode = useBagStore((state) => state.activeCouponCode)
  const setLastOrder = useBagStore((state) => state.setLastOrder)

  const lines = resolveBagLines(bagItems, PRODUCTS)
  const summary = calculateOrderSummary(bagItems, PRODUCTS, {
    activeCouponCode,
    referenceDate,
  })

  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(
    SAVED_ADDRESS_PRESETS[0]?.id ?? null,
  )
  const [address, setAddress] = useState<DeliveryAddress>(DEFAULT_DEMO_ADDRESS)
  const [addressErrors, setAddressErrors] = useState<AddressFieldErrors>({})

  const [paymentForm, setPaymentForm] =
    useState<CheckoutPaymentFormState>(INITIAL_PAYMENT_FORM)
  const [paymentErrors, setPaymentErrors] = useState<PaymentFieldErrors>({})

  const [isProcessing, setIsProcessing] = useState(false)
  const [transactionError, setTransactionError] = useState<string | null>(null)
  const submittingRef = useRef(false)

  const codEligible = isCodEligible(summary.finalPayablePaise)
  const codBlockedOnSelection =
    paymentForm.method === 'cod' && !codEligible
      ? 'Cash on delivery is unavailable for orders of ₹5,000 or more. Choose UPI, Card, or Netbanking.'
      : null

  const handleSelectPreset = (presetId: string) => {
    const found = SAVED_ADDRESS_PRESETS.find((p) => p.id === presetId)
    if (!found) {
      return
    }
    setSelectedPresetId(found.id)
    setAddress({ ...found.address })
    setAddressErrors({})
  }

  const handleStartNewAddress = () => {
    setSelectedPresetId(null)
    setAddress({ ...EMPTY_ADDRESS })
    setAddressErrors({})
  }

  const handleAddressChange = (field: keyof DeliveryAddress, value: string) => {
    setAddress((prev) => ({ ...prev, [field]: value }))
    if (addressErrors[field]) {
      setAddressErrors((prev) => ({ ...prev, [field]: undefined }))
    }
    if (transactionError) {
      setTransactionError(null)
    }
  }

  const handleSelectMethod = (method: PaymentMethod) => {
    setPaymentForm((prev) => ({ ...prev, method }))
    setPaymentErrors({})
    setTransactionError(null)
  }

  const handleSelectUpiApp = (app: UpiApp) => {
    setPaymentForm((prev) => ({
      ...prev,
      method: 'upi',
      upi: { ...prev.upi, app },
    }))
    setPaymentErrors((prev) => ({ ...prev, upiId: undefined }))
    setTransactionError(null)
  }

  const handleChangeUpiId = (upiId: string) => {
    setPaymentForm((prev) => ({
      ...prev,
      upi: { ...prev.upi, upiId },
    }))
    if (paymentErrors.upiId) {
      setPaymentErrors((prev) => ({ ...prev, upiId: undefined }))
    }
    if (transactionError) {
      setTransactionError(null)
    }
  }

  const handleChangeCardField = (
    field: 'cardholderName' | 'cardNumber' | 'expiry' | 'cvv',
    value: string,
  ) => {
    setPaymentForm((prev) => ({
      ...prev,
      card: { ...prev.card, [field]: value },
    }))
    if (paymentErrors[field]) {
      setPaymentErrors((prev) => ({ ...prev, [field]: undefined }))
    }
    if (transactionError) {
      setTransactionError(null)
    }
  }

  const handleSelectBank = (bankCode: string) => {
    setPaymentForm((prev) => ({
      ...prev,
      netbanking: { bankCode },
    }))
    if (paymentErrors.bankCode) {
      setPaymentErrors((prev) => ({ ...prev, bankCode: undefined }))
    }
    if (transactionError) {
      setTransactionError(null)
    }
  }

  const handlePaySubmit = async () => {
    if (submittingRef.current || isProcessing) {
      return
    }
    if (lines.length === 0 || summary.totalQuantity <= 0) {
      return
    }

    const currentDate = referenceDate ?? new Date()
    const addrCheck = validateDeliveryAddress(address)
    const payCheck = validatePaymentMethod(
      paymentForm,
      summary.finalPayablePaise,
      currentDate,
    )

    if (!addrCheck.valid || !payCheck.valid) {
      setAddressErrors(addrCheck.errors)
      setPaymentErrors(payCheck.errors)
      setTransactionError(
        'Please review the highlighted delivery address and payment fields.',
      )
      return
    }

    submittingRef.current = true
    setIsProcessing(true)
    setAddressErrors({})
    setPaymentErrors({})
    setTransactionError(null)

    try {
      const result = await processMockPayment({
        address,
        paymentForm,
        lines,
        summary,
        delayMs: paymentDelayMs,
        referenceDate: currentDate,
      })

      if (!result.ok) {
        if (result.addressErrors) setAddressErrors(result.addressErrors)
        if (result.paymentErrors) setPaymentErrors(result.paymentErrors)
        setTransactionError(result.error)
        return
      }

      // Clear sensitive ephemeral payment inputs immediately before navigating
      setPaymentForm(INITIAL_PAYMENT_FORM)
      setLastOrder(result.order)
      navigate(APP_ROUTES.SUCCESS)
    } finally {
      submittingRef.current = false
      setIsProcessing(false)
    }
  }

  const payableLabel = formatInrFromPaise(summary.finalPayablePaise)

  return (
    <StoreLayout
      bagSubtotalPaise={summary.sellingSubtotalPaise}
      totalBagQuantity={summary.totalQuantity}
      showListingControls={false}
    >
      <section
        aria-label="Checkout"
        className={`mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-10 ${
          lines.length > 0 ? 'pb-28 lg:pb-10' : ''
        }`}
      >
        <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <CheckoutProgress />
            <h1 className="font-editorial text-3xl font-normal tracking-tight text-[var(--color-ink)] sm:text-4xl">
              Checkout
            </h1>
          </div>

          <Link
            to={APP_ROUTES.BAG}
            className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-medium text-[var(--color-ink)] transition-colors hover:text-[var(--color-accent)] sm:self-auto"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to bag</span>
          </Link>
        </div>

        {lines.length === 0 ? (
          <div className="border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-14 text-center sm:px-10 sm:py-16">
            <div className="mx-auto max-w-md space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)]">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h2 className="font-editorial text-2xl font-normal text-[var(--color-ink)]">
                  Your bag is empty
                </h2>
                <p className="text-sm text-[var(--color-muted)]">
                  Add items to your bag before proceeding to checkout and payment.
                </p>
              </div>
              <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
                <Link
                  to={APP_ROUTES.BAG}
                  className="inline-flex min-h-11 items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface)] px-5 text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-ink)]"
                >
                  Return to bag
                </Link>
                <Link
                  to={APP_ROUTES.LISTING}
                  className="inline-flex min-h-11 items-center justify-center bg-[var(--color-ink)] px-5 text-sm font-medium text-[var(--color-canvas)] hover:bg-[var(--color-accent)]"
                >
                  Explore collection
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div
              aria-live="polite"
              className="sr-only"
            >
              {isProcessing ? 'Processing simulated payment' : ''}
            </div>

            {transactionError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 border border-[var(--color-accent)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-ink)]"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]"
                  aria-hidden="true"
                />
                <p>{transactionError}</p>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <DeliveryAddressSection
                  address={address}
                  errors={addressErrors}
                  selectedPresetId={selectedPresetId}
                  disabled={isProcessing}
                  onSelectPreset={handleSelectPreset}
                  onStartNewAddress={handleStartNewAddress}
                  onChangeField={handleAddressChange}
                />

                <PaymentMethodSection
                  form={paymentForm}
                  errors={paymentErrors}
                  finalPayablePaise={summary.finalPayablePaise}
                  disabled={isProcessing}
                  onSelectMethod={handleSelectMethod}
                  onSelectUpiApp={handleSelectUpiApp}
                  onChangeUpiId={handleChangeUpiId}
                  onChangeCardField={handleChangeCardField}
                  onSelectBank={handleSelectBank}
                />
              </div>

              <aside
                aria-label="Order summary"
                className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start"
              >
                <CheckoutSummaryPanel
                  lines={lines}
                  summary={summary}
                  isProcessing={isProcessing}
                  payDisabledReason={codBlockedOnSelection}
                  onSubmitPayment={handlePaySubmit}
                />
              </aside>
            </div>

            {/* Sticky mobile summary & pay bar */}
            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 lg:hidden">
              <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
                <div className="tabular-nums">
                  <p className="text-[11px] text-[var(--color-muted)]">
                    Final payable
                  </p>
                  <p className="text-base font-semibold text-[var(--color-ink)]">
                    {payableLabel}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isProcessing || codBlockedOnSelection !== null}
                  onClick={handlePaySubmit}
                  className="inline-flex min-h-11 items-center justify-center gap-2 bg-[var(--color-ink)] px-5 text-sm font-medium text-[var(--color-canvas)] transition-colors hover:bg-[var(--color-accent)] disabled:cursor-not-allowed disabled:bg-[var(--color-muted)]"
                >
                  {isProcessing ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      <span className="tabular-nums">Pay {payableLabel}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </StoreLayout>
  )
}
