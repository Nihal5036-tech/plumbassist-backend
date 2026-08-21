class ProductProvider {
  constructor(name) { this.name = name; }
  async searchProducts(query, location) {
    throw new Error('searchProducts() must be implemented by subclass');
  }
}
module.exports = ProductProvider;
