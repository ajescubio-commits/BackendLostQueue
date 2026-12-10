
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class ClaimsService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createClaim(body: any) {
    if (!body.found_id) {
      throw new BadRequestException('Found item ID is required');
    }

    const [foundItem] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM found_item WHERE found_id = ?',
      [body.found_id],
    );

    if (foundItem.length === 0) {
      throw new NotFoundException('Found item not found');
    }

    const [result] = await this.pool().execute<OkPacket>(
      `INSERT INTO claims
      (found_id, user_id, claim_date, claim_status)
      VALUES (?, ?, ?, ?)`,
      [
        body.found_id,
        body.user_id,
        body.claim_date || new Date().toISOString().slice(0, 10),
        'Pending',
      ],
    );

    return this.findById(result.insertId, body.user_id);
  }

  async getAll(userId: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM claims WHERE user_id = ? ORDER BY claim_id DESC',
      [userId],
    );

    return rows;
  }

  async findById(id: number, userId: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM claims WHERE claim_id = ? AND user_id = ?',
      [id, userId],
    );

    if (rows.length === 0) {
      throw new NotFoundException('Claim not found');
    }

    return rows[0];
  }

  async updateClaim(id: number, body: any, userId: number) {
    const allowedStatuses = ['Pending', 'Approved', 'Rejected'];

    if (
      body.claim_status !== undefined &&
      !allowedStatuses.includes(body.claim_status)
    ) {
      throw new BadRequestException('Invalid claim status');
    }

    const fields: string[] = [];
    const values: any[] = [];

    if (body.claim_status !== undefined) {
      fields.push('claim_status = ?');
      values.push(body.claim_status);
    }

    if (body.claim_date !== undefined) {
      fields.push('claim_date = ?');
      values.push(body.claim_date);
    }

    if (fields.length === 0) {
      return this.findById(id, userId);
    }

    values.push(id, userId);

    const [result] = await this.pool().execute<OkPacket>(
      `UPDATE claims
      SET ${fields.join(', ')}
      WHERE claim_id = ? AND user_id = ?`,
      values,
    );

    if (result.affectedRows === 0) {
      return this.findById(id, userId);
    }

    return this.findById(id, userId);
  }

  async deleteClaim(id: number, userId: number) {
    const [result] = await this.pool().execute<OkPacket>(
      'DELETE FROM claims WHERE claim_id = ? AND user_id = ?',
      [id, userId],
    );

    if (result.affectedRows === 0) {
      throw new NotFoundException('Claim not found');
    }

    return {
      message: 'Claim deleted successfully',
    };
  }
}
