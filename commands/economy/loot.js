const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("loot")
        .setDescription("Loot an abandoned building."),

    async execute(interaction) {

        const chance = Math.random();

        if (chance < 0.15) {

            db.prepare(`
                INSERT INTO inventory
                (guild_id,user_id,item,amount)
                VALUES (?,?,?,1)
                ON CONFLICT(guild_id,user_id,item)
                DO UPDATE SET amount = amount + 1
            `).run(
                interaction.guild.id,
                interaction.user.id,
                "crate"
            );

            return interaction.reply(
                "📦 You found a **Crate!** Use **/opencrate** to open it."
            );
        }

        const reward = Math.floor(Math.random() * 551) + 150;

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
            `💰 You looted an abandoned building and found **$${reward.toLocaleString()}**!`
        );
    }
};