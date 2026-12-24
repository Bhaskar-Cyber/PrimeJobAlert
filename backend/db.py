"""Pure Python + PyMySQL database layer for the Flask backend."""

import json
import os
import secrets
from contextlib import contextmanager
from pathlib import Path

import pymysql
from dotenv import load_dotenv
from pymysql.cursors import DictCursor

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR.parent / ".env")

CONTENT_TABLES = (
    "updates",
    "jobs",
    "admit_cards",
    "results",
    "answer_keys",
    "syllabus",
)

PORTAL_ITEM_TABLES = (
    "admit_cards",
    "results",
    "answer_keys",
    "syllabus",
)

ALLOWED_CONTENT_COLUMNS = {
    "updates": ("id", "category", "href", "labelClass", "text", "is_active", "created_at"),
    "jobs": (
        "id",
        "title",
        "organization",
        "badge",
        "badgeVariant",
        "sector",
        "state",
        "vacancies",
        "lastDate",
        "qualification",
        "summary",
        "officialUrl",
        "is_active",
        "created_at",
    ),
    "admit_cards": (
        "id",
        "title",
        "organization",
        "authority",
        "badge",
        "badgeVariant",
        "field1Label",
        "field1Value",
        "field1Tabular",
        "field2Label",
        "field2Value",
        "field2Class",
        "field3Label",
        "field3Value",
        "officialUrl",
        "is_active",
        "created_at",
    ),
    "results": (
        "id",
        "title",
        "organization",
        "authority",
        "badge",
        "badgeVariant",
        "field1Label",
        "field1Value",
        "field1Tabular",
        "field2Label",
        "field2Value",
        "field2Class",
        "field3Label",
        "field3Value",
        "officialUrl",
        "is_active",
        "created_at",
    ),
    "answer_keys": (
        "id",
        "title",
        "organization",
        "authority",
        "badge",
        "badgeVariant",
        "field1Label",
        "field1Value",
        "field1Tabular",
        "field2Label",
        "field2Value",
        "field2Class",
        "field3Label",
        "field3Value",
        "officialUrl",
        "is_active",
        "created_at",
    ),
    "syllabus": (
        "id",
        "title",
        "organization",
        "authority",
        "badge",
        "badgeVariant",
        "field1Label",
        "field1Value",
        "field1Tabular",
        "field2Label",
        "field2Value",
        "field2Class",
        "field3Label",
        "field3Value",
        "officialUrl",
        "is_active",
        "created_at",
    ),
}

ALLOWED_USER_COLUMNS = {
    "name",
    "email",
    "password_hash",
    "mobile",
    "mobile_alerts_opt_in",
    "exam_interest",
    "qualification",
    "location",
    "job_interests",
    "saved_ids",
    "alert_prefs",
    "reset_code_hash",
    "reset_expires_at",
    "email_verified",
    "email_verify_code_hash",
    "email_verify_expires_at",
    "created_at",
}

_schema_ready = False

