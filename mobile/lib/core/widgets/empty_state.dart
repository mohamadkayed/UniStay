import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_text.dart';
import 'primary_button.dart';

// Shown when a list has nothing yet: icon in a circle, title, text and an optional button
class EmptyState extends StatelessWidget {
  final IconData icon;
  final String title;
  final String text;
  final String? buttonText;
  final VoidCallback? onButtonPressed;

  const EmptyState({
    super.key,
    required this.icon,
    required this.title,
    required this.text,
    this.buttonText,
    this.onButtonPressed,
  });

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 72,
              height: 72,
              decoration: const BoxDecoration(color: AppColors.soft, shape: BoxShape.circle),
              child: Icon(icon, size: 30, color: AppColors.ink),
            ),
            const SizedBox(height: 20),
            Text(title, style: AppText.heading, textAlign: TextAlign.center),
            const SizedBox(height: 8),
            Text(text, style: AppText.body.copyWith(color: AppColors.muted), textAlign: TextAlign.center),
            if (buttonText != null) ...[
              const SizedBox(height: 24),
              PrimaryButton(text: buttonText!, onPressed: onButtonPressed),
            ],
          ],
        ),
      ),
    );
  }
}
