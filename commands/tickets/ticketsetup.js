const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("ticketsetup")
        .setDescription("Configure the ticket system")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)

        .addChannelOption(option =>
            option
                .setName("category")
                .setDescription("Category where tickets will be created")
                .setRequired(true)
        )

        .addRoleOption(option =>
            option
                .setName("staff")
                .setDescription("Staff role that can access tickets")
                .setRequired(true)
        ),

    async execute(interaction) {

        const category = interaction.options.getChannel("category");
        const staffRole = interaction.options.getRole("staff");

        db.prepare(`
            INSERT INTO guild_settings (
                guild_id,
                ticket_category,
                ticket_staff_role
            )
            VALUES (?, ?, ?)
            ON CONFLICT(guild_id)
            DO UPDATE SET
                ticket_category = excluded.ticket_category,
                ticket_staff_role = excluded.ticket_staff_role
        `).run(
            interaction.guild.id,
            category.id,
            staffRole.id
        );

        await interaction.reply({
            content: "✅ Ticket system configured successfully."
        });

    }
};