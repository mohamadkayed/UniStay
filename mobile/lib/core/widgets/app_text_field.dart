import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_text.dart';

// Label above, 50px white field with a border. prefixText is for things like "+961" or "$".
class AppTextField extends StatelessWidget {
  final String label;
  final TextEditingController? controller;
  final String? hint;
  final String? prefixText;
  final Widget? suffixIcon;
  final String? errorText; // shown under the field
  final bool obscureText;
  final TextInputType? keyboardType;
  final int maxLines;
  final ValueChanged<String>? onChanged;

  const AppTextField({
    super.key,
    required this.label,
    this.controller,
    this.hint,
    this.prefixText,
    this.suffixIcon,
    this.errorText,
    this.obscureText = false,
    this.keyboardType,
    this.maxLines = 1,
    this.onChanged,
  });

  OutlineInputBorder _border(Color color) {
    return OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide(color: color));
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (label.isNotEmpty) ...[
          Text(label, style: AppText.caption.copyWith(color: AppColors.ink)),
          const SizedBox(height: 6),
        ],
        TextField(
          controller: controller,
          obscureText: obscureText,
          keyboardType: keyboardType,
          maxLines: maxLines,
          onChanged: onChanged,
          style: AppText.body,
          decoration: InputDecoration(
            hintText: hint,
            hintStyle: AppText.body.copyWith(color: AppColors.inactive),
            prefixText: prefixText == null ? null : '$prefixText  ',
            prefixStyle: AppText.body.copyWith(color: AppColors.muted),
            suffixIcon: suffixIcon,
            filled: true,
            fillColor: AppColors.white,
            constraints: maxLines == 1 ? const BoxConstraints(minHeight: 50) : null,
            contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
            border: _border(AppColors.line),
            enabledBorder: _border(AppColors.line),
            focusedBorder: _border(AppColors.ink),
            errorBorder: _border(AppColors.redText),
            focusedErrorBorder: _border(AppColors.redText),
            errorText: errorText,
            errorStyle: AppText.caption.copyWith(color: AppColors.redText),
          ),
        ),
      ],
    );
  }
}
