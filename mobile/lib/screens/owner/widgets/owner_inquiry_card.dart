import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/utils/text_helpers.dart';
import '../../../core/widgets/app_card.dart';
import '../../../core/widgets/status_pill.dart';
import '../../../models/inquiry.dart';

// One conversation in the owner's inbox: the student, the listing, the last message and a status pill
class OwnerInquiryCard extends StatelessWidget {
  final Inquiry inquiry;
  final VoidCallback onTap;

  const OwnerInquiryCard({super.key, required this.inquiry, required this.onTap});

  StatusPill get _pill {
    if (inquiry.isAnswered) return const StatusPill(text: 'Answered', tone: PillTone.green);
    if (inquiry.unreadCount > 0) return const StatusPill(text: 'New', tone: PillTone.dark);
    final days = daysAgo(inquiry.createdAt) < 1 ? 1 : daysAgo(inquiry.createdAt);
    return StatusPill(text: days == 1 ? 'Waiting 1 day' : 'Waiting $days days', tone: PillTone.amber);
  }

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
            child: Text(initialsOf(inquiry.studentName), style: AppText.caption.copyWith(color: AppColors.ink)),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(child: Text(inquiry.studentName, style: AppText.body.copyWith(fontWeight: FontWeight.w600), maxLines: 1, overflow: TextOverflow.ellipsis)),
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
                _pill,
              ],
            ),
          ),
        ],
      ),
    );
  }
}
