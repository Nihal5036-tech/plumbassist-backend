const ProductProvider = require('./ProductProvider');

class MockProvider extends ProductProvider {
  constructor() {
    super('MockProvider');
  }

  async searchProducts(query, location) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));

    const platforms = ['Amazon', 'Flipkart', 'HardwareStore'];
    const results = [];
    
    // Generate 3 mock products based on the query
    for (let i = 0; i < platforms.length; i++) {
      const basePrice = 500 + Math.random() * 1000;
      results.push({
        name: `${query.charAt(0).toUpperCase() + query.slice(1)} - Premium Quality`,
        brand: 'Generic',
        price: Math.round(basePrice * (1 + (Math.random() * 0.2 - 0.1))), // +/- 10% price variation
        currency: 'INR',
        seller: `${platforms[i]} Retailer`,
        platform: platforms[i],
        rating: (3.5 + Math.random() * 1.5).toFixed(1),
        reviewCount: Math.floor(Math.random() * 500),
        availability: Math.random() > 0.2 ? 'In Stock' : 'Out of Stock',
        deliveryEstimate: `${Math.floor(Math.random() * 5) + 1} days`,
        imageUrl: 'https://via.placeholder.com/150',
        productUrl: `https://${platforms[i].toLowerCase()}.com/search?q=${encodeURIComponent(query)}`
      });
    }

    return results;
  }
}

module.exports = MockProvider;
