#!/usr/bin/env node

/**
 * Count Lines of Code script
 * Usage: node scripts/count-loc.js
 * 
 * Counts TypeScript/JavaScript lines of code excluding node_modules and build files
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function countLOC() {
  try {
    // Count total lines
    const result = execSync(
      'find client/src server/src shared -type f \\( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" \\) 2>/dev/null | xargs wc -l | tail -1',
      { encoding: 'utf-8', stdio: 'pipe' }
    ).trim();

    const totalLines = parseInt(result.split(/\s+/)[0]);

    // Count files
    const fileCount = execSync(
      'find client/src server/src shared -type f \\( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" \\) 2>/dev/null | wc -l',
      { encoding: 'utf-8', stdio: 'pipe' }
    ).trim();

    // Breakdown by folder
    const client = execSync(
      'find client/src -type f \\( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" \\) 2>/dev/null | xargs wc -l 2>/dev/null | tail -1 | awk \'{print $1}\'',
      { encoding: 'utf-8', stdio: 'pipe' }
    ).trim() || '0';

    const server = execSync(
      'find server/src -type f \\( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" \\) 2>/dev/null | xargs wc -l 2>/dev/null | tail -1 | awk \'{print $1}\'',
      { encoding: 'utf-8', stdio: 'pipe' }
    ).trim() || '0';

    const shared = execSync(
      'find shared -type f \\( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" \\) 2>/dev/null | xargs wc -l 2>/dev/null | tail -1 | awk \'{print $1}\'',
      { encoding: 'utf-8', stdio: 'pipe' }
    ).trim() || '0';

    console.log('\n📊 EKSU Campus Marketplace - Code Statistics\n');
    console.log(`Total Lines of Code: ${totalLines.toLocaleString()}`);
    console.log(`Total Files: ${fileCount.trim()}\n`);
    console.log('Breakdown:');
    console.log(`  📁 Client (Frontend):  ${parseInt(client).toLocaleString()} lines`);
    console.log(`  🖥️  Server (Backend):  ${parseInt(server).toLocaleString()} lines`);
    console.log(`  🔄 Shared (Types):     ${parseInt(shared).toLocaleString()} lines\n`);

    return {
      total: totalLines,
      files: parseInt(fileCount),
      client: parseInt(client),
      server: parseInt(server),
      shared: parseInt(shared)
    };
  } catch (error) {
    console.error('Error counting lines:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  countLOC();
}

module.exports = countLOC;
