const request = require('supertest');
const app = require('../src/index');
const agentService = require('../src/services/agentService');

jest.mock('../src/services/agentService');

describe('API Endpoints', () => {
  it('GET /health should return status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual('ok');
  });

  it('POST /analyze should return result', async () => {
    const mockResult = { final_briefing: { content: 'Test analysis' } };
    agentService.runAgent.mockResolvedValue(mockResult);

    const res = await request(app)
      .post('/analyze')
      .send({ query: 'test', geography: 'india', time_horizon: 'mid' });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual(mockResult);
  });

  it('POST /analyze should handle errors', async () => {
    agentService.runAgent.mockRejectedValue(new Error('Python error'));

    const res = await request(app)
      .post('/analyze')
      .send({ query: 'test' });

    expect(res.statusCode).toEqual(500);
    expect(res.body.error).toEqual('Python error');
  });
});
