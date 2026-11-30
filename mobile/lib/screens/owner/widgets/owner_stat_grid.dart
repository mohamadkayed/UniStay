import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';

// The 2x2 numbers of the dashboard. The last tile (pending approval) is black.
class OwnerStatGrid extends StatelessWidget {
  final int views;
  final int saves;
  final int inquiries;
  final int waitingInquiries;
  final int pendingListings;

  const OwnerStatGrid({
    super.key,
    required this.views,
    required this.saves,
    required this.inquiries,
    required this.waitingInquiries,
    required this.pendingListings,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Row(children: [
          Expanded(child: _tile('Total views', NumberFormat('#,##0').format(views), 'All your listings')),
          const SizedBox(width: 12),
          Expanded(child: _tile('Saves', '$saves', 'Students who saved a home')),
        ]),
        const SizedBox(height: 12),
        Row(children: [
          Expanded(child: _tile('Inquiries', '$inquiries', '$waitingInquiries waiting for a reply')),
          const SizedBox(width: 12),
          Expanded(child: _tile('Pending approval', '$pendingListings', 'Usually reviewed in 24 h', isDark: true)),
        ]),
      ],
    );
  }

  Widget _tile(String label, String value, String subText, {bool isDark = false}) {
    final main = isDark ? AppColors.white : AppColors.ink;
    final muted = isDark ? AppColors.onDarkMuted : AppColors.muted;
    return Container(
      padding: const EdgeInsets.all(16),
      constraints: const BoxConstraints(minHeight: 118),
      decoration: BoxDecoration(
        color: isDark ? AppColors.ink : AppColors.white,
        borderRadius: BorderRadius.circular(16),
        border: isDark ? null : Border.all(color: AppColors.line),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label.toUpperCase(), style: AppText.label.copyWith(color: muted)),
          const SizedBox(height: 8),
          Text(value, style: AppText.title.copyWith(color: main)),
          const SizedBox(height: 4),
          Text(subText, style: AppText.small.copyWith(color: muted)),
        ],
      ),
    );
  }
}