_PORTAL_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS `{table}` (
    `id` VARCHAR(100) NOT NULL,
    `title` VARCHAR(300) NOT NULL DEFAULT '',
    `organization` VARCHAR(200) NOT NULL DEFAULT '',
    `authority` VARCHAR(80) NOT NULL DEFAULT '',
    `badge` VARCHAR(40) NOT NULL DEFAULT '',
    `badgeVariant` VARCHAR(40) NOT NULL DEFAULT 'live',
    `field1Label` VARCHAR(80) NOT NULL DEFAULT '',
    `field1Value` VARCHAR(200) NOT NULL DEFAULT '',
    `field1Tabular` TINYINT(1) NOT NULL DEFAULT 0,
    `field2Label` VARCHAR(80) NOT NULL DEFAULT '',
    `field2Value` VARCHAR(200) NOT NULL DEFAULT '',
    `field2Class` VARCHAR(80) NOT NULL DEFAULT '',
    `field3Label` VARCHAR(80) NOT NULL DEFAULT '',
    `field3Value` VARCHAR(400) NOT NULL DEFAULT '',
    `officialUrl` VARCHAR(500) NOT NULL DEFAULT '',
    `is_active` TINYINT(1) NOT NULL DEFAULT 1,
    `created_at` VARCHAR(64) NOT NULL DEFAULT '',
    PRIMARY KEY (`id`),
    KEY `idx_{table}_active_created` (`is_active`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
"""

SCHEMA_STATEMENTS = [
    """
    CREATE TABLE IF NOT EXISTS `updates` (
        `id` VARCHAR(100) NOT NULL,
        `category` VARCHAR(60) NOT NULL DEFAULT 'Latest Jobs',
        `href` VARCHAR(200) NOT NULL DEFAULT '#latest-jobs',
        `labelClass` VARCHAR(80) NOT NULL DEFAULT 'text-light-on-surface',
        `text` VARCHAR(400) NOT NULL DEFAULT '',
        `is_active` TINYINT(1) NOT NULL DEFAULT 1,
        `created_at` VARCHAR(64) NOT NULL DEFAULT '',
        PRIMARY KEY (`id`),
        KEY `idx_updates_active_created` (`is_active`, `created_at`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,
    """
    CREATE TABLE IF NOT EXISTS `jobs` (
        `id` VARCHAR(100) NOT NULL,
        `title` VARCHAR(300) NOT NULL DEFAULT '',
        `organization` VARCHAR(200) NOT NULL DEFAULT '',
        `badge` VARCHAR(40) NOT NULL DEFAULT 'New',
        `badgeVariant` VARCHAR(40) NOT NULL DEFAULT 'new',
        `sector` VARCHAR(80) NOT NULL DEFAULT '',
        `state` VARCHAR(80) NOT NULL DEFAULT '',
        `vacancies` VARCHAR(120) NOT NULL DEFAULT '',
        `lastDate` VARCHAR(80) NOT NULL DEFAULT '',
        `qualification` VARCHAR(300) NOT NULL DEFAULT '',
        `summary` TEXT NULL,
        `officialUrl` VARCHAR(500) NOT NULL DEFAULT '',
        `is_active` TINYINT(1) NOT NULL DEFAULT 1,
        `created_at` VARCHAR(64) NOT NULL DEFAULT '',
        PRIMARY KEY (`id`),
        KEY `idx_jobs_active_created` (`is_active`, `created_at`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,
    *[_PORTAL_TABLE_SQL.format(table=t) for t in PORTAL_ITEM_TABLES],
    """
    CREATE TABLE IF NOT EXISTS `users` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        `name` VARCHAR(120) NOT NULL DEFAULT '',
        `email` VARCHAR(190) NOT NULL,
        `password_hash` VARCHAR(255) NOT NULL,
        `mobile` VARCHAR(20) NOT NULL DEFAULT '',
        `mobile_alerts_opt_in` TINYINT(1) NOT NULL DEFAULT 0,
        `exam_interest` VARCHAR(80) NOT NULL DEFAULT '',
        `qualification` VARCHAR(60) NOT NULL DEFAULT 'any',
        `location` VARCHAR(80) NOT NULL DEFAULT 'all',
        `job_interests` TEXT NULL,
        `saved_ids` TEXT NULL,
        `alert_prefs` TEXT NULL,
        `reset_code_hash` VARCHAR(255) NULL,
        `reset_expires_at` VARCHAR(64) NULL,
        `email_verified` TINYINT(1) NOT NULL DEFAULT 0,
        `email_verify_code_hash` VARCHAR(255) NULL,
        `email_verify_expires_at` VARCHAR(64) NULL,
        `created_at` VARCHAR(64) NOT NULL DEFAULT '',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uniq_user_email` (`email`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,
    """
    CREATE TABLE IF NOT EXISTS `alert_logs` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        `job_id` VARCHAR(100) NOT NULL,
        `job_title` VARCHAR(200) NOT NULL DEFAULT '',
        `user_email` VARCHAR(190) NOT NULL,
        `mobile_masked` VARCHAR(32) NOT NULL DEFAULT '',
        `provider` VARCHAR(40) NOT NULL DEFAULT '',
        `status` VARCHAR(40) NOT NULL DEFAULT '',
        `error` VARCHAR(255) NOT NULL DEFAULT '',
        `created_at` VARCHAR(64) NOT NULL DEFAULT '',
        `updated_at` VARCHAR(64) NOT NULL DEFAULT '',
        PRIMARY KEY (`id`),
        UNIQUE KEY `uniq_job_user_alert` (`job_id`, `user_email`),
        KEY `idx_alert_logs_updated` (`updated_at`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,
    """
    CREATE TABLE IF NOT EXISTS `admin_config` (
        `id` VARCHAR(32) NOT NULL,
        `password_hash` VARCHAR(255) NOT NULL,
        `claimed_at` VARCHAR(64) NOT NULL DEFAULT '',
        PRIMARY KEY (`id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,
    """
    CREATE TABLE IF NOT EXISTS `audit_logs` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        `actor` VARCHAR(120) NOT NULL DEFAULT 'system',
        `action` VARCHAR(80) NOT NULL DEFAULT '',
        `target_type` VARCHAR(60) NOT NULL DEFAULT '',
        `target_id` VARCHAR(120) NOT NULL DEFAULT '',
        `details` VARCHAR(500) NOT NULL DEFAULT '',
        `created_at` VARCHAR(64) NOT NULL DEFAULT '',
        PRIMARY KEY (`id`),
        KEY `idx_audit_logs_created` (`created_at`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,
    """
    CREATE TABLE IF NOT EXISTS `contact_messages` (
        `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        `name` VARCHAR(120) NOT NULL DEFAULT '',
        `email` VARCHAR(190) NOT NULL DEFAULT '',
        `subject` VARCHAR(160) NOT NULL DEFAULT '',
        `message` TEXT NOT NULL,
        `created_at` VARCHAR(64) NOT NULL DEFAULT '',
        PRIMARY KEY (`id`),
        KEY `idx_contact_messages_created` (`created_at`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    """,
]

MIGRATION_STATEMENTS = [
    "ALTER TABLE `users` ADD COLUMN `email_verified` TINYINT(1) NOT NULL DEFAULT 0",
    "ALTER TABLE `users` ADD COLUMN `email_verify_code_hash` VARCHAR(255) NULL",
    "ALTER TABLE `users` ADD COLUMN `email_verify_expires_at` VARCHAR(64) NULL",
]


def _mysql_cfg():
    return {
        "host": os.environ.get("MYSQL_HOST", "127.0.0.1").strip(),
        "port": int(os.environ.get("MYSQL_PORT", "3306").strip() or "3306"),
        "user": os.environ.get("MYSQL_USER", "").strip(),
        "password": os.environ.get("MYSQL_PASSWORD", ""),
        "database": os.environ.get("MYSQL_DATABASE", "alphabetacareers").strip() or "alphabetacareers",
        "ssl_ca": os.environ.get("MYSQL_SSL_CA", "").strip(),
    }


def is_mysql_configured():
    cfg = _mysql_cfg()
    return bool(cfg["host"] and cfg["database"] and cfg["user"])


def _open_connection():
    cfg = _mysql_cfg()
    if not is_mysql_configured():
        raise RuntimeError(
            "MySQL is not configured. Set MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE in .env."
        )
    kwargs = {
        "host": cfg["host"],
        "port": cfg["port"],
        "user": cfg["user"],
        "password": cfg["password"],
        "database": cfg["database"],
        "charset": "utf8mb4",
        "cursorclass": DictCursor,
        "autocommit": True,
        "connect_timeout": 5,
        "read_timeout": 10,
        "write_timeout": 10,
    }
    if cfg["ssl_ca"]:
        kwargs["ssl"] = {"ca": cfg["ssl_ca"]}
    return pymysql.connect(**kwargs)


def ensure_schema(conn):
    global _schema_ready
    if _schema_ready:
        return
    with conn.cursor() as cur:
        for stmt in SCHEMA_STATEMENTS:
            cur.execute(stmt)
        for alter_sql in MIGRATION_STATEMENTS:
            try:
                cur.execute(alter_sql)
            except pymysql.err.OperationalError as exc:
                if not exc.args or exc.args[0] != 1060:
                    raise
    _schema_ready = True


@contextmanager
def db_connection():
    conn = _open_connection()
    try:
        ensure_schema(conn)
        yield conn
    finally:
        conn.close()


def _validate_content_table(table):
    name = str(table or "").strip().lower()
    if name not in ALLOWED_CONTENT_COLUMNS:
        raise ValueError(f"Unsupported table: {table}")
    return name


def _normalize_content_row(row):
    if not row:
        return None
    item = dict(row)
    item["id"] = str(item.get("id") or "")
    item["is_active"] = bool(item.get("is_active", 1))
    if "field1Tabular" in item:
        item["field1Tabular"] = bool(item.get("field1Tabular", 0))
    posted_at = item.get("created_at") or ""
    if posted_at:
        item["postedAt"] = posted_at
    return item


def _normalize_user_row(row):
    if not row:
        return None
    user = dict(row)
    user["id"] = str(user.get("id") or "")
    user["mobile_alerts_opt_in"] = bool(user.get("mobile_alerts_opt_in", 0))
    user["email_verified"] = bool(user.get("email_verified", 0))
    for field, fallback in (
        ("job_interests", []),
        ("saved_ids", []),
        ("alert_prefs", {}),
    ):
        raw = user.get(field)
        if isinstance(raw, (list, dict)):
            continue
        if isinstance(raw, str) and raw.strip():
            try:
                user[field] = json.loads(raw)
            except ValueError:
                user[field] = fallback
        else:
            user[field] = fallback
    return user


def _encode_user_value(key, value):
    if key in ("mobile_alerts_opt_in", "email_verified"):
        return 1 if value else 0
    if key in ("job_interests", "saved_ids", "alert_prefs"):
        if isinstance(value, (list, dict)):
            return json.dumps(value)
        return json.dumps([] if key != "alert_prefs" else {})
    return value


def _encode_content_value(key, value):
    if key in ("is_active", "field1Tabular"):
        return 1 if value else 0
    if value is None:
        return ""
    return value


def fetch_content_all(table, active_only=False, limit=100):
    safe_table = _validate_content_table(table)
    safe_limit = max(1, min(int(limit), 500))
    where_sql = "WHERE `is_active` = 1" if active_only else ""
    sql = f"SELECT * FROM `{safe_table}` {where_sql} ORDER BY `created_at` DESC LIMIT %s"
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, (safe_limit,))
            rows = cur.fetchall()
    return [_normalize_content_row(row) for row in rows]


def fetch_content_by_id(table, item_id):
    safe_table = _validate_content_table(table)
    sql = f"SELECT * FROM `{safe_table}` WHERE `id` = %s LIMIT 1"
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, (str(item_id or "").strip(),))
            row = cur.fetchone()
    return _normalize_content_row(row)


def count_content(table, active_only=True):
    safe_table = _validate_content_table(table)
    where_sql = "WHERE `is_active` = 1" if active_only else ""
    sql = f"SELECT COUNT(*) AS `cnt` FROM `{safe_table}` {where_sql}"
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql)
            row = cur.fetchone()
    return int(row["cnt"]) if row else 0


def insert_content(table, data):
    safe_table = _validate_content_table(table)
    allowed_cols = ALLOWED_CONTENT_COLUMNS[safe_table]
    record = dict(data)
    if not str(record.get("id") or "").strip():
        record["id"] = f"{safe_table[:3]}-{secrets.token_hex(6)}"
    cols = [col for col in allowed_cols if col in record]
    vals = [_encode_content_value(col, record[col]) for col in cols]
    col_sql = ", ".join(f"`{col}`" for col in cols)
    placeholders = ", ".join(["%s"] * len(cols))
    sql = f"INSERT INTO `{safe_table}` ({col_sql}) VALUES ({placeholders})"
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, vals)
    return fetch_content_by_id(safe_table, record["id"])


def upsert_seed_content(table, doc):
    safe_table = _validate_content_table(table)
    allowed_cols = ALLOWED_CONTENT_COLUMNS[safe_table]
    cols = [col for col in allowed_cols if col in doc]
    vals = [_encode_content_value(col, doc[col]) for col in cols]
    col_sql = ", ".join(f"`{col}`" for col in cols)
    placeholders = ", ".join(["%s"] * len(cols))
    sql = f"INSERT IGNORE INTO `{safe_table}` ({col_sql}) VALUES ({placeholders})"
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, vals)
            return cur.rowcount > 0


def update_content(table, item_id, data):
    safe_table = _validate_content_table(table)
    allowed_cols = set(ALLOWED_CONTENT_COLUMNS[safe_table]) - {"id"}
    cols = [col for col in data.keys() if col in allowed_cols]
    if not cols:
        return None
    set_sql = ", ".join(f"`{col}` = %s" for col in cols)
    vals = [_encode_content_value(col, data[col]) for col in cols]
    vals.append(str(item_id or "").strip())
    sql = f"UPDATE `{safe_table}` SET {set_sql} WHERE `id` = %s"
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, vals)
            if cur.rowcount == 0:
                return fetch_content_by_id(safe_table, item_id)
    return fetch_content_by_id(safe_table, item_id)


def delete_content(table, item_id):
    safe_table = _validate_content_table(table)
    sql = f"DELETE FROM `{safe_table}` WHERE `id` = %s"
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, (str(item_id or "").strip(),))
            return cur.rowcount > 0


def search_updates(query_text, category="", limit=30):
    like_pattern = f"%{str(query_text or '').strip()}%"
    safe_limit = max(1, min(int(limit), 100))
    params = [like_pattern, like_pattern]
    cat_clause = ""
    if category:
        cat_clause = "AND `category` = %s"
        params.append(category)
    params.append(safe_limit)
    sql = (
        "SELECT * FROM `updates` "
        "WHERE `is_active` = 1 "
        "AND (`text` LIKE %s OR `category` LIKE %s) "
        f"{cat_clause} "
        "ORDER BY `created_at` DESC LIMIT %s"
    )
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, params)
            rows = cur.fetchall()
    return [_normalize_content_row(row) for row in rows]


def get_user_by_email(email):
    clean = str(email or "").strip().lower()
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM `users` WHERE `email` = %s LIMIT 1", (clean,))
            row = cur.fetchone()
    return _normalize_user_row(row)


def get_user_by_id(user_id):
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM `users` WHERE `id` = %s LIMIT 1", (int(user_id),))
            row = cur.fetchone()
    return _normalize_user_row(row)


def create_user(doc):
    cols = [col for col in doc.keys() if col in ALLOWED_USER_COLUMNS]
    vals = [_encode_user_value(col, doc[col]) for col in cols]
    col_sql = ", ".join(f"`{col}`" for col in cols)
    placeholders = ", ".join(["%s"] * len(cols))
    sql = f"INSERT INTO `users` ({col_sql}) VALUES ({placeholders})"
    try:
        with db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(sql, vals)
                new_id = cur.lastrowid
    except pymysql.err.IntegrityError as exc:
        raise ValueError("An account with this email already exists.") from exc
    return get_user_by_id(new_id)


def update_user_by_id(user_id, fields):
    cols = [col for col in fields.keys() if col in ALLOWED_USER_COLUMNS]
    if not cols:
        return get_user_by_id(user_id)
    set_sql = ", ".join(f"`{col}` = %s" for col in cols)
    vals = [_encode_user_value(col, fields[col]) for col in cols]
    vals.append(int(user_id))
    sql = f"UPDATE `users` SET {set_sql} WHERE `id` = %s"
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, vals)
    return get_user_by_id(user_id)


def update_user_by_email(email, fields):
    clean = str(email or "").strip().lower()
    cols = [col for col in fields.keys() if col in ALLOWED_USER_COLUMNS]
    if not cols:
        return get_user_by_email(clean)
    set_sql = ", ".join(f"`{col}` = %s" for col in cols)
    vals = [_encode_user_value(col, fields[col]) for col in cols]
    vals.append(clean)
    sql = f"UPDATE `users` SET {set_sql} WHERE `email` = %s"
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, vals)
            if cur.rowcount == 0 and not get_user_by_email(clean):
                return None
    return get_user_by_email(clean)


def delete_user_by_id(user_id):
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM `users` WHERE `id` = %s", (int(user_id),))
            return cur.rowcount > 0


def list_users(search="", limit=200):
    safe_limit = max(1, min(int(limit), 1000))
    q = str(search or "").strip()
    cols = (
        "`id`, `name`, `email`, `mobile`, `mobile_alerts_opt_in`, "
        "`email_verified`, `qualification`, `location`, `exam_interest`, "
        "`job_interests`, `saved_ids`, `alert_prefs`, "
        "CASE WHEN `password_hash` <> '' THEN 1 ELSE 0 END AS `has_password`, "
        "`created_at`"
    )
    if q:
        like_pat = f"%{q}%"
        sql = (
            f"SELECT {cols} FROM `users` "
            "WHERE `name` LIKE %s OR `email` LIKE %s OR `location` LIKE %s "
            "ORDER BY `id` DESC LIMIT %s"
        )
        params = (like_pat, like_pat, like_pat, safe_limit)
    else:
        sql = f"SELECT {cols} FROM `users` ORDER BY `id` DESC LIMIT %s"
        params = (safe_limit,)
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, params)
            rows = cur.fetchall()
    return [_normalize_user_row(row) for row in rows]


def count_users():
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT COUNT(*) AS `cnt` FROM `users`")
            row = cur.fetchone()
    return int(row["cnt"]) if row else 0


def count_contact_messages():
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT COUNT(*) AS `cnt` FROM `contact_messages`")
            row = cur.fetchone()
    return int(row["cnt"]) if row else 0


def count_opt_in_users():
    sql = "SELECT COUNT(*) AS `cnt` FROM `users` WHERE `mobile` <> '' AND `mobile_alerts_opt_in` = 1"
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql)
            row = cur.fetchone()
    return int(row["cnt"]) if row else 0


def get_admin_config():
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM `admin_config` WHERE `id` = 'primary' LIMIT 1")
            return cur.fetchone()


def claim_admin_password(password_hash, claimed_at):
    sql = "INSERT INTO `admin_config` (`id`, `password_hash`, `claimed_at`) VALUES ('primary', %s, %s)"
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, (password_hash, claimed_at))


def update_admin_password(password_hash, updated_at):
    sql = (
        "INSERT INTO `admin_config` (`id`, `password_hash`, `claimed_at`) "
        "VALUES ('primary', %s, %s) "
        "ON DUPLICATE KEY UPDATE `password_hash` = VALUES(`password_hash`), `claimed_at` = VALUES(`claimed_at`)"
    )
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, (password_hash, updated_at))


def delete_contact_message(msg_id):
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM `contact_messages` WHERE `id` = %s", (int(msg_id),))
            return cur.rowcount > 0


def upsert_alert_log(log_data):
    sql = """
        INSERT INTO `alert_logs`
            (`job_id`, `job_title`, `user_email`, `mobile_masked`, `provider`, `status`, `error`, `created_at`, `updated_at`)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
        ON DUPLICATE KEY UPDATE
            `job_title` = VALUES(`job_title`),
            `mobile_masked` = VALUES(`mobile_masked`),
            `provider` = VALUES(`provider`),
            `status` = VALUES(`status`),
            `error` = VALUES(`error`),
            `updated_at` = VALUES(`updated_at`)
    """
    params = (
        str(log_data.get("job_id") or "")[:100],
        str(log_data.get("job_title") or "")[:200],
        str(log_data.get("user_email") or "").strip().lower()[:190],
        str(log_data.get("mobile_masked") or "")[:32],
        str(log_data.get("provider") or "")[:40],
        str(log_data.get("status") or "")[:40],
        str(log_data.get("error") or "")[:255],
        str(log_data.get("created_at") or "")[:64],
        str(log_data.get("updated_at") or "")[:64],
    )
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, params)


def list_alert_logs(limit=100):
    safe_limit = max(1, min(int(limit), 500))
    sql = "SELECT * FROM `alert_logs` ORDER BY `updated_at` DESC LIMIT %s"
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, (safe_limit,))
            return list(cur.fetchall())


def log_audit_event(actor, action, target_type="", target_id="", details="", created_at=""):
    if not is_mysql_configured():
        return False
    sql = """
        INSERT INTO `audit_logs`
            (`actor`, `action`, `target_type`, `target_id`, `details`, `created_at`)
        VALUES (%s, %s, %s, %s, %s, %s)
    """
    params = (
        str(actor or "system").strip()[:120],
        str(action or "").strip()[:80],
        str(target_type or "").strip()[:60],
        str(target_id or "").strip()[:120],
        str(details or "").strip()[:500],
        str(created_at or "").strip()[:64],
    )
    try:
        with db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(sql, params)
        return True
    except Exception:
        return False


def list_audit_logs(limit=100):
    safe_limit = max(1, min(int(limit), 500))
    sql = "SELECT * FROM `audit_logs` ORDER BY `id` DESC LIMIT %s"
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, (safe_limit,))
            return list(cur.fetchall())


def insert_contact_message(name, email, subject, message, created_at):
    sql = (
        "INSERT INTO `contact_messages` (`name`, `email`, `subject`, `message`, `created_at`) "
        "VALUES (%s, %s, %s, %s, %s)"
    )
    params = (
        str(name or "").strip()[:120],
        str(email or "").strip().lower()[:190],
        str(subject or "").strip()[:160],
        str(message or "").strip()[:2000],
        str(created_at or "").strip()[:64],
    )
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, params)
            return cur.lastrowid


def list_contact_messages(limit=100):
    safe_limit = max(1, min(int(limit), 500))
    sql = "SELECT * FROM `contact_messages` ORDER BY `id` DESC LIMIT %s"
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, (safe_limit,))
            return list(cur.fetchall())


def ping_database():
    if not is_mysql_configured():
        return False, "MySQL environment variables are not configured."
    try:
        conn = _open_connection()
        try:
            with conn.cursor() as cur:
                cur.execute("SELECT 1 AS `ok`")
                row = cur.fetchone()
                return bool(row and row.get("ok") == 1), ""
        finally:
            conn.close()
    except Exception as exc:
        return False, f"Database connectivity check failed ({exc.__class__.__name__})."
