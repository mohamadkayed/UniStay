import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../models/message.dart';

// One message. Mine: black, on the right. Theirs: white with a border, on the left.
class MessageBubble extends StatelessWidget {
  final Message message;
  final bool isMine;

  const MessageBubble({super.key, required this.message, required this.isMine});

  @override
  Widget build(BuildContext context) {
    final radius = isMine
        ? const BorderRadius.only(
            topLeft: Radius.circular(18), topRight: Radius.circular(18), bottomLeft: Radius.circular(18), bottomRight: Radius.circular(4))
        : const BorderRadius.only(
            topLeft: Radius.circular(18), topRight: Radius.circular(18), bottomRight: Radius.circular(18), bottomLeft: Radius.circular(4));

    return Align(
      alignment: isMine ? Alignment.centerRight : Alignment.centerLeft,
      child: ConstrainedBox(
        constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.78),
        child: Column(
          crossAxisAlignment: isMine ? CrossAxisAlignment.end : CrossAxisAlignment.start,
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
              decoration: BoxDecoration(
                color: isMine ? AppColors.ink : AppColors.white,
                borderRadius: radius,
                border: isMine ? null : Border.all(color: AppColors.line),
              ),
              child: Text(message.text, style: AppText.body.copyWith(color: isMine ? AppColors.white : AppColors.ink)),
            ),
            const SizedBox(height: 4),
            Text(DateFormat('h:mm a').format(message.createdAt.toLocal()), style: AppText.tiny),
          ],
        ),
      ),
    );
  }
}
