import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';

// A tappable number with a small label ("3 · Saved homes")
class StatTile extends StatelessWidget {
  final String value;
  final String label;
  final VoidCallback onTap;

  const StatTile({super.key, required this.value, required this.label, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Material(
      color: AppColors.white,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: const BorderSide(color: AppColors.line),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(value, style: AppText.title),
              const SizedBox(height: 2),
              Text(label, style: AppText.caption),
            ],
          ),
        ),
      ),
    );
  }
}
