import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const reg = async (req, res, next) => {
  try {
    const { name: n, email: e, password: p } = req.body;

    const uExist = await User.findOne({ email: e });

    if (uExist) {
      return res
        .status(400)
        .json({ success: false, message: 'User already exists' });
    }

    const u = await User.create({
      name: n,
      email: e,
      password: p,
    });

    if (u) {
      res.status(201).json({
        success: true,
        user: {
          _id: u._id,
          name: u.name,
          email: u.email,
        },
        token: generateToken(u._id),
      });
    } else {
      res
        .status(400)
        .json({ success: false, message: 'Invalid user data' });
    }
  } catch (err) {
    next(err);
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email: e, password: p } = req.body;

    // Check for user email
    const u = await User.findOne({ email: e }).select('+password');

    if (!u) {
      return res
        .status(401)
        .json({ success: false, message: 'Invalid credentials' });
    }

    // Check if password matches
    const ok = await u.matchPassword(p);

    if (!ok) {
      return res
        .status(401)
        .json({ success: false, message: 'Invalid credentials' });
    }

    res.status(200).json({
      success: true,
      user: {
        _id: u._id,
        name: u.name,
        email: u.email,
      },
      token: generateToken(u._id),
    });
  } catch (err) {
    next(err);
  }
};