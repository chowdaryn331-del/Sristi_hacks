const { getResponse } = require('../services/assistantEngine');

/**
 * @desc    Process chat message and get AI response
 * @route   POST /api/chat
 */
const processChat = async (req, res, next) => {
  try {
    const { message, vocalState } = req.body;

    // Proactive nudges don't require a message
    if (!message && !vocalState) {
      res.status(400);
      throw new Error('Please provide a message or vocalState');
    }

    const aiResponse = getResponse(message || "", vocalState);
    
    // We can add logic here to store chat history in a model later if needed
    
    res.status(200).json({
      success: true,
      data: {
        reply: aiResponse,
        sender: 'CareBuddy AI',
        timestamp: new Date()
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { processChat };
