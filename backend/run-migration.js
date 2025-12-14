#!/usr/bin/env node

/**
 * Simple script to run the project migration
 * Run this with: node run-migration.js
 */

const { exec } = require('child_process');
const path = require('path');

console.log('🚀 Starting project migration...');

// Run the TypeScript migration script
exec('npx ts-node src/migrations/migrate-projects.ts', (error, stdout, stderr) => {
    if (error) {
        console.error('❌ Migration failed:', error);
        return;
    }

    if (stderr) {
        console.error('⚠️  Migration warnings:', stderr);
    }

    console.log('📋 Migration output:');
    console.log(stdout);
    console.log('✅ Migration completed!');
});
