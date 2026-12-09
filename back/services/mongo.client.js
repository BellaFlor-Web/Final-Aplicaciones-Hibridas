import { MongoClient } from "mongodb";

const dbUrl = process.env.DATABASE_URL;
const client = new MongoClient(dbUrl);

export const db = client.db(process.env.DATABASE_NAME ?? "AH20232CP1");
