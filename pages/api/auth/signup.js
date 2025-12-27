import { auth, db } from '../../../lib/firebase';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();
const MAX_ADMINS = 2;  // Changed from 3 to match your requirement
const MAX_USERS = 3;
const MIN_PASSWORD_LENGTH = 5;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { username, password, name, role = 'USER' } = req.body; // Default to 'USER' in uppercase

    // Basic validation
    if (!username || !password || !name || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({ 
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long` 
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { username }
    });
    
    if (existingUser) {
      return res.status(409).json({ message: 'Username already taken' });
    }

    // Check user limits
    if (role === 'ADMIN') {  // Changed to uppercase
      const adminCount = await prisma.user.count({
        where: { role: 'ADMIN' }
      });
      if (adminCount >= MAX_ADMINS) {
        return res.status(403).json({ 
          message: `Maximum of ${MAX_ADMINS} admin accounts allowed` 
        });
      }
    } else {
      const userCount = await prisma.user.count({
        where: { role: 'USER' }
      });
      if (userCount >= MAX_USERS) {
        return res.status(403).json({ 
          message: `Maximum of ${MAX_USERS} user accounts allowed` 
        });
      }
    }

    const hashedPassword = await hash(password, 12);

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        name,
        role,
        createdAt: new Date()  // Keeping createdAt field
      }
    });

    return res.status(201).json({
      message: 'User created successfully',
      userId: user.id,  // Changed from result.insertedId to user.id
      role: user.role
    });

  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  } finally {
    await prisma.$disconnect();
  }
}