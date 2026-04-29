const request = require('supertest');
const app = require('../server');
const Behavior = require('../models/Behavior');
const User = require('../models/User');
const StressPrediction = require('../models/StressPrediction');

// Mock mongoose models and global fetch to avoid real DB/API calls
jest.mock('../models/Behavior');
jest.mock('../models/User');
jest.mock('../models/StressPrediction');

global.fetch = jest.fn();

describe('Behavior API Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/behavior/analyze', () => {
    it('should return 400 if fields are missing', async () => {
      const res = await request(app)
        .post('/api/behavior/analyze')
        .send({ userId: '123' }); // missing typingSpeed, etc.

      expect(res.statusCode).toEqual(400);
      expect(res.body.success).toBe(false);
    });

    it('should return 404 if user not found', async () => {
      User.findById.mockResolvedValue(null);

      const res = await request(app)
        .post('/api/behavior/analyze')
        .send({
          userId: '123',
          typingSpeed: 50,
          pauseFrequency: 10,
          appUsageTime: 120
        });

      expect(res.statusCode).toEqual(404);
      expect(res.body.success).toBe(false);
    });

    it('should return 403 if user has not given consent', async () => {
      User.findById.mockResolvedValue({
        _id: '123',
        consentGiven: false,
        trackingEnabled: true
      });

      const res = await request(app)
        .post('/api/behavior/analyze')
        .send({
          userId: '123',
          typingSpeed: 50,
          pauseFrequency: 10,
          appUsageTime: 120
        });

      expect(res.statusCode).toEqual(403);
      expect(res.body.message).toMatch(/Privacy Policy/);
    });

    it('should successfully analyze behavior and return prediction', async () => {
      // Mock user consent
      User.findById.mockResolvedValue({
        _id: '123',
        consentGiven: true,
        trackingEnabled: true
      });

      // Mock DB creates
      Behavior.create.mockResolvedValue({ _id: 'behavior123' });
      StressPrediction.create.mockResolvedValue({ _id: 'pred123', level: 'low', stressScore: 20 });

      // Mock ML API response
      global.fetch.mockResolvedValue({
        ok: true,
        json: async () => ({ stressLevel: 'low' })
      });

      const res = await request(app)
        .post('/api/behavior/analyze')
        .send({
          userId: '123',
          typingSpeed: 80,
          pauseFrequency: 2,
          appUsageTime: 60
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.prediction.level).toBe('low');
      expect(res.body.data.supportMessage).toBeDefined();
    });
  });
});
