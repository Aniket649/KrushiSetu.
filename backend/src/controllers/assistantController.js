const { processAssistantQuery } = require('../services/aiAssistantService');

/**
 * Handle KrishiSevak assistant conversation requests
 * POST /api/assistant/chat
 */
const handleChat = async (req, res, next) => {
  try {
    const { message, query, language = 'en', context = {} } = req.body;
    const userMessage = (message || query || '').trim();

    if (!userMessage) {
      return res.status(400).json({
        success: false,
        message: 'Message cannot be empty. Please ask KrishiSevak a farming or marketplace question.',
      });
    }

    if (userMessage.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Message is too long. Please limit your question to 1000 characters.',
      });
    }

    const response = await processAssistantQuery({
      message: userMessage,
      language: ['mr', 'hi'].includes(language) ? language : 'en',
      user: req.user || null,
      context,
    });

    res.status(200).json({
      success: true,
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  handleChat,
};
