require('dotenv').config();
const axios = require('axios');
const db = require('../config/db');

const DB_NAME = process.env.DB_NAME || 'cti_platform';
const SRC_COLLECTION = 'dangerousIPs';
const DST_COLLECTION = 'ipEnrichment';

// API Keys
const ABUSEIPDB_API_KEY = process.env.ABUSEIPDB_API_KEY;
const ALIENVAULT_API_KEY = process.env.ALIENVAULT_API_KEY;
const VT_API_KEY = process.env.VT_API_KEY;
const SHODAN_API_KEY = process.env.SHODAN_API_KEY;

async function geoiplookup(ip) {
    try {
        const res = await axios.get(`https://freegeoip.app/json/${ip}`);
        return res.data;
    } catch (e) {
        return { error: e.message };
    }
}

async function abuseipdb(ip) {
    if (!ABUSEIPDB_API_KEY) return { error: 'No AbuseIPDB API key' };
    try {
        const res = await axios.get('https://api.abuseipdb.com/api/v2/check', {
            params: { ipAddress: ip, maxAgeInDays: 90 },
            headers: { Key: ABUSEIPDB_API_KEY, Accept: 'application/json' }
        });
        return res.data.data;
    } catch (e) {
        return { error: e.response?.data || e.message };
    }
}

async function alienvault(ip) {
    if (!ALIENVAULT_API_KEY) return { error: 'No AlienVault OTX API key' };
    try {
        const res = await axios.get(`https://otx.alienvault.com/api/v1/indicators/IPv4/${ip}/general`, {
            headers: { 'X-OTX-API-KEY': ALIENVAULT_API_KEY }
        });
        return res.data;
    } catch (e) {
        return { error: e.response?.data || e.message };
    }
}

async function virustotal(ip) {
    if (!VT_API_KEY) return { error: 'No VirusTotal API key' };
    try {
        const res = await axios.get(`https://www.virustotal.com/api/v3/ip_addresses/${ip}`, {
            headers: { 'x-apikey': VT_API_KEY }
        });
        return res.data.data;
    } catch (e) {
        return { error: e.response?.data || e.message };
    }
}

async function shodan(ip) {
    if (!SHODAN_API_KEY) return { error: 'No Shodan API key' };
    try {
        const res = await axios.get(`https://api.shodan.io/shodan/host/${ip}?key=${SHODAN_API_KEY}`);
        return res.data;
    } catch (e) {
        return { error: e.response?.data || e.message };
    }
}

async function enrichIp(ip) {
    console.log(`Enriching IP: ${ip}`);
    const [geo, abuse, alien, vt, shd] = await Promise.all([
        geoiplookup(ip),
        abuseipdb(ip),
        alienvault(ip),
        virustotal(ip),
        shodan(ip)
    ]);
    return {
        ip,
        geoip: geo,
        abuseipdb: abuse,
        alienvault: alien,
        virustotal: vt,
        shodan: shd,
        enriched_at: new Date()
    };
}

async function main() {
    let client;
    try {
        client = await db.connect();
        const database = db.getDb(DB_NAME);

        //
        const ips = await database.collection(SRC_COLLECTION).find({}).toArray();

        for (const doc of ips) {
            const ip = doc.ip || doc.address || doc.value;
            if (!ip) continue;

            const existing = await database.collection(DST_COLLECTION).findOne({ ip });
            if (existing && new Date() - new Date(existing.enriched_at) < 7 * 24 * 3600 * 1000) {
                continue;
            }

            // Enrich
            const result = await enrichIp(ip);
            await database.collection(DST_COLLECTION).updateOne(
                { ip },
                { $set: result },
                { upsert: true }
            );
        }

        console.log('Done enrich all IPs.');
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await db.close();
    }
}

main().catch(console.error);