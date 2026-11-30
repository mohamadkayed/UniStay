import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';

// The amber card: some live listings were not confirmed for 30 days
class AvailabilityAlert extends StatelessWidget {
  final int count;
  final String detail;
  final VoidCallback onConfirm;

  const AvailabilityAlert({super.key, required this.count, required this.detail, required this.onConfirm});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: AppColors.amberBg, borderRadius: BorderRadius.circular(16)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Icon(Icons.calendar_today_outlined, size: 20, color: AppColors.amberText),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      count == 1 ? '1 listing needs an availability check' : '$count listings need an availability check',
                      style: AppText.body.copyWith(fontWeight: FontWeight.w600, color: AppColors.amberText),
                    ),
                    const SizedBox(height: 2),
                    Text(detail, style: AppText.caption.copyWith(color: AppColors.amberText)),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          ElevatedButton(
            onPressed: onConfirm,
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.ink,
              foregroundColor: AppColors.white,
              minimumSize: const Size(44, 44),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
            ),
            child: const Text('Confirm now'),
          ),
        ],
      ),
    );
  }
}
