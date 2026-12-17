import type { DeliveryAddress, UpiApp } from '../types/checkout.ts'

export interface SavedAddressPreset {
  id: string
  label: string
  address: DeliveryAddress
}

export const DEFAULT_DEMO_ADDRESS: DeliveryAddress = {
  fullName: 'Aarav Mehta',
  mobile: '9876543210',
  house: 'Apt 402, Terracotta Court',
  street: '12th Main Road, Indiranagar',
  landmark: 'Near Indiranagar Metro',
  city: 'Bengaluru',
  state: 'Karnataka',
  pinCode: '560038',
}

export const SAVED_ADDRESS_PRESETS: readonly SavedAddressPreset[] = [
  {
    id: 'home-demo',
    label: 'Home (Demo)',
    address: DEFAULT_DEMO_ADDRESS,
  },
  {
    id: 'studio-demo',
    label: 'Studio (Demo)',
    address: {
      fullName: 'Aarav Mehta',
      mobile: '9820112233',
      house: 'Floor 3, Ballard Studio House',
      street: '18 Mint Road, Fort',
      landmark: 'Opposite Horniman Circle',
      city: 'Mumbai',
      state: 'Maharashtra',
      pinCode: '400001',
    },
  },
]

export const INDIAN_STATES: readonly string[] = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
]

export interface UpiAppOption {
  id: UpiApp
  name: string
  handleHint: string
}

export const UPI_APP_OPTIONS: readonly UpiAppOption[] = [
  { id: 'gpay', name: 'Google Pay', handleHint: 'name@okicici' },
  { id: 'phonepe', name: 'PhonePe', handleHint: 'name@ybl' },
  { id: 'paytm', name: 'Paytm', handleHint: 'name@paytm' },
  { id: 'manual', name: 'Other UPI ID', handleHint: 'username@bank' },
]

export interface BankOption {
  code: string
  name: string
  isPopular: boolean
}

export const INDIAN_BANKS: readonly BankOption[] = [
  { code: 'HDFC', name: 'HDFC Bank', isPopular: true },
  { code: 'ICICI', name: 'ICICI Bank', isPopular: true },
  { code: 'SBI', name: 'State Bank of India', isPopular: true },
  { code: 'AXIS', name: 'Axis Bank', isPopular: true },
  { code: 'KOTAK', name: 'Kotak Mahindra Bank', isPopular: false },
  { code: 'IDFC', name: 'IDFC First Bank', isPopular: false },
  { code: 'INDUS', name: 'IndusInd Bank', isPopular: false },
  { code: 'YES', name: 'Yes Bank', isPopular: false },
  { code: 'BOB', name: 'Bank of Baroda', isPopular: false },
  { code: 'PNB', name: 'Punjab National Bank', isPopular: false },
  { code: 'CANARA', name: 'Canara Bank', isPopular: false },
  { code: 'UNION', name: 'Union Bank of India', isPopular: false },
]
