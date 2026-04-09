/**
 * Dynamic Amadeus SDK Loader
 * 
 * This utility can be used as an alternative to loading the SDK via script tags.
 * Use this if the static script tags in index.html don't work due to CORS/404 issues.
 * 
 * IMPORTANT: Replace the URLs below with the correct SDK URLs from Amadeus.
 */

export const loadAmadeusSDK = async () => {
  // Check if SDK is already loaded
  if (window.AmadeusCheckout) {
    return Promise.resolve(window.AmadeusCheckout);
  }

  return new Promise((resolve, reject) => {
    // IMPORTANT: Replace these URLs with correct URLs from Amadeus
    // You can also use environment variables:
    // const SDK_BASE_URL = import.meta.env.VITE_AMADEUS_SDK_URL || 'https://checkout-uat.payment.amadeus.com';
    // const SDK_VERSION = import.meta.env.VITE_AMADEUS_SDK_VERSION || 'V5.1.0';
    
    const SDK_BASE_URL = 'https://checkout-uat.payment.amadeus.com';
    const SDK_VERSION = 'V5.1.0';
    
    const cssUrl = `${SDK_BASE_URL}/checkout/sdk/${SDK_VERSION}/sdk.css`;
    const jsUrl = `${SDK_BASE_URL}/checkout/sdk/${SDK_VERSION}/sdk-es2015.js`;

    // Load CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = cssUrl;
    link.crossOrigin = 'anonymous';
    link.onerror = () => {
      console.warn('Amadeus SDK CSS failed to load from:', cssUrl);
    };
    document.head.appendChild(link);

    // Load JS
    const script = document.createElement('script');
    script.src = jsUrl;
    script.crossOrigin = 'anonymous';
    script.async = true;
    
    script.onload = () => {
      if (window.AmadeusCheckout) {
        resolve(window.AmadeusCheckout);
      } else {
        reject(new Error('AmadeusCheckout object not found after script load'));
      }
    };
    
    script.onerror = () => {
      const error = new Error(`Failed to load Amadeus SDK from: ${jsUrl}. Please verify the URL is correct.`);
      document.head.removeChild(link);
      reject(error);
    };
    
    document.body.appendChild(script);
    
    // Timeout after 10 seconds
    setTimeout(() => {
      if (!window.AmadeusCheckout) {
        reject(new Error('SDK loading timeout. Please check the URLs.'));
      }
    }, 10000);
  });
};

/**
 * Check if SDK is available
 */
export const isAmadeusSDKAvailable = () => {
  return typeof window !== 'undefined' && window.AmadeusCheckout !== undefined;
};

