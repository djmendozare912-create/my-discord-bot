const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("search")
        .setDescription("Search random places for money."),

    async execute(interaction) {

        const places = [
            "trash can",
            "abandoned house",
            "park",
            "attic",
            "old backpack",
            "couch cushions",
            "locker",
            "car"
        ];

        const place = places[Math.floor(Math.random() * places.length)];
        const money = Math.floor(Math.random() * 451) + 50;

        db.prepare(`
            UPDATE economy
            SET wallet = wallet + ?
            WHERE guild_id = ?
            AND user_id = ?
        `).run(
            money,
            interaction.guild.id,
            interaction.user.id
        );

        await interaction.reply(
            `🔎 You searched a **${place}** and found **$${money.toLocaleString()}**!`
        );
    }
};