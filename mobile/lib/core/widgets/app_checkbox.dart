import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_text.dart';

// Checkbox with a label next to it. The whole row is tappable (44px high at least).
class AppCheckbox extends StatelessWidget {
  final bool value;
  final ValueChanged<bool> onChanged;
  final Widget label;
  final String? errorText;

  const AppCheckbox({super.key, required this.value, required this.onChanged, required this.label, this.errorText});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        InkWell(
          onTap: () => onChanged(!value),
          child: ConstrainedBox(
            constraints: const BoxConstraints(minHeight: 44),
            child: Row(
              children: [
                SizedBox(
                  width: 24,
                  height: 24,
                  child: Checkbox(
                    value: value,
                    onChanged: (checked) => onChanged(checked ?? false),
                    activeColor: AppColors.ink,
                    side: const BorderSide(color: AppColors.inactive, width: 1.5),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(6)),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(child: label),
              ],
            ),
          ),
        ),
        if (errorText != null)
          Text(errorText!, style: AppText.small.copyWith(color: AppColors.redText)),
      ],
    );
  }
}
