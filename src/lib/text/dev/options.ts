/** Choices shown in the forms. They live apart from the code that uses them, so that code can load after a click. */
export const SQL_NAMES = ['"name" (standard, PostgreSQL, SQLite)', "`name` (MySQL, MariaDB)", "[name] (SQL Server)", "name (no quotes)"];
export const IN_TYPES = ["Text in quotes", "Numbers"];
export const CURL_TARGETS = ["fetch", "axios", "Python requests", "curl", "httpie"];
export const DEFAULT_COLUMNS = "id: number\nname: full name\nemail: email\ncity: city\njoined: date 2024-01-01 to 2026-12-31\nactive: yes or no\namount: decimal 10 to 500";
export const COLUMN_KINDS = "number, uuid, first name, last name, full name, email, phone, company, city, country, date, time, integer 1 to 100, decimal 0 to 10, yes or no, word, sentence, one of red | green | blue";
