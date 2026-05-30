// Carrier Types
export type Carrier = 'usps' | 'ups' | 'fedex' | '';

export interface CarrierService {
  id: string;
  name: string;
  carrier: Carrier;
  estimatedDays: string;
  price: number;
  description: string;
  tracking: boolean;
  insurance: boolean;
}

// Address Types
export interface Address {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  street1: string;
  street2: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  referenceNumber: string;
  taxId: string;
  isDefault: boolean;
  deliveryInstructions: string;
  addressType: 'residential' | 'business';
}

// Package Types
export type PackageType = 'envelope' | 'box' | 'tube' | 'custom' | 'padded' | 'large' | 'small';
export type ShippingMethod = 'air' | 'ground' | 'express' | 'overnight' | 'sameday' | 'economy' | 'priority' | 'international' | 'freight' | 'standard';
export type WeightUnit = 'lb' | 'kg';
export type DimensionUnit = 'in' | 'cm';

export interface PackageDetails {
  packageType: PackageType;
  shippingMethod: ShippingMethod;
  weight: string;
  weightUnit: WeightUnit;
  length: string;
  width: string;
  height: string;
  dimensionUnit: DimensionUnit;
  isFragile: boolean;
  isHazardous: boolean;
  requiresSignature: boolean;
  insuranceValue: string;
  isTemperatureControlled: boolean;
  packageCount: number;
  description: string;
}

// Additional Options
export interface AdditionalOptions {
  insuranceAmount: string;
  signatureRequired: boolean;
  saturdayDelivery: boolean;
  holdForPickup: boolean;
  deliveryConfirmation: boolean;
  specialInstructions: string;
  packageNotes: string;
}

// Payment Types
export type PaymentMethod = 'card' | 'apple_pay' | 'google_pay' | 'paypal' | 'bank';

export interface PaymentInfo {
  method: PaymentMethod;
  cardNumber: string;
  cardExpiry: string;
  cardCvc: string;
  cardName: string;
  billingAddress: Address;
  savePayment: boolean;
  selectedBank: string;
  bankCountry: string;
  promoCode: string;
}

// Order Types
export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';

export interface Order {
  id: string;
  trackingNumber: string;
  carrier: Carrier;
  service: string;
  sender: Address;
  recipient: Address;
  packageDetails: PackageDetails;
  status: OrderStatus;
  createdAt: string;
  estimatedDelivery: string;
  totalCost: number;
  labelUrl: string;
}

// Form State
export interface FormState {
  carrier: Carrier;
  selectedService: CarrierService | null;
  sender: Address;
  recipient: Address;
  packageDetails: PackageDetails;
  additionalOptions: AdditionalOptions;
  payment: PaymentInfo;
}

// Validation
export interface ValidationErrors {
  [key: string]: string;
}

// App State
export type WizardStep = 
  | 'carrier'
  | 'sender'
  | 'recipient'
  | 'package'
  | 'service'
  | 'options'
  | 'review'
  | 'payment'
  | 'label'
  | 'history';

export interface AppState {
  currentStep: WizardStep;
  darkMode: boolean;
  formState: FormState;
  orders: Order[];
  isLoading: boolean;
  errors: ValidationErrors;
}

// Initial States
export const initialAddress: Address = {
  fullName: '',
  companyName: '',
  email: '',
  phone: '',
  street1: '',
  street2: '',
  city: '',
  state: '',
  country: 'United States',
  zipCode: '',
  referenceNumber: '',
  taxId: '',
  isDefault: false,
  deliveryInstructions: '',
  addressType: 'residential',
};

export const initialPackageDetails: PackageDetails = {
  packageType: 'box',
  shippingMethod: 'ground',
  weight: '',
  weightUnit: 'lb',
  length: '',
  width: '',
  height: '',
  dimensionUnit: 'in',
  isFragile: false,
  isHazardous: false,
  requiresSignature: false,
  insuranceValue: '',
  isTemperatureControlled: false,
  packageCount: 1,
  description: '',
};

export const initialAdditionalOptions: AdditionalOptions = {
  insuranceAmount: '',
  signatureRequired: false,
  saturdayDelivery: false,
  holdForPickup: false,
  deliveryConfirmation: false,
  specialInstructions: '',
  packageNotes: '',
};

export const initialPaymentInfo: PaymentInfo = {
  method: 'card',
  cardNumber: '',
  cardExpiry: '',
  cardCvc: '',
  cardName: '',
  billingAddress: initialAddress,
  savePayment: false,
  selectedBank: '',
  bankCountry: 'United States',
  promoCode: '',
};

export const initialFormState: FormState = {
  carrier: '',
  selectedService: null,
  sender: initialAddress,
  recipient: initialAddress,
  packageDetails: initialPackageDetails,
  additionalOptions: initialAdditionalOptions,
  payment: initialPaymentInfo,
};

// Constants
export const COUNTRIES = [
  'United States', 'Canada', 'United Kingdom', 'Germany', 'France', 'Spain', 'Italy',
  'Netherlands', 'Belgium', 'Switzerland', 'Austria', 'Australia', 'New Zealand',
  'Japan', 'South Korea', 'China', 'India', 'Brazil', 'Mexico', 'Argentina'
];

