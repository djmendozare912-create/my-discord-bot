const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("rank")
        .setDescription("View your level")
        .addUserOption(option =>
            option
                .setName("user")
                .setDescription("User")
                .setRequired(false)
        ),

    async execute(interaction) {

        const target =
            interaction.options.getUser("user") ||
            interaction.user;

        db.prepare(`
            INSERT INTO levels (
                guild_id,
                user_id,
                xp,
                level,
                last_xp
            )
            VALUES (?, ?, 0, 1, 0)
            ON CONFLICT(guild_id, user_id)
            DO NOTHING
        `).run(
            interaction.guild.id,
            target.id
        );

        const data = db.prepare(`
            SELECT *
            FROM levels
            WHERE guild_id = ?
            AND user_id = ?
        `).get(
            interaction.guild.id,
            target.id
        );

        const neededXP = data.level * 100;

        const embed = new EmbedBuilder()
            .setColor("Blue")
            .setTitle(`🏆 ${target.username}'s Rank`)
            .addFields(
                {
                    name: "Level",
                    value: data.level.toString(),
                    inline: true
                },
                {
                    name: "XP",
                    value: `${data.xp}/${neededXP}`,
                    inline: true
                }
            )
            .setThumbnail(target.displayAvatarURL());

        await interaction.reply({
            embeds: [embed]
        });

    }
};