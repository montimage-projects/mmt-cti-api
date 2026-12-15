const mongoose = require('mongoose');
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://db:27017/cti_platform';

async function connect() {
    await mongoose.connect(MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });
    return mongoose;
}

module.exports = { connect };