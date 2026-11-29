export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/admin/',
        '/account/',
        '/partner/',
        '/appliances/cart',
        '/appliances/checkout',
        '/appliances/payment-failed',
        '/services/cart',
        '/services/checkout',
        '/services/payment-failed',
        '/spa-salon/cart',
        '/pghostels/cart',
        '/religious-services/cart',
      ],
    },
    sitemap: 'https://doorstephub.com/sitemap.xml',
  };
}

