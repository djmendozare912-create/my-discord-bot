const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

const items = require("../shop/items");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("shop")
        .setDescription("View the server shop"),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setTitle("🛒 CLOVXX Shop")
            .setColor("Blurple")
            .setDescription("Use `/buy <item> <amount>` to purchase items.");

        for (const item of Object.values(items)) {
            embed.addFields({
                name: `${item.emoji} ${item.name}`,
                value: `**Buy:** 💰 ${item.buy}\n**Sell:** 💰 ${item.sell}\n\n${item.description}`,
                inline: true
            });
        }

        await interaction.reply({
            embeds: [embed]
        });
    }
};