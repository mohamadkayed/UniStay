import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/utils/text_helpers.dart';
import '../../../core/widgets/app_card.dart';
import '../../../core/widgets/status_pill.dart';
import '../../../models/inquiry.dart';

// One conversation in the list: avatar, owner, time, listing, last message, status
class InquiryCard extends StatelessWidget {
  final Inquiry inquiry;
  final VoidCallback onTap;

  const InquiryCard({super.key, required this.inquiry, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final isUnread = inquiry.unreadCount > 0;
    final last = inquiry.lastMessage;

    return AppCard(
      onTap: onTap,
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CircleAvatar(
            radius: 22,
            backgroundColor: AppColors.soft,
            child: Text(initialsOf(inquiry.dorm.ownerName), style: AppText.caption.copyWith(color: AppColors.ink)),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(inquiry.dorm.ownerName, style: AppText.body.copyWith(fontWeight: FontWeight.w600), maxLines: 1, overflow: TextOverflow.ellipsis),
                    ),
                    if (last != null) Text(shortTime(last.createdAt), style: AppText.small),
                    if (isUnread) ...[
                      const SizedBox(width: 6),
                      Container(width: 8, height: 8, decoration: const BoxDecoration(color: AppColors.ink, shape: BoxShape.circle)),
                    ],
                  ],
                ),
                const SizedBox(height: 2),
                Text(inquiry.dorm.title, style: AppText.caption, maxLines: 1, overflow: TextOverflow.ellipsis),
                const SizedBox(height: 6),
                Text(
                  last?.text ?? '',
                  style: AppText.body.copyWith(fontWeight: isUnread ? FontWeight.w600 : FontWeight.w400),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 8),
                inquiry.isAnswered
                    ? const StatusPill(text: 'Answered', tone: PillTone.green)
                    : const StatusPill(text: 'Waiting for reply', tone: PillTone.amber),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
