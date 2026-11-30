import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/sheet_handle.dart';

// A bottom sheet with a title and a list to pick one from (sort order, university).
// Returns the picked key, or null if the sheet was closed.
Future<String?> showChoiceSheet({
  required BuildContext context,
  required String title,
  required Map<String, String> options, // key -> text shown
  required String? selectedKey,
}) {
  return showModalBottomSheet<String>(
    context: context,
    isScrollControlled: true,
    constraints: BoxConstraints(maxHeight: MediaQuery.of(context).size.height * 0.7),
    builder: (context) => SafeArea(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SheetHandle(),
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 8),
            child: Text(title, style: AppText.heading),
          ),
          Flexible(
            child: ListView(
              shrinkWrap: true,
              children: options.entries.map((option) {
                final isSelected = option.key == selectedKey;
                return ListTile(
                  minTileHeight: 52,
                  contentPadding: const EdgeInsets.symmetric(horizontal: 20),
                  title: Text(option.value, style: AppText.body.copyWith(fontWeight: isSelected ? FontWeight.w600 : FontWeight.w400)),
                  trailing: isSelected ? const Icon(Icons.check, color: AppColors.ink) : null,
                  onTap: () => Navigator.of(context).pop(option.key),
                );
              }).toList(),
            ),
          ),
          const SizedBox(height: 8),
        ],
      ),
    ),
  );
}
