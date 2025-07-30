const request = require('supertest');
const app = require('../app');
const { client } = require('../config/redis');

describe('Battery API', () => {
  beforeEach(async () => {
    await client.flushAll();
  });

  it('logs battery usage', async () => {
    const response = await request(app)
      .post('/api/battery/log')
      .set('Authorization', 'Bearer test-token')
      .send({
        usage: {
          batteryLevel: 90,
          appUsage: ['app1'],
          screenTime: 10,
          brightness: 50,
          cpuUsage: 20,
          networkActivity: 0.5,
        },
        deviceId: 'test-device',
      });
    expect(response.status).toBe(201);
    expect(response.body.message).toBe('Battery usage logged');
  });
});