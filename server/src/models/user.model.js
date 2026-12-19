import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 10

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters long'],
      // Never return the hash by default; opt in with .select('+password') when needed.
      select: false,
    },
  },
  { timestamps: true },
)

/**
 * Hash the password before saving, but only when it is new or changed.
 * This prevents the hash from being hashed again on unrelated updates.
 */
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) {
    return
  }

  this.password = await bcrypt.hash(this.password, SALT_ROUNDS)
})

/**
 * Compare a plain-text password against the stored hash.
 * Requires the document to be loaded with .select('+password').
 */
userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

const User = mongoose.model('User', userSchema)

export default User
