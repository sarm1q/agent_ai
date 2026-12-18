import { db } from './user-db';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const seed = name => JSON.parse(readFileSync(path.join(process.cwd(), 'src/data', `${name}.json`), 'utf8'));
db.exec(`CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, data TEXT NOT NULL, owner TEXT);
CREATE TABLE IF NOT EXISTS registrations (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, event_id TEXT NOT NULL, UNIQUE(user_id,event_id));
CREATE TABLE IF NOT EXISTS categories (id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS contacts (id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS migration_status (id TEXT PRIMARY KEY);`);
if (!db.prepare('SELECT id FROM migration_status WHERE id = ?').get('content-v1')) {
    db.exec('BEGIN IMMEDIATE');
    try {
        if (!db.prepare('SELECT id FROM migration_status WHERE id = ?').get('content-v1')) {
            for (const e of seed('events')) db.prepare('INSERT OR IGNORE INTO events VALUES (?, ?, NULL)').run(String(e.id), JSON.stringify(e));
            for (const c of seed('categories')) db.prepare('INSERT OR IGNORE INTO categories VALUES (?, ?)').run(String(c.id), JSON.stringify(c));
            for (const r of seed('inscriptions')) db.prepare('INSERT OR IGNORE INTO registrations VALUES (?, ?, ?)').run(String(r.id), String(r.user), String(r.event));
            for (const c of seed('contacts')) db.prepare('INSERT OR IGNORE INTO contacts VALUES (?, ?)').run(String(c.id), JSON.stringify(c));
            db.prepare('INSERT INTO migration_status VALUES (?)').run('content-v1');
        }
        db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
}
const parse = rows => rows.map(row => JSON.parse(row.data));
export const events = () => parse(db.prepare('SELECT data FROM events').all());
export const eventById = id => { const row = db.prepare('SELECT data FROM events WHERE id=?').get(String(id)); return row ? JSON.parse(row.data) : null; };
export const addEvent = (item, owner) => db.prepare('INSERT INTO events VALUES (?, ?, ?)').run(String(item.id), JSON.stringify(item), String(owner));
export function deleteEvent(id, user) {
    db.exec('BEGIN IMMEDIATE');
    try { const row = db.prepare('SELECT owner FROM events WHERE id=?').get(String(id));
        if (!row) { db.exec('ROLLBACK'); return 'missing'; }
        if (row.owner !== null && row.owner !== String(user)) { db.exec('ROLLBACK'); return 'forbidden'; }
        db.prepare('DELETE FROM registrations WHERE event_id=?').run(String(id));
        db.prepare('DELETE FROM events WHERE id=?').run(String(id)); db.exec('COMMIT'); return 'ok';
    } catch (error) { db.exec('ROLLBACK'); throw error; }
}
export const categories = () => parse(db.prepare('SELECT data FROM categories').all());
export const registrations = () => db.prepare('SELECT id, user_id AS user, event_id AS event FROM registrations').all();
export function register(user, id) {
    db.exec('BEGIN IMMEDIATE');
    try { const event = eventById(id);
        if (!event) { db.exec('ROLLBACK'); return { error: 'Мероприятие не найдено', status: 404 }; }
        if (new Date(`${event.date}T${event.time}`) <= new Date()) { db.exec('ROLLBACK'); return { error: 'Мероприятие уже прошло', status: 409 }; }
        if (db.prepare('SELECT id FROM registrations WHERE user_id=? AND event_id=?').get(String(user), String(id))) { db.exec('ROLLBACK'); return { error: 'Вы уже записаны', status: 409 }; }
        const { count } = db.prepare('SELECT count(*) AS count FROM registrations WHERE event_id=?').get(String(id));
        if (count >= Number(event.maxParticipants)) { db.exec('ROLLBACK'); return { error: 'Свободных мест нет', status: 409 }; }
        const entry = { id: randomUUID(), user: String(user), event: String(id) };
        db.prepare('INSERT INTO registrations VALUES (?, ?, ?)').run(entry.id, entry.user, entry.event); db.exec('COMMIT'); return { entry };
    } catch(error) { db.exec('ROLLBACK'); throw error; }
}
export function cancelRegistration(id, user) {
    const row = db.prepare('SELECT user_id FROM registrations WHERE id=?').get(String(id));
    if (!row) return 'missing'; if (row.user_id !== String(user)) return 'forbidden';
    db.prepare('DELETE FROM registrations WHERE id=? AND user_id=?').run(String(id),String(user)); return 'ok';
}
export const addContact = item => db.prepare('INSERT INTO contacts VALUES (?, ?)').run(item.id,JSON.stringify(item));
