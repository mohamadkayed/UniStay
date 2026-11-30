import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';

// One line of the profile menu: icon, text and a chevron. isDanger makes it red (Log out).
class MenuRow extends StatelessWidget {
  final IconData icon;
  final String text;
  final VoidCallback onTap;
  final bool isDanger;

  const MenuRow({super.key, required this.icon, required this.text, required this.onTap, this.isDanger = false});

  @override
  Widget build(BuildContext context) {
    final color = isDanger ? AppColors.redText : AppColors.ink;
    return InkWell(
      onTap: onTap,
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: 56),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Row(
            children: [
              Icon(icon, size: 20, color: color),
              const SizedBox(width: 14),
              Expanded(child: Text(text, style: AppText.body.copyWith(color: color))),
              if (!isDanger) const Icon(Icons.chevron_right, color: AppColors.inactive),
            ],
          ),
        ),
      ),
    );
  }
}
