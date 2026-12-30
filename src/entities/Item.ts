import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

/** 物品（PRD AC-1.1/AC-1.3）：只有迭代 1 已签字 AC 需要的字段。 */
@Entity('items')
export class Item {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', { length: 100 })
  name!: string;

  @Column('varchar', { length: 50 })
  category!: string;

  @Column('varchar', { length: 100 })
  pickupLocation!: string;

  @Column('varchar', { length: 50 })
  pickupTime!: string;

  /** 特征点 3–5 个；存 JSON 字符串（SQLite simple-json） */
  @Column('simple-json')
  featurePoints!: string[];

  /** 在册 / 申请中 / 已认领 / 已过期 */
  @Column('varchar', { length: 20, default: '在册' })
  status!: string;
}
