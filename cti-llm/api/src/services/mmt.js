const fs = require('fs');
const db = require('../config/db');

const DB_NAME = process.env.DB_NAME || 'cti_platform';
const COLL_NAME = process.env.COLL_NAME || 'mmtAlerts';
const LOG_FILE = process.env.LOG_FILE ;

// Function to parse event attributes from an array of key-value pairs
function parseEventAttributes(attrList) {
    if (!Array.isArray(attrList)) return {};
    return Object.fromEntries(attrList);
}

function parseLogEntry(entry) {
    const parsed = {
        log_id: entry?._id?.$oid || '',
        severity: entry['0'],
        category: entry['1'],
        interface: entry['2'],
        timestamp: entry['3'],
        sensor_id: entry['4'],
        status: entry['5'],
        classification: entry['6'],
        description: entry['7'],
        events: [],
        raw: entry,
        parsed_at: new Date().toISOString(),
    };
    if (entry['8'] && typeof entry['8'] === 'object') {
        for (const [key, event] of Object.entries(entry['8'])) {
            parsed.events.push({
                event_key: key,
                timestamp: event.timestamp,
                counter: event.counter,
                attributes: parseEventAttributes(event.attributes)
            });
        }
    }
    return parsed;
}

async function main() {
    let client;
    try {
        // Connect to MongoDB
        client = await db.connect();
        console.log('Connected to MongoDB');
        const coll = db.getDb(DB_NAME).collection(COLL_NAME);

        // Clear existing data in the collection
        // await coll.deleteMany({});

        // Read log file (JSON or JSONL)
        let logs = [];
        const text = fs.readFileSync(LOG_FILE, 'utf-8');
        try {
            // Try to parse as JSON first
            const parsed = JSON.parse(text);
            if (Array.isArray(parsed)) {
                logs = parsed;
            } else if (typeof parsed === 'object') {
                logs = [parsed];
            }
        } catch (err) {
            // If parsing fails, assume it's a JSONL file
            logs = text
                .split('\n')
                .map(line => line.trim())
                .filter(line => line)
                .map(line => {
                    try {
                        return JSON.parse(line);
                    } catch (e) {
                        return null;
                    }
                })
                .filter(Boolean);
        }

        const toInsert = logs.map(parseLogEntry);
        let inserted = 0;
        for (const log of toInsert) {
            if (!log.log_id) continue;
            const filter = { log_id: log.log_id };
            const update = { $set: log };
            const options = { upsert: true };
            const result = await coll.updateOne(filter, update, options);
            if (result.upsertedCount > 0 || result.modifiedCount > 0) {
                inserted++;
            }
        }
        if (inserted > 0) {
            console.log(`Upserted ${inserted} unique log entries into ${COLL_NAME}`);
        } else {
            console.log('No new unique logs to upsert.');
        }
    } catch (err) {
        console.error('Error:', err);
    } finally {
        if (client) {
            await client.close();
            console.log('MongoDB connection closed.');
        }
    }
}

if (require.main === module) {
    main().catch(console.error);
}