/**
 * Caregiver Support AI - Message Engine (Silence Aware Edition)
 */

const messagePool = {
  low_stress: [
    "You're doing great today. Remember to acknowledge the small wins.",
    "Your dedication makes a real difference. Keep up the wonderful work."
  ],
  temporary_tired: [
    "You sound a bit more drained than usual today. Is there one small thing you can skip to rest?",
    "Seems like your energy has been running a little low lately. Maybe take a short pause if you can."
  ],
  consistent_exhaustion: [
    "I've noticed your energy has been consistently low over the last few days. Please be extra gentle with yourself.",
    "It seems like you've been carrying a heavy load for a while now. Is there someone who could take over for just 30 minutes today?"
  ],
  emotional_weight: [
    "You've been providing so much reassurance lately. Remember, it's okay to let others hold space for you too.",
    "I'm noticing you're carrying a lot of the emotional weight right now. Taking a small step back for a moment might help you stay balanced."
  ],
  silence_checkin: [
    "It's been a bit quiet today. I just wanted to reach out and hope you're doing okay.",
    "I noticed things have been still for a while. No pressure to respond, just sending some positive energy your way.",
    "It's been a quiet stretch. I'm here if you need a moment of companionship or just to vent later.",
    "Thinking of you during this quiet time. Remember that your presence is appreciated even in the still moments."
  ],
  motivational: [
    "You are the heart of this care journey. Your strength and kindness are truly inspiring.",
    "What you do every day is a profound act of love.",
    "You are more than enough."
  ],
  fallback: [
    "We see your hard work and appreciate everything you do.",
    "Remember to be as kind to yourself as you are to others."
  ]
};

const getFatigueMessage = (type) => {
  const pool = type === 'consistent' ? messagePool.consistent_exhaustion : messagePool.temporary_tired;
  return pool[Math.floor(Math.random() * pool.length)];
};

const getWeightMessage = () => {
    return messagePool.emotional_weight[Math.floor(Math.random() * messagePool.emotional_weight.length)];
};

const getSilenceMessage = () => {
    return messagePool.silence_checkin[Math.floor(Math.random() * messagePool.silence_checkin.length)];
};

const getSupportMessage = (level) => {
  const normalizedLevel = level?.toLowerCase();
  const pool = messagePool[normalizedLevel] || messagePool.low_stress;
  return pool[Math.floor(Math.random() * pool.length)];
};

module.exports = {
  getSupportMessage,
  getFatigueMessage,
  getWeightMessage,
  getSilenceMessage,
  messagePool 
};
