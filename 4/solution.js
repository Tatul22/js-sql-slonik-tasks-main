import { createPool, sql } from "slonik";
import { databaseUrl } from "./database.js";

export default async (user, roomNumber, price) => {
  const pool = await createPool(databaseUrl);

  try {
    await pool.transaction(async (connection) => {
      const { id: userId } = await connection.one(sql`
        INSERT INTO users (username, phone)
        VALUES (${user.username}, ${user.phone})
        RETURNING id
      `);

      const room = await connection.maybeOne(sql`
        UPDATE rooms
        SET status = 'reserved'
        WHERE room_number = ${roomNumber} AND status = 'free'
        RETURNING id
      `);

      if (room === null) {
        throw new Error("room is not available");
      }

      await connection.query(sql`
        INSERT INTO orders (user_id, room_id, price)
        VALUES (${userId}, ${room.id}, ${price})
      `);
    });
  } finally {
    await pool.end();
  }
};
