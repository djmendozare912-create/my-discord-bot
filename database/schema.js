module.exports = (db) => {

    db.exec(`
        CREATE TABLE IF NOT EXISTS guild_settings (
            guild_id TEXT PRIMARY KEY,

            welcome_channel TEXT,
            welcome_message TEXT,

            goodbye_channel TEXT,
            goodbye_message TEXT,

            join_logs_channel TEXT,
            leave_logs_channel TEXT,

            autorole_id TEXT,

            ticket_category TEXT,
            ticket_staff_role TEXT,

            level_channel TEXT
        );

        CREATE TABLE IF NOT EXISTS economy (
            guild_id TEXT NOT NULL,
            user_id TEXT NOT NULL,

            wallet INTEGER DEFAULT 0,
            bank INTEGER DEFAULT 0,

            lastDaily INTEGER DEFAULT 0,
            lastWork INTEGER DEFAULT 0,

            PRIMARY KEY (guild_id, user_id)
        );

        CREATE TABLE IF NOT EXISTS inventory (
            guild_id TEXT NOT NULL,
            user_id TEXT NOT NULL,
            item TEXT NOT NULL,
            amount INTEGER DEFAULT 1,

            PRIMARY KEY (guild_id, user_id, item)
        );

        CREATE TABLE IF NOT EXISTS tickets (
            channel_id TEXT PRIMARY KEY,
            guild_id TEXT NOT NULL,
            user_id TEXT NOT NULL,
            claimed_by TEXT,
            created_at INTEGER
        );

        CREATE TABLE IF NOT EXISTS giveaways (
            message_id TEXT PRIMARY KEY,
            channel_id TEXT NOT NULL,
            guild_id TEXT NOT NULL,
            prize TEXT NOT NULL,
            winners INTEGER NOT NULL,
            ends_at INTEGER NOT NULL,
            ended INTEGER DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS giveaway_entries (
            message_id TEXT NOT NULL,
            user_id TEXT NOT NULL,

            PRIMARY KEY (message_id, user_id)
        );

        CREATE TABLE IF NOT EXISTS invites (
            guild_id TEXT NOT NULL,
            user_id TEXT NOT NULL,
            invites INTEGER DEFAULT 0,

            PRIMARY KEY (guild_id, user_id)
        );

        CREATE TABLE IF NOT EXISTS invite_uses (
            guild_id TEXT NOT NULL,
            member_id TEXT PRIMARY KEY,
            inviter_id TEXT
        );

        CREATE TABLE IF NOT EXISTS reward_roles (
            guild_id TEXT NOT NULL,
            invites_required INTEGER NOT NULL,
            role_id TEXT NOT NULL,

            PRIMARY KEY (guild_id, invites_required)
        );

        CREATE TABLE IF NOT EXISTS partnership_settings (
            guild_id TEXT PRIMARY KEY,
            channel_id TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS levels (
            guild_id TEXT NOT NULL,
            user_id TEXT NOT NULL,

            xp INTEGER DEFAULT 0,
            level INTEGER DEFAULT 1,
            last_xp INTEGER DEFAULT 0,

            PRIMARY KEY (guild_id, user_id)
        );

        CREATE TABLE IF NOT EXISTS level_rewards (
            guild_id TEXT NOT NULL,
            level INTEGER NOT NULL,
            role_id TEXT NOT NULL,

            PRIMARY KEY (guild_id, level)
        );
    `);

    console.log("✅ Database schema loaded.");

};