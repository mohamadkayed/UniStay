import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';

// 3 steps in a row: Account created (done, black), Verify email (current, amber), Log in (next, gray)
class VerificationSteps extends StatelessWidget {
  const VerificationSteps({super.key});

  @override
  Widget build(BuildContext context) {
    return const Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Expanded(child: _Step(label: 'Account created', background: AppColors.ink, foreground: AppColors.white, icon: Icons.check)),
        Expanded(child: _Step(label: 'Verify email', background: AppColors.amberBg, foreground: AppColors.amberText, number: '2', isCurrent: true)),
        Expanded(child: _Step(label: 'Log in', background: AppColors.soft, foreground: AppColors.inactive, number: '3')),
      ],
    );
  }
}

class _Step extends StatelessWidget {
  final String label;
  final Color background;
  final Color foreground;
  final IconData? icon;
  final String? number;
  final bool isCurrent;

  const _Step({
    required this.label,
    required this.background,
    required this.foreground,
    this.icon,
    this.number,
    this.isCurrent = false,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Container(
          width: 32,
          height: 32,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: background,
            shape: BoxShape.circle,
            border: isCurrent ? Border.all(color: AppColors.amberText, width: 1.5) : null,
          ),
          child: icon != null
              ? Icon(icon, size: 16, color: foreground)
              : Text(number ?? '', style: AppText.caption.copyWith(color: foreground)),
        ),
        const SizedBox(height: 8),
        Text(
          label,
          textAlign: TextAlign.center,
          style: AppText.small.copyWith(color: isCurrent || icon != null ? AppColors.ink : AppColors.inactive),
        ),
      ],
    );
  }
}
