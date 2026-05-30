import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from './utils/cn';
import {
  Package, Truck, User, MapPin, Box, Settings, CreditCard, FileText, History,
  ChevronRight, ChevronLeft, Check, Search, Download, Printer,
  Sun, Moon, Menu, X, Shield, Clock, AlertCircle, CheckCircle, Building,
  Hash, FileCheck, Plane, Home, RefreshCw, Eye, MoreHorizontal,
  Archive, Cylinder, ChevronDown, Plus, Minus, Tag
} from 'lucide-react';
import {
  type FormState, type WizardStep, type Carrier, type CarrierService,
  type Order, type OrderStatus, type PackageType,
  type ValidationErrors, type Address,
  initialFormState, CARRIER_SERVICES, COUNTRIES, US_STATES,
  PACKAGE_TYPES, SHIPPING_METHODS, BANKS_BY_COUNTRY
} from './types/index';
import {
  validateAddress, validatePackageDetails, validatePayment,
  formatPhoneNumber, formatCardNumber, formatExpiry
} from './utils/validation';
import {
  USPSLogo, UPSLogo, FedExLogo, VisaLogo, MastercardLogo,
  AmexLogo, DiscoverLogo, ApplePayLogo, GooglePayLogo, PayPalLogo, BankIcon
} from './components/icons/CarrierLogos';
import jsPDF from 'jspdf';

// ============== WIZARD STEPS ==============
const WIZARD_STEPS: { id: WizardStep; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'carrier', label: 'Carrier', icon: Truck },
  { id: 'sender', label: 'Sender', icon: User },
  { id: 'recipient', label: 'Recipient', icon: MapPin },
  { id: 'package', label: 'Package', icon: Box },
  { id: 'service', label: 'Service', icon: Plane },
  { id: 'options', label: 'Options', icon: Settings },
  { id: 'review', label: 'Review', icon: FileCheck },
  { id: 'payment', label: 'Payment', icon: CreditCard },
  { id: 'label', label: 'Label', icon: FileText },
  { id: 'history', label: 'History', icon: History },
];

// ============== SAMPLE ORDERS ==============
const sampleOrders: Order[] = [
  {
    id: 'ORD-001',
    trackingNumber: 'USPS9400111899223056789012',
    carrier: 'usps',
    service: 'Priority Mail',
    sender: { ...initialFormState.sender, fullName: 'John Smith', city: 'New York', state: 'NY' },
    recipient: { ...initialFormState.recipient, fullName: 'Jane Doe', city: 'Los Angeles', state: 'CA' },
    packageDetails: initialFormState.packageDetails,
    status: 'shipped',
    createdAt: '2024-01-15',
    estimatedDelivery: '2024-01-18',
    totalCost: 11.45,
    labelUrl: '',
  },
  {
    id: 'ORD-002',
    trackingNumber: 'UPS1Z999AA10123456784',
    carrier: 'ups',
    service: 'UPS Ground',
    sender: { ...initialFormState.sender, fullName: 'Acme Corp', city: 'Chicago', state: 'IL' },
    recipient: { ...initialFormState.recipient, fullName: 'Bob Wilson', city: 'Miami', state: 'FL' },
    packageDetails: initialFormState.packageDetails,
    status: 'delivered',
    createdAt: '2024-01-10',
    estimatedDelivery: '2024-01-14',
    totalCost: 15.00,
    labelUrl: '',
  },
];

