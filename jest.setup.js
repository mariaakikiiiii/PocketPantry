// Jest runs in Node, where the phone's native storage does not exist.
// The library ships an in-memory mock for exactly this case.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
