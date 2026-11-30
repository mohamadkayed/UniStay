import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';

// The top of the listing form: close, title with the saved time, "Save", and the 7-step progress bar
class FormHeader extends StatelessWidget {
  final bool isEditing;
  final String savedText;
  final bool isSaving;
  final int step; // 0 to 6
  final List<String> stepNames;
  final VoidCallback onClose;
  final VoidCallback onSave;

  const FormHeader({
    super.key,
    required this.isEditing,
    required this.savedText,
    required this.isSaving,
    required this.step,
    required this.stepNames,
    required this.onClose,
    required this.onSave,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(8, 8, 16, 8),
      child: Column(
        children: [
          Row(
            children: [
              IconButton(onPressed: onClose, icon: const Icon(Icons.close), tooltip: 'Close'),
              Expanded(
                child: Column(
                  children: [
                    Text(isEditing ? 'Edit listing' : 'New listing', style: AppText.heading),
                    Text(savedText, style: AppText.small),
                  ],
                ),
              ),
              OutlinedButton(
                onPressed: isSaving ? null : onSave,
                style: OutlinedButton.styleFrom(
                  minimumSize: const Size(64, 40),
                  foregroundColor: AppColors.ink,
                  side: const BorderSide(color: AppColors.line),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                child: const Text('Save'),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Padding(
            padding: const EdgeInsets.only(left: 8),
            child: Row(
              children: [
                Text('STEP ${step + 1} OF ${stepNames.length}', style: AppText.label),
                const SizedBox(width: 12),
                if (step + 1 < stepNames.length)
                  Expanded(child: Text('Next: ${stepNames[step + 1]}', style: AppText.small, textAlign: TextAlign.end, maxLines: 1, overflow: TextOverflow.ellipsis)),
              ],
            ),
          ),
          const SizedBox(height: 8),
          Padding(
            padding: const EdgeInsets.only(left: 8),
            child: Row(
              children: [
                for (var index = 0; index < stepNames.length; index++) ...[
                  if (index > 0) const SizedBox(width: 4),
                  Expanded(
                    child: Container(
                      height: 4,
                      decoration: BoxDecoration(color: index <= step ? AppColors.ink : AppColors.line, borderRadius: BorderRadius.circular(2)),
                    ),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}
