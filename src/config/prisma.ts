import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import path from 'path';

const dbUrl = process.env.DATABASE_URL || 'file:./database.sqlite';
const dbPath = dbUrl.startsWith('file:') ? dbUrl.replace('file:', '') : dbUrl;
const absolutePath = path.resolve(process.cwd(), dbPath);

const adapter = new PrismaBetterSqlite3({ url: absolutePath });
const prisma = new PrismaClient({ adapter });

export default prisma;
