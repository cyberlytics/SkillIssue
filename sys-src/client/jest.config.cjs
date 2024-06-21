module.exports = {
  transform: {
    '^.+\\.jsx?$': 'babel-jest',
  },
  moduleFileExtensions: ['js', 'jsx'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '\\.css$': '<rootDir>/jest.mock.cjs',
  },
};
