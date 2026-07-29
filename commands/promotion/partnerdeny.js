const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("partnerdeny")
        .setDescription("Deny a partnership")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addUserOption(option =>
            option
                .setName("user")
                .setDescription("Partner owner")
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName("reason")
                .setDescription("Reason")
                .setRequired(false)
        ),

    async execute(interaction) {

        const user = interaction.options.getUser("user");
        const reason =
            interaction.options.getString("reason") || "No reason provided.";

        await interaction.reply({
            content: `❌ Partnership with **${user.username}** has been denied.`
        });

        try {
            await user.send(
                `❌ Your partnership with **${interaction.guild.name}** was denied.\n\nReason: ${reason}`
            );
        } catch {}

    }
};