export const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN',
  'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV',
  'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN',
  'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'DC'
];

export const CARRIER_SERVICES: CarrierService[] = [
  // USPS Services
  { id: 'usps-priority', name: 'Priority Mail', carrier: 'usps', estimatedDays: '1-3', price: 8.95, description: 'Fast delivery with tracking', tracking: true, insurance: true },
  { id: 'usps-express', name: 'Priority Mail Express', carrier: 'usps', estimatedDays: '1-2', price: 26.95, description: 'Overnight to 2-day guaranteed', tracking: true, insurance: true },
  { id: 'usps-ground', name: 'Ground Advantage', carrier: 'usps', estimatedDays: '2-5', price: 5.25, description: 'Affordable ground shipping', tracking: true, insurance: false },
  { id: 'usps-first', name: 'First-Class Mail', carrier: 'usps', estimatedDays: '3-5', price: 4.50, description: 'For lightweight packages', tracking: true, insurance: false },
  // UPS Services
  { id: 'ups-ground', name: 'UPS Ground', carrier: 'ups', estimatedDays: '1-5', price: 12.50, description: 'Reliable ground delivery', tracking: true, insurance: true },
  { id: 'ups-nextday', name: 'UPS Next Day Air', carrier: 'ups', estimatedDays: '1', price: 45.00, description: 'Next business day by 10:30 AM', tracking: true, insurance: true },
  { id: 'ups-2day', name: 'UPS 2nd Day Air', carrier: 'ups', estimatedDays: '2', price: 28.00, description: '2 business day delivery', tracking: true, insurance: true },
  { id: 'ups-express', name: 'UPS Worldwide Express', carrier: 'ups', estimatedDays: '1-3', price: 85.00, description: 'International express delivery', tracking: true, insurance: true },
  // FedEx Services
  { id: 'fedex-ground', name: 'FedEx Ground', carrier: 'fedex', estimatedDays: '1-5', price: 11.75, description: 'Cost-effective ground shipping', tracking: true, insurance: true },
  { id: 'fedex-express', name: 'FedEx Express Saver', carrier: 'fedex', estimatedDays: '3', price: 22.50, description: '3 business day delivery', tracking: true, insurance: true },
  { id: 'fedex-overnight', name: 'FedEx Priority Overnight', carrier: 'fedex', estimatedDays: '1', price: 52.00, description: 'Next business day delivery', tracking: true, insurance: true },
  { id: 'fedex-2day', name: 'FedEx 2Day', carrier: 'fedex', estimatedDays: '2', price: 24.00, description: '2 business day delivery', tracking: true, insurance: true },
];

export const PACKAGE_TYPES: { value: PackageType; label: string; icon: string }[] = [
  { value: 'envelope', label: 'Envelope', icon: 'Mail' },
  { value: 'small', label: 'Small Package', icon: 'Package' },
  { value: 'box', label: 'Box', icon: 'Box' },
  { value: 'padded', label: 'Padded Envelope', icon: 'FileText' },
  { value: 'tube', label: 'Tube', icon: 'Cylinder' },
  { value: 'large', label: 'Large Package', icon: 'Archive' },
  { value: 'custom', label: 'Custom', icon: 'Settings' },
];

export const SHIPPING_METHODS: { value: ShippingMethod; label: string; description: string }[] = [
  { value: 'ground', label: 'Ground Shipping', description: '5-7 business days' },
  { value: 'standard', label: 'Standard Delivery', description: '3-5 business days' },
  { value: 'priority', label: 'Priority', description: '2-3 business days' },
  { value: 'express', label: 'Express Shipping', description: '1-2 business days' },
  { value: 'overnight', label: 'Overnight', description: 'Next business day' },
  { value: 'sameday', label: 'Same Day', description: 'Same day delivery' },
  { value: 'economy', label: 'Economy', description: '7-10 business days' },
  { value: 'air', label: 'Air Shipping', description: '1-3 business days' },
  { value: 'international', label: 'International Priority', description: '3-7 business days' },
  { value: 'freight', label: 'Freight', description: '5-14 business days' },
];

export const BANKS_BY_COUNTRY: Record<string, string[]> = {
  'United States': ['JPMorgan Chase', 'Bank of America', 'Wells Fargo', 'Citibank', 'US Bank', 'PNC Bank', 'Capital One', 'TD Bank'],
  'United Kingdom': ['HSBC', 'Barclays', 'Lloyds', 'NatWest', 'Santander UK', 'Nationwide'],
  'Canada': ['Royal Bank of Canada', 'TD Canada Trust', 'Scotiabank', 'BMO', 'CIBC'],
  'Germany': ['Deutsche Bank', 'Commerzbank', 'DZ Bank', 'KfW'],
  'France': ['BNP Paribas', 'Credit Agricole', 'Societe Generale'],
  'Australia': ['Commonwealth Bank', 'Westpac', 'ANZ', 'NAB'],
};
