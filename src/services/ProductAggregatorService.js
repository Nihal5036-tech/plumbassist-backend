const MockProvider = require('../providers/MockProvider');

class ProductAggregatorService {
  constructor() {
    this.providers = [
      new MockProvider()
      // Add other providers here in the future
    ];
  }

  async searchAndCompare(query, location) {
    // 1. Call searchProducts on all registered providers concurrently
    const promises = this.providers.map(provider => provider.searchProducts(query, location));
    const resultsSettled = await Promise.allSettled(promises);

    // 2. Aggregate all valid results into a single array
    let allResults = [];
    for (const result of resultsSettled) {
      if (result.status === 'fulfilled') {
        allResults = allResults.concat(result.value);
      }
    }

    if (allResults.length === 0) {
      return { query, summary: null, results: [] };
    }

    // 3. Sort results by price (Lowest to Highest)
    allResults.sort((a, b) => a.price - b.price);

    // 4. Calculate lowestPrice, highestPrice, and potentialSavings
    const lowestPrice = allResults[0].price;
    const highestPrice = allResults[allResults.length - 1].price;
    const potentialSavings = highestPrice - lowestPrice;

    // 5. Return structured data
    return {
      query,
      summary: {
        lowestPrice,
        highestPrice,
        potentialSavings
      },
      results: allResults
    };
  }
}

module.exports = new ProductAggregatorService();
