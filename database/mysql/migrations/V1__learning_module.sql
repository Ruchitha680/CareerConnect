-- MySQL learning module only. Never used for core platform data.
-- The database itself is created by Docker Compose (MYSQL_DATABASE).

CREATE TABLE IF NOT EXISTS technologies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  technology_id INT NOT NULL,
  level ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED') NOT NULL,
  prompt TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_questions_technology FOREIGN KEY (technology_id) REFERENCES technologies (id) ON DELETE CASCADE,
  INDEX ix_questions_technology (technology_id),
  INDEX ix_questions_level (level)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS answers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  question_id INT NOT NULL UNIQUE,
  sample_answer TEXT NOT NULL,
  explanation TEXT,
  CONSTRAINT fk_answers_question FOREIGN KEY (question_id) REFERENCES questions (id) ON DELETE CASCADE
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS resources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  technology_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  url VARCHAR(500) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_resources_technology FOREIGN KEY (technology_id) REFERENCES technologies (id) ON DELETE CASCADE,
  INDEX ix_resources_technology (technology_id)
) ENGINE = InnoDB;
