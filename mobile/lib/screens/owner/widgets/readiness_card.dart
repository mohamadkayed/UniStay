import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';

// One line of "Ready to submit". stepToFix is the form step (0-based) where the owner can fix it.
class ReadinessItem {
  final String text;
  final bool isDone;
  final int stepToFix;
  const ReadinessItem(this.text, this.isDone, this.stepToFix);
}

// Green check rows for what is done, red rows with a "Fix" link for what is missing
class ReadinessCard extends StatelessWidget {
  final List<ReadinessItem> items;
  final ValueChanged<int> onFix;

  const ReadinessCard({super.key, required this.items, required this.onFix});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.line)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Ready to submit', style: AppText.heading),
          const SizedBox(height: 8),
          for (final item in items)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 2),
              child: Row(
                children: [
                  Icon(item.isDone ? Icons.check_circle : Icons.cancel, size: 20, color: item.isDone ? AppColors.greenText : AppColors.redText),
                  const SizedBox(width: 10),
                  Expanded(child: Text(item.text, style: AppText.body.copyWith(color: item.isDone ? AppColors.ink : AppColors.redText))),
                  if (!item.isDone) TextButton(onPressed: () => onFix(item.stepToFix), style: TextButton.styleFrom(minimumSize: const Size(44, 44)), child: const Text('Fix')),
                ],
              ),
            ),
        ],
      ),
    );
  }
}
