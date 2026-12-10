
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class FoundItemService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createFoundItem(body: any) {
    if (
      !body.item_name ||
      !body.description ||
      !body.found_location ||
      !body.found_date
    ) {
      throw new BadRequestException('Please complete all required fields');
    }

    const [result] = await this.pool().execute<OkPacket>(
      `INSERT INTO found_item
      (user_id, item_name, description, found_location, found_date, status)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        body.user_id,
        body.item_name,
        body.description,
        body.found_location,
        body.found_date,
        body.status || 'Found',
      ],
    );

    return this.findById(result.insertId);
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM found_item ORDER BY found_id DESC',
    );

    return rows;
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM found_item WHERE found_id = ?',
      [id],
    );

    if (rows.length === 0) {
      throw new NotFoundException('Found item not found');
    }

    return rows[0];
  }

  async updateFoundItem(id: number, body: any, userId: number) {
    const [existing] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM found_item WHERE found_id = ? AND user_id = ?',
      [id, userId],
    );

    if (existing.length === 0) {
      throw new NotFoundException('Found item not found');
    }

    const allowedFields = [
      'item_name',
      'description',
      'found_location',
      'found_date',
      'status',
    ];

    const fields: string[] = [];
    const values: any[] = [];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        fields.push(`${field} = ?`);
        values.push(body[field]);
      }
    }

    if (fields.length === 0) {
      return existing[0];
    }

    values.push(id, userId);

    await this.pool().execute(
      `UPDATE found_item
      SET ${fields.join(', ')}
      WHERE found_id = ? AND user_id = ?`,
      values,
    );

    return this.findById(id);
  }

  async deleteFoundItem(id: number, userId: number) {
    const [result] = await this.pool().execute<OkPacket>(
      'DELETE FROM found_item WHERE found_id = ? AND user_id = ?',
      [id, userId],
    );

    if (result.affectedRows === 0) {
      throw new NotFoundException('Found item not found');
    }

    return {
      message: 'Found item deleted successfully',
    };
  }
}
