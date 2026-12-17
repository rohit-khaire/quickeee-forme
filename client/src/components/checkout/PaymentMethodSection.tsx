import {
  Banknote,
  Building2,
  CreditCard,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { INDIAN_BANKS, UPI_APP_OPTIONS } from '../../data/checkout.ts'
import {
  detectCardNetwork,
  formatCardNumberGroups,
  formatExpiryInput,
  isCodEligible,
  type PaymentFieldErrors,
} from '../../services/paymentService.ts'
import type {
  CheckoutPaymentFormState,
  PaymentMethod,
  UpiApp,
} from '../../types/checkout.ts'
import { formatInrFromPaise } from '../../utils/currency.ts'

interface PaymentMethodSectionProps {
  form: CheckoutPaymentFormState
  errors: PaymentFieldErrors
  finalPayablePaise: number
  disabled?: boolean
  onSelectMethod: (method: PaymentMethod) => void
  onSelectUpiApp: (app: UpiApp) => void
  onChangeUpiId: (upiId: string) => void
  onChangeCardField: (
    field: 'cardholderName' | 'cardNumber' | 'expiry' | 'cvv',
    value: string,
  ) => void
  onSelectBank: (bankCode: string) => void
}

const INPUT_BASE =
  'h-11 w-full border bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]'
const BORDER_DEFAULT = 'border-[var(--color-border)] focus:border-[var(--color-ink)]'
const BORDER_ERROR = 'border-[var(--color-accent)] focus:border-[var(--color-accent)]'

export function PaymentMethodSection({
  form,
  errors,
  finalPayablePaise,
  disabled = false,
  onSelectMethod,
  onSelectUpiApp,
  onChangeUpiId,
  onChangeCardField,
  onSelectBank,
}: PaymentMethodSectionProps) {
  const codAllowed = isCodEligible(finalPayablePaise)
  const detectedNetwork = detectCardNetwork(form.card.cardNumber)
  const popularBanks = INDIAN_BANKS.filter((bank) => bank.isPopular)
  const selectedUpiOption = UPI_APP_OPTIONS.find(
    (opt) => opt.id === form.upi.app,
  )

  return (
    <section
      aria-labelledby="checkout-payment-heading"
      className="space-y-5 border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6"
    >
      <div className="space-y-3 border-b border-[var(--color-border)] pb-4">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="checkout-payment-heading"
            className="font-editorial text-xl font-normal text-[var(--color-ink)] sm:text-2xl"
          >
            Payment method
          </h2>
          <span className="border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-muted)]">
            Simulated checkout
          </span>
        </div>

        <p className="flex items-start gap-2 border border-[var(--color-border)] bg-[var(--color-canvas)] p-3 text-xs text-[var(--color-muted)]">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]"
            aria-hidden="true"
          />
          <span>
            Everything is simulated locally. Never enter real card or banking
            credentials; no payment details are transmitted or stored.
          </span>
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label="Choose a payment method"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
      >
        <button
          type="button"
          role="radio"
          aria-checked={form.method === 'upi'}
          disabled={disabled}
          onClick={() => onSelectMethod('upi')}
          className={`flex min-h-11 flex-col items-start justify-center gap-1 border p-3 text-left transition-colors ${
            form.method === 'upi'
              ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-canvas)]'
              : 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:border-[var(--color-ink)]'
          }`}
        >
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          <span className="text-xs font-medium">UPI</span>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={form.method === 'card'}
          disabled={disabled}
          onClick={() => onSelectMethod('card')}
          className={`flex min-h-11 flex-col items-start justify-center gap-1 border p-3 text-left transition-colors ${
            form.method === 'card'
              ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-canvas)]'
              : 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:border-[var(--color-ink)]'
          }`}
        >
          <CreditCard className="h-4 w-4" aria-hidden="true" />
          <span className="text-xs font-medium">Card</span>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={form.method === 'netbanking'}
          disabled={disabled}
          onClick={() => onSelectMethod('netbanking')}
          className={`flex min-h-11 flex-col items-start justify-center gap-1 border p-3 text-left transition-colors ${
            form.method === 'netbanking'
              ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-canvas)]'
              : 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:border-[var(--color-ink)]'
          }`}
        >
          <Building2 className="h-4 w-4" aria-hidden="true" />
          <span className="text-xs font-medium">Netbanking</span>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={form.method === 'cod'}
          aria-disabled={!codAllowed}
          disabled={disabled || !codAllowed}
          onClick={() => {
            if (codAllowed) {
              onSelectMethod('cod')
            }
          }}
          className={`flex min-h-11 flex-col items-start justify-center gap-1 border p-3 text-left transition-colors ${
            !codAllowed
              ? 'cursor-not-allowed border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-muted)] opacity-60'
              : form.method === 'cod'
                ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-canvas)]'
                : 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:border-[var(--color-ink)]'
          }`}
        >
          <Banknote className="h-4 w-4" aria-hidden="true" />
          <span className="text-xs font-medium">Cash on delivery</span>
        </button>
      </div>

      {!codAllowed ? (
        <p className="tabular-nums text-xs text-[var(--color-muted)]">
          Cash on delivery is available only for orders strictly below ₹5,000
          (current payable: {formatInrFromPaise(finalPayablePaise)}).
        </p>
      ) : null}

      {form.method === 'upi' ? (
        <div className="space-y-4 border-t border-[var(--color-border)] pt-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--color-ink)]">
              Choose UPI app or enter ID manually
            </p>
            <div
              role="group"
              aria-label="UPI apps"
              className="grid grid-cols-2 gap-2 sm:grid-cols-4"
            >
              {UPI_APP_OPTIONS.map((opt) => {
                const isSelected = form.upi.app === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={disabled}
                    onClick={() => onSelectUpiApp(opt.id)}
                    className={`min-h-11 border px-3 text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-[var(--color-accent)] bg-[var(--color-canvas)] text-[var(--color-ink)]'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {opt.name}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="checkout-upi-id"
              className="block text-xs font-medium text-[var(--color-ink)]"
            >
              UPI ID <span className="text-[var(--color-accent)]">*</span>
            </label>
            <input
              id="checkout-upi-id"
              type="text"
              autoComplete="off"
              disabled={disabled}
              value={form.upi.upiId}
              placeholder={selectedUpiOption?.handleHint ?? 'username@provider'}
              aria-invalid={Boolean(errors.upiId)}
              aria-describedby={
                errors.upiId ? 'checkout-upi-err' : 'checkout-upi-hint'
              }
              onChange={(e) => onChangeUpiId(e.target.value)}
              className={`${INPUT_BASE} ${
                errors.upiId ? BORDER_ERROR : BORDER_DEFAULT
              }`}
            />
            <p
              id="checkout-upi-hint"
              className="text-[11px] text-[var(--color-muted)]"
            >
              Format: username@provider (use <code>fail@upi</code> to simulate a
              declined payment).
            </p>
            {errors.upiId ? (
              <p
                id="checkout-upi-err"
                role="alert"
                className="text-xs text-[var(--color-accent)]"
              >
                {errors.upiId}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {form.method === 'card' ? (
        <div className="grid grid-cols-1 gap-4 border-t border-[var(--color-border)] pt-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <label
              htmlFor="checkout-card-holder"
              className="block text-xs font-medium text-[var(--color-ink)]"
            >
              Cardholder name{' '}
              <span className="text-[var(--color-accent)]">*</span>
            </label>
            <input
              id="checkout-card-holder"
              type="text"
              autoComplete="cc-name"
              disabled={disabled}
              value={form.card.cardholderName}
              placeholder="Name on card"
              aria-invalid={Boolean(errors.cardholderName)}
              aria-describedby={
                errors.cardholderName ? 'checkout-card-holder-err' : undefined
              }
              onChange={(e) =>
                onChangeCardField('cardholderName', e.target.value)
              }
              className={`${INPUT_BASE} ${
                errors.cardholderName ? BORDER_ERROR : BORDER_DEFAULT
              }`}
            />
            {errors.cardholderName ? (
              <p
                id="checkout-card-holder-err"
                role="alert"
                className="text-xs text-[var(--color-accent)]"
              >
                {errors.cardholderName}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="checkout-card-number"
                className="block text-xs font-medium text-[var(--color-ink)]"
              >
                Card number{' '}
                <span className="text-[var(--color-accent)]">*</span>
              </label>
              {detectedNetwork ? (
                <span
                  data-testid="card-network-badge"
                  className="border border-[var(--color-border)] bg-[var(--color-canvas)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-ink)]"
                >
                  {detectedNetwork}
                </span>
              ) : null}
            </div>
            <input
              id="checkout-card-number"
              type="text"
              inputMode="numeric"
              autoComplete="cc-number"
              maxLength={23}
              disabled={disabled}
              value={form.card.cardNumber}
              placeholder="0000 0000 0000 0000"
              aria-invalid={Boolean(errors.cardNumber)}
              aria-describedby={
                errors.cardNumber ? 'checkout-card-number-err' : undefined
              }
              onChange={(e) =>
                onChangeCardField(
                  'cardNumber',
                  formatCardNumberGroups(e.target.value),
                )
              }
              className={`tabular-nums ${INPUT_BASE} ${
                errors.cardNumber ? BORDER_ERROR : BORDER_DEFAULT
              }`}
            />
            {errors.cardNumber ? (
              <p
                id="checkout-card-number-err"
                role="alert"
                className="text-xs text-[var(--color-accent)]"
              >
                {errors.cardNumber}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="checkout-card-expiry"
              className="block text-xs font-medium text-[var(--color-ink)]"
            >
              Expiry (MM/YY){' '}
              <span className="text-[var(--color-accent)]">*</span>
            </label>
            <input
              id="checkout-card-expiry"
              type="text"
              inputMode="numeric"
              autoComplete="cc-exp"
              maxLength={5}
              disabled={disabled}
              value={form.card.expiry}
              placeholder="MM/YY"
              aria-invalid={Boolean(errors.expiry)}
              aria-describedby={
                errors.expiry ? 'checkout-card-expiry-err' : undefined
              }
              onChange={(e) =>
                onChangeCardField('expiry', formatExpiryInput(e.target.value))
              }
              className={`tabular-nums ${INPUT_BASE} ${
                errors.expiry ? BORDER_ERROR : BORDER_DEFAULT
              }`}
            />
            {errors.expiry ? (
              <p
                id="checkout-card-expiry-err"
                role="alert"
                className="text-xs text-[var(--color-accent)]"
              >
                {errors.expiry}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="checkout-card-cvv"
              className="block text-xs font-medium text-[var(--color-ink)]"
            >
              CVV <span className="text-[var(--color-accent)]">*</span>
            </label>
            <input
              id="checkout-card-cvv"
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              maxLength={4}
              disabled={disabled}
              value={form.card.cvv}
              placeholder="3 or 4 digits"
              aria-invalid={Boolean(errors.cvv)}
              aria-describedby={
                errors.cvv ? 'checkout-card-cvv-err' : undefined
              }
              onChange={(e) =>
                onChangeCardField(
                  'cvv',
                  e.target.value.replace(/\D/g, '').slice(0, 4),
                )
              }
              className={`tabular-nums ${INPUT_BASE} ${
                errors.cvv ? BORDER_ERROR : BORDER_DEFAULT
              }`}
            />
            {errors.cvv ? (
              <p
                id="checkout-card-cvv-err"
                role="alert"
                className="text-xs text-[var(--color-accent)]"
              >
                {errors.cvv}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {form.method === 'netbanking' ? (
        <div className="space-y-4 border-t border-[var(--color-border)] pt-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--color-ink)]">
              Popular banks
            </p>
            <div
              role="group"
              aria-label="Popular Indian banks"
              className="grid grid-cols-2 gap-2"
            >
              {popularBanks.map((bank) => {
                const isSelected = form.netbanking.bankCode === bank.code
                return (
                  <button
                    key={bank.code}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={disabled}
                    onClick={() => onSelectBank(bank.code)}
                    className={`min-h-11 border px-3 text-left text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-[var(--color-accent)] bg-[var(--color-canvas)] text-[var(--color-ink)]'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-ink)]'
                    }`}
                  >
                    {bank.name}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="checkout-netbanking-bank"
              className="block text-xs font-medium text-[var(--color-ink)]"
            >
              All supported banks{' '}
              <span className="text-[var(--color-accent)]">*</span>
            </label>
            <select
              id="checkout-netbanking-bank"
              disabled={disabled}
              value={form.netbanking.bankCode}
              aria-invalid={Boolean(errors.bankCode)}
              aria-describedby={
                errors.bankCode ? 'checkout-bank-err' : undefined
              }
              onChange={(e) => onSelectBank(e.target.value)}
              className={`min-h-11 w-full border bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] ${
                errors.bankCode ? BORDER_ERROR : BORDER_DEFAULT
              }`}
            >
              <option value="">Select your bank</option>
              {INDIAN_BANKS.map((bank) => (
                <option key={bank.code} value={bank.code}>
                  {bank.name}
                </option>
              ))}
            </select>
            {errors.bankCode ? (
              <p
                id="checkout-bank-err"
                role="alert"
                className="text-xs text-[var(--color-accent)]"
              >
                {errors.bankCode}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {form.method === 'cod' ? (
        <div className="space-y-2 border-t border-[var(--color-border)] pt-4">
          <p className="text-sm text-[var(--color-ink)]">
            Pay in cash or via UPI QR upon doorstep delivery.
          </p>
          <p className="tabular-nums text-xs text-[var(--color-muted)]">
            Eligible for your order of {formatInrFromPaise(finalPayablePaise)}{' '}
            (under the ₹5,000 COD limit).
          </p>
          {errors.cod ? (
            <p role="alert" className="text-xs text-[var(--color-accent)]">
              {errors.cod}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
