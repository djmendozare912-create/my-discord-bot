const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("daily")
        .setDescription("Claim your daily reward"),

    async execute(interaction) {

        const now = Date.now();
        const cooldown = 24 * 60 * 60 * 1000;

        let user = db.prepare(`
            SELECT *
            FROM economy
            WHERE guild_id = ?
            AND user_id = ?
        `).get(
            interaction.guild.id,
            interaction.user.id
        );

        if (!user) {

            db.prepare(`
                INSERT INTO economy (
                    guild_id,
                    user_id,
                    wallet,
                    bank,
                    lastDaily,
                    lastWork
                )
                VALUES (?, ?, 0, 0, 0, 0)
            `).run(
                interaction.guild.id,
                interaction.user.id
            );

            user = {
                wallet: 0,
                bank: 0,
                lastDaily: 0,
                lastWork: 0
            };
        }

        if (now - user.lastDaily < cooldown) {

            const remaining = Math.ceil(
                (cooldown - (now - user.lastDaily)) / 1000 / 60
            );

            return interaction.reply({
                content: `⏳ You already claimed your daily reward. Try again in **${remaining} minute(s)**.`,
                ephemeral: true
            });
        }

        const reward = 1000;

        db.prepare(`
            UPDATE economy
            SET
                wallet = wallet + ?,
                lastDaily = ?
            WHERE guild_id = ?
            AND user_id = ?
        `).run(
            reward,
            now,
            interaction.guild.id,
            interaction.user.id
        );

        await interaction.reply(
            `💰 You claimed your daily reward of **$${reward.toLocaleString()}**!`
        );

    }
};