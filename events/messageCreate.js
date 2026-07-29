const { Events } = require("discord.js");
const db = require("../database/database");

module.exports = {
    name: Events.MessageCreate,

    async execute(message) {

        if (!message.guild) return;
        if (message.author.bot) return;

        const cooldown = 60000; // 60 seconds
        const now = Date.now();

        db.prepare(`
            INSERT INTO levels (
                guild_id,
                user_id,
                xp,
                level,
                last_xp
            )
            VALUES (?, ?, 0, 1, 0)
            ON CONFLICT(guild_id, user_id)
            DO NOTHING
        `).run(
            message.guild.id,
            message.author.id
        );

        const user = db.prepare(`
            SELECT *
            FROM levels
            WHERE guild_id = ?
            AND user_id = ?
        `).get(
            message.guild.id,
            message.author.id
        );

        if (now - user.last_xp < cooldown) return;

        const gainedXP = Math.floor(Math.random() * 11) + 15;

        let xp = user.xp + gainedXP;
        let level = user.level;

        const needed = level * 100;

        if (xp >= needed) {
            xp -= needed;
            level++;

            const settings = db.prepare(`
                SELECT level_channel
                FROM guild_settings
                WHERE guild_id = ?
            `).get(message.guild.id);

            const channelId = settings?.level_channel;

            if (channelId) {

                const channel = message.guild.channels.cache.get(channelId);

                if (channel) {
                    channel.send(
                        `🎉 Congratulations ${message.author}! You reached **Level ${level}**!`
                    ).catch(() => {});
                }
            }

            const rewards = db.prepare(`
                SELECT role_id
                FROM level_rewards
                WHERE guild_id = ?
                AND level = ?
            `).all(
                message.guild.id,
                level
            );

            for (const reward of rewards) {

                const role = message.guild.roles.cache.get(reward.role_id);

                if (role) {
                    await message.member.roles.add(role).catch(() => {});
                }
            }
        }

        db.prepare(`
            UPDATE levels
            SET
                xp = ?,
                level = ?,
                last_xp = ?
            WHERE guild_id = ?
            AND user_id = ?
        `).run(
            xp,
            level,
            now,
            message.guild.id,
            message.author.id
        );

    }
};