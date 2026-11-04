module.exports = {
  root: true,
  extends: '@react-native',
  overrides: [
    {
      files: ['App.tsx', 'index.js', 'src/**/*.{ts,tsx}'],
      rules: {
        // Passwords must only come from the OS CSPRNG (src/password/secureRandom.ts).
        'no-restricted-properties': [
          'error',
          {
            object: 'Math',
            property: 'random',
            message: 'Use secureRandomBytes / randomIndex from src/password.',
          },
        ],
        // console output reaches device logs in release builds.
        'no-console': 'error',
      },
    },
  ],
};
