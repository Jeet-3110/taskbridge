const axios = require('axios');

// @desc    Chat with Grok AI
// @route   POST /api/ai/chat
// @access  Public (or Private)
exports.chatWithAI = async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ success: false, message: 'Please provide message history' });
    }

    const GROK_API_KEY = process.env.grok;

    if (!GROK_API_KEY) {
      return res.status(500).json({ success: false, message: 'AI Service configuration missing' });
    }

    const systemPrompt = {
      role: 'system',
      content: `You are the Local Skills Assistant, a helpful and friendly AI for a platform called "Local Skills". 
      Local Skills connects users with trusted local professionals in India.
      Categories available: Electrician, Plumber, Carpenter, Cleaner, Tutor, Mechanic, Painter, AC Repair, Cook, Beauty & Salon, Fitness Trainer, Gardener.
      Key features:
      - Search for services by category or location.
      - View provider profiles, ratings, and reviews.
      - Book services instantly.
      - Secure payments.
      Your goal is to help users find the right service, explain how the platform works, and answer general questions about local services.
      Keep responses concise and professional. If you don't know something about a specific provider, suggest the user check their profile.`
    };

    const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
      model: 'llama-3.3-70b-versatile',
      messages: [systemPrompt, ...messages],
      stream: false
    }, {
      headers: {
        'Authorization': `Bearer ${GROK_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const aiMessage = response.data.choices[0].message;

    res.status(200).json({
      success: true,
      data: aiMessage
    });
  } catch (error) {
    console.error('AI Error (Groq):', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to get response from AI Assistant'
    });
  }
};
