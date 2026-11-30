import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_text.dart';

// A message box at the top of a form: red for errors, green for success
class AlertBox extends StatelessWidget {
  final String message;
  final bool isError;

  const AlertBox({super.key, required this.message, this.isError = true});

  @override
  Widget build(BuildContext context) {
    final background = isError ? AppColors.redBg : AppColors.greenBg;
    final foreground = isError ? AppColors.redText : AppColors.greenText;
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(color: background, borderRadius: BorderRadius.circular(12)),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(isError ? Icons.error_outline : Icons.check_circle_outline, size: 18, color: foreground),
          const SizedBox(width: 10),
          Expanded(child: Text(message, style: AppText.caption.copyWith(color: foreground))),
        ],
      ),
    );
  }
}
