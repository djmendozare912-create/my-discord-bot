const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("partner")
        .setDescription("Create a partnership advertisement")
        .addStringOption(option =>
            option
                .setName("server")
                .setDescription("Server name")
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName("description")
                .setDescription("Server description")
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName("invite")
                .setDescription("Discord invite")
                .setRequired(true)
        ),

    async execute(interaction) {

        const server = interaction.options.getString("server");
        const description = interaction.options.getString("description");
        const invite = interaction.options.getString("invite");

        const embed = new EmbedBuilder()
            .setColor("Blurple")
            .setTitle(`📢 ${server}`)
            .setDescription(description)
            .addFields({
                name: "🔗 Invite",
                value: invite
            })
            .setFooter({
                text: `Partnered by ${interaction.user.username}`
            });

        await interaction.reply({
            embeds: [embed]
        });
    }
};