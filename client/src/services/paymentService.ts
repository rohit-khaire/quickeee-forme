import { INDIAN_BANKS, UPI_APP_OPTIONS } from '../data/checkout.ts'
import {
  type CardNetwork,
  type CheckoutPaymentFormState,
  type DeliveryAddress,
  DeliveryAddressSchema,
  type OrderSnapshot,
  OrderSnapshotSchema,
} from '../types/checkout.ts'
import { formatInrFromPaise } from '../utils/currency.ts'
import {
  COD_MAX_PAYABLE_EXCLUSIVE_PAISE,
  type OrderSummary,
  type ResolvedBagLine,
} from './pricingService.ts'

export type AddressFieldErrors = Partial<Record<keyof DeliveryAddress, string>>

export interface AddressValidationResult {
  valid: boolean
  address: DeliveryAddress | null
  errors: AddressFieldErrors
}

export interface PaymentFieldErrors {
  upiId?: string
  cardholderName?: string
  cardNumber?: string
  expiry?: string
  cvv?: string
  bankCode?: string
  cod?: string
}

export interface PaymentValidationResult {
  valid: boolean
  errors: PaymentFieldErrors
  safeDisplayLabel: string
}

export type MockPaymentTransactionResult =
  | {
      ok: true
      order: OrderSnapshot
    }
  | {
      ok: false
      error: string
      addressErrors?: AddressFieldErrors
      paymentErrors?: PaymentFieldErrors
    }

const UPI_ID_REGEX = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/

export function validateDeliveryAddress(
  rawAddress: DeliveryAddress,
): AddressValidationResult {
  const parsed = DeliveryAddressSchema.safeParse(rawAddress)
  if (parsed.success) {
    return {
      valid: true,
      address: parsed.data,
      errors: {},
    }
  }

  const errors: AddressFieldErrors = {}
  for (const issue of parsed.error.issues) {
    const field = issue.path[0] as keyof DeliveryAddress | undefined
    if (field && !errors[field]) {
      errors[field] = issue.message
    }
  }

  return {
    valid: false,
    address: null,
    errors,
  }
}

export function isCodEligible(finalPayablePaise: number): boolean {
  return (
    finalPayablePaise > 0 && finalPayablePaise < COD_MAX_PAYABLE_EXCLUSIVE_PAISE
  )
}

export function stripNonDigits(raw: string): string {
  return raw.replace(/\D/g, '')
}

export function formatCardNumberGroups(raw: string): string {
  const digits = stripNonDigits(raw).slice(0, 19)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim()
}

export function formatExpiryInput(raw: string): string {
  const digits = stripNonDigits(raw).slice(0, 4)
  if (digits.length <= 2) {
    return digits
  }
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function detectCardNetwork(rawCardNumber: string): CardNetwork | null {
  const digits = stripNonDigits(rawCardNumber)
  if (digits.length === 0) {
    return null
  }

  // RuPay prefixes checked before Visa/Mastercard generic digits
  if (/^(508|60|65|81|82)/.test(digits)) {
    return 'RuPay'
  }

  if (digits.startsWith('4')) {
    return 'Visa'
  }

  if (/^5[1-5]/.test(digits)) {
    return 'Mastercard'
  }

  if (digits.length >= 4) {
    const prefix4 = Number(digits.slice(0, 4))
    if (prefix4 >= 2221 && prefix4 <= 2720) {
      return 'Mastercard'
    }
  }

  return null
}

export function passesLuhnCheck(rawCardNumber: string): boolean {
  const digits = stripNonDigits(rawCardNumber)
  if (digits.length < 13 || digits.length > 19) {
    return false
  }

  let sum = 0
  let shouldDouble = false

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    const ch = digits[i]
    if (!ch) {
      return false
    }
    let digit = Number(ch)
    if (shouldDouble) {
      digit *= 2
      if (digit > 9) {
        digit -= 9
      }
    }
    sum += digit
    shouldDouble = !shouldDouble
  }

  return sum % 10 === 0
}

export function validateCardExpiry(
  expiry: string,
  referenceDate: Date = new Date(),
): { valid: boolean; error?: string } {
  const trimmed = expiry.trim()
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(trimmed)
  if (!match) {
    return { valid: false, error: 'Enter expiry in MM/YY format.' }
  }

  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  const currentYear = referenceDate.getUTCFullYear()
  const currentMonth = referenceDate.getUTCMonth() + 1

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return { valid: false, error: 'Card has expired.' }
  }

  return { valid: true }
}

