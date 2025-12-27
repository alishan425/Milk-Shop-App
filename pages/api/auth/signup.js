// pages/api/auth/signup.js - DISABLED
export default async function handler(req, res) {
  return res.status(403).json({ 
    success: false,
    message: 'Signup is currently disabled. Please contact administrator.' 
  });
}