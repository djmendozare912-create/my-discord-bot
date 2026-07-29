const { Events, EmbedBuilder } = require("discord.js");

const db = require("../database/database");

module.exports = {
    name: Events.GuildMemberRemove,

    async execute(member) {

        // ============================
        // Guild Settings
        // ============================

        const settings = db.prepare(`
            SELECT
                goodbye_channel,
                goodbye_message,
                leave_logs_channel
            FROM guild_settings
            WHERE guild_id = ?
        `).get(member.guild.id);

        if (!settings) return;

        // ============================
        // Goodbye Message
        // ============================

        if (settings.goodbye_channel) {

            const channel = member.guild.channels.cache.get(
                settings.goodbye_channel
            );

            if (channel) {

                let message =
                    settings.goodbye_message ||
                    "👋 Goodbye **{user}**. We'll miss you in **{server}**!";

                message = message
                    .replace("{user}", member.user.tag)
                    .replace("{server}", member.guild.name);

                const embed = new EmbedBuilder()
                    .setColor("Red")
                    .setTitle("👋 Goodbye!")
                    .setDescription(message)
                    .setThumbnail(member.user.displayAvatarURL());

                channel.send({
                    embeds: [embed]
                }).catch(() => {});
            }
        }

        // ============================
        // Leave Logs
        // ============================

        if (settings.leave_logs_channel) {

            const logChannel = member.guild.channels.cache.get(
                settings.leave_logs_channel
            );

            if (logChannel) {

                const embed = new EmbedBuilder()
                    .setColor("Red")
                    .setTitle("📤 Member Left")
                    .setDescription(`${member.user.tag} left the server.`)
                    .addFields(
                        {
                            name: "User ID",
                            value: member.id
                        }
                    )
                    .setThumbnail(member.user.displayAvatarURL());

                logChannel.send({
                    embeds: [embed]
                }).catch(() => {});
            }
        }

    }
};