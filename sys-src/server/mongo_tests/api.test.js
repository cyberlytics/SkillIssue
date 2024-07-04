import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { ObjectId } from "mongodb";
import app from '../server'; // Import app from server.js
import User from '../schemas/user';
import Ranking from '../schemas/ranking';
import History from '../schemas/personal_history';
//import express from "express";
//import records from "../routes/record.js";

let mongoServer;

const newUser ={
  alias: 'NewTestUser',
  region: 'Europe',
  ip: '192.168.1.1',
  color: 'Türkis'
};
let userId;
var mongo_userId



beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();

  //Disconnect the real DB from connection.js
  await mongoose.disconnect();
  await mongoose.connect(uri);

  //Creation of same collection like in real Database
  //await mongoose.connection.createCollection('rankings');
  //await mongoose.connection.createCollection('personal_history');
  //await mongoose.connection.createCollection('game_settings');

});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});


///////////////////////////////////////////////////// USERS ///////////////////////////////////////////////////// 
describe('User Endpoint Tests !Without DELETE!', () => {

  // Test for GET /users endpoint
  it('GET /users should return list of users', async () => {
    const response = await request(app).get('/users');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expect.any(Array));
    expect(response.body.length).toBeGreaterThan(0);
  });

// Test for POST /users endpoint
it('POST /users should create a new user', async () => {
  const response = await request(app)
    .post('/users')
    .send(newUser);

  expect(response.status).toBe(201);
  expect(response.body.alias).toBe(newUser.alias);
  userId = response.body._id;
});

  // Test for GET /users/:id endpoint
  it('GET /users/:id should return a user by ID', async () => {

    const userIdString = userId.toString();
    const response = await request(app).get(`/users/${userIdString}`);

    expect(response.status).toBe(200);
    expect(response.body._id).toEqual(userIdString);
  });

   // Test for PATCH /users/:id endpoint
   it('PATCH /users/:id should update a user by ID', async () => {
    const userIdString = userId.toString();
    const updatedData = { alias: 'UpdatedAlias',
      region: 'Europe',
      ip: '192.168.1.1',
      color: 'Türkis'
     };

    const response = await request(app)
      .patch(`/users/${userIdString}`)
      .send(updatedData);
    expect(response.status).toBe(200);
    expect(response.body.acknowledged).toBe(true);
  });

});
///////////////////////////////////////////////////// RANKINGS ///////////////////////////////////////////////////// 
describe('Rankings Endpoint Tests', () => {

  mongo_userId =  new ObjectId(userId);

  const newRank ={
    users_id: mongo_userId,
    users_region: newUser.region,
    place: 9999,
    games: 100,
    wins: 1,
    winrate: 1
  };
  let rankId;

  // Test for GET /ranks endpoint
  it('GET /ranks should return list of rankings', async () => {
    const response = await request(app).get('/ranks');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expect.any(Array));
    expect(response.body.length).toBeGreaterThan(0);
  });


  // Test for POST /ranks endpoint
  it('POST /ranks should create a new ranking', async () => {

    const response = await request(app)
      .post('/ranks')
      .send(newRank);

    expect(response.status).toBe(201);
    expect(response.body.users_id.toString()).toBe(newRank.users_id.toString());

    rankId= response.body._id;
  });


  // Test for PATCH /ranks/:id endpoint
  it('PATCH /ranks/:id should update a ranking by ID', async () => {
    //const rankings = await Ranking.find();
    const updatedData = { 
      users_id: mongo_userId,
      users_region: newUser.region,
      place: 9999,
      games: 100,
      wins: 2,
      winrate: 2 };

    const response = await request(app)
      .patch(`/ranks/${rankId}`)
      .send(updatedData);

    expect(response.status).toBe(200);
    expect(response.body.acknowledged).toBe(true);
  });
});



///////////////////////////////////////////////////// GAME_SETTINGS ///////////////////////////////////////////////////// 

describe('Settings Endpoint Tests', () => {
  // Test for GET /settings/:id endpoint
  it('GET /settings/:id should return game settings by ID', async () => {
    let settings_id= "666f1525cdc0cdd10c0ae82d";
    const response = await request(app).get(`/settings/${settings_id}`);
    expect(response.status).toBe(200);
    expect(response.body._id).toEqual(settings_id.toString());
  });
});

///////////////////////////////////////////////////// USER_HISTORY ///////////////////////////////////////////////////// 
describe('History Endpoint Tests', () => {

  var mongo_settingId = new ObjectId("666f1525cdc0cdd10c0ae82d");
  var historyId;  //for deleting the history

  const newHistory ={
    users_id: mongo_userId,
    settings_id: mongo_settingId, 
    accuracy: 50,
    time: 60,
    date: new Date()
  };

// Test for POST /history endpoint
it('POST /history should create a new personal history entry', async () => {
  const response = await request(app)
    .post('/history')
    .send(newHistory);

  expect(response.status).toBe(201);
});

  // Test for GET /history/:users_id endpoint
  it('GET /history/:users_id should return personal history for a user', async () => {
    const response = await request(app).get(`/history/${newHistory.users_id.toString()}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expect.any(Array));
    expect(response.body.length).toBeGreaterThan(0); 
    historyId= response.body[0]._id;
  }, 60000);

  // Test for GET /history/:users_id/:settings_id endpoint
  it('GET /history/:users_id/:settings_id should return personal history for a user and specific game setting', async () => {
    const response = await request(app).get(`/history/${newHistory.users_id.toString()}/${mongo_settingId.toString()}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expect.any(Array));
    expect(response.body.length).toBeGreaterThan(0); 
  });


  // Test for DELETE /history/:id endpoint
  it('DELETE /history/:id should delete a history entry by ID', async () => {
    const response = await request(app).delete(`/history/${historyId.toString()}`);

    expect(response.status).toBe(200);
    // Check if the history entry is deleted or not
    const deletedHistory = await History.findById(historyId);
    expect(deletedHistory).toBeNull();
  });

});


///////////////////////////////////////////////////// DELETE USER MADE FOR TESTING  ///////////////////////////////////////////////////// 
describe('LAST TEST USER DELETE!', () => {

 // Test for DELETE /users/:id endpoint
 it('DELETE /users/:id should delete a user by ID', async () => {
  const userIdString = userId.toString();

  const response = await request(app).delete(`/users/${userIdString}`);
  expect(response.status).toBe(200);

  // Check if the user is deleted or not
  const deletedUser = await User.findById(userIdString);
  expect(deletedUser).toBeNull();
});


});
