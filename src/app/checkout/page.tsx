'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Lock, Check, X, Shield, ArrowRight, Info, CreditCard, 
  ShoppingBag, HelpCircle, ArrowLeft, User, QrCode, Building, ChevronRight, Trash2
} from 'lucide-react';
import { useCart, useClearCart } from '@/hooks';
import { useLocationStore } from '@/store';
import { toast } from '@/components/ui/toast';

import { API_BASE } from '@/constants';
import { fetchWithAuth } from '@/lib/api-client';

function authHeaders(): HeadersInit {
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  const validToken = (token && token !== 'undefined' && token !== 'null' && token.trim() !== '' && !token.startsWith('mock_token_')) ? token : null;
  return { 'Content-Type': 'application/json', ...(validToken ? { Authorization: `Bearer ${validToken}` } : {}) };
}

export default function CheckoutPage() {
  const router = useRouter();
  const { data: cart } = useCart();
  const clearCartMutation = useClearCart();

  const [checkoutStep, setCheckoutStep] = useState<'shipping' | 'payment'>('shipping');

  // Gift wrap — restored from sessionStorage (set by cart page)
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');

  const { pincode: locPincode, city: locCity, state: locState } = useLocationStore();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState(locCity || 'Pune');
  const [stateProvince, setStateProvince] = useState(locState || 'Maharashtra');
  const [zipPostal, setZipPostal] = useState(locPincode || '411001');
  const [country, setCountry] = useState('India');

  const countryOptions = [
    'India', 'United States', 'United Kingdom', 'UAE (Dubai)',
    'Bahrain', 'Malaysia', 'Mauritius', 'Fiji', 'Guyana',
    'Suriname', 'Trinidad & Tobago', 'Australia', 'Canada',
    'Germany', 'France', 'Japan', 'Singapore', 'Saudi Arabia',
    'Qatar', 'Kuwait', 'Oman', 'South Africa', 'New Zealand',
  ];

  // Form State - Payment details (Razorpay & COD)
  const [paymentTab, setPaymentTab] = useState<'razorpay' | 'cod'>('razorpay');
  
  // Card
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  
  // UPI
  const [upiId, setUpiId] = useState('');
  const [isUpiVerified, setIsUpiVerified] = useState(false);
  const [showQrCode, setShowQrCode] = useState(false);
  
  // Netbanking
  const [selectedBank, setSelectedBank] = useState('HDFC');

  // COD
  const [captchaCode, setCaptchaCode] = useState('A7B9');
  const [captchaInput, setCaptchaInput] = useState('');

  // Payment States
  const [simStep, setSimStep] = useState(0);
  const [showSimModal, setShowSimModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Load Razorpay Checkout Script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  // Saved Addresses State
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<number | 'new' | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [saveAddressForFuture, setSaveAddressForFuture] = useState(true);

  // Auto-fill helper
  const applySavedAddress = (addr: any) => {
    if (!addr) return;
    const nameParts = (addr.fullName || '').trim().split(' ');
    setFirstName(nameParts[0] || '');
    setLastName(nameParts.slice(1).join(' ') || '');
    setPhone(addr.phone || '');
    setStreetAddress(addr.line2 ? `${addr.line1}, ${addr.line2}` : addr.line1 || '');
    setCity(addr.city || '');
    setStateProvince(addr.state || '');
    setZipPostal(addr.pincode || addr.zipCode || '');
    setCountry(addr.country || 'India');
  };

  // Fetch saved addresses from GET /api/addresses on mount
  useEffect(() => {
    const fetchAddresses = async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      if (!token || token === 'undefined' || token === 'null' || token.startsWith('mock_token_')) {
        setSelectedAddressId('new');
        setShowAddressForm(true);
        return;
      }

      setIsLoadingAddresses(true);
      try {
        const res = await fetchWithAuth(`${API_BASE}/api/v1/web/addresses`);
        if (res.ok) {
          const json = await res.json();
          const list = json.data ?? json ?? [];
          if (Array.isArray(list) && list.length > 0) {
            setSavedAddresses(list);
            const defaultAddr = list.find((a: any) => a.isDefault) || list[0];
            setSelectedAddressId(defaultAddr.id);
            applySavedAddress(defaultAddr);
            setShowAddressForm(false);
          } else {
            setSelectedAddressId('new');
            setShowAddressForm(true);
          }
        } else {
          setSelectedAddressId('new');
          setShowAddressForm(true);
        }
      } catch {
        setSelectedAddressId('new');
        setShowAddressForm(true);
      } finally {
        setIsLoadingAddresses(false);
      }
    };

    fetchAddresses();
  }, []);

  const handleDeleteAddress = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this address?')) return;
    try {
      const res = await fetchWithAuth(`${API_BASE}/api/v1/web/addresses/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast.success('Address deleted');
        setSavedAddresses((prev) => prev.filter((a) => a.id !== id));
        if (selectedAddressId === id) {
          setSelectedAddressId('new');
          setShowAddressForm(true);
        }
      }
    } catch {
      toast.error('Failed to delete address');
    }
  };

  // Restore gift-wrap selection persisted from cart page
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem('cart_gift_wrap');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.giftWrap) setGiftWrap(parsed.giftWrap);
        if (parsed?.giftMessage) setGiftMessage(parsed.giftMessage);
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [checkoutStep]);

  const cartItems = cart?.items || [];
  const subtotal = Number(cart?.subtotal || 0);
  const discount = Number(cart?.discount || 0);
  const shippingCost = Number(cart?.shippingAmount !== undefined ? cart.shippingAmount : (cart?.shippingFee !== undefined ? cart.shippingFee : (subtotal > 999 || subtotal === 0 ? 0 : 99)));
  const totalExclusiveTax = Number((cart as any)?.totalExclusiveTax || 0);
  const totalInclusiveTax = Number((cart as any)?.totalInclusiveTax || 0);
  const taxAmount = Number(cart?.taxAmount || 0);
  const total = Number(cart?.total !== undefined ? cart.total : (subtotal - discount + shippingCost + totalExclusiveTax));

  const isCodAllowed = useMemo(() => {
    return !cartItems.some((item: any) => {
      const p = item.product;
      return p && (p.isCodAllowed === false || p.codAllowed === false);
    });
  }, [cartItems]);

  const handleVerifyUpi = () => {
    if (upiId.includes('@')) {
      setIsUpiVerified(true);
      toast.success('UPI ID verified successfully!');
    } else {
      toast.error('Invalid UPI ID format. Ex: user@bank');
    }
  };

  const handlePlaceOrder = async () => {
    if (paymentTab === 'cod' && captchaInput !== captchaCode) {
      toast.error('Invalid CAPTCHA code. Please try again.');
      return;
    }

    setIsProcessing(true);

    // Save address for future use if selectedAddressId === 'new' and save checkbox is true
    if (selectedAddressId === 'new' && saveAddressForFuture && firstName && streetAddress && city) {
      try {
        await fetchWithAuth(`${API_BASE}/api/v1/web/addresses`, {
          method: 'POST',
          body: JSON.stringify({
            fullName: `${firstName} ${lastName}`.trim(),
            phone,
            line1: streetAddress,
            city,
            state: stateProvince,
            pincode: zipPostal,
            country,
            type: 'home',
            isDefault: savedAddresses.length === 0,
          }),
        });
      } catch { /* non-blocking */ }
    }

    const payload = {
      address: {
        fullName: `${firstName} ${lastName}`.trim() || 'Valued Customer',
        phone: phone || '',
        email: emailAddress,
        streetAddress: streetAddress || 'Shipping Address',
        city: city || 'City',
        state: stateProvince || 'State',
        zipCode: zipPostal || '000000',
        country: country || 'India',
      },
      items: cartItems.map((item: any) => ({
        productId: item.product.id,
        variantId: item.variant?.id,
        quantity: item.quantity,
      })),
      paymentMethod: paymentTab.toUpperCase(),
      giftWrap,
      giftMessage: giftWrap ? giftMessage : undefined,
    };

    try {
      const orderRes = await fetchWithAuth(`${API_BASE}/api/v1/web/orders`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const orderJson = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderJson.message || 'Failed to place order');
      }

      const createdOrder = orderJson.data;

      if (paymentTab === 'cod') {
        clearCartMutation.mutate(undefined, {
          onSuccess: () => {
            sessionStorage.removeItem('cart_gift_wrap');
            setIsProcessing(false);
            toast.success(`Order ${createdOrder.orderNumber} placed successfully!`);
            router.push(`/order-success?orderId=${createdOrder.id}&orderNumber=${createdOrder.orderNumber}&total=${createdOrder.totalAmount || total}`);
          },
        });
        return;
      }

      // Online / Razorpay Flow
      try {
        const configRes = await fetchWithAuth(`${API_BASE}/api/v1/web/payments/config`);
        const configJson = await configRes.json();
        
        if (configRes.ok && configJson.data?.keyId) {
          const keyId = configJson.data.keyId;
          const rzpOrderRes = await fetchWithAuth(`${API_BASE}/api/v1/web/payments/order`, {
            method: 'POST',
            body: JSON.stringify({ orderId: createdOrder.id }),
          });

          const rzpOrderJson = await rzpOrderRes.json();
          if (rzpOrderRes.ok && rzpOrderJson.data?.razorpayOrderId) {
            const { razorpayOrderId, amount: paiseAmount, currency } = rzpOrderJson.data;
            const options = {
              key: keyId,
              amount: paiseAmount,
              currency: currency,
              name: 'Fashion City India Ltd',
              description: `Order ${createdOrder.orderNumber}`,
              order_id: razorpayOrderId,
              handler: async function (response: any) {
                await fetchWithAuth(`${API_BASE}/api/v1/web/payments/verify`, {
                  method: 'POST',
                  body: JSON.stringify({
                    razorpayOrderId: response.razorpay_order_id,
                    razorpayPaymentId: response.razorpay_payment_id,
                    razorpaySignature: response.razorpay_signature,
                  }),
                });
                clearCartMutation.mutate(undefined, {
                  onSuccess: () => {
                    sessionStorage.removeItem('cart_gift_wrap');
                    toast.success(`Payment verified! Order ${createdOrder.orderNumber} confirmed.`);
                    router.push(`/order-success?orderId=${createdOrder.id}&orderNumber=${createdOrder.orderNumber}&total=${createdOrder.totalAmount || total}`);
                  },
                });
              },
              prefill: {
                name: `${firstName} ${lastName}`.trim(),
                email: emailAddress,
                contact: phone,
              },
              theme: { color: '#0F766E' },
            };
            const rzp = new (window as any).Razorpay(options);
            rzp.open();
            setIsProcessing(false);
            return;
          }
        }
      } catch (_) {}

      // Default Order Success Redirect
      clearCartMutation.mutate(undefined, {
        onSuccess: () => {
          setIsProcessing(false);
          toast.success(`Order ${createdOrder.orderNumber} confirmed!`);
          router.push(`/order-success?orderNumber=${createdOrder.orderNumber}`);
        },
      });

    } catch (err: any) {
      setIsProcessing(false);
      toast.error(err.message || 'Could not place order. Please try again.');
    }
  };

  return (
    <div className="min-h-screen font-sans flex flex-col justify-between">
      
      {/* SECURE HEADER */}
      <header className="bg-white/90 dark:bg-gray-950/90 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 md:px-12 h-16 sm:h-[72px] flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2 select-none shrink-0">
            <span className="w-10 h-10 rounded-2xl bg-sunshine-100 ring-2 ring-sunshine-300 flex items-center justify-center -rotate-6">
              <img src="/logo.png" alt="FCI Seller" className="w-7 h-7 object-contain" />
            </span>
            <span className="font-heading text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
              FCI <span className="text-brand-600 dark:text-brand-400">Seller</span>
            </span>
          </Link>
          <div className="flex items-center gap-2 text-sm font-extrabold text-mint-700 dark:text-mint-300 bg-mint-50 dark:bg-mint-700/20 h-9 px-4 rounded-full">
            <Lock className="w-4 h-4" />
            <span className="hidden sm:inline">Secure checkout</span>
          </div>
        </div>
        <div className="h-1.5 w-full bg-[linear-gradient(90deg,var(--color-brand-400)_0_20%,var(--color-sunshine-400)_20%_40%,var(--color-mint-400)_40%_60%,var(--color-sky-400)_60%_80%,var(--color-grape-400)_80%_100%)]" aria-hidden="true" />
      </header>

      {/* CORE BODY CONTENT */}
      <main className="flex-1 py-8 sm:py-10 px-4 sm:px-6 md:px-12">
        <h1 className="sr-only">Checkout</h1>
        <div className="container mx-auto max-w-6xl">
          
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            
            {/* LEFT AREA */}
            <div className="lg:col-span-7 space-y-4">
              
              {/* STEP TIMELINE */}
              <div className="flex items-center justify-between gap-3">
                <ol className="flex items-center gap-2 sm:gap-3">
                  {([
                    ['shipping', '1', 'Delivery'],
                    ['payment', '2', 'Payment'],
                  ] as const).map(([key, num, label], idx) => {
                    const active = checkoutStep === key;
                    const done = key === 'shipping' && checkoutStep === 'payment';
                    return (
                      <li key={key} className="flex items-center gap-2 sm:gap-3">
                        {idx > 0 && <span className="w-6 sm:w-10 h-1 rounded-full bg-gray-200 dark:bg-gray-700" aria-hidden="true" />}
                        <span
                          aria-current={active ? 'step' : undefined}
                          className={`flex items-center gap-2 h-10 pl-1.5 pr-4 rounded-full text-sm font-extrabold ${
                            active ? 'bg-brand-600 text-white' : done ? 'bg-mint-100 text-mint-700 dark:bg-mint-700/20 dark:text-mint-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                          }`}
                        >
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${active ? 'bg-white/20' : 'bg-white dark:bg-gray-900'}`}>
                            {done ? '✓' : num}
                          </span>
                          {label}
                        </span>
                      </li>
                    );
                  })}
                </ol>

                {checkoutStep === 'payment' && (
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('shipping')}
                    className="text-sm text-brand-700 dark:text-brand-300 font-extrabold hover:underline flex items-center gap-1 border-none bg-transparent cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">Back</span>
                  </button>
                )}
              </div>

              {/* STEP 1: SHIPPING DETAILS */}
              {checkoutStep === 'shipping' && (
                <div className="bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-[2rem] p-5 sm:p-7 space-y-5">
                  <div className="flex justify-between items-center gap-3">
                    <h2 className="font-heading text-2xl font-semibold text-gray-900 dark:text-white">Where should we deliver?</h2>
                    {savedAddresses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(!showAddressForm)}
                        className="shrink-0 text-sm text-brand-700 dark:text-brand-300 font-extrabold hover:underline border-none bg-transparent cursor-pointer"
                      >
                        {showAddressForm ? 'Hide Form' : (selectedAddressId === 'new' ? 'Using New Address' : 'Edit / Manual Form')}
                      </button>
                    )}
                  </div>

                  {/* Saved Address Cards Grid */}
                  {isLoadingAddresses ? (
                    <div className="py-4 text-center text-xs text-gray-500 font-semibold animate-pulse">
                      Loading saved addresses...
                    </div>
                  ) : savedAddresses.length > 0 ? (
                    <div className="space-y-3">
                      <p className="text-sm font-extrabold text-gray-600 dark:text-gray-300">Saved addresses</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {savedAddresses.map((addr: any) => {
                          const isSelected = selectedAddressId === addr.id;
                          return (
                            <div
                              key={addr.id}
                              onClick={() => {
                                setSelectedAddressId(addr.id);
                                applySavedAddress(addr);
                              }}
                              className={`p-4 rounded-3xl border-2 cursor-pointer transition-all relative ${
                                isSelected
                                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30'
                                  : 'border-gray-100 dark:border-gray-700 hover:border-brand-200 bg-gray-50 dark:bg-gray-900'
                              }`}
                            >
                              <div className="flex items-start gap-2.5">
                                <input
                                  type="radio"
                                  name="saved_address"
                                  checked={isSelected}
                                  onChange={() => {}}
                                  className="mt-1 h-4 w-4 accent-brand-600"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-sm font-extrabold text-gray-900 dark:text-white">{addr.fullName}</span>
                                    {addr.isDefault && (
                                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-brand-600 text-white">
                                        Default
                                      </span>
                                    )}
                                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200">
                                      {addr.type || 'Home'}
                                    </span>
                                  </div>
                                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1.5 leading-relaxed">
                                    {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state} - <span className="font-bold">{addr.pincode}</span>
                                  </p>
                                  <p className="text-xs font-bold text-gray-500 mt-1.5">
                                    📞 {addr.phone}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={(e) => handleDeleteAddress(addr.id, e)}
                                  title="Delete address"
                                  aria-label="Delete address"
                                  className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full text-gray-400 hover:text-brand-600 hover:bg-white dark:hover:bg-gray-800 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}

                        {/* Card: Add New Address Option */}
                        <div
                          onClick={() => {
                            setSelectedAddressId('new');
                            setShowAddressForm(true);
                            setFirstName('');
                            setLastName('');
                            setPhone('');
                            setStreetAddress('');
                            setCity('');
                            setStateProvince('');
                            setZipPostal('');
                          }}
                          className={`p-4 min-h-[120px] rounded-3xl border-2 border-dashed cursor-pointer transition-all flex flex-col items-center justify-center text-center ${
                            selectedAddressId === 'new'
                              ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30 text-brand-700'
                              : 'border-gray-300 dark:border-gray-600 hover:border-brand-400 text-gray-600 dark:text-gray-300'
                          }`}
                        >
                          <span className="w-9 h-9 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center text-xl font-extrabold">+</span>
                          <span className="text-sm font-extrabold mt-2">Add a new address</span>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {/* Manual Entry Form — shown if user has no saved addresses, selected 'new', or clicked Edit Form */}
                  {(savedAddresses.length === 0 || selectedAddressId === 'new' || showAddressForm) && (
                    <div className="space-y-4 pt-5 border-t-2 border-dashed border-gray-100 dark:border-gray-700">
                      {savedAddresses.length > 0 && (
                        <p className="text-sm font-extrabold text-gray-700 dark:text-gray-200">
                          {selectedAddressId === 'new' ? 'New Address Details:' : 'Edit Address Details:'}
                        </p>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="firstname" className="text-sm font-bold text-gray-700 dark:text-gray-200">First Name</Label>
                          <Input 
                            id="firstname"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            placeholder="Enter first name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastname" className="text-sm font-bold text-gray-700 dark:text-gray-200">Last Name</Label>
                          <Input 
                            id="lastname"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            placeholder="Enter last name"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone" className="text-sm font-bold text-gray-700 dark:text-gray-200">Phone Number</Label>
                        <Input 
                          id="phone"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="10-digit mobile number"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="street" className="text-sm font-bold text-gray-700 dark:text-gray-200">Street Address</Label>
                        <Input 
                          id="street"
                          value={streetAddress}
                          onChange={(e) => setStreetAddress(e.target.value)}
                          placeholder="House No, Building, Street Name"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="city" className="text-sm font-bold text-gray-700 dark:text-gray-200">City</Label>
                          <Input 
                            id="city"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="state" className="text-sm font-bold text-gray-700 dark:text-gray-200">State / Province</Label>
                          <Input 
                            id="state"
                            value={stateProvince}
                            onChange={(e) => setStateProvince(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="pincode" className="text-sm font-bold text-gray-700 dark:text-gray-200">Pincode / ZIP</Label>
                          <Input 
                            id="pincode"
                            value={zipPostal}
                            onChange={(e) => setZipPostal(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="country" className="text-sm font-bold text-gray-700 dark:text-gray-200">Country</Label>
                        <select
                          id="country"
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          className="w-full h-11 text-sm font-semibold bg-card border-2 border-input rounded-xl px-3.5 focus:outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-400/15"
                        >
                          {countryOptions.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>

                      {/* Save address checkbox for new addresses */}
                      {selectedAddressId === 'new' && (
                        <div className="flex items-center gap-2 pt-1">
                          <Checkbox
                            id="save_address"
                            checked={saveAddressForFuture}
                            onCheckedChange={(c) => setSaveAddressForFuture(!!c)}
                          />
                          <Label htmlFor="save_address" className="text-sm font-semibold text-gray-700 dark:text-gray-200 cursor-pointer">
                            Save this address to my account for future orders
                          </Label>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button 
                      disabled={!firstName || !phone || !streetAddress || !city || !zipPostal}
                      onClick={() => setCheckoutStep('payment')}
                      className="h-12 px-8 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-sm cursor-pointer shadow-[0_4px_0_0_var(--color-brand-800)] active:translate-y-0.5 active:shadow-none disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none transition-colors"
                    >
                      Continue to payment
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: PAYMENT METHOD */}
              {checkoutStep === 'payment' && (
                <div className="bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-[2rem] p-5 sm:p-7 space-y-5">
                  <h2 className="font-heading text-2xl font-semibold text-gray-900 dark:text-white">How would you like to pay?</h2>

                  <div className="grid sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Payment method">
                    <button
                      onClick={() => setPaymentTab('razorpay')}
                      role="radio"
                      aria-checked={paymentTab === 'razorpay'}
                      className={`p-4 rounded-3xl border-2 text-left flex items-center gap-3 transition-all cursor-pointer ${
                        paymentTab === 'razorpay' ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30' : 'border-gray-100 dark:border-gray-700 hover:border-brand-200'
                      }`}
                    >
                      <span className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0"><CreditCard className="w-5 h-5" /></span>
                      <span><span className="block text-sm font-extrabold text-gray-900 dark:text-white">Pay online</span><span className="block text-xs text-gray-500">UPI, cards, netbanking</span></span>
                    </button>
                    <button
                      onClick={() => isCodAllowed && setPaymentTab('cod')}
                      disabled={!isCodAllowed}
                      role="radio"
                      aria-checked={paymentTab === 'cod'}
                      className={`p-4 rounded-3xl border-2 text-left flex items-center gap-3 transition-all cursor-pointer ${
                        paymentTab === 'cod' ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30' : 'border-gray-100 dark:border-gray-700 hover:border-brand-200'
                      } ${!isCodAllowed ? 'opacity-50 cursor-not-allowed' : ''}`}
                      title={!isCodAllowed ? 'COD unavailable for an item in your cart' : ''}
                    >
                      <span className="w-11 h-11 rounded-2xl bg-sunshine-100 text-sunshine-600 flex items-center justify-center shrink-0"><ShoppingBag className="w-5 h-5" /></span>
                      <span><span className="block text-sm font-extrabold text-gray-900 dark:text-white">Cash on delivery</span><span className="block text-xs text-gray-500">{isCodAllowed ? 'Pay when it arrives' : 'Not available for this order'}</span></span>
                    </button>
                  </div>

                  {!isCodAllowed && (
                    <div className="text-sm bg-sunshine-50 dark:bg-sunshine-600/15 text-gray-800 dark:text-sunshine-100 p-4 rounded-2xl font-semibold">
                      ⚠️ Cash on Delivery (COD) is not available for one or more items in your cart. Please complete your purchase using Online Payment.
                    </div>
                  )}

                  <div className="p-4 sm:p-5 bg-gray-50 dark:bg-gray-900 rounded-3xl">
                    {paymentTab === 'razorpay' && (
                      <div className="space-y-3.5">
                        <div className="text-sm text-gray-700 dark:text-gray-200 space-y-2">
                          <div className="flex items-center gap-2 font-extrabold text-gray-900 dark:text-white">
                            <Shield className="w-5 h-5 text-mint-600" />
                            <span>Secure payment by Razorpay</span>
                          </div>
                          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                            When you tap <strong>Place order</strong>, Razorpay&apos;s secure payment window will open.
                          </p>
                        </div>
                      </div>
                    )}

                    {paymentTab === 'cod' && (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label className="text-sm font-extrabold text-gray-700 dark:text-gray-200">Quick security check</Label>
                          <div className="flex items-center gap-3.5">
                            <div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-extrabold italic tracking-[0.3em] text-lg px-5 py-2 rounded-2xl select-none border-2 border-dashed border-gray-300 dark:border-gray-600">
                              {captchaCode}
                            </div>
                            <button 
                              onClick={() => {
                                const codes = ['K8H4', 'D9X1', 'A7B9', 'P2M5'];
                                setCaptchaCode(codes[Math.floor(Math.random() * codes.length)]);
                              }}
                              className="text-sm font-extrabold text-brand-700 dark:text-brand-300 hover:underline bg-transparent border-none cursor-pointer"
                            >
                              Refresh
                            </button>
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="captcha-in" className="text-sm font-bold text-gray-700 dark:text-gray-200">Type the code above</Label>
                          <Input
                            id="captcha-in"
                            value={captchaInput}
                            onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                            placeholder="Type Code"
                            className="w-44 font-extrabold tracking-widest"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 flex justify-end">
                    <Button 
                      onClick={handlePlaceOrder}
                      disabled={isProcessing}
                      size="lg"
                      className="w-full sm:w-auto"
                    >
                      {isProcessing ? 'Processing…' : `Place order · ₹${total.toFixed(2)}`}
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN */}
            <div className="lg:col-span-5">
              <div className="bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-[2rem] p-5 sm:p-6 space-y-5 lg:sticky lg:top-[100px]">
                <h2 className="font-heading text-2xl font-semibold text-gray-900 dark:text-white">Your order</h2>

                <ul className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                  {cartItems.map((item) => (
                    <li key={item.id} className="flex gap-3 items-center">
                      <div className="w-14 h-16 bg-sunshine-50 dark:bg-gray-900 rounded-2xl overflow-hidden relative shrink-0">
                        <img 
                          src={item.product.images[0]} 
                          alt={item.product.name} 
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <div className="flex-1 min-w-0 text-sm">
                        <h3 className="font-bold text-gray-900 dark:text-white truncate">{item.product.name}</h3>
                        <p className="text-xs text-gray-500 mt-0.5 truncate">Qty {item.quantity}{item.variant ? ` · Size ${item.variant.value}` : ''}</p>
                      </div>
                      <span className="text-sm font-extrabold text-gray-900 dark:text-white">₹{(item.product.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300 font-semibold border-t-2 border-dashed border-gray-100 dark:border-gray-700 pt-4">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-gray-900 dark:text-white">₹{subtotal.toFixed(2)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-mint-700 dark:text-mint-300 font-extrabold">
                      <span>Discount</span>
                      <span>-₹{discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span>{shippingCost === 0 ? <span className="text-mint-700 dark:text-mint-300 font-extrabold">Free</span> : `₹${shippingCost}`}</span>
                  </div>
                  {totalExclusiveTax > 0 ? (
                    <div className="flex justify-between">
                      <span>GST / Tax (Exclusive)</span>
                      <span className="text-gray-900 dark:text-white">₹{totalExclusiveTax.toFixed(2)}</span>
                    </div>
                  ) : totalInclusiveTax > 0 ? (
                    <div className="flex justify-between text-[11px] text-emerald-600 font-medium">
                      <span>Taxes</span>
                      <span>Included in price (₹{totalInclusiveTax.toFixed(2)} GST)</span>
                    </div>
                  ) : taxAmount > 0 ? (
                    <div className="flex justify-between">
                      <span>Estimated Tax</span>
                      <span className="text-gray-900 dark:text-white">₹{taxAmount.toFixed(2)}</span>
                    </div>
                  ) : null}

                  {giftWrap && (
                    <div className="flex justify-between text-grape-600 dark:text-grape-300 font-bold">
                      <span>Gift Wrapping</span>
                      <span>Billed by server</span>
                    </div>
                  )}

                  <div className="border-t-2 border-dashed border-gray-100 dark:border-gray-700 pt-4 mt-2 flex justify-between items-baseline">
                    <span className="text-base font-extrabold text-gray-900 dark:text-white">Total</span>
                    <span className="font-heading text-3xl font-semibold text-gray-900 dark:text-white">₹{total.toFixed(2)}</span>
                  </div>
                </div>

                <div>
                  <div className="bg-mint-50 dark:bg-mint-700/15 p-3.5 rounded-2xl flex gap-2.5">
                    <Shield className="w-4 h-4 text-mint-700 shrink-0 mt-0.5" />
                    <p className="text-xs text-gray-700 dark:text-gray-200 font-semibold leading-relaxed">100% Purchase Protection. Authorized securely by Razorpay gateway.</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="py-8 text-center text-xs text-gray-500 font-semibold">
        <p>&copy; {new Date().getFullYear()} FCI Seller. All rights reserved.</p>
      </footer>

      {/* SECURE GATEWAY SIMULATOR MODAL */}
      {showSimModal && (
        <div className="fixed inset-0 bg-gray-900/60 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Processing payment">
          <div className="bg-white dark:bg-gray-900 rounded-[2rem] p-7 max-w-sm w-full shadow-2xl flex flex-col items-center text-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600 mb-4" />
            <h3 className="font-heading text-xl font-semibold text-gray-900 dark:text-white mb-3">Processing your payment</h3>
            
            <div className="space-y-2.5 text-sm font-bold text-gray-600 w-full">
              <div className="flex items-center gap-2 justify-center">
                <span className={`h-2 w-2 rounded-full ${simStep >= 1 ? 'bg-brand-600' : 'bg-gray-200'}`} />
                <span className={simStep >= 1 ? 'text-gray-900 dark:text-white' : 'text-gray-400'}>Connecting to Razorpay network...</span>
              </div>
              <div className="flex items-center gap-2 justify-center">
                <span className={`h-2 w-2 rounded-full ${simStep >= 2 ? 'bg-brand-600' : 'bg-gray-200'}`} />
                <span className={simStep >= 2 ? 'text-gray-900 dark:text-white' : 'text-gray-400'}>Verifying merchant webhook tokens...</span>
              </div>
              <div className="flex items-center gap-2 justify-center">
                <span className={`h-2 w-2 rounded-full ${simStep >= 3 ? 'bg-brand-600' : 'bg-gray-200'}`} />
                <span className={simStep >= 3 ? 'text-gray-900 dark:text-white' : 'text-gray-400'}>Securing payment authorization...</span>
              </div>
              <div className="flex items-center gap-2 justify-center">
                <span className={`h-2 w-2 rounded-full ${simStep >= 4 ? 'bg-mint-700' : 'bg-gray-200'}`} />
                <span className={simStep >= 4 ? 'text-mint-700 font-black' : 'text-gray-400'}>Order Confirmed!</span>
              </div>
            </div>

            <p className="text-xs text-gray-500 mt-6 leading-relaxed">Please do not reload this page while the transaction is being verified by Razorpay SDK.</p>
          </div>
        </div>
      )}

    </div>
  );
}
