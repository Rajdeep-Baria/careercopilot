const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const Subscription = require('./models/Subscription');
const Usage = require('./models/Usage');
const authService = require('./services/authService');

async function runTests() {
  console.log('=====================================================');
  console.log('CAREERCOPILOT - GOOGLE OAUTH E2E VERIFICATION SUITE');
  console.log('=====================================================\n');

  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careercopilot';
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB at', mongoUri);

  // Clean up any test users from previous runs
  const testEmails = [
    'brandnew.google.user@gmail.com',
    'existing.hybrid.user@gmail.com',
    'unverified.google.user@gmail.com'
  ];
  await User.deleteMany({ email: { $in: testEmails } });
  console.log('Cleaned up previous test users.\n');

  // Configure mock OAuth2Client to simulate Google Identity verification
  const mockOAuth2Client = {
    verifyIdToken: async ({ idToken, audience }) => {
      if (idToken === 'INVALID_TOKEN_FOR_SECURITY_TEST') {
        throw new Error('Wrong number of segments in token: invalid token signature');
      }

      if (idToken === 'TOKEN_UNVERIFIED_EMAIL') {
        return {
          getPayload: () => ({
            sub: 'google_sub_unverified_999',
            email: 'unverified.google.user@gmail.com',
            email_verified: false,
            name: 'Unverified Email User',
            picture: 'https://lh3.googleusercontent.com/a/unverified'
          })
        };
      }

      if (idToken === 'TOKEN_BRAND_NEW_USER') {
        return {
          getPayload: () => ({
            sub: 'google_sub_new_10101',
            email: 'brandnew.google.user@gmail.com',
            email_verified: true,
            name: 'Brand New User',
            picture: 'https://lh3.googleusercontent.com/a/brandnew'
          })
        };
      }

      if (idToken === 'TOKEN_EXISTING_HYBRID_USER') {
        return {
          getPayload: () => ({
            sub: 'google_sub_existing_20202',
            email: 'existing.hybrid.user@gmail.com',
            email_verified: true,
            name: 'Existing Hybrid User',
            picture: 'https://lh3.googleusercontent.com/a/hybrid'
          })
        };
      }

      throw new Error('Unrecognized test token');
    }
  };

  authService.setGoogleClient(mockOAuth2Client);

  let allPassed = true;

  // -------------------------------------------------------------
  // SECURITY CHECK 1: Reject unverified token from frontend
  // -------------------------------------------------------------
  console.log('--- SECURITY CHECK: Reject Unverified Token ---');
  try {
    await authService.googleLogin({ idToken: 'INVALID_TOKEN_FOR_SECURITY_TEST' });
    console.error('FAIL: Expected error for invalid token, but it succeeded.');
    allPassed = false;
  } catch (err) {
    console.log('PASS: Correctly rejected invalid/unverified token:', err.message);
  }

  // -------------------------------------------------------------
  // SECURITY CHECK 2: Reject if payload.email_verified is false
  // -------------------------------------------------------------
  console.log('\n--- SECURITY CHECK: Reject if email_verified is false ---');
  try {
    await authService.googleLogin({ idToken: 'TOKEN_UNVERIFIED_EMAIL' });
    console.error('FAIL: Expected error for unverified email, but it succeeded.');
    allPassed = false;
  } catch (err) {
    console.log('PASS: Correctly rejected unverified email payload:', err.message);
  }

  // -------------------------------------------------------------
  // TEST 1: Register brand-new account via Google login
  // -------------------------------------------------------------
  console.log('\n--- TEST 1: Register brand-new account via Google login ---');
  const result1 = await authService.googleLogin({ idToken: 'TOKEN_BRAND_NEW_USER' });

  const dbUser1 = await User.findOne({ email: 'brandnew.google.user@gmail.com' }).select('+passwordHash');
  
  const test1Conditions = [
    { name: 'isNewUser is true (routes to Onboarding)', pass: result1.isNewUser === true },
    { name: 'JWT session token issued', pass: typeof result1.token === 'string' && result1.token.length > 20 },
    { name: 'passwordHash is null in database', pass: dbUser1.passwordHash === null },
    { name: 'authProvider is google', pass: dbUser1.authProvider === 'google' },
    { name: 'googleId is saved', pass: dbUser1.googleId === 'google_sub_new_10101' },
    { name: 'emailVerified is true', pass: dbUser1.emailVerified === true },
    { name: 'hasPassword in user object is false (Settings -> "Set a password")', pass: result1.user.hasPassword === false },
    { name: 'hasGoogleLinked in user object is true', pass: result1.user.hasGoogleLinked === true },
    { name: 'Subscription record created', pass: !!(await Subscription.findOne({ userId: dbUser1._id })) },
    { name: 'Usage record created', pass: !!(await Usage.findOne({ userId: dbUser1._id })) }
  ];

  let test1Success = true;
  for (const cond of test1Conditions) {
    if (cond.pass) {
      console.log(`  [PASS] ${cond.name}`);
    } else {
      console.error(`  [FAIL] ${cond.name}`);
      test1Success = false;
      allPassed = false;
    }
  }

  // Test Settings "Set a password" for this Google-only user
  console.log('\n  -> Validating "Set a password" for Google-only user:');
  const setPasswordResult = await authService.changePassword(dbUser1._id, '', 'BrandNewSecurePass2026!');
  const updatedUser1 = await authService.getUserById(dbUser1._id);
  const passwordSetPass = updatedUser1.hasPassword === true;
  console.log(`  [${passwordSetPass ? 'PASS' : 'FAIL'}] Password set without currentPassword: ${setPasswordResult.message}`);
  console.log(`  [${passwordSetPass ? 'PASS' : 'FAIL'}] Updated user hasPassword is now: ${updatedUser1.hasPassword}`);
  if (!passwordSetPass) allPassed = false;

  // -------------------------------------------------------------
  // TEST 2: Register account with email/password, then Google login with same email
  // -------------------------------------------------------------
  console.log('\n--- TEST 2: Register with email/password then "Continue with Google" with same email ---');
  
  // 1. Register with email/password
  const emailPasswordSignup = await authService.registerUser({
    name: 'Existing Hybrid User',
    email: 'existing.hybrid.user@gmail.com',
    password: 'OriginalPassword123!',
    careerLevel: 'mid',
    targetRole: 'Senior Fullstack Engineer'
  });
  const originalUserId = emailPasswordSignup.user.id.toString();
  console.log(`  Created email/password account (User ID: ${originalUserId})`);

  // 2. Click "Continue with Google" using that same email
  const googleLinkResult = await authService.googleLogin({ idToken: 'TOKEN_EXISTING_HYBRID_USER' });
  const linkedUserId = googleLinkResult.user.id.toString();

  // 3. Count total users with this email in database
  const countWithEmail = await User.countDocuments({ email: 'existing.hybrid.user@gmail.com' });
  const dbUser2 = await User.findOne({ email: 'existing.hybrid.user@gmail.com' }).select('+passwordHash');

  const test2Conditions = [
    { name: 'Logs into the SAME existing account (ID matches)', pass: linkedUserId === originalUserId },
    { name: 'Does NOT create a duplicate user (Count in DB is exactly 1)', pass: countWithEmail === 1 },
    { name: 'isNewUser is false (returning user)', pass: googleLinkResult.isNewUser === false },
    { name: 'Original passwordHash is preserved', pass: typeof dbUser2.passwordHash === 'string' && dbUser2.passwordHash.length > 20 },
    { name: 'hasPassword in user object remains true (Settings -> "Change Password")', pass: googleLinkResult.user.hasPassword === true },
    { name: 'Google identity linked to account (googleId stored)', pass: dbUser2.googleId === 'google_sub_existing_20202' },
    { name: 'hasGoogleLinked is true', pass: googleLinkResult.user.hasGoogleLinked === true }
  ];

  let test2Success = true;
  for (const cond of test2Conditions) {
    if (cond.pass) {
      console.log(`  [PASS] ${cond.name}`);
    } else {
      console.error(`  [FAIL] ${cond.name}`);
      test2Success = false;
      allPassed = false;
    }
  }

  // -------------------------------------------------------------
  // TEST 3: Returning Google user goes straight to Dashboard
  // -------------------------------------------------------------
  console.log('\n--- TEST 3: Returning Google user goes straight to Dashboard ---');
  
  // User 1 logs in again via Google
  const result3 = await authService.googleLogin({ idToken: 'TOKEN_BRAND_NEW_USER' });

  const test3Conditions = [
    { name: 'isNewUser is false (returning user routes to /dashboard, not /onboarding)', pass: result3.isNewUser === false },
    { name: 'Returns same user ID as Test 1', pass: result3.user.id.toString() === dbUser1._id.toString() },
    { name: 'Returns valid JWT token for authenticated session', pass: typeof result3.token === 'string' && result3.token.length > 20 },
    { name: 'No duplicate user created for returning user', pass: (await User.countDocuments({ email: 'brandnew.google.user@gmail.com' })) === 1 }
  ];

  let test3Success = true;
  for (const cond of test3Conditions) {
    if (cond.pass) {
      console.log(`  [PASS] ${cond.name}`);
    } else {
      console.error(`  [FAIL] ${cond.name}`);
      test3Success = false;
      allPassed = false;
    }
  }

  console.log('\n=====================================================');
  if (allPassed && test1Success && test2Success && test3Success) {
    console.log('OVERALL RESULT: ALL 3 TESTS PASSED SUCCESSFULLY! (100%)');
  } else {
    console.error('OVERALL RESULT: SOME TESTS FAILED');
  }
  console.log('=====================================================');

  await mongoose.disconnect();
  process.exit(allPassed ? 0 : 1);
}

runTests().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});