export function validatePaymentMethod(
  form: CheckoutPaymentFormState,
  finalPayablePaise: number,
  referenceDate: Date = new Date(),
): PaymentValidationResult {
  const errors: PaymentFieldErrors = {}

  switch (form.method) {
    case 'upi': {
      const upiId = form.upi.upiId.trim()
      if (upiId.length === 0) {
        errors.upiId = 'Enter your UPI ID (e.g. name@okicici).'
      } else if (!UPI_ID_REGEX.test(upiId)) {
        errors.upiId = 'Enter a valid UPI ID such as username@provider.'
      }

      const appMeta = UPI_APP_OPTIONS.find((opt) => opt.id === form.upi.app)
      const label =
        appMeta && appMeta.id !== 'manual' ? `UPI · ${appMeta.name}` : 'UPI'

      return {
        valid: Object.keys(errors).length === 0,
        errors,
        safeDisplayLabel: label,
      }
    }

    case 'card': {
      const holder = form.card.cardholderName.trim()
      if (holder.length < 2) {
        errors.cardholderName = 'Enter the cardholder name.'
      }

      const cardDigits = stripNonDigits(form.card.cardNumber)
      if (cardDigits.length === 0) {
        errors.cardNumber = 'Enter a card number.'
      } else if (!passesLuhnCheck(cardDigits)) {
        errors.cardNumber = 'Enter a valid card number.'
      }

      const expiryCheck = validateCardExpiry(form.card.expiry, referenceDate)
      if (!expiryCheck.valid) {
        errors.expiry = expiryCheck.error
      }

      const cvvDigits = stripNonDigits(form.card.cvv)
      if (cvvDigits.length < 3 || cvvDigits.length > 4) {
        errors.cvv = 'Enter a valid 3- or 4-digit CVV.'
      }

      const network = detectCardNetwork(cardDigits)
      const safeDisplayLabel = network ? `Card · ${network}` : 'Card'

      return {
        valid: Object.keys(errors).length === 0,
        errors,
        safeDisplayLabel,
      }
    }

    case 'netbanking': {
      const bank = INDIAN_BANKS.find(
        (b) => b.code === form.netbanking.bankCode,
      )
      if (!bank) {
        errors.bankCode = 'Select a bank to continue with net banking.'
      }

      return {
        valid: Object.keys(errors).length === 0,
        errors,
        safeDisplayLabel: bank ? `Net banking · ${bank.name}` : 'Net banking',
      }
    }

    case 'cod': {
      if (!isCodEligible(finalPayablePaise)) {
        errors.cod = `Cash on delivery is available only for orders below ₹5,000 (current payable: ${formatInrFromPaise(finalPayablePaise)}).`
      }

      return {
        valid: Object.keys(errors).length === 0,
        errors,
        safeDisplayLabel: 'Cash on delivery',
      }
    }
  }
}

export function generateMockOrderId(referenceDate: Date = new Date()): string {
  const y = referenceDate.getUTCFullYear()
  const m = String(referenceDate.getUTCMonth() + 1).padStart(2, '0')
  const d = String(referenceDate.getUTCDate()).padStart(2, '0')
  const suffix = String(Math.floor(1000 + Math.random() * 9000))
  return `FRM-${y}${m}${d}-${suffix}`
}

const deliveryDateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

export function computeEstimatedDeliveryLabel(
  referenceDate: Date = new Date(),
): string {
  const eta = new Date(referenceDate.getTime() + 4 * 24 * 60 * 60 * 1000)
  return deliveryDateFormatter.format(eta)
}

export interface ProcessMockPaymentArgs {
  address: DeliveryAddress
  paymentForm: CheckoutPaymentFormState
  lines: readonly ResolvedBagLine[]
  summary: OrderSummary
  delayMs?: number
  referenceDate?: Date
  orderId?: string
}

export async function processMockPayment({
  address,
  paymentForm,
  lines,
  summary,
  delayMs = 600,
  referenceDate = new Date(),
  orderId,
}: ProcessMockPaymentArgs): Promise<MockPaymentTransactionResult> {
  if (summary.totalQuantity <= 0 || lines.length === 0) {
    return {
      ok: false,
      error: 'Your bag is empty. Add items before attempting payment.',
    }
  }

  const addressResult = validateDeliveryAddress(address)
  const paymentResult = validatePaymentMethod(
    paymentForm,
    summary.finalPayablePaise,
    referenceDate,
  )

  if (!addressResult.valid || !addressResult.address || !paymentResult.valid) {
    return {
      ok: false,
      error: 'Please review the highlighted address and payment fields.',
      addressErrors: addressResult.errors,
      paymentErrors: paymentResult.errors,
    }
  }

  if (delayMs > 0) {
    await new Promise<void>((resolve) => {
      globalThis.setTimeout(resolve, delayMs)
    })
  }

  if (
    paymentForm.method === 'upi' &&
    paymentForm.upi.upiId.trim().toLowerCase() === 'fail@upi'
  ) {
    return {
      ok: false,
      error:
        'Simulated UPI payment was declined. Your bag is intact — please retry or select another payment method.',
    }
  }

  const snapshot = OrderSnapshotSchema.parse({
    orderId: orderId ?? generateMockOrderId(referenceDate),
    createdAtIso: referenceDate.toISOString(),
    estimatedDeliveryLabel: computeEstimatedDeliveryLabel(referenceDate),
    address: addressResult.address,
    items: lines.map((line) => ({
      productId: line.product.id,
      variantId: line.variant.id,
      brand: line.product.brand,
      productName: line.product.name,
      variantLabel: line.variant.label,
      imageSrc: line.product.imageSrc,
      quantity: line.quantity,
      unitMrpPaise: line.product.mrpPaise,
      unitSellingPricePaise: line.product.sellingPricePaise,
      lineSellingPricePaise: line.lineSellingPricePaise,
    })),
    pricing: {
      totalMrpPaise: summary.totalMrpPaise,
      sellingSubtotalPaise: summary.sellingSubtotalPaise,
      productDiscountPaise: summary.productDiscountPaise,
      appliedCouponCode: summary.appliedCoupon?.code ?? null,
      appliedCouponTitle: summary.appliedCoupon?.title ?? null,
      couponDiscountPaise: summary.couponDiscountPaise,
      deliveryFeePaise: summary.deliveryFeePaise,
      finalPayablePaise: summary.finalPayablePaise,
    },
    payment: {
      method: paymentForm.method,
      displayLabel: paymentResult.safeDisplayLabel,
      simulated: true,
      status: 'succeeded',
    },
  })

  return {
    ok: true,
    order: snapshot,
  }
}
