import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_text.dart';

enum PillTone { neutral, green, amber, red, dark }

// A small colored label: "Pending", "Verified", "Rejected"...
class StatusPill extends StatelessWidget {
  final String text;
  final PillTone tone;
  final IconData? icon;

  const StatusPill({super.key, required this.text, this.tone = PillTone.neutral, this.icon});

  // Turns a request or listing status into a pill color
  factory StatusPill.fromStatus(String status) {
    switch (status) {
      case 'accepted':
      case 'approved':
        return StatusPill(text: _capitalize(status), tone: PillTone.green);
      case 'pending':
        return StatusPill(text: _capitalize(status), tone: PillTone.amber);
      case 'rejected':
        return StatusPill(text: _capitalize(status), tone: PillTone.red);
      default:
        return StatusPill(text: _capitalize(status));
    }
  }

  static String _capitalize(String text) => text.isEmpty ? text : text[0].toUpperCase() + text.substring(1);

  @override
  Widget build(BuildContext context) {
    final (Color background, Color foreground) = switch (tone) {
      PillTone.green => (AppColors.greenBg, AppColors.greenText),
      PillTone.amber => (AppColors.amberBg, AppColors.amberText),
      PillTone.red => (AppColors.redBg, AppColors.redText),
      PillTone.dark => (AppColors.ink, AppColors.white),
      PillTone.neutral => (AppColors.soft, AppColors.ink),
    };

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(color: background, borderRadius: BorderRadius.circular(999)),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null) ...[Icon(icon, size: 12, color: foreground), const SizedBox(width: 4)],
          Text(text, style: AppText.small.copyWith(color: foreground)),
        ],
      ),
    );
  }
}
