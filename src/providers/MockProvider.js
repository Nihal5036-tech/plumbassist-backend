const ProductProvider = require('./ProductProvider');

class MockProvider extends ProductProvider {
  constructor() {
    super('MockProvider');
  }

  async searchProducts(query, location) {
    await new Promise(resolve => setTimeout(resolve, 600)); // slightly longer realistic delay

    const q = query.toLowerCase();
    let img = 'https://images.unsplash.com/photo-1584824486509-112e4181f1b6?w=400&q=80'; // generic tools
    let basePrice = 450;
    let namePrefix = 'Professional';

    if (q.includes('pipe') || q.includes('pvc')) {
      img = 'https://images.unsplash.com/photo-1520114002687-f8313c015bf2?w=400&q=80';
      basePrice = 120;
      namePrefix = 'Heavy Duty PVC';
    } else if (q.includes('wrench') || q.includes('spanner')) {
      img = 'https://images.unsplash.com/photo-1530124566582-a618bc2615dc?w=400&q=80';
      basePrice = 850;
      namePrefix = 'Adjustable Steel';
    } else if (q.includes('tape') || q.includes('teflon')) {
      img = 'https://images.unsplash.com/photo-1527344933221-5079a4a796a3?w=400&q=80';
      basePrice = 45;
      namePrefix = 'Waterproof Sealant';
    } else if (q.includes('tap') || q.includes('faucet')) {
      img = 'https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?w=400&q=80';
      basePrice = 1200;
      namePrefix = 'Stainless Steel';
    } else if (q.includes('plunger')) {
      img = 'https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=400&q=80';
      basePrice = 250;
      namePrefix = 'High-Pressure';
    }

    const platforms = ['Amazon', 'Flipkart', 'Meesho'];
    const results = [];
    
    // Stable price variations per platform so it never changes randomly
    const platformMultipliers = {
      'Amazon': 1.0,
      'Flipkart': 0.95,
      'Meesho': 0.85
    };

    for (let i = 0; i < platforms.length; i++) {
      const platformName = platforms[i];
      const finalPrice = Math.round(basePrice * platformMultipliers[platformName]);
      
      results.push({
        name: `${namePrefix} ${query.charAt(0).toUpperCase() + query.slice(1)}`,
        brand: 'Generic',
        price: finalPrice,
        currency: 'INR',
        seller: `${platformName} Retailer`,
        platform: platformName,
        rating: platformName === 'Amazon' ? '4.5' : platformName === 'Flipkart' ? '4.2' : '3.9',
        reviewCount: platformName === 'Amazon' ? 1245 : 840,
        availability: 'In Stock',
        deliveryEstimate: platformName === 'Amazon' ? '1 day' : '3 days',
        imageUrl: img,
        productUrl: `https://www.${platformName.toLowerCase()}.com/search?q=${encodeURIComponent(query)}`
      });
    }

    return results;
  }
}

module.exports = MockProvider;
