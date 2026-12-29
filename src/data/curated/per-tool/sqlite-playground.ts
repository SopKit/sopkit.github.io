import type { ManualToolContent } from "../../tool-manual-content";

// Checked against src/lib/engines/sqlite-session.js, sqlite-worker.js and SqliteWorkspace.tsx. Edited files were reopened and passed integrity_check.
export const content: ManualToolContent = {
	whatItIs: `Open a SQLite database file in the browser, look through its tables, change cells, run SQL and save the file again. SQLite itself runs in this tab, so the database is never uploaded.

SQLite databases are everywhere, often without the name: phone apps, browsers, photo catalogues and many desktop programs keep their data in one. The files end in .db, .sqlite, .sqlite3 or .db3, and sometimes have no ending at all.

## A query on the sample database

Open a sample database loads a small bookshop with the tables authors and books and a view called book_list. Under SQL, enter:

SELECT author, COUNT(*) AS books, MIN(year) AS first
FROM book_list
GROUP BY author
ORDER BY books DESC, author;

The answer has four rows: Jane Austen with 2 books, the first from 1813, Premchand with 2 from 1927, Mary Shelley with 1 from 1818 and Rabindranath Tagore with 1 from 1910.

An UPDATE works in the same way. Raising the price of all books before 1900 by ten percent reports 3 rows changed. The change is made in the copy in your browser. The file on your disk stays as it is until you press Download database and replace it.

## Changing data without SQL

Under Browse, click a cell, type the new value and press Save cell. Set to NULL empties it, which is different from an empty text. Numbers are stored as numbers if the column has a number type. Rows can be added and deleted, and Find looks through every column.

Views cannot be edited, since they are only stored queries. The same is true for tables made with WITHOUT ROWID, which are changed with an UPDATE statement.

## CSV in, CSV out

Import CSV creates a table from a CSV file with the column names in its first row. This is a quick way to run SQL on a spreadsheet export: import two files and JOIN them. Tables and query results can be saved as CSV, and results also as JSON.

## Before you open a live database

- Close the program that uses the file, or copy the file first. Recent changes may still sit in a second file that ends in -wal and are missing from the main one.
- An encrypted database, for example one made with SQLCipher, cannot be opened.
- A query result shows at most 5,000 rows. Add WHERE or LIMIT to see others.
- The whole file is held in memory. A few hundred megabytes are possible on a computer and too much for most phones.
- Stop ends a query that runs too long and returns to the state before it.

The SQL is that of SQLite. Statements written for MySQL or PostgreSQL may need small changes, for example AUTO_INCREMENT, which is AUTOINCREMENT here.`,
	features: [
		"Opens .db, .sqlite, .sqlite3 and .db3 files, or starts an empty database",
		"Table browser with paging, sorting and search in all columns",
		"Edit cells, add and delete rows without writing SQL",
		"SQL editor for several statements at once, with the time taken and the rows changed",
		"Structure view with the CREATE statements of tables, views, indexes and triggers",
		"CSV import into a new table, and CSV or JSON export of results",
		"Download of the changed database as a normal SQLite file",
	],
	howToUse: {
		name: "How to open and edit a SQLite file",
		steps: [
			{ name: "Open a database", text: "Drop the file on the page, or press Open a sample database or Start an empty database." },
			{ name: "Browse", text: "Choose a table and page through it. Press a column name to sort, or fill in Find in any column." },
			{ name: "Change something", text: "Click a cell and press Save cell, or open SQL and press Run." },
			{ name: "Look at the structure", text: "Structure lists every table, view, index and trigger with its SQL." },
			{ name: "Save the result", text: "Press Download database. Without this step the changes are lost when you close the tab." },
		],
	},
	faqs: [
		{ question: "How do I open a .db file?", answer: "Drop it here. If it is not SQLite, the page tells you; the ending .db is also used by other programs, such as the thumbnail files of old Windows versions." },
		{ question: "Does it change my original file?", answer: "No. You work on a copy in memory and get a new file from Download database." },
		{ question: "Can I open a database from an Android or iPhone app?", answer: "Yes, if you can get the file from the device, for example through a backup or a developer tool. Apps that encrypt their data are the exception." },
		{ question: "Why does my table show no edit option?", answer: "It is a view or a table without row numbers. Use an UPDATE statement on the table behind it." },
		{ question: "Can I undo a change?", answer: "Not with a button. Put BEGIN; before a risky statement and run ROLLBACK; if the result is wrong, or open the original file again." },
		{ question: "Can I convert SQLite to CSV?", answer: "Yes. Choose the table under Browse and press Table as CSV, or save the result of a query." },
	],
	seoDescription: "Open a SQLite .db file in your browser: browse and edit tables, run SQL, import CSV, export CSV or JSON, and download the changed database.",
};
