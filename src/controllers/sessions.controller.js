import { generateToken } from '../utils/jwt.js';

export const registerUser = async (req, res) => {
  try {
    const userResponse = {
      id: req.user._id,
      first_name: req.user.first_name,
      last_name: req.user.last_name,
      email: req.user.email,
      role: req.user.role
    };

    res.status(201).json({ status: 'success', payload: userResponse });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const token = generateToken(req.user);
    const isProduction = process.env.NODE_ENV === 'production';

    res.cookie('currentUser', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 3600000, // 1 hora
      secure: isProduction
    });

    res.status(200).json({ status: 'success', message: 'Login correcto' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getCurrentUser = (req, res) => {
  res.status(200).json({ status: 'success', payload: req.user });
};

export const logoutUser = (req, res) => {
  res.clearCookie('currentUser');
  res.status(200).json({ status: 'success', message: 'Sesión cerrada' });
};