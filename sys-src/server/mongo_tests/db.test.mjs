import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import User from '../server/schemas/user.js'; // Adjust path as needed

let mongoServer;

jest.setTimeout(30000); // Increase Jest timeout to 30 seconds

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();

  // Connect Mongoose to the in-memory MongoDB instance
  await connectDB(uri);
});

afterAll(async () => {
  // Disconnect Mongoose from the in-memory MongoDB instance
  await mongoose.disconnect();
  // Stop the in-memory MongoDB server
  await mongoServer.stop();
});

describe('User Model Test', () => {

  it('create & save user successfully', async () => {
    const userData = { alias: 'JohnDoe', region: 'US', ip: '127.0.0.1', color: "Purpur" };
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
    const userData = { alias: 'JohnDoe', region: 'US', ip: '127.0.0.1', nickname: 'Johnny' };
    const userWithInvalidField = new User(userData);
    const savedUserWithInvalidField = await userWithInvalidField.save();

    // Check that the extra field (nickname) is not saved
    expect(savedUserWithInvalidField._id).toBeDefined();
    expect(savedUserWithInvalidField.nickname).toBeUndefined();
  });

  it('create user without required field should fail', async () => {
    const userData = { alias: 'JohnDoe' }; // missing required fields
    let err;
    try {
      const invalidUser = new User(userData);
      await invalidUser.save();
    } catch (error) {
      err = error;
    }

    // Check that validation errors are thrown
    expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
    expect(err.errors.region).toBeDefined();
    expect(err.errors.ip).toBeDefined();
  });
});
