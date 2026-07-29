const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("inventory")
        .setDescription("View your inventory"),

    async execute(interaction) {

        const items = db.prepare(`
            SELECT item, amount
            FROM inventory
            WHERE guild_id = ?
            AND user_id = ?
            ORDER BY item ASC
        `).all(
            interaction.guild.id,
            interaction.user.id
        );

        const embed = new EmbedBuilder()
            .setColor("Blue")
            .setTitle(`🎒 ${interaction.user.username}'s Inventory`)
            .setDescription(
                items.length
                    ? items
                        .map((item, i) =>
                            `${i + 1}. **${item.item}** ×${item.amount}`
                        )
                        .join("\n")
                    : "Your inventory is empty."
            );

        await interaction.reply({
            embeds: [embed]
        });

    }
};