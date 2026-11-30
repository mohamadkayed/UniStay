import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/app_chip.dart';
import '../../../models/search_filters.dart';

// A row of black chips, one per active filter (tap = remove it), and "Clear all"
class ActiveFilterChips extends StatelessWidget {
  final List<FilterChipInfo> chips;
  final ValueChanged<String> onRemove;
  final VoidCallback onClearAll;

  const ActiveFilterChips({super.key, required this.chips, required this.onRemove, required this.onClearAll});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 44,
      child: ListView(
        scrollDirection: Axis.horizontal,
        children: [
          for (final chip in chips) ...[
            AppChip(text: '${chip.label}  ✕', isSelected: true, onTap: () => onRemove(chip.id)),
            const SizedBox(width: 8),
          ],
          TextButton(
            onPressed: onClearAll,
            child: Text('Clear all', style: AppText.caption.copyWith(color: AppColors.ink, decoration: TextDecoration.underline)),
          ),
        ],
      ),
    );
  }
}
