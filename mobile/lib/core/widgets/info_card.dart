import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_text.dart';

// Gray card with a small icon and a short note. dotColor shows a colored dot instead of the icon.
class InfoCard extends StatelessWidget {
  final String text;
  final IconData? icon;
  final Color? dotColor;

  const InfoCard({super.key, required this.text, this.icon, this.dotColor});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: AppColors.soft, borderRadius: BorderRadius.circular(16)),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (dotColor != null)
            Padding(
              padding: const EdgeInsets.only(top: 5, right: 12),
              child: Container(width: 8, height: 8, decoration: BoxDecoration(color: dotColor, shape: BoxShape.circle)),
            )
          else if (icon != null)
            Padding(
              padding: const EdgeInsets.only(right: 12),
              child: Icon(icon, size: 20, color: AppColors.ink),
            ),
          Expanded(child: Text(text, style: AppText.caption.copyWith(height: 1.4))),
        ],
      ),
    );
  }
}
