const agentService = require('../services/agentService');

const analyze = async (req, res) => {
  try {
    const { query, geography, time_horizon } = req.body;
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }
    const result = await agentService.runAgent(query, geography, time_horizon);
    res.json(result);
  } catch (error) {
    console.error('Controller Error:', error);
    res.status(500).json({ error: error.message });
  }
};

const health = (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
};

module.exports = {
  analyze,
  health,
};
