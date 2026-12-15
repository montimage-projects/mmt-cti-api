const { MongoClient } = require('mongodb');
const MONGO_URI = process.env.MONGODB_URI ;

let client;

async function connect() {
    if (!client || !client.topology || !client.topology.isConnected()) {
        client = new MongoClient(MONGO_URI);
        await client.connect();
    }
    return client;
}

function getDb(dbName) {
    if (!client) throw new Error('MongoDB not connected');
    return client.db(dbName);
}

async function close() {
    if (client) await client.close();
}

module.exports = { connect, getDb, close };