// ============== MAIN APP ==============
const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [currentStep, setCurrentStep] = useState<WizardStep>('carrier');
  const [formState, setFormState] = useState<FormState>(initialFormState);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>(sampleOrders);
  const [, setLabelGenerated] = useState(false);
  const [generatedOrder, setGeneratedOrder] = useState<Order | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Dark mode effect
  useEffect(() => {
    document.body.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Auto-save to localStorage
  useEffect(() => {
    localStorage.setItem('shipflow-form', JSON.stringify(formState));
  }, [formState]);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('shipflow-form');
    if (saved) {
      try {
        setFormState(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load saved form');
      }
    }
  }, []);

  const currentStepIndex = WIZARD_STEPS.findIndex(s => s.id === currentStep);

  const updateFormField = useCallback((
    section: keyof FormState,
    field: string,
    value: unknown
  ) => {
    setFormState(prev => {
      const currentSection = prev[section];
      if (typeof currentSection === 'object' && currentSection !== null) {
        return {
          ...prev,
          [section]: {
            ...currentSection,
            [field]: value,
          },
        };
      }
      return {
        ...prev,
        [section]: value,
      };
    });
    // Clear error for this field
    const errorKey = `${String(section)}.${String(field)}`;
    setErrors(prev => {
      const updated = { ...prev };
      delete updated[errorKey];
      return updated;
    });
  }, []);

  const validateStep = useCallback((step: WizardStep): boolean => {
    let stepErrors: ValidationErrors = {};

    switch (step) {
      case 'carrier':
        if (!formState.carrier) {
          stepErrors['carrier'] = 'Please select a carrier';
        }
        break;
      case 'sender':
        stepErrors = validateAddress(formState.sender, 'sender');
        break;
      case 'recipient':
        stepErrors = validateAddress(formState.recipient, 'recipient');
        break;
      case 'package':
        stepErrors = validatePackageDetails(formState.packageDetails);
        break;
      case 'service':
        if (!formState.selectedService) {
          stepErrors['service'] = 'Please select a shipping service';
        }
        break;
      case 'payment':
        stepErrors = validatePayment(formState.payment);
        break;
    }

    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  }, [formState]);

  const goToStep = useCallback((step: WizardStep) => {
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNext = useCallback(() => {
    if (validateStep(currentStep)) {
      const nextIndex = currentStepIndex + 1;
      if (nextIndex < WIZARD_STEPS.length - 1) { // Don't go to history automatically
        setCurrentStep(WIZARD_STEPS[nextIndex].id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [currentStep, currentStepIndex, validateStep]);

  const handleBack = useCallback(() => {
    if (currentStepIndex > 0) {
      setCurrentStep(WIZARD_STEPS[currentStepIndex - 1].id);
      setErrors({});
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentStepIndex]);

  const handleGenerateLabel = useCallback(async () => {
    if (!validateStep('payment')) return;

    setIsLoading(true);
    await new Promise(r => setTimeout(r, 2000));

    const newOrder: Order = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      trackingNumber: `${formState.carrier?.toUpperCase()}${Date.now().toString().slice(-12)}`,
      carrier: formState.carrier,
      service: formState.selectedService?.name || '',
      sender: formState.sender,
      recipient: formState.recipient,
      packageDetails: formState.packageDetails,
      status: 'processing',
      createdAt: new Date().toISOString().split('T')[0],
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      totalCost: (formState.selectedService?.price || 0) + 2.50,
      labelUrl: '',
    };

    setOrders(prev => [newOrder, ...prev]);
    setGeneratedOrder(newOrder);
    setLabelGenerated(true);
    setIsLoading(false);
    setCurrentStep('label');
  }, [formState, validateStep]);

  const handleReset = useCallback(() => {
    setFormState(initialFormState);
    setLabelGenerated(false);
    setGeneratedOrder(null);
    setCurrentStep('carrier');
    setErrors({});
    localStorage.removeItem('shipflow-form');
  }, []);

  const platformFee = 2.50;
  const carrierCost = formState.selectedService?.price || 0;
  const totalCost = carrierCost + platformFee;

  return (
    <div className={cn('min-h-screen transition-colors duration-300', darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900')}>
      {/* Header */}
      <Header darkMode={darkMode} setDarkMode={setDarkMode} mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />

      {/* Sticky Progress */}
      <ProgressBar
        steps={WIZARD_STEPS.slice(0, -1)}
        currentStep={currentStep}
        onStepClick={goToStep}
        darkMode={darkMode}
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {currentStep === 'carrier' && (
              <CarrierSelection
                selected={formState.carrier}
                onSelect={(carrier) => updateFormField('carrier' as keyof FormState, 'carrier' as never, carrier as never)}
                error={errors['carrier']}
                darkMode={darkMode}
              />
            )}

            {currentStep === 'sender' && (
              <AddressForm
                title="Sender Information"
                subtitle="Enter the shipper's contact and address details"
                address={formState.sender}
                errors={errors}
                prefix="sender"
                onChange={(field, value) => updateFormField('sender', field as keyof Address, value as never)}
                darkMode={darkMode}
              />
            )}

            {currentStep === 'recipient' && (
              <AddressForm
                title="Recipient Information"
                subtitle="Enter the destination contact and delivery address"
                address={formState.recipient}
                errors={errors}
                prefix="recipient"
                onChange={(field, value) => updateFormField('recipient', field as keyof Address, value as never)}
                darkMode={darkMode}
                showDeliveryOptions
              />
            )}

            {currentStep === 'package' && (
              <PackageDetailsStep
                packageDetails={formState.packageDetails}
                errors={errors}
                onChange={(field, value) => updateFormField('packageDetails', field as never, value as never)}
                darkMode={darkMode}
              />
            )}

            {currentStep === 'service' && (
              <ServiceSelection
                carrier={formState.carrier}
                selectedService={formState.selectedService}
                onSelect={(service) => setFormState(prev => ({ ...prev, selectedService: service }))}
                error={errors['service']}
                darkMode={darkMode}
              />
            )}

            {currentStep === 'options' && (
              <AdditionalOptionsStep
                options={formState.additionalOptions}
                onChange={(field, value) => updateFormField('additionalOptions', field as never, value as never)}
                darkMode={darkMode}
              />
            )}

            {currentStep === 'review' && (
              <ReviewStep
                formState={formState}
                platformFee={platformFee}
                totalCost={totalCost}
                onEdit={goToStep}
                darkMode={darkMode}
              />
            )}

            {currentStep === 'payment' && (
              <PaymentStep
                payment={formState.payment}
                errors={errors}
                onChange={(field, value) => updateFormField('payment', field as never, value as never)}
                totalCost={totalCost}
                isLoading={isLoading}
                onSubmit={handleGenerateLabel}
                darkMode={darkMode}
              />
            )}

            {currentStep === 'label' && generatedOrder && (
              <LabelGeneratedStep
                order={generatedOrder}
                formState={formState}
                onReset={handleReset}
                onViewHistory={() => setCurrentStep('history')}
                darkMode={darkMode}
              />
            )}

            {currentStep === 'history' && (
              <OrderHistoryStep
                orders={orders}
                darkMode={darkMode}
                onNewShipment={handleReset}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation Buttons */}
        {currentStep !== 'label' && currentStep !== 'history' && (
          <NavigationButtons
            currentStep={currentStep}
            currentStepIndex={currentStepIndex}
            onBack={handleBack}
            onNext={currentStep === 'payment' ? handleGenerateLabel : handleNext}
            isLoading={isLoading}
            isLastStep={currentStep === 'payment'}
            totalCost={totalCost}
            darkMode={darkMode}
          />
        )}
      </main>

      {/* Footer */}
      <Footer darkMode={darkMode} />
    </div>
  );
};

// ============== HEADER ==============
const Header: React.FC<{
  darkMode: boolean;
  setDarkMode: (v: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
}> = ({ darkMode, setDarkMode, mobileMenuOpen, setMobileMenuOpen }) => (
  <header className={cn('sticky top-0 z-50 border-b backdrop-blur-lg', darkMode ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200')}>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between h-16">
        <div className="flex items-center gap-3">
          <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', darkMode ? 'bg-primary-600' : 'bg-primary-600')}>
            <Package className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">ShipFlow</h1>
            <p className={cn('text-[10px] uppercase tracking-widest', darkMode ? 'text-slate-400' : 'text-slate-500')}>Shipping Platform</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={cn('p-2.5 rounded-lg transition-colors', darkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-600')}
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={cn('p-2.5 rounded-lg transition-colors md:hidden', darkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100')}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  </header>
);

// ============== PROGRESS BAR ==============
const ProgressBar: React.FC<{
  steps: typeof WIZARD_STEPS;
  currentStep: WizardStep;
  onStepClick: (step: WizardStep) => void;
  darkMode: boolean;
}> = ({ steps, currentStep, onStepClick, darkMode }) => {
  const currentIndex = steps.findIndex(s => s.id === currentStep);

  return (
    <div className={cn('sticky top-16 z-40 border-b', darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200')}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        {/* Desktop Progress */}
        <div className="hidden lg:flex items-center justify-between">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = index < currentIndex;
            const isCurrent = step.id === currentStep;
            return (
              <React.Fragment key={step.id}>
                <button
                  onClick={() => onStepClick(step.id)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-sm font-medium',
                    isCurrent
                      ? 'bg-primary-600 text-white'
                      : isCompleted
                      ? darkMode ? 'text-primary-400 hover:bg-slate-800' : 'text-primary-600 hover:bg-slate-100'
                      : darkMode ? 'text-slate-500 hover:bg-slate-800' : 'text-slate-400 hover:bg-slate-100'
                  )}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  <span className="hidden xl:inline">{step.label}</span>
                </button>
                {index < steps.length - 1 && (
                  <div className={cn('flex-1 h-0.5 mx-2', index < currentIndex ? 'bg-primary-500' : darkMode ? 'bg-slate-700' : 'bg-slate-200')} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Mobile Progress */}
        <div className="lg:hidden">
          <div className="flex items-center justify-between mb-2">
            <span className={cn('text-sm font-medium', darkMode ? 'text-slate-300' : 'text-slate-700')}>
              Step {currentIndex + 1} of {steps.length}
            </span>
            <span className={cn('text-sm', darkMode ? 'text-slate-400' : 'text-slate-500')}>
              {steps[currentIndex]?.label}
            </span>
          </div>
          <div className={cn('h-1.5 rounded-full overflow-hidden', darkMode ? 'bg-slate-700' : 'bg-slate-200')}>
            <motion.div
              className="h-full bg-primary-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// ============== CARRIER SELECTION ==============
const CarrierSelection: React.FC<{
  selected: Carrier;
  onSelect: (carrier: Carrier) => void;
  error?: string;
  darkMode: boolean;
}> = ({ selected, onSelect, error, darkMode }) => {
  const carriers = [
    {
      id: 'usps' as Carrier,
      name: 'USPS',
      Logo: USPSLogo,
      description: 'United States Postal Service',
      services: ['Priority Mail', 'Express Mail', 'Ground Advantage', 'First-Class'],
      deliveryTime: '1-5 business days',
    },
    {
      id: 'ups' as Carrier,
      name: 'UPS',
      Logo: UPSLogo,
      description: 'United Parcel Service',
      services: ['Ground', 'Next Day Air', '2nd Day Air', 'Worldwide Express'],
      deliveryTime: '1-5 business days',
    },
    {
      id: 'fedex' as Carrier,
      name: 'FedEx',
      Logo: FedExLogo,
      description: 'Federal Express',
      services: ['Ground', 'Express Saver', 'Priority Overnight', '2Day'],
      deliveryTime: '1-5 business days',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className={cn('text-2xl font-bold', darkMode ? 'text-white' : 'text-slate-900')}>Select Carrier</h2>
        <p className={cn('text-sm mt-1', darkMode ? 'text-slate-400' : 'text-slate-500')}>
          Choose your preferred shipping carrier
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-error-500 text-sm bg-error-50 dark:bg-error-500/10 p-3 rounded-lg">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {carriers.map(carrier => {
          const Logo = carrier.Logo;
          const isSelected = selected === carrier.id;
          return (
            <motion.button
              key={carrier.id}
              onClick={() => onSelect(carrier.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={cn(
                'relative p-6 rounded-xl border-2 transition-all text-left',
                isSelected
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/10 shadow-lg'
                  : darkMode
                  ? 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
              )}
            >
              {isSelected && (
                <div className="absolute top-4 right-4 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-white" />
                </div>
              )}
              <Logo className="w-32 h-auto mb-4" />
              <h3 className={cn('text-lg font-semibold', darkMode ? 'text-white' : 'text-slate-900')}>{carrier.name}</h3>
              <p className={cn('text-sm mt-1', darkMode ? 'text-slate-400' : 'text-slate-500')}>{carrier.description}</p>
              <div className="mt-4 flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-primary-500" />
                <span className={darkMode ? 'text-slate-300' : 'text-slate-600'}>{carrier.deliveryTime}</span>
              </div>
              <div className="mt-3">
                <p className={cn('text-xs font-medium mb-2', darkMode ? 'text-slate-400' : 'text-slate-500')}>Available Services:</p>
                <div className="flex flex-wrap gap-1">
                  {carrier.services.map(service => (
                    <span
                      key={service}
                      className={cn('text-xs px-2 py-0.5 rounded', darkMode ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600')}
                    >
                      {service}
                    </span>
                  ))}
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

// ============== ADDRESS FORM ==============
const AddressForm: React.FC<{
  title: string;
  subtitle: string;
  address: Address;
  errors: ValidationErrors;
  prefix: string;
  onChange: (field: string, value: string | boolean) => void;
  darkMode: boolean;
  showDeliveryOptions?: boolean;
}> = ({ title, subtitle, address, errors, prefix, onChange, darkMode, showDeliveryOptions }) => {
  const inputClass = cn(
    'w-full px-4 py-2.5 rounded-lg border text-sm transition-all',
    darkMode
      ? 'bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'
      : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'
  );

  const labelClass = cn('block text-sm font-medium mb-1.5', darkMode ? 'text-slate-300' : 'text-slate-700');

  const getError = (field: string) => errors[`${prefix}.${field}`];

  return (
    <div className="space-y-6">
      <div>
        <h2 className={cn('text-2xl font-bold', darkMode ? 'text-white' : 'text-slate-900')}>{title}</h2>
        <p className={cn('text-sm mt-1', darkMode ? 'text-slate-400' : 'text-slate-500')}>{subtitle}</p>
      </div>

      {/* Contact Information */}
      <div className={cn('p-6 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
        <div className="flex items-center gap-2 mb-5">
          <User className="w-4 h-4 text-primary-500" />
          <h3 className={cn('text-sm font-semibold uppercase tracking-wide', darkMode ? 'text-slate-300' : 'text-slate-700')}>Contact Information</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Full Name <span className="text-error-500">*</span></label>
            <input
              type="text"
              value={address.fullName}
              onChange={e => onChange('fullName', e.target.value)}
              className={cn(inputClass, getError('fullName') && 'border-error-500')}
              placeholder="John Doe"
            />
            {getError('fullName') && <p className="text-xs text-error-500 mt-1">{getError('fullName')}</p>}
          </div>
          <div>
            <label className={labelClass}>Company Name</label>
            <input
              type="text"
              value={address.companyName}
              onChange={e => onChange('companyName', e.target.value)}
              className={inputClass}
              placeholder="Acme Corporation (optional)"
            />
          </div>
          <div>
            <label className={labelClass}>Email Address <span className="text-error-500">*</span></label>
            <input
              type="email"
              value={address.email}
              onChange={e => onChange('email', e.target.value)}
              className={cn(inputClass, getError('email') && 'border-error-500')}
              placeholder="john@example.com"
            />
            {getError('email') && <p className="text-xs text-error-500 mt-1">{getError('email')}</p>}
          </div>
          <div>
            <label className={labelClass}>Phone Number <span className="text-error-500">*</span></label>
            <input
              type="tel"
              value={address.phone}
              onChange={e => onChange('phone', formatPhoneNumber(e.target.value))}
              className={cn(inputClass, getError('phone') && 'border-error-500')}
              placeholder="(555) 123-4567"
            />
            {getError('phone') && <p className="text-xs text-error-500 mt-1">{getError('phone')}</p>}
          </div>
        </div>
      </div>

      {/* Address */}
      <div className={cn('p-6 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
        <div className="flex items-center gap-2 mb-5">
          <MapPin className="w-4 h-4 text-primary-500" />
          <h3 className={cn('text-sm font-semibold uppercase tracking-wide', darkMode ? 'text-slate-300' : 'text-slate-700')}>Address</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className={labelClass}>Street Address <span className="text-error-500">*</span></label>
            <input
              type="text"
              value={address.street1}
              onChange={e => onChange('street1', e.target.value)}
              className={cn(inputClass, getError('street1') && 'border-error-500')}
              placeholder="123 Main Street"
            />
            {getError('street1') && <p className="text-xs text-error-500 mt-1">{getError('street1')}</p>}
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Address Line 2</label>
            <input
              type="text"
              value={address.street2}
              onChange={e => onChange('street2', e.target.value)}
              className={inputClass}
              placeholder="Apt, Suite, Floor (optional)"
            />
          </div>
          <div>
            <label className={labelClass}>Country <span className="text-error-500">*</span></label>
            <select
              value={address.country}
              onChange={e => onChange('country', e.target.value)}
              className={inputClass}
            >
              {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>City <span className="text-error-500">*</span></label>
            <input
              type="text"
              value={address.city}
              onChange={e => onChange('city', e.target.value)}
              className={cn(inputClass, getError('city') && 'border-error-500')}
              placeholder="New York"
            />
            {getError('city') && <p className="text-xs text-error-500 mt-1">{getError('city')}</p>}
          </div>
          <div>
            <label className={labelClass}>State/Province <span className="text-error-500">*</span></label>
            {address.country === 'United States' ? (
              <select
                value={address.state}
                onChange={e => onChange('state', e.target.value)}
                className={cn(inputClass, getError('state') && 'border-error-500')}
              >
                <option value="">Select state</option>
                {US_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            ) : (
              <input
                type="text"
                value={address.state}
                onChange={e => onChange('state', e.target.value)}
                className={cn(inputClass, getError('state') && 'border-error-500')}
                placeholder="Province"
              />
            )}
            {getError('state') && <p className="text-xs text-error-500 mt-1">{getError('state')}</p>}
          </div>
          <div>
            <label className={labelClass}>ZIP/Postal Code <span className="text-error-500">*</span></label>
            <input
              type="text"
              value={address.zipCode}
              onChange={e => onChange('zipCode', e.target.value)}
              className={cn(inputClass, getError('zipCode') && 'border-error-500')}
              placeholder="10001"
            />
            {getError('zipCode') && <p className="text-xs text-error-500 mt-1">{getError('zipCode')}</p>}
          </div>
        </div>
      </div>

      {/* Additional Info */}
      <div className={cn('p-6 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
        <div className="flex items-center gap-2 mb-5">
          <Hash className="w-4 h-4 text-primary-500" />
          <h3 className={cn('text-sm font-semibold uppercase tracking-wide', darkMode ? 'text-slate-300' : 'text-slate-700')}>Additional Details</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Reference Number</label>
            <input
              type="text"
              value={address.referenceNumber}
              onChange={e => onChange('referenceNumber', e.target.value)}
              className={inputClass}
              placeholder="PO-12345 (optional)"
            />
          </div>
          <div>
            <label className={labelClass}>Tax ID</label>
            <input
              type="text"
              value={address.taxId}
              onChange={e => onChange('taxId', e.target.value)}
              className={inputClass}
              placeholder="For international (optional)"
            />
          </div>
          {showDeliveryOptions && (
            <>
              <div className="md:col-span-2">
                <label className={labelClass}>Delivery Instructions</label>
                <textarea
                  value={address.deliveryInstructions}
                  onChange={e => onChange('deliveryInstructions', e.target.value)}
                  className={cn(inputClass, 'resize-none')}
                  rows={2}
                  placeholder="Leave at door, ring bell, etc."
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Address Type</label>
                <div className="flex gap-4 mt-2">
                  {(['residential', 'business'] as const).map(type => (
                    <label key={type} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="addressType"
                        checked={address.addressType === type}
                        onChange={() => onChange('addressType', type)}
                        className="w-4 h-4 text-primary-600"
                      />
                      <span className={cn('text-sm', darkMode ? 'text-slate-300' : 'text-slate-700')}>
                        {type === 'residential' ? 'Residential' : 'Business'}
                      </span>
                      {type === 'residential' ? <Home className="w-4 h-4 text-slate-400" /> : <Building className="w-4 h-4 text-slate-400" />}
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
        <div className="mt-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={address.isDefault}
              onChange={e => onChange('isDefault', e.target.checked)}
              className="w-4 h-4 rounded text-primary-600"
            />
            <span className={cn('text-sm', darkMode ? 'text-slate-300' : 'text-slate-700')}>
              Save as default {prefix === 'sender' ? 'sender' : 'recipient'} address
            </span>
          </label>
        </div>
      </div>
    </div>
  );
};

// ============== PACKAGE DETAILS STEP ==============
const PackageDetailsStep: React.FC<{
  packageDetails: FormState['packageDetails'];
  errors: ValidationErrors;
  onChange: (field: string, value: string | number | boolean) => void;
  darkMode: boolean;
}> = ({ packageDetails, errors, onChange, darkMode }) => {
  const inputClass = cn(
    'w-full px-4 py-2.5 rounded-lg border text-sm transition-all',
    darkMode
      ? 'bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-primary-500'
      : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-primary-500'
  );

  const labelClass = cn('block text-sm font-medium mb-1.5', darkMode ? 'text-slate-300' : 'text-slate-700');

  const packageTypeIcons: Record<PackageType, React.FC<{ className?: string }>> = {
    envelope: Mail,
    small: Package,
    box: Box,
    padded: FileText,
    tube: Cylinder,
    large: Archive,
    custom: Settings,
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className={cn('text-2xl font-bold', darkMode ? 'text-white' : 'text-slate-900')}>Package Details</h2>
        <p className={cn('text-sm mt-1', darkMode ? 'text-slate-400' : 'text-slate-500')}>
          Specify your package type, dimensions, and shipping preferences
        </p>
      </div>

      {/* Package Type */}
      <div className={cn('p-6 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
        <div className="flex items-center gap-2 mb-5">
          <Box className="w-4 h-4 text-primary-500" />
          <h3 className={cn('text-sm font-semibold uppercase tracking-wide', darkMode ? 'text-slate-300' : 'text-slate-700')}>Package Type</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {PACKAGE_TYPES.map(type => {
            const Icon = packageTypeIcons[type.value] || Package;
            const isSelected = packageDetails.packageType === type.value;
            return (
              <button
                key={type.value}
                onClick={() => onChange('packageType', type.value)}
                className={cn(
                  'flex flex-col items-center p-4 rounded-lg border-2 transition-all',
                  isSelected
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/10'
                    : darkMode
                    ? 'border-slate-700 hover:border-slate-600'
                    : 'border-slate-200 hover:border-slate-300'
                )}
              >
                <Icon className={cn('w-6 h-6 mb-2', isSelected ? 'text-primary-500' : darkMode ? 'text-slate-400' : 'text-slate-500')} />
                <span className={cn('text-xs font-medium text-center', isSelected ? 'text-primary-600 dark:text-primary-400' : darkMode ? 'text-slate-300' : 'text-slate-700')}>
                  {type.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dimensions & Weight */}
      <div className={cn('p-6 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
        <div className="flex items-center gap-2 mb-5">
          <Package className="w-4 h-4 text-primary-500" />
          <h3 className={cn('text-sm font-semibold uppercase tracking-wide', darkMode ? 'text-slate-300' : 'text-slate-700')}>Dimensions & Weight</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className={labelClass}>Weight <span className="text-error-500">*</span></label>
            <div className="flex gap-2">
              <input
                type="number"
                value={packageDetails.weight}
                onChange={e => onChange('weight', e.target.value)}
                className={cn(inputClass, errors['package.weight'] && 'border-error-500', 'flex-1')}
                placeholder="0.0"
                step="0.1"
              />
              <select
                value={packageDetails.weightUnit}
                onChange={e => onChange('weightUnit', e.target.value)}
                className={cn(inputClass, 'w-20')}
              >
                <option value="lb">lb</option>
                <option value="kg">kg</option>
              </select>
            </div>
            {errors['package.weight'] && <p className="text-xs text-error-500 mt-1">{errors['package.weight']}</p>}
          </div>
          <div>
            <label className={labelClass}>Length <span className="text-error-500">*</span></label>
            <input
              type="number"
              value={packageDetails.length}
              onChange={e => onChange('length', e.target.value)}
              className={cn(inputClass, errors['package.length'] && 'border-error-500')}
              placeholder="0"
            />
            {errors['package.length'] && <p className="text-xs text-error-500 mt-1">{errors['package.length']}</p>}
          </div>
          <div>
            <label className={labelClass}>Width <span className="text-error-500">*</span></label>
            <input
              type="number"
              value={packageDetails.width}
              onChange={e => onChange('width', e.target.value)}
              className={cn(inputClass, errors['package.width'] && 'border-error-500')}
              placeholder="0"
            />
            {errors['package.width'] && <p className="text-xs text-error-500 mt-1">{errors['package.width']}</p>}
          </div>
          <div>
            <label className={labelClass}>Height <span className="text-error-500">*</span></label>
            <div className="flex gap-2">
              <input
                type="number"
                value={packageDetails.height}
                onChange={e => onChange('height', e.target.value)}
                className={cn(inputClass, errors['package.height'] && 'border-error-500', 'flex-1')}
                placeholder="0"
              />
              <select
                value={packageDetails.dimensionUnit}
                onChange={e => onChange('dimensionUnit', e.target.value)}
                className={cn(inputClass, 'w-16')}
              >
                <option value="in">in</option>
                <option value="cm">cm</option>
              </select>
            </div>
            {errors['package.height'] && <p className="text-xs text-error-500 mt-1">{errors['package.height']}</p>}
          </div>
        </div>
      </div>

      {/* Shipping Method */}
      <div className={cn('p-6 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
        <div className="flex items-center gap-2 mb-5">
          <Truck className="w-4 h-4 text-primary-500" />
          <h3 className={cn('text-sm font-semibold uppercase tracking-wide', darkMode ? 'text-slate-300' : 'text-slate-700')}>Shipping Method</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {SHIPPING_METHODS.map(method => {
            const isSelected = packageDetails.shippingMethod === method.value;
            return (
              <button
                key={method.value}
                onClick={() => onChange('shippingMethod', method.value)}
                className={cn(
                  'text-left p-4 rounded-lg border-2 transition-all',
                  isSelected
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/10'
                    : darkMode
                    ? 'border-slate-700 hover:border-slate-600'
                    : 'border-slate-200 hover:border-slate-300'
                )}
              >
                <p className={cn('text-sm font-medium', isSelected ? 'text-primary-600 dark:text-primary-400' : darkMode ? 'text-slate-200' : 'text-slate-800')}>
                  {method.label}
                </p>
                <p className={cn('text-xs mt-1', darkMode ? 'text-slate-400' : 'text-slate-500')}>{method.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Package Options */}
      <div className={cn('p-6 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
        <div className="flex items-center gap-2 mb-5">
          <Settings className="w-4 h-4 text-primary-500" />
          <h3 className={cn('text-sm font-semibold uppercase tracking-wide', darkMode ? 'text-slate-300' : 'text-slate-700')}>Package Options</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { key: 'isFragile', label: 'Fragile', icon: AlertCircle },
            { key: 'isHazardous', label: 'Hazardous Materials', icon: AlertCircle },
            { key: 'requiresSignature', label: 'Signature Required', icon: FileCheck },
            { key: 'isTemperatureControlled', label: 'Temperature Controlled', icon: Settings },
          ].map(option => {
            const Icon = option.icon;
            const isChecked = packageDetails[option.key as keyof typeof packageDetails] as boolean;
            return (
              <label key={option.key} className={cn(
                'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all',
                isChecked
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/10'
                  : darkMode
                  ? 'border-slate-700 hover:border-slate-600'
                  : 'border-slate-200 hover:border-slate-300'
              )}>
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={e => onChange(option.key, e.target.checked)}
                  className="w-4 h-4 rounded text-primary-600"
                />
                <Icon className={cn('w-4 h-4', isChecked ? 'text-primary-500' : 'text-slate-400')} />
                <span className={cn('text-sm', darkMode ? 'text-slate-300' : 'text-slate-700')}>{option.label}</span>
              </label>
            );
          })}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div>
            <label className={labelClass}>Insurance Value (USD)</label>
            <input
              type="number"
              value={packageDetails.insuranceValue}
              onChange={e => onChange('insuranceValue', e.target.value)}
              className={inputClass}
              placeholder="0.00"
            />
          </div>
          <div>
            <label className={labelClass}>Number of Packages</label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onChange('packageCount', Math.max(1, packageDetails.packageCount - 1))}
                className={cn('p-2 rounded-lg border', darkMode ? 'border-slate-700 hover:bg-slate-700' : 'border-slate-300 hover:bg-slate-100')}
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                value={packageDetails.packageCount}
                onChange={e => onChange('packageCount', Math.max(1, parseInt(e.target.value) || 1))}
                className={cn(inputClass, 'text-center w-20')}
                min={1}
              />
              <button
                onClick={() => onChange('packageCount', packageDetails.packageCount + 1)}
                className={cn('p-2 rounded-lg border', darkMode ? 'border-slate-700 hover:bg-slate-700' : 'border-slate-300 hover:bg-slate-100')}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <label className={labelClass}>Package Description <span className="text-error-500">*</span></label>
          <textarea
            value={packageDetails.description}
            onChange={e => onChange('description', e.target.value)}
            className={cn(inputClass, 'resize-none', errors['package.description'] && 'border-error-500')}
            rows={2}
            placeholder="Describe the contents of your package"
          />
          {errors['package.description'] && <p className="text-xs text-error-500 mt-1">{errors['package.description']}</p>}
        </div>
      </div>
    </div>
  );
};

// ============== SERVICE SELECTION ==============
const ServiceSelection: React.FC<{
  carrier: Carrier;
  selectedService: CarrierService | null;
  onSelect: (service: CarrierService) => void;
  error?: string;
  darkMode: boolean;
}> = ({ carrier, selectedService, onSelect, error, darkMode }) => {
  const services = CARRIER_SERVICES.filter(s => s.carrier === carrier);

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, [carrier]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className={cn('text-2xl font-bold', darkMode ? 'text-white' : 'text-slate-900')}>Select Shipping Service</h2>
        <p className={cn('text-sm mt-1', darkMode ? 'text-slate-400' : 'text-slate-500')}>
          Choose from available {carrier?.toUpperCase()} shipping services
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-error-500 text-sm bg-error-50 dark:bg-error-500/10 p-3 rounded-lg">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className={cn('p-6 rounded-xl border animate-pulse', darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200')}>
              <div className={cn('h-4 w-32 rounded', darkMode ? 'bg-slate-700' : 'bg-slate-200')} />
              <div className={cn('h-3 w-48 rounded mt-3', darkMode ? 'bg-slate-700' : 'bg-slate-200')} />
              <div className={cn('h-6 w-20 rounded mt-4', darkMode ? 'bg-slate-700' : 'bg-slate-200')} />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map(service => {
            const isSelected = selectedService?.id === service.id;
            return (
              <motion.button
                key={service.id}
                onClick={() => onSelect(service)}
                whileHover={{ scale: 1.01 }}
                className={cn(
                  'relative text-left p-6 rounded-xl border-2 transition-all',
                  isSelected
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/10 shadow-lg'
                    : darkMode
                    ? 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
                )}
              >
                {isSelected && (
                  <div className="absolute top-4 right-4 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
                <h3 className={cn('text-lg font-semibold', darkMode ? 'text-white' : 'text-slate-900')}>{service.name}</h3>
                <p className={cn('text-sm mt-1', darkMode ? 'text-slate-400' : 'text-slate-500')}>{service.description}</p>
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center gap-1.5 text-sm">
                    <Clock className="w-4 h-4 text-primary-500" />
                    <span className={darkMode ? 'text-slate-300' : 'text-slate-600'}>{service.estimatedDays} days</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm">
                    {service.tracking && <CheckCircle className="w-4 h-4 text-success-500" />}
                    <span className={darkMode ? 'text-slate-300' : 'text-slate-600'}>Tracking</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm">
                    {service.insurance && <Shield className="w-4 h-4 text-success-500" />}
                    <span className={darkMode ? 'text-slate-300' : 'text-slate-600'}>Insurance</span>
                  </div>
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-primary-600">${service.price.toFixed(2)}</span>
                  <span className={cn('text-sm', darkMode ? 'text-slate-400' : 'text-slate-500')}>+ $2.50 platform fee</span>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ============== ADDITIONAL OPTIONS ==============
const AdditionalOptionsStep: React.FC<{
  options: FormState['additionalOptions'];
  onChange: (field: string, value: string | boolean) => void;
  darkMode: boolean;
}> = ({ options, onChange, darkMode }) => {
  const inputClass = cn(
    'w-full px-4 py-2.5 rounded-lg border text-sm transition-all',
    darkMode
      ? 'bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-primary-500'
      : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-primary-500'
  );

  const labelClass = cn('block text-sm font-medium mb-1.5', darkMode ? 'text-slate-300' : 'text-slate-700');

  return (
    <div className="space-y-6">
      <div>
        <h2 className={cn('text-2xl font-bold', darkMode ? 'text-white' : 'text-slate-900')}>Additional Options</h2>
        <p className={cn('text-sm mt-1', darkMode ? 'text-slate-400' : 'text-slate-500')}>
          Customize your shipment with additional services
        </p>
      </div>

      <div className={cn('p-6 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
        <div className="flex items-center gap-2 mb-5">
          <Settings className="w-4 h-4 text-primary-500" />
          <h3 className={cn('text-sm font-semibold uppercase tracking-wide', darkMode ? 'text-slate-300' : 'text-slate-700')}>Delivery Options</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { key: 'signatureRequired', label: 'Signature on Delivery', description: 'Require recipient signature' },
            { key: 'saturdayDelivery', label: 'Saturday Delivery', description: 'Deliver on weekends' },
            { key: 'holdForPickup', label: 'Hold for Pickup', description: 'Hold at carrier location' },
            { key: 'deliveryConfirmation', label: 'Delivery Confirmation', description: 'Get delivery notification' },
          ].map(option => {
            const isChecked = options[option.key as keyof typeof options] as boolean;
            return (
              <label key={option.key} className={cn(
                'flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-all',
                isChecked
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/10'
                  : darkMode
                  ? 'border-slate-700 hover:border-slate-600'
                  : 'border-slate-200 hover:border-slate-300'
              )}>
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={e => onChange(option.key, e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded text-primary-600"
                />
                <div>
                  <p className={cn('text-sm font-medium', darkMode ? 'text-slate-200' : 'text-slate-800')}>{option.label}</p>
                  <p className={cn('text-xs mt-0.5', darkMode ? 'text-slate-400' : 'text-slate-500')}>{option.description}</p>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      <div className={cn('p-6 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
        <div className="flex items-center gap-2 mb-5">
          <FileText className="w-4 h-4 text-primary-500" />
          <h3 className={cn('text-sm font-semibold uppercase tracking-wide', darkMode ? 'text-slate-300' : 'text-slate-700')}>Additional Details</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Insurance Amount (USD)</label>
            <input
              type="number"
              value={options.insuranceAmount}
              onChange={e => onChange('insuranceAmount', e.target.value)}
              className={inputClass}
              placeholder="0.00"
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Special Instructions</label>
            <textarea
              value={options.specialInstructions}
              onChange={e => onChange('specialInstructions', e.target.value)}
              className={cn(inputClass, 'resize-none')}
              rows={3}
              placeholder="Any special handling or delivery instructions..."
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Package Notes</label>
            <textarea
              value={options.packageNotes}
              onChange={e => onChange('packageNotes', e.target.value)}
              className={cn(inputClass, 'resize-none')}
              rows={2}
              placeholder="Internal notes for your reference..."
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// ============== REVIEW STEP ==============
const ReviewStep: React.FC<{
  formState: FormState;
  platformFee: number;
  totalCost: number;
  onEdit: (step: WizardStep) => void;
  darkMode: boolean;
}> = ({ formState, platformFee, totalCost, onEdit, darkMode }) => {
  const { sender, recipient, packageDetails, selectedService } = formState;

  const SummaryCard: React.FC<{ title: string; editStep: WizardStep; children: React.ReactNode }> = ({ title, editStep, children }) => (
    <div className={cn('p-5 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
      <div className="flex items-center justify-between mb-4">
        <h3 className={cn('text-sm font-semibold uppercase tracking-wide', darkMode ? 'text-slate-300' : 'text-slate-700')}>{title}</h3>
        <button
          onClick={() => onEdit(editStep)}
          className="text-xs font-medium text-primary-600 hover:text-primary-700"
        >
          Edit
        </button>
      </div>
      {children}
    </div>
  );

  const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-700 last:border-0">
      <span className={cn('text-sm', darkMode ? 'text-slate-400' : 'text-slate-500')}>{label}</span>
      <span className={cn('text-sm font-medium text-right', darkMode ? 'text-slate-200' : 'text-slate-800')}>{value || '--'}</span>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className={cn('text-2xl font-bold', darkMode ? 'text-white' : 'text-slate-900')}>Review Your Shipment</h2>
        <p className={cn('text-sm mt-1', darkMode ? 'text-slate-400' : 'text-slate-500')}>
          Please verify all details before proceeding to payment
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SummaryCard title="Sender" editStep="sender">
          <InfoRow label="Name" value={sender.fullName} />
          <InfoRow label="Company" value={sender.companyName} />
          <InfoRow label="Email" value={sender.email} />
          <InfoRow label="Phone" value={sender.phone} />
          <InfoRow label="Address" value={`${sender.street1}, ${sender.city}, ${sender.state} ${sender.zipCode}`} />
        </SummaryCard>

        <SummaryCard title="Recipient" editStep="recipient">
          <InfoRow label="Name" value={recipient.fullName} />
          <InfoRow label="Company" value={recipient.companyName} />
          <InfoRow label="Email" value={recipient.email} />
          <InfoRow label="Phone" value={recipient.phone} />
          <InfoRow label="Address" value={`${recipient.street1}, ${recipient.city}, ${recipient.state} ${recipient.zipCode}`} />
        </SummaryCard>

        <SummaryCard title="Package" editStep="package">
          <InfoRow label="Type" value={PACKAGE_TYPES.find(p => p.value === packageDetails.packageType)?.label || ''} />
          <InfoRow label="Weight" value={`${packageDetails.weight} ${packageDetails.weightUnit}`} />
          <InfoRow label="Dimensions" value={`${packageDetails.length} x ${packageDetails.width} x ${packageDetails.height} ${packageDetails.dimensionUnit}`} />
          <InfoRow label="Description" value={packageDetails.description} />
          <InfoRow label="Quantity" value={`${packageDetails.packageCount} package(s)`} />
        </SummaryCard>

        <SummaryCard title="Shipping Service" editStep="service">
          <InfoRow label="Carrier" value={formState.carrier?.toUpperCase() || ''} />
          <InfoRow label="Service" value={selectedService?.name || ''} />
          <InfoRow label="Estimated Delivery" value={`${selectedService?.estimatedDays || ''} business days`} />
          <InfoRow label="Tracking" value={selectedService?.tracking ? 'Included' : 'Not available'} />
          <InfoRow label="Insurance" value={selectedService?.insurance ? 'Included' : 'Not included'} />
        </SummaryCard>
      </div>

      {/* Price Breakdown */}
      <div className={cn('p-6 rounded-xl', darkMode ? 'bg-gradient-to-r from-slate-800 to-slate-900' : 'bg-gradient-to-r from-slate-800 to-slate-900')}>
        <h3 className="text-sm font-semibold text-white uppercase tracking-wide mb-4">Price Breakdown</h3>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-300">Carrier Cost ({selectedService?.name})</span>
            <span className="text-white font-medium">${(selectedService?.price || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-300">Platform Fee</span>
            <span className="text-white font-medium">${platformFee.toFixed(2)}</span>
          </div>
          <div className="border-t border-slate-700 pt-2 mt-2 flex justify-between">
            <span className="text-lg font-semibold text-white">Total</span>
            <span className="text-2xl font-bold text-white">${totalCost.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============== PAYMENT STEP ==============
const PaymentStep: React.FC<{
  payment: FormState['payment'];
  errors: ValidationErrors;
  onChange: (field: string, value: string | boolean) => void;
  totalCost: number;
  isLoading: boolean;
  onSubmit: () => void;
  darkMode: boolean;
}> = ({ payment, errors, onChange, totalCost, darkMode }) => {
  const [bankSearchOpen, setBankSearchOpen] = useState(false);
  const [bankSearch, setBankSearch] = useState('');

  const inputClass = cn(
    'w-full px-4 py-2.5 rounded-lg border text-sm transition-all',
    darkMode
      ? 'bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-primary-500'
      : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-primary-500'
  );

  const labelClass = cn('block text-sm font-medium mb-1.5', darkMode ? 'text-slate-300' : 'text-slate-700');

  const banks = BANKS_BY_COUNTRY[payment.bankCountry] || [];
  const filteredBanks = banks.filter(b => b.toLowerCase().includes(bankSearch.toLowerCase()));

  return (
    <div className="space-y-6">
      <div>
        <h2 className={cn('text-2xl font-bold', darkMode ? 'text-white' : 'text-slate-900')}>Payment</h2>
        <p className={cn('text-sm mt-1', darkMode ? 'text-slate-400' : 'text-slate-500')}>
          Complete your purchase securely
        </p>
      </div>

      {/* Payment Methods */}
      <div className={cn('p-6 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
        <h3 className={cn('text-sm font-semibold uppercase tracking-wide mb-4', darkMode ? 'text-slate-300' : 'text-slate-700')}>
          Payment Method
        </h3>

        {/* Cards */}
        <div className="mb-6">
          <p className={cn('text-xs font-medium mb-3', darkMode ? 'text-slate-400' : 'text-slate-500')}>Credit / Debit Card</p>
          <button
            onClick={() => onChange('method', 'card')}
            className={cn(
              'w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all',
              payment.method === 'card'
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/10'
                : darkMode
                ? 'border-slate-700 hover:border-slate-600'
                : 'border-slate-200 hover:border-slate-300'
            )}
          >
            <span className={cn('text-sm font-medium', darkMode ? 'text-slate-200' : 'text-slate-800')}>Pay with Card</span>
            <div className="flex items-center gap-2">
              <VisaLogo className="h-5 w-auto" />
              <MastercardLogo className="h-5 w-auto" />
              <AmexLogo className="h-5 w-auto" />
              <DiscoverLogo className="h-5 w-auto" />
            </div>
          </button>
        </div>

        {/* Digital Payments */}
        <div className="mb-6">
          <p className={cn('text-xs font-medium mb-3', darkMode ? 'text-slate-400' : 'text-slate-500')}>Digital Payments</p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'apple_pay', Logo: ApplePayLogo },
              { id: 'google_pay', Logo: GooglePayLogo },
              { id: 'paypal', Logo: PayPalLogo },
            ].map(pm => {
              const isSelected = payment.method === pm.id;
              return (
                <button
                  key={pm.id}
                  onClick={() => onChange('method', pm.id)}
                  className={cn(
                    'flex items-center justify-center p-4 rounded-lg border-2 transition-all',
                    isSelected
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/10'
                      : darkMode
                      ? 'border-slate-700 hover:border-slate-600'
                      : 'border-slate-200 hover:border-slate-300'
                  )}
                >
                  <pm.Logo className="h-8 w-auto" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Bank Transfer */}
        <div>
          <p className={cn('text-xs font-medium mb-3', darkMode ? 'text-slate-400' : 'text-slate-500')}>Bank Transfer</p>
          <button
            onClick={() => onChange('method', 'bank')}
            className={cn(
              'w-full flex items-center gap-4 p-4 rounded-lg border-2 transition-all',
              payment.method === 'bank'
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/10'
                : darkMode
                ? 'border-slate-700 hover:border-slate-600'
                : 'border-slate-200 hover:border-slate-300'
            )}
          >
            <BankIcon className="h-10 w-auto" />
            <div className="text-left">
              <p className={cn('text-sm font-medium', darkMode ? 'text-slate-200' : 'text-slate-800')}>Bank Transfer</p>
              <p className={cn('text-xs', darkMode ? 'text-slate-400' : 'text-slate-500')}>Pay via bank transfer</p>
            </div>
          </button>
        </div>
      </div>

      {/* Card Form */}
      {payment.method === 'card' && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className={cn('p-6 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}
        >
          <h3 className={cn('text-sm font-semibold uppercase tracking-wide mb-4', darkMode ? 'text-slate-300' : 'text-slate-700')}>
            Card Details
          </h3>
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Cardholder Name <span className="text-error-500">*</span></label>
              <input
                type="text"
                value={payment.cardName}
                onChange={e => onChange('cardName', e.target.value)}
                className={cn(inputClass, errors['payment.cardName'] && 'border-error-500')}
                placeholder="John Doe"
              />
              {errors['payment.cardName'] && <p className="text-xs text-error-500 mt-1">{errors['payment.cardName']}</p>}
            </div>
            <div>
              <label className={labelClass}>Card Number <span className="text-error-500">*</span></label>
              <input
                type="text"
                value={payment.cardNumber}
                onChange={e => onChange('cardNumber', formatCardNumber(e.target.value))}
                className={cn(inputClass, errors['payment.cardNumber'] && 'border-error-500')}
                placeholder="1234 5678 9012 3456"
                maxLength={19}
              />
              {errors['payment.cardNumber'] && <p className="text-xs text-error-500 mt-1">{errors['payment.cardNumber']}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Expiry <span className="text-error-500">*</span></label>
                <input
                  type="text"
                  value={payment.cardExpiry}
                  onChange={e => onChange('cardExpiry', formatExpiry(e.target.value))}
                  className={cn(inputClass, errors['payment.cardExpiry'] && 'border-error-500')}
                  placeholder="MM/YY"
                  maxLength={5}
                />
                {errors['payment.cardExpiry'] && <p className="text-xs text-error-500 mt-1">{errors['payment.cardExpiry']}</p>}
              </div>
              <div>
                <label className={labelClass}>CVC <span className="text-error-500">*</span></label>
                <input
                  type="text"
                  value={payment.cardCvc}
                  onChange={e => onChange('cardCvc', e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className={cn(inputClass, errors['payment.cardCvc'] && 'border-error-500')}
                  placeholder="123"
                  maxLength={4}
                />
                {errors['payment.cardCvc'] && <p className="text-xs text-error-500 mt-1">{errors['payment.cardCvc']}</p>}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Bank Selection */}
      {payment.method === 'bank' && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className={cn('p-6 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}
        >
          <h3 className={cn('text-sm font-semibold uppercase tracking-wide mb-4', darkMode ? 'text-slate-300' : 'text-slate-700')}>
            Select Your Bank
          </h3>
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Country</label>
              <select
                value={payment.bankCountry}
                onChange={e => {
                  onChange('bankCountry', e.target.value);
                  onChange('selectedBank', '');
                }}
                className={inputClass}
              >
                {Object.keys(BANKS_BY_COUNTRY).map(country => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>
            </div>
            <div className="relative">
              <label className={labelClass}>Bank <span className="text-error-500">*</span></label>
              <div
                onClick={() => setBankSearchOpen(!bankSearchOpen)}
                className={cn(inputClass, 'cursor-pointer flex items-center justify-between', errors['payment.selectedBank'] && 'border-error-500')}
              >
                <div className="flex items-center gap-2 flex-1">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={bankSearchOpen ? bankSearch : payment.selectedBank}
                    onChange={e => setBankSearch(e.target.value)}
                    onFocus={() => setBankSearchOpen(true)}
                    className="bg-transparent outline-none flex-1"
                    placeholder="Search banks..."
                    onClick={e => e.stopPropagation()}
                  />
                </div>
                <ChevronDown className={cn('w-4 h-4 transition-transform', bankSearchOpen && 'rotate-180')} />
              </div>
              {bankSearchOpen && (
                <div className={cn('absolute z-50 w-full mt-1 rounded-lg border shadow-xl max-h-48 overflow-y-auto', darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200')}>
                  {filteredBanks.length === 0 ? (
                    <div className="px-4 py-3 text-sm text-slate-500">No banks found</div>
                  ) : (
                    filteredBanks.map(bank => (
                      <button
                        key={bank}
                        onClick={() => {
                          onChange('selectedBank', bank);
                          setBankSearchOpen(false);
                          setBankSearch('');
                        }}
                        className={cn(
                          'w-full text-left px-4 py-2.5 text-sm transition-colors',
                          payment.selectedBank === bank
                            ? 'bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-400'
                            : darkMode
                            ? 'hover:bg-slate-700 text-slate-200'
                            : 'hover:bg-slate-50 text-slate-800'
                        )}
                      >
                        {bank}
                      </button>
                    ))
                  )}
                </div>
              )}
              {errors['payment.selectedBank'] && <p className="text-xs text-error-500 mt-1">{errors['payment.selectedBank']}</p>}
            </div>
          </div>
        </motion.div>
      )}

      {/* Promo Code */}
      <div className={cn('p-6 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
        <div className="flex items-center gap-2 mb-4">
          <Tag className="w-4 h-4 text-primary-500" />
          <h3 className={cn('text-sm font-semibold uppercase tracking-wide', darkMode ? 'text-slate-300' : 'text-slate-700')}>Promo Code</h3>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={payment.promoCode}
            onChange={e => onChange('promoCode', e.target.value.toUpperCase())}
            className={cn(inputClass, 'flex-1')}
            placeholder="Enter promo code"
          />
          <button className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors">
            Apply
          </button>
        </div>
      </div>

      {/* Total */}
      <div className={cn('p-6 rounded-xl', darkMode ? 'bg-gradient-to-r from-primary-900 to-primary-800' : 'bg-gradient-to-r from-primary-600 to-primary-700')}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-primary-100">Total Amount</p>
            <p className="text-3xl font-bold text-white">${totalCost.toFixed(2)}</p>
          </div>
          <div className="flex items-center gap-2 text-primary-100 text-sm">
            <Shield className="w-4 h-4" />
            <span>Secure Payment</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============== LABEL GENERATED STEP ==============
const LabelGeneratedStep: React.FC<{
  order: Order;
  formState: FormState;
  onReset: () => void;
  onViewHistory: () => void;
  darkMode: boolean;
}> = ({ order, formState, onReset, onViewHistory, darkMode }) => {
  const [emailSent, setEmailSent] = useState(false);

  const handleDownload = () => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [152, 102] });
    const { sender, recipient, packageDetails, selectedService, carrier } = formState;
    const carrierName = carrier?.toUpperCase() || '';

    doc.setDrawColor(0);
    doc.setLineWidth(0.5);
    doc.rect(2, 2, 148, 98);

    doc.setFillColor(30, 41, 59);
    doc.rect(2, 2, 148, 14, 'F');

    doc.setTextColor(255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(carrierName, 8, 11);
    doc.setFontSize(8);
    doc.text(selectedService?.name || '', 8, 14);
    doc.text('SHIP DATE: ' + new Date().toLocaleDateString(), 100, 11);

    doc.setTextColor(0);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.text('FROM:', 6, 22);
    doc.setFont('helvetica', 'normal');
    doc.text(sender.fullName, 6, 26);
    doc.text(sender.street1, 6, 30);
    doc.text(`${sender.city}, ${sender.state} ${sender.zipCode}`, 6, 34);

    doc.setFont('helvetica', 'bold');
    doc.text('TO:', 80, 22);
    doc.setFontSize(9);
    doc.text(recipient.fullName, 80, 28);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(recipient.street1, 80, 33);
    doc.text(`${recipient.city}, ${recipient.state} ${recipient.zipCode}`, 80, 38);

    doc.setDrawColor(0);
    doc.line(2, 55, 150, 55);

    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.text('TRACKING:', 6, 62);
    doc.setFontSize(9);
    doc.text(order.trackingNumber, 6, 68);

    // Barcode simulation
    for (let i = 0; i < 40; i++) {
      if (Math.random() > 0.3) {
        doc.setFillColor(0, 0, 0);
        doc.rect(6 + i * 2, 72, Math.random() > 0.5 ? 1 : 1.5, 12, 'F');
      }
    }

    doc.setFontSize(6);
    doc.text(`WT: ${packageDetails.weight} ${packageDetails.weightUnit}`, 105, 62);
    doc.text(`DIM: ${packageDetails.length}x${packageDetails.width}x${packageDetails.height} ${packageDetails.dimensionUnit}`, 105, 66);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`$${order.totalCost.toFixed(2)}`, 130, 95);

    doc.save(`${carrierName}_label_${order.id}.pdf`);
  };

  const handleEmail = () => {
    setEmailSent(true);
    setTimeout(() => setEmailSent(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-success-500/10 mb-4"
        >
          <CheckCircle className="w-8 h-8 text-success-500" />
        </motion.div>
        <h2 className={cn('text-2xl font-bold', darkMode ? 'text-white' : 'text-slate-900')}>Label Generated Successfully</h2>
        <p className={cn('text-sm mt-1', darkMode ? 'text-slate-400' : 'text-slate-500')}>
          Your shipping label is ready for download
        </p>
      </div>

      {/* Order Info */}
      <div className={cn('p-6 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className={cn('text-xs', darkMode ? 'text-slate-400' : 'text-slate-500')}>Order ID</p>
            <p className={cn('text-lg font-bold', darkMode ? 'text-white' : 'text-slate-900')}>{order.id}</p>
          </div>
          <span className="px-3 py-1 text-xs font-medium bg-success-500/10 text-success-600 rounded-full">
            PAID - ${order.totalCost.toFixed(2)}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Tracking Number</p>
            <p className={cn('font-mono font-medium', darkMode ? 'text-white' : 'text-slate-900')}>{order.trackingNumber}</p>
          </div>
          <div>
            <p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Estimated Delivery</p>
            <p className={cn('font-medium', darkMode ? 'text-white' : 'text-slate-900')}>{order.estimatedDelivery}</p>
          </div>
        </div>
      </div>

      {/* Label Preview Placeholder */}
      <div className={cn('p-8 rounded-xl border flex flex-col items-center justify-center', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200')}>
        <FileText className={cn('w-16 h-16 mb-4', darkMode ? 'text-slate-600' : 'text-slate-300')} />
        <p className={cn('text-sm font-medium', darkMode ? 'text-slate-300' : 'text-slate-700')}>Shipping Label Ready</p>
        <p className={cn('text-xs mt-1', darkMode ? 'text-slate-500' : 'text-slate-500')}>
          Click download to save your label as PDF
        </p>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          onClick={handleDownload}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-primary-600 text-white rounded-lg font-medium text-sm hover:bg-primary-700 transition-colors"
        >
          <Download className="w-4 h-4" />
          Download PDF
        </button>
        <button
          onClick={() => window.print()}
          className={cn('flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-medium text-sm border transition-colors', darkMode ? 'border-slate-700 text-slate-200 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-50')}
        >
          <Printer className="w-4 h-4" />
          Print Label
        </button>
        <button
          onClick={handleEmail}
          className={cn('flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-medium text-sm border transition-colors', darkMode ? 'border-slate-700 text-slate-200 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-50')}
        >
          <Mail className="w-4 h-4" />
          {emailSent ? 'Sent' : 'Email Label'}
        </button>
      </div>

      {/* Next Steps */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4">
        <button
          onClick={onReset}
          className="flex-1 flex items-center justify-center gap-2 px-5 py-3 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-500/10 rounded-lg font-medium text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create New Shipment
        </button>
        <button
          onClick={onViewHistory}
          className="flex-1 flex items-center justify-center gap-2 px-5 py-3 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-500/10 rounded-lg font-medium text-sm transition-colors"
        >
          <History className="w-4 h-4" />
          View Order History
        </button>
      </div>
    </div>
  );
};

// ============== ORDER HISTORY ==============
const OrderHistoryStep: React.FC<{
  orders: Order[];
  darkMode: boolean;
  onNewShipment: () => void;
}> = ({ orders, darkMode, onNewShipment }) => {
  const [search, setSearch] = useState('');
  const [filterCarrier, setFilterCarrier] = useState<Carrier | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'all'>('all');

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = order.trackingNumber.toLowerCase().includes(search.toLowerCase()) ||
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.recipient.fullName.toLowerCase().includes(search.toLowerCase());
      const matchesCarrier = filterCarrier === 'all' || order.carrier === filterCarrier;
      const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
      return matchesSearch && matchesCarrier && matchesStatus;
    });
  }, [orders, search, filterCarrier, filterStatus]);

  const inputClass = cn(
    'px-4 py-2 rounded-lg border text-sm',
    darkMode
      ? 'bg-slate-800 border-slate-700 text-white placeholder:text-slate-500'
      : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
  );

  const statusColors: Record<OrderStatus, string> = {
    pending: 'bg-warning-500/10 text-warning-600',
    processing: 'bg-primary-500/10 text-primary-600',
    shipped: 'bg-primary-500/10 text-primary-600',
    delivered: 'bg-success-500/10 text-success-600',
    cancelled: 'bg-error-500/10 text-error-600',
    refunded: 'bg-slate-500/10 text-slate-600',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className={cn('text-2xl font-bold', darkMode ? 'text-white' : 'text-slate-900')}>Order History</h2>
          <p className={cn('text-sm mt-1', darkMode ? 'text-slate-400' : 'text-slate-500')}>
            View and manage your shipments
          </p>
        </div>
        <button
          onClick={onNewShipment}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Shipment
        </button>
      </div>

      {/* Filters */}
      <div className={cn('p-4 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className={cn(inputClass, 'w-full pl-10')}
              placeholder="Search by tracking, order ID, or recipient..."
            />
          </div>
          <select
            value={filterCarrier}
            onChange={e => setFilterCarrier(e.target.value as Carrier | 'all')}
            className={inputClass}
          >
            <option value="all">All Carriers</option>
            <option value="usps">USPS</option>
            <option value="ups">UPS</option>
            <option value="fedex">FedEx</option>
          </select>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as OrderStatus | 'all')}
            className={inputClass}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className={cn('p-12 rounded-xl border text-center', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
            <Package className={cn('w-12 h-12 mx-auto mb-4', darkMode ? 'text-slate-600' : 'text-slate-300')} />
            <p className={cn('font-medium', darkMode ? 'text-slate-300' : 'text-slate-700')}>No orders found</p>
            <p className={cn('text-sm mt-1', darkMode ? 'text-slate-500' : 'text-slate-500')}>
              {search || filterCarrier !== 'all' || filterStatus !== 'all'
                ? 'Try adjusting your filters'
                : 'Create your first shipment to get started'}
            </p>
          </div>
        ) : (
          filteredOrders.map(order => (
            <div key={order.id} className={cn('p-5 rounded-xl border', darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={cn('w-12 h-12 rounded-lg flex items-center justify-center', darkMode ? 'bg-slate-700' : 'bg-slate-100')}>
                    <Package className={cn('w-6 h-6', darkMode ? 'text-slate-400' : 'text-slate-500')} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className={cn('font-semibold', darkMode ? 'text-white' : 'text-slate-900')}>{order.id}</p>
                      <span className={cn('px-2 py-0.5 text-xs font-medium rounded-full', statusColors[order.status])}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                    <p className={cn('text-sm font-mono', darkMode ? 'text-slate-400' : 'text-slate-500')}>{order.trackingNumber}</p>
                    <p className={cn('text-sm mt-1', darkMode ? 'text-slate-400' : 'text-slate-500')}>
                      To: {order.recipient.fullName}, {order.recipient.city}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                  <p className={cn('text-lg font-bold', darkMode ? 'text-white' : 'text-slate-900')}>${order.totalCost.toFixed(2)}</p>
                  <p className={cn('text-xs', darkMode ? 'text-slate-500' : 'text-slate-400')}>{order.createdAt}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <button className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors', darkMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-100 text-slate-600')}>
                  <Eye className="w-3.5 h-3.5" />
                  Track
                </button>
                <button className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors', darkMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-100 text-slate-600')}>
                  <Download className="w-3.5 h-3.5" />
                  Label
                </button>
                <button className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors', darkMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-100 text-slate-600')}>
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
                <button className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors', darkMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-100 text-slate-600')}>
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reship
                </button>
                <button className={cn('ml-auto p-1.5 rounded-lg transition-colors', darkMode ? 'hover:bg-slate-700' : 'hover:bg-slate-100')}>
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// ============== NAVIGATION BUTTONS ==============
const NavigationButtons: React.FC<{
  currentStep: WizardStep;
  currentStepIndex: number;
  onBack: () => void;
  onNext: () => void;
  isLoading: boolean;
  isLastStep: boolean;
  totalCost: number;
  darkMode: boolean;
}> = ({ currentStepIndex, onBack, onNext, isLoading, isLastStep, totalCost, darkMode }) => (
  <div className={cn('sticky bottom-0 py-4 mt-8 border-t', darkMode ? 'bg-slate-950/95 border-slate-800 backdrop-blur-lg' : 'bg-slate-50/95 border-slate-200 backdrop-blur-lg')}>
    <div className="flex items-center justify-between">
      <button
        onClick={onBack}
        disabled={currentStepIndex === 0}
        className={cn(
          'flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all',
          currentStepIndex === 0
            ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
            : darkMode
            ? 'text-slate-300 hover:bg-slate-800 border border-slate-700'
            : 'text-slate-700 hover:bg-slate-100 border border-slate-300'
        )}
      >
        <ChevronLeft className="w-4 h-4" />
        Back
      </button>

      <button
        onClick={onNext}
        disabled={isLoading}
        className={cn(
          'flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all shadow-sm',
          isLastStep
            ? 'bg-success-600 hover:bg-success-500 text-white'
            : 'bg-primary-600 hover:bg-primary-700 text-white',
          isLoading && 'opacity-75 cursor-wait'
        )}
      >
        {isLoading ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Processing...
          </>
        ) : isLastStep ? (
          <>
            Pay ${totalCost.toFixed(2)} & Generate Label
            <ChevronRight className="w-4 h-4" />
          </>
        ) : (
          <>
            Continue
            <ChevronRight className="w-4 h-4" />
          </>
        )}
      </button>
    </div>
  </div>
);

// ============== FOOTER ==============
const Footer: React.FC<{ darkMode: boolean }> = ({ darkMode }) => (
  <footer className={cn('border-t mt-12', darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200')}>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Shield className="w-4 h-4 text-success-500" />
          <span className={cn('text-xs', darkMode ? 'text-slate-400' : 'text-slate-500')}>256-bit SSL Encryption</span>
        </div>
        <p className={cn('text-xs', darkMode ? 'text-slate-500' : 'text-slate-400')}>
          ShipFlow - Professional Shipping Platform. All rights reserved.
        </p>
      </div>
    </div>
  </footer>
);

// Import Mail for PackageDetailsStep
const Mail: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

export default App;
