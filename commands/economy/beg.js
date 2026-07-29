const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("beg")
        .setDescription("Beg strangers for money"),

    async execute(interaction) {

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

        const amount = Math.floor(Math.random() * 91) + 10;

        db.prepare(`
            UPDATE economy
            SET wallet = wallet + ?
            WHERE guild_id = ?
            AND user_id = ?
        `).run(
            amount,
            interaction.guild.id,
            interaction.user.id
        );

        await interaction.reply(
            `🙏 Someone felt bad for you and gave you **$${amount.toLocaleString()}**.`
        );

    }
};