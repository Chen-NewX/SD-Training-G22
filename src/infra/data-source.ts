import { DataSource } from 'typeorm';
import { Item } from '../entities/Item';
import { ClaimApplication } from '../entities/ClaimApplication';

/** 唯一组装处：每轮新增实体只改 entities 数组（TypeORM Code First，synchronize 自动建表）。 */
export function createDataSource(database = ':memory:'): DataSource {
  return new DataSource({
    type: 'better-sqlite3',
    database,
    entities: [Item, ClaimApplication],
    synchronize: true,
    dropSchema: false,
  });
}
