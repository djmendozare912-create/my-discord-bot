const { Events, EmbedBuilder } = require("discord.js");

const db = require("../database/database");

module.exports = {
    name: Events.GuildMemberAdd,

    async execute(member) {

        // ============================
        // Guild Settings
        // ============================

        const settings = db.prepare(`
            SELECT
                autorole_id,
                welcome_channel,
                welcome_message,
                join_logs_channel
            FROM guild_settings
            WHERE guild_id = ?
        `).get(member.guild.id);

        if (!settings) return;

        // ============================
        // Auto Role
        // ============================

        if (settings.autorole_id) {

            const role = member.guild.roles.cache.get(settings.autorole_id);

            if (role) {
                await member.roles.add(role).catch(() => {});
            }
        }

        // ============================
        // Welcome Message
        // ============================

        if (settings.welcome_channel) {

            const channel = member.guild.channels.cache.get(settings.welcome_channel);

            if (channel) {

                let message =
                    settings.welcome_message ||
                    "👋 Welcome {user} to **{server}**!";

                message = message
                    .replace("{user}", `${member}`)
                    .replace("{server}", member.guild.name);

                const embed = new EmbedBuilder()
                    .setColor("Green")
                    .setTitle("🎉 Welcome!")
                    .setDescription(message)
                    .setThumbnail(member.user.displayAvatarURL());

                channel.send({
                    embeds: [embed]
                }).catch(() => {});
            }
        }

        // ============================
        // Join Logs
        // ============================

        if (settings.join_logs_channel) {

            const logChannel = member.guild.channels.cache.get(settings.join_logs_channel);

            if (logChannel) {

                const embed = new EmbedBuilder()
                    .setColor("Blue")
                    .setTitle("📥 Member Joined")
                    .setDescription(`${member.user.tag} joined the server.`)
                    .addFields(
                        {
                            name: "User ID",
                            value: member.id
                        },
                        {
                            name: "Account Created",
                            value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`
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