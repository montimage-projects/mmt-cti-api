const cron = require('node-cron');
const { exec } = require('child_process');

// Ví dụ: chạy enrichment mỗi 6 tiếng
cron.schedule('0 */6 * * *', () => {
  console.log('Running IP enrichment...');
  exec('node src/services/ip_enrich.js', (err, stdout, stderr) => {
    if (err) console.error('Enrich error:', err);
    else console.log(stdout);
  });
});