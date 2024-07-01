import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import User from '../schemas/user.js'; 
import History from '../schemas/personal_history.js'; 
import Ranking from '../schemas/ranking.js'; 

let mongoServer;

jest.setTimeout(30000); // Increase Jest timeout to 30 seconds

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();

  // Connect Mongoose to the in-memory MongoDB instance
  await mongoose.connect(uri);
});

afterAll(async () => {
  // Disconnect Mongoose from the in-memory MongoDB instance
  await mongoose.disconnect();
  // Stop the in-memory MongoDB server
  await mongoServer.stop();
});

describe('User Model Test', () => {

  it('create & save user successfully', async () => {
    const userData = { alias: 'JohnDoe', region: 'North America', ip: '127.0.0.1', color: "Purpur" };
    const validUser = new User(userData);
    const savedUser = await validUser.save();

    // Check that the user was saved correctly
    expect(savedUser._id).toBeDefined();
    expect(savedUser.alias).toBe(userData.alias);
    expect(savedUser.region).toBe(userData.region);
    expect(savedUser.ip).toBe(userData.ip);
    expect(savedUser.color).toBe(userData.color);
  });

  it('insert user successfully, but the field not defined in schema should be undefined', async () => {
    const userData = { alias: 'JohnDoe', region: 'North America', ip: '127.0.0.1', nickname: 'Johnny' };
    const userWithInvalidField = new User(userData);
    const savedUserWithInvalidField = await userWithInvalidField.save();

    // Check that the extra field (nickname) is not saved
    expect(savedUserWithInvalidField._id).toBeDefined();
    expect(savedUserWithInvalidField.nickname).toBeUndefined();
  });

  it('insert user with a region not defined in schema', async () => {
    const userData = { alias: 'JohnDoe', region: 'NA', ip: '127.0.0.1', nickname: 'Johnny' };
    let err;
    try {
      const invalidUser = new User(userData);
      await invalidUser.save();
    } catch (error) {
      err = error;
    }

    expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
    expect(err.errors.region).toBeDefined();
  });

  it('create user without required field should fail', async () => {
    const userData = { region: "Europe", color:"Red" }; // missing required fields
    let err;
    try {
      const invalidUser = new User(userData);
      await invalidUser.save();
    } catch (error) {
      err = error;
    }

    // Check that validation errors are thrown
    expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
    expect(err.errors.alias).toBeDefined();
  });
});

describe('History Model Schema', () => {
  
  it('should create and save a new history entry', async () => {
    
    const userData = { alias: 'JohnDoe', region: 'North America', ip: '127.0.0.1', color: 'Purpur' };
    const user = await User.create(userData);

    
    const historyData = {
      users_id: user._id, 
      settings_id: new mongoose.Types.ObjectId(), 
      accuracy: 85,
      time: 120,
      date: new Date()
    };

    // Create a new History instance
    const validHistory = new History(historyData);

    // Save the history entry to the database
    const savedHistory = await validHistory.save();

    // Verify that the history entry was saved correctly
    expect(savedHistory._id).toBeDefined();
    expect(savedHistory.users_id).toEqual(historyData.users_id);
    expect(savedHistory.settings_id).toEqual(historyData.settings_id);
    expect(savedHistory.accuracy).toEqual(historyData.accuracy);
    expect(savedHistory.time).toEqual(historyData.time);
    expect(savedHistory.date).toEqual(historyData.date);
  });

  // Test for saving a history entry with invalid accuracy value
  it('should fail to create history entry with invalid accuracy value', async () => {
    // Create a user to reference in the history entry
    const userData = { alias: 'JohnDoe', region: 'North America', ip: '127.0.0.1', color: 'Purpur' };
    const user = await User.create(userData);

    // Create a new History entry with invalid accuracy value (outside valid range)
    const historyData = {
      users_id: user._id,
      settings_id: new mongoose.Types.ObjectId(),
      accuracy: 110, // Invalid accuracy value (should be between 0 and 100)
      time: 120,
      date: new Date()
    };

    let err;
    try {
      // Try to create a new History instance with invalid accuracy
      const invalidHistory = new History(historyData);
      await invalidHistory.save();
    } catch (error) {
      // Catch the validation error thrown by Mongoose
      err = error;
    }

    // Verify that validation errors are thrown for invalid accuracy
    expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
    expect(err.errors.accuracy).toBeDefined();
  });
});

describe('Ranking Schema Test', () => {

  it('should require users_id, users_region, place, games, wins, and winrate fields', async () => {

    const rankingData = { users_id: new mongoose.Types.ObjectId(), users_region: 'North America', place: 1, games: 10, wins: 5, winrate: 50 };
    const ranking = new Ranking(rankingData);
    const savedRanking = await ranking.save();

    expect(savedRanking._id).toBeDefined();
    expect(savedRanking.users_id).toEqual(rankingData.users_id);
    expect(savedRanking.users_region).toEqual(rankingData.users_region);
    expect(savedRanking.place).toEqual(rankingData.place);
    expect(savedRanking.games).toEqual(rankingData.games);
    expect(savedRanking.wins).toEqual(rankingData.wins);
    expect(savedRanking.winrate).toEqual(rankingData.winrate);
  });

  it('should throw validation error if wins is greater than games', async () => {
    const rankingData = { users_id: new mongoose.Types.ObjectId(), users_region: 'North America', place: 2, games: 10, wins: 12, winrate: 60 };
    let err;

    try {
      const ranking = new Ranking(rankingData);
      await ranking.validate();
    } catch (error) {
      err = error;
    }

    expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
    expect(err.errors.wins).toBeDefined();
    expect(err.errors.wins.message).toBe('#Wins müssen kleiner sein als #Games');
  });

  it('should throw validation error if winrate is greater than 100', async () => {
    const rankingData = { users_id: new mongoose.Types.ObjectId(), users_region: 'North America', place: 3, games: 10, wins: 5, winrate: 110 };
    let err;

    try {
      const ranking = new Ranking(rankingData);
      await ranking.validate();
    } catch (error) {
      err = error;
    }

    expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
    expect(err.errors.winrate).toBeDefined();
    expect(err.errors.winrate.message).toBe("Path `winrate` (110) is more than maximum allowed value (100).");
  });

  it('should throw validation error if region is not within defined enum in schema', async () => {
    const rankingData = { users_id: new mongoose.Types.ObjectId(), users_region: 'Mars', place: 3, games: 10, wins: 5, winrate: 50 };
    let err;

    try {
      const ranking = new Ranking(rankingData);
      await ranking.validate();
    } catch (error) {
      err = error;
    }

    expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
    expect(err.errors.users_region).toBeDefined();
  });


});
