import type { Address, PackageDetails, PaymentInfo, ValidationErrors, AdditionalOptions } from '../types/index';

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validatePhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function validateZipCode(zip: string, country: string): boolean {
  if (country === 'United States') {
    return /^\d{5}(-\d{4})?$/.test(zip);
  }
  if (country === 'Canada') {
    return /^[A-Za-z]\d[A-Za-z]\s?\d[A-Za-z]\d$/.test(zip);
  }
  if (country === 'United Kingdom') {
    return /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s?\d[A-Za-z]{2}$/.test(zip);
  }
  return zip.trim().length > 0;
}

export function validateCardNumber(number: string): boolean {
  const cleaned = number.replace(/\s/g, '');
  return /^\d{13,19}$/.test(cleaned);
}

export function validateCardExpiry(expiry: string): boolean {
  if (!/^\d{2}\/\d{2}$/.test(expiry)) return false;
  const [month, year] = expiry.split('/').map(Number);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const expDate = new Date(2000 + year, month);
  return expDate > now;
}

export function validateCVC(cvc: string): boolean {
  return /^\d{3,4}$/.test(cvc);
}

export function validateAddress(address: Address, prefix: string): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!address.fullName.trim()) {
    errors[`${prefix}.fullName`] = 'Full name is required';
  }

  if (!address.email.trim()) {
    errors[`${prefix}.email`] = 'Email is required';
  } else if (!validateEmail(address.email)) {
    errors[`${prefix}.email`] = 'Invalid email format';
  }

  if (!address.phone.trim()) {
    errors[`${prefix}.phone`] = 'Phone number is required';
  } else if (!validatePhone(address.phone)) {
    errors[`${prefix}.phone`] = 'Invalid phone number';
  }

  if (!address.street1.trim()) {
    errors[`${prefix}.street1`] = 'Street address is required';
  }

  if (!address.city.trim()) {
    errors[`${prefix}.city`] = 'City is required';
  }

  if (!address.state.trim()) {
    errors[`${prefix}.state`] = 'State is required';
  }

  if (!address.zipCode.trim()) {
    errors[`${prefix}.zipCode`] = 'ZIP code is required';
  } else if (!validateZipCode(address.zipCode, address.country)) {
    errors[`${prefix}.zipCode`] = 'Invalid ZIP code format';
  }

  return errors;
}

export function validatePackageDetails(pkg: PackageDetails): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!pkg.weight || parseFloat(pkg.weight) <= 0) {
    errors['package.weight'] = 'Valid weight is required';
  }

  if (!pkg.length || parseFloat(pkg.length) <= 0) {
    errors['package.length'] = 'Valid length is required';
  }

  if (!pkg.width || parseFloat(pkg.width) <= 0) {
    errors['package.width'] = 'Valid width is required';
  }

  if (!pkg.height || parseFloat(pkg.height) <= 0) {
    errors['package.height'] = 'Valid height is required';
  }

  if (!pkg.description.trim()) {
    errors['package.description'] = 'Package description is required';
  }

  return errors;
}

export function validatePayment(payment: PaymentInfo): ValidationErrors {
  const errors: ValidationErrors = {};

  if (payment.method === 'card') {
    if (!payment.cardNumber.trim()) {
      errors['payment.cardNumber'] = 'Card number is required';
    } else if (!validateCardNumber(payment.cardNumber)) {
      errors['payment.cardNumber'] = 'Invalid card number';
    }

    if (!payment.cardExpiry.trim()) {
      errors['payment.cardExpiry'] = 'Expiry date is required';
    } else if (!validateCardExpiry(payment.cardExpiry)) {
      errors['payment.cardExpiry'] = 'Invalid or expired date';
    }

    if (!payment.cardCvc.trim()) {
      errors['payment.cardCvc'] = 'CVC is required';
    } else if (!validateCVC(payment.cardCvc)) {
      errors['payment.cardCvc'] = 'Invalid CVC';
    }

    if (!payment.cardName.trim()) {
      errors['payment.cardName'] = 'Cardholder name is required';
    }
  }

  if (payment.method === 'bank') {
    if (!payment.selectedBank) {
      errors['payment.selectedBank'] = 'Please select a bank';
    }
  }

  return errors;
}

export function validateAdditionalOptions(options: AdditionalOptions): ValidationErrors {
  const errors: ValidationErrors = {};
  
  if (options.insuranceAmount && parseFloat(options.insuranceAmount) < 0) {
    errors['options.insuranceAmount'] = 'Insurance amount cannot be negative';
  }

  return errors;
}

export function formatPhoneNumber(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
}

export function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '');
  const groups = digits.match(/.{1,4}/g);
  return groups ? groups.join(' ') : digits;
}

export function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}`;
}
