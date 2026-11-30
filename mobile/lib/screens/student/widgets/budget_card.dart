import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';

// Black card with the student's budget and a white "Calculator" button
class BudgetCard extends StatelessWidget {
  final String budgetText; // "Up to $500"
  final String detailText; // "Single room · near AUB · total cost"
  final VoidCallback? onCalculatorTap; // null = no home to calculate yet

  const BudgetCard({super.key, required this.budgetText, required this.detailText, this.onCalculatorTap});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(color: AppColors.ink, borderRadius: BorderRadius.circular(18)),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('YOUR BUDGET', style: AppText.label.copyWith(color: AppColors.onDarkMuted)),
                const SizedBox(height: 6),
                Text(budgetText, style: AppText.title.copyWith(color: AppColors.white)),
                const SizedBox(height: 4),
                Text(detailText, style: AppText.caption.copyWith(color: AppColors.onDarkMuted)),
              ],
            ),
          ),
          const SizedBox(width: 12),
          SizedBox(
            height: 44,
            child: ElevatedButton(
              onPressed: onCalculatorTap,
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.white,
                foregroundColor: AppColors.ink,
                disabledBackgroundColor: AppColors.white.withValues(alpha: 0.4),
                elevation: 0,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
              child: Text('Calculator', style: AppText.caption.copyWith(color: AppColors.ink, fontWeight: FontWeight.w600)),
            ),
          ),
        ],
      ),
    );
  }
}
