// databaseService.js
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite';
import localforage from 'localforage';


import { USERS_TABLE_SQL } from '@/services/database/migrations.table.js';


class DatabaseService {
    constructor() {
        this.platform = Capacitor.getPlatform();
        this.db = null;
        this.isInitialized = false;
        this.databaseName = 'hisabpos';
        this.webStore = null;
        this.sqlite = null;
    }

    async init() {
        if (this.isInitialized) {
            console.log('Database already initialized');
            return true;
        }


        try {
            this.isInitialized = false;
            this.db = null;

            if (this.platform === 'web') {
                await this.initializeWeb();
            } else {
                await this.initializeNative();
            }

            this.isInitialized = true;
            return true;

        } catch (error) {
            console.error('❌ Database initialization failed:', error);
            this.db = null;
            this.isInitialized = false;
            throw error;
        }
    }

    async initializeWeb() {

        // Initialize localforage for web
        this.webStore = localforage.createInstance({
            name: 'hisabpos_db',
            storeName: 'hisabpos_data',
            driver: [localforage.INDEXEDDB, localforage.LOCALSTORAGE]
        });
    }


    async initializeNative() {

        this.sqlite = new SQLiteConnection(CapacitorSQLite);
        let dbName = this.databaseName;
        if (!dbName.endsWith('.db')) dbName += '.db';

        try {
            try {
                this.db = await this.sqlite.retrieveConnection(dbName, false);
                console.log('✅ Existing connection retrieved');
            } catch (retrieveError) {
                console.log('No existing connection, creating new one...');

                // Connection doesn't exist, create new
                this.db = await this.sqlite.createConnection(
                    dbName,
                    false, // encrypted
                    'no-encryption',
                    1, // version
                    false // readonly
                );
            }

            // ✅ Open database
            await this.db.open();
            await this.db.execute("PRAGMA foreign_keys = ON;");

            // ✅ Create tables if needed
            await this.createTablesNative();

        } catch (err) {
            console.error('❌ Native DB ERROR', err);

            // ✅ Error handling improvement
            if (err.message.includes('already exists') || err.message.includes('CreateConnection')) {
                console.log('Connection conflict detected, trying to recover...');

                try {
                    // Close any existing connection first
                    await this.sqlite.closeConnection(dbName, false);

                    // Wait a bit
                    await new Promise(resolve => setTimeout(resolve, 100));

                    // Create fresh connection
                    this.db = await this.sqlite.createConnection(
                        dbName,
                        false,
                        'no-encryption',
                        1,
                        false
                    );
                    await this.db.open();
                    await this.createTablesNative();
                    console.log('✅ Recovered from connection conflict');
                } catch (recoveryError) {
                    console.error('❌ Recovery failed:', recoveryError);
                    throw recoveryError;
                }
            } else {
                throw err;
            }
        }
    }

    async createTablesNative() {
        if (!this.db) return;

        const tables = [
            { name: 'users', sql: USERS_TABLE_SQL },
        ];


        for (const table of tables) {
            try {
                const checkResult = await this.db.execute(
                    "SELECT name FROM sqlite_master WHERE type='table' AND name=?",
                    [table.name]
                );

                if (!checkResult.values || checkResult.values.length === 0) {
                    await this.db.execute(table.sql);
                    console.log(`✅ Native table created: ${table.name}`);
                } else {
                    console.log(`✅ Native table already exists: ${table.name}`);
                }
            } catch (error) {
                console.error(`Error with table ${table.name}:`, error);
            }
        }
    }

    // Get the appropriate DB instance
    getDB() {
        if (this.platform === 'web') {
            return this.webStore;
        } else {
            if (!this.db) {
                throw new Error('❌ Database not initialized. Call init() first.');
            }
            return this.db;
        }
    }

    getPlatform() {
        return this.platform;
    }

    // Web specific methods
    async webGetAll(tableName) {
        if (this.platform !== 'web') return [];
        return await this.webStore.getItem(tableName) || [];
    }

    async webSave(tableName, data) {
        if (this.platform !== 'web') return false;
        await this.webStore.setItem(tableName, data);
        return true;
    }

    async clear() {
        if (this.platform === 'web') {
            const tables = ['users', 'shop_categories', 'shops', 'products', 'sales'];
            for (const table of tables) {
                await this.webStore.setItem(table, []);
            }
        } else {
            if (this.db && this.db.close) {
                await this.db.close();
            }
            if (this.sqlite && this.databaseName) {
                try {
                    const dbName = this.databaseName.endsWith('.db')
                        ? this.databaseName
                        : this.databaseName + '.db';
                    await this.sqlite.closeConnection(dbName, false);
                    console.log('✅ Native connection closed properly');
                } catch (closeError) {
                    console.warn('Warning closing connection:', closeError);
                }
            }
        }
        this.isInitialized = false;
        this.db = null;
    }
}

export default new DatabaseService();