import { createPool, sql } from "slonik";
import { databaseUrl } from "./database.js";

export default async (articles) => {
  const pool = await createPool(databaseUrl);

  try {
    const values = sql.unnest(
      articles.map(({ title, description }) => [title, description]),
      ["varchar(255)", "varchar(255)"],
    );

    const result = await pool.many(sql`
      INSERT INTO articles (title, description)
      SELECT *
      FROM ${values}
      RETURNING id
    `);

    return result.map(({ id }) => id);
  } finally {
    await pool.end();
  }
};
