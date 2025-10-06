import "dotenv/config";

console.log("🚀 Starting server...");
console.log("📝 Environment variables check:");
console.log("- PORT:", process.env.PORT);
console.log("- MONGODB_URI:", process.env.MONGODB_URI ? "✅ Set" : "❌ Not set");
console.log("- JWT_SECRET:", process.env.JWT_SECRET ? "✅ Set" : "❌ Not set");
console.log("- CLOUDINARY_CLOUD_NAME:", process.env.CLOUDINARY_CLOUD_NAME ? "✅ Set" : "❌ Not set");
console.log("- CLOUDINARY_API_KEY:", process.env.CLOUDINARY_API_KEY ? "✅ Set" : "❌ Not set");
console.log("- CLOUDINARY_API_SECRET:", process.env.CLOUDINARY_API_SECRET ? "✅ Set" : "❌ Not set");

try {
  // Import the main server file
  await import('./index.js');
} catch (error) {
  console.error("❌ Server startup failed:", error.message);
  console.error("📋 Full error:", error);
  process.exit(1);
}