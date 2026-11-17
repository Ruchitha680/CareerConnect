import mysql from "mysql2/promise";

function config() {
  return {
    host: process.env.MYSQL_HOST || "localhost",
    port: Number(process.env.MYSQL_PORT || 3307),
    user: process.env.MYSQL_USER || "learning",
    password: process.env.MYSQL_PASSWORD || "learning_dev",
    database: process.env.MYSQL_DATABASE || "careerconnect_learning",
  };
}

function check(condition, message) {
  if (!condition) throw new Error(message);
  console.log(`PASS  ${message}`);
}

async function main() {
  const connection = await mysql.createConnection(config());

  const [tables] = await connection.query(`
    SELECT table_name AS name
    FROM information_schema.tables
    WHERE table_schema = DATABASE() AND table_type = 'BASE TABLE'
  `);
  const names = new Set(tables.map((row) => row.name));
  for (const name of ["technologies", "questions", "answers", "resources"]) {
    check(names.has(name), `table ${name} exists`);
  }

  const [foreignKeys] = await connection.query(`
    SELECT constraint_name AS name
    FROM information_schema.key_column_usage
    WHERE table_schema = DATABASE() AND referenced_table_name IS NOT NULL
  `);
  const fkNames = new Set(foreignKeys.map((row) => row.name));
  for (const name of [
    "fk_questions_technology",
    "fk_answers_question",
    "fk_resources_technology",
  ]) {
    check(fkNames.has(name), `foreign key ${name} exists`);
  }

  const [counts] = await connection.query(`
    SELECT
      (SELECT COUNT(*) FROM technologies) AS technologies,
      (SELECT COUNT(*) FROM questions) AS questions,
      (SELECT COUNT(*) FROM answers) AS answers,
      (SELECT COUNT(*) FROM resources) AS resources
  `);
  const values = counts[0];
  check(values.technologies >= 7, "technology demo data exists");
  check(
    values.questions >= 2 && values.answers >= 2 && values.resources >= 2,
    "question demo data exists",
  );

  const [joined] = await connection.query(`
    SELECT t.name AS technology, q.prompt, a.sample_answer
    FROM questions q
    JOIN technologies t ON t.id = q.technology_id
    JOIN answers a ON a.question_id = q.id
    ORDER BY t.name
  `);
  check(joined.length >= 2, "join across three tables returns demo questions and answers");

  await connection.end();
  console.log("MySQL learning module verification passed.");
}

main().catch((error) => {
  console.error(`MySQL verification failed: ${error.message}`);
  console.error("Start the MySQL container with: npm run db:up (Docker must be running).");
  process.exitCode = 1;
});
