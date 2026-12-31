import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Item } from './Item';

/** 认领申请（AC-2.1/2.2/2.3）：物品 id、失主标识、命中数、判定、申请状态、创建时间。 */
@Entity('claim_applications')
export class ClaimApplication {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('int')
  itemId!: number;

  @ManyToOne(() => Item)
  @JoinColumn({ name: 'itemId' })
  item!: Item;

  @Column('varchar', { length: 50 })
  claimant!: string;

  @Column('int')
  matchedCount!: number;

  /** 通过 / 存疑 / 拒绝 */
  @Column('varchar', { length: 10 })
  verdict!: string;

  /** 待确认 / 待人工 */
  @Column('varchar', { length: 20, default: '待确认' })
  status!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
