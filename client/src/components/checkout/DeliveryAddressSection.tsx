import { MapPin } from 'lucide-react'
import {
  INDIAN_STATES,
  SAVED_ADDRESS_PRESETS,
} from '../../data/checkout.ts'
import type { AddressFieldErrors } from '../../services/paymentService.ts'
import type { DeliveryAddress } from '../../types/checkout.ts'

interface DeliveryAddressSectionProps {
  address: DeliveryAddress
  errors: AddressFieldErrors
  selectedPresetId: string | null
  disabled?: boolean
  onSelectPreset: (presetId: string) => void
  onStartNewAddress: () => void
  onChangeField: (field: keyof DeliveryAddress, value: string) => void
}

const EMPTY_ERROR_CLASS =
  'border-[var(--color-border)] focus:border-[var(--color-ink)]'
const INVALID_ERROR_CLASS =
  'border-[var(--color-accent)] focus:border-[var(--color-accent)]'

export function DeliveryAddressSection({
  address,
  errors,
  selectedPresetId,
  disabled = false,
  onSelectPreset,
  onStartNewAddress,
  onChangeField,
}: DeliveryAddressSectionProps) {
  return (
    <section
      aria-labelledby="checkout-address-heading"
      className="space-y-5 border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <MapPin
            className="h-4 w-4 text-[var(--color-accent)]"
            aria-hidden="true"
          />
          <h2
            id="checkout-address-heading"
            className="font-editorial text-xl font-normal text-[var(--color-ink)] sm:text-2xl"
          >
            Delivery address
          </h2>
        </div>

        <div
          role="group"
          aria-label="Saved demo addresses"
          className="flex flex-wrap gap-2"
        >
          {SAVED_ADDRESS_PRESETS.map((preset) => {
            const isSelected = selectedPresetId === preset.id
            return (
              <button
                key={preset.id}
                type="button"
                disabled={disabled}
                aria-pressed={isSelected}
                onClick={() => onSelectPreset(preset.id)}
                className={`min-h-11 border px-3 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-canvas)]'
                    : 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:border-[var(--color-ink)]'
                }`}
              >
                {preset.label}
              </button>
            )
          })}
          <button
            type="button"
            disabled={disabled}
            aria-pressed={selectedPresetId === null}
            onClick={onStartNewAddress}
            className={`min-h-11 border px-3 text-xs font-medium transition-colors ${
              selectedPresetId === null
                ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-canvas)]'
                : 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:border-[var(--color-ink)]'
            }`}
          >
            Add new
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="addr-full-name"
            className="block text-xs font-medium text-[var(--color-ink)]"
          >
            Full name <span className="text-[var(--color-accent)]">*</span>
          </label>
          <input
            id="addr-full-name"
            type="text"
            autoComplete="name"
            disabled={disabled}
            value={address.fullName}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'addr-full-name-err' : undefined}
            onChange={(e) => onChangeField('fullName', e.target.value)}
            className={`h-11 w-full border bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] ${
              errors.fullName ? INVALID_ERROR_CLASS : EMPTY_ERROR_CLASS
            }`}
          />
          {errors.fullName ? (
            <p
              id="addr-full-name-err"
              role="alert"
              className="text-xs text-[var(--color-accent)]"
            >
              {errors.fullName}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="addr-mobile"
            className="block text-xs font-medium text-[var(--color-ink)]"
          >
            Mobile number <span className="text-[var(--color-accent)]">*</span>
          </label>
          <input
            id="addr-mobile"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={14}
            disabled={disabled}
            value={address.mobile}
            placeholder="10-digit mobile number"
            aria-invalid={Boolean(errors.mobile)}
            aria-describedby={errors.mobile ? 'addr-mobile-err' : undefined}
            onChange={(e) => onChangeField('mobile', e.target.value)}
            className={`tabular-nums h-11 w-full border bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] ${
              errors.mobile ? INVALID_ERROR_CLASS : EMPTY_ERROR_CLASS
            }`}
          />
          {errors.mobile ? (
            <p
              id="addr-mobile-err"
              role="alert"
              className="text-xs text-[var(--color-accent)]"
            >
              {errors.mobile}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor="addr-house"
            className="block text-xs font-medium text-[var(--color-ink)]"
          >
            House / flat / building{' '}
            <span className="text-[var(--color-accent)]">*</span>
          </label>
          <input
            id="addr-house"
            type="text"
            autoComplete="address-line1"
            disabled={disabled}
            value={address.house}
            aria-invalid={Boolean(errors.house)}
            aria-describedby={errors.house ? 'addr-house-err' : undefined}
            onChange={(e) => onChangeField('house', e.target.value)}
            className={`h-11 w-full border bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] ${
              errors.house ? INVALID_ERROR_CLASS : EMPTY_ERROR_CLASS
            }`}
          />
          {errors.house ? (
            <p
              id="addr-house-err"
              role="alert"
              className="text-xs text-[var(--color-accent)]"
            >
              {errors.house}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor="addr-street"
            className="block text-xs font-medium text-[var(--color-ink)]"
          >
            Street / area <span className="text-[var(--color-accent)]">*</span>
          </label>
          <input
            id="addr-street"
            type="text"
            autoComplete="address-line2"
            disabled={disabled}
            value={address.street}
            aria-invalid={Boolean(errors.street)}
            aria-describedby={errors.street ? 'addr-street-err' : undefined}
            onChange={(e) => onChangeField('street', e.target.value)}
            className={`h-11 w-full border bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] ${
              errors.street ? INVALID_ERROR_CLASS : EMPTY_ERROR_CLASS
            }`}
          />
          {errors.street ? (
            <p
              id="addr-street-err"
              role="alert"
              className="text-xs text-[var(--color-accent)]"
            >
              {errors.street}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="addr-landmark"
            className="block text-xs font-medium text-[var(--color-ink)]"
          >
            Landmark <span className="text-[var(--color-muted)]">(optional)</span>
          </label>
          <input
            id="addr-landmark"
            type="text"
            disabled={disabled}
            value={address.landmark}
            onChange={(e) => onChangeField('landmark', e.target.value)}
            className="h-11 w-full border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-ink)]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="addr-pin"
            className="block text-xs font-medium text-[var(--color-ink)]"
          >
            PIN code <span className="text-[var(--color-accent)]">*</span>
          </label>
          <input
            id="addr-pin"
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            disabled={disabled}
            value={address.pinCode}
            placeholder="6-digit PIN"
            aria-invalid={Boolean(errors.pinCode)}
            aria-describedby={errors.pinCode ? 'addr-pin-err' : undefined}
            onChange={(e) => onChangeField('pinCode', e.target.value)}
            className={`tabular-nums h-11 w-full border bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] ${
              errors.pinCode ? INVALID_ERROR_CLASS : EMPTY_ERROR_CLASS
            }`}
          />
          {errors.pinCode ? (
            <p
              id="addr-pin-err"
              role="alert"
              className="text-xs text-[var(--color-accent)]"
            >
              {errors.pinCode}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="addr-city"
            className="block text-xs font-medium text-[var(--color-ink)]"
          >
            City <span className="text-[var(--color-accent)]">*</span>
          </label>
          <input
            id="addr-city"
            type="text"
            autoComplete="address-level2"
            disabled={disabled}
            value={address.city}
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? 'addr-city-err' : undefined}
            onChange={(e) => onChangeField('city', e.target.value)}
            className={`h-11 w-full border bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] ${
              errors.city ? INVALID_ERROR_CLASS : EMPTY_ERROR_CLASS
            }`}
          />
          {errors.city ? (
            <p
              id="addr-city-err"
              role="alert"
              className="text-xs text-[var(--color-accent)]"
            >
              {errors.city}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="addr-state"
            className="block text-xs font-medium text-[var(--color-ink)]"
          >
            State <span className="text-[var(--color-accent)]">*</span>
          </label>
          <select
            id="addr-state"
            autoComplete="address-level1"
            disabled={disabled}
            value={address.state}
            aria-invalid={Boolean(errors.state)}
            aria-describedby={errors.state ? 'addr-state-err' : undefined}
            onChange={(e) => onChangeField('state', e.target.value)}
            className={`min-h-11 w-full border bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] ${
              errors.state ? INVALID_ERROR_CLASS : EMPTY_ERROR_CLASS
            }`}
          >
            <option value="">Select state</option>
            {INDIAN_STATES.map((stateName) => (
              <option key={stateName} value={stateName}>
                {stateName}
              </option>
            ))}
          </select>
          {errors.state ? (
            <p
              id="addr-state-err"
              role="alert"
              className="text-xs text-[var(--color-accent)]"
            >
              {errors.state}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}
