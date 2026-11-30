import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';

// The big average on the left, and one bar per category on the right
class ReviewsSummaryCard extends StatelessWidget {
  final Map<String, dynamic> summary; // average, count, cleanliness, value, owner, location

  const ReviewsSummaryCard({super.key, required this.summary});

  static const _categories = {'cleanliness': 'Cleanliness', 'value': 'Value', 'owner': 'Owner', 'location': 'Location'};

  @override
  Widget build(BuildContext context) {
    final average = (summary['average'] as num?)?.toDouble();
    final count = (summary['count'] ?? 0) as int;
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.line)),
      child: Row(
        children: [
          Column(
            children: [
              Text(average == null ? '—' : average.toStringAsFixed(1), style: AppText.display),
              Text(count == 1 ? '1 review' : '$count reviews', style: AppText.caption),
            ],
          ),
          const SizedBox(width: 20),
          Expanded(
            child: Column(
              children: [
                for (final category in _categories.entries) _bar(category.value, (summary[category.key] as num?)?.toDouble()),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _bar(String name, double? value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 3),
      child: Row(
        children: [
          SizedBox(width: 74, child: Text(name, style: AppText.small)),
          Expanded(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(999),
              child: LinearProgressIndicator(value: (value ?? 0) / 5, minHeight: 6, color: AppColors.ink, backgroundColor: AppColors.line),
            ),
          ),
          const SizedBox(width: 8),
          SizedBox(width: 28, child: Text(value == null ? '—' : value.toStringAsFixed(1), textAlign: TextAlign.right, style: AppText.small.copyWith(color: AppColors.ink))),
        ],
      ),
    );
  }
}
