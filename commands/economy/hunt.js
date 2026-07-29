const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("hunt")
        .setDescription("Go hunting for rewards."),

    async execute(interaction) {

        const reward = Math.floor(Math.random() * 601) + 200;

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
            `🏹 You hunted some animals and earned **$${reward.toLocaleString()}**!`
        );
    }
};