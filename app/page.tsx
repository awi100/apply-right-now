'use client';

import { useState } from 'react';

type FormData = {
  // Personal Information
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  ssn: string;
  
  // Address
  street: string;
  apt: string;
  city: string;
  state: string;
  zip: string;
  
  // Employment
  employmentStatus: string;
  employer: string;
  jobTitle: string;
  annualIncome: string;
  monthlyHousing: string;
  
  // Financial
  bankName: string;
  accountType: string;
  yearsAtBank: string;
  
  // Card Preferences
  cardType: string;
  creditLimit: string;
  
  // Agreements
  termsAccepted: boolean;
  creditCheckAuthorized: boolean;
};

const initialFormData: FormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  ssn: '',
  street: '',
  apt: '',
  city: '',
  state: '',
  zip: '',
  employmentStatus: '',
  employer: '',
  jobTitle: '',
  annualIncome: '',
  monthlyHousing: '',
  bankName: '',
  accountType: '',
  yearsAtBank: '',
  cardType: 'standard',
  creditLimit: '',
  termsAccepted: false,
  creditCheckAuthorized: false,
};

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'DC'
];

export default function CreditCardApplication() {
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const totalSteps = 5;

  const updateField = (field: keyof FormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  };

  const formatSSN = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length <= 3) return digits;
    if (digits.length <= 5) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5, 9)}`;
  };

  const formatCurrency = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (!digits) return '';
    return new Intl.NumberFormat('en-US').format(parseInt(digits));
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};
    
    if (step === 1) {
      if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
      if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
      if (!formData.email.trim()) newErrors.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email format';
      if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
      else if (formData.phone.replace(/\D/g, '').length !== 10) newErrors.phone = 'Phone must be 10 digits';
      if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
      if (!formData.ssn.trim()) newErrors.ssn = 'SSN is required';
      else if (formData.ssn.replace(/\D/g, '').length !== 9) newErrors.ssn = 'SSN must be 9 digits';
    }
    
    if (step === 2) {
      if (!formData.street.trim()) newErrors.street = 'Street address is required';
      if (!formData.city.trim()) newErrors.city = 'City is required';
      if (!formData.state) newErrors.state = 'State is required';
      if (!formData.zip.trim()) newErrors.zip = 'ZIP code is required';
      else if (!/^\d{5}(-\d{4})?$/.test(formData.zip)) newErrors.zip = 'Invalid ZIP code';
    }
    
    if (step === 3) {
      if (!formData.employmentStatus) newErrors.employmentStatus = 'Employment status is required';
      if (formData.employmentStatus === 'employed' || formData.employmentStatus === 'self-employed') {
        if (!formData.employer.trim()) newErrors.employer = 'Employer name is required';
      }
      if (!formData.annualIncome.trim()) newErrors.annualIncome = 'Annual income is required';
      if (!formData.monthlyHousing.trim()) newErrors.monthlyHousing = 'Monthly housing payment is required';
    }
    
    if (step === 4) {
      if (!formData.bankName.trim()) newErrors.bankName = 'Bank name is required';
      if (!formData.accountType) newErrors.accountType = 'Account type is required';
    }
    
    if (step === 5) {
      if (!formData.termsAccepted) newErrors.termsAccepted = 'You must accept the terms';
      if (!formData.creditCheckAuthorized) newErrors.creditCheckAuthorized = 'You must authorize the credit check';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;
    
    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          submittedAt: new Date().toISOString(),
        }),
      });
      
      if (response.ok) {
        setSubmitStatus('success');
      } else {
        setSubmitStatus('error');
      }
    } catch {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitStatus === 'success') {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 flex items-center justify-center p-4">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-12 max-w-lg w-full text-center">
          <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-3xl font-light text-white mb-4">Application Submitted</h2>
          <p className="text-slate-400 mb-8">
            Thank you for your application, {formData.firstName}. We&apos;ll review your information and contact you within 3-5 business days.
          </p>
          <p className="text-sm text-slate-500">
            A confirmation email has been sent to {formData.email}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-8 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg shadow-lg shadow-emerald-500/30" />
            <span className="text-2xl font-extralight tracking-wider text-white">APEX</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extralight text-white mb-3 tracking-tight">
            Credit Card Application
          </h1>
          <p className="text-slate-400 font-light">
            Complete the form below to apply for your new card
          </p>
        </header>

        {/* Progress Bar */}
        <div className="mb-12">
          <div className="flex justify-between mb-3">
            {['Personal', 'Address', 'Employment', 'Financial', 'Review'].map((label, idx) => (
              <div key={label} className="flex flex-col items-center flex-1">
                <div 
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 ${
                    idx + 1 < currentStep 
                      ? 'bg-emerald-500 text-white' 
                      : idx + 1 === currentStep 
                        ? 'bg-white text-slate-900' 
                        : 'bg-white/10 text-slate-500'
                  }`}
                >
                  {idx + 1 < currentStep ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    idx + 1
                  )}
                </div>
                <span className={`mt-2 text-xs hidden sm:block ${idx + 1 <= currentStep ? 'text-white' : 'text-slate-500'}`}>
                  {label}
                </span>
              </div>
            ))}
          </div>
          <div className="h-1 bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500 ease-out"
              style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
            />
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 md:p-12 shadow-2xl">
          
          {/* Step 1: Personal Information */}
          {currentStep === 1 && (
            <div className="space-y-8 animate-fadeIn">
              <div>
                <h2 className="text-2xl font-light text-white mb-2">Personal Information</h2>
                <p className="text-slate-400 text-sm">Please enter your legal name as it appears on official documents</p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">First Name</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => updateField('firstName', e.target.value)}
                    className={`w-full bg-white/5 border ${errors.firstName ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all`}
                    placeholder="John"
                  />
                  {errors.firstName && <p className="text-red-400 text-xs mt-1">{errors.firstName}</p>}
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => updateField('lastName', e.target.value)}
                    className={`w-full bg-white/5 border ${errors.lastName ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all`}
                    placeholder="Smith"
                  />
                  {errors.lastName && <p className="text-red-400 text-xs mt-1">{errors.lastName}</p>}
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    className={`w-full bg-white/5 border ${errors.email ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all`}
                    placeholder="john@example.com"
                  />
                  {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => updateField('phone', formatPhone(e.target.value))}
                    className={`w-full bg-white/5 border ${errors.phone ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all`}
                    placeholder="(555) 123-4567"
                  />
                  {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Date of Birth</label>
                  <input
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => updateField('dateOfBirth', e.target.value)}
                    className={`w-full bg-white/5 border ${errors.dateOfBirth ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all [color-scheme:dark]`}
                  />
                  {errors.dateOfBirth && <p className="text-red-400 text-xs mt-1">{errors.dateOfBirth}</p>}
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Social Security Number</label>
                  <input
                    type="text"
                    value={formData.ssn}
                    onChange={(e) => updateField('ssn', formatSSN(e.target.value))}
                    className={`w-full bg-white/5 border ${errors.ssn ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all`}
                    placeholder="XXX-XX-XXXX"
                    maxLength={11}
                  />
                  {errors.ssn && <p className="text-red-400 text-xs mt-1">{errors.ssn}</p>}
                  <p className="text-slate-500 text-xs mt-1">Your SSN is encrypted and securely stored</p>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Address */}
          {currentStep === 2 && (
            <div className="space-y-8 animate-fadeIn">
              <div>
                <h2 className="text-2xl font-light text-white mb-2">Residential Address</h2>
                <p className="text-slate-400 text-sm">Enter your current home address</p>
              </div>
              
              <div>
                <label className="block text-sm text-slate-300 mb-2">Street Address</label>
                <input
                  type="text"
                  value={formData.street}
                  onChange={(e) => updateField('street', e.target.value)}
                  className={`w-full bg-white/5 border ${errors.street ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all`}
                  placeholder="123 Main Street"
                />
                {errors.street && <p className="text-red-400 text-xs mt-1">{errors.street}</p>}
              </div>
              
              <div>
                <label className="block text-sm text-slate-300 mb-2">Apt, Suite, Unit (Optional)</label>
                <input
                  type="text"
                  value={formData.apt}
                  onChange={(e) => updateField('apt', e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                  placeholder="Apt 4B"
                />
              </div>
              
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    className={`w-full bg-white/5 border ${errors.city ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all`}
                    placeholder="New York"
                  />
                  {errors.city && <p className="text-red-400 text-xs mt-1">{errors.city}</p>}
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">State</label>
                  <select
                    value={formData.state}
                    onChange={(e) => updateField('state', e.target.value)}
                    className={`w-full bg-white/5 border ${errors.state ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all appearance-none cursor-pointer`}
                  >
                    <option value="" className="bg-slate-800">Select State</option>
                    {US_STATES.map(state => (
                      <option key={state} value={state} className="bg-slate-800">{state}</option>
                    ))}
                  </select>
                  {errors.state && <p className="text-red-400 text-xs mt-1">{errors.state}</p>}
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">ZIP Code</label>
                  <input
                    type="text"
                    value={formData.zip}
                    onChange={(e) => updateField('zip', e.target.value.replace(/[^\d-]/g, '').slice(0, 10))}
                    className={`w-full bg-white/5 border ${errors.zip ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all`}
                    placeholder="10001"
                  />
                  {errors.zip && <p className="text-red-400 text-xs mt-1">{errors.zip}</p>}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Employment */}
          {currentStep === 3 && (
            <div className="space-y-8 animate-fadeIn">
              <div>
                <h2 className="text-2xl font-light text-white mb-2">Employment & Income</h2>
                <p className="text-slate-400 text-sm">Help us understand your financial situation</p>
              </div>
              
              <div>
                <label className="block text-sm text-slate-300 mb-2">Employment Status</label>
                <select
                  value={formData.employmentStatus}
                  onChange={(e) => updateField('employmentStatus', e.target.value)}
                  className={`w-full bg-white/5 border ${errors.employmentStatus ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all appearance-none cursor-pointer`}
                >
                  <option value="" className="bg-slate-800">Select Status</option>
                  <option value="employed" className="bg-slate-800">Employed</option>
                  <option value="self-employed" className="bg-slate-800">Self-Employed</option>
                  <option value="retired" className="bg-slate-800">Retired</option>
                  <option value="student" className="bg-slate-800">Student</option>
                  <option value="unemployed" className="bg-slate-800">Unemployed</option>
                </select>
                {errors.employmentStatus && <p className="text-red-400 text-xs mt-1">{errors.employmentStatus}</p>}
              </div>
              
              {(formData.employmentStatus === 'employed' || formData.employmentStatus === 'self-employed') && (
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm text-slate-300 mb-2">
                      {formData.employmentStatus === 'self-employed' ? 'Business Name' : 'Employer Name'}
                    </label>
                    <input
                      type="text"
                      value={formData.employer}
                      onChange={(e) => updateField('employer', e.target.value)}
                      className={`w-full bg-white/5 border ${errors.employer ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all`}
                      placeholder="Company Inc."
                    />
                    {errors.employer && <p className="text-red-400 text-xs mt-1">{errors.employer}</p>}
                  </div>
                  <div>
                    <label className="block text-sm text-slate-300 mb-2">Job Title</label>
                    <input
                      type="text"
                      value={formData.jobTitle}
                      onChange={(e) => updateField('jobTitle', e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                      placeholder="Software Engineer"
                    />
                  </div>
                </div>
              )}
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Annual Income (Before Taxes)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                    <input
                      type="text"
                      value={formData.annualIncome}
                      onChange={(e) => updateField('annualIncome', formatCurrency(e.target.value))}
                      className={`w-full bg-white/5 border ${errors.annualIncome ? 'border-red-500' : 'border-white/10'} rounded-xl pl-8 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all`}
                      placeholder="75,000"
                    />
                  </div>
                  {errors.annualIncome && <p className="text-red-400 text-xs mt-1">{errors.annualIncome}</p>}
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Monthly Housing Payment</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                    <input
                      type="text"
                      value={formData.monthlyHousing}
                      onChange={(e) => updateField('monthlyHousing', formatCurrency(e.target.value))}
                      className={`w-full bg-white/5 border ${errors.monthlyHousing ? 'border-red-500' : 'border-white/10'} rounded-xl pl-8 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all`}
                      placeholder="1,500"
                    />
                  </div>
                  {errors.monthlyHousing && <p className="text-red-400 text-xs mt-1">{errors.monthlyHousing}</p>}
                  <p className="text-slate-500 text-xs mt-1">Rent or mortgage payment</p>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Financial */}
          {currentStep === 4 && (
            <div className="space-y-8 animate-fadeIn">
              <div>
                <h2 className="text-2xl font-light text-white mb-2">Banking & Card Preferences</h2>
                <p className="text-slate-400 text-sm">Tell us about your banking relationship</p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Primary Bank</label>
                  <input
                    type="text"
                    value={formData.bankName}
                    onChange={(e) => updateField('bankName', e.target.value)}
                    className={`w-full bg-white/5 border ${errors.bankName ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all`}
                    placeholder="Chase Bank"
                  />
                  {errors.bankName && <p className="text-red-400 text-xs mt-1">{errors.bankName}</p>}
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Account Type</label>
                  <select
                    value={formData.accountType}
                    onChange={(e) => updateField('accountType', e.target.value)}
                    className={`w-full bg-white/5 border ${errors.accountType ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all appearance-none cursor-pointer`}
                  >
                    <option value="" className="bg-slate-800">Select Type</option>
                    <option value="checking" className="bg-slate-800">Checking</option>
                    <option value="savings" className="bg-slate-800">Savings</option>
                    <option value="both" className="bg-slate-800">Both</option>
                  </select>
                  {errors.accountType && <p className="text-red-400 text-xs mt-1">{errors.accountType}</p>}
                </div>
              </div>
              
              <div>
                <label className="block text-sm text-slate-300 mb-2">Years with Primary Bank</label>
                <select
                  value={formData.yearsAtBank}
                  onChange={(e) => updateField('yearsAtBank', e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all appearance-none cursor-pointer"
                >
                  <option value="" className="bg-slate-800">Select Duration</option>
                  <option value="less-1" className="bg-slate-800">Less than 1 year</option>
                  <option value="1-3" className="bg-slate-800">1-3 years</option>
                  <option value="3-5" className="bg-slate-800">3-5 years</option>
                  <option value="5-10" className="bg-slate-800">5-10 years</option>
                  <option value="10+" className="bg-slate-800">10+ years</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm text-slate-300 mb-4">Select Your Card</label>
                <div className="grid md:grid-cols-3 gap-4">
                  {[
                    { id: 'standard', name: 'Standard', apr: '18.99%', limit: '$5,000', color: 'from-slate-400 to-slate-600' },
                    { id: 'gold', name: 'Gold', apr: '15.99%', limit: '$15,000', color: 'from-amber-400 to-amber-600' },
                    { id: 'platinum', name: 'Platinum', apr: '12.99%', limit: '$30,000', color: 'from-slate-200 to-slate-400' },
                  ].map(card => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => updateField('cardType', card.id)}
                      className={`relative p-6 rounded-2xl border-2 transition-all duration-300 text-left ${
                        formData.cardType === card.id 
                          ? 'border-emerald-500 bg-emerald-500/10' 
                          : 'border-white/10 hover:border-white/30'
                      }`}
                    >
                      <div className={`w-full h-24 rounded-xl bg-gradient-to-br ${card.color} mb-4 shadow-lg`} />
                      <h3 className="text-white font-medium mb-1">{card.name}</h3>
                      <p className="text-slate-400 text-sm">APR: {card.apr}</p>
                      <p className="text-slate-400 text-sm">Up to {card.limit}</p>
                      {formData.cardType === card.id && (
                        <div className="absolute top-3 right-3 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
                          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm text-slate-300 mb-2">Requested Credit Limit (Optional)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                  <input
                    type="text"
                    value={formData.creditLimit}
                    onChange={(e) => updateField('creditLimit', formatCurrency(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                    placeholder="10,000"
                  />
                </div>
                <p className="text-slate-500 text-xs mt-1">Final limit subject to approval</p>
              </div>
            </div>
          )}

          {/* Step 5: Review & Submit */}
          {currentStep === 5 && (
            <div className="space-y-8 animate-fadeIn">
              <div>
                <h2 className="text-2xl font-light text-white mb-2">Review Your Application</h2>
                <p className="text-slate-400 text-sm">Please verify all information before submitting</p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-emerald-400 text-sm font-medium uppercase tracking-wider">Personal Information</h3>
                  <div className="bg-white/5 rounded-xl p-4 space-y-2">
                    <p className="text-white">{formData.firstName} {formData.lastName}</p>
                    <p className="text-slate-400 text-sm">{formData.email}</p>
                    <p className="text-slate-400 text-sm">{formData.phone}</p>
                    <p className="text-slate-400 text-sm">DOB: {formData.dateOfBirth}</p>
                    <p className="text-slate-400 text-sm">SSN: •••-••-{formData.ssn.slice(-4)}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-emerald-400 text-sm font-medium uppercase tracking-wider">Address</h3>
                  <div className="bg-white/5 rounded-xl p-4 space-y-2">
                    <p className="text-white">{formData.street} {formData.apt}</p>
                    <p className="text-slate-400 text-sm">{formData.city}, {formData.state} {formData.zip}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-emerald-400 text-sm font-medium uppercase tracking-wider">Employment</h3>
                  <div className="bg-white/5 rounded-xl p-4 space-y-2">
                    <p className="text-white capitalize">{formData.employmentStatus.replace('-', ' ')}</p>
                    {formData.employer && <p className="text-slate-400 text-sm">{formData.employer}</p>}
                    {formData.jobTitle && <p className="text-slate-400 text-sm">{formData.jobTitle}</p>}
                    <p className="text-slate-400 text-sm">Annual Income: ${formData.annualIncome}</p>
                    <p className="text-slate-400 text-sm">Monthly Housing: ${formData.monthlyHousing}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-emerald-400 text-sm font-medium uppercase tracking-wider">Banking & Card</h3>
                  <div className="bg-white/5 rounded-xl p-4 space-y-2">
                    <p className="text-white">{formData.bankName}</p>
                    <p className="text-slate-400 text-sm capitalize">{formData.accountType} Account</p>
                    <p className="text-slate-400 text-sm">Card: {formData.cardType.charAt(0).toUpperCase() + formData.cardType.slice(1)}</p>
                    {formData.creditLimit && <p className="text-slate-400 text-sm">Requested Limit: ${formData.creditLimit}</p>}
                  </div>
                </div>
              </div>
              
              <div className="space-y-4 pt-4">
                <label className={`flex items-start gap-3 cursor-pointer group ${errors.termsAccepted ? 'text-red-400' : ''}`}>
                  <input
                    type="checkbox"
                    checked={formData.termsAccepted}
                    onChange={(e) => updateField('termsAccepted', e.target.checked)}
                    className="mt-1 w-5 h-5 rounded border-white/20 bg-white/5 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-0 cursor-pointer"
                  />
                  <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                    I have read and agree to the <a href="#" className="text-emerald-400 hover:underline">Terms of Service</a>, <a href="#" className="text-emerald-400 hover:underline">Privacy Policy</a>, and <a href="#" className="text-emerald-400 hover:underline">Cardholder Agreement</a>.
                  </span>
                </label>
                {errors.termsAccepted && <p className="text-red-400 text-xs ml-8">{errors.termsAccepted}</p>}
                
                <label className={`flex items-start gap-3 cursor-pointer group ${errors.creditCheckAuthorized ? 'text-red-400' : ''}`}>
                  <input
                    type="checkbox"
                    checked={formData.creditCheckAuthorized}
                    onChange={(e) => updateField('creditCheckAuthorized', e.target.checked)}
                    className="mt-1 w-5 h-5 rounded border-white/20 bg-white/5 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-0 cursor-pointer"
                  />
                  <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                    I authorize APEX to obtain my credit report from one or more consumer reporting agencies to evaluate my application.
                  </span>
                </label>
                {errors.creditCheckAuthorized && <p className="text-red-400 text-xs ml-8">{errors.creditCheckAuthorized}</p>}
              </div>
              
              {submitStatus === 'error' && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm">
                  There was an error submitting your application. Please try again.
                </div>
              )}
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-12 pt-8 border-t border-white/10">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="px-6 py-3 text-slate-300 hover:text-white transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back
              </button>
            ) : (
              <div />
            )}
            
            {currentStep < totalSteps ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-medium rounded-xl transition-all shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 flex items-center gap-2"
              >
                Continue
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:from-slate-500 disabled:to-slate-600 text-white font-medium rounded-xl transition-all shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 disabled:shadow-none flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    Submit Application
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-slate-500 text-sm">
          <p>Your information is protected with 256-bit SSL encryption</p>
          <p className="mt-2">© 2024 APEX Financial Services. All rights reserved.</p>
        </footer>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </main>
  );
}
