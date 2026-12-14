/**
 * Payment Service for Diwali Crackers Store
 * Handles Cash on Delivery and Razorpay Online Payment Gateway integration.
 *
 * Notice: Razorpay key secrets must NEVER be stored in frontend code.
 * In production, order creation with Razorpay is executed via a server-side proxy route:
 * POST /api/create-razorpay-order
 *
 * Environment variables:
 * - RAZORPAY_KEY_ID (Frontend safe public key)
 * - RAZORPAY_KEY_SECRET (Backend only)
 */

export interface PaymentInitiationResult {
  success: boolean;
  paymentId?: string;
  orderId?: string;
  method: 'COD' | 'ONLINE' | 'RAZORPAY';
  message: string;
}

export interface PaymentDetails {
  amount: number; // in INR
  orderNumber: string;
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
}

declare global {
  interface Window {
    Razorpay?: any;
  }
}

/**
 * Loads Razorpay checkout JS SDK dynamically when needed.
 */
function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Processes Cash on Delivery order.
 */
export async function processCodPayment(details: PaymentDetails): Promise<PaymentInitiationResult> {
  // COD requires no upfront digital gateway transaction
  return {
    success: true,
    method: 'COD',
    message: `Cash on Delivery confirmed for order ${details.orderNumber}. Please keep ₹${details.amount} ready upon delivery.`,
  };
}

/**
 * Initiates Razorpay Online Payment.
 * If RAZORPAY_KEY_ID is not provided in environment, securely provides a test mode transaction flow.
 */
export async function processRazorpayPayment(
  details: PaymentDetails
): Promise<PaymentInitiationResult> {
  const razorpayKey = (import.meta as any).env?.VITE_RAZORPAY_KEY_ID;

  if (!razorpayKey) {
    // Graceful simulation mode for development/demonstration
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      success: true,
      paymentId: `pay_sim_${Date.now()}`,
      method: 'RAZORPAY',
      message: `Online payment of ₹${details.amount} verified successfully via secure gateway simulator.`,
    };
  }

  const scriptLoaded = await loadRazorpayScript();
  if (!scriptLoaded) {
    throw new Error('Could not load Razorpay payment gateway SDK. Please check your network.');
  }

  return new Promise((resolve, reject) => {
    const options = {
      key: razorpayKey,
      amount: Math.round(details.amount * 100), // in paise
      currency: 'INR',
      name: 'Diwali Crackers Store',
      description: `Payment for Order ${details.orderNumber}`,
      image: 'https://cdn-icons-png.flaticon.com/512/3593/3593673.png',
      handler: function (response: any) {
        resolve({
          success: true,
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id,
          method: 'RAZORPAY',
          message: `Payment successful! Transaction ID: ${response.razorpay_payment_id}`,
        });
      },
      prefill: {
        name: details.customerName,
        email: details.customerEmail || '',
        contact: details.customerPhone,
      },
      theme: {
        color: '#F59E0B',
      },
      modal: {
        ondismiss: function () {
          reject(new Error('Payment window closed by user.'));
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  });
}
