import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/utils/text_helpers.dart';
import '../../../models/notification_item.dart';

// One notification: colored icon tile, title, time, text and an optional small button.
// Unread = white card. Read = paper background.
class NotificationCard extends StatelessWidget {
  final NotificationItem item;
  final String? actionText;
  final VoidCallback onTap;
  final VoidCallback? onAction;

  const NotificationCard({super.key, required this.item, required this.onTap, this.actionText, this.onAction});

  // type -> icon and its two colors
  (IconData, Color, Color) get _look {
    switch (item.type) {
      case 'dorm_available':
      case 'availability_reminder':
      case 'listing_approved':
        return (Icons.home_outlined, AppColors.greenBg, AppColors.greenText);
      case 'price_drop':
        return (Icons.trending_down, AppColors.amberBg, AppColors.amberText);
      case 'review_reply':
        return (Icons.star_outline, AppColors.soft, AppColors.ink);
      case 'system':
        return (Icons.flag_outlined, AppColors.soft, AppColors.ink);
      case 'listing_rejected':
        return (Icons.home_outlined, AppColors.redBg, AppColors.redText);
      default:
        return (Icons.chat_bubble_outline, AppColors.soft, AppColors.ink);
    }
  }

  @override
  Widget build(BuildContext context) {
    final (icon, background, foreground) = _look;
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: item.isRead ? AppColors.paper : AppColors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppColors.line),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              width: 38,
              height: 38,
              decoration: BoxDecoration(color: background, borderRadius: BorderRadius.circular(10)),
              child: Icon(icon, size: 20, color: foreground),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          item.title,
                          style: AppText.body.copyWith(fontWeight: item.isRead ? FontWeight.w500 : FontWeight.w600),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Text(shortTime(item.createdAt), style: AppText.small),
                      if (!item.isRead) ...[
                        const SizedBox(width: 6),
                        Container(width: 8, height: 8, decoration: const BoxDecoration(color: AppColors.ink, shape: BoxShape.circle)),
                      ],
                    ],
                  ),
                  if (item.message.isNotEmpty) ...[
                    const SizedBox(height: 2),
                    Text(item.message, style: AppText.caption.copyWith(height: 1.4), maxLines: 3, overflow: TextOverflow.ellipsis),
                  ],
                  if (actionText != null) ...[
                    const SizedBox(height: 8),
                    OutlinedButton(
                      onPressed: onAction,
                      style: OutlinedButton.styleFrom(
                        minimumSize: const Size(44, 36),
                        padding: const EdgeInsets.symmetric(horizontal: 14),
                        foregroundColor: AppColors.ink,
                        side: const BorderSide(color: AppColors.line),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
                      ),
                      child: Text(actionText!, style: AppText.caption.copyWith(color: AppColors.ink)),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
