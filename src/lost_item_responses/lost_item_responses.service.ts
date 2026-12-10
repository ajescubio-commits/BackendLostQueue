
import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

@Injectable()
export class LostItemResponsesService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  async create(
    userId: number,
    data: { lost_id: number; message: string },
  ) {
    const lostId = Number(data.lost_id);
    const message = data.message?.trim();

    if (!lostId || !message) {
      throw new BadRequestException(
        'Lost item ID and message are required.',
      );
    }

    const pool = this.databaseService.getPool();

    const [items] = await pool.execute<RowDataPacket[]>(
      `SELECT lost_id, user_id
       FROM lost_item
       WHERE lost_id = ?`,
      [lostId],
    );

    if (items.length === 0) {
      throw new NotFoundException('Lost item not found.');
    }

    if (Number(items[0].user_id) === Number(userId)) {
      throw new ForbiddenException(
        'You cannot respond to your own lost item.',
      );
    }

    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO lost_item_responses
       (lost_id, user_id, message, response_status)
       VALUES (?, ?, ?, 'Pending')`,
      [lostId, userId, message],
    );

    return {
      message: 'Response sent successfully.',
      response_id: result.insertId,
    };
  }

  async getInbox(userId: number) {
    const pool = this.databaseService.getPool();

    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT
        r.response_id,
        r.lost_id,
        r.user_id,
        r.message,
        r.response_date,
        r.response_status,
        li.item_name,
        li.lost_location,
        li.lost_date,
        u.username AS sender_username,
        u.first_name AS sender_first_name,
        u.last_name AS sender_last_name
       FROM lost_item_responses r
       INNER JOIN lost_item li
         ON r.lost_id = li.lost_id
       INNER JOIN users u
         ON r.user_id = u.user_id
       WHERE li.user_id = ?
       ORDER BY r.response_date DESC`,
      [userId],
    );

    return rows;
  }

  async getSent(userId: number) {
    const pool = this.databaseService.getPool();

    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT
        r.response_id,
        r.lost_id,
        r.user_id,
        r.message,
        r.response_date,
        r.response_status,
        li.item_name,
        li.lost_location,
        li.lost_date
       FROM lost_item_responses r
       INNER JOIN lost_item li
         ON r.lost_id = li.lost_id
       WHERE r.user_id = ?
       ORDER BY r.response_date DESC`,
      [userId],
    );

    return rows;
  }

  async getOne(responseId: number, userId: number) {
    const pool = this.databaseService.getPool();

    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT
        r.response_id,
        r.lost_id,
        r.user_id,
        r.message,
        r.response_date,
        r.response_status,
        li.item_name,
        li.user_id AS owner_id,
        u.username AS sender_username
       FROM lost_item_responses r
       INNER JOIN lost_item li
         ON r.lost_id = li.lost_id
       INNER JOIN users u
         ON r.user_id = u.user_id
       WHERE r.response_id = ?
       AND (r.user_id = ? OR li.user_id = ?)`,
      [responseId, userId, userId],
    );

    if (rows.length === 0) {
      throw new NotFoundException('Response not found.');
    }

    return rows[0];
  }
}
