const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const client = new OAuth2Client(process.env.GOOGLE_WEB_CLIENT_ID);

exports.googleLogin = async (req, res) => {
  try {
    const { idToken } = req.body;
    
    if (!idToken) {
      return res.status(400).json({ success: false, message: 'ID token is required' });
    }

    // Verify Google Token
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_WEB_CLIENT_ID,
    });
    
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture: profilePhoto } = payload;

    // Find or create user
    let user = await User.findOne({ googleId });
    if (!user) {
      user = await User.create({ googleId, email, name, profilePhoto });
    } else {
      user.lastLogin = Date.now();
      await user.save();
    }

    // Generate backend JWT session
    const jwtSecret = process.env.JWT_SECRET || 'fallback_secret_key_change_in_prod';
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      jwtSecret,
      { expiresIn: '30d' }
    );

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        photo: user.profilePhoto,
        role: user.role
      }
    });

  } catch (error) {
    console.error('[AUTH ERROR]', error);
    res.status(401).json({ success: false, message: 'Authentication failed', error: error.message });
  }
};

exports.adminLogin = async (req, res) => {
  try {
    const { adminId } = req.body;
    
    // Check if the provided ID matches the requested bypass code
    if (adminId === 'tptata@123') {
      // Find or create an Admin user in MongoDB
      let user = await User.findOne({ email: 'admin@smartagro.com' });
      if (!user) {
        user = await User.create({ 
          googleId: 'admin_bypass', 
          email: 'admin@smartagro.com', 
          name: 'Admin TP', 
          role: 'admin' 
        });
      } else {
        user.lastLogin = Date.now();
        await user.save();
      }

      // Generate real JWT so the rest of the app works seamlessly
      const jwtSecret = process.env.JWT_SECRET || 'fallback_secret_key_change_in_prod';
      const token = jwt.sign(
        { userId: user._id, role: user.role },
        jwtSecret,
        { expiresIn: '30d' }
      );

      res.status(200).json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid Admin ID' });
    }
  } catch (error) {
    console.error('[ADMIN LOGIN ERROR]', error);
    res.status(500).json({ success: false, message: 'Server error during admin login' });
  }
};
