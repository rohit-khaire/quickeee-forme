import { describe, expect, it } from 'vitest'
import { DEFAULT_DEMO_ADDRESS } from '../data/checkout.ts'
import { PRODUCTS } from '../data/products.ts'
import { DEFAULT_REFERENCE_DATE } from './couponService.ts'
import {
  detectCardNetwork,
  formatCardNumberGroups,
  formatExpiryInput,
  isCodEligible,
  passesLuhnCheck,
  processMockPayment,
  validateCardExpiry,
  validateDeliveryAddress,
  validatePaymentMethod,
} from './paymentService.ts'
import { calculateOrderSummary, resolveBagLines } from './pricingService.ts'

describe('paymentService validators', () => {
  it('validates default demo address and rejects missing/invalid fields', () => {
    const ok = validateDeliveryAddress(DEFAULT_DEMO_ADDRESS)
    expect(ok.valid).toBe(true)

    const bad = validateDeliveryAddress({
      fullName: '',
      mobile: '12345',
      house: '',
      street: '',
      landmark: '',
      city: '',
      state: '',
      pinCode: '01234',
    })

    expect(bad.valid).toBe(false)
    expect(bad.errors.fullName).toBeDefined()
    expect(bad.errors.mobile).toContain('10-digit Indian mobile')
    expect(bad.errors.house).toBeDefined()
    expect(bad.errors.street).toBeDefined()
    expect(bad.errors.city).toBeDefined()
    expect(bad.errors.state).toBeDefined()
    expect(bad.errors.pinCode).toContain('6-digit Indian PIN')
  })

  it('formats card numbers, checks Luhn, detects Visa/Mastercard/RuPay, and validates expiry/CVV', () => {
    expect(formatCardNumberGroups('4111111111111111')).toBe(
      '4111 1111 1111 1111',
    )
    expect(formatExpiryInput('1229')).toBe('12/29')

    expect(detectCardNetwork('4111 1111 1111 1111')).toBe('Visa')
    expect(detectCardNetwork('5500 0000 0000 0004')).toBe('Mastercard')
    expect(detectCardNetwork('2221 0000 0000 0009')).toBe('Mastercard')
    expect(detectCardNetwork('6070 0000 0000 0007')).toBe('RuPay')
    expect(detectCardNetwork('5081 2300 0000 0001')).toBe('RuPay')

    expect(passesLuhnCheck('4111 1111 1111 1111')).toBe(true)
    expect(passesLuhnCheck('4111 1111 1111 1112')).toBe(false)

    expect(validateCardExpiry('12/26', DEFAULT_REFERENCE_DATE).valid).toBe(true)
    expect(validateCardExpiry('11/26', DEFAULT_REFERENCE_DATE).valid).toBe(false)
    expect(validateCardExpiry('13/28', DEFAULT_REFERENCE_DATE).valid).toBe(false)
  })

  it('enforces COD eligibility strictly below ₹5,000', () => {
    expect(isCodEligible(0)).toBe(false)
    expect(isCodEligible(499_900)).toBe(true) // ₹4,999
    expect(isCodEligible(500_000)).toBe(false) // exactly ₹5,000
    expect(isCodEligible(519_900)).toBe(false) // ₹5,199
  })

  it('validates UPI, Card, Netbanking, and COD payment rules', () => {
    expect(
      validatePaymentMethod(
        {
          method: 'upi',
          upi: { app: 'gpay', upiId: '' },
          card: { cardholderName: '', cardNumber: '', expiry: '', cvv: '' },
          netbanking: { bankCode: '' },
        },
        179_900,
        DEFAULT_REFERENCE_DATE,
      ).valid,
    ).toBe(false)

    expect(
      validatePaymentMethod(
        {
          method: 'upi',
          upi: { app: 'phonepe', upiId: 'aarav@ybl' },
          card: { cardholderName: '', cardNumber: '', expiry: '', cvv: '' },
          netbanking: { bankCode: '' },
        },
        179_900,
        DEFAULT_REFERENCE_DATE,
      ),
    ).toEqual({
      valid: true,
      errors: {},
      safeDisplayLabel: 'UPI · PhonePe',
    })

    const codAt5000 = validatePaymentMethod(
      {
        method: 'cod',
        upi: { app: 'gpay', upiId: '' },
        card: { cardholderName: '', cardNumber: '', expiry: '', cvv: '' },
        netbanking: { bankCode: '' },
      },
      500_000,
      DEFAULT_REFERENCE_DATE,
    )
    expect(codAt5000.valid).toBe(false)
    expect(codAt5000.errors.cod).toContain('below ₹5,000')
  })

  it('processes simulated payment into sanitized OrderSnapshot and handles simulated failure & empty bag', async () => {
    const items = [{ productId: 'frm-dsk-01', variantId: 'oat-m', quantity: 1 }]
    const lines = resolveBagLines(items, PRODUCTS)
    const summary = calculateOrderSummary(items, PRODUCTS, {
      activeCouponCode: 'DESK200',
      referenceDate: DEFAULT_REFERENCE_DATE,
    })

    // Empty bag rejection
    const emptyResult = await processMockPayment({
      address: DEFAULT_DEMO_ADDRESS,
      paymentForm: {
        method: 'upi',
        upi: { app: 'gpay', upiId: 'aarav@okicici' },
        card: { cardholderName: '', cardNumber: '', expiry: '', cvv: '' },
        netbanking: { bankCode: '' },
      },
      lines: [],
      summary: calculateOrderSummary([], PRODUCTS),
      delayMs: 0,
      referenceDate: DEFAULT_REFERENCE_DATE,
    })
    expect(emptyResult.ok).toBe(false)

    // Simulated failure (fail@upi)
    const failResult = await processMockPayment({
      address: DEFAULT_DEMO_ADDRESS,
      paymentForm: {
        method: 'upi',
        upi: { app: 'manual', upiId: 'fail@upi' },
        card: { cardholderName: '', cardNumber: '', expiry: '', cvv: '' },
        netbanking: { bankCode: '' },
      },
      lines,
      summary,
      delayMs: 0,
      referenceDate: DEFAULT_REFERENCE_DATE,
    })
    expect(failResult.ok).toBe(false)

    // Successful Card payment (no card digits/CVV in snapshot!)
    const successResult = await processMockPayment({
      address: DEFAULT_DEMO_ADDRESS,
      paymentForm: {
        method: 'card',
        upi: { app: 'gpay', upiId: '' },
        card: {
          cardholderName: 'Aarav Mehta',
          cardNumber: '4111 1111 1111 1111',
          expiry: '12/28',
          cvv: '734',
        },
        netbanking: { bankCode: '' },
      },
      lines,
      summary,
      delayMs: 0,
      referenceDate: DEFAULT_REFERENCE_DATE,
      orderId: 'FRM-20261217-1234',
    })

    expect(successResult.ok).toBe(true)
    if (successResult.ok) {
      expect(successResult.order.orderId).toBe('FRM-20261217-1234')
      expect(successResult.order.pricing.finalPayablePaise).toBe(159_900)
      expect(successResult.order.pricing.appliedCouponCode).toBe('DESK200')
      expect(successResult.order.payment).toEqual({
        method: 'card',
        displayLabel: 'Card · Visa',
        simulated: true,
        status: 'succeeded',
      })
      const serialized = JSON.stringify(successResult.order)
      expect(serialized).not.toContain('4111')
      expect(serialized).not.toContain('734')
      expect(serialized).not.toContain('12/28')
    }
  })
})
