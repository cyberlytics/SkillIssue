import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../server'; // Import app from server.js
import User from '../schemas/user'; // Assuming this is your Mongoose model

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();

  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('API Endpoint Tests', () => {
  beforeEach(async () => {
    // Optional: Add data setup before each test if needed
    await User.create({ alias: 'TestUser', region: 'North America', ip: '127.0.0.1', color: 'Purpur' });
  });

  afterEach(async () => {
    // Optional: Clean up data after each test if needed
    await User.deleteMany({});
  });

  it('GET /users should return list of users', async () => {
    const response = await request(app).get('/users');
    expect(response.status).toBe(200);
    expect(response.body).toEqual(expect.any(Array));
    expect(response.body.length).toBeGreaterThan(0); // Assuming there's at least one user
  });

  // Add more test cases for other endpoints as needed
});
