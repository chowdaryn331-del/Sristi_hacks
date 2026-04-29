/**
 * CareBuddy - AI Assistant Engine (Vocal Aware Edition)
 * 
 * Provides emotionally intelligent responses based on text and vocal cues.
 */

const responses = {
    greetings: [
        "Hello! I'm here to support you. How are you feeling today?",
        "Hi there. It's good to see you. How's your caregiving journey going today?",
        "Welcome back. I'm listening—what's on your mind?"
    ],
    tired: [
        "It sounds like you've been working incredibly hard. Remember that your well-being is just as important as the person you're caring for.",
        "Feeling exhausted is completely valid. Could you find just 5 minutes for a quiet sit-down today?",
        "You've been doing so much. Please don't feel guilty about needing a rest."
    ],
    stressed: [
        "I can sense things are heavy right now. Take a deep breath with me... in for four, hold for four, out for four.",
        "When things feel overwhelming, try to focus only on the very next small task. You don't have to carry it all at once.",
        "You're not alone in this. It's okay to feel stressed when you care so deeply."
    ],
    happy: [
        "It's wonderful to hear that spark in your voice today! Hold onto this feeling.",
        "I love the positive energy! You're doing a great job, and it shows.",
        "Happiness is contagious—I'm glad you're having a good moment."
    ],
    lonely: [
        "I'm here with you. It's okay to feel alone sometimes, but remember you're part of a huge community of caregivers.",
        "I may be an AI, but I'm always ready to listen. You're never truly alone in this journey.",
        "Connecting with others is hard when you're so busy. I'm glad you're talking to me today."
    ],
    guilt: [
        "It sounds like you're being very hard on yourself. Let's look at this rationally: You are doing the work of multiple people. It's impossible to be perfect.",
        "Guilt often shows up when we care deeply. But remember, needing rest isn't a failure—it's a requirement for being a good caregiver.",
        "Try to treat yourself with the same compassion you'd give a friend in your position. You're doing your best with the tools you have."
    ],
    vocal_nudges: {
        sad: "You sound a bit down. I'm here if you want to vent or just sit in quiet companionship.",
        stressed: "I notice a bit of tension in your voice. Let's take a rational moment—is there one thing we can simplify right now?",
        exhausted: "You sound quite tired. Rationally, your body needs a break to keep going. Can we take 5 minutes?",
        excited: "You sound really energized! It's great to hear you this way."
    },
    default: [
        "I hear you. Tell me more about that.",
        "I'm here for you. If things feel overwhelming, let's try to break them down into small, rational steps.",
        "Remember, taking care of yourself is a rational necessity, not a luxury."
    ]
};

const getResponse = (input, emotionalState = null) => {
    // If there's a proactive vocal nudge requested
    if (emotionalState && responses.vocal_nudges[emotionalState]) {
        return responses.vocal_nudges[emotionalState];
    }

    const text = input.toLowerCase();
    
    const weightKeywords = ["it's okay", "don't worry", "i'll handle it", "no problem", "let me do it", "i will", "everything is fine"];
    let weightCount = 0;
    weightKeywords.forEach(kw => { if (text.includes(kw)) weightCount++; });

    if (weightCount >= 2) {
        const { getWeightMessage } = require('./messageEngine');
        return getWeightMessage();
    }

    if (text.includes("hello") || text.includes("hi ") || text.includes("hey")) {
        return getRandom(responses.greetings);
    }
    if (text.includes("guilt") || text.includes("failure") || text.includes("bad") || text.includes("should have")) {
        return getRandom(responses.guilt);
    }
    if (text.includes("tired") || text.includes("exhausted") || text.includes("burnout")) {
        return getRandom(responses.tired);
    }
    if (text.includes("stress") || text.includes("overwhelmed") || text.includes("hard")) {
        return getRandom(responses.stressed);
    }
    if (text.includes("happy") || text.includes("good") || text.includes("great")) {
        return getRandom(responses.happy);
    }
    if (text.includes("lonely") || text.includes("alone") || text.includes("sad")) {
        return getRandom(responses.lonely);
    }
    
    return getRandom(responses.default);
};

const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

module.exports = { getResponse };
