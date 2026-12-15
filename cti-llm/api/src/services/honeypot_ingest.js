require('dotenv').config();
const fs = require('fs');
const readline = require('readline');
const sqlite3 = require('sqlite3').verbose();
const db = require('../config/db');

const DB_NAME = process.env.DB_NAME || 'cti_platform';
const HONEYPOT_COLLECTION = 'honeypotEvents';

// SQLite Dionaea configuration
const DIONAEA_DB_PATH = process.env.DIONAEA_DB_PATH || './dionaea.sqlite';
// Heralding log file
const HERALDING_LOG_PATH = process.env.HERALDING_LOG_PATH || './heralding.log';

// Normalize event
function normalizeDionaeaEvent(row) {
    return {
        source: 'dionaea',
        timestamp: row.connection_timestamp || row.timestamp || null,
        src_ip: row.remote_host,
        src_port: row.remote_port,
        dst_ip: row.local_host,
        dst_port: row.local_port,
        protocol: row.protocol,
        connection_type: row.connection_type,
        malware_hash: row.sha256_hash,
        url: row.url,
        event_type: 'connection',
        raw: row
    };
}

function normalizeHeraldingEvent(obj) {
    return {
        source: 'heralding',
        timestamp: obj.timestamp || obj.time || null,
        src_ip: obj.src_ip || obj.remote_host || null,
        src_port: obj.src_port || null,
        dst_ip: obj.dst_ip || null,
        dst_port: obj.dst_port || null,
        protocol: obj.protocol || obj.service || null,
        username: obj.username || null,
        password: obj.password || null,
        event_type: obj.event_type || 'login_attempt',
        raw: obj
    };
}

async function ingestDionaea(mdb) {
    return new Promise((resolve, reject) => {
        const sqlite = new sqlite3.Database(DIONAEA_DB_PATH, sqlite3.OPEN_READONLY, (err) => {
            if (err) return reject(err);
        });

        sqlite.all(
            `SELECT connections.timestamp AS connection_timestamp,
                    connections.remote_host, connections.remote_port,
                    connections.local_host, connections.local_port,
                    connections.protocol, connections.connection_type,
                    download.sha256_hash, download.url
             FROM connections
             LEFT JOIN download ON connections.connection = download.connection
             ORDER BY connections.timestamp DESC
             LIMIT 1000`,
            async (err, rows) => {
                if (err) return reject(err);
                if (rows.length === 0) {
                    sqlite.close();
                    return resolve();
                }
                const docs = rows.map(normalizeDionaeaEvent);
                await mdb.collection(HONEYPOT_COLLECTION).insertMany(docs, { ordered: false });
                sqlite.close();
                resolve();
            }
        );
    });
}

async function ingestHeralding(mdb) {
    if (!fs.existsSync(HERALDING_LOG_PATH)) return;

    const rl = readline.createInterface({
        input: fs.createReadStream(HERALDING_LOG_PATH),
        crlfDelay: Infinity,
    });

    const batch = [];
    for await (const line of rl) {
        try {
            const obj = JSON.parse(line.trim());
            batch.push(normalizeHeraldingEvent(obj));
            if (batch.length >= 500) {
                await mdb.collection(HONEYPOT_COLLECTION).insertMany(batch, { ordered: false });
                batch.length = 0;
            }
        } catch (e) {
        }
    }
    if (batch.length > 0) {
        await mdb.collection(HONEYPOT_COLLECTION).insertMany(batch, { ordered: false });
    }
}

async function main() {
    let client;
    try {
        client = await db.connect();
        const mdb = db.getDb(DB_NAME);

        // Ingest Dionaea
        try {
            await ingestDionaea(mdb);
            console.log('Dionaea logs ingested.');
        } catch (err) {
            console.error('Dionaea ingest error:', err.message);
        }

        // Ingest Heralding
        try {
            await ingestHeralding(mdb);
            console.log('Heralding logs ingested.');
        } catch (err) {
            console.error('Heralding ingest error:', err.message);
        }
    } catch (err) {
        console.error('MongoDB connection error:', err.message);
    } finally {
        await db.close();
    }
}

main().catch(console.error);