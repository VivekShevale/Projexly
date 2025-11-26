import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { Pool } from "@neondatabase/serverless";
import ws from "ws";

// Optional: configure WebSocket for Neon if needed (for edge environments)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  webSocketConstructor: ws, // only if you need WebSocket support
});

// Initialize PrismaNeon with a Pool instance
const adapter = new PrismaNeon(pool);

// Use a global PrismaClient instance in development to prevent multiple connections
const prisma = global.prisma || new PrismaClient({ adapter });
if (process.env.NODE_ENV === "development") global.prisma = prisma;

export default prisma;