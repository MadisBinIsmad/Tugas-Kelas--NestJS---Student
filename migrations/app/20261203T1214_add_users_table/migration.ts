#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/3d2a16818a0b005cc1dfc1e8d41564a9ecf44e875bd6236b941f32d14a557b19/contract';
import endContract from '../../snapshots/3d2a16818a0b005cc1dfc1e8d41564a9ecf44e875bd6236b941f32d14a557b19/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/9f2c7e4f2491170dd5c31b68b7dbd570070346f240b0df33a8c95d583007e1e2/contract';
import startContract from '../../snapshots/9f2c7e4f2491170dd5c31b68b7dbd570070346f240b0df33a8c95d583007e1e2/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'users',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('password', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'users',
        constraint: 'users_email_key',
        columns: ['email'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
