import { Service } from '@angular/core';
import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { defineCustomElements } from 'jeep-sqlite/loader';
import { DB_NAME, DB_VERSION, MIGRATIONS } from '../db/schema';
import { threadId } from 'worker_threads';

export interface Statement {
    statement: string;
    values: unknown[];
}

@Service()
export class DatabaseService {

    private readonly sqlite = new SQLiteConnection(CapacitorSQLite);
    private readonly web = Capacitor.getPlatform() === 'web';
    private db!: SQLiteDBConnection;

    // Called before app start
    async init(): Promise<void> {

        if (this.web)
            await this.initWeb();

        await this.sqlite.addUpgradeStatement(DB_NAME, MIGRATIONS);

        const consistent = (await this.sqlite.checkConnectionsConsistency()).result;
        const exists = (await this.sqlite.isConnection(DB_NAME, false)).result;
        this.db = consistent && exists
            ? await this.sqlite.retrieveConnection(DB_NAME, false)
            : await this.sqlite.createConnection(DB_NAME, false, 'no-encryption', DB_VERSION, false);

        await this.db.open();
        await this.persist();

    }

    async query<T>(sql: string, values: unknown[] = []): Promise<T[]> {

        const result = await this.db.query(sql, values);
        return (result.values ?? []) as T[];

    }

    async transaction(statements: Statement[]): Promise<void> {

        await this.db.executeSet(statements);
        await this.persist();

    }

    private async initWeb(): Promise<void> {

        defineCustomElements(window);
        document.body.appendChild(document.createElement('jeep-sqlite'));
        await customElements.whenDefined('jeep-sqlite');
        await this.sqlite.initWebStore();

    }

    private async persist(): Promise<void> {
        if (this.web)
            await this.sqlite.saveToStore(DB_NAME);
    }

}
