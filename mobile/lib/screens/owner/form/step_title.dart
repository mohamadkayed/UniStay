import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';

// The title and the sub text at the top of every step
class StepTitle extends StatelessWidget {
  final String title;
  final String subText;

  const StepTitle(this.title, this.subText, {super.key});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: AppText.titleMedium),
          const SizedBox(height: 4),
          Text(subText, style: AppText.body.copyWith(color: AppColors.muted)),
        ],
      ),
    );
  }
}

// A small red text under a field or a group (for errors that have no input of their own)
class FieldError extends StatelessWidget {
  final String? text;
  const FieldError(this.text, {super.key});

  @override
  Widget build(BuildContext context) {
    if (text == null) return const SizedBox.shrink();
    return Padding(padding: const EdgeInsets.only(top: 6), child: Text(text!, style: AppText.caption.copyWith(color: AppColors.redText)));
  }
}
