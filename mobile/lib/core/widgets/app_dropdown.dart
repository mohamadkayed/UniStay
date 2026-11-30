import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_text.dart';

// Same look as AppTextField. items: { value: text shown }
class AppDropdown extends StatelessWidget {
  final String label;
  final String? value;
  final Map<String, String> items;
  final ValueChanged<String?> onChanged;
  final String? hint;
  final String? errorText;

  const AppDropdown({
    super.key,
    required this.label,
    required this.value,
    required this.items,
    required this.onChanged,
    this.hint,
    this.errorText,
  });

  OutlineInputBorder _border(Color color) {
    return OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide(color: color));
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: AppText.caption.copyWith(color: AppColors.ink)),
        const SizedBox(height: 6),
        DropdownButtonFormField<String>(
          initialValue: value,
          isExpanded: true,
          onChanged: onChanged,
          style: AppText.body,
          icon: const Icon(Icons.keyboard_arrow_down, color: AppColors.muted),
          hint: hint == null ? null : Text(hint!, style: AppText.body.copyWith(color: AppColors.inactive)),
          items: items.entries.map((entry) => DropdownMenuItem(value: entry.key, child: Text(entry.value))).toList(),
          decoration: InputDecoration(
            filled: true,
            fillColor: AppColors.white,
            constraints: const BoxConstraints(minHeight: 50),
            contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
            border: _border(AppColors.line),
            enabledBorder: _border(AppColors.line),
            focusedBorder: _border(AppColors.ink),
            errorText: errorText,
            errorStyle: AppText.caption.copyWith(color: AppColors.redText),
          ),
        ),
      ],
    );
  }
}
