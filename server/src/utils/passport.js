import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as FacebookStrategy } from "passport-facebook";
import { User } from "../models/User.js";
import { generateToken } from "./auth.js";

// Configure Google OAuth Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL || "/api/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        console.log('Google OAuth Strategy called with profile:', profile.id, profile.emails[0].value);
        
        // Check if user already exists with this Google ID
        let user = await User.findOne({ googleId: profile.id });

        if (user) {
          console.log('Existing Google user found:', user._id);
          // User exists with Google ID, return user
          return done(null, user);
        }

        // Check if user exists with this email (link accounts)
        const existingUser = await User.findOne({ 
          email: profile.emails[0].value 
        });

        if (existingUser) {
          console.log('Linking Google account to existing user:', existingUser._id);
          // Link Google account to existing user
          existingUser.googleId = profile.id;
          existingUser.authProvider = 'google';
          existingUser.avatar = profile.photos[0]?.value || existingUser.avatar;
          existingUser.isEmailVerified = true;
          await existingUser.save();
          return done(null, existingUser);
        }

        // Create new user with Google profile
        console.log('Creating new Google user for:', profile.emails[0].value);
        const newUser = await User.create({
          googleId: profile.id,
          firstName: profile.name.givenName,
          lastName: profile.name.familyName,
          email: profile.emails[0].value,
          authProvider: 'google',
          isActive: true,
          avatar: profile.photos[0]?.value || null,
          isEmailVerified: true
        });

        console.log('New Google user created:', newUser._id);
        return done(null, newUser);
      } catch (error) {
        console.error('Google OAuth Strategy Error:', error);
        return done(error, null);
      }
    }
  )
);

// Configure Facebook OAuth Strategy (only if credentials provided)
if (process.env.FACEBOOK_CLIENT_ID && 
    process.env.FACEBOOK_CLIENT_SECRET && 
    process.env.FACEBOOK_CLIENT_ID !== 'your_facebook_client_id_here') {
  passport.use(
    new FacebookStrategy(
      {
        clientID: process.env.FACEBOOK_CLIENT_ID,
        clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
        callbackURL: process.env.FACEBOOK_CALLBACK_URL || "/api/auth/facebook/callback",
        profileFields: ['id', 'emails', 'name', 'picture.type(large)']
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          console.log('Facebook OAuth Strategy called with profile:', profile.id, profile.emails?.[0]?.value);
          
          // Check if user already exists with this Facebook ID
          let user = await User.findOne({ facebookId: profile.id });

          if (user) {
            console.log('Existing Facebook user found:', user._id);
            // User exists with Facebook ID, return user
            return done(null, user);
          }

          // Check if user exists with this email (link accounts)
          const email = profile.emails?.[0]?.value;
          if (email) {
            const existingUser = await User.findOne({ email });
            
            if (existingUser) {
              console.log('Linking Facebook account to existing user:', existingUser._id);
              // Link Facebook account to existing user
              existingUser.facebookId = profile.id;
              existingUser.authProvider = 'facebook';
              existingUser.avatar = profile.photos?.[0]?.value || existingUser.avatar;
              existingUser.isEmailVerified = true;
              await existingUser.save();
              return done(null, existingUser);
            }
          }

          // Create new user with Facebook profile
          console.log('Creating new Facebook user for:', email || 'No email provided');
          const newUser = await User.create({
            facebookId: profile.id,
            firstName: profile.name.givenName || 'Facebook',
            lastName: profile.name.familyName || 'User',
            email: email || `facebook_${profile.id}@temp.com`, // Fallback email
            authProvider: 'facebook',
            isActive: true,
            avatar: profile.photos?.[0]?.value || null,
            isEmailVerified: !!email
          });

          console.log('New Facebook user created:', newUser._id);
          return done(null, newUser);
        } catch (error) {
          console.error('Facebook OAuth Strategy Error:', error);
          return done(error, null);
        }
      }
    )
  );
} else {
  console.log('Facebook OAuth not configured - skipping Facebook strategy');
}

// Serialize user for session
passport.serializeUser((user, done) => {
  done(null, user._id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

export default passport;