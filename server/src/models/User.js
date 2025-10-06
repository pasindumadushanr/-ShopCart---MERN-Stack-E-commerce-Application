import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      minLength: [2, "First name must be at least 2 characters"],
      maxLength: [25, "First name cannot exceed 25 characters"]
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"], 
      trim: true,
      minLength: [2, "Last name must be at least 2 characters"],
      maxLength: [25, "Last name cannot exceed 25 characters"]
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Please provide a valid email"]
    },
    password: {
      type: String,
      minLength: [6, "Password must be at least 6 characters"],
      // Not required because users might sign in with social auth only
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user"
    },
    // Social Authentication Fields
    googleId: {
      type: String,
      unique: true,
      sparse: true // Allows multiple null values
    },
    facebookId: {
      type: String,
      unique: true,
      sparse: true
    },
    authProvider: {
      type: String,
      enum: ['local', 'google', 'facebook'],
      default: 'local'
    },
    // Passkey/WebAuthn fields
    webAuthnCredentials: [{
      credentialId: Buffer,
      publicKey: Buffer,
      counter: Number,
      transports: [String]
    }],
    // Profile Information
    avatar: {
      type: String, // URL from Cloudinary
      default: ""
    },
    phone: {
      type: String,
      trim: true,
      match: [/^[\+]?[1-9][\d]{0,15}$/, "Please provide a valid phone number"]
    },
    // Account Status
    isActive: {
      type: Boolean,
      default: true
    },
    isEmailVerified: {
      type: Boolean,
      default: false
    },
    // Address Information (for future order management)
    addresses: [{
      type: {
        type: String,
        enum: ["home", "work", "other"],
        default: "home"
      },
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
      isDefault: {
        type: Boolean,
        default: false
      }
    }],
    // Login tracking
    lastLogin: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
    toJSON: {
      transform: function(doc, ret) {
        delete ret.password;
        delete ret.webAuthnCredentials;
        return ret;
      }
    }
  }
);

// Note: email, googleId, and facebookId indexes are automatically created by unique: true constraint

// Pre-save middleware to hash password
userSchema.pre("save", async function(next) {
  if (!this.isModified("password")) return next();
  
  // Only hash if password exists (not required for social auth users)
  if (this.password) {
    const bcrypt = await import("bcryptjs");
    this.password = await bcrypt.default.hash(this.password, 12);
  }
  
  next();
});

// Instance methods
userSchema.methods.isAdmin = function() {
  return this.role === "admin";
};

userSchema.methods.getFullName = function() {
  return `${this.firstName} ${this.lastName}`;
};

userSchema.methods.getDefaultAddress = function() {
  return this.addresses.find(addr => addr.isDefault) || null;
};

export const User = mongoose.model("User", userSchema);