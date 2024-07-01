import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../server'; // Import app from server.js
import User from '../schemas/user'; // Assuming this is your Mongoose model
import Ranking from '../schemas/ranking';
import History from '../schemas/personal_history';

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
    await User.create({ alias: 'TestUser', region: 'North America', ip: '127.0.0.1', color: 'Purpur' });
  });

  afterEach(async () => {
    await User.deleteMany({});
  });


  ///////////////////////////////////////////////////// USERS ///////////////////////////////////////////////////// 


  // Test for GET /users endpoint
  it('GET /users should return list of users', async () => {
    const response = await request(app).get('/users');
    
    expect(response.status).toBe(200);
    expect(response.body).toEqual(expect.any(Array));
    expect(response.body.length).toBeGreaterThan(0);
  });

  // Test for GET /users/:id endpoint
  it('GET /users/:id should return a user by ID', async () => {
    const users = await User.find();
    const response = await request(app).get(`/users/${users[0]._id}`);
    
    expect(response.status).toBe(200);
    expect(response.body._id).toEqual(users[0]._id.toString());
  });

  // Test for POST /users endpoint
  it('POST /users should create a new user', async () => {
    const newUser = {
      alias: 'NewUser',
      region: 'Europe',
      ip: '192.168.1.1',
      color: 'Blue'
    };
    const response = await request(app)
      .post('/users')
      .send(newUser);

    expect(response.status).toBe(201);
    expect(response.body.alias).toBe(newUser.alias);
  });

  // Test for DELETE /users/:id endpoint
  it('DELETE /users/:id should delete a user by ID', async () => {
    const users = await User.find();
    const response = await request(app).delete(`/users/${users[0]._id}`);
    expect(response.status).toBe(200);

    // Check if the user is deleted or not
    const deletedUser = await User.findById(users[0]._id);
    expect(deletedUser).toBeNull();
  });

  // Test for PATCH /users/:id endpoint
  it('PATCH /users/:id should update a user by ID', async () => {
    const users = await User.find();
    const updatedData = { alias: 'UpdatedAlias' };
    const response = await request(app)
      .patch(`/users/${users[0]._id}`)
      .send(updatedData);
    expect(response.status).toBe(200);

    // Check if the user is updated with the new alias
    const updatedUser = await User.findById(users[0]._id);
    expect(updatedUser.alias).toBe(updatedData.alias);
  });

///////////////////////////////////////////////////// RANKINGS ///////////////////////////////////////////////////// 

  // Test for GET /ranks endpoint
  it('GET /ranks should return list of rankings', async () => {
    const response = await request(app).get('/ranks');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expect.any(Array));
    expect(response.body.length).toBeGreaterThan(0);
  });

  // Test for POST /ranks endpoint
  it('POST /ranks should create a new ranking', async () => {
    const newRanking = {
      users_id: new mongoose.Types.ObjectId(), 
      users_region: 'Europe',
      place: 1,
      games: 10,
      wins: 5,
      winrate: 0.5
    };
    const response = await request(app)
      .post('/ranks')
      .send(newRanking);

    expect(response.status).toBe(201);
    expect(response.body.users_id).toBe(newRanking.users_id);
  });

  // Test for PATCH /ranks/:id endpoint
  it('PATCH /ranks/:id should update a ranking by ID', async () => {
    const rankings = await Ranking.find();
    const updatedData = { place: 5 };
    const response = await request(app)
      .patch(`/ranks/${rankings[0]._id}`)
      .send(updatedData);
    expect(response.status).toBe(200);

    // Check if the ranking is updated with the new place
    const updatedRanking = await Ranking.findById(rankings[0]._id);
    expect(updatedRanking.place).toBe(updatedData.place);
  });

///////////////////////////////////////////////////// GAME_SETTINGS ///////////////////////////////////////////////////// 

  // Test for GET /settings/:id endpoint
  it('GET /settings/:id should return game settings by ID', async () => {
    const settings = await History.find();
    const response = await request(app).get(`/settings/${settings[0]._id}`);
    expect(response.status).toBe(200);
    expect(response.body._id).toEqual(settings[0]._id.toString());
  });

///////////////////////////////////////////////////// USER_HISTORY ///////////////////////////////////////////////////// 

  // Test for GET /history/:users_id endpoint
  it('GET /history/:users_id should return personal history for a user', async () => {
    const users = await User.find();
    const response = await request(app).get(`/history/${users[0]._id}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expect.any(Array));
    expect(response.body.length).toBeGreaterThan(0); 
  });

  // Test for POST /history endpoint
  it('POST /history should create a new personal history entry', async () => {
    const newUser = await User.findOne(); 
    const newHistory = {
      user_id: newUser._id,
      settings_id: new mongoose.Types.ObjectId(), 
      accuracy: 0.8,
      time: 60,
      date: new Date()
    };
    const response = await request(app)
      .post('/history')
      .send(newHistory);

    expect(response.status).toBe(201);
  });

  // Test for DELETE /history/:id endpoint
  it('DELETE /history/:id should delete a history entry by ID', async () => {
    const history = await History.findOne(); 
    const response = await request(app).delete(`/history/${history._id}`);

    expect(response.status).toBe(200);
    // Check if the history entry is deleted or not
    const deletedHistory = await History.findById(history._id);
    expect(deletedHistory).toBeNull();
  });

  // Test for GET /history/:users_id/:settings_id endpoint
  it('GET /history/:users_id/:settings_id should return personal history for a user and specific game setting', async () => {
    const users = await User.find();
    const settings = await History.find();
    const response = await request(app).get(`/history/${users[0]._id}/${settings[0]._id}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expect.any(Array));
    expect(response.body.length).toBeGreaterThan(0); 
  });


});

