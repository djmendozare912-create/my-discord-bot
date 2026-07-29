const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("opencrate")
        .setDescription("Open a crate if you have one."),

    async execute(interaction) {

        const crate = db.prepare(`
            SELECT amount
            FROM inventory
            WHERE guild_id = ?
            AND user_id = ?
            AND item = ?
        `).get(
            interaction.guild.id,
            interaction.user.id,
            "crate"
        );

        if (!crate || crate.amount < 1) {
            return interaction.reply({
                content: "📦 You don't have any crates.",
                ephemeral: true
            });
        }

        db.prepare(`
            UPDATE inventory
            SET amount = amount - 1
            WHERE guild_id = ?
            AND user_id = ?
            AND item = ?
        `).run(
            interaction.guild.id,
            interaction.user.id,
            "crate"
        );

        const reward = Math.floor(Math.random() * 3001) + 500;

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

        await interaction.reply(
            `📦 You opened a crate and found **$${reward.toLocaleString()}**!`
        );
    }
};