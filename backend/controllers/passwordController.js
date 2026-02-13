const Password = require('../models/Password');
const crypto = require('crypto');

// Encryption settings
const algorithm = 'aes-256-cbc';
// Use a fixed key from environment (must be 32 bytes for aes-256)
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6';
const key = Buffer.from(ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32), 'utf8'); 

// Encrypt password
const encryptPassword = (password) => {
  const iv = crypto.randomBytes(16); // Generate new IV for each encryption
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(password, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return `${iv.toString('hex')}:${encrypted}`; // Store IV with encrypted password
};

// Decrypt password
const decryptPassword = (encryptedData) => {
  try {
    const [ivHex, encrypted] = encryptedData.split(':');
    if (!ivHex || !encrypted) {
      return '[Unable to decrypt]';
    }
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    console.error('Decryption error:', error.message);
    return '[Unable to decrypt - old key]';
  }
};

exports.addPassword = async (req, res) => {
  const { website, username, password } = req.body;

  if (!website || !username || !password) {
    return res.status(400).json({ message: 'Website, username, and password are required' });
  }

  try {
    const encryptedPassword = encryptPassword(password);
    const newPass = new Password({
      website,
      username,
      password: encryptedPassword,
      user: req.user.id,
    });
    await newPass.save();
    res.status(201).json({ ...newPass._doc, password }); // Return original password for UI
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to save password' });
  }
};

exports.getPasswords = async (req, res) => {
  try {
    const passwords = await Password.find({ user: req.user.id });
    // Decrypt passwords before sending
    const decryptedPasswords = passwords.map((item) => ({
      ...item._doc,
      password: decryptPassword(item.password),
    }));
    res.json(decryptedPasswords);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch passwords' });
  }
};