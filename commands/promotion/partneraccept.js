const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("partneraccept")
        .setDescription("Accept a partnership")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addUserOption(option =>
            option
                .setName("user")
                .setDescription("Partner owner")
                .setRequired(true)
        ),

    async execute(interaction) {

        const user = interaction.options.getUser("user");

        await interaction.reply({
            content: `✅ Partnership with **${user.username}** has been accepted.`
        });

        try {
            await user.send(
                `🎉 Your partnership with **${interaction.guild.name}** has been accepted!`
            );
        } catch {}

    }
};