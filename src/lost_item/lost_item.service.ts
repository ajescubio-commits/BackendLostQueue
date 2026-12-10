
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class LostItemService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createLostItem(body: any) {
    if (
      !body.item_name ||
      !body.description ||
      !body.lost_location ||
      !body.lost_date
    ) {
      throw new BadRequestException('Please complete all required fields');
    }

    const [result] = await this.pool().execute<OkPacket>(
      `INSERT INTO lost_item
      (user_id, item_name, description, lost_location, lost_date, status)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        body.user_id,
        body.item_name,
        body.description,
        body.lost_location,
        body.lost_date,
        body.status || 'Lost',
      ],
    );

    return this.findById(result.insertId);
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      `SELECT * FROM lost_item
      ORDER BY lost_id DESC`,
    );

    return rows;
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM lost_item WHERE lost_id = ?',
      [id],
    );

    if (rows.length === 0) {
      throw new NotFoundException('Lost item not found');
    }

    return rows[0];
  }

  async updateLostItem(id: number, body: any, userId: number) {
    const [existing] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM lost_item WHERE lost_id = ? AND user_id = ?',
      [id, userId],
    );

    if (existing.length === 0) {
      throw new NotFoundException('Lost item not found');
    }

    const allowedFields = [
      'item_name',
      'description',
      'lost_location',
      'lost_date',
      'status',
    ];

    const updates: string[] = [];
    const values: any[] = [];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updates.push(`${field} = ?`);
        values.push(body[field]);
      }
    }

    if (updates.length === 0) {
      return existing[0];
    }

    values.push(id, userId);

    await this.pool().execute(
      `UPDATE lost_item
      SET ${updates.join(', ')}
      WHERE lost_id = ? AND user_id = ?`,
      values,
    );

    return this.findById(id);
  }

  
async deleteLostItem(id: number, userId: number) {
  const pool = this.pool();
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [existing] = await connection.execute<RowDataPacket[]>(
      'SELECT lost_id FROM lost_item WHERE lost_id = ? AND user_id = ?',
      [id, userId],
    );

    if (existing.length === 0) {
      throw new NotFoundException('Lost item not found');
    }

    await connection.execute(
      'DELETE FROM lost_item_responses WHERE lost_id = ?',
      [id],
    );

    const [result] = await connection.execute<OkPacket>(
      'DELETE FROM lost_item WHERE lost_id = ? AND user_id = ?',
      [id, userId],
    );

    if (result.affectedRows === 0) {
      throw new NotFoundException('Lost item not found');
    }

    await connection.commit();

    return {
      message: 'Lost item and its responses deleted successfully',
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
 }
}
