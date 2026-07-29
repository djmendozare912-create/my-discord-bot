const {
    Events,
    ChannelType,
    PermissionFlagsBits,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    EmbedBuilder,
} = require("discord.js");

const db = require("../database/database");
const config = require("../config");

module.exports = {
    name: Events.InteractionCreate,

    async execute(interaction, client) {

        // =========================
        // Slash Commands
        // =========================
        if (interaction.isChatInputCommand()) {

            const command = client.commands.get(interaction.commandName);

            if (!command) return;

            try {
                await command.execute(interaction);
            } catch (error) {
                console.error(error);

                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp({
                        content: "❌ There was an error while executing this command.",
                        ephemeral: true,
                    });
                } else {
                    await interaction.reply({
                        content: "❌ There was an error while executing this command.",
                        ephemeral: true,
                    });
                }
            }

            return;
        }

        // =========================
        // Ignore non-buttons
        // =========================
        if (!interaction.isButton()) return;

        // =========================
        // CREATE TICKET
        // =========================
        if (interaction.customId === "create_ticket") {

            const existing = db.prepare(`
                SELECT *
                FROM tickets
                WHERE guild_id = ?
                AND user_id = ?
            `).get(
                interaction.guild.id,
                interaction.user.id
            );

            if (existing) {
                return interaction.reply({
                    content: "❌ You already have an open ticket.",
                    ephemeral: true
                });
            }

            try {

                const channel = await interaction.guild.channels.create({
                    name: `ticket-${interaction.user.username}`,
                    type: ChannelType.GuildText,
                    parent: config.ticketCategoryId,
                    permissionOverwrites: [
                        {
                            id: interaction.guild.roles.everyone.id,
                            deny: [PermissionFlagsBits.ViewChannel],
                        },
                        {
                            id: interaction.user.id,
                            allow: [
                                PermissionFlagsBits.ViewChannel,
                                PermissionFlagsBits.SendMessages,
                                PermissionFlagsBits.ReadMessageHistory,
                            ],
                        },
                        {
                            id: config.staffRoleId,
                            allow: [
                                PermissionFlagsBits.ViewChannel,
                                PermissionFlagsBits.SendMessages,
                                PermissionFlagsBits.ReadMessageHistory,
                            ],
                        },
                    ],
                });

                db.prepare(`
                    INSERT INTO tickets (
                        channel_id,
                        guild_id,
                        user_id,
                        claimed_by,
                        created_at
                    )
                    VALUES (?, ?, ?, NULL, ?)
                `).run(
                    channel.id,
                    interaction.guild.id,
                    interaction.user.id,
                    Date.now()
                );

                const embed = new EmbedBuilder()
                    .setColor("Blue")
                    .setTitle("🎟️ Support Ticket")
                    .setDescription(
                        `Welcome ${interaction.user}!\n\nA staff member will be with you shortly.\n\nPlease explain your issue.`
                    );

                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setCustomId("claim_ticket")
                        .setLabel("Claim")
                        .setEmoji("🙋")
                        .setStyle(ButtonStyle.Primary),

                    new ButtonBuilder()
                        .setCustomId("close_ticket")
                        .setLabel("Close")
                        .setEmoji("🔒")
                        .setStyle(ButtonStyle.Danger),

                    new ButtonBuilder()
                        .setCustomId("delete_ticket")
                        .setLabel("Delete")
                        .setEmoji("🗑️")
                        .setStyle(ButtonStyle.Secondary)
                );

                await channel.send({
                    embeds: [embed],
                    components: [row],
                });

                await interaction.reply({
                    content: `✅ Ticket created: ${channel}`,
                    ephemeral: true,
                });

            } catch (error) {
                console.error(error);

                if (!interaction.replied) {
                    await interaction.reply({
                        content: "❌ Failed to create ticket.",
                        ephemeral: true,
                    });
                }
            }

            return;
        }

        // =========================
        // CLAIM TICKET
        // =========================
        if (interaction.customId === "claim_ticket") {

            const ticket = db.prepare(`
                SELECT *
                FROM tickets
                WHERE channel_id = ?
            `).get(interaction.channel.id);

            if (!ticket) {
                return interaction.reply({
                    content: "❌ This isn't a valid ticket.",
                    ephemeral: true
                });
            }

            if (ticket.claimed_by) {
                return interaction.reply({
                    content: "❌ This ticket has already been claimed.",
                    ephemeral: true
                });
            }

            db.prepare(`
                UPDATE tickets
                SET claimed_by = ?
                WHERE channel_id = ?
            `).run(
                interaction.user.id,
                interaction.channel.id
            );

            await interaction.reply({
                content: `🙋 ${interaction.user} has claimed this ticket.`
            });

            return;
        }

        // =========================
        // CLOSE TICKET
        // =========================
        if (interaction.customId === "close_ticket") {

            const ticket = db.prepare(`
                SELECT *
                FROM tickets
                WHERE channel_id = ?
            `).get(interaction.channel.id);

            if (!ticket) {
                return interaction.reply({
                    content: "❌ This isn't a valid ticket.",
                    ephemeral: true
                });
            }

            await interaction.reply({
                content: "🔒 Closing ticket in 5 seconds..."
            });

            setTimeout(async () => {

                db.prepare(`
                    DELETE FROM tickets
                    WHERE channel_id = ?
                `).run(interaction.channel.id);

                await interaction.channel.delete().catch(console.error);

            }, 5000);

            return;
        }        // =========================
        // CLAIM TICKET
        // =========================
        if (interaction.customId === "claim_ticket") {

            const ticket = db.prepare(`
                SELECT *
                FROM tickets
                WHERE channel_id = ?
            `).get(interaction.channel.id);

            if (!ticket) {
                return interaction.reply({
                    content: "❌ This isn't a valid ticket.",
                    ephemeral: true
                });
            }

            if (ticket.claimed_by) {
                return interaction.reply({
                    content: "❌ This ticket has already been claimed.",
                    ephemeral: true
                });
            }

            db.prepare(`
                UPDATE tickets
                SET claimed_by = ?
                WHERE channel_id = ?
            `).run(
                interaction.user.id,
                interaction.channel.id
            );

            await interaction.reply({
                content: `🙋 ${interaction.user} has claimed this ticket.`
            });

            return;
        }

        // =========================
        // CLOSE TICKET
        // =========================
        if (interaction.customId === "close_ticket") {

            const ticket = db.prepare(`
                SELECT *
                FROM tickets
                WHERE channel_id = ?
            `).get(interaction.channel.id);

            if (!ticket) {
                return interaction.reply({
                    content: "❌ This isn't a valid ticket.",
                    ephemeral: true
                });
            }

            await interaction.reply({
                content: "🔒 Closing ticket in 5 seconds..."
            });

            setTimeout(async () => {

                db.prepare(`
                    DELETE FROM tickets
                    WHERE channel_id = ?
                `).run(interaction.channel.id);

                await interaction.channel.delete().catch(console.error);

            }, 5000);

            return;
        }

        // =========================
        // DELETE TICKET
        // =========================
        if (interaction.customId === "delete_ticket") {

            const ticket = db.prepare(`
                SELECT *
                FROM tickets
                WHERE channel_id = ?
            `).get(interaction.channel.id);

            if (!ticket) {
                return interaction.reply({
                    content: "❌ This isn't a valid ticket.",
                    ephemeral: true
                });
            }

            db.prepare(`
                DELETE FROM tickets
                WHERE channel_id = ?
            `).run(interaction.channel.id);

            await interaction.reply({
                content: "🗑️ Deleting ticket in 5 seconds..."
            });

            setTimeout(async () => {
                await interaction.channel.delete().catch(console.error);
            }, 5000);

            return;
        }

        // =========================
        // GIVEAWAY BUTTON
        // =========================
        if (interaction.customId === "giveaway_enter") {

            const giveaway = db.prepare(`
                SELECT *
                FROM giveaways
                WHERE message_id = ?
            `).get(interaction.message.id);

            if (!giveaway) {
                return interaction.reply({
                    content: "❌ This giveaway no longer exists.",
                    ephemeral: true
                });
            }

            if (giveaway.ended) {
                return interaction.reply({
                    content: "❌ This giveaway has already ended.",
                    ephemeral: true
                });
            }

            if (Date.now() >= giveaway.ends_at) {
                return interaction.reply({
                    content: "❌ This giveaway has already ended.",
                    ephemeral: true
                });
            }

            const alreadyEntered = db.prepare(`
                SELECT *
                FROM giveaway_entries
                WHERE message_id = ?
                AND user_id = ?
            `).get(
                interaction.message.id,
                interaction.user.id
            );

            if (alreadyEntered) {
                return interaction.reply({
                    content: "❌ You have already entered this giveaway.",
                    ephemeral: true
                });
            }

            db.prepare(`
                INSERT INTO giveaway_entries (
                    message_id,
                    user_id
                )
                VALUES (?, ?)
            `).run(
                interaction.message.id,
                interaction.user.id
            );

            await interaction.reply({
                content: "🎉 You have entered the giveaway!",
                ephemeral: true
            });

            return;
        }

    },
};