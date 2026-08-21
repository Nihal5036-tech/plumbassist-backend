const productAggregatorService = require('../services/ProductAggregatorService');

exports.search = async (req, res) => {
  try {
    const { q: query, location } = req.query;

    if (!query) {
      return res.status(400).json({ success: false, message: 'Query parameter "q" is required' });
    }

    const data = await productAggregatorService.searchAndCompare(query, location);
    
    return res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Error in product search:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during search' });
  }
};
