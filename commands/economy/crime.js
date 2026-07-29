const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("crime")
        .setDescription("Commit a crime for money"),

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

        const success = Math.random() < 0.6;

        if (success) {

            const reward = Math.floor(Math.random() * 901) + 100;

            db.prepare(`
                UPDATE economy
                SET wallet = wallet + ?
                WHERE guild_id = ?
                AND user_id = ?
            `).run(
                reward,
                interaction.guild.id,
                interaction.user.id
            );

            return interaction.reply(
                `💰 You successfully committed a crime and earned **$${reward.toLocaleString()}**.`
            );

        } else {

            const fine = Math.min(
                user.wallet,
                Math.floor(Math.random() * 401) + 100
            );

            db.prepare(`
                UPDATE economy
                SET wallet = wallet - ?
                WHERE guild_id = ?
                AND user_id = ?
            `).run(
                fine,
                interaction.guild.id,
                interaction.user.id
            );

            return interaction.reply(
                `🚔 You got caught and paid a **$${fine.toLocaleString()}** fine.`
            );
        }

    }